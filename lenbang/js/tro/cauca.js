/* Trò 4: Câu cá */
TRO.push({
  id: 'cauca', ten: 'Câu cá', mota: 'Thả câu xuống biển, dính bạn nào kéo bạn đó lên', max: 60,
  hinh: ['bg/sea', 'boat', 'hook', 'rod', ...Array.from({ length: 12 }, (_, i) => 'fish' + i), ...dsKid],
  tao(ds, opt) {
    const g = { nguoi: ds, dangChay: false, thuyen: 0, moc: { x: 0, y: 0 }, ong: boc(SO_KID), bot: [] }, MAT = 236;
    g.dan = () => {
      const W = SAN.W, n = ds.length; g.w = n <= 10 ? 210 : n <= 22 ? 172 : n <= 38 ? 138 : 120; g.co = n <= 10 ? 32 : n <= 22 ? 28 : 23; g.thuyen = W * .5; g.moc.x = g.dau().x; g.moc.y = 330;
      const h = Math.ceil(Math.sqrt(n * .55)), v = xao([...Array(n).keys()]);
      ds.forEach((p, i) => { const k = v[i], hg = k % h, c = Math.floor(k / h), sc = Math.ceil(n / h); p.x = (c + .5 + rg(-.2, .2)) / sc * W; p.yg = tron(400, 960, h < 2 ? .4 : hg / (h - 1)) + rg(-14, 14); p.y = p.yg; p.d = Math.random() < .5 ? -1 : 1; p.v = rg(26, 70); p.ph = rg(0, 6); p.loai = i % 12; p.che = 0; p.an = false; });
    };
    /* đầu cần câu */
    g.dau = () => ({ x: g.thuyen + 245, y: 47 });
    g.batDau = chon => { g.chon = chon; g.dangChay = true; const kia = xao(ds.filter(p => p !== chon)).slice(0, Math.max(1, Math.round(2 * opt.k))); g.kb = [...kia.map(p => ({ p })), { p: chon, that: true }]; g.i = -1; tiep(); };
    const tiep = () => { g.i++; const b = g.kb[g.i]; g.pha = 'dichuyen'; g.b = 0; g.tuT = g.thuyen; g.tuM = g.moc.y; g.denT = kep(b.p.x + b.p.d * 60, 340, SAN.W - 120) - 245; g.sau = b.p.yg; g.keu = TIENG.phat('mayto', { to: .25, nhanh: .9 }); };
    g.nhip = dt => {
      const W = SAN.W; if (Math.random() < dt * 5) g.bot.push({ x: rg(0, W), y: 1080, r: rg(4, 13), v: rg(60, 130) }); g.bot = g.bot.filter(b => (b.y -= b.v * dt) > 270);
      ds.forEach(p => {
        p.ph += dt * 3; if (p.che === 0) { p.x += p.d * p.v * dt * (p.vot || 1); p.vot = Math.max(1, (p.vot || 1) - dt * 5); if (p.x < -g.w) p.x = W + g.w; if (p.x > W + g.w) p.x = -g.w; p.y += (p.yg + Math.sin(p.ph * .5) * 10 - p.y) * Math.min(1, dt * 3); }
      });
      const m = g.moc, d = g.dau(); if (!g.dangChay) { g.thuyen = W * .5 - 130 + Math.sin(SAN.t * .4) * W * .12; m.x = g.dau().x; m.y = 330 + Math.sin(SAN.t * 1.2) * 14; return; }
      if (g.kq) { if (m.y > d.y + 150) m.y -= dt * 260; keo(g.chon); return; }
      const b = g.kb[g.i], p = b.p; g.b += dt;
      if (g.pha === 'dichuyen') { const q = kep(g.b / 1.15, 0, 1); g.thuyen = tron(g.tuT, g.denT, E.vr(q)); m.y = tron(g.tuM, 330, E.ra(q)); m.x = g.dau().x - (g.denT - g.tuT) * .12 * Math.sin(q * Math.PI); if (q >= 1) { g.pha = 'tha'; g.b = 0; p.che = 1; p.tu = { x: p.x, y: p.y }; } }
      else if (g.pha === 'tha') {
        const q = kep(g.b / 1.1, 0, 1); m.x = g.dau().x; m.y = tron(330, g.sau, E.vr(q)); // cá bị mồi hút lại gần
        p.d = m.x < p.tu.x ? -1 : 1; const den = m.x - p.d * g.w * .42; const e = E.vr(kep((g.b - .25) / 1.35, 0, 1)); p.x = tron(p.tu.x, den, e); p.y = tron(p.tu.y, m.y + 34, e);
        if (g.b > 1.6) { g.pha = 'can'; g.b = 0; p.an = true; SAN.noi('Cắn câu!', m.x, m.y - 90, { m: '#ffd23f' }); TIENG.phat('nuoc', { to: .7 }); }
      } else if (g.pha === 'can') {
        m.x = g.dau().x + Math.sin(g.b * 38) * 9; const len = b.that ? 1.9 : .85, q = g.b / len; const goc = g.sau;
        m.y = b.that ? tron(goc, MAT + 40, E.vr(kep((g.b - .35) / 1.5, 0, 1))) : goc - 190 * E.vr(kep((g.b - .2) / .6, 0, 1)); keo(p); if (Math.random() < dt * 16) SAN.ban(m.x, m.y + 40, 1, { goc: -Math.PI / 2, v: 160, g: -200, r: 10, m: 'rgba(255,255,255,.7)', h: 'o' });
        if (q >= 1) {
          if (b.that) { g.kq = true; TIENG.phat('nuoc'); SAN.ban(m.x, MAT + 20, 46, { goc: -Math.PI / 2, xoe: .8, v: 760, m: ['#fff', '#aef3ff', '#5bd8e6'], h: 'o' }); opt.bao(p); }
          else { p.che = 0; p.an = false; p.vot = 9; p.xo = 0; p.d *= -1; SAN.noi('Sổng mất rồi!', m.x, m.y - 80, { m: '#fff' }); TIENG.phat('roi', { to: .5 }); tiep(); }
        }
      }
    };
    const keo = p => { p.x = g.moc.x; p.y = g.moc.y + g.w * .5; p.xo = Math.PI / 2 * .9 + Math.sin(SAN.t * 16) * .14; };
    const veCa = (c, p) => { const z = g.kq && p === g.chon ? 1.45 : 1; anh(c, 'fish' + p.loai, p.x, p.y, g.w * z, 0, { lat: p.d > 0 && !p.an, xoay: p.an ? p.xo : Math.sin(p.ph) * .06, gy: 1 + Math.sin(p.ph * 2.2) * .02 }); };
    g.ve = c => {
      veNen(c, 'sea'); const d = g.dau(), m = g.moc, nh = Math.sin(SAN.t * 1.7) * 6;
      c.fillStyle = 'rgba(255,255,255,.35)'; for (const b of g.bot) { c.beginPath(); c.arc(b.x + Math.sin(b.y * .02) * 8, b.y, b.r, 0, TAU); c.fill(); }
      // người câu + thuyền
      anh(c, 'kid' + g.ong, g.thuyen + 118, MAT - 50 + nh, 0, 158, { ay: 1 });
      c.save(); c.translate(g.thuyen + 138, MAT - 112 + nh); c.rotate(.98); anh(c, 'rod', 0, 0, 0, 152, { ay: .86 }); c.restore();
      anh(c, 'boat', g.thuyen, MAT + 14 + nh, 470, 0, { ay: 1, xoay: Math.sin(SAN.t * 1.3) * .015 });
      c.strokeStyle = 'rgba(20,40,75,.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(d.x, d.y + nh); c.quadraticCurveTo((d.x + m.x) / 2 + 8, (d.y + m.y) / 2, m.x, m.y - 6); c.stroke();
      const sx = SAN.t * 40; c.fillStyle = 'rgba(96,214,226,.45)'; c.beginPath(); c.moveTo(g.thuyen - 270, 268); for (let x = -270; x <= 270; x += 18) c.lineTo(g.thuyen + x, MAT + 4 + Math.sin((x + sx) * .05) * 5); c.lineTo(g.thuyen + 270, 268); c.fill();
      for (const p of ds) if (!p.an) veCa(c, p);
      for (const p of ds) if (!p.an) veTen(c, p, p.x, p.y + g.w * .44, g.co, p.che ? 'vang' : 'trang');
      anh(c, 'hook', m.x, m.y - 10, 0, 74, { ay: 0 });
      for (const p of ds) if (p.an) { veCa(c, p); veTen(c, p, p.x, p.y + g.w * .72, g.co + 12, 'vang'); }
    };
    return g;
  }
});
