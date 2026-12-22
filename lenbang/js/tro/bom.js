/* Trò 6: Bom chuyền tay */
TRO.push({
  id: 'bom', ten: 'Bom chuyền tay', mota: 'Quả bom nhảy từ bạn này sang bạn kia, nổ ở đâu gọi ở đó', max: 60,
  hinh: ['bg/forest', 'bomb', 'boom', ...dsKid],
  tao(ds, opt) {
    const g = { nguoi: ds, dangChay: false, b: { x: 0, y: 0, z: 1, a: 0 }, khoi: [] };
    g.dan = () => { const v = xepLop(ds.length, { day: 1000 }); ds.forEach((p, i) => Object.assign(p, v[i], { ph: rg(0, 6), so: 0, den: 0 })); g.b.x = SAN.W / 2; g.b.y = 420; };
    const tay = p => ({ x: p.x, y: p.y - p.h - 34 });
    g.batDau = chon => {
      g.dangChay = true; g.chon = chon; const n = Math.max(6, Math.round(17 * opt.k)), kb = []; let cu = null;
      for (let i = 0; i < n; i++) { let q; const ung = ds.filter(p => p !== cu && !(i === n - 1 && p === chon)); if (!ung.length) break; const gan = cu ? ung.slice().sort((a, b) => Math.hypot(a.x - cu.x, a.y - cu.y) - Math.hypot(b.x - cu.x, b.y - cu.y)).slice(0, Math.max(5, ds.length * .35 | 0)) : ung; q = gan[boc(gan.length)]; kb.push(q); cu = q; }
      kb.push(chon); g.kb = kb; g.i = -1; g.tu = { x: g.b.x, y: g.b.y }; nhay();
    };
    const nhay = () => { g.i++; g.s = 0; g.tu = { x: g.b.x, y: g.b.y }; const u = g.i / g.kb.length; g.bay = tron(.46, .24, u) ; g.giu = tron(.30, .07, Math.min(1, u * 1.2)); TIENG.phat('ten', { to: .3, nhanh: tron(.9, 1.5, u) }); };
    g.nhip = dt => {
      const b = g.b; ds.forEach(p => { p.ph += dt * 3; const cam = g.dangChay && !g.no && g.kb[g.i] === p && g.s > g.bay * .6; p.so += ((cam ? 1 : 0) - p.so) * Math.min(1, dt * 14); });
      for (const k of g.khoi) k.t += dt; g.khoi = g.khoi.filter(k => k.t < 1.1);
      if (!g.dangChay) { b.x = SAN.W / 2 + Math.sin(SAN.t * .8) * 260; b.y = 380 + Math.abs(Math.sin(SAN.t * 3)) * -70; b.a = Math.sin(SAN.t * 3) * .1; return; }
      if (g.no) { g.no += dt; return; }
      g.s += dt; const p = g.kb[g.i], d = tay(p), cuoi = g.i === g.kb.length - 1, q = kep(g.s / g.bay, 0, 1);
      b.x = tron(g.tu.x, d.x, q); b.y = tron(g.tu.y, d.y, q) - Math.sin(q * Math.PI) * Math.min(230, 90 + Math.abs(d.x - g.tu.x) * .25); b.a = q < 1 ? q * TAU * (d.x > g.tu.x ? 1 : -1) : Math.sin(SAN.t * 30) * .08;
      if (Math.random() < dt * 40) SAN.ban(b.x - 26 * b.z, b.y - 74 * b.z, 1, { goc: -Math.PI / 2, xoe: 1.2, v: 240, r: 7, m: ['#ffd23f', '#ff8a3d', '#fff'], h: 'sao', d: .4 });
      if (q >= 1 && !p.tk) { p.tk = 1; TIENG.phat('tick', { to: .9, nhanh: tron(.9, 1.7, g.i / g.kb.length) }); }
      if (!cuoi) { if (g.s > g.bay + g.giu) { p.tk = 0; nhay(); } return; }
      const giu = 1.5 * Math.max(.7, opt.k), u = kep((g.s - g.bay) / giu, 0, 1); b.z = 1 + u * .75 + Math.sin(g.s * tron(16, 44, u)) * .06 * u; b.do = u;
      if (q >= 1 && (g.tt = (g.tt || 0) - dt) < 0) { g.tt = tron(.26, .07, u); TIENG.phat('tick', { nhanh: 1 + u }); }
      if (u >= 1) { g.no = .001; TIENG.phat('bom'); SAN.rung = 42; g.khoi.push({ x: b.x, y: b.y + 20, t: 0 }); SAN.ban(b.x, b.y, 60, { v: 1100, r: 16, m: ['#ffd23f', '#ff8a3d', '#ff5d5d', '#4a4a4a'], g: 500, d: 1.1 }); p.den = 1; ds.forEach(k => k.vang = k === p ? 0 : 1); opt.bao(p); }
    };
    /* bản ám khói của học sinh trúng bom */
    const amKhoi = p => { const im = HINH['kid' + p.av], cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const c = cv.getContext('2d'); c.drawImage(im, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(28,24,30,.72)'; c.fillRect(0, 0, cv.width, cv.height); return cv; };
    g.ve = c => {
      veNen(c, 'forest');
      for (const p of ds) {
        const nh = p.so * Math.abs(Math.sin(SAN.t * 18)) * 14 + (g.no && !p.den ? Math.abs(Math.sin(kep(g.no * 1.4 - Math.hypot(p.x - g.chon.x, p.y - g.chon.y) / 1600, 0, 1) * Math.PI)) * 60 : Math.abs(Math.sin(p.ph * .5)) * 3); bong(c, p.x, p.y, p.h * .24);
        if (p.den) { const im = p.am || (p.am = amKhoi(p)), w = p.h * im.width / im.height; c.save(); c.translate(p.x + Math.sin(SAN.t * 22) * 2, p.y); c.drawImage(im, -w / 2, -p.h * .99, w, p.h); c.restore(); }
        else veKid(c, p, p.x + p.so * Math.sin(SAN.t * 44) * 4, p.y - nh, p.h);
      }
      for (const p of ds) veTen(c, p, p.x, p.y + p.yt, p.den ? p.co + 14 : p.co, p.so > .5 || p.den ? 'vang' : 'trang', p.den ? 0 : p.sp - 6);
      const b = g.b; if (!g.no) { if (b.do) { c.fillStyle = `rgba(255,70,40,${.35 * b.do * (.6 + .4 * Math.sin(SAN.t * 30))})`; c.beginPath(); c.arc(b.x, b.y, 110 * b.z, 0, TAU); c.fill(); } anh(c, 'bomb', b.x, b.y, 0, 150 * b.z, { xoay: b.a }); }
      const im = HINH.boom; for (const k of g.khoi) { const f = Math.min(8, Math.floor(k.t / 1.05 * 9)), z = 1150; if (im) c.drawImage(im, f * 300, 0, 300, 300, k.x - z / 2, k.y - z / 2, z, z); }
    };
    return g;
  }
});
