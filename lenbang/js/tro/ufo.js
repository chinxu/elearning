/* Trò 2: Người ngoài hành tinh bắt cóc */
TRO.push({
  id: 'ufo', ten: 'UFO bắt cóc', mota: 'Đĩa bay lượn trên đầu cả lớp rồi hút một bạn lên', max: 60,
  hinh: ['bg/forest_dem', 'ufo1', 'ufo2', ...dsKid],
  tao(ds, opt) {
    const g = { nguoi: ds, dangChay: false, u: { x: 0, y: 0, ng: 0, tia: 0 }, tau: 'ufo' + (1 + boc(2)), sao: Array.from({ length: 46 }, () => [Math.random(), Math.random() * .42, rg(1.5, 4), rg(0, 6)]) };
    g.dan = () => { const v = xepLop(ds.length, { day: 1000 }); ds.forEach((p, i) => Object.assign(p, v[i], { nhay: 0, so: 0, len: 0, mat: false, ph: rg(0, 6) })); g.u.x = SAN.W / 2; g.u.y = 205; };
    const cho = p => ({ x: p.x, y: kep(p.y - p.h - 215, 175, 620) });
    g.batDau = chon => {
      g.dangChay = true; g.chon = chon; g.ro = TIENG.phat('ufo', { to: .45, lap: true });
      const kia = xao(ds.filter(p => p !== chon)), so = Math.max(4, Math.round(7 * opt.k)), kb = [];
      for (let i = 0; i < so && kia.length; i++) { const p = kia[i % kia.length]; if (kb.length && kb[kb.length - 1].p === p) break; kb.push({ p, di: .62, dung: i === so - 2 ? .1 : .5 * Math.max(.8, opt.k), gia: i === so - 1 || i === so - 3 }); }
      kb.push({ p: chon, di: .95, dung: 0, that: true }); g.kb = kb; g.i = -1; tiep();
    };
    const tiep = () => { g.i++; g.b = 0; g.tu = { x: g.u.x, y: g.u.y }; g.pha = 'di'; };
    g.nhip = dt => {
      const u = g.u; u.ng = Math.sin(SAN.t * 2.2) * .05;
      ds.forEach(p => { if (p.mat) return; p.ph += dt * 3; const gan = g.dangChay && !g.het ? kep(1 - Math.hypot(p.x - u.x, (p.y - p.h - 215 - u.y) * .8) / 330, 0, 1) : 0; p.so += (gan - p.so) * Math.min(1, dt * 8); });
      if (!g.dangChay) { u.x = SAN.W / 2 + Math.sin(SAN.t * .6) * SAN.W * .28; u.y = 205 + Math.sin(SAN.t * 1.4) * 22; return; }
      if (g.het) { g.hs += dt; const q = g.hs / 1.1; u.x = g.tu.x + (SAN.W * .9 - g.tu.x) * E.vao(q); u.y = g.tu.y - 800 * E.vao(q); u.thu = Math.max(.12, 1 - q * .8); u.tia = Math.max(0, u.tia - dt * 4); return; }
      const b = g.kb[g.i], d = cho(b.p); g.b += dt;
      if (g.pha === 'di') {
        const q = kep(g.b / b.di, 0, 1), e = E.vr(q); u.x = tron(g.tu.x, d.x, e); u.y = tron(g.tu.y, d.y, e) - Math.sin(q * Math.PI) * 60; u.ng += (d.x - g.tu.x) / SAN.W * .5 * Math.sin(q * Math.PI); u.tia = Math.max(0, u.tia - dt * 6);
        if (q >= 1) { g.pha = b.that ? 'hut' : b.gia ? 'gia' : 'soi'; g.b = 0; if (b.gia || b.that) g.ht = TIENG.phat('tiahut', { to: .7 }); }
      } else if (g.pha === 'soi') { u.tia = Math.min(.75, u.tia + dt * 5); if (g.b > b.dung) tiep(); }
      else if (g.pha === 'gia') {          // hút thử rồi thả
        u.tia = Math.min(1, u.tia + dt * 5); const q = g.b / 1.5;
        if (q < .62) { b.p.len = E.vr(q / .62) * 150; b.p.xo = Math.sin(g.b * 14) * .14; }
        else { if (!b.roi) { b.roi = 1; TIENG.dung(g.ht); TIENG.phat('roi', { to: .7 }); SAN.noi('Thả ra!', b.p.x, b.p.y - b.p.h - 90, { m: '#aef3ff' }); } u.tia = Math.max(0, u.tia - dt * 8); b.p.len = 150 * (1 - E.vao((q - .62) / .38)); b.p.xo = 0; }
        if (q >= 1) { b.p.len = 0; b.p.nhay = .3; tiep(); }
      } else {                               // hút thật
        u.tia = Math.min(1, u.tia + dt * 5); const q = kep((g.b - .45) / 2, 0, 1), p = b.p; p.q = q; p.len = E.vr(q) * (p.y - p.h * .5 - u.y - 40); p.xo = Math.sin(g.b * 5) * .5 * q + q * q * 3; p.thu = 1 - .78 * E.vao(q);
        if (Math.random() < dt * 30) SAN.ban(p.x + rg(-80, 80), p.y - rg(0, 200), 1, { goc: -Math.PI / 2, xoe: .1, v: 420, g: -200, r: 9, m: ['#eaff8a', '#fff', '#8affd1'], h: 'sao', d: .8 });
        if (q >= 1 && !p.mat) { p.mat = true; TIENG.dung(g.ro); TIENG.dung(g.ht); TIENG.phat('phep', { to: .8 }); SAN.ban(u.x, u.y + 90, 30, { v: 500, g: 100, m: ['#eaff8a', '#fff', '#ff9ad5'], h: 'sao' }); g.het = true; g.hs = 0; g.tu = { x: u.x, y: u.y }; opt.bao(p); }
      }
    };
    g.ve = c => {
      const u = g.u; veNen(c, 'forest_dem');
      for (const s of g.sao) { c.fillStyle = `rgba(255,250,220,${.45 + .45 * Math.sin(SAN.t * 2 + s[3])})`; c.beginPath(); c.arc(s[0] * SAN.W, s[1] * SAN.H, s[2], 0, TAU); c.fill(); }
      const day = g.dangChay && !g.het ? g.kb[g.i].p : null;
      if (u.tia > 0 && day) {
        const x = u.x, y0 = u.y + 95, y1 = day.y + 12, r = kep(day.h * .55, 90, 150); const gr = c.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, `rgba(234,255,138,${.78 * u.tia})`); gr.addColorStop(1, `rgba(138,255,209,${.30 * u.tia})`);
        c.fillStyle = gr; c.beginPath(); c.moveTo(x - 62, y0); c.lineTo(x + 62, y0); c.lineTo(x + r, y1); c.ellipse(x, y1, r, r * .24, 0, 0, Math.PI); c.closePath(); c.fill();
        c.fillStyle = `rgba(234,255,138,${.35 * u.tia})`; c.beginPath(); c.ellipse(x, y1, r, r * .24, 0, 0, TAU); c.fill();
      }
      for (const p of ds) {
        if (p.mat || (p === g.chon && p.len > 0)) continue; const run = p.so > .25 ? Math.sin(SAN.t * 40 + p.ph) * 5 * p.so : 0, nh = p.so > .4 ? Math.abs(Math.sin(SAN.t * 11 + p.ph)) * 22 * p.so : Math.abs(Math.sin(p.ph * .5)) * 3;
        bong(c, p.x, p.y, p.h * .24 * (1 - p.len / 500)); veKid(c, p, p.x + run, p.y - nh - p.len, p.h, { xoay: p.len ? p.xo : 0 });
      }
      for (const p of ds) if (!p.mat && !(p === g.chon && p.len > 0)) veTen(c, p, p.x, p.y + p.yt - p.len, p.co, p === day && g.pha !== 'di' ? 'vang' : 'trang', p.sp - 6);
      const q = g.chon; if (q && q.len > 0 && !q.mat) { veKid(c, q, u.x + (q.x - u.x) * (1 - q.q), q.y - q.len - q.h * .5 * 1, q.h, { ay: .5, xoay: q.xo, gx: q.thu, gy: q.thu }); veTen(c, q, q.x, q.y + 12, q.co + 8, 'vang'); }
      const z = u.thu || 1; anh(c, g.tau, u.x, u.y, 330 * z, 0, { xoay: u.ng });
    };
    return g;
  }
});
