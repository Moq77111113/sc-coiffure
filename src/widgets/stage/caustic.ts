/** GLSL: the prototype's sky caustic, shared by the sky and the sea. */
export const caustic = `
  float caustic(vec2 q, float t) {
    for (int k = 0; k < 4; k++) q += 0.42 * vec2(sin(q.y * 1.3 + t + float(k) * 1.7), cos(q.x * 1.1 - t * 1.2 + float(k) * 2.3));
    return pow(1.0 - abs(sin(q.x) * sin(q.y)), 9.0);
  }`
