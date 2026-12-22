/* Trò 10: Hộp quà bí mật */
TRO.push({
  id: 'hopqua', ten: 'Hộp quà bí mật', mota: 'Bấm vào một hộp bất kỳ, bên trong có tên một bạn', max: 60, tuChon: true,
  hinh: ['bg/xmas', ...Array.from({ length: 12 }, (_, i) => 'gift' + i), ...dsKid],
  tao(ds, opt) {
    const LID = [81, 83, 94, 98, 79, 123, 83, 98, 81, 94, 79, 123], g = { nguoi: ds, dangChay: false, tuyet: Array.from({ length: 90 }, () => [Math.random(), Math.random(), rg(2, 6), rg(0, 6)]) };
    const n = Math.min(12, Math.max(3, ds.length));
    g.dan = () => { const W = SAN.W, h = n > 6 ? 2 : 1, per = Math.ceil(n / h), sp = Math.min((W - 260) / per, 330); g.s = h > 1 ? 228 : 280; const loai = xao([...Array(12).keys()]); g.hop = Array.from({ length: n }, (_, i) => { const hg = Math.floor(i / per), c = i % per, sc = Math.min(per, n - hg * per); return { so: i + 1, loai: loai[i], x: W / 2 + (c - (sc - 1) / 2) * sp + (h > 1 ? (hg ? 36 : -36) : 0), y: h > 1 ? (hg ? 975 : 675) : 900, ph: rg(0, 6) }; }); };
    g.batDau = (chon, hop) => { g.chon = chon; g.dangChay = true; g.h = hop || g.hop[boc(n)]; g.tg = 0; g.x0 = g.h.x; g.y0 = g.h.y; g.dy = [0, 0, 0]; TIENG.phat('bam'); if (!hop) g.do = 1.5 * opt.k; else g.do = 0; };
    g.bam = (x, y) => { if (g.dangChay) return null; const h = [...g.hop].reverse().find(h => Math.abs(x - h.x) < g.s * .55 && y < h.y + 30 && y > h.y - g.s * 1.05); return h || null; };
    g.nhip = dt => {
      g.hop.forEach(h => h.ph += dt * 2); if (!g.dangChay) return; g.tg += dt;
      if (g.do) { const u = g.tg / g.do, i = Math.floor(E.ra(Math.min(1, u)) * n * 2.4); if (u < 1) { const h = i >= Math.floor(n * 2.4) - 1 ? g.h : g.hop[(g.h.so - 1 + i * 5 + 3) % n]; if (h !== g.sg) { g.sg = h; TIENG.phat('tick', { to: .8 }); } return; } g.do = 0; g.tg = 0; g.sg = g.h; }
      const t = g.tg, W = SAN.W; if (t < .9) { const e = E.vr(t / .9); g.px = tron(g.x0, W / 2, e); g.py = tron(g.y0, 900, e) - Math.sin(e * Math.PI) * 160; g.z = tron(1, 430 / g.s, e); return; }
      g.px = W / 2; g.py = 900; g.z = 430 / g.s; const T = 2.1 * opt.k; const r = t - .9;
      if (r < T) { const u = r / T; g.lac = Math.sin(r * tron(18, 46, u)) * tron(.03, .14, u) * (Math.sin(r * 5) > -.3 ? 1 : .15); if ((g.tk = (g.tk || 0) - dt) < 0) { g.tk = tron(.32, .1, u); TIENG.phat('tick', { nhanh: tron(.8, 1.6, u) }); } return; }
      if (!g.mo) { g.mo = .001; g.lac = 0; TIENG.phat('phep'); TIENG.phat('nobong', { to: .8 }); SAN.rung = 14; SAN.ban(W / 2, 560, 80, { goc: -Math.PI / 2, xoe: 1.2, v: 1150, m: ['#ffd23f', '#ff5d5d', '#fff', '#5bd8e6', '#7cc46a'], h: 'sao', r: 16, d: 1.4 }); }
      const cu = g.mo; g.mo += dt; if (cu < .75 && g.mo >= .75) { g.kq = true; opt.bao(g.chon); }
    };
    const hop = (c, h, x, y, z, xo = 0, mo = 0, tr = null) => {
      const im = HINH['gift' + h.loai]; if (!im) return; const s = g.s * z / 260, w = im.width * s, hh = im.height * s, l = LID[h.loai] * s, ly = LID[h.loai];
      c.save(); c.translate(x, y); c.rotate(xo);
      if (mo) { c.fillStyle = 'rgba(16,35,63,.55)'; c.beginPath(); c.ellipse(0, -hh + l + 4, w * .40, w * .07, 0, 0, TAU); c.fill(); if (tr) tr(-hh + l, w); }
      c.drawImage(im, 0, ly, im.width, im.height - ly, -w / 2, -hh + l, w, hh - l);
      const e = E.ra(kep(mo / .8, 0, 1)); c.save(); c.translate(e * w * 1.0, -hh + l - e * 420 + e * e * 330); c.rotate(e * 1.9); if (mo > .8) c.globalAlpha = kep(1.6 - mo, 0, 1) / .8; c.drawImage(im, 0, 0, im.width, ly, -w / 2, -l, w, l); c.restore(); c.restore();
    };
    g.ve = c => {
      const W = SAN.W; veNen(c, 'xmas', { cat: .87 });
      const veTuyet = (a, b) => { c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = a; i < b; i++) { const s = g.tuyet[i], y = ((s[1] + SAN.t * s[2] * .012) % 1) * 1100 - 10, x = (s[0] * W + Math.sin(SAN.t + s[3]) * 30 + W) % W; c.beginPath(); c.arc(x, y, s[2], 0, TAU); c.fill(); } }; veTuyet(0, 60);
      const da = g.dangChay && !g.do;
      for (const h of g.hop) { if (da && h === g.h) continue; const s = g.sg === h && g.do; c.globalAlpha = da ? kep(1 - g.tg * 1.2, .0, 1) : 1; if (c.globalAlpha <= 0) continue; bong(c, h.x, h.y, g.s * .42, g.s * .08, .25); const nh = s ? 26 : Math.abs(Math.sin(h.ph)) * 6; hop(c, h, h.x, h.y - nh, s ? 1.12 : 1, Math.sin(h.ph) * .02); c.globalAlpha = da ? kep(1 - g.tg * 1.2, 0, 1) : 1; const t = theTen(String(h.so), 40, s ? 'do' : 'vang'); c.drawImage(t.cv, h.x - t.w / 2, h.y - t.h * .55, t.w, t.h); }
      c.globalAlpha = 1;
      if (da) {
        const u = kep(g.tg - .2, 0, 1); c.fillStyle = `rgba(10,24,54,${.45 * u})`; c.fillRect(0, 0, W, 1080);
        if (g.mo) { c.save(); c.translate(g.px, 600); c.rotate(SAN.t * .3); const a = kep(g.mo * 2, 0, 1); for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(255,232,150,${.16 * a})`; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1300, i * TAU / 14, i * TAU / 14 + .22); c.fill(); } c.restore(); }
        bong(c, g.px, g.py, g.s * g.z * .42, g.s * g.z * .07, .35);
        const len = g.mo ? E.nay(kep(g.mo / .7, 0, 1)) : 0;
        hop(c, g.h, g.px, g.py, g.z, g.lac || 0, g.mo || 0, (yy) => { c.save(); c.beginPath(); c.rect(-400, yy - 900, 800, 902); c.clip(); veKid(c, g.chon, 0, yy + 470 - len * 330, 480); c.restore(); });
        if (g.mo > .5) { let co = 92; const w = SAN.chuW(g.chon.ngan, co); if (w > 900) co *= 900 / w; vien(c, g.chon.ngan, g.px, 980, co, '#ffd23f'); }
      }
      veTuyet(60, 90);
    };
    return g;
  }
});
