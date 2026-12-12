import { Vector3 } from 'three'
import type { Ambiance } from '~/entities/ambiance/ambiance'
import { heightScale, type DepthView } from './depth-view'
import { sunDirection } from './sun-direction'

export type PortLight = ReturnType<typeof portLight>

/** GLSL: sun and sky light with depth-map shade, the sun from the ambiance, the sky from above. */
export function shading(sunTexels: number): string {
  return `
  uniform float uDark, uGolden, uTime, uSunUp, uSunTexel, uTopMetre;
  uniform vec3 uSun;
  uniform sampler2DShadow uSunDepth;
  uniform sampler2D uTopHeights;
  uniform mat4 uSunMatrix, uTopMatrix;
  vec3 depthPoint(mat4 matrix, vec3 world) {
    vec4 clip = matrix * vec4(world, 1.0);
    return clip.xyz / clip.w * 0.5 + 0.5;
  }
  float sunlit(vec3 world, vec3 normal, float facing) {
    float grazing = 1.0 - facing;
    vec3 p = depthPoint(uSunMatrix, world + normal * uSunTexel * (1.5 + 3.0 * grazing));
    vec2 inside = min(p.xy, 1.0 - p.xy);
    float reach = smoothstep(0.0, 0.08, min(inside.x, inside.y));
    float lit = 0.0;
    for (int i = -1; i <= 1; i++) {
      for (int j = -1; j <= 1; j++) {
        lit += texture(uSunDepth, vec3(p.xy + vec2(float(i), float(j)) * ${(1.5 / sunTexels).toFixed(7)}, p.z - 0.00012));
      }
    }
    return mix(1.0, lit / 9.0, reach);
  }
  float openSky(vec3 world) {
    vec2 p = depthPoint(uTopMatrix, world).xy;
    if (any(lessThan(p, vec2(0.0))) || any(greaterThan(p, vec2(1.0)))) {
      return 1.0;
    }
    float covered = 0.0;
    for (int k = 0; k < 8; k++) {
      float angle = float(k) * 0.7854;
      float metres = mix(2.5, 5.5, float(k - k / 2 * 2));
      float roof = texture2D(uTopHeights, p + vec2(cos(angle), sin(angle)) * metres * uTopMetre).r * ${heightScale.toFixed(1)};
      covered += smoothstep(world.y + 0.5, world.y + 3.0, roof);
    }
    return 1.0 - covered / 8.0 * 0.6;
  }
  vec3 sunTint() {
    return mix(vec3(1.0, 0.97, 0.92), vec3(1.0, 0.66, 0.4), uGolden);
  }
  vec3 lit(vec3 base, vec3 normal, vec3 world, float sky) {
    float facing = max(0.0, dot(normalize(normal), uSun));
    float sun = facing * uSunUp * sunlit(world, normal, facing);
    vec3 ambient = mix(vec3(0.6, 0.6, 0.64), vec3(0.7, 0.56, 0.5), uGolden);
    vec3 day = base * (ambient * sky + sunTint() * 0.75 * sun);
    vec3 night = base * vec3(0.2, 0.18, 0.175) * (0.35 + 0.65 * sky);
    return mix(day, night, uDark);
  }`
}

export function portLight(sun: DepthView, top: DepthView) {
  return {
    uDark: { value: 0 },
    uGolden: { value: 0 },
    uTime: { value: 0 },
    uSun: { value: new Vector3(0, 1, 0) },
    uSunUp: { value: 1 },
    uSunTexel: { value: 1 },
    uSunDepth: { value: sun.target.depthTexture },
    uSunMatrix: { value: sun.matrix },
    uTopHeights: { value: top.target.texture },
    uTopMatrix: { value: top.matrix },
    uTopMetre: { value: 1 },
  }
}

export function paintPort(light: PortLight, ambiance: Ambiance, time: number): void {
  light.uDark.value = ambiance.night
  light.uGolden.value = ambiance.golden
  light.uTime.value = time
  light.uSun.value.set(...sunDirection(ambiance.sun))
  light.uSunUp.value = sunUp(ambiance.sun.elevation)
}

/** Degrees: below 2 the depth map stretches past a few texels per metre, the sun fades out first. */
function sunUp(elevation: number): number {
  const share = Math.min(1, Math.max(0, (elevation - 2) / 8))
  return share * share * (3 - 2 * share)
}
