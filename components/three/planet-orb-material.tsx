'use client'

import * as THREE from 'three'

/**
 * 把 hex 颜色转成 HSL 色相角度（0-360），用于驱动 Orb shader 的 hue 旋转。
 * Orb 默认 baseColor 主调是紫色（≈ 276°），所以我们减去基准让 PALETTE 颜色大致对齐。
 */
export function hexToHueDegrees(hex: string): number {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.slice(0, 2), 16) / 255
  const g = parseInt(clean.slice(2, 4), 16) / 255
  const b = parseInt(clean.slice(4, 6), 16) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  let h = 0
  if (d !== 0) {
    if (max === r) h = 60 * (((g - b) / d) % 6)
    else if (max === g) h = 60 * ((b - r) / d + 2)
    else h = 60 * ((r - g) / d + 4)
  }
  return (h - 276 + 720) % 360
}

function mixHex(a: string, b: string, t: number) {
  return `#${new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()}`
}

function scaleHex(hex: string, factor: number) {
  const c = new THREE.Color(hex)
  c.multiplyScalar(factor)
  return `#${c.getHexString()}`
}

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uHue;
  uniform float uHover;
  uniform float uRot;
  uniform float uHoverIntensity;
  varying vec2 vUv;

  vec3 rgb2yiq(vec3 c) {
    float y = dot(c, vec3(0.299, 0.587, 0.114));
    float i = dot(c, vec3(0.596, -0.274, -0.322));
    float q = dot(c, vec3(0.211, -0.523, 0.312));
    return vec3(y, i, q);
  }
  vec3 yiq2rgb(vec3 c) {
    float r = c.x + 0.956 * c.y + 0.621 * c.z;
    float g = c.x - 0.272 * c.y - 0.647 * c.z;
    float b = c.x - 1.106 * c.y + 1.703 * c.z;
    return vec3(r, g, b);
  }
  vec3 adjustHue(vec3 color, float hueDeg) {
    float hueRad = hueDeg * 3.14159265 / 180.0;
    vec3 yiq = rgb2yiq(color);
    float cosA = cos(hueRad);
    float sinA = sin(hueRad);
    float i = yiq.y * cosA - yiq.z * sinA;
    float q = yiq.y * sinA + yiq.z * cosA;
    yiq.y = i;
    yiq.z = q;
    return yiq2rgb(yiq);
  }
  vec3 hash33(vec3 p3) {
    p3 = fract(p3 * vec3(0.1031, 0.11369, 0.13787));
    p3 += dot(p3, p3.yxz + 19.19);
    return -1.0 + 2.0 * fract(vec3(
      p3.x + p3.y,
      p3.x + p3.z,
      p3.y + p3.z
    ) * p3.zyx);
  }
  float snoise3(vec3 p) {
    const float K1 = 0.333333333;
    const float K2 = 0.166666667;
    vec3 i = floor(p + (p.x + p.y + p.z) * K1);
    vec3 d0 = p - (i - (i.x + i.y + i.z) * K2);
    vec3 e = step(vec3(0.0), d0 - d0.yzx);
    vec3 i1 = e * (1.0 - e.zxy);
    vec3 i2 = 1.0 - e.zxy * (1.0 - e);
    vec3 d1 = d0 - (i1 - K2);
    vec3 d2 = d0 - (i2 - K1);
    vec3 d3 = d0 - 0.5;
    vec4 h = max(0.6 - vec4(
      dot(d0, d0), dot(d1, d1), dot(d2, d2), dot(d3, d3)
    ), 0.0);
    vec4 n = h * h * h * h * vec4(
      dot(d0, hash33(i)),
      dot(d1, hash33(i + i1)),
      dot(d2, hash33(i + i2)),
      dot(d3, hash33(i + 1.0))
    );
    return dot(vec4(31.316), n);
  }

  const vec3 baseColor1 = vec3(0.611765, 0.262745, 0.996078);
  const vec3 baseColor2 = vec3(0.298039, 0.760784, 0.913725);
  const vec3 baseColor3 = vec3(0.062745, 0.078431, 0.600000);

  // 虚拟光源（斜前上方，提供立体阴影）
  const vec3 LIGHT_DIR = vec3(0.447, 0.596, 0.669);

  vec4 drawPlanet(vec2 uv) {
    float len = length(uv);
    if (len >= 1.0) return vec4(0.0);

    vec3 color1 = adjustHue(baseColor1, uHue);
    vec3 color2 = adjustHue(baseColor2, uHue);
    vec3 color3 = adjustHue(baseColor3, uHue);

    // 球面法线：把平面 uv 升成单位球面 (x, y, z=sqrt(1-r^2))
    float z = sqrt(1.0 - len * len);
    vec3 normal = vec3(uv.x, uv.y, z);

    // 表面流光云纹：两层不同频率的 3D noise，采样球面点 + 时间偏移
    float n1 = snoise3(normal * 2.0 + vec3(0.0, 0.0, uTime * 0.22)) * 0.5 + 0.5;
    float n2 = snoise3(normal * 4.8 + vec3(7.3, 7.3, 7.3 + uTime * 0.35)) * 0.5 + 0.5;
    float surface = clamp(n1 * 0.65 + n2 * 0.45, 0.0, 1.0);

    // 基础星球色：深底 → 高光带（类木星云层感）
    vec3 base = mix(color3 * 0.55, color1, smoothstep(0.25, 0.8, surface));
    base = mix(base, color2, smoothstep(0.65, 1.0, surface));

    // lambert 漫反射 + 环境光（环境光高一些保证阴影面也能看到颜色）
    float diffuse = max(dot(normal, LIGHT_DIR), 0.0);
    vec3 lit = base * (0.45 + diffuse * 0.9);

    // rim light（边缘菲涅尔），强调球体轮廓与大气辉光
    float rim = pow(1.0 - z, 2.4);
    lit += rim * color2 * 0.42;

    // 沿经度旋转的光带，让自转肉眼可辨（不依赖 uRot 也能看到流光）
    float ang = atan(uv.y, uv.x);
    float band = pow(max(0.0, cos(ang + uTime * 0.9)), 8.0);
    lit += band * color2 * 0.28 * (0.35 + surface);

    // hover 时额外热辉
    lit += uHover * color2 * 0.18 * (0.3 + diffuse);

    // 边缘柔化抗锯齿（GLSL ES 1.0 要求 edge0<edge1，用 1 - smoothstep 反转）
    float alpha = 1.0 - smoothstep(0.965, 1.0, len);
    return vec4(lit, alpha);
  }

  void main() {
    // plane 自带 [0,1] UV，转到 [-1,1] 居中坐标系
    vec2 uv = (vUv - 0.5) * 2.0;

    // 自转：绕 z 轴旋转 uv，让表面纹理跟着转（肉眼可见的星球自转）
    float s = sin(uRot);
    float c = cos(uRot);
    uv = vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y);

    // hover 时轻微鼓胀扰动
    uv.x += uHover * uHoverIntensity * 0.06 * sin(uv.y * 8.0 + uTime);
    uv.y += uHover * uHoverIntensity * 0.06 * sin(uv.x * 8.0 + uTime);

    vec4 col = drawPlanet(uv);
    // 场景启用了低阈值（0.22）Bloom，压到 0.8 防止核心过曝，保留立体明暗
    gl_FragColor = vec4(col.rgb * 0.8, col.a);
  }
`

export function createPlanetOrbMaterial(hue: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uRot: { value: 0 },
      uHover: { value: 0 },
      uHoverIntensity: { value: 0.35 },
      uHue: { value: hue },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
  })
}

const luxuryVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const luxuryCoreFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uHover;
  uniform vec3 uBase;
  uniform vec3 uAccent;
  uniform vec3 uShadow;
  uniform float uLuxury;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;
  varying vec2 vUv;

  vec3 hash33(vec3 p3) {
    p3 = fract(p3 * vec3(0.1031, 0.11369, 0.13787));
    p3 += dot(p3, p3.yxz + 19.19);
    return -1.0 + 2.0 * fract(vec3(
      p3.x + p3.y,
      p3.x + p3.z,
      p3.y + p3.z
    ) * p3.zyx);
  }

  float snoise3(vec3 p) {
    const float K1 = 0.333333333;
    const float K2 = 0.166666667;
    vec3 i = floor(p + (p.x + p.y + p.z) * K1);
    vec3 d0 = p - (i - (i.x + i.y + i.z) * K2);
    vec3 e = step(vec3(0.0), d0 - d0.yzx);
    vec3 i1 = e * (1.0 - e.zxy);
    vec3 i2 = 1.0 - e.zxy * (1.0 - e);
    vec3 d1 = d0 - (i1 - K2);
    vec3 d2 = d0 - (i2 - K1);
    vec3 d3 = d0 - 0.5;
    vec4 h = max(0.6 - vec4(dot(d0,d0), dot(d1,d1), dot(d2,d2), dot(d3,d3)), 0.0);
    vec4 n = h * h * h * h * vec4(
      dot(d0, hash33(i)),
      dot(d1, hash33(i + i1)),
      dot(d2, hash33(i + i2)),
      dot(d3, hash33(i + 1.0))
    );
    return dot(vec4(31.316), n);
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewDir);
    vec3 l1 = normalize(vec3(0.42, 0.78, 0.46));
    vec3 l2 = normalize(vec3(-0.58, 0.15, 0.8));
    vec3 h1 = normalize(l1 + v);
    vec3 h2 = normalize(l2 + v);

    float marbleA = snoise3(n * 3.6 + vec3(0.0, uTime * 0.18, 0.0)) * 0.5 + 0.5;
    float marbleB = snoise3(n * 8.5 + vec3(7.1, 2.7, uTime * 0.08)) * 0.5 + 0.5;
    float latBand = sin(vUv.y * 18.0 + marbleA * 4.0 + uTime * 0.15) * 0.5 + 0.5;
    float veins = smoothstep(0.48, 0.8, marbleA * 0.65 + marbleB * 0.35);

    vec3 col = mix(uShadow, uBase, smoothstep(0.12, 0.85, marbleA));
    col = mix(col, uAccent, veins * mix(0.35, 0.7, uLuxury));
    col += uAccent * latBand * 0.08 * (0.4 + uLuxury);

    float diff1 = max(dot(n, l1), 0.0);
    float diff2 = max(dot(n, l2), 0.0);
    float spec1 = pow(max(dot(n, h1), 0.0), mix(18.0, 42.0, uLuxury));
    float spec2 = pow(max(dot(n, h2), 0.0), mix(10.0, 28.0, uLuxury));
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.1);

    vec3 lit = col * (0.24 + diff1 * 0.95 + diff2 * 0.28);
    lit += uAccent * spec1 * mix(0.3, 0.75, uLuxury);
    lit += vec3(1.0, 0.92, 0.82) * spec2 * 0.22;
    lit += uAccent * fresnel * mix(0.12, 0.28, uLuxury);
    lit += uHover * uAccent * (0.08 + fresnel * 0.22);

    gl_FragColor = vec4(lit, 1.0);
  }
`

const luxuryShellFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uHover;
  uniform vec3 uTint;
  uniform float uStrength;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewDir);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.2);
    float ripple = sin((n.y + n.x) * 10.0 + uTime * 1.2) * 0.5 + 0.5;
    float alpha = fresnel * (0.16 + ripple * 0.12) * uStrength + uHover * 0.12;
    vec3 col = uTint * (0.18 + fresnel * 0.85 + ripple * 0.18);
    gl_FragColor = vec4(col, alpha);
  }
`

export function createPlanetCoreMaterial(color: string, kind: 'person' | 'department') {
  const base = color
  const accent = kind === 'person' ? mixHex(color, '#fff0d6', 0.45) : mixHex(color, '#ffd58a', 0.38)
  const shadow =
    kind === 'person' ? scaleHex(color, 0.22) : mixHex(scaleHex(color, 0.18), '#120d08', 0.5)

  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uBase: { value: new THREE.Color(base) },
      uAccent: { value: new THREE.Color(accent) },
      uShadow: { value: new THREE.Color(shadow) },
      uLuxury: { value: kind === 'person' ? 0.45 : 0.92 },
    },
    vertexShader: luxuryVertexShader,
    fragmentShader: luxuryCoreFragmentShader,
  })
}

export function createPlanetShellMaterial(color: string, kind: 'person' | 'department') {
  const tint = kind === 'person' ? mixHex(color, '#f6d7ff', 0.3) : mixHex(color, '#ffd9a3', 0.55)

  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uTint: { value: new THREE.Color(tint) },
      uStrength: { value: kind === 'person' ? 0.9 : 1.12 },
    },
    vertexShader: luxuryVertexShader,
    fragmentShader: luxuryShellFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  })
}
