/* Trò 7: Máy gắp thú */
TRO.push({
  id: 'gapthu', ten: 'Máy gắp thú', mota: 'Mỗi món đồ chơi mang tên một bạn, càng gắp trúng ai nấy lên', max: 60,
  hinh: ['bg/city', 'clawL', 'clawR', 'clawB', ...[0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(i => 'toy' + i)],
  tao(ds, opt) {
    const TC = [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], g = { nguoi: ds, dangChay: false, m: { x: 0, y: 0, mo: 1 }, bong: 0 }, RAY = 118, CH = 330;
    g.dan = () => {
      const W = SAN.W, n = ds.length; g.T = 70; g.P = W - 70; g.cua = W - 275; const a = g.T + 150, b = g.cua - 190, h = n <= 7 ? 1 : n <= 18 ? 2 : n <= 36 ? 3 : 4, per = Math.ceil(n / h); g.co = n <= 7 ? 32 : n <= 18 ? 27 : 22; g.s = [230, 190, 160, 142][h - 1]; g.sp = Math.min((b - a) / Math.max(per - 1, 1), 230);
      const loai = xao([...Array(n).keys()]);
      ds.forEach((p, i) => { const hg = Math.floor(i / per), c = i % per, sc = Math.min(per, n - hg * per), sp = Math.min((b - a) / Math.max(per - 1, 1), 230); p.x0 = (a + b) / 2 + (c - (sc - 1) / 2) * sp + (h > 1 ? (hg % 2 ? .22 : -.22) * sp : 0); p.y0 = 940 - (h - 1 - hg) * [0, 150, 122, 104][h - 1]; p.x = p.x0; p.y = p.y0; p.xo0 = rg(-.22, .22); p.xo = p.xo0; p.loai = TC[loai[i] % 15]; p.kep = false; p.vy = 0; p.lac = 0; });
      g.m.x = W * .35; g.m.y = RAY + 20; g.m.mo = 1;
    };
    g.batDau = chon => { g.chon = chon; g.dangChay = true; const kia = xao(ds.filter(p => p !== chon)); g.kb = [...kia.slice(0, opt.k < .8 ? 1 : opt.k > 1.2 ? 3 : 2).map(p => ({ p })), { p: chon, that: true }]; g.i = -1; tiep(); };
    const tiep = () => { g.i++; g.pha = 'do'; g.b = 0; g.tu = g.m.x; const b = g.kb[g.i]; b.dem = Math.random() < .5 ? kep(b.p.x0 + 300, g.T + 150, g.cua - 60) : kep(b.p.x0 - 300, g.T + 150, g.cua - 60); g.may = TIENG.phat('mayto', { to: .3 }); };
    const gap = p => p.y0 - g.s * .30 - CH * .92;      // độ cao móng khi kẹp món p
    g.nhip = dt => {
      const m = g.m; ds.forEach(p => { p.lac = Math.max(0, p.lac - dt * 2); if (p.roi) { p.vy += 2600 * dt; p.y += p.vy * dt; if (p.y >= p.y0) { p.y = p.y0; if (p.vy > 500) { p.vy *= -.28; p.lac = 1; TIENG.phat('tha', { to: .8 }); } else { p.roi = false; p.vy = 0; } } p.x += (p.x0 - p.x) * Math.min(1, dt * 8); p.xo += (p.xo0 - p.xo) * dt * 6; } });
      if (!g.dangChay) { m.x = tron(g.T + 200, g.cua - 100, .5 + .5 * Math.sin(SAN.t * .5)); m.y = RAY + 20; m.mo = .8 + .2 * Math.sin(SAN.t * 2); return; }
      if (g.kq) { m.mo = Math.min(1, m.mo + dt * 4); const p = g.chon; p.vy += 2400 * dt; if (p.y < 900) p.y = Math.min(900, p.y + p.vy * dt); return; }
      const b = g.kb[g.i], p = b.p; g.b += dt; const pha = (n, t = 0) => { g.pha = n; g.b = t; };
      if (g.pha === 'do') { const T1 = .8, T2 = .85; if (g.b < T1) m.x = tron(g.tu, b.dem, E.vr(g.b / T1)); else m.x = tron(b.dem, p.x0, E.vr(kep((g.b - T1) / T2, 0, 1))); m.mo = Math.min(1, m.mo + dt * 3); m.y += (RAY + 20 - m.y) * Math.min(1, dt * 6); if (g.b > T1 + T2 + .2) { pha('xuong'); g.y0 = m.y; TIENG.phat('mayto', { to: .3, nhanh: .8 }); } }
      else if (g.pha === 'xuong') { const q = kep(g.b / 1, 0, 1); m.y = tron(g.y0, gap(p), E.vr(q)); if (q >= 1) { pha('kep'); TIENG.phat('tick'); } }
      else if (g.pha === 'kep') { m.mo = Math.max(b.that ? .18 : .3, 1 - g.b * 3); if (g.b > .5) { pha('len'); p.kep = true; g.y1 = m.y; TIENG.phat('mayto', { to: .35 }); if (b.that) TIENG.phat('trong', { to: .55 }); } }
      else if (g.pha === 'len') {
        const q = kep(g.b / 1.35, 0, 1); m.y = tron(g.y1, RAY + 40, E.vr(q)); theo(p);
        if (!b.that && q > .62) { p.kep = false; p.roi = true; p.vy = 0; m.mo = 1; TIENG.phat('roi', { to: .6 }); SAN.noi(['Tuột mất!', 'Trơn quá!', 'Hụt rồi!'][Math.random() * 3 | 0], p.x, p.y - 150); pha('cho'); }
        else if (q >= 1) { pha('ngang'); g.tu = m.x; }
      } else if (g.pha === 'cho') { m.y += (RAY + 20 - m.y) * Math.min(1, dt * 4); if (g.b > .75) tiep(); }
      else if (g.pha === 'ngang') { const q = kep(g.b / 1.5, 0, 1); m.x = tron(g.tu, g.cua + 75, E.vr(q)); theo(p); if (q >= 1) { g.kq = true; p.vy = 0; TIENG.phat('phep'); SAN.ban(g.cua + 75, 760, 36, { m: ['#ffd23f', '#fff', '#5bd8e6', '#ff5d5d'], h: 'sao', v: 640 }); opt.bao(p); } }
    };
    const theo = p => { p.x = g.m.x + Math.sin(SAN.t * 7) * 5; p.y = g.m.y + CH * .92 + g.s * .30; p.xo = Math.sin(SAN.t * 7) * .10; };
    const veDo = (c, p, z = 1) => { const im = HINH['toy' + p.loai]; if (!im) return; const s = g.s * z / Math.max(im.width, im.height); anh(c, 'toy' + p.loai, p.x, p.y, im.width * s, im.height * s, { xoay: p.xo + Math.sin(p.lac * 20) * .1 * p.lac }); };
    g.ve = c => {
      const W = SAN.W, m = g.m; veNen(c, 'city', { cat: .86 });
      c.fillStyle = 'rgba(10,28,62,.55)'; c.fillRect(0, 0, W, 1080);
      // thân máy
      c.fillStyle = '#ff5d5d'; c.beginPath(); c.roundRect(24, 30, W - 48, 1044, 46); c.fill(); c.fillStyle = '#d93f4c'; c.fillRect(24, 1000, W - 48, 40);
      const gr = c.createLinearGradient(0, 96, 0, 1000); gr.addColorStop(0, '#17386f'); gr.addColorStop(1, '#2f6db5'); c.fillStyle = gr; c.beginPath(); c.roundRect(g.T - 6, 96, W - 2 * g.T + 12, 916, 20); c.fill();
      c.save(); c.beginPath(); c.roundRect(g.T - 6, 96, W - 2 * g.T + 12, 916, 20); c.clip(); c.globalAlpha = .22; veNen(c, 'city', { cat: .86 }); c.globalAlpha = 1;
      c.fillStyle = '#8fd0ff'; c.fillRect(0, 960, W, 60); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(0, 960, W, 6);
      // ray + càng
      c.fillStyle = '#c9d6ea'; c.fillRect(g.T, 112, W - 2 * g.T, 16); c.fillStyle = '#8da2c4'; c.fillRect(g.T, 128, W - 2 * g.T, 6);
      for (const p of ds) if (!p.kep && !(g.kq && p === g.chon)) { bong(c, p.x0, p.y0 + g.s * .42, g.s * .36, g.s * .07, .22); veDo(c, p); }
      for (const p of ds) if (!p.kep) veTen(c, p, p.x, p.y + g.s * .42, g.co, 'trang', g.sp - 4);
      // cửa ra
      const cx = g.cua + 75; c.fillStyle = 'rgba(16,35,63,.75)'; c.beginPath(); c.roundRect(cx - 118, 800, 236, 230, 22); c.fill(); c.strokeStyle = '#ffd23f'; c.lineWidth = 10; c.stroke();
      const k = g.chon && g.chon.kep ? g.chon : g.dangChay && !g.kq && g.kb[g.i].p.kep ? g.kb[g.i].p : null; if (k) { c.save(); veDo(c, k, g.kq ? 1.15 : 1); c.restore(); }
      vien(c, 'Cửa ra', cx, 770, 42, '#ffd23f');
      const w = CH * 3063 / 5281; c.fillStyle = '#3d5159'; c.fillRect(m.x - 7, 120, 14, Math.max(0, m.y - 116)); c.fillStyle = '#ffca4a'; c.beginPath(); c.roundRect(m.x - 62, 100, 124, 42, 12); c.fill(); c.fillStyle = '#e1a12f'; c.fillRect(m.x - 62, 130, 124, 8);
      for (const [n, px, s] of [['clawL', .33, 1], ['clawR', .67, -1]]) { c.save(); c.translate(m.x + (px - .5) * w, m.y + CH * .43); c.rotate(s * tron(-.20, .30, m.mo)); anh(c, n, -(px - .5) * w, -CH * .43, w, CH, { ay: 0 }); c.restore(); }
      anh(c, 'clawB', m.x, m.y, w, CH, { ay: 0 });
      if (k) veTen(c, k, k.x, k.y + g.s * .62, k === g.chon ? g.co + 14 : g.co, 'vang');
      c.restore();
      // kính bóng + đèn viền
      c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(W * .12, 96); c.lineTo(W * .24, 96); c.lineTo(W * .12, 1000); c.lineTo(g.T, 1000); c.lineTo(g.T, 560); c.fill();
      const nd = Math.floor(W / 74); for (let i = 0; i <= nd; i++) { c.fillStyle = (i + Math.floor(SAN.t * 4)) % 3 ? '#ffb3a8' : '#fff6c2'; c.beginPath(); c.arc(60 + i * (W - 120) / nd, 63, 10, 0, TAU); c.fill(); }
    };
    return g;
  }
});
