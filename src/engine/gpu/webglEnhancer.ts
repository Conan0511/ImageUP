import { EnhancementSettings } from '../types';

export interface GPUEnhanceParams {
  /** 1 = restore at original res, 2 = 2x FSR EASU HD upscale, 4 = 4x two-pass FSR EASU */
  scale: 1 | 2 | 4;
  /** 0..1 adaptive YCbCr edge-preserving denoise & JPEG de-blocking */
  denoise: number;
  /** 0..1 edge-gated Richardson-Lucy optical deconvolution + AMD RCAS unblur */
  unblur: number;
  /** 0..1 dual-scale local contrast / Retinex dehaze clarity */
  clarity: number;
  /** 0..1 overall blend with original */
  strength: number;
  /** Color & tone grading settings (from smart auto-analyze or manual) */
  tone: EnhancementSettings;
}

export interface GPUEnhanceResult {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  durationMs: number;
  backend: 'webgl2' | 'cpu-fast';
}

const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

/**
 * Pass 1 (Cascaded Circular SmartDeNoise in YCbCr — inspired by BrutPitt/glslSmartDeNoise):
 * - Uses a true isotropic circular kernel (pt = sqrt(r^2 - dx^2)) to eliminate boxy artifacts.
 * - Separates YCbCr so chroma noise blotches vanish cleanly while luma edges & fine details stay crisp.
 */
const DENOISE_FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uTexelSize;
uniform float uDenoise;
uniform int uRadius; // 3 on pass 1 (circular r=3), 2 on pass 2 (tightened circular r=2)
uniform float uSigmaScale; // 1.0 on pass 1, 0.72 on pass 2 to preserve delicate textures
in vec2 vUv;
out vec4 fragColor;

vec3 rgbToYcbcr(vec3 c) {
  float y  =  0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
  float cb = -0.168736 * c.r - 0.331264 * c.g + 0.5 * c.b;
  float cr =  0.5 * c.r - 0.418688 * c.g - 0.081312 * c.b;
  return vec3(y, cb, cr);
}

vec3 ycbcrToRgb(vec3 ycc) {
  float r = ycc.x + 1.402 * ycc.z;
  float g = ycc.x - 0.344136 * ycc.y - 0.714136 * ycc.z;
  float b = ycc.x + 1.772 * ycc.y;
  return clamp(vec3(r, g, b), 0.0, 1.0);
}

void main() {
  vec4 center = texture(uTex, vUv);
  if (uDenoise <= 0.005) {
    fragColor = center;
    return;
  }

  vec3 cYcc = rgbToYcbcr(center.rgb);

  // BrutPitt glslSmartDeNoise circular Gaussian-bilateral math in YCbCr
  float rad = float(uRadius);
  float radQ = rad * rad;
  float sigmaY = mix(0.042, 0.165, uDenoise) * uSigmaScale;
  float sigmaC = sigmaY * 2.25;
  float invTwoSigYSq = 0.5 / (sigmaY * sigmaY);
  float invTwoSigCSq = 0.5 / (sigmaC * sigmaC);
  float sigmaS = max(1.0, rad * 0.78);
  float invTwoSigSSq = 0.5 / (sigmaS * sigmaS);

  float ySum = cYcc.x;
  float yWSum = 1.0;
  vec2 cSum = cYcc.yz;
  float cWSum = 1.0;

  for (int dx = -3; dx <= 3; dx++) {
    float fdx = float(dx);
    if (abs(fdx) > rad) continue;
    float maxY = floor(sqrt(max(0.0, radQ - fdx * fdx)));
    for (int dy = -3; dy <= 3; dy++) {
      float fdy = float(dy);
      if (abs(fdy) > maxY || (dx == 0 && dy == 0)) continue;

      vec2 offset = vec2(fdx, fdy) * uTexelSize;
      vec3 sYcc = rgbToYcbcr(texture(uTex, vUv + offset).rgb);

      float dY = sYcc.x - cYcc.x;
      vec2 dC = sYcc.yz - cYcc.yz;
      float dS2 = fdx * fdx + fdy * fdy;
      float wSpatial = exp(-dS2 * invTwoSigSSq);

      float wY = wSpatial * exp(-(dY * dY) * invTwoSigYSq - dot(dC, dC) * (invTwoSigCSq * 0.5));
      ySum += sYcc.x * wY;
      yWSum += wY;

      float wC = wSpatial * exp(-(dY * dY) * (invTwoSigYSq * 0.65) - dot(dC, dC) * invTwoSigCSq);
      cSum += sYcc.yz * wC;
      cWSum += wC;
    }
  }

  vec3 cleanYcc = vec3(ySum / yWSum, cSum / cWSum);
  vec3 cleanRgb = ycbcrToRgb(cleanYcc);

  float blendAmt = smoothstep(0.0, 0.25, uDenoise);
  fragColor = vec4(mix(center.rgb, cleanRgb, blendAmt), center.a);
}
`;

/**
 * Pass 2: Sobel Structure-Gated Richardson-Lucy Optical Deconvolution (Unblur).
 * Only sharpens coherent structural edges (high Sobel gradient) and leaves
 * smooth denoised areas (skies, skin, shadows) 100% grain-free.
 */
const RL_DECONVOLVE_FRAG = `#version 300 es
precision highp float;
uniform sampler2D uObserved;
uniform sampler2D uEstimate;
uniform vec2 uTexelSize;
uniform float uAmount;
in vec2 vUv;
out vec4 fragColor;

float luma(vec3 c) {
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

vec3 blur3x3(sampler2D tex, vec2 uv, vec2 ts) {
  vec3 c  = texture(tex, uv).rgb * 0.25;
  vec3 n  = texture(tex, uv + vec2( 0.0, -ts.y)).rgb * 0.125;
  vec3 s  = texture(tex, uv + vec2( 0.0,  ts.y)).rgb * 0.125;
  vec3 w  = texture(tex, uv + vec2(-ts.x,  0.0)).rgb * 0.125;
  vec3 e  = texture(tex, uv + vec2( ts.x,  0.0)).rgb * 0.125;
  vec3 nw = texture(tex, uv + vec2(-ts.x, -ts.y)).rgb * 0.0625;
  vec3 ne = texture(tex, uv + vec2( ts.x, -ts.y)).rgb * 0.0625;
  vec3 sw = texture(tex, uv + vec2(-ts.x,  ts.y)).rgb * 0.0625;
  vec3 se = texture(tex, uv + vec2( ts.x,  ts.y)).rgb * 0.0625;
  return c + n + s + w + e + nw + ne + sw + se;
}

float sobelMagnitude(sampler2D tex, vec2 uv, vec2 ts) {
  float nw = luma(texture(tex, uv + vec2(-ts.x, -ts.y)).rgb);
  float n  = luma(texture(tex, uv + vec2( 0.0,  -ts.y)).rgb);
  float ne = luma(texture(tex, uv + vec2( ts.x, -ts.y)).rgb);
  float w  = luma(texture(tex, uv + vec2(-ts.x,  0.0)).rgb);
  float e  = luma(texture(tex, uv + vec2( ts.x,  0.0)).rgb);
  float sw = luma(texture(tex, uv + vec2(-ts.x,  ts.y)).rgb);
  float s  = luma(texture(tex, uv + vec2( 0.0,   ts.y)).rgb);
  float se = luma(texture(tex, uv + vec2( ts.x,  ts.y)).rgb);

  float gx = (ne + 2.0 * e + se) - (nw + 2.0 * w + sw);
  float gy = (sw + 2.0 * s + se) - (nw + 2.0 * n + ne);
  return length(vec2(gx, gy)) * 0.25;
}

void main() {
  vec4 est = texture(uEstimate, vUv);
  if (uAmount <= 0.05) {
    fragColor = est;
    return;
  }

  // Strictly gate optical unblur to coherent edges (never amplify flat-area noise)
  float edge = sobelMagnitude(uEstimate, vUv, uTexelSize);
  float edgeGate = smoothstep(0.045, 0.14, edge);
  if (edgeGate <= 0.001) {
    fragColor = est;
    return;
  }

  vec2 offsets[5] = vec2[](
    vec2( 0.0,  0.0),
    vec2( 0.0, -1.0),
    vec2( 0.0,  1.0),
    vec2(-1.0,  0.0),
    vec2( 1.0,  0.0)
  );
  float weights[5] = float[](0.40, 0.15, 0.15, 0.15, 0.15);

  vec3 corr = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    vec2 p = vUv + offsets[i] * uTexelSize;
    vec3 obs = texture(uObserved, p).rgb + vec3(0.02);
    vec3 blurredEst = blur3x3(uEstimate, p, uTexelSize) + vec3(0.02);
    vec3 ratio = clamp(obs / blurredEst, vec3(0.72), vec3(1.38));
    corr += ratio * weights[i];
  }

  vec3 updated = clamp(est.rgb * corr, 0.0, 1.0);
  fragColor = vec4(mix(est.rgb, updated, uAmount * 0.65 * edgeGate), est.a);
}
`;

/**
 * Pass 3: AMD FidelityFX FSR 1.0 EASU (12-tap Edge-Adaptive Spatial Upsampling).
 */
const EASU_FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uInputSize;
in vec2 vUv;
out vec4 fragColor;

float getLuma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

float lanczosWeight(float d2, float lob) {
  float x = clamp(d2, 0.0, 4.0);
  float w1 = (25.0 / 16.0) * pow(0.4 * x - 1.0, 2.0) - (25.0 / 16.0 - 1.0);
  float w2 = pow(lob * x - 1.0, 2.0);
  return w1 * w2;
}

void main() {
  vec2 invSize = 1.0 / uInputSize;
  vec2 pp = vUv * uInputSize - 0.5;
  vec2 fp = floor(pp);
  vec2 f = pp - fp;
  vec2 baseUv = (fp + 0.5) * invSize;

  vec4 b  = texture(uTex, baseUv + vec2( 0.0, -1.0) * invSize);
  vec4 c  = texture(uTex, baseUv + vec2( 1.0, -1.0) * invSize);
  vec4 e  = texture(uTex, baseUv + vec2(-1.0,  0.0) * invSize);
  vec4 f0 = texture(uTex, baseUv + vec2( 0.0,  0.0) * invSize);
  vec4 g  = texture(uTex, baseUv + vec2( 1.0,  0.0) * invSize);
  vec4 h  = texture(uTex, baseUv + vec2( 2.0,  0.0) * invSize);
  vec4 i  = texture(uTex, baseUv + vec2(-1.0,  1.0) * invSize);
  vec4 j  = texture(uTex, baseUv + vec2( 0.0,  1.0) * invSize);
  vec4 k  = texture(uTex, baseUv + vec2( 1.0,  1.0) * invSize);
  vec4 l  = texture(uTex, baseUv + vec2( 2.0,  1.0) * invSize);
  vec4 n  = texture(uTex, baseUv + vec2( 0.0,  2.0) * invSize);
  vec4 o  = texture(uTex, baseUv + vec2( 1.0,  2.0) * invSize);

  float bL = getLuma(b.rgb), cL = getLuma(c.rgb);
  float eL = getLuma(e.rgb), fL = getLuma(f0.rgb), gL = getLuma(g.rgb), hL = getLuma(h.rgb);
  float iL = getLuma(i.rgb), jL = getLuma(j.rgb), kL = getLuma(k.rgb), lL = getLuma(l.rgb);
  float nL = getLuma(n.rgb), oL = getLuma(o.rgb);

  vec2 dir = vec2(0.0);
  float len = 0.0;

  float wf = (1.0 - f.x) * (1.0 - f.y);
  dir += vec2(gL - eL, jL - bL) * wf;
  len += (max(abs(gL - fL), abs(fL - eL)) + max(abs(jL - fL), abs(fL - bL))) * wf;

  float wg = f.x * (1.0 - f.y);
  dir += vec2(hL - fL, kL - cL) * wg;
  len += (max(abs(hL - gL), abs(gL - fL)) + max(abs(kL - gL), abs(gL - cL))) * wg;

  float wj = (1.0 - f.x) * f.y;
  dir += vec2(kL - iL, nL - fL) * wj;
  len += (max(abs(kL - jL), abs(jL - iL)) + max(abs(nL - jL), abs(jL - fL))) * wj;

  float wk = f.x * f.y;
  dir += vec2(lL - jL, oL - gL) * wk;
  len += (max(abs(lL - kL), abs(kL - jL)) + max(abs(oL - kL), abs(kL - gL))) * wk;

  float dirLen = length(dir);
  dir = dirLen > 1e-4 ? dir / dirLen : vec2(1.0, 0.0);

  float edgeStrength = clamp(len * 1.85, 0.0, 1.0);
  float stretch = 1.0 + edgeStrength * 0.85;
  vec2 scale = vec2(1.0 / stretch, stretch);
  float lob = mix(0.25, 0.44, edgeStrength);

  vec2 offsets[12] = vec2[](
    vec2( 0.0, -1.0), vec2( 1.0, -1.0),
    vec2(-1.0,  0.0), vec2( 0.0,  0.0), vec2( 1.0,  0.0), vec2( 2.0,  0.0),
    vec2(-1.0,  1.0), vec2( 0.0,  1.0), vec2( 1.0,  1.0), vec2( 2.0,  1.0),
    vec2( 0.0,  2.0), vec2( 1.0,  2.0)
  );
  vec3 colors[12] = vec3[](
    b.rgb, c.rgb,
    e.rgb, f0.rgb, g.rgb, h.rgb,
    i.rgb, j.rgb, k.rgb, l.rgb,
    n.rgb, o.rgb
  );

  vec3 accum = vec3(0.0);
  float wTotal = 0.0;
  for (int t = 0; t < 12; t++) {
    vec2 v = offsets[t] - f;
    float u = v.x * dir.x + v.y * dir.y;
    float wPerp = -v.x * dir.y + v.y * dir.x;
    vec2 scaled = vec2(u * scale.y, wPerp * scale.x);
    float wt = lanczosWeight(dot(scaled, scaled), lob);
    accum += colors[t] * wt;
    wTotal += wt;
  }

  vec3 color = accum / max(wTotal, 1e-5);
  vec3 min4 = min(min(f0.rgb, g.rgb), min(j.rgb, k.rgb));
  vec3 max4 = max(max(f0.rgb, g.rgb), max(j.rgb, k.rgb));
  color = clamp(color, min4, max4);

  float alpha = mix(mix(f0.a, g.a, f.x), mix(j.a, k.a, f.x), f.y);
  fragColor = vec4(color, alpha);
}
`;

/**
 * Pass 4: Edge-Protected AMD RCAS + Wide Retinex Local Contrast + Natural Tone & White Balance.
 */
const RCAS_AND_TONE_FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uTexelSize;

uniform float uUnblur;
uniform float uClarity;
uniform float uExposure;
uniform float uContrast;
uniform float uHighlights;
uniform float uShadows;
uniform float uWhites;
uniform float uBlacks;
uniform float uVibrance;
uniform float uSaturation;
uniform float uTemperature;
uniform float uTint;
uniform float uVignette;
uniform float uFade;
uniform float uMonochrome;
uniform float uStrength;

in vec2 vUv;
out vec4 fragColor;

float getLuma(vec3 c) {
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

vec3 sampleRingBlur(vec2 uv, vec2 r) {
  return
    texture(uTex, uv + vec2(-r.x, -r.y)).rgb * 0.075 +
    texture(uTex, uv + vec2( 0.0, -r.y)).rgb * 0.125 +
    texture(uTex, uv + vec2( r.x, -r.y)).rgb * 0.075 +
    texture(uTex, uv + vec2(-r.x,  0.0)).rgb * 0.125 +
    texture(uTex, uv).rgb * 0.20 +
    texture(uTex, uv + vec2( r.x,  0.0)).rgb * 0.125 +
    texture(uTex, uv + vec2(-r.x,  r.y)).rgb * 0.075 +
    texture(uTex, uv + vec2( 0.0,  r.y)).rgb * 0.125 +
    texture(uTex, uv + vec2( r.x,  r.y)).rgb * 0.075;
}

float sobelEdge(vec2 uv, vec2 ts) {
  float nw = getLuma(texture(uTex, uv + vec2(-ts.x, -ts.y)).rgb);
  float n  = getLuma(texture(uTex, uv + vec2( 0.0,  -ts.y)).rgb);
  float ne = getLuma(texture(uTex, uv + vec2( ts.x, -ts.y)).rgb);
  float w  = getLuma(texture(uTex, uv + vec2(-ts.x,  0.0)).rgb);
  float e  = getLuma(texture(uTex, uv + vec2( ts.x,  0.0)).rgb);
  float sw = getLuma(texture(uTex, uv + vec2(-ts.x,  ts.y)).rgb);
  float s  = getLuma(texture(uTex, uv + vec2( 0.0,   ts.y)).rgb);
  float se = getLuma(texture(uTex, uv + vec2( ts.x,  ts.y)).rgb);
  float gx = (ne + 2.0 * e + se) - (nw + 2.0 * w + sw);
  float gy = (sw + 2.0 * s + se) - (nw + 2.0 * n + ne);
  return length(vec2(gx, gy)) * 0.25;
}

vec3 applyEdgeGatedRCAS(vec3 center, vec2 uv, vec2 ts, float amount) {
  if (amount <= 0.005) return center;

  // Protect flat/smooth surfaces completely from grain amplification
  float edge = sobelEdge(uv, ts * 1.5);
  float edgeMask = smoothstep(0.035, 0.13, edge);
  if (edgeMask <= 0.001) return center;

  vec3 n = texture(uTex, uv + vec2( 0.0, -ts.y)).rgb;
  vec3 s = texture(uTex, uv + vec2( 0.0,  ts.y)).rgb;
  vec3 w = texture(uTex, uv + vec2(-ts.x,  0.0)).rgb;
  vec3 e = texture(uTex, uv + vec2( ts.x,  0.0)).rgb;

  vec3 minRGB = min(min(n, s), min(w, e));
  vec3 maxRGB = max(max(n, s), max(w, e));
  vec3 minAll = min(minRGB, center);
  vec3 maxAll = max(maxRGB, center);

  vec3 hitMin = minAll / max(4.0 * maxRGB, vec3(1e-4));
  vec3 hitMax = (1.0 - maxAll) / max(4.0 * minRGB - 4.0, vec3(-1e-4));
  vec3 lobeRGB = max(-hitMin, hitMax);
  float lobe = max(-0.24, min(max(lobeRGB.r, max(lobeRGB.g, lobeRGB.b)), 0.0)) * amount * edgeMask;

  float rcpL = 1.0 / (4.0 * lobe + 1.0);
  return clamp((lobe * (n + s + w + e) + center) * rcpL, 0.0, 1.0);
}

void main() {
  vec4 rawSample = texture(uTex, vUv);
  vec3 rgb = applyEdgeGatedRCAS(rawSample.rgb, vUv, uTexelSize, uUnblur);

  // Wide Retinex-style local contrast (large radius avoids amplifying micro-grain)
  if (uClarity > 0.005) {
    vec3 blurWide = sampleRingBlur(vUv, uTexelSize * 14.0);
    float lum = getLuma(rgb);
    float wideDelta = lum - getLuma(blurWide);
    // Only boost macro structure differences > 0.015 so smooth skies stay spotless
    float macroGate = smoothstep(0.012, 0.06, abs(wideDelta));
    float midMask = 4.0 * lum * (1.0 - lum);
    rgb = clamp(rgb + vec3(wideDelta * uClarity * 0.68 * midMask * macroGate), 0.0, 1.0);
  }

  // Exposure + White Balance
  float expMult = pow(2.0, uExposure * 1.25);
  float temp = uTemperature * 0.20;
  float tint = uTint * 0.14;
  vec3 wb = vec3(1.0 + temp + tint * 0.35, 1.0 - tint * 0.7, 1.0 - temp + tint * 0.35);
  rgb *= expMult * wb;

  // Shadows & Highlights
  if (abs(uShadows) > 0.001 || abs(uHighlights) > 0.001) {
    float lum = clamp(getLuma(rgb), 0.0, 1.0);
    float shadowMask = pow(1.0 - lum, 2.2);
    float highlightMask = pow(lum, 2.0);
    float delta = (uShadows * 0.62) * shadowMask * (0.35 + lum * 0.65) + (uHighlights * 0.52) * highlightMask;
    rgb += vec3(delta);
  }

  // Whites & Blacks
  if (abs(uWhites) > 0.001 || abs(uBlacks) > 0.001) {
    float blackPt = -uBlacks * 0.11;
    float whitePt = 1.0 - uWhites * 0.11;
    rgb = (rgb - blackPt) / max(0.18, whitePt - blackPt);
  }

  // Contrast
  if (abs(uContrast) > 0.001) {
    float slope = tan((uContrast * 0.42 + 1.0) * 0.78539816);
    rgb = (rgb - 0.5) * slope + 0.5;
  }

  rgb = clamp(rgb, 0.0, 1.0);

  // Color: Monochrome OR Skin-Aware Vibrance + Saturation
  float lum = getLuma(rgb);
  if (uMonochrome > 0.5) {
    float bw = clamp(dot(rgb, vec3(0.32, 0.57, 0.11)), 0.0, 1.0);
    rgb = vec3(bw);
  } else {
    if (abs(uVibrance) > 0.001) {
      float maxC = max(rgb.r, max(rgb.g, rgb.b));
      float minC = min(rgb.r, min(rgb.g, rgb.b));
      float sat = maxC > 0.0 ? (maxC - minC) / maxC : 0.0;
      float skinWeight = (rgb.r > rgb.g && rgb.g > rgb.b) ? 0.62 : 1.0;
      float vBoost = uVibrance * 0.82 * (1.0 - sat) * skinWeight;
      rgb = mix(vec3(lum), rgb, 1.0 + vBoost);
    }
    if (abs(uSaturation) > 0.001) {
      rgb = mix(vec3(lum), rgb, 1.0 + uSaturation);
    }
  }

  if (uFade > 0.001) {
    float lift = uFade * 0.15;
    rgb = vec3(lift) + rgb * (1.0 - lift * 0.65);
  }

  if (uVignette > 0.001) {
    vec2 p = vUv * 2.0 - 1.0;
    float falloff = max(0.0, dot(p, p) - 0.35);
    rgb *= max(0.2, 1.0 - falloff * uVignette * 0.42);
  }

  rgb = clamp(rgb, 0.0, 1.0);
  vec3 finalRgb = mix(rawSample.rgb, rgb, clamp(uStrength, 0.0, 1.0));
  fragColor = vec4(finalRgb, rawSample.a);
}
`;

class WebGL2PhotoEngine {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private progDenoise: WebGLProgram;
  private progDeconv: WebGLProgram;
  private progEasu: WebGLProgram;
  private progRcas: WebGLProgram;
  private vao: WebGLVertexArrayObject;

  constructor() {
    this.canvas = document.createElement('canvas');
    const gl = this.canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
      premultipliedAlpha: false,
    });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;
    this.progDenoise = this.createProgram(VERT_SRC, DENOISE_FRAG);
    this.progDeconv = this.createProgram(VERT_SRC, RL_DECONVOLVE_FRAG);
    this.progEasu = this.createProgram(VERT_SRC, EASU_FRAG);
    this.progRcas = this.createProgram(VERT_SRC, RCAS_AND_TONE_FRAG);
    const vao = gl.createVertexArray();
    if (!vao) throw new Error('Failed to create VAO');
    this.vao = vao;
  }

  private compileShader(type: number, src: string): WebGLShader {
    const gl = this.gl;
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(shader) || 'Shader compile error';
      gl.deleteShader(shader);
      throw new Error(info);
    }
    return shader;
  }

  private createProgram(vertSrc: string, fragSrc: string): WebGLProgram {
    const gl = this.gl;
    const vs = this.compileShader(gl.VERTEX_SHADER, vertSrc);
    const fs = this.compileShader(gl.FRAGMENT_SHADER, fragSrc);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const info = gl.getProgramInfoLog(prog) || 'Program link failed';
      gl.deleteProgram(prog);
      throw new Error(info);
    }
    return prog;
  }

  private createTexture(width: number, height: number, source?: HTMLCanvasElement): WebGLTexture {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (source) {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }
    return tex;
  }

  private createFBO(tex: WebGLTexture): WebGLFramebuffer {
    const gl = this.gl;
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return fbo;
  }

  process(source: HTMLCanvasElement, params: GPUEnhanceParams): HTMLCanvasElement {
    const gl = this.gl;
    const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    const capDim = Math.min(4096, maxTex);

    const srcW = source.width;
    const srcH = source.height;
    const targetW = Math.min(capDim, Math.round(srcW * params.scale));
    const targetH = Math.min(capDim, Math.round(srcH * params.scale));

    const textures: WebGLTexture[] = [];
    const fbos: WebGLFramebuffer[] = [];

    try {
      const texSrc = this.createTexture(srcW, srcH, source);
      textures.push(texSrc);
      gl.bindVertexArray(this.vao);

      let currentTex = texSrc;
      let curW = srcW;
      let curH = srcH;

      // Pass 1: Two-Pass Cascaded Circular YCbCr SmartDeNoise (r=3 -> tightened r=2)
      if (params.denoise > 0.005) {
        const passesCfg: { radius: number; sigmaScale: number }[] =
          params.denoise > 0.25
            ? [
                { radius: 3, sigmaScale: 1.0 },
                { radius: 2, sigmaScale: 0.72 },
              ]
            : [{ radius: 2, sigmaScale: 0.9 }];
        for (const cfg of passesCfg) {
          const texDenoise = this.createTexture(curW, curH);
          const fboDenoise = this.createFBO(texDenoise);
          textures.push(texDenoise);
          fbos.push(fboDenoise);

          gl.bindFramebuffer(gl.FRAMEBUFFER, fboDenoise);
          gl.viewport(0, 0, curW, curH);
          gl.useProgram(this.progDenoise);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, currentTex);
          gl.uniform1i(gl.getUniformLocation(this.progDenoise, 'uTex'), 0);
          gl.uniform2f(gl.getUniformLocation(this.progDenoise, 'uTexelSize'), 1 / curW, 1 / curH);
          gl.uniform1f(gl.getUniformLocation(this.progDenoise, 'uDenoise'), params.denoise);
          gl.uniform1i(gl.getUniformLocation(this.progDenoise, 'uRadius'), cfg.radius);
          gl.uniform1f(gl.getUniformLocation(this.progDenoise, 'uSigmaScale'), cfg.sigmaScale);
          gl.drawArrays(gl.TRIANGLES, 0, 3);

          currentTex = texDenoise;
        }
      }

      // Pass 2: 2-Iteration Sobel Edge-Gated Richardson-Lucy Optical Deconvolution
      if (params.unblur > 0.15) {
        const observedTex = currentTex;
        let estimateTex = currentTex;
        for (let iter = 0; iter < 2; iter++) {
          const texNext = this.createTexture(curW, curH);
          const fboNext = this.createFBO(texNext);
          textures.push(texNext);
          fbos.push(fboNext);

          gl.bindFramebuffer(gl.FRAMEBUFFER, fboNext);
          gl.viewport(0, 0, curW, curH);
          gl.useProgram(this.progDeconv);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, observedTex);
          gl.uniform1i(gl.getUniformLocation(this.progDeconv, 'uObserved'), 0);
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, estimateTex);
          gl.uniform1i(gl.getUniformLocation(this.progDeconv, 'uEstimate'), 1);
          gl.uniform2f(gl.getUniformLocation(this.progDeconv, 'uTexelSize'), 1 / curW, 1 / curH);
          gl.uniform1f(gl.getUniformLocation(this.progDeconv, 'uAmount'), params.unblur);
          gl.drawArrays(gl.TRIANGLES, 0, 3);

          estimateTex = texNext;
        }
        currentTex = estimateTex;
      }

      // Pass 3: AMD FSR 1.0 EASU Edge-Adaptive Spatial Upsampling
      const passes = params.scale === 4 ? 2 : params.scale === 2 ? 1 : 0;
      for (let p = 0; p < passes; p++) {
        const nextW = p === passes - 1 ? targetW : Math.min(capDim, curW * 2);
        const nextH = p === passes - 1 ? targetH : Math.min(capDim, curH * 2);

        const texUp = this.createTexture(nextW, nextH);
        const fboUp = this.createFBO(texUp);
        textures.push(texUp);
        fbos.push(fboUp);

        gl.bindFramebuffer(gl.FRAMEBUFFER, fboUp);
        gl.viewport(0, 0, nextW, nextH);
        gl.useProgram(this.progEasu);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, currentTex);
        gl.uniform1i(gl.getUniformLocation(this.progEasu, 'uTex'), 0);
        gl.uniform2f(gl.getUniformLocation(this.progEasu, 'uInputSize'), curW, curH);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        currentTex = texUp;
        curW = nextW;
        curH = nextH;
      }

      // Pass 4: Edge-Gated AMD RCAS + Wide Retinex Local Contrast + Natural Tone
      this.canvas.width = curW;
      this.canvas.height = curH;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, curW, curH);
      gl.useProgram(this.progRcas);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, currentTex);

      const t = params.tone;
      const u = (name: string) => gl.getUniformLocation(this.progRcas, name);
      gl.uniform1i(u('uTex'), 0);
      gl.uniform2f(u('uTexelSize'), 1 / curW, 1 / curH);
      gl.uniform1f(u('uUnblur'), params.unblur);
      gl.uniform1f(u('uClarity'), params.clarity);
      gl.uniform1f(u('uExposure'), t.exposure / 100);
      gl.uniform1f(u('uContrast'), t.contrast / 100);
      gl.uniform1f(u('uHighlights'), t.highlights / 100);
      gl.uniform1f(u('uShadows'), t.shadows / 100);
      gl.uniform1f(u('uWhites'), t.whites / 100);
      gl.uniform1f(u('uBlacks'), t.blacks / 100);
      gl.uniform1f(u('uVibrance'), t.vibrance / 100);
      gl.uniform1f(u('uSaturation'), t.saturation / 100);
      gl.uniform1f(u('uTemperature'), t.temperature / 100);
      gl.uniform1f(u('uTint'), t.tint / 100);
      gl.uniform1f(u('uVignette'), t.vignette / 100);
      gl.uniform1f(u('uFade'), t.fade / 100);
      gl.uniform1f(u('uMonochrome'), t.monochrome ? 1 : 0);
      gl.uniform1f(u('uStrength'), params.strength);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.finish();

      const out = document.createElement('canvas');
      out.width = curW;
      out.height = curH;
      const outCtx = out.getContext('2d')!;
      outCtx.drawImage(this.canvas, 0, 0);
      return out;
    } finally {
      for (const fbo of fbos) gl.deleteFramebuffer(fbo);
      for (const tex of textures) gl.deleteTexture(tex);
    }
  }
}

let sharedEngine: WebGL2PhotoEngine | null = null;
let webgl2Failed = false;

export function isWebGL2Available(): boolean {
  if (webgl2Failed) return false;
  if (sharedEngine) return true;
  try {
    sharedEngine = new WebGL2PhotoEngine();
    return true;
  } catch {
    webgl2Failed = true;
    return false;
  }
}

export function runInstantGPUEnhance(
  source: HTMLCanvasElement,
  params: GPUEnhanceParams
): GPUEnhanceResult {
  const t0 = performance.now();

  if (isWebGL2Available() && sharedEngine) {
    const canvas = sharedEngine.process(source, params);
    return {
      canvas,
      width: canvas.width,
      height: canvas.height,
      durationMs: Math.max(1, Math.round(performance.now() - t0)),
      backend: 'webgl2',
    };
  }

  const outW = Math.min(4096, Math.round(source.width * params.scale));
  const outH = Math.min(4096, Math.round(source.height * params.scale));
  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, outW, outH);

  return {
    canvas: out,
    width: outW,
    height: outH,
    durationMs: Math.max(1, Math.round(performance.now() - t0)),
    backend: 'cpu-fast',
  };
}
