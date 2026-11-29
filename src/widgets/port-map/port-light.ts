import type { Ambiance } from '~/entities/ambiance/ambiance'

export type PortLight = ReturnType<typeof portLight>

/** GLSL: the lock's key light seen from the port camera (north of the salon, looking south). */
export const shading = `
  uniform float uDark, uGolden, uTime;
  const vec3 key = vec3(-0.4618, 0.6926, -0.5541);
  vec3 sunTint() {
    return mix(vec3(1.0), vec3(1.0, 0.62, 0.38), uGolden * 0.35);
  }
  vec3 lit(vec3 base, vec3 normal) {
    float diffuse = max(0.0, dot(normalize(normal), key));
    vec3 day = base * (0.72 + 0.4 * diffuse) * sunTint();
    vec3 night = base * vec3(0.2, 0.18, 0.175) * (0.35 + 0.65 * diffuse);
    return mix(day, night, uDark);
  }`

export function portLight() {
  return { uDark: { value: 0 }, uGolden: { value: 0 }, uTime: { value: 0 } }
}

export function paintPort(light: PortLight, ambiance: Ambiance, time: number): void {
  light.uDark.value = ambiance.night
  light.uGolden.value = ambiance.golden
  light.uTime.value = time
}
