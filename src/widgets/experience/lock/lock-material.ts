import { DoubleSide, ShaderMaterial, Vector3, type DataTexture } from 'three'

export type LockUniforms = ReturnType<typeof lockUniforms>

const vertexShader = `
  uniform sampler2D uFrames;
  uniform float uSeg, uTime, uSpread, uFrizz, uCut, uWidth, uVel, uGrow;
  attribute float aAlong, aSide;
  attribute vec4 aStrand;
  attribute vec3 aExtra;
  varying vec3 vT, vView;
  varying float vAlong, vSide, vLight, vDepth, vReach, vSeed;
  vec3 frame(int i, int row) { return texelFetch(uFrames, ivec2(i, row), 0).xyz; }
  vec3 at(float v) {
    float fi = v * uSeg;
    int i0 = int(floor(fi));
    int i1 = min(i0 + 1, int(uSeg));
    float f = fi - float(i0);
    vec3 c = mix(frame(i0, 0), frame(i1, 0), f);
    vec3 n = mix(frame(i0, 1), frame(i1, 1), f);
    vec3 b = mix(frame(i0, 2), frame(i1, 2), f);
    float body = 0.35 + 0.65 * min(1.0, v * 4.0);
    float spread = uSpread * body * (0.7 + 0.9 * v);
    float frizz = uFrizz * (1.0 + aExtra.y * 9.0) * v;
    float x = aStrand.x * spread + sin(v * 23.0 + aStrand.z + uTime * 0.7) * frizz + sin(v * 7.0 + aExtra.z * 30.0) * 0.012 * v;
    float y = aStrand.y * spread * 0.55 + cos(v * 19.0 + aStrand.z) * frizz;
    return c + b * x + n * y;
  }
  void main() {
    float reach = (1.0 - uCut * (1.0 - aExtra.x)) * uGrow;
    float v = min(aAlong, reach);
    vec3 p = at(v);
    vec3 p2 = at(min(reach, v + 1.0 / uSeg) + 0.0001);
    vec3 world = (modelMatrix * vec4(p, 1.0)).xyz;
    vec3 t = normalize(mat3(modelMatrix) * (p2 - p + vec3(0.0, -0.00001, 0.0)));
    world.x -= uVel * pow(v, 2.0) * 0.9;
    world.y += abs(uVel) * pow(v, 2.0) * 0.25;
    vec3 view = normalize(cameraPosition - world);
    vec3 side = normalize(cross(t, view));
    float width = uWidth * (1.0 - 0.65 * v / max(reach, 0.01));
    world += side * aSide * width;
    vT = t; vView = view; vAlong = v; vSide = aSide; vLight = aStrand.w;
    vDepth = length(aStrand.xy); vReach = reach; vSeed = fract(aStrand.z * 7.31);
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  }`

const fragmentShader = `
  uniform vec3 uRoot, uTip, uKey, uRim;
  uniform float uBalayage, uGloss, uRimStrength;
  varying vec3 vT, vView;
  varying float vAlong, vSide, vLight, vDepth, vReach, vSeed;
  float strand(vec3 t, vec3 l, vec3 v, float shift, float power) {
    vec3 h = normalize(l + v);
    float th = dot(t, h) + shift;
    return pow(sqrt(max(0.0, 1.0 - th * th)), power);
  }
  void main() {
    vec3 t = normalize(vT);
    float mixTip = clamp(pow(vAlong, 1.3) * (1.0 + uBalayage * (vLight - 0.35) * 1.6), 0.0, 1.0);
    vec3 base = mix(uRoot, uTip, mixTip) * (0.8 + 0.4 * vLight);
    float occlusion = mix(0.45, 1.0, smoothstep(0.1, 1.1, vDepth)) * mix(0.55, 1.0, smoothstep(0.0, 0.12, vAlong));
    float kd = sqrt(max(0.0, 1.0 - pow(dot(t, uKey), 2.0)));
    float rd = sqrt(max(0.0, 1.0 - pow(dot(t, uRim), 2.0)));
    float jitter = (vSeed - 0.5) * 0.16 + sin(vAlong * 37.0 + vSeed * 20.0) * 0.035;
    vec3 color = base * (0.26 + 0.8 * kd + uRimStrength * rd) * occlusion;
    float bright = dot(base, vec3(0.3, 0.59, 0.11));
    float tame = 1.0 - smoothstep(0.05, 0.5, bright) * 0.7;
    vec3 primary = mix(vec3(1.0, 0.96, 0.9), base * 4.0, 0.35) * tame;
    color += primary * strand(t, uKey, vView, jitter, 160.0) * 0.5 * uGloss * occlusion;
    color += base * 2.6 * strand(t, uKey, vView, 0.2 + jitter, 22.0) * 0.55 * uGloss * occlusion;
    color += mix(vec3(1.0, 0.9, 0.8), base * 3.0, 0.4) * strand(t, uRim, vView, jitter * 0.5, 50.0) * uRimStrength;
    color *= 1.0 - 0.25 * abs(vSide);
    color = color / (1.0 + color * 0.55);
    color *= 1.25;
    float edge = 1.0 - smoothstep(vReach - 0.1, vReach, vAlong);
    float alpha = edge * smoothstep(0.0, 0.05, vAlong);
    alpha *= 1.0 - smoothstep(0.75, 1.0, abs(vSide));
    gl_FragColor = vec4(pow(color, vec3(1.0 / 2.2)), alpha);
  }`

export function lockMaterial(uniforms: LockUniforms): ShaderMaterial {
  return new ShaderMaterial({ side: DoubleSide, alphaToCoverage: true, uniforms, vertexShader, fragmentShader })
}

export function lockUniforms(frames: DataTexture, segments: number, width: number) {
  return {
    uFrames: { value: frames },
    uSeg: { value: segments },
    uTime: { value: 0 },
    uSpread: { value: 0.2 },
    uFrizz: { value: 0.01 },
    uCut: { value: 1 },
    uGrow: { value: 0 },
    uWidth: { value: width },
    uRoot: { value: new Vector3() },
    uTip: { value: new Vector3() },
    uBalayage: { value: 0 },
    uKey: { value: new Vector3(0.5, 0.75, 0.6).normalize() },
    uRim: { value: new Vector3(-0.7, 0.3, -0.5).normalize() },
    uVel: { value: 0 },
    uGloss: { value: 1 },
    uRimStrength: { value: 0.35 },
  }
}
