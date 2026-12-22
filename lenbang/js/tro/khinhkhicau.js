/* Trò 8: Bắn khinh khí cầu */
TRO.push({
  id: 'khinhkhicau', ten: 'Bắn khinh khí cầu', mota: 'Tên bay rợp trời, quả cuối cùng còn lại là bạn được gọi', max: 60,
  hinh: ['bg/hills', ...Array.from({ length: 12 }, (_, i) => 'air' + i), ...[0, 1, 2, 3, 4].map(i => 'arrow' + i)],
  tao(ds, opt) {
    const MAU = [['#2f5d8a', '#f6b05a', '#9adbe0'], ['#4fb3bf', '#ff6b5d', '#fff'], ['#9ccc7a', '#7e5a94', '#ffe08a'], ['#e8504b', '#fff3d6'], ['#5b4a86', '#9adbb5', '#ffe08a'], ['#5aa9c9', '#f3845e', '#ffd98a'], ['#f3845e', '#ffd98a'], ['#f2a154', '#5aa9c9', '#e8504b'], ['#ffc247', '#f0a030'], ['#5b4a86', '#ffe2b8'], ['#fff3d6', '#2f5d8a'], ['#ff6b5d', '#9adbe0', '#fff3d6']];
    const g = { nguoi: ds, dangChay: false, ten: [], tg: 0 };
    g.dan = () => {
      const W = SAN.W, n = ds.length; g.h = n <= 6 ? 330 : n <= 14 ? 260 : n <= 28 ? 205 : n <= 42 ? 178 : 162; const h = n <= 6 ? 1 : n <= 14 ? 2 : n <= 30 ? 3 : 4, per = Math.ceil(n / h), sp = (W - 170) / per; g.co = n <= 14 ? 30 : n <= 30 ? 25 : 22;
      ds.forEach((p, i) => { const hg = Math.floor(i / per), c = i % per, sc = Math.min(per, n - hg * per); p.x0 = W / 2 + (c - (sc - 1) / 2) * sp + (h > 1 ? (hg % 2 ? .24 : -.24) * sp : 0) + rg(-8, 8); p.y0 = (h === 1 ? 430 : tron(150 + g.h * .32, 830, hg / (h - 1))) + rg(-10, 10); p.ph = rg(0, 6); p.loai = i % 12; p.no = false; p.x = p.x0; p.y = p.y0; });
      g.xep = ds.slice().sort((a, b) => a.y0 - b.y0);
    };
    g.batDau = chon => {
      g.chon = chon; g.dangChay = true; g.tg = 0; const kia = xao(ds.filter(p => p !== chon)), n = kia.length, cuoi = [.95, 1.1, 1.4, 1.8].map(v => v * opt.k), dau = kia.slice(0, Math.max(0, n - 4)), duoi = kia.slice(dau.length), T = Math.min(7, .35 * dau.length + 1.2) * opt.k;
      g.kb = dau.map((p, i) => ({ p, t: .5 + T * Math.pow((i + 1) / dau.length, 1.25) })); let t = dau.length ? .5 + T : .3; duoi.forEach((p, i) => g.kb.push({ p, t: t += cuoi[4 - duoi.length + i] })); g.het = t + .5;
    };
    g.nhip = dt => {
      ds.forEach(p => { p.ph += dt; if (g.kq && p === g.chon) return; p.x = p.x0 + Math.sin(p.ph * .7) * 9; p.y = p.y0 + Math.sin(p.ph * 1.3) * 10; });
      if (g.dangChay) {
        g.tg += dt;
        for (const k of g.kb) if (!k.ban && g.tg > k.t - .42) { k.ban = true; const x0 = kep(k.p.x + rg(-620, 620), -60, SAN.W + 60); g.ten.push({ p: k.p, x0, y0: 1150, t: 0, loai: Math.random() * 5 | 0 }); TIENG.phat('ten', { to: .45, nhanh: rg(.9, 1.25) }); }
        for (const a of g.ten) { a.t += dt; if (a.t >= .42 && !a.xong) { a.xong = true; const p = a.p; p.no = true; TIENG.phat('nobong', { to: .85, nhanh: rg(.9, 1.2) }); SAN.ban(p.x, p.y - g.h * .2, 22, { v: 520, r: g.h * .07, m: MAU[p.loai], g: 760 }); if (ds.length < 16 || Math.random() < .3) SAN.noi(['An toàn!', 'Thoát rồi!', 'Hú hồn!'][Math.random() * 3 | 0], p.x, p.y - 20, { co: 40, d: .9 }); } }
        g.ten = g.ten.filter(a => a.t < .9);
        if (!g.kq && g.tg > g.het) { g.kq = true; g.ks = 0; g.c0 = { x: g.chon.x, y: g.chon.y }; TIENG.phat('phep'); opt.bao(g.chon); }
        if (g.kq) { g.ks += dt; const e = E.vr(kep(g.ks / 1.1, 0, 1)), p = g.chon; p.x = tron(g.c0.x, SAN.W / 2, e); p.y = tron(g.c0.y, 520, e) + Math.sin(SAN.t * 2) * 8; p.z = tron(1, 640 / g.h, e); if (Math.random() < dt * 20) SAN.ban(p.x + rg(-260, 260), p.y + rg(-300, 200), 1, { v: 60, g: 0, h: 'sao', r: 14, m: ['#ffd23f', '#fff'] }); }
      }
    };
    const ve1 = (c, p) => { const z = p.z || 1; anh(c, 'air' + p.loai, p.x, p.y, 0, g.h * z, { xoay: Math.sin(p.ph) * .03 }); };
    g.ve = c => {
      veNen(c, 'hills', { cat: .86 });
      for (const p of g.xep) if (!p.no && !(g.kq && p === g.chon)) ve1(c, p);
      for (const p of g.xep) if (!p.no && !(g.kq && p === g.chon)) veTen(c, p, p.x, p.y + g.h * .5 + 8, g.co);
      for (const a of g.ten) { const p = a.p, q = a.t / .42, x = tron(a.x0, p.x, q), y = tron(a.y0, p.y - g.h * .2, q), goc = Math.atan2(p.y - g.h * .2 - a.y0, p.x - a.x0); if (y > -200) anh(c, 'arrow' + a.loai, x, y, 150, 0, { xoay: goc + .42 }); }
      if (g.kq) { ve1(c, g.chon); veTen(c, g.chon, g.chon.x, g.chon.y + g.h * g.chon.z * .5 + 24, 54, 'vang'); }
      if (g.dangChay && !g.kq) { const con = ds.filter(p => !p.no).length; vien(c, 'Còn ' + con, SAN.W / 2, 62, 60, con < 6 ? '#ffd23f' : '#fff'); }
    };
    return g;
  }
});
