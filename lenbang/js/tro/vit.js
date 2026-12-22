/* Trò 1: Đua vịt */
TRO.push({
  id: 'vit', ten: 'Đua vịt', mota: 'Cả lớp cùng bơi, vịt nào cán đích thì lên bảng', dua: true, max: 60,
  hinh: ['bg/river', ...Array.from({ length: 10 }, (_, i) => 'duck' + i)],
  tao(ds, opt) {
    const g = { nguoi: ds, dangChay: false, cam: 0, tg: 0, bang: [] };
    g.dan = () => {
      const n = ds.length; g.co = n <= 10 ? 190 : n <= 22 ? 150 : n <= 36 ? 122 : 106;
      const lan = xao([...Array(n).keys()]);
      ds.forEach((p, i) => { const u = n < 2 ? .5 : lan[i] / (n - 1); p.y = tron(n < 6 ? 700 : 610, n < 6 ? 960 : 1035, u); p.z = tron(.8, 1.18, u); p.x0 = n > 12 ? 100 + ((lan[i] * 3) % 5) * 128 + rg(-6, 6) : 300 - (lan[i] % 3) * 70; p.x = p.x0; p.pt = 0; p.pha = rg(0, 6); p.mau = i % 10; });
      g.xep = ds.slice().sort((a, b) => a.y - b.y); g.cam = 0; g.sp = n > 12 ? 640 : 330;
    };
    g.batDau = chon => {
      g.chon = chon; g.dangChay = true; g.T = 14 * opt.k; g.dich = g.sp + 400 * g.T; g.tg = -1; g.kq = false; g.quac = 1;
      const kia = xao(ds.filter(p => p !== chon)), n = kia.length;
      kia.forEach((p, i) => { const u = (i + rg(.1, .9)) / Math.max(n, 1); p.ft = opt.chot ? g.T * tron(.76, .955, u) : g.T * tron(1.018, 1.2, u); });
      chon.ft = g.T; if (opt.chot) g.T2 = g.T;
      ds.forEach(p => p.s = [rg(0, 6), rg(0, 6), rg(.8, 1.3), rg(1.7, 2.6)]);
    };
    const tienDo = (p, t) => {
      const u = t / p.ft; if (u >= 1) return 1 + (u - 1) * .25;
      return kep(u + u * (1 - u) * (.16 * Math.sin(TAU * p.s[2] * u + p.s[0]) + .10 * Math.sin(TAU * p.s[3] * u + p.s[1])), 0, 1);
    };
    g.nhip = dt => {
      ds.forEach(p => p.pha += dt * (g.dangChay && g.tg > 0 ? 9 : 2.4));
      if (!g.dangChay) return;
      if (g.tg < 0) { if (demNguoc(g, dt, 'Bơi!')) g.tg = 0; return; }
      if (g._dem != null) g._zo += dt;
      g.tg += dt; g.quac -= dt;
      if (g.quac < 0 && !g.kq) { TIENG.phat('vit' + (1 + (Math.random() * 3 | 0)), { to: .5, nhanh: rg(.85, 1.2) }); g.quac = rg(.7, 2); }
      let dau = 0;
      ds.forEach(p => {
        p.pt = tienDo(p, g.tg); const x = tron(p.x0, g.dich, p.pt); if (x < p.x) p.pha += dt; p.x = Math.max(p.x, x); dau = Math.max(dau, p.x);
        if (p.pt < 1 && Math.random() < dt * 1.6) SAN.ban(p.x - g.cam - g.co * .45, p.y, 2, { goc: Math.PI * 1.2, xoe: .5, v: 170, r: 7, m: '#d9fbff', g: 500, d: .5, h: 'o' });
      });
      const muc = kep((opt.chot && g.tg > g.T * .93 ? Math.max(chonX(), g.dich - SAN.W * .3) : dau) - SAN.W * .64, 0, g.dich - SAN.W * .56);
      g.cam += (muc - g.cam) * Math.min(1, dt * 3.2);
      if ((g.lk = (g.lk || 0) - dt) < 0) { g.lk = .25; g.bang = ds.slice().sort((a, b) => b.pt - a.pt || a.ft - b.ft); if (opt.chot) g.bang.reverse(); }
      if (!g.kq && g.tg >= g.T) { g.kq = true; g.bang = [g.chon, ...g.bang.filter(p => p !== g.chon)]; TIENG.phat('nuoc'); SAN.ban(g.chon.x - g.cam, g.chon.y, 40, { goc: -Math.PI / 2, xoe: 1.1, v: 620, m: ['#fff', '#aef3ff', '#5bd8e6'], h: 'o' }); opt.bao(g.chon); }
    };
    const chonX = () => g.chon.x;
    g.ve = c => {
      const W = SAN.W; veNen(c, 'river', { dx: g.cam * .8 });
      // vạch xuất phát và vạch đích
      vach(c, g.sp + g.co * .85 - g.cam, false); if (g.dangChay) vach(c, g.dich + g.co * .35 - g.cam, true);
      const h = g.co;
      for (const p of g.xep) {
        const x = p.x - g.cam, s = p.z; if (x < -200 || x > W + 200) continue;
        const nh = Math.sin(p.pha + p.y) * 4 * s, sang = g.kq && p === g.chon;
        c.fillStyle = 'rgba(255,255,255,.38)'; c.beginPath(); c.ellipse(x - h * .12 * s, p.y + 3, h * .62 * s, h * .13 * s, 0, 0, TAU); c.fill();
        c.fillStyle = 'rgba(6,96,122,.30)'; c.beginPath(); c.ellipse(x, p.y + 5, h * .46 * s, h * .1 * s, 0, 0, TAU); c.fill();
        anh(c, 'duck' + p.mau, x, p.y + h * .1 * s + nh, 0, h * .92 * s * (sang ? 1.25 : 1), { ay: 1, xoay: Math.sin(p.pha) * .07 });
        c.fillStyle = 'rgba(120,226,220,.55)'; c.beginPath(); c.ellipse(x, p.y + h * .11 * s, h * .47 * s, h * .055 * s, 0, 0, TAU); c.fill();
      }
      const co = ds.length <= 12 ? 32 : ds.length <= 30 ? 26 : 23;
      for (const p of g.xep) if (p !== g.chon || !g.kq) veTen(c, p, p.x - g.cam - h * .1, p.y + h * .2 * p.z, co, 'trang', ds.length > 12 ? 126 : 0);
      if (g.kq) veTen(c, g.chon, g.chon.x - g.cam, g.chon.y + 44, 46, 'vang');
      if (g.dangChay && g.tg > .5) bangHang(c, g.bang, opt.chot ? 'Đang chót' : 'Dẫn đầu', g.chon, g.kq);
      veDem(c, g);
    };
    const vach = (c, x, dich) => {
      if (x < -160 || x > SAN.W + 200) return; const n = 15, a = 560, b = 1080, lx = 46;
      for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
        const y = tron(a, b, i / n), y2 = tron(a, b, (i + 1) / n), dx = -(y - a) * .12, dx2 = -(y2 - a) * .12, w = lx * tron(.7, 1.15, i / n);
        c.fillStyle = dich ? ((i + j) % 2 ? 'rgba(20,40,75,.9)' : 'rgba(255,255,255,.95)') : ((i + j) % 2 ? 'rgba(255,255,255,.75)' : 'rgba(255,93,93,.75)');
        c.beginPath(); c.moveTo(x + dx + j * w, y); c.lineTo(x + dx + (j + 1) * w, y); c.lineTo(x + dx2 + (j + 1) * w, y2); c.lineTo(x + dx2 + j * w, y2); c.fill();
      }
      if (dich) { c.fillStyle = '#7a4a2b'; c.fillRect(x - 6, 372, 12, 200); c.fillStyle = '#ff5d5d'; c.beginPath(); c.roundRect(x - 96, 330, 192, 78, 16); c.fill(); vien(c, 'ĐÍCH', x, 372, 52, '#fff', '#a52b2b', .12); }
    };
    return g;
  }
});
/* bảng xếp hạng nhỏ góc phải, dùng cho trò đua */
function bangHang(c, ds, tua, chon, kq) {
  const n = Math.min(5, ds.length), x = SAN.W - 330, y = 96, h = 50; c.fillStyle = 'rgba(16,35,63,.72)'; c.beginPath(); c.roundRect(x, y, 306, 58 + n * h, 20); c.fill();
  c.font = font(30); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#ffd23f'; c.fillText(tua, x + 24, y + 32);
  for (let i = 0; i < n; i++) { const p = ds[i], yy = y + 58 + i * h + h / 2 - 6; if (kq && p === chon) { c.fillStyle = '#ff5d5d'; c.beginPath(); c.roundRect(x + 10, yy - 23, 286, 46, 12); c.fill(); } c.fillStyle = i ? 'rgba(255,255,255,.75)' : '#ffd23f'; c.font = font(28); c.fillText(i + 1, x + 24, yy + 2); c.fillStyle = '#fff'; c.fillText(p.ngan, x + 58, yy + 2, 232); }
}
