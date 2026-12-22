/* app.js — trang chính, vào trò, chọn học sinh, màn hình kết quả, quản lý lớp */
'use strict';
const $ = id => document.getElementById(id), O = () => LOP.d.opt;
const VI_TRI = { vit: [.5, .2], ufo: [.5, .13], khi: [.5, .46], cauca: [.82, .10], khunglong: [.56, .25], bom: [.5, .13], gapthu: [.44, .38], khinhkhicau: [.5, .94], vongquay: [.8, .16], hopqua: [.5, .12] };
const LY_DO = {
  vit: ['Vịt của bạn cán đích đầu tiên', 'Vịt của bạn về đích sau cùng'], khi: ['Tinh tinh của bạn hái chuối trước tiên', 'Tinh tinh của bạn leo chậm nhất'], ufo: ['Người ngoài hành tinh đã chọn bạn'], cauca: ['Cá cắn câu rồi, hết đường bơi'],
  khunglong: ['Trượt vỏ chuối ngay trước mặt khủng long'], bom: ['Bom nổ đúng lúc nằm trên tay bạn'], gapthu: ['Càng gắp đã kẹp đúng món mang tên bạn'], khinhkhicau: ['Khinh khí cầu cuối cùng còn trên trời'], vongquay: ['Kim dừng ngay tên bạn'], hopqua: ['Tên bạn nằm trong hộp']
};
let tro = null, lop0 = null, trang = 'nha', nhac = null, henKq = 0, kqHs = null, kqGhi = null;

/* ---------- trang chính ---------- */
function veNha() {
  const l = LOP.lop, con = LOP.conLai().length, vang = l.hs.filter(h => LOP.vang(h)).length;
  $('chonLop').innerHTML = LOP.d.lop.map(x => `<option value="${x.id}"${x === l ? ' selected' : ''}></option>`).join(''); [...$('chonLop').options].forEach((o, i) => o.textContent = LOP.d.lop[i].ten);
  $('con').textContent = !l.hs.length ? 'Lớp này chưa có học sinh' : O().khongLap ? `Còn ${con} trên ${l.hs.length} bạn chưa được gọi${vang ? `, ${vang} bạn vắng` : ''}` : `${con} bạn tham gia${vang ? `, ${vang} bạn vắng` : ''}`;
  doan('cheDo', O().che); doan('nhip', String(O().nhip)); $('khongLap').checked = O().khongLap; doan('dich', O().chot ? '1' : '0');
  for (const id of ['tieng1', 'tieng2']) $(id).innerHTML = O().tieng ? '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4zM17 9.5l5 5M22 9.5l-5 5"/></svg>';
}
const doan = (id, v) => [...$(id).children].forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
const batDoan = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { f(b.dataset.v); LOP.luu(); veNha(); } });
function veLuoi() {
  $('luoi').innerHTML = TRO.map(t => `<button class="tro" data-id="${t.id}"><img src="${duong(`assets/thumb/${t.id}.webp`)}" alt="" width="640" height="640"><span><b>${t.ten}</b><small>${t.mota}</small></span></button>`).join('');
}

/* ---------- vào trò ---------- */
async function vaoTro(id) {
  const t = TRO.find(x => x.id === id); let ds = LOP.conLai();
  if (!LOP.lop.hs.length) { moLop(); return bao('Lớp này chưa có học sinh. Dán danh sách hoặc nhập từ Excel nhé.'); }
  if (!ds.length) { const l = LOP.lop; if (l.hs.every(h => LOP.vang(h))) { moLop(); return bao('Cả lớp đang bị đánh dấu vắng. Bỏ dấu vắng rồi chơi lại.'); } vongMoi(l); ds = LOP.conLai(); thongBao('Cả lớp đã được gọi hết một vòng, bắt đầu vòng mới'); }
  tro = t; trang = 'choi'; $('nha').hidden = true; $('choi').hidden = false; $('kq').hidden = true; $('tenTro').textContent = t.ten; $('bang').hidden = true; SAN.tro = null; SAN.hat = []; SAN.chu = []; $('tai').hidden = false; $('tai').querySelector('u').style.width = '0';
  await Promise.all([taiHinh(t.hinh, p => $('tai').querySelector('u').style.width = p * 100 + '%'), document.fonts.load('800 40px "Baloo 2"', 'Ầơ'), document.fonts.load('800 40px "Baloo 2"', 'A')]);
  if (trang !== 'choi' || tro !== t) return; $('tai').hidden = true; dung(ds); moNhac();
}
/* dựng sân với nhóm bạn tham gia; trò có giới hạn thì bốc ngẫu nhiên nhóm dự thi */
function dung(ds) {
  const max = Math.min(tro.max, 60), vao = ds.length > max ? xao(ds).slice(0, max) : ds.slice(), ng = tenNgan(vao); SAN.hat = []; SAN.chu = []; SAN.rung = 0;
  const p = xao(vao.map((h, i) => ({ hs: h, ten: h.ten, ngan: ng[i], av: h.av })));
  SAN.tro = null; SAN.doCo(); const g = tro.tao(p, { k: O().nhip, get chot() { return tro.dua && O().chot; }, bao: xongLuot }); g.dan(); SAN.tro = g;
  $('bang').hidden = false; $('dich').hidden = !tro.dua; $('batDau').textContent = tro.tuChon ? 'Để máy chọn hộp' : 'Bắt đầu'; datNut(); $('batDau').focus({ preventScroll: true });
}
function datNut() { if (!tro) return; const [x, y] = VI_TRI[tro.id] || [.5, .15], d = SAN.cv.width / innerWidth, b = $('bang'); b.style.left = (SAN.ox + x * SAN.W * SAN.k) / d + 'px'; b.style.top = Math.max(74, (SAN.oy + y * SAN.H * SAN.k) / d) + 'px'; }
function chay(hop) {
  const g = SAN.tro; if (!g || g.dangChay || trang !== 'choi' || !$('kq').hidden) return; $('bang').hidden = true; TIENG.phat('bam');
  // chọn công bằng: mỗi bạn đang trong sân có xác suất như nhau, trò chơi chỉ diễn lại kết quả
  g.batDau(g.nguoi[boc(g.nguoi.length)], hop);
}
function xongLuot(p) { clearTimeout(henKq); const t = tro; henKq = setTimeout(() => { if (trang === 'choi' && tro === t) hienKq(p); }, 1900); }

/* ---------- kết quả ---------- */
function hienKq(p) {
  const h = p.hs; kqHs = h; kqGhi = { vong: h.vong, lan: h.lan, gan: h.gan }; h.vong = true; h.lan = (h.lan || 0) + 1; h.gan = Date.now(); LOP.luu();
  const may = O().che === 'may'; $('kqRuy').textContent = may ? 'Chúc mừng!' : 'Mời lên bảng'; $('kqTen').textContent = h.ten; $('kqTen').style.setProperty('--n', Math.max(h.ten.length, 9)); $('kqLy').textContent = LY_DO[tro.id][tro.dua && O().chot ? 1 : 0] || '';
  $('kqKid').src = duong(`assets/img/kid${h.av}.webp`); $('kqCup').hidden = !may; $('kq').hidden = false; TIENG.phat('thang', { to: .8 }); TIENG.phat('reo', { to: .7 }); giayMau(); $('kqTiep').focus({ preventScroll: true }); veNha();
}
function tiep() { $('kq').hidden = true; dungGiay(); const ds = LOP.conLai(); if (!ds.length) return vaoTro(tro.id); dung(ds); }
function vangBocLai() { Object.assign(kqHs, kqGhi, { vang: LOP.homNay() }); LOP.luu(); veNha(); tiep(); }
function veTrangChinh() { trang = 'nha'; clearTimeout(henKq); SAN.tro = null; TIENG.dungHet(); nhac = null; dungGiay(); $('kq').hidden = true; $('choi').hidden = true; $('nha').hidden = false; veNha(); const b = tro && document.querySelector(`.tro[data-id="${tro.id}"]`); if (b) b.focus({ preventScroll: true }); }

/* giấy màu bay */
let giayId = 0; function dungGiay() { cancelAnimationFrame(giayId); }
function giayMau() {
  dungGiay(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const cv = $('giay'), c = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight; const W = cv.width, H = cv.height, m = ['#ffd23f', '#ff5d5d', '#4fb7ae', '#6b7fd7', '#fff', '#7cc46a'], g = Math.max(W, H) / 1000;
  const p = Array.from({ length: 170 }, (_, i) => { const t = i % 2; return { x: t ? W * .04 : W * .96, y: H * .9, vx: (t ? 1 : -1) * rg(150, 900) * g, vy: -rg(600, 1500) * Math.min(g, H / 700), r: rg(5, 12) * Math.max(g, .7), a: rg(0, 6), v: rg(-8, 8), m: m[i % 6], w: rg(0, 6) }; }); let cu = performance.now(), s = 0;
  const f = n => { const dt = Math.min(.04, (n - cu) / 1000); cu = n; s += dt; c.clearRect(0, 0, W, H); for (const q of p) { q.vx *= 1 - dt * .9; q.vy = Math.min(q.vy + 900 * dt, 190); q.x += (q.vx + Math.sin(s * 2 + q.w) * 40) * dt; q.y += q.vy * dt; q.a += q.v * dt; c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.scale(1, Math.cos(s * 5 + q.w)); c.fillStyle = q.m; c.fillRect(-q.r, -q.r * .6, q.r * 2, q.r * 1.2); c.restore(); } if (s < 9) giayId = requestAnimationFrame(f); }; giayId = requestAnimationFrame(f);
}

/* ---------- âm thanh, toàn màn hình ---------- */
function moNhac() { if (!nhac && O().tieng) nhac = TIENG.phat('nhac', { to: .22, lap: true }); }
function doiTieng() { O().tieng = !O().tieng; TIENG.bat = O().tieng; if (!O().tieng) { TIENG.dungHet(); nhac = null; } else if (trang === 'choi') moNhac(); LOP.luu(); veNha(); }
function toanMh() { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => { }); }
let henTb; function thongBao(s) { let d = $('tb'); if (!d) { d = document.createElement('div'); d.id = 'tb'; d.setAttribute('role', 'status'); document.body.append(d); } d.textContent = s; d.classList.add('hien'); clearTimeout(henTb); henTb = setTimeout(() => d.classList.remove('hien'), 4200); }

/* ---------- quản lý lớp ---------- */
const bao = s => $('bao').textContent = s || '';
function moLop() { veLop(); bao(''); if (!$('hopLop').open) $('hopLop').showModal(); }
function vongMoi(l) { l.hs.forEach(h => h.vong = false); LOP.luu(); }
function veLop() {
  const l = LOP.lop, el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
  $('dsLop').replaceChildren(...LOP.d.lop.map(x => { const b = el('button', 'muc'); b.append(el('b', '', x.ten), el('span', '', x.hs.length + ' bạn')); b.setAttribute('aria-pressed', x === l); b.onclick = () => { LOP.d.dang = x.id; LOP.luu(); xoaCho = false; veLop(); veNha(); bao(''); }; return b; }), (() => { const b = el('button', 'muc moi', 'Thêm lớp mới'); b.onclick = () => { LOP.them('Lớp mới', []); xoaCho = false; veLop(); veNha(); bao(''); $('tenLop').select(); }; return b; })());
  $('tenLop').value = l.ten; $('xoaLop').textContent = 'Xoá lớp'; $('vongMoi').disabled = !l.hs.some(h => h.vong);
  $('dsHs').replaceChildren(...l.hs.map((h, i) => {
    const r = el('div', 'hs' + (LOP.vang(h) ? ' la-vang' : '')), a = el('button', 'av'), im = el('img'); im.src = duong(`assets/img/kid${h.av}.webp`); im.alt = ''; a.append(im); a.title = 'Bấm để đổi nhân vật'; a.setAttribute('aria-label', 'Đổi nhân vật của ' + h.ten); a.onclick = () => { h.av = (h.av + 1) % SO_KID; h.gt = h.av < SO_KID_NAM ? 'nam' : 'nu'; im.src = duong(`assets/img/kid${h.av}.webp`); LOP.luu(); };
    const t = el('div', 'tt'); t.append(el('b', '', `${i + 1}. ${h.ten}`), el('small', '', h.lan ? `Đã gọi ${h.lan} lần, gần nhất ${new Date(h.gan).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' })}` : 'Chưa gọi'));
    const v = el('button', 'nut nho', LOP.vang(h) ? 'Đang vắng' : 'Vắng'); v.setAttribute('aria-pressed', LOP.vang(h)); v.onclick = () => { h.vang = LOP.vang(h) ? null : LOP.homNay(); LOP.luu(); veLop(); veNha(); };
    const x = el('button', 'nut nho tron'); x.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'; x.setAttribute('aria-label', 'Xoá ' + h.ten); x.onclick = () => { l.hs = l.hs.filter(k => k !== h); LOP.luu(); veLop(); veNha(); bao(`Đã xoá ${h.ten}`); };
    r.append(a, t, v, x); return r;
  }));
}
let xoaCho = false;
$('tenLop').oninput = e => { LOP.lop.ten = e.target.value.trim() || 'Lớp chưa đặt tên'; LOP.lop.mau = false; LOP.luu(); veNha(); };
$('tenLop').onchange = () => veLop();
$('vongMoi').onclick = () => { vongMoi(LOP.lop); veLop(); veNha(); bao('Đã bắt đầu vòng mới, cả lớp lại có tên trong lượt bốc'); };
$('xoaLop').onclick = () => { if (!xoaCho) { xoaCho = true; $('xoaLop').textContent = 'Bấm lần nữa để xoá'; return; } xoaCho = false; const t = LOP.lop.ten; LOP.d.lop = LOP.d.lop.filter(l => l !== LOP.lop); LOP.d.dang = LOP.d.lop[0]?.id; LOP.luu(); LOP.doc(); veLop(); veNha(); bao(`Đã xoá ${t}`); };
$('themDan').onclick = () => { const ds = tachDan($('dan').value); if (!ds.length) return bao('Chưa thấy tên nào. Dán mỗi dòng một bạn rồi bấm lại.'); const l = LOP.lop; if (l.mau) { l.hs = []; l.mau = false; if (l.ten === 'Lớp mẫu') l.ten = 'Lớp của tôi'; } LOP.themHs(l, ds); LOP.luu(); $('dan').value = ''; veLop(); veNha(); bao(`Đã thêm ${ds.length} bạn vào ${l.ten}`); };
$('moExcel').onclick = () => $('tepExcel').click();
$('tepExcel').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; bao('Đang đọc file Excel');
  try { const kq = await docExcel(f); if (!kq.length) return bao('Không tìm thấy cột họ tên trong file này. Kiểm tra lại cột “Họ và tên”.'); const mau = LOP.d.lop.find(l => l.mau); if (mau) LOP.d.lop = LOP.d.lop.filter(l => l !== mau); let dau; kq.forEach(k => { const l = LOP.them(k.ten, k.hs); dau = dau || l; }); LOP.d.dang = dau.id; LOP.luu(); veLop(); veNha(); bao(kq.length > 1 ? `Đã thêm ${kq.length} lớp: ${kq.map(k => `${k.ten} (${k.hs.length} bạn)`).join(', ')}` : `Đã thêm ${kq[0].ten} với ${kq[0].hs.length} bạn`); }
  catch (er) { console.error(er); bao('Không đọc được file này. Lưu lại dạng .xlsx rồi thử lại.'); }
};
$('dongLop').onclick = () => $('hopLop').close(); $('hopLop').addEventListener('close', () => { xoaCho = false; veNha(); });

/* ---------- gắn sự kiện ---------- */
$('chonLop').onchange = e => { LOP.d.dang = e.target.value; LOP.luu(); veNha(); };
$('moLop').onclick = moLop; $('tieng1').onclick = $('tieng2').onclick = doiTieng; $('toan1').onclick = $('toan2').onclick = toanMh;
batDoan('cheDo', v => O().che = v); batDoan('nhip', v => O().nhip = +v); batDoan('dich', v => O().chot = v === '1'); $('khongLap').onchange = e => { O().khongLap = e.target.checked; LOP.luu(); veNha(); };
$('luoi').onclick = e => { const b = e.target.closest('.tro'); if (b) { TIENG.phat('bam'); vaoTro(b.dataset.id); } };
$('batDau').onclick = () => chay(); $('ve').onclick = $('kqVe').onclick = veTrangChinh; $('kqTiep').onclick = tiep; $('kqVang').onclick = vangBocLai;
$('san').addEventListener('pointerdown', e => { const g = SAN.tro; if (g && g.bam) { const h = g.bam(...SAN.diem(e)); if (h) chay(h); } });
$('san').addEventListener('pointermove', e => { const g = SAN.tro; $('san').style.cursor = g && g.bam && g.bam(...SAN.diem(e)) ? 'pointer' : ''; });
addEventListener('keydown', e => {
  if ($('hopLop').open || trang !== 'choi') return; const nutKhac = document.activeElement && document.activeElement.tagName === 'BUTTON' && !['batDau', 'kqTiep'].includes(document.activeElement.id);
  if (e.key === 'Escape' && !document.fullscreenElement) { e.preventDefault(); veTrangChinh(); }
  else if ((e.key === ' ' || e.key === 'Enter' || e.key === 'PageDown') && !e.repeat && (!nutKhac || e.key === 'PageDown')) { e.preventDefault(); if (!$('kq').hidden) tiep(); else chay(); }
});
addEventListener('resize', datNut);

/* ---------- khởi động ---------- */
LOP.doc(); TIENG.bat = O().tieng; SAN.mo($('san')); veLuoi(); veNha();
let cu = performance.now();
function vong(n) { const dt = Math.min(.05, (n - cu) / 1000); cu = n; if (!window.__dungKhung && trang === 'choi' && SAN.tro) { SAN.buoc(dt); SAN.ve(); } requestAnimationFrame(vong); }
requestAnimationFrame(vong);
