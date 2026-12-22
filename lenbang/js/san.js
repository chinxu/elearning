/* san.js — sân khấu canvas dùng chung cho mọi trò: tải hình, âm thanh, vẽ tên, vẽ học sinh, hiệu ứng */
'use strict';
const TRO = [];                       // danh sách trò chơi, mỗi file trong js/tro/ tự thêm vào
const HINH = {};                      // hình đã tải
const SO_KID_NAM = 9, SO_KID = 18;    // kid0-8: nam, kid9-17: nữ

/* ---------- tiện ích ---------- */
const kep = (v, a, b) => v < a ? a : v > b ? b : v;
const tron = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const E = {
  vao: t => t * t, ra: t => 1 - (1 - t) * (1 - t), ra4: t => 1 - Math.pow(1 - t, 4),
  vr: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  nay: t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
};
const rg = (a, b) => a + Math.random() * (b - a);
/* số ngẫu nhiên 0..n-1 công bằng tuyệt đối (dùng để CHỌN học sinh) */
function boc(n) {
  const lim = Math.floor(4294967296 / n) * n, a = new Uint32Array(1);
  do { crypto.getRandomValues(a); } while (a[0] >= lim);
  return a[0] % n;
}
function xao(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = boc(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* bản gộp một file nhúng sẵn hình và tiếng trong NHUNG; bản thư mục thì đọc từ assets/ */
const duong = p => (window.NHUNG && window.NHUNG[p]) || p;

/* ---------- tải hình ---------- */
function taiHinh(ds, tien) {
  let xong = 0;
  return Promise.all(ds.map(n => HINH[n] ? (tien && tien(++xong / ds.length), 1) : new Promise(ok => {
    const im = new Image();
    im.onload = () => { HINH[n] = im; tien && tien(++xong / ds.length); ok(); };
    im.onerror = () => { console.error('Không tải được hình', n); ok(); };
    im.src = duong('assets/' + (n.startsWith('bg/') ? n : 'img/' + n) + '.webp');
  })));
}

/* ---------- âm thanh ---------- */
const TIENG = {
  bat: true, kho: {}, lap: new Set(),
  phat(ten, o = {}) {
    if (!this.bat) return null;
    const k = this.kho[ten] || (this.kho[ten] = []);
    let a = k.find(x => x.paused || x.ended);
    if (!a) { if (k.length > 7) return null; a = new Audio(duong('assets/sfx/' + ten + '.mp3')); k.push(a); }
    a.volume = kep(o.to ?? 1, 0, 1); a.playbackRate = o.nhanh || 1; a.loop = !!o.lap;
    try { a.currentTime = 0; } catch (e) { }
    const p = a.play(); if (p) p.catch(() => { });
    if (o.lap) this.lap.add(a);
    return a;
  },
  dung(a) { if (a) { a.pause(); this.lap.delete(a); } },
  dungHet() { for (const k in this.kho) this.kho[k].forEach(a => a.pause()); this.lap.clear(); }
};

/* ---------- sân ---------- */
const SAN = {
  cv: null, c: null, W: 1920, H: 1080, k: 1, tro: null, t: 0, chay: false, hat: [], chu: [], rung: 0, _cache: {},
  mo(cv) { this.cv = cv; this.c = cv.getContext('2d'); addEventListener('resize', () => this.doCo()); this.doCo(); },
  doCo() {
    const w = innerWidth, h = innerHeight; if (!w || !h) return;
    const giu = this.tro && this.tro.dangChay;
    if (!giu) this.W = Math.round(kep(1080 * w / h, 1440, 2500));
    const css = Math.min(w / this.W, h / this.H);
    let dpr = Math.min(devicePixelRatio || 1, 2);
    dpr = Math.min(dpr, Math.sqrt(3.2e6 / (w * h)));
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
    this.k = css * dpr; this.ox = (this.cv.width - this.W * this.k) / 2; this.oy = (this.cv.height - this.H * this.k) / 2;
    this._cache = {};
    if (this.tro && !giu && this.tro.dan) { this.hat = []; this.chu = []; this.tro.dan(); }
  },
  /* điểm trên màn hình -> toạ độ sân */
  diem(e) { const r = this.cv.getBoundingClientRect(), d = this.cv.width / r.width; return [((e.clientX - r.left) * d - this.ox) / this.k, ((e.clientY - r.top) * d - this.oy) / this.k]; },
  buoc(dt) {
    this.t += dt; const g = this.tro; if (!g) return;
    g.t = (g.t || 0) + dt; g.nhip(dt);
    for (let i = this.hat.length; i--;) { const p = this.hat[i]; p.s += dt; if (p.s >= p.d) { this.hat.splice(i, 1); continue; } p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += (p.va || 0) * dt; }
    for (let i = this.chu.length; i--;) { const p = this.chu[i]; p.s += dt; if (p.s >= p.d) this.chu.splice(i, 1); }
    this.rung = Math.max(0, this.rung - dt * 40);
  },
  ve() {
    const c = this.c, g = this.tro; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#10233f'; c.fillRect(0, 0, this.cv.width, this.cv.height);
    if (!g) return;
    c.save(); c.setTransform(this.k, 0, 0, this.k, this.ox, this.oy);
    if (this.oy > 1 || this.ox > 1) { c.beginPath(); c.rect(0, 0, this.W, this.H); c.clip(); }
    if (this.rung > 0) { const z = 1 + this.rung / 500; c.translate(this.W / 2 + rg(-1, 1) * this.rung, this.H / 2 + rg(-1, 1) * this.rung); c.scale(z, z); c.translate(-this.W / 2, -this.H / 2); }
    g.ve(c); this.veHat(c); this.veNoi(c);
    c.restore();
  },
  veHat(c) {
    for (const p of this.hat) {
      const u = p.s / p.d; c.save(); c.globalAlpha = (p.mo || 1) * (1 - u * u); c.translate(p.x, p.y); c.rotate(p.a);
      const r = p.r * (p.no ? 1 + u * p.no : 1); c.fillStyle = p.m;
      if (p.h === 'o') { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); }
      else if (p.h === 'sao') { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .45 : r, b = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(b) * q, Math.sin(b) * q); } c.fill(); }
      else c.fillRect(-r, -r * .6, r * 2, r * 1.2);
      c.restore();
    }
  },
  /* bắn hạt */
  ban(x, y, n, o = {}) {
    if (this.hat.length > 420) return;
    for (let i = 0; i < n; i++) {
      const b = o.goc != null ? o.goc + rg(-1, 1) * (o.xoe ?? .5) : rg(0, TAU), v = rg(.3, 1) * (o.v || 400);
      this.hat.push({ x, y, vx: Math.cos(b) * v, vy: Math.sin(b) * v, g: o.g ?? 700, s: 0, d: rg(.6, 1) * (o.d || .9), r: rg(.5, 1) * (o.r || 12), a: rg(0, 6), va: rg(-8, 8), m: Array.isArray(o.m) ? o.m[Math.random() * o.m.length | 0] : (o.m || '#fff'), h: o.h, no: o.no, mo: o.mo });
    }
  },
  /* chữ nổi */
  noi(chu, x, y, o = {}) { this.chu.push({ chu, x, y, s: 0, d: o.d || 1.1, co: o.co || 54, m: o.m || '#fff', v: o.v ?? 90 }); },
  veNoi(c) {
    for (const p of this.chu) {
      const u = p.s / p.d, z = u < .18 ? E.nay(u / .18) : 1; c.save(); c.globalAlpha = u > .7 ? (1 - u) / .3 : 1;
      const w = this.chuW(p.chu, p.co) / 2 + 16; c.translate(kep(p.x, w, Math.max(w, this.W - w)), p.y - p.v * u); c.scale(z, z); vien(c, p.chu, 0, 0, p.co, p.m); c.restore();
    }
  },
  chuW(s, co) { this.c.save(); this.c.font = font(co); const w = this.c.measureText(s).width; this.c.restore(); return w; }
};
const font = co => `800 ${co}px "Baloo 2","Be Vietnam Pro",sans-serif`;
/* chữ có viền */
function vien(c, s, x, y, co, m = '#fff', vm = '#14284b', dam = .2) {
  c.font = font(co); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = co * dam; c.strokeStyle = vm; c.strokeText(s, x, y); c.fillStyle = m; c.fillText(s, x, y);
}

/* thẻ tên: vẽ một lần rồi dùng lại */
function theTen(s, co, kieu = 'trang') {
  const key = s + '|' + co + '|' + kieu; let r = SAN._cache[key]; if (r) return r;
  const k = SAN.k, cv = document.createElement('canvas'), c = cv.getContext('2d'); c.font = font(co);
  const w = c.measureText(s).width + co * .8, h = co * 1.25; cv.width = Math.ceil((w + 6) * k); cv.height = Math.ceil((h + 8) * k); c.scale(k, k);
  const [nen, chu] = { trang: ['#fffdf5', '#14284b'], vang: ['#ffd23f', '#14284b'], do: ['#ff5d5d', '#fff'], xam: ['rgba(255,253,245,.55)', '#4a5a78'] }[kieu];
  c.fillStyle = 'rgba(20,40,75,.28)'; c.beginPath(); c.roundRect(3, 6, w, h, h / 2); c.fill();
  c.fillStyle = nen; c.beginPath(); c.roundRect(3, 2, w, h, h / 2); c.fill();
  c.font = font(co); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = chu; c.fillText(s, 3 + w / 2, 2 + h * .56);
  return SAN._cache[key] = { cv, w: w + 6, h: h + 8 };
}
/* rong: bề ngang tối đa, tên dài thì thu nhỏ lại cho vừa */
function veTen(c, p, x, y, co, kieu, rong) { let t = theTen(p.ngan, co, kieu); if (rong && t.w > rong) t = theTen(p.ngan, Math.max(15, Math.floor(co * rong / t.w)), kieu); c.drawImage(t.cv, x - t.w / 2, y - t.h / 2, t.w, t.h); }

/* ---------- vẽ ---------- */
function anh(c, n, x, y, w, h, o = {}) {
  const im = HINH[n]; if (!im) return; h = h || w * im.height / im.width; w = w || h * im.width / im.height;
  const ax = o.ax ?? .5, ay = o.ay ?? .5;
  if (o.xoay || o.lat || o.gx || o.gy || o.mo != null) {
    c.save(); if (o.mo != null) c.globalAlpha *= o.mo; c.translate(x, y); if (o.xoay) c.rotate(o.xoay); c.scale((o.lat ? -1 : 1) * (o.gx || 1), o.gy || 1); c.drawImage(im, -w * ax, -h * ay, w, h); c.restore();
  } else c.drawImage(im, x - w * ax, y - h * ay, w, h);
}
function bong(c, x, y, rx, ry = rx * .24, a = .2) { c.fillStyle = `rgba(16,35,63,${a})`; c.beginPath(); c.ellipse(x, y, Math.max(rx, 0), Math.max(ry, 0), 0, 0, TAU); c.fill(); }
/* học sinh, neo ở bàn chân */
function veKid(c, p, x, y, h, o = {}) { anh(c, 'kid' + p.av, x, y, 0, h, { ay: o.ay ?? .99, ...o }); }
/* nền phủ kín sân; tren, cat = phần đỉnh/đáy hình bị bỏ (0..1); dx = cuộn ngang (hình nối vòng) */
function veNen(c, n, o = {}) {
  const im = HINH['bg/' + n]; if (!im) return; const W = SAN.W, H = SAN.H, y0 = im.height * (o.tren || 0), sh = im.height * (o.cat || 1) - y0;
  const z = Math.max(H / sh, o.dx == null ? W / im.width : 0), w = im.width * z, cao = H / z;
  if (o.dx == null) { c.drawImage(im, 0, y0, im.width, cao, (W - w) / 2, 0, w, H); return; }
  let x = -(((o.dx % w) + w) % w); for (; x < W; x += w - 2 * z) c.drawImage(im, 1, y0, im.width - 2, cao, x, 0, w - 2 * z + 1, H);
}
const dsKid = Array.from({ length: SO_KID }, (_, i) => 'kid' + i);

/* xếp n học sinh thành hàng trên bãi cỏ -> [{x,y,h,co}] */
function xepLop(n, o = {}) {
  const W = SAN.W, r = n <= 9 ? 1 : n <= 22 ? 2 : n <= 39 ? 3 : 4, per = Math.ceil(n / r), le = o.le ?? 110;
  const day = o.day ?? 1010, h = [300, 235, 190, 165][r - 1], kc = [0, 175, 135, 108][r - 1], sp = Math.min((W - le * 2) / (per - (r > 1 ? .5 : 1) || 1), 230), ds = [];
  for (let i = 0; i < n; i++) {
    const hg = Math.floor(i / per), cot = i % per, soCot = Math.min(per, n - hg * per), lech = r > 1 ? (hg % 2 ? .25 : -.25) * sp : 0;
    ds.push({ x: W / 2 + (cot - (soCot - 1) / 2) * sp + lech, y: day - (r - 1 - hg) * kc, h, co: kep(Math.round(sp * .175), 21, 34), sp, yt: r > 2 ? -h * .36 : 12 });
  }
  return ds;
}
/* đếm ngược 3-2-1 dùng cho các trò đua: trả về true khi xong */
function demNguoc(g, dt, chuDi) {
  if (g._dem == null) { g._dem = 0; g._so = 4; TIENG.phat('dem', { to: .7 }); }
  g._dem += dt; const so = 3 - Math.floor(g._dem);
  if (so !== g._so) { g._so = so; g._zo = 0; } g._zo += dt; g._chuDi = chuDi;
  return g._dem >= 3;
}
function veDem(c, g) {
  if (g._dem == null) return; const s = g._so > 0 ? String(g._so) : g._chuDi; if (g._zo > .95) return;
  c.save(); c.translate(SAN.W / 2, SAN.H * .4); const z = g._zo < .16 ? E.nay(g._zo / .16) : 1; c.globalAlpha = g._zo > .7 ? kep((.95 - g._zo) / .25, 0, 1) : 1; c.scale(z, z); vien(c, s, 0, 0, g._so > 0 ? 300 : 200, '#ffd23f', '#14284b', .14); c.restore();
}
