'use strict';
/* HunterStrike: Reborn to Rise engine: model packs, one shared vertex-lit material. */
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lin = h => { const c = new THREE.Color(h); return new THREE.Vector3(c.r * c.r, c.g * c.g, c.b * c.b); };
/* Model packs are zlib-compressed (less than half the download). Phones without DecompressionStream use the small decoder below. */
function unpack(ab) {
  const u = new Uint8Array(ab); if (u[0] === 83) return ab; // 'S': already plain
  if (window.DecompressionStream) { try { const r = new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(); r.catch(() => {}); return Promise.race([r, new Promise((_, no) => setTimeout(no, 1200))]).catch(() => inflate(u)); } catch (e) {} }
  return inflate(u);
}
function inflate(s) {
  let p = 2, bb = 0, bn = 0, o = 0, out = new Uint8Array(s.length * 4); const need = n => { if (o + n > out.length) { const t = new Uint8Array(Math.max(out.length * 2, o + n)); t.set(out); out = t; } };
  const bits = n => { while (bn < n) { bb |= s[p++] << bn; bn += 8; } const v = bb & ((1 << n) - 1); bb >>>= n; bn -= n; return v; };
  const tree = L => { const c = new Uint16Array(16), f = new Uint16Array(16), y = new Uint16Array(L.length); for (const l of L) if (l) c[l]++; for (let i = 1; i < 16; i++) f[i] = f[i - 1] + c[i - 1]; for (let i = 0; i < L.length; i++) if (L[i]) y[f[L[i]]++] = i; return { c, y }; };
  const sym = t => { let code = 0, first = 0, idx = 0; for (let l = 1; l < 16; l++) { if (!bn) { bb = s[p++]; bn = 8; } code |= bb & 1; bb >>>= 1; bn--; const c = t.c[l]; if (code - c < first) return t.y[idx + code - first]; idx += c; first = (first + c) << 1; code <<= 1; } throw new Error('bad pack'); };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  for (let last = 0; !last;) {
    last = bits(1); const k = bits(2);
    if (k === 0) { bn = 0; bb = 0; const n = s[p] | s[p + 1] << 8; p += 4; need(n); out.set(s.subarray(p, p + n), o); o += n; p += n; continue; }
    let lt, dt; if (k === 1) { const L = new Uint8Array(288).fill(8); L.fill(9, 144, 256); L.fill(7, 256, 280); lt = tree(L); dt = tree(new Uint8Array(30).fill(5)); }
    else { const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, C = new Uint8Array(19); for (let i = 0; i < nc; i++) C[OR[i]] = bits(3); const ct = tree(C), L = new Uint8Array(nl + nd); for (let i = 0; i < nl + nd;) { const y = sym(ct); if (y < 16) L[i++] = y; else { const v = y === 16 ? L[i - 1] : 0; let n = y === 16 ? 3 + bits(2) : y === 17 ? 3 + bits(3) : 11 + bits(7); while (n--) L[i++] = v; } } lt = tree(L.subarray(0, nl)); dt = tree(L.subarray(nl)); }
    for (;;) { const y = sym(lt); if (y < 256) { need(1); out[o++] = y; } else if (y === 256) break; else { let n = LB[y - 257] + bits(LX[y - 257]); const d = sym(dt), D = DB[d] + bits(d < 2 ? 0 : (d >> 1) - 1); need(n); while (n--) { out[o] = out[o - D]; o++; } } }
  }
  return out.buffer.slice(0, o);
}
/* Packs arrive as script files: every host serves those, and a request that never answers is given up and asked again. */
const _pk = {}; let loadNote = '';
window.PK = (n, s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); _pk[n] = u.buffer; };
function script(name, k) {
  return new Promise((ok, no) => {
    const e = document.createElement('script'); let end = 0; const fin = (f, v) => { if (end) return; end = 1; clearTimeout(t); e.remove(); f(v); };
    const t = setTimeout(() => { loadNote = name + ' slow'; fin(no, new Error('pack ' + name + ' timed out')); }, 9000 + k * 9000);
    e.onload = () => { const b = _pk[name]; delete _pk[name]; b ? fin(ok, b) : fin(no, new Error('pack ' + name + ' empty')); }; e.onerror = () => { loadNote = name + ' refused'; fin(no, new Error('pack ' + name + ' failed')); };
    e.async = true; e.src = 'packs/' + name + '.js' + (k ? '?r=' + k : ''); document.head.appendChild(e);
  });
}
const GFX = {
  packs: {}, _load: {},
  U: { // uniforms shared by every material: one write per frame for the whole scene
    uSun: { value: V3(.45, .8, .4).normalize() }, uSunC: { value: V3(1, 1, 1) }, uSky: { value: V3(.6, .7, .8) }, uGnd: { value: V3(.4, .35, .3) }, uRim: { value: V3(.3, .3, .3) },
    uFog: { value: V3(.6, .8, 1) }, uFogR: { value: new THREE.Vector2(26, 75) }, uFlash: { value: new THREE.Vector4(0, 0, 0, 0) }, uFlashC: { value: V3(1, .8, .4) }, uTime: { value: 0 }, uLM: { value: null }, uLB: { value: new THREE.Vector4(0, 0, 1, 1) }, uLK: { value: 0 }
  },
  VS: `
#include <skinning_pars_vertex>
attribute vec4 color;
uniform vec3 uSun,uSunC,uSky,uGnd,uRim,uFog,uTint,uOutline,uFlashC; uniform vec2 uFogR; uniform vec4 uFlash,uLB; uniform float uHit,uLK; uniform sampler2D uLM;
varying vec3 vC;
void main(){
  vec3 objectNormal=normal;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  vec3 transformed=position;
  #include <skinning_vertex>
  mat4 mm=modelMatrix;
  #ifdef USE_INSTANCING
    mm=mm*instanceMatrix;
  #endif
  vec4 wp=mm*vec4(transformed,1.);
  vec3 n=normalize(mat3(mm)*objectNormal), v=normalize(cameraPosition-wp.xyz), c=color.rgb*color.rgb*uTint;
  #ifdef USE_INSTANCING_COLOR
    c*=instanceColor;
  #endif
  if(color.a>.9){
    float d=dot(n,uSun), l=smoothstep(-.25,.75,d);
    vec3 L=mix(uGnd,uSky,n.y*.5+.5)+uSunC*l;
    if(uLK>0.){ vec3 q=texture2D(uLM,(wp.xz-uLB.xy)*uLB.zw).rgb*2.; L=L*mix(vec3(1.),q,uLK*.75)+q*q*uLK*.1*(1.2-clamp(wp.y*.3,0.,1.)); }
    vec3 f=uFlash.xyz-wp.xyz; L+=uFlashC*uFlash.w/(1.+dot(f,f)*.35);
    float r=1.-max(dot(n,v),0.); c=c*L+uRim*r*r*r*(.35+.65*max(n.y,0.));
    c=mix(c,vec3(1.25),uHit);
  } else if(color.a<.1) c=mix(uOutline,vec3(1.3),uHit); else c*=1.7;
  float k=smoothstep(uFogR.x,uFogR.y,distance(cameraPosition,wp.xyz)); c=mix(c,uFog,k);
  vC=c;
  gl_Position=projectionMatrix*viewMatrix*wp;
}`,
  FS: `varying vec3 vC; uniform float uAlpha; void main(){ vec3 c=vC; c=c/(1.+max(c-.75,0.)*.45); gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),uAlpha); }`,
  mat(o) {
    o = o || {};
    const m = new THREE.ShaderMaterial({ vertexShader: this.VS, fragmentShader: this.FS, skinning: !!o.skin, transparent: !!o.alpha, side: o.double ? THREE.DoubleSide : THREE.FrontSide,
      uniforms: Object.assign({ uTint: { value: V3(1, 1, 1) }, uOutline: { value: o.outline || V3(.012, .008, .03) }, uHit: { value: 0 }, uAlpha: { value: 1 } }, this.U) });
    for (const k in this.U) m.uniforms[k] = this.U[k]; return m;
  },
  load(name) {
    if (this._load[name]) return this._load[name]; if (name === 'weap2' && !this.packs.weap) return this.load('weap').then(() => this.load('weap2'));
    const go = (n, k) => script(name, k).catch(e => { if (n > 0) return new Promise(r => setTimeout(r, 400)).then(() => go(n - 1, k + 1)); throw e; });
    return this._load[name] = go(3, 0).then(unpack).then(b => {
      const L = new DataView(b).getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, L))), P = this.packs[name] = { geos: {}, h };
      for (const k in h) { h[k].base = 8 + L + h[k].o; h[k].buf = b; h[k].pack = name; }
      if (name === 'weap2') { for (const k in h) { h[k].pack = 'weap'; this.packs.weap.h[k] = h[k]; } } return P;
    }).catch(e => { delete this._load[name]; throw e; });
  },
  has(name) { return !!this.packs[name]; },
  free(name) { const p = this.packs[name]; if (!p) return; for (const k in p.geos) p.geos[k].dispose(); delete this.packs[name]; delete this._load[name]; },
  raw(m) { // typed views over the pack, no copies
    if (m._r) return m._r;
    const v = m.v, b = m.base, B = m.buf; let o = b + v * 16;
    const r = { p: new Int16Array(B, b, v * 4), n: new Int8Array(B, b + v * 8, v * 4), c: new Uint8Array(B, b + v * 12, v * 4) };
    if (m.nodes) { r.j = new Uint8Array(B, o, v * 4); r.w = new Uint8Array(B, o + v * 4, v * 4); o += v * 8; }
    r.i = new Uint16Array(B, o, m.i); return r;
  },
  // geometry with an inverted-hull outline baked into the same draw call; width in world metres
  geo(pack, key, outline) {
    const P = this.packs[pack], m = P.h[key], id = key + '|' + (outline || 0); if (P.geos[id]) return P.geos[id];
    const r = this.raw(m), v = m.v, g = new THREE.BufferGeometry(); let p = r.p, n = r.n, c = r.c, j = r.j, w = r.w, ix = r.i;
    if (outline) {
      const sum = new Map(), K = i => (r.p[i * 4] + 32768) * 4294967296 + (r.p[i * 4 + 1] + 32768) * 65536 + (r.p[i * 4 + 2] + 32768);
      for (let i = 0; i < v; i++) { const k = K(i); let s = sum.get(k); if (!s) sum.set(k, s = [0, 0, 0]); s[0] += n[i * 4]; s[1] += n[i * 4 + 1]; s[2] += n[i * 4 + 2]; }
      let mny = 1e9, mxy = -1e9, ext = 0; if (m.nodes) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < v; i++) for (let a = 0; a < 3; a++) { const q = r.p[i * 4 + a]; if (q < lo[a]) lo[a] = q; if (q > hi[a]) hi[a] = q; } ext = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]); }
      const u = m.nodes ? outline / Math.max(m.d[0], m.d[1], m.d[2]) * ext : outline / m.m * 32767; // metres to packed units
      const p2 = new Int16Array(v * 8), n2 = new Int8Array(v * 8), c2 = new Uint8Array(v * 8), i2 = new Uint16Array(ix.length * 2); let mx = 1;
      for (let i = 0; i < v; i++) { const s = sum.get(K(i)), l = Math.hypot(s[0], s[1], s[2]) || 1; for (let a = 0; a < 3; a++) mx = Math.max(mx, Math.abs(r.p[i * 4 + a] + s[a] / l * u) / 32767); }
      for (let i = 0; i < v; i++) { const s = sum.get(K(i)), l = Math.hypot(s[0], s[1], s[2]) || 1; for (let a = 0; a < 3; a++) { p2[i * 4 + a] = r.p[i * 4 + a] / mx; p2[(v + i) * 4 + a] = (r.p[i * 4 + a] + s[a] / l * u) / mx; n2[i * 4 + a] = n2[(v + i) * 4 + a] = n[i * 4 + a]; c2[i * 4 + a] = c[i * 4 + a]; } c2[i * 4 + 3] = c[i * 4 + 3]; c2[(v + i) * 4 + 3] = 0; }
      i2.set(ix); for (let t = 0; t < ix.length; t += 3) { i2[ix.length + t] = v + ix[t]; i2[ix.length + t + 1] = v + ix[t + 2]; i2[ix.length + t + 2] = v + ix[t + 1]; }
      p = p2; n = n2; c = c2; ix = i2; if (j) { const a = new Uint8Array(v * 8), b = new Uint8Array(v * 8); a.set(j); a.set(j, v * 4); b.set(w); b.set(w, v * 4); j = a; w = b; } g.userData.q = mx;
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 4, true)); g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true));
    if (j) { g.setAttribute('skinIndex', new THREE.BufferAttribute(j, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4, true)); }
    g.setIndex(new THREE.BufferAttribute(ix, 1)); g.boundingSphere = new THREE.Sphere(V3(0, 0, 0), 1e4); g.userData.q = g.userData.q || 1; return P.geos[id] = g;
  },
  // static model: Group scaled to real size, model base at y=0
  prop(pack, key, outline, mat) { const m = this.packs[pack].h[key], g = this.geo(pack, key, outline), o = new THREE.Mesh(g, mat); o.frustumCulled = false; o.scale.setScalar(m.m * g.userData.q); o.userData.d = m.d; const r = new THREE.Group(); r.add(o); r.userData = { d: m.d, mesh: o }; return r; },
  clips(m) {
    if (m._cl) return m._cl; const out = {}, B = i => m.share ? m.nodes[i].n : 'b' + i; for (const k in m.cl) { const [T, rows] = m.cl[k], tr = rows.map(([nd, kd, nf, off]) => {
      const t = new Float32Array(nf); for (let i = 0; i < nf; i++) t[i] = nf < 2 ? 0 : T * i / (nf - 1); let val;
      if (kd === 1) { const s = new Int16Array(m.buf, m.base + off, nf * 4); val = new Float32Array(nf * 4); for (let i = 0; i < val.length; i++) val[i] = s[i] / 32767; } else val = new Float32Array(m.buf.slice(m.base + off, m.base + off + nf * 12));
      return kd === 1 ? new THREE.QuaternionKeyframeTrack(B(nd) + '.quaternion', t, val) : new THREE.VectorKeyframeTrack(B(nd) + (kd ? '.scale' : '.position'), t, val);
    }); out[k] = new THREE.AnimationClip(k, T, tr); } return m._cl = out;
  },
  actor(pack, key, outline) { // skinned character: own skeleton, shared geometry
    const m = this.packs[pack].h[key], g = this.geo(pack, key, outline), root = new THREE.Group(), inner = new THREE.Group(), N = [], slots = {}; root.add(inner); inner.scale.setScalar(m.s); inner.position.y = m.y;
    m.nodes.forEach((n, i) => { const b = new THREE.Bone(); b.name = m.share ? n.n : 'b' + i; b.position.set(n.l[0], n.l[1], n.l[2]); b.quaternion.set(n.l[3], n.l[4], n.l[5], n.l[6]); b.scale.set(n.l[7], n.l[8], n.l[9]); (n.p < 0 ? inner : N[n.p]).add(b); N.push(b); if (n.n) slots[n.n] = b; });
    const q = g.userData.q, ib = new Float32Array(m.buf, m.base + m.ib, m.b.length * 16), inv = m.b.map((_, i) => { const M = new THREE.Matrix4().fromArray(ib, i * 16); return M.scale(V3(q, q, q)); });
    const mat = this.mat({ skin: true }), mesh = new THREE.SkinnedMesh(g, mat); mesh.frustumCulled = false; inner.add(mesh); mesh.bind(new THREE.Skeleton(m.b.map(i => N[i]), inv), new THREE.Matrix4());
    const cl = m.share ? this.clips(this.packs.hum.h.human) : this.clips(m), mx = new THREE.AnimationMixer(root), A = {}; for (const k in cl) A[k] = mx.clipAction(cl[k]);
    const a = { root, mesh, mat, mixer: mx, slots, d: m.d, cur: '', has: k => !!A[k], dur: k => cl[k] ? cl[k].duration : .5,
      play(k, o) { o = o || {}; const n = A[k] || A.idle; if (!n || (a.cur === k && !o.force)) return; const p = A[a.cur]; n.reset(); n.setLoop(o.once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); n.clampWhenFinished = true; n.timeScale = o.speed || 1; n.setEffectiveWeight(1); n.play(); if (p && p !== n) p.crossFadeTo(n, o.fade == null ? .15 : o.fade, false); a.cur = k; },
      dispose() { mx.stopAllAction(); mx.uncacheRoot(root); mesh.skeleton.dispose(); mat.dispose(); if (root.parent) root.parent.remove(root); } };
    a.play('idle', { fade: 0 }); return a;
  },
  // bake many placed static models into one geometry = one draw call
  merge(list) {
    let nv = 0, ni = 0; for (const o of list) { const m = o.m || this.packs[o.pack].h[o.key]; o.m = m; nv += m.v; ni += m.i; }
    const p = new Float32Array(nv * 3), n = new Int8Array(nv * 4), c = new Uint8Array(nv * 4), ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let bv = 0, bi = 0;
    for (const o of list) {
      const m = o.m, r = this.raw(m), k = (o.s || 1) * m.m / 32767, cy = Math.cos(o.ry || 0), sy = Math.sin(o.ry || 0), [T0, T1, T2] = o.t || [1, 1, 1];
      for (let i = 0; i < m.v; i++) {
        const x = r.p[i * 4] * k, y = r.p[i * 4 + 1] * k, z = r.p[i * 4 + 2] * k, a = (bv + i) * 3, q = (bv + i) * 4, nx = r.n[i * 4], nz = r.n[i * 4 + 2];
        p[a] = x * cy + z * sy + o.x; p[a + 1] = y + (o.y || 0); p[a + 2] = -x * sy + z * cy + o.z; n[q] = nx * cy + nz * sy; n[q + 1] = r.n[i * 4 + 1]; n[q + 2] = -nx * sy + nz * cy; c[q] = Math.min(255, r.c[i * 4] * T0); c[q + 1] = Math.min(255, r.c[i * 4 + 1] * T1); c[q + 2] = Math.min(255, r.c[i * 4 + 2] * T2); c[q + 3] = r.c[i * 4 + 3];
      }
      for (let i = 0; i < m.i; i++) ix[bi + i] = r.i[i] + bv; bv += m.v; bi += m.i;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeBoundingSphere(); return g;
  }
};
