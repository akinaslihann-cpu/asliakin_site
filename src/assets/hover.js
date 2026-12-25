// Görsellerin üzerine gelince imleçten yayılan su dalgası (WebGL).
// Gücünü değiştirmek için: DALGA (kırılma), RENK (renk ayrışması), HIZ.
const DALGA = 0.014, RENK = 0.0045, HIZ = 3.2;

const VS = `attribute vec2 p; varying vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
const FS = `precision highp float; varying vec2 v;
uniform sampler2D t; uniform vec2 m, crop; uniform float h, c, time, asp;
vec2 fit(vec2 u){ u = clamp(u, 0., 1.); return (u-.5)*crop+.5; }
void main(){
  vec2 d = v - m; d.x *= asp; float r = length(d); vec2 n = r > .0001 ? d / r : vec2(0.);
  n.x /= asp;
  float near = 1. - smoothstep(0., .75, r);
  float w = sin(r*26. - time*${HIZ.toFixed(2)}) * ${DALGA.toFixed(4)} * h * near;
  w += sin(r*38. - time*9.) * .03 * c * (1. - smoothstep(0., .9, r));
  vec2 u = v + n * w; float a = ${RENK.toFixed(4)} * h * near + .01 * c;
  gl_FragColor = vec4(texture2D(t, fit(u+n*a)).r, texture2D(t, fit(u)).g, texture2D(t, fit(u-n*a)).b, 1.);
}`;

function layer() {
  const cv = document.createElement("canvas");
  cv.className = "fx";
  const gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  if (!gl) return null;
  const pr = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const sh = gl.createShader(k); gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(pr, sh);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p");
  const at = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const un = {}; for (const k of ["m", "crop", "h", "c", "time", "asp"]) un[k] = gl.getUniformLocation(pr, k);
  const L = { cv, img: null, h: 0, to: 0, c: 0, m: [0.5, 0.5], mt: [0.5, 0.5], run: false };

  const frame = (now) => {
    if (!L.img) { L.run = false; return; }
    L.h += (L.to - L.h) * 0.09; L.c *= 0.94;
    for (const i of [0, 1]) L.m[i] += (L.mt[i] - L.m[i]) * 0.14;
    gl.uniform2f(un.m, ...L.m); gl.uniform1f(un.h, L.h); gl.uniform1f(un.c, L.c); gl.uniform1f(un.time, now / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    cv.style.opacity = 1;
    if (!L.to && L.h < 0.01) { cv.remove(); cv.style.opacity = 0; L.img = null; L.run = false; return; }
    requestAnimationFrame(frame);
  };

  L.start = (img, m) => {
    const w = img.clientWidth, hh = img.clientHeight, s = Math.min(devicePixelRatio || 1, 2);
    if (!w || !img.complete || !img.naturalWidth) return false;
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); } catch { return false; }
    cv.width = w * s; cv.height = hh * s; gl.viewport(0, 0, cv.width, cv.height);
    const box = w / hh, pic = img.naturalWidth / img.naturalHeight; // object-fit: cover
    gl.uniform2f(un.crop, Math.min(1, box / pic), Math.min(1, pic / box)); gl.uniform1f(un.asp, box);
    const host = img.closest("picture") || img;
    if (getComputedStyle(host.parentElement).position === "static") host.parentElement.style.position = "relative";
    Object.assign(cv.style, { left: img.offsetLeft + "px", top: img.offsetTop + "px", width: w + "px", height: hh + "px", opacity: 0 });
    host.after(cv);
    L.img = img; L.to = 1; L.h = 0; L.c = 0; L.m = [...m]; L.mt = [...m];
    if (!L.run) { L.run = true; requestAnimationFrame(frame); }
    return true;
  };
  return L;
}

export function hover(images) {
  const pool = []; // iki katman yeter: biri açılırken diğeri söner
  const get = (img) => pool.find((l) => l.img === img) || pool.find((l) => !l.img) || (pool.length < 2 ? (pool.push(layer()), pool.at(-1)) : pool.reduce((a, b) => (a.h < b.h ? a : b)));
  for (const img of images) {
    const box = img.closest("a, button") || (img.closest("picture") || img).parentElement;
    const uv = (e) => { const r = img.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height].map((v) => Math.max(0, Math.min(1, v))); };
    let L = null;
    box.addEventListener("pointerenter", (e) => {
      if (pool.includes(null)) return;
      L = get(img);
      if (!L) return;
      if (L.img === img) { L.to = 1; return; }
      if (!L.start(img, uv(e))) L = null;
    });
    box.addEventListener("pointermove", (e) => { if (L?.img === img) L.mt = uv(e); });
    box.addEventListener("pointerdown", () => { if (L?.img === img) L.c = 1; });
    box.addEventListener("pointerleave", () => { if (L?.img === img) L.to = 0; L = null; });
  }
}
