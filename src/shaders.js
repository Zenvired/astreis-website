// Original Astreis materials, copied without modifying the application.
// Orbit artwork motion, blue bloom, softened ring light, and foreground flow.
export const ORBIT_VERTEX = `
    attribute vec2 a_position;
    varying vec2 v_uv;
    void main() {
      v_uv = vec2((a_position.x + 1.0) * 0.5, (1.0 - a_position.y) * 0.5);
      gl_Position = vec4(a_position, 0.0, 1.0);
    }
  `
/** Active surface and prominence flow; stable solar limb and surrounding sky. */
export const SOLAR_FRAGMENT = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
  #else
    precision mediump float;
  #endif
  varying vec2 v_uv;
  uniform sampler2D u_image;
  uniform vec2 u_cover;
  uniform vec2 u_pointer;
  uniform float u_time;
  uniform float u_low_detail;
  uniform float u_arrival;
  uniform vec4 u_rect;
  uniform float u_intro;
  uniform float u_backdrop;
  uniform vec2 u_viewport;
  uniform vec3 u_subject;
  uniform vec4 u_destination;
  const float aspect = 1.776833;
  void main() {
    float t = u_time * 1.55;
    vec2 center = vec2(0.663, 0.460);
    vec2 sceneUV = (v_uv - u_rect.xy) / u_rect.zw;
    if (sceneUV.x < 0.0 || sceneUV.x > 1.0 || sceneUV.y < 0.0 || sceneUV.y > 1.0) {
      gl_FragColor = vec4(0.0);
      return;
    }
    // The solar subject opens in the center, then docks into the exact same
    // camera mapping used by the idle scene. The texture never shrinks as one
    // rectangular wallpaper.
    float zoom = mix(1.58, 1.035 + sin(t * 0.13) * 0.008, u_arrival);
    vec2 aim = mix(center, vec2(0.5, 0.488), u_arrival);
    vec2 uv = (sceneUV - 0.5) * u_cover / zoom + aim;
    uv += (vec2(sin(t * 0.10) * 0.004, sin(t * 0.14) * 0.003) + u_pointer) * u_arrival;
    if (u_intro > 0.5) {
      uv = center + (v_uv * u_viewport - u_subject.xy)
        / max(u_subject.z, 1.0) / vec2(aspect, 1.0);
    }
    vec2 p = (uv - center) * vec2(aspect, 1.0);
    float r = length(p);
    float angle = atan(p.y, p.x);
    float alpha = 1.0;
    if (u_intro > 0.5) {
      float solarBody = 1.0 - smoothstep(0.25, 0.45, r);
      vec2 sourceUV = center + p / vec2(aspect, 1.0);
      float edgeFade = smoothstep(0.0, 0.02, sourceUV.x) * (1.0 - smoothstep(0.98, 1.0, sourceUV.x))
        * smoothstep(0.0, 0.02, sourceUV.y) * (1.0 - smoothstep(0.98, 1.0, sourceUV.y));
      float subjectMask = solarBody * edgeFade;
      vec2 destinationUV = (v_uv - u_destination.xy) / u_destination.zw;
      float inside = step(0.0, destinationUV.x) * step(destinationUV.x, 1.0)
        * step(0.0, destinationUV.y) * step(destinationUV.y, 1.0);
      alpha = mix(subjectMask, inside, u_backdrop);
      if (alpha <= 0.0) { gl_FragColor = vec4(0.0); return; }
    }
    float surface = 1.0 - smoothstep(0.215, 0.262, r);
    float corona = smoothstep(0.263, 0.291, r) * (1.0 - smoothstep(0.355, 0.40, r));
    // Bounded traveling waves circulate the photographed granules without a
    // wrapping phase seam or accumulated twist. Motion tapers to zero at the limb.
    float twist = surface * (0.052 * sin(angle * 3.0 - t * 0.98 + r * 20.0)
                          + 0.016 * sin(angle * 7.0 - t * 0.70 - r * 13.0));
    // Let the prominence arches lean and breathe, with anchored feet at the
    // limb. Both waves travel continuously; no phase reset or full-image spin.
    twist += corona * (0.040 * sin(angle * 3.0 - t * 0.95 + r * 18.0)
                     + 0.013 * sin(angle * 7.0 - t * 0.63 - r * 11.0));
    float c = cos(twist), s = sin(twist);
    vec2 flow = mat2(c, -s, s, c) * p;
    float lift = corona * (0.006 * sin(angle * 5.0 - t * 1.20 + r * 12.0)
                         + 0.002 * sin(angle * 9.0 - t * 0.80));
    flow *= 1.0 + lift / max(r, 0.001);
    vec2 sampleUV = center + flow / vec2(aspect, 1.0);
    sampleUV += vec2(sin(p.y * 36.0 - t * 0.85), cos(p.x * 32.0 - t * 0.72)) * 0.002 * surface;
    vec3 color = texture2D(u_image, sampleUV).rgb;
    // A moving intensity pattern follows existing gold strands only. It never
    // adds light: retain 91–100% of source intensity, avoiding glitter or flares.
    float warmPlasma = smoothstep(0.035, 0.17, color.r - color.b);
    float stream = corona * warmPlasma * (0.5 + 0.5 * sin(angle * 12.0 - r * 65.0 - t * 1.65));
    color *= 1.0 - 0.09 * stream;
    // Relax the photographic corona rather than adding an artificial bloom or
    // flashing highlights. The texture itself retains its delicate gold detail.
    color = mix(color, vec3(0.94, 0.96, 0.98), corona * 0.12);
    gl_FragColor = vec4(color * alpha, alpha);
  }
`

