/* Trò 9: Vòng quay may mắn */
TRO.push({
  id: 'vongquay', ten: 'Vòng quay may mắn', mota: 'Tên cả lớp trên vòng quay, kim dừng ở ai thì gọi người đó', max: 60,
  hinh: ['bg/night', 'khung', 'kim', ...dsKid],
  tao(ds, opt) {
    const MAU = ['#ff5f7a', '#ffc53f', '#4fb7ae', '#6b7fd7', '#ff8f4d', '#7cc46a', '#b86fc6'], g = { nguoi: ds, dangChay: false, a: 0, kim: 0 }, R = 418;
    g.dan = () => { g.x = SAN.W * .36; g.y = 566; g.banh = null; g.n = ds.length; g.goc = TAU / g.n; };
    /* vẽ sẵn mặt bánh xe ra canvas phụ để quay cho nhẹ */
    const lamBanh = () => {
      const k = SAN.k, cv = document.createElement('canvas'), s = Math.ceil(R * 2 * k) + 4; cv.width = cv.height = s; const c = cv.getContext('2d'); c.translate(s / 2, s / 2); c.scale(k, k); const n = g.n, m = n % MAU.length === 1 ? MAU.length - 1 : MAU.length;
      for (let i = 0; i < n; i++) { c.fillStyle = MAU[n === 1 ? 0 : i % m]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, i * g.goc, (i + 1) * g.goc); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = n > 30 ? 2 : 4; c.stroke(); }
      const co = kep(R * g.goc * .62, 15, 52); c.textBaseline = 'middle'; c.textAlign = 'right';
      ds.forEach((p, i) => { c.save(); c.rotate((i + .5) * g.goc); let s2 = co; c.font = font(s2); const w = c.measureText(p.ngan).width; if (w > R * .66) { s2 *= R * .66 / w; c.font = font(s2); } c.fillStyle = 'rgba(20,40,75,.35)'; c.fillText(p.ngan, R - 18, 3); c.fillStyle = '#fff'; c.fillText(p.ngan, R - 20, 1); c.restore(); });
      const gr = c.createRadialGradient(0, 0, R * .6, 0, 0, R); gr.addColorStop(0, 'rgba(20,40,75,0)'); gr.addColorStop(1, 'rgba(20,40,75,.20)'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); g.bk = k; return cv;
    };
    const oTai = a => { let v = (-Math.PI / 2 - a) % TAU; if (v < 0) v += TAU; return Math.floor(v / g.goc) % g.n; };
    g.batDau = chon => { g.chon = chon; g.dangChay = true; g.tg = 0; g.T = 9 * opt.k; g.a0 = g.a % TAU; const i = ds.indexOf(chon), dich = -Math.PI / 2 - (i + rg(.18, .82)) * g.goc; let d = (dich - g.a0) % TAU; if (d < 0) d += TAU; g.d = d + TAU * Math.round(6 + 2 * opt.k); g.o = oTai(g.a); TIENG.phat('ten', { to: .6, nhanh: .7 }); };
    g.nhip = dt => {
      g.kim += (0 - g.kim) * Math.min(1, dt * 14); if (!g.dangChay) { g.a += dt * .12; return; } if (g.kq) return; g.tg += dt; const q = kep(g.tg / g.T, 0, 1); g.a = g.a0 + g.d * (1 - Math.pow(1 - q, 3.6));
      const o = oTai(g.a); if (o !== g.o) { g.o = o; g.kim = -.24; if (!(g.lt > SAN.t - .045)) { g.lt = SAN.t; TIENG.phat('tick', { to: .8 }); } }
      if (q >= 1) { g.kq = true; TIENG.phat('phep'); SAN.ban(g.x, 90, 50, { v: 760, m: MAU, h: 'sao' }); opt.bao(g.chon); }
    };
    g.ve = c => {
      const W = SAN.W; veNen(c, 'night', { cat: .9 }); if (!g.banh || g.bk !== SAN.k) g.banh = lamBanh();
      // luồng sáng
      c.save(); c.translate(g.x, g.y); c.rotate(SAN.t * .12); for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(255,240,170,.07)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1400, i * TAU / 12, i * TAU / 12 + .26); c.fill(); } c.restore();
      const im = HINH.khung;
      const f = R / 278; if (im) c.drawImage(im, g.x - 323.5 * f, g.y - 374 * f, 647 * f, 687.6 * f);
      c.save(); c.translate(g.x, g.y); c.rotate(g.a); c.drawImage(g.banh, -R - 2 / SAN.k, -R - 2 / SAN.k, g.banh.width / SAN.k, g.banh.height / SAN.k); c.restore();
      for (let i = 0; i < 24; i++) { const a = i * TAU / 24; c.fillStyle = (i + Math.floor(SAN.t * (g.dangChay && !g.kq ? 9 : 2.5))) % 2 ? '#fff6c2' : '#ff8f4d'; c.beginPath(); c.arc(g.x + Math.cos(a) * R * 1.085, g.y + Math.sin(a) * R * 1.085, 9, 0, TAU); c.fill(); }
      c.fillStyle = '#83407c'; c.beginPath(); c.arc(g.x, g.y, 54, 0, TAU); c.fill(); c.fillStyle = '#ffc53f'; c.beginPath(); c.arc(g.x, g.y, 36, 0, TAU); c.fill();
      anh(c, 'kim', g.x, 6, 0, 178, { ay: 0, xoay: g.kim });
      // người đang được chỉ
      const p = ds[oTai(g.a)], px = (g.x + R * 1.17 + W) / 2 - 6, rong = W - (g.x + R * 1.17) - 60;
      bong(c, px, 868, 130, 24, .4); veKid(c, p, px, 868 - (g.dangChay && !g.kq ? Math.abs(Math.sin(SAN.t * 16)) * 14 : 0), 520);
      let co = 84; const w = SAN.chuW(p.ngan, co); if (w > rong) co *= rong / w; vien(c, p.ngan, px, 940, co, g.kq ? '#ffd23f' : '#fff');
    };
    return g;
  }
});
