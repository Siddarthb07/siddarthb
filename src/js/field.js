/* =========================================================
   Field · one particle system, a figure per section.
   Every figure is computed in the vertex shader from a few
   random numbers per particle + time, so each one is alive:
     0 vortex ring      fluid circulates around the core
     1 quad rotors      four rotors, four rings, wakes falling
     2 slipstream       helical wake flowing off a propeller
     3 layer stack      tokens rise through five probe layers
     4 honeycomb        a frozen evidence pack; covered cells light (cite), thin asks bounce (refuse)
     5 corvex fleet     attacker → 3 hosts; weak sparks; one fused campaign trail; mint dry-run shields
     6 candles          a paper desk: candlesticks under a hard risk ceiling, three agents feeding it
     7 orqis ops        log stream → catch runaway loop → explain → diff patch → human gate blocks merge to main
     8 timeline         four stations, time flowing upward
     9 constellation    every project on one orbit, one core
    10 signal           ripples leaving the centre
   Accent particles mark the thing that matters in each figure.
   ========================================================= */

const VERT = `
precision highp float;
attribute vec4 aR;
uniform float uA, uB, uMix, uTime, uAspect, uScale, uSpread, uDpr, uAmbient, uTilt, uTravel, uWarp, uPt;
uniform mediump float uGlow;
uniform vec2 uRot, uOffset;
varying float vHot, vDepth, vFade;
const float PI = 3.14159265;
const float TAU = 6.2831853;

mat3 rx(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
mat3 ry(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
float hsh(float n){ return fract(sin(n * 12.9898) * 43758.5453); }

vec4 shape(float id, vec4 r, float t){
  vec3 o = vec3(0.); float hot = 0.; float fade = 1.;
  if (id < 0.5){                          // 0 vortex ring
    float u = r.x * TAU, v = r.y * TAU + t * 1.1 + r.x * 3.;
    float core = mix(0.11, 0.3, r.z * r.z);
    o = vec3((1. + core * cos(v)) * cos(u), core * sin(v), (1. + core * cos(v)) * sin(u));
    o = rx(0.55) * o;
    hot = step(0.94, r.w);
  } else if (id < 1.5){                   // 1 quad rotors
    float q = floor(r.w * 4.);
    vec2 c = vec2(mod(q, 2.) < 1. ? -0.62 : 0.62, q < 2. ? -0.62 : 0.62);
    if (r.z < 0.3){
      float k = fract(r.y + t * 0.35);
      float rad = 0.26 * (1. - k * 0.55);
      o = vec3(c.x + cos(r.x * TAU) * rad, -k * 1.1, c.y + sin(r.x * TAU) * rad);
      fade = 1. - k;
    } else {
      float u = r.x * TAU, v = r.y * TAU + t * 1.6;
      float core = 0.05 + r.z * 0.03;
      o = vec3(c.x + (0.26 + core * cos(v)) * cos(u), core * sin(v) + 0.25, c.y + (0.26 + core * cos(v)) * sin(u));
    }
    o = rx(0.5) * o;
    hot = step(0.95, r.w) ;
  } else if (id < 2.5){                   // 2 slipstream
    float s = floor(r.w * 3.);
    float k = fract(r.x + t * 0.1);
    float ang = k * TAU * 3. + s * TAU / 3. + t * 0.5;
    float rad = 0.18 + k * 0.75 + (r.z - 0.5) * 0.05;
    o = vec3(cos(ang) * rad, 0.95 - k * 1.9, sin(ang) * rad);
    o = rx(0.25) * o;
    fade = smoothstep(0., 0.1, k) * (1. - smoothstep(0.85, 1., k));
    hot = step(0.95, r.y);
  } else if (id < 3.5){                   // 3 layer stack
    if (r.z < 0.16){
      float k = fract(r.y + t * 0.22);
      o = vec3((r.x - 0.5) * 0.12, -1.0 + k * 2.0, (r.w - 0.5) * 0.12);
      hot = 1.; fade = sin(k * PI);
    } else {
      float L = floor(r.w * 5.);
      vec2 g = floor(vec2(r.x, r.y) * vec2(18., 12.)) / vec2(17., 11.);
      o = vec3((g.x - 0.5) * 1.6, -0.8 + L * 0.4, (g.y - 0.5) * 1.0);
      o.y += sin(t * 0.8 + L) * 0.015;
    }
    o = rx(0.42) * ry(0.5) * o;
  } else if (id < 4.5){                   // 4 honeycomb evidence pack
    float cyc = floor(t / 3.6); bool refuse = mod(cyc, 3.) > 1.5; float ph = fract(t / 3.6);
    float c = floor(r.w * 42.); float col = mod(c, 7.), row = floor(c / 7.);
    vec3 cc = vec3((col - 3.) * 0.3 + mod(row, 2.) * 0.15, (row - 2.5) * 0.26, 0.);
    float lit = refuse ? 0. : step(0.8, hsh(c + cyc * 13.)) * smoothstep(0.3, 0.5, ph);
    if (r.z >= 0.3){                      // cell walls
      float k = floor(fract(r.x * 6.) * 6.); float a0 = k * PI / 3. + PI / 6.;
      vec2 v0 = vec2(cos(a0), sin(a0)), v1 = vec2(cos(a0 + PI / 3.), sin(a0 + PI / 3.));
      vec2 e = mix(v0, v1, r.y) * 0.148;
      o = cc + vec3(e, (r.z - 0.65) * 0.03);
      hot = lit * 2.; fade = 0.55 + lit * 0.45;
    } else if (r.z >= 0.17){              // honey: fill of covered cells
      vec2 q = (vec2(r.x, r.y) - 0.5) * 0.22;
      o = cc + vec3(q, 0.02 + (r.z - 0.2) * 0.2);
      hot = 2.; fade = lit;
    } else {                              // the ask: a stream that cites or bounces
      float tc = floor(r.x * 42.); float tcol = mod(tc, 7.), trow = floor(tc / 7.);
      vec3 tgt = vec3((tcol - 3.) * 0.3 + mod(trow, 2.) * 0.15, (trow - 2.5) * 0.26, 0.05);
      vec3 src = vec3(-1.25, 1.05, 0.9);
      float k = fract(r.y + t * 0.4);
      float tl = step(0.8, hsh(tc + cyc * 13.));
      if (!refuse){ o = mix(src, tgt, k) + (vec3(r.w, fract(r.w * 9.), fract(r.w * 5.)) - 0.5) * 0.03; hot = 2.; fade = tl * sin(k * PI) + tl * 0.2; }
      else { vec3 hit = vec3(-0.2, 0.2, 0.25);
        if (k < 0.55){ o = mix(src, hit, k / 0.55); fade = 1.; }
        else { float kk = (k - 0.55) / 0.45; float a = r.w * TAU; o = hit + vec3(cos(a) * kk * 0.9, sin(a) * kk * 0.9, kk * 0.5); fade = 1. - kk; }
        hot = 1.; }
    }
    o = ry(-0.35) * rx(0.18) * o;
  } else if (id < 5.5){                   // 5 Corvex: attacker → 3 hosts, weak sparks, fused campaign, dry-run shields
    float ph = fract(t / 8.);
    // explicit topology so the figure reads as a campaign, not a blob
    vec3 Atk = vec3(-1.15, 0.0, 0.2);
    vec3 Ha = vec3(0.05, 0.72, 0.0);
    vec3 Hb = vec3(0.95, 0.0, 0.15);
    vec3 Hc = vec3(0.05, -0.72, 0.0);
    if (r.z >= 0.72){                     // host bodies + attacker core
      float which = floor(r.w * 4.);
      vec3 C = which < 1. ? Atk : which < 2. ? Ha : which < 3. ? Hb : Hc;
      vec3 d = normalize(vec3(r.x, r.y, fract(r.z * 9.)) - 0.5 + 0.001);
      float rad = which < 1. ? 0.09 : 0.12;
      o = C + d * rad * sqrt(fract(r.x * 11.));
      float blink = step(0.78, hsh(which + floor(t * 2.2))); // weak per-host detectors
      hot = which < 1. ? 1. : (blink * step(0.2, ph));
      fade = 0.55 + 0.45 * max(hot, blink * 0.5);
    } else if (r.z >= 0.48){              // sparse mesh (noise links) — the pile of unrelated alerts
      float e = floor(r.x * 18.);
      float a = floor(hsh(e) * 4.), b = floor(hsh(e + 4.1) * 4.);
      vec3 A = a < 1. ? Atk : a < 2. ? Ha : a < 3. ? Hb : Hc;
      vec3 B = b < 1. ? Atk : b < 2. ? Ha : b < 3. ? Hb : Hc;
      o = mix(A, B, r.y); fade = 0.14 + 0.1 * step(0.5, fract(r.w * 7.));
    } else if (r.z >= 0.18){              // the fused campaign trail (orange): Atk → Ha → Hb → Hc
      float k = fract(r.x + t * 0.28) * 3.; float sg = floor(k), u = fract(k);
      o = sg < 1. ? mix(Atk, Ha, u) : sg < 2. ? mix(Ha, Hb, u) : mix(Hb, Hc, u);
      o += (vec3(r.y, r.w, fract(r.y * 5.)) - 0.5) * 0.03;
      hot = 1.; fade = smoothstep(0.18, 0.32, ph) * (1. - smoothstep(0.92, 1., ph));
    } else {                              // mint dry-run shields · containment locked (observe only)
      float which = floor(r.x * 3.);
      vec3 M = which < 1. ? Ha : which < 2. ? Hb : Hc;
      float a = r.y * TAU + t * 0.6;
      float rad = 0.22 + 0.04 * sin(t * 2. + which);
      o = M + vec3(cos(a) * rad, sin(a) * rad * 0.85, sin(a * 2.) * 0.04);
      hot = 2.; fade = smoothstep(0.55, 0.68, ph) * (1. - smoothstep(0.92, 1., ph)) * 0.9;
    }
    o = ry(0.15 + sin(t * 0.1) * 0.05) * rx(0.2) * o;
  } else if (id < 6.5){                   // 6 paper desk: candles under a risk ceiling
    float cap = 0.48;
    if (r.z >= 0.34){
      float i = floor(r.w * 13.);
      float p0 = sin((i - 1.) * 0.72) * 0.32 + (hsh(i - 1.) - 0.5) * 0.3;
      float p1 = sin(i * 0.72) * 0.32 + (hsh(i) - 0.5) * 0.3;
      if (i > 11.5) p1 = p0 + sin(t * 0.9) * 0.22;              // the live candle
      float lo = min(p0, p1), hi = min(max(p0, p1), cap);         // risk can only cut
      float x = (i - 6.) * 0.17;
      if (r.z < 0.42){ float wl = lo - 0.08, wh = min(hi + 0.08, cap); o = vec3(x + (r.x - 0.5) * 0.006, mix(wl, wh, r.y), 0.); fade = 0.6; }
      else { o = vec3(x + (r.x - 0.5) * 0.07, mix(lo, hi, r.y), (fract(r.z * 9.) - 0.5) * 0.05); }
      hot = p1 >= p0 ? 2. : 0.;
      if (max(p0, p1) > cap && r.y > 0.9) hot = 1.;
    } else if (r.z >= 0.2){               // the ceiling
      o = vec3((r.x - 0.5) * 2.3, cap + (r.y - 0.5) * 0.008, 0.); hot = 1.; fade = 0.5 + 0.5 * step(0.5, fract(r.x * 40.));
    } else {                              // three agents above the desk, feeding the live candle
      float g = floor(r.w * 3.);
      vec3 A = vec3((g - 1.) * 0.62, 0.95, 0.15);
      if (r.z >= 0.09){ vec3 d = normalize(vec3(r.x, r.y, fract(r.x * 7.)) - 0.5 + 0.001); o = A + d * (g == 1. ? 0.07 : 0.1) * sqrt(fract(r.y * 5.)); hot = g == 1. ? 1. : 0.; }
      else { float k = fract(r.x + t * 0.35); o = mix(A, vec3(6. * 0.17, cap - 0.05, 0.), k); fade = sin(k * PI) * 0.7; hot = g == 1. ? 1. : 0.; }
    }
    o = ry(-0.3 + sin(t * 0.2) * 0.1) * rx(0.12) * o;
  } else if (id < 7.5){                   // 7 Orqis: log stream → catch runaway → explain → patch → human gate blocks main
    float ph = fract(t / 8.);
    // Readable ops diagram: left = live logs + runaway loop, center = pipeline, right = protected main
    vec3 Log = vec3(-1.05, 0.0, 0.);
    vec3 Det = vec3(-0.35, -0.35, 0.);   // detect incident
    vec3 Exp = vec3(0.15, 0.05, 0.);    // explain / RCA
    vec3 Pat = vec3(0.55, 0.35, 0.);    // patch / diff
    vec3 Gate = vec3(0.55, 0.85, 0.);   // human review gate
    vec3 Main = vec3(1.05, 0.85, 0.);   // default branch — never silent-pushed
    if (r.z >= 0.78){                     // scrolling agent log lines (left column)
      float row = floor(r.y * 12.);
      float scroll = fract(t * 0.22 + row * 0.07);
      o = vec3(-1.15 + (r.x - 0.5) * 0.35, 0.95 - scroll * 1.9, (r.w - 0.5) * 0.02);
      float bad = step(0.82, hsh(row + floor(t * 0.22))); // runaway spam lines light orange
      hot = bad; fade = 0.35 + 0.55 * (1. - abs(o.y) * 0.35);
    } else if (r.z >= 0.62){              // runaway tool loop — the incident Orqis catches
      float a = r.x * TAU + t * (3.2 + 0.5 * sin(t));
      float caught = smoothstep(0.12, 0.28, ph); // shrinks toward detector once spotted
      vec3 loop = vec3(-1.05 + cos(a) * 0.28, -0.55 + sin(a) * 0.28, (r.y - 0.5) * 0.04);
      o = mix(loop, Det, caught * 0.55);
      hot = 1.; fade = 0.9 * (1. - caught * 0.35);
    } else if (r.z >= 0.48){              // pipeline stage nodes (detect / explain / patch / gate)
      float which = floor(r.w * 4.);
      vec3 C = which < 1. ? Det : which < 2. ? Exp : which < 3. ? Pat : Gate;
      vec3 d = normalize(vec3(r.x, r.y, fract(r.z * 7.)) - 0.5 + 0.001);
      o = C + d * (which > 2.5 ? 0.1 : 0.07) * sqrt(fract(r.x * 8.));
      float lit = step(which / 4., ph + 0.08);
      hot = which > 2.5 ? 2. : lit; // gate stays mint
      fade = 0.45 + 0.55 * lit;
    } else if (r.z >= 0.28){              // incident packet travels detect → explain → patch → gate
      float k = fract(r.x + t * 0.28) * 3.; float sg = floor(k), u = fract(k);
      o = sg < 1. ? mix(Det, Exp, u) : sg < 2. ? mix(Exp, Pat, u) : mix(Pat, Gate, u);
      o += (vec3(r.y, r.w, fract(r.y * 5.)) - 0.5) * 0.025;
      hot = 1.; fade = smoothstep(0.15, 0.3, ph) * (1. - smoothstep(0.88, 1., ph));
    } else if (r.z >= 0.14){              // unified diff plate at the patch stage (horizontal scanlines)
      float u = (r.x - 0.5) * 0.55, v = (r.y - 0.5) * 0.42;
      o = Pat + vec3(u, v - 0.02, 0.04);
      hot = step(0.5, fract(r.y * 9. + t)) * 2.; // mint + bone lines = +/- hunks
      fade = smoothstep(0.35, 0.5, ph) * (1. - smoothstep(0.9, 1., ph)) * 0.85;
    } else if (r.z >= 0.06){              // human gate wall — merge stops here
      float a = r.x * TAU;
      o = Gate + vec3(cos(a) * 0.16, sin(a) * 0.16, (r.y - 0.5) * 0.03);
      // refused merge sparks bounce back from gate instead of reaching main
      if (r.y > 0.55){
        float kk = fract(r.w + t * 0.4);
        o = mix(Gate, Gate + vec3(-0.25, -0.2, 0.1), kk);
        hot = 1.; fade = (1. - kk) * smoothstep(0.55, 0.7, ph);
      } else { hot = 2.; fade = 0.7 + 0.3 * sin(t * 2.2); }
    } else {                              // protected main branch (right) — stays mint, never auto-merged
      float y = mix(-0.2, 1.05, r.y);
      o = vec3(1.05 + (r.w - 0.5) * 0.012, y, 0.);
      if (r.x > 0.65){ vec3 d = normalize(vec3(r.x, r.y, fract(r.x * 6.)) - 0.5 + 0.001); o = Main + d * 0.055; }
      hot = 2.; fade = 0.75;
    }
    o = ry(0.18) * rx(0.1) * o;
  } else if (id < 8.5){                   // 8 timeline
    if (r.z < 0.55){
      float n = floor(r.w * 4.);
      float a = r.x * TAU; float rad = 0.13 * sqrt(r.y);
      o = vec3(cos(a) * rad, -0.9 + n * 0.6 + sin(a) * rad, sin(a * 1.7) * 0.05);
      hot = n > 2.5 ? 1. : 0.;
      if (n > 2.5) o.xy *= 1. + 0.15 * sin(t * 2.5);
    } else {
      float k = fract(r.x + t * 0.12);
      o = vec3((r.y - 0.5) * 0.03, -1.0 + k * 2.0, (r.w - 0.5) * 0.03);
      fade = 0.6;
    }
  } else if (id < 9.5){                   // 9 constellation: every project on one orbit
    float n = floor(r.w * 8.);
    float na = n * TAU / 8. + t * 0.12;
    vec3 node = vec3(cos(na) * 0.95, 0., sin(na) * 0.95);
    if (r.z < 0.12){                      // the core
      float u = r.x * TAU, v = acos(2. * r.y - 1.);
      o = 0.16 * sqrt(r.z / 0.12) * vec3(sin(v) * cos(u), cos(v), sin(v) * sin(u));
      hot = 1.;
    } else if (r.z < 0.4){                // threads from each project to the core
      float k = fract(r.x + t * 0.2);
      o = mix(node, vec3(0.), k);
      fade = 0.25 + 0.75 * k;
    } else if (r.z < 0.55){               // the orbit itself
      float a = r.x * TAU;
      o = vec3(cos(a) * 0.95, (r.y - 0.5) * 0.02, sin(a) * 0.95);
      fade = 0.5;
    } else {                              // project clusters
      float u = r.x * TAU, v = acos(2. * r.y - 1.);
      float rad = (n < 5. ? 0.11 : 0.07) * pow(r.z, 0.5);
      o = node + rad * vec3(sin(v) * cos(u), cos(v), sin(v) * sin(u));
    }
    o = rx(0.45) * o;
  } else {                                // 10 signal
    float k = fract(r.x + t * 0.18);
    float a = r.y * TAU;
    float rad = k * 1.35;
    o = vec3(cos(a) * rad, sin(rad * 9. - t * 2.) * 0.04, sin(a) * rad);
    o = rx(0.95) * o;
    fade = 1. - k;
    hot = step(0.9, r.z) * (1. - k);
  }
  vFade = fade;
  return vec4(o, hot);
}

void main(){
  float t = uTime;
  if (uAmbient > 0.5){                    // 3D dust we fly through as the page scrolls
    vec3 q = vec3((aR.x - 0.5) * 7., (aR.y - 0.5) * 4.6, 0.);
    q.z = fract(aR.z + uTravel + t * 0.004) * 6.2 - 5.0;
    float cz = 3.4 - q.z;
    vec2 xy = q.xy / cz * 1.7;
    gl_Position = vec4(xy.x / uAspect, xy.y, 0., 1.);
    float near = clamp(1.2 / cz, 0., 2.5);
    gl_PointSize = (0.6 + near * 1.4 + uWarp * near * 2.) * uDpr;
    vHot = step(0.988, aR.w); vDepth = clamp(near * 0.5, 0., 1.);
    vFade = smoothstep(6.4, 4.0, cz) * smoothstep(0.35, 1.2, cz);
    return;
  }
  // dissolve, not morph: each particle leaves figure A and appears in figure B
  // at its own moment; nothing travels between the two shapes.
  float thr = fract(aR.w * 7.13 + aR.x * 0.37);
  float k = clamp((uMix - thr * 0.75) / 0.25, 0., 1.);
  bool inB = k > 0.5;
  vec4 S = inB ? shape(uB, aR, t) : shape(uA, aR, t); float f = vFade;
  float e = inB ? (1. - k) * 2. : k * 2.;           // 1 at the swap, 0 when settled
  vec3 p = S.xyz;
  p += normalize(p + 0.0001) * (e * 0.12 + uSpread * (0.04 + aR.z * 0.1));
  p = ry(uRot.y + sin(t * 0.12) * 0.3) * rx(uRot.x + uTilt) * p;
  float cz = 3.4 - p.z;
  vec2 xy = p.xy * uScale / cz * 2.6;
  gl_Position = vec4(xy.x / uAspect + uOffset.x, xy.y + uOffset.y, 0., 1.);
  gl_PointSize = (1.0 + aR.z * 1.8) * uDpr * uPt * (3.4 / cz) * (uGlow > 0.5 ? 4.2 : 1.);
  vHot = S.w;
  vFade = f * (1. - e);
  vDepth = clamp((p.z + 1.4) / 2.8, 0., 1.);
}`;

const FRAG = `
precision mediump float;
uniform vec3 uInk, uAccent, uMint;
uniform float uAlpha, uGlow;
varying float vHot, vDepth, vFade;
void main(){
  vec2 c = gl_PointCoord - 0.5; float d = length(c);
  if (d > 0.5) discard;
  float soft = uGlow > 0.5 ? exp(-d * d * 14.) * 0.09 : smoothstep(0.5, 0.05, d);
  vec3 col = vHot > 1.5 ? uMint : mix(uInk, uAccent, clamp(vHot, 0., 1.));
  float a = soft * (0.2 + vDepth * 0.75) * uAlpha * vFade * (1. + min(vHot, 1.) * 0.4);
  gl_FragColor = vec4(col * a, a);
}`;

const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

export function createField(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const small = matchMedia('(max-width: 820px)').matches;
  const N = small ? 4500 : 10000;

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const R = new Float32Array(N * 4);
  for (let i = 0; i < R.length; i++) R[i] = rnd();
  const attr = (data, name, size) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    return b;
  };
  attr(R, 'aR', 4);

  const U = (n) => gl.getUniformLocation(prog, n);
  const u = {
    a: U('uA'), b: U('uB'), mix: U('uMix'), time: U('uTime'), aspect: U('uAspect'), scale: U('uScale'),
    spread: U('uSpread'), dpr: U('uDpr'), rot: U('uRot'), offset: U('uOffset'),
    ink: U('uInk'), accent: U('uAccent'), alpha: U('uAlpha'), mint: U('uMint'),
    ambient: U('uAmbient'), tilt: U('uTilt'), travel: U('uTravel'), warp: U('uWarp'), glow: U('uGlow'), pt: U('uPt')
  };
  gl.uniform3f(u.mint, 0.62, 0.88, 0.79);
  const NA = small ? 900 : 2400;
  gl.uniform3f(u.ink, 0.925, 0.92, 0.9);
  gl.uniform3f(u.accent, 1.0, 0.31, 0.1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const state = { a: 0, b: 0, mix: 1, spread: 0, rotX: 0, rotY: 0, offX: 0, offY: 0, scale: 1, alpha: 0,
    ambient: 0, travel: 0, warp: 0, boost: 0, tilt: 0, gain: 1, center: 0, fade: 1 };
  let dpr = 1;
  const resize = () => {
    dpr = Math.min(1.75, devicePixelRatio || 1);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();
  addEventListener('resize', resize);

  function setShape(i) {
    if (i === state.b) return false;
    // whichever figure dominates right now becomes the start of the next morph
    state.a = state.mix > 0.5 ? state.b : state.a;
    state.b = i;
    state.mix = 0;
    return true;
  }

  const t0 = performance.now();
  let running = true;
  document.addEventListener('visibilitychange', () => { running = !document.hidden; });
  function render() {
    if (!running) return;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.time, (performance.now() - t0) / 1000);
    gl.uniform1f(u.aspect, canvas.width / canvas.height);
    gl.uniform1f(u.dpr, dpr);
    if (state.ambient > 0.01) {
      gl.uniform1f(u.ambient, 1);
      gl.uniform1f(u.travel, state.travel);
      gl.uniform1f(u.warp, state.warp);
      gl.uniform1f(u.glow, 0);
      gl.uniform1f(u.alpha, 0.7 * state.ambient);
      gl.drawArrays(gl.POINTS, 0, NA);
    }
    if (state.alpha * state.fade <= 0.002) return;
    gl.uniform1f(u.ambient, 0);
    gl.uniform1f(u.a, state.a);
    gl.uniform1f(u.b, state.b);
    gl.uniform1f(u.mix, state.mix);
    gl.uniform1f(u.scale, state.scale * (1 + state.boost));
    gl.uniform1f(u.pt, 1 + state.boost * 0.45);
    gl.uniform1f(u.tilt, state.tilt);
    gl.uniform1f(u.spread, state.spread);
    gl.uniform2f(u.rot, state.rotX, state.rotY);
    gl.uniform2f(u.offset, state.offX * (1 - state.center), state.offY * (1 - state.center));
    // glow pass (big soft points) then the crisp pass
    gl.uniform1f(u.glow, 1);
    gl.uniform1f(u.alpha, state.alpha * state.fade * state.gain);
    gl.drawArrays(gl.POINTS, 0, N >> 1);
    gl.uniform1f(u.glow, 0);
    gl.uniform1f(u.alpha, state.alpha * state.fade);
    gl.drawArrays(gl.POINTS, 0, N);
  }
  return { state, setShape, render };
}
