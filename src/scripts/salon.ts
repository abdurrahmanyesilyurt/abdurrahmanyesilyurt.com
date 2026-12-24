// Giriş sahnesi: karanlık, ıslak zeminli bir salon. Tek ışık, ayakta duran ürün ekranlarından gelir.
// Kaydırınca kamera ilk ekranın içinden geçer, ekran Hakkımda bölümünün zemin rengine döner. Kütüphanesiz WebGL2, tek parça gölgelendirici.

const COUNT = 6;

const vertex = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const fragment = `#version 300 es
precision highp float;
precision highp sampler2DArray;
#define N ${COUNT}
#define LIGHT vec3(.796, .749, .710) // global.css'teki --light ile aynı
uniform sampler2DArray uTex;
uniform sampler2D uNoise;
uniform vec2 uRes;
uniform vec3 uEye, uRight, uUp, uFwd;
uniform float uLens, uGrain, uFlat, uShift;
uniform vec4 uPos[N];   // merkez, y ekseni etrafında açı
uniform vec3 uSize[N];  // yarım en, yarım boy, parlaklık
out vec4 o;

float hash(uvec3 v){ v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; return float(v.x ^ v.y) / 4294967295.; }
// Zeminin pürüzü: baştan üretilen, yan yana döşenen doku. Her kanal ayrı desen
float rough1(vec2 p){ return texture(uNoise, p / 16.).r; }
float rough2(vec2 p){ return texture(uNoise, p / 16. + .37).g; }

// Işının i. ekranın düzlemini kestiği yer: xy = görüntü koordinatı, z = uzaklık (kesmiyorsa -1)
vec3 hit(int i, vec3 ro, vec3 rd){
  float a = uPos[i].w; vec3 n = vec3(sin(a), 0., cos(a)), r = vec3(cos(a), 0., -sin(a));
  float d = dot(rd, n);
  float t = d < -1e-4 ? dot(uPos[i].xyz - ro, n) / d : -1.;
  vec3 q = ro + rd * t - uPos[i].xyz;
  return vec3(.5 + dot(q, r) / (2. * uSize[i].x), .5 - q.y / (2. * uSize[i].y), t);
}
float inside(vec2 uv, vec2 s){ vec2 e = smoothstep(-s, s, uv) * smoothstep(-s, s, 1. - uv); return e.x * e.y; }

void main(){
  vec2 px = gl_FragCoord.xy - .5 * uRes - vec2(0., uShift);
  vec3 rd = normalize(uFwd * uLens + uRight * px.x + uUp * px.y);
  float tFloor = rd.y < -1e-4 ? -uEye.y / rd.y : 1e5;

  // Ekranların kendisi
  vec3 screen = vec3(0.); float cover = 0., tScreen = 1e5;
  for (int i = 0; i < N; i++){
    vec3 h = hit(i, uEye, rd);
    vec2 dx = dFdx(h.xy), dy = dFdy(h.xy);
    vec2 s = max(abs(dx) + abs(dy), vec2(1e-5)) * .7;
    float m = h.z > 0. && h.z < tScreen && h.z < tFloor + .02 ? inside(h.xy, s) : 0.;
    if (m > 0.){
      vec3 c = textureGrad(uTex, vec3(h.xy, float(i)), dx, dy).rgb * uSize[i].z;
      if (i == 0) c = mix(c, LIGHT, uFlat);
      screen = mix(screen, c, m); cover = max(cover, m); if (m > .5) tScreen = h.z;
    }
  }

  vec3 light = vec3(0.);
  // Zemin: ıslak beton. Ekranlar hem aydınlatır hem yansır
  if (tFloor < tScreen && tFloor < 60.){
    vec3 p = uEye + rd * tFloor;
    float far = smoothstep(26., 6., tFloor);
    float wet = smoothstep(.40, .62, rough1(p.xz * .55 + 11.));
    vec2 bump = (vec2(rough1(p.xz * 3.1), rough2(p.xz * 3.1)) - .5) * mix(.10, .014, wet)
              + (vec2(rough1(p.xz * 13.), rough2(p.xz * 13.)) - .5) * mix(.12, .004, wet) * far;
    vec3 n = normalize(vec3(bump.x, 1., bump.y));
    vec3 rr = reflect(rd, n); rr.y = abs(rr.y);
    float rough = mix(.16, .018, wet);
    float fres = .05 + .95 * pow(1. - max(dot(-rd, n), 0.), 4.);
    float albedo = .10 + .16 * rough2(p.xz * 7.);
    for (int i = 0; i < N; i++){
      float a = uPos[i].w; vec3 sn = vec3(sin(a), 0., cos(a)), sr = vec3(cos(a), 0., -sin(a));
      vec3 q = p - uPos[i].xyz;
      vec2 lc = clamp(vec2(dot(q, sr) / uSize[i].x, -.35), -1., 1.);
      vec3 L = uPos[i].xyz + sr * lc.x * uSize[i].x + vec3(0., lc.y * uSize[i].y, 0.) - p;
      float d2 = dot(L, L); L /= sqrt(d2);
      vec3 near = textureLod(uTex, vec3(vec2(.5) + lc * vec2(.32, -.32), float(i)), 7.6).rgb * uSize[i].z;
      float area = uSize[i].x * uSize[i].y;
      light += near * albedo * area * max(-dot(L, sn), 0.) * (L.y + .12) / (d2 + 1.2) * 2.6;

      vec3 h = hit(i, p, rr);
      if (h.z > 0.){
        float spread = rough * h.z / uSize[i].x;
        float lod = log2(max(spread * 720., 1.)) + .4;
        vec2 e = vec2(.006) + spread * vec2(.7, .7 * uSize[i].x / uSize[i].y);
        float m = inside(h.xy, e);
        if (m > .001) light += textureLod(uTex, vec3(clamp(h.xy, .003, .997), float(i)), lod).rgb * uSize[i].z * m * mix(.55, 1.25, wet) * mix(fres, 1., .42);
      }
    }
    // Yazıların durduğu ön taraf daha loş
    light *= exp(-tFloor * .035) * mix(1., smoothstep(-.05, .46, gl_FragCoord.y / uRes.y), .7 * (1. - uFlat));
  }

  // Havadaki pus
  float tEnd = min(min(tFloor, tScreen), 40.);
  for (int i = 0; i < N; i++){
    vec3 c = uPos[i].xyz - uEye; float tc = clamp(dot(c, rd), 0., tEnd);
    vec3 q = (uEye + rd * tc - uPos[i].xyz) / vec3(uSize[i].x, uSize[i].y, uSize[i].x);
    vec3 col = textureLod(uTex, vec3(.5, .5, float(i)), 9.).rgb * uSize[i].z;
    light += col * .13 * exp(-dot(q, q) * .55) * (1. - .75 * cover);
  }

  light *= 1. - uFlat;
  vec3 col = mix(1. - exp(-light * 1.5), screen + light * .25, cover);
  col += (1. - uFlat) * (1. - cover) * vec3(.012, .012, .014);
  // Menünün arkası
  col *= 1. - .8 * (1. - uFlat) * smoothstep(.86, 1., gl_FragCoord.y / uRes.y);
  vec2 v = gl_FragCoord.xy / uRes - .5;
  col *= 1. - (1. - uFlat) * .7 * dot(v, v);
  float g = (hash(uvec3(gl_FragCoord.xy / 1.4, uGrain)) + hash(uvec3(gl_FragCoord.xy / 2.3 + 900., uGrain))) * .5 - .5;
  col += g * (1. - uFlat) * (.030 + .075 * sqrt(max(col.g, 0.))) * (1. - .6 * cover);
  o = vec4(col, 1.);
}`;

type Vec3 = [number, number, number];

export interface Screen {
  src: string;
  /** Ekranın ortası (metre), kendi etrafındaki açısı, eni ve boyu */
  at: Vec3;
  turn: number;
  size: [number, number];
}

export interface View {
  eye: Vec3;
  look: Vec3;
  /** Dikey görüş açısı (derece) */
  fov: number;
}

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mix3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const unit = (v: Vec3): Vec3 => {
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
};
/** Döşenebilir, dört katmanlı gürültü; 16 birimde bir kendini tekrarlar */
function noiseSheet(size: number) {
  const data = new Uint8Array(size * size * 4);
  for (const channel of [0, 1]) {
    const sum = new Float32Array(size * size);
    for (const [cells, weight] of [
      [16, 0.5],
      [32, 0.27],
      [64, 0.15],
      [128, 0.08],
    ]) {
      const grid = Float32Array.from({ length: cells * cells }, Math.random);
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          const gx = (x / size) * cells;
          const gy = (y / size) * cells;
          const ix = Math.floor(gx);
          const iy = Math.floor(gy);
          const fx = (gx - ix) ** 2 * (3 - 2 * (gx - ix));
          const fy = (gy - iy) ** 2 * (3 - 2 * (gy - iy));
          const g = (a: number, b: number) => grid[((iy + b) % cells) * cells + ((ix + a) % cells)];
          sum[y * size + x] += weight * mix(mix(g(0, 0), g(1, 0), fx), mix(g(0, 1), g(1, 1), fx), fy);
        }
    }
    sum.forEach((value, i) => (data[i * 4 + channel] = value * 255));
  }
  return data;
}
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function startScene(canvas: HTMLCanvasElement, screens: Screen[], views: { wide: View; tall: View }, still: boolean) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, 'p');
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    res: at('uRes'),
    eye: at('uEye'),
    right: at('uRight'),
    up: at('uUp'),
    fwd: at('uFwd'),
    lens: at('uLens'),
    grain: at('uGrain'),
    flat: at('uFlat'),
    shift: at('uShift'),
    pos: at('uPos'),
    size: at('uSize'),
  };

  const W = 1440;
  const H = 900;
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 11, gl.RGBA8, W, H, COUNT);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);

  const NOISE = 512;
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, NOISE, NOISE, 0, gl.RGBA, gl.UNSIGNED_BYTE, noiseSheet(NOISE));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform1i(at('uNoise'), 1);
  gl.activeTexture(gl.TEXTURE0);

  const ready = Promise.all(
    screens.map(async ({ src }, i) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      // Katmanların hepsi aynı boyda olmalı; ekranın gerçek oranı sahnedeki enden boydan gelir
      const sheet = document.createElement('canvas');
      sheet.width = W;
      sheet.height = H;
      sheet.getContext('2d')!.drawImage(image, 0, 0, W, H);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, W, H, 1, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    }),
  ).then(() => {
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    loaded = true;
    kick();
  });

  gl.uniform4fv(
    u.pos,
    screens.flatMap(({ at, turn }) => [...at, turn]),
  );

  let loaded = false;
  /** Ekranların yanmaya başladığı an; o zamana kadar salon karanlık */
  let startedAt = Infinity;
  let walk = 0;
  let focus = -1;
  let visible = true;
  let frame = 0;
  let last = 0;
  // Zayıf ekran kartında çözünürlük kademe kademe düşer
  let sharpness = 1.5;
  let slow = 0;
  const level = screens.map(() => 1);
  const stand: Vec3 = [0, 0, 0];
  const gaze: Vec3 = [0, 0, -1];
  let started = false;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  const draw = (now: number) => {
    const ratio = Math.min(devicePixelRatio || 1, sharpness);
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    slow = now - last > 24 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 24 && sharpness > 0.75) {
      sharpness -= 0.25;
      slow = 0;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const ease = still ? 1 : 1 - Math.exp(-dt * 3.2);
    const glide = still ? 1 : ease * 0.7;
    const wide = w >= h * 0.95;
    const view = wide ? views.wide : views.tall;
    // Kısa ekranda sahne yukarı kayar, adın üstüne binmesin.
    const lift = Math.max(0, (wide ? 560 : 720) - canvas.clientHeight) * ratio * (wide ? 0.25 : 0.8);

    // Seçilen ekran parlar. Kamera onun önüne geçer, yüksektekiler için öndeki ekranların üstüne çıkar;
    // ekran her pencerede yazıların üstünde kalan boşluğa sığar.
    screens.forEach((_, i) => (level[i] = mix(level[i], focus < 0 || focus === i ? 1 : 0.18, ease)));
    let eyeWish = view.eye;
    let lookWish = view.look;
    if (focus >= 0) {
      const { at, turn, size } = screens[focus];
      const span = 2 * Math.tan((view.fov * Math.PI) / 360);
      const away = Math.max(size[0] / (span * (w / h) * (wide ? 0.42 : 0.84)), size[1] / (span * (wide ? 0.42 : 0.4)));
      const side = turn * 0.6;
      eyeWish = [at[0] + Math.sin(side) * away, Math.max(view.eye[1], at[1] - 1.9), at[2] + Math.cos(side) * away];
      lookWish = [at[0], at[1] - away * span * ((wide ? 0.13 : 0.17) - lift / h), at[2]];
    }
    // Bakış yönü uzaklıktan bağımsız olsun diye birim vektörle taşınır
    const aim = unit([lookWish[0] - eyeWish[0], lookWish[1] - eyeWish[1], lookWish[2] - eyeWish[2]]);
    for (let k = 0; k < 3; k++) {
      stand[k] = started ? mix(stand[k], eyeWish[k], glide) : eyeWish[k];
      gaze[k] = started ? mix(gaze[k], aim[k], glide) : aim[k];
    }
    started = true;
    pointer.x = mix(pointer.x, pointer.tx, ease);
    pointer.y = mix(pointer.y, pointer.ty, ease);

    const s = screens[0];
    const lensAt = (fov: number) => h / 2 / Math.tan((fov * Math.PI) / 360);
    // Yürüyüşün sonu: ekranın tam karşısı, ekran pencereyi tümüyle kaplar
    const endFov = 34;
    const share = 1.08 * Math.max(w, h * (s.size[0] / s.size[1]));
    const away = (s.size[0] * lensAt(endFov)) / share;
    const front: Vec3 = [Math.sin(s.turn), 0, Math.cos(s.turn)];
    const endEye: Vec3 = [s.at[0] + front[0] * away, s.at[1], s.at[2] + front[2] * away];

    const since = (now - startedAt) / 1000;
    // Açılışta kamera geriden gelir
    const back = still || walk > 0 ? 0 : 2.6 * (1 - Math.min(1, Math.max(0, since) / 3)) ** 3;
    const k = walk * walk * (3 - 2 * walk);
    const sway = still ? 0 : (1 - k) * 0.05;
    const free = 1 - k;
    const eye = mix3(
      [
        stand[0] + pointer.x * 0.35 + Math.sin(now / 3100) * sway * 2,
        stand[1] - pointer.y * 0.12 + Math.sin(now / 2300) * sway,
        stand[2] + back,
      ],
      endEye,
      k,
    );
    const fwd = unit(mix3(gaze, [-front[0], 0, -front[2]], k));
    const right = unit(cross(fwd, [0, 1, 0]));
    const up = cross(right, fwd);

    // Açılışta ekranlar sırayla yanar
    const power = screens.map((_, i) => {
      if (still) return 1;
      const age = since - i * 0.22;
      if (age <= 0) return 0;
      return Math.min(1, age / 0.35) * (age < 0.5 ? 0.62 + 0.38 * Math.sign(Math.sin(age * 46)) : 1);
    });

    gl.uniform2f(u.res, w, h);
    gl.uniform3fv(u.eye, eye);
    gl.uniform3fv(u.right, right);
    gl.uniform3fv(u.up, up);
    gl.uniform3fv(u.fwd, fwd);
    gl.uniform1f(u.lens, lensAt(mix(view.fov, endFov, k)));
    gl.uniform1f(u.shift, mix(lift, 0, k));
    gl.uniform1f(u.grain, still ? 1 : Math.floor(now / 55) % 97);
    gl.uniform1f(u.flat, Math.min(1, Math.max(0, (walk - 0.5) / 0.4)));
    gl.uniform3fv(
      u.size,
      screens.flatMap(({ size }, i) => [size[0] / 2, size[1] / 2, power[i] * mix(i === 0 ? 1 : 1 - k, level[i], free)]),
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (now: number) => {
    frame = 0;
    if (loaded) draw(now);
    if (visible && !still) kick();
  };
  function kick() {
    if (!frame) frame = requestAnimationFrame(loop);
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) kick();
  }).observe(canvas);
  new ResizeObserver(kick).observe(canvas);
  if (!still && matchMedia('(hover: hover)').matches)
    addEventListener('pointermove', (event) => {
      pointer.tx = (event.clientX / innerWidth - 0.5) * 2;
      pointer.ty = (event.clientY / innerHeight - 0.5) * 2;
    });

  return {
    ready,
    /** Ekranları sırayla yakar */
    light() {
      startedAt = performance.now();
      kick();
    },
    focus(index: number) {
      focus = index;
      kick();
    },
    setWalk(value: number) {
      if (value === walk) return;
      walk = value;
      kick();
    },
  };
}
