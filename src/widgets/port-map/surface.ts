export const surfaceVertex = `
  varying vec3 vWorld, vNormal;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }`

/** GLSL: the model fades out over its outer quarter, a round table edge on the sky. */
export function surfaceEdge(size: number): string {
  return `
  float edge(vec3 world) {
    return 1.0 - smoothstep(${(size * 0.75).toFixed(1)}, ${size.toFixed(1)}, length(world.xz));
  }`
}
