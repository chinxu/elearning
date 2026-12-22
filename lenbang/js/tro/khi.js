/* Trò 3: Tinh tinh leo cây */
TRO.push({
  id: 'khi', ten: 'Tinh tinh leo cây', mota: '14 bạn được bốc ngẫu nhiên vào thi hái chuối', dua: true, max: 14,
  hinh: ['bg/jungle', 'vine', 'banana', 'monkey0', 'monkey1', 'monkey2', 'monkey3', 'monkey4'],
  tao(ds, opt) {
    const g = { nguoi: ds, dangChay: false, tg: 0 }, DAY = 905, DINH = 268;
    g.dan = () => { const n = ds.length, sp = Math.min((SAN.W - 150) / n, 250); g.h = kep(sp * 1.35, 150, 235); g.sp = sp; ds.forEach((p, i) => { p.x = SAN.W / 2 + (i - (n - 1) / 2) * sp - (n > 6 ? sp * .3 : 0); p.pt = 0; p.pha = rg(0, 6); p.mau = i % 5; p.lat = n <= 6 && i % 2; p.tr = 0; }); g.co = kep(Math.round(sp * .19), 23, 36); };
    g.batDau = chon => {
      g.chon = chon; g.dangChay = true; g.tg = -1; g.T = 12 * opt.k; g.keu = 1.2; const kia = xao(ds.filter(p => p !== chon));
      kia.forEach((p, i) => { const u = (i + rg(.1, .9)) / Math.max(kia.length, 1); p.ft = g.T * (opt.chot ? tron(.72, .94, u) : tron(1.05, 1.5, u)); }); chon.ft = g.T;
      ds.forEach(p => { p.s = [rg(0, 6), rg(.8, 1.5)]; p.tuot = []; const k = p === chon ? 1 : 1 + boc(2); for (let i = 0; i < k; i++) p.tuot.push({ u: rg(.15 + i * .3, .4 + i * .3), a: rg(.12, .24), keu: false }); });
    };
    const td = (p, t) => { const u = t / p.ft; if (u >= 1) return 1; let v = u + u * (1 - u) * .22 * Math.sin(TAU * p.s[1] * u + p.s[0]); p.tr = 0; for (const s of p.tuot) if (u > s.u) { const q = u - s.u; const b = q < .035 ? q / .035 : Math.max(0, 1 - (q - .035) / .24); v -= s.a * b; if (q < .05) { p.tr = 1; if (!s.keu && p.pt > .06) { s.keu = true; TIENG.phat('roi', { to: .35, nhanh: rg(.9, 1.3) }); } } } return kep(v, 0, 1); };
    g.nhip = dt => {
      if (!g.dangChay) { ds.forEach(p => p.pha += dt * 2); return; }
      if (g.tg < 0) { ds.forEach(p => p.pha += dt * 2); if (demNguoc(g, dt, 'Leo!')) { g.tg = 0; TIENG.phat('khi', { to: .6 }); } return; }
      g._zo += dt; if (!g.kq) g.tg += dt; g.keu -= dt; if (g.keu < 0 && !g.kq) { g.keu = rg(3.5, 5); if (Math.random() < .6) TIENG.phat('khi', { to: .35, nhanh: rg(.95, 1.2) }); }
      ds.forEach(p => { const cu = p.pt; p.pt = td(p, g.tg); p.pha += dt * (p.pt > cu + 1e-4 ? 13 : 2); if (p.pt >= 1 && !p.an) { p.an = true; TIENG.phat('tha', { to: .7 }); SAN.ban(p.x, DINH - 60, 12, { m: ['#ffd23f', '#fff3b0', '#8fce4a'], v: 380 }); } });
      if (!g.kq && g.tg >= g.T) { g.kq = true; g.chon.pt = 1; TIENG.phat('khi', { to: .9 }); SAN.ban(g.chon.x, DINH, 40, { m: ['#ffd23f', '#fff', '#ff5d5d'], h: 'sao', v: 640 }); opt.bao(g.chon); }
    };
    g.ve = c => {
      veNen(c, 'jungle', { cat: .93 });
      const vh = 398, vw = 97, z = g.h / 300 * 1.25;
      for (const p of ds) {
        bong(c, p.x, DAY + 62, 60, 14, .25);
        c.save(); c.beginPath(); c.rect(p.x - 120, -10, 240, DAY + 72); c.clip(); for (let y = -30, i = 0; y < DAY + 72; y += (vh - 2) * z, i++) anh(c, 'vine', p.x + (42.5 - vw / 2) * -z * (p.lat ? -1 : 1), y, vw * z, vh * z, { ay: 0, lat: p.lat }); c.restore();
        if (!p.an) anh(c, 'banana', p.x, 128, 0, kep(g.h * .5, 78, 118), { ay: 0, xoay: Math.sin(SAN.t * 1.6 + p.x) * .08 });
      }
      for (const p of ds) {
        const y = tron(DAY, DINH, p.pt), s = Math.sin(p.pha), leo = g.dangChay && g.tg > 0 && p.pt < 1, w = g.h * .9;
        // trong hình, cây nằm ở ~16% bề ngang con tinh tinh
        anh(c, 'monkey' + p.mau, p.x, y + s * (leo ? 9 : 3), 0, g.h * (g.kq && p === g.chon ? 1.12 : 1), { ax: .165, ay: .56, lat: p.lat, xoay: (p.tr ? Math.sin(SAN.t * 40) * .12 : s * (leo ? .10 : .03)), gy: leo ? 1 + s * .06 : 1 });
        if (p.an) anh(c, 'banana', p.x + (p.lat ? -1 : 1) * g.h * .68, y - g.h * .30, 0, g.h * .34, { xoay: .3 });
        if (p.tr) vien(c, '!', p.x + (p.lat ? -1 : 1) * g.h * .8, y - g.h * .5, 60, '#ff5d5d', '#fff');
      }
      for (const p of ds) veTen(c, p, p.x + (p.lat ? -1 : 1) * g.h * .3, tron(DAY, DINH, p.pt) + g.h * .55, g.kq && p === g.chon ? g.co + 12 : g.co, g.kq && p === g.chon ? 'vang' : 'trang', g.kq && p === g.chon ? 0 : g.sp - 4);
      veDem(c, g);
    };
    return g;
  }
});
