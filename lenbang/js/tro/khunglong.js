/* Trò 5: Khủng long rượt */
TRO.push({
  id: 'khunglong', ten: 'Khủng long rượt', mota: 'Cả lớp chạy thục mạng, ai trượt vỏ chuối thì bị tóm', max: 60,
  hinh: ['bg/volcano', 'trex', 'peel', 'dust', ...dsKid],
  tao(ds, opt) {
    const g = { nguoi: ds, dangChay: false, dx: 0, v: 0, r: { x: 0, x0: 0, nh: 0, vo: 0 }, tg: 0 }, TREN = 612, DUOI = 905;
    g.dan = () => {
      const W = SAN.W, n = ds.length, h = n <= 8 ? 1 : n <= 18 ? 2 : n <= 30 ? 3 : n <= 42 ? 4 : 5, per = Math.ceil(n / h), a = W * .40, b = W - 70; g.h = [250, 215, 180, 160, 146][h - 1]; const v = xao([...Array(n).keys()]);
      ds.forEach((p, i) => { const k = v[i], hg = k % h, c = Math.floor(k / h), sp = Math.min((b - a) / Math.max(per - .5, 1), 200); g.sp = sp; p.x0 = b - (c + (hg % 2) * .5) * sp; p.x = p.x0; p.y = h < 2 ? 850 : tron(h < 3 ? 730 : TREN + 40, DUOI, hg / (h - 1)); p.yt = h > 2 ? -g.h * .36 : 14; p.ph = rg(0, 6); p.v = rg(12, 16); p.nga = 0; p.tom = false; p.xo = 0; p.nhay = 0; });
      g.co = n <= 20 ? 28 : 21; g.xep = ds.slice().sort((p, q) => p.y - q.y); g.r.x0 = kep(W * .155, 275, 340); g.r.x = g.r.x0 - 40; g.vo = null; g.v = 0;
    };
    g.batDau = chon => { g.chon = chon; g.dangChay = true; g.tg = 0; g.T = 9.5 * opt.k; TIENG.phat('gam'); SAN.rung = 14; const m = Math.max(2, Math.round(3 * opt.k)); g.hut = Array.from({ length: m }, (_, i) => ({ t: tron(.2, .74, i / Math.max(m - 1, 1)) * g.T, xong: false })); };
    g.nhip = dt => {
      const r = g.r; g.dx += g.v * dt; r.nh += dt * (g.v > 50 ? 11 : 2.4); ds.forEach(p => p.ph += dt * (g.v > 50 && !p.nga ? p.v : 3));
      if (!g.dangChay) return; g.tg += dt;
      if (g.kq) { g.v = Math.max(0, g.v - dt * 900); r.vo = Math.max(0, r.vo - dt * 2.4); g.sauKq += dt; ds.forEach(p => { if (p !== g.chon) p.x += dt * 260 * kep(1.4 - g.sauKq, 0, 1); }); return; }
      g.v = Math.min(g.v + dt * 900, 640); const t = g.tg;
      ds.forEach(p => { if (p.nga) return; p.x = p.x0 + Math.sin(t * .9 + p.ph * .02 + p.y * .05) * 26; p.nhay = Math.max(0, p.nhay - dt * 2.2); if (Math.random() < dt * 1.2) SAN.ban(p.x - 30, p.y, 1, { goc: Math.PI, xoe: .5, v: 220, r: 11, m: 'rgba(214,190,176,.7)', h: 'o', g: -60, d: .5, no: 1 }); });
      for (const h of g.hut) if (!h.xong && t > h.t) { h.xong = true; g.vol = { t: 0 }; TIENG.phat('gam', { to: .8, nhanh: rg(.9, 1.1) }); const sau = Math.min(...ds.map(p => p.x)); ds.forEach(p => { if (p.x < sau + 260) p.nhay = 1; }); SAN.rung = 10; }
      if (g.vol) { g.vol.t += dt; const q = g.vol.t / .9; r.vo = q < .35 ? E.ra(q / .35) : Math.max(0, 1 - (q - .35) / .65); if (q > .35 && !g.vol.n) { g.vol.n = 1; SAN.noi(['Hụt rồi!', 'Suýt nữa!', 'Thoát!'][Math.random() * 3 | 0], r.x + 380, 560, { m: '#ffd23f' }); } if (q >= 1) g.vol = null; }
      const p = g.chon;
      if (!g.vo && t > g.T * .84) { g.vo = { x: SAN.W + 60, y: p.y + 4 }; }
      if (g.vo) { g.vo.x -= g.v * dt; if (!p.nga && g.vo.x < p.x + 20) { p.nga = 1; p.tn = 0; TIENG.phat('roi'); SAN.noi('Oái!', p.x, p.y - g.h - 30, { m: '#ff5d5d', co: 70 }); } }
      if (p.nga && !p.tom) {
        p.tn += dt; p.x -= g.v * dt * .62; p.xo -= dt * 9 * Math.max(.25, 1 - p.tn * .8); const mx = r.x + 300; if (p.x < mx + 330) r.vo = Math.min(1, r.vo + dt * 4.5);
        if (p.x < r.x + r.vo * 170 + 240) { p.tom = true; g.kq = true; g.sauKq = 0; TIENG.phat('gam', { nhanh: .85 }); TIENG.phat('tha'); SAN.rung = 18; SAN.ban(p.x, p.y - 100, 30, { m: ['#ffd23f', '#ff8a3d', '#fff'], h: 'sao', v: 620 }); opt.bao(p); }
      }
    };
    g.ve = c => {
      veNen(c, 'volcano', { dx: g.dx, tren: .17, cat: .91 }); const r = g.r, bay = Math.abs(Math.sin(r.nh)), rx = r.x + r.vo * 170, ry = 925 - bay * (g.v > 50 ? 26 : 5), rh = 470;
      if (g.vo && g.vo.x > -100) anh(c, 'peel', g.vo.x, g.vo.y + 6, 84, 0, { ay: 1 });
      const hinh = p => {
        const nh = p.nga ? kep(Math.sin(kep(p.tn * 2.4, 0, 1) * Math.PI), 0, 1) * 90 : Math.abs(Math.sin(p.ph)) * (g.v > 50 ? 20 : 4) + Math.sin(Math.min(1, p.nhay) * Math.PI) * 70; bong(c, p.x, p.y, g.h * .23, 0 || g.h * .055, .35);
        if (p.nga) veKid(c, p, p.x, p.y - g.h * .42 - nh, g.h, { ay: .5, xoay: p.xo }); else veKid(c, p, p.x, p.y - nh, g.h, { xoay: g.v > 50 ? .10 + Math.sin(p.ph) * .13 : 0 });
      };
      for (const p of g.xep) if (!p.tom && !p.nga) hinh(p);
      for (const p of g.xep) if (!p.tom && !p.nga) veTen(c, p, p.x, p.y + p.yt, g.co, 'trang', g.sp - 4);
      const n = g.chon; if (n && n.nga && !n.tom) { hinh(n); veTen(c, n, n.x, n.y + 16, g.co + 14, 'vang'); }
      bong(c, rx, 932, 200, 34, .4); const q = g.chon && g.chon.tom ? g.chon : null;
      c.save(); c.translate(rx, ry); c.rotate(Math.sin(r.nh) * (g.v > 50 ? .045 : .012) + r.vo * .07); if (g.v > 50) anh(c, 'dust', -200, 8, 170, 0, { ay: 1, mo: .75 });
      anh(c, 'trex', 0, 0, 0, rh, { ay: 1 }); if (q) veKid(c, q, 226, -140, Math.max(g.h, 180), { ay: .5, xoay: 1.35 + Math.sin(SAN.t * 14) * .14 }); c.restore();
      if (q) veTen(c, q, rx + 250, 985, 54, 'vang');
    };
    return g;
  }
});
