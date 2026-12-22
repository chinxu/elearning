/* lop.js — danh sách lớp: lưu trong trình duyệt, nhập từ Excel hoặc dán vào */
'use strict';
const KHOA = 'ailenbang.v1';
const LOP = {
  d: { lop: [], dang: null, opt: { che: 'bai', nhip: 1, khongLap: true, chot: false, tieng: true, nhac: true } },
  doc() {
    try { const s = JSON.parse(localStorage.getItem(KHOA)); if (s && Array.isArray(s.lop)) this.d = { ...this.d, ...s, opt: { ...this.d.opt, ...s.opt } }; } catch (e) { }
    if (!this.d.lop.length) this.them('Lớp mẫu', ['Nguyễn Gia An', 'Trần Bảo Châu', 'Lê Hoàng Dũng', 'Phạm Thị Thu Hà', 'Võ Minh Khang', 'Đặng Khánh Linh', 'Bùi Đức Mạnh', 'Hồ Ngọc Mai', 'Phan Văn Nam', 'Đỗ Yến Nhi', 'Huỳnh Tấn Phát', 'Ngô Thị Quyên', 'Dương Anh Quân', 'Lý Thanh Thảo', 'Trương Quốc Thịnh', 'Mai Anh Thư', 'Đinh Công Tuấn', 'Tạ Phương Uyên', 'Châu Hữu Vinh', 'Lâm Tường Vy'].map(ten => ({ ten })), true);
    if (!this.lop) this.d.dang = this.d.lop[0].id;
  },
  luu() { try { localStorage.setItem(KHOA, JSON.stringify(this.d)); return true; } catch (e) { return false; } },
  get lop() { return this.d.lop.find(l => l.id === this.d.dang); },
  id: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
  them(ten, hs, mau) { const l = { id: this.id(), ten, mau: !!mau, hs: [] }; this.d.lop.push(l); this.d.dang = l.id; this.themHs(l, hs); this.luu(); return l; },
  themHs(l, ds) {
    for (const h of ds) { const gt = h.gt ?? doanGt(h.ten), nam = l.hs.filter(x => x.gt === 'nam').length, nu = l.hs.filter(x => x.gt === 'nu').length; const o = { id: this.id(), ten: h.ten, gt, lan: 0, vong: false }; o.av = gt === 'nam' ? nam % SO_KID_NAM : gt === 'nu' ? SO_KID_NAM + nu % SO_KID_NAM : (l.hs.length * 7) % SO_KID; l.hs.push(o); }
  },
  homNay: () => new Date().toLocaleDateString('sv'),
  vang(h) { return h.vang === this.homNay(); },
  /* những bạn còn trong lượt bốc */
  conLai() { const l = this.lop; return l.hs.filter(h => !this.vang(h) && !(this.d.opt.khongLap && h.vong)); }
};
/* đoán nam/nữ để chọn nhân vật khi danh sách không có cột giới tính; đoán sai thì bấm vào hình để đổi */
const _T = s => new Set(s.split(' ')), T_NU = _T('linh hà thảo trang nhi vy vi my mỹ trâm uyên thư hân ngân quyên mai hoa hương lan nga yến trinh diễm như trân hằng hạnh phượng nhung tuyết thủy thuỷ thúy thuý oanh loan kiều ngọc dung hiền chi quỳnh tiên vân thơ khuê ly lý trúc đào cúc liên nguyệt hồng thu thùy thuỳ tâm ý thương phương duyên trà xuyến huyền ngà sương thoa'),
  T_NAM = _T('dũng mạnh nam phát quân thịnh tuấn vinh khang huy hoàng long hùng cường đạt đức hải hiếu khoa kiệt lộc nghĩa phong phúc quang sơn tài thắng thành thiện tiến toàn trí trọng trung tùng việt khôi duy nhân phú tân triết vũ vương đăng hưng lâm bảo thái khải định đông công danh hào hậu huân khiêm kiên lực luân nhật phước quyền quốc sang thuận tín trường tường vĩ viên đại bách dương'),
  L_NU = _T('thị ngọc thu phương diệu kim bích thùy thuỳ tường hồng quỳnh tuyết cẩm trúc lan mỹ thảo yến khánh tú hoài thanh cát'), L_NAM = _T('văn quốc hữu đình đức công tấn quang trọng bá duy trung thế gia minh hoàng nhật tuấn việt mạnh thành chí');
function doanGt(ten) { const w = ten.toLowerCase().normalize('NFC').split(/\s+/), t = w[w.length - 1], l = w.slice(1, -1); if (l.includes('thị')) return 'nu'; if (l.includes('văn')) return 'nam'; if (T_NU.has(t)) return 'nu'; if (T_NAM.has(t)) return 'nam'; const g = l[l.length - 1]; return L_NU.has(g) ? 'nu' : L_NAM.has(g) ? 'nam' : null; }

/* tên ngắn để in lên nhân vật, không trùng nhau trong nhóm */
function tenNgan(ds) {
  const t = ds.map(h => h.ten.trim().split(/\s+/)), hai = w => w.slice(-2).join(' ');
  const muc = [w => hai(w).length <= 13 ? hai(w) : w[w.length - 1], w => w.length > 2 ? w[0][0] + '. ' + hai(w) : w.join(' '), w => w.join(' ')];
  const kq = t.map(muc[0]);
  for (let b = 1; b < 3; b++) { const dem = {}; kq.forEach(k => dem[k] = (dem[k] || 0) + 1); kq.forEach((k, i) => { if (dem[k] > 1) kq[i] = muc[b](t[i]); }); }
  return kq;
}

/* tách tên từ chữ dán vào: mỗi dòng một bạn, bỏ số thứ tự */
function tachDan(s) { return s.split(/\r?\n|;/).map(d => { const o = d.split('\t').map(x => x.trim()).filter(Boolean); return (o.length > 1 ? tuDong(o) : (o[0] || '')).replace(/^\s*\d+\s*[.)\-:]?\s*/, '').replace(/\s+/g, ' ').trim(); }).filter(laTen).map(ten => ({ ten })); }
const laTen = s => /^[\p{L}][\p{L}\s.'’-]*$/u.test(s) && s.length >= 2 && s.length <= 50;
const tuDong = o => { const c = o.filter(x => laTen(x) && !/^(nam|nữ|x)$/i.test(x)); const dai = c.find(x => x.split(' ').length > 2); return dai || c.slice(0, 2).join(' '); };

/* đọc một trang tính -> [{ten, gt}] */
function docBang(rows) {
  const ch = v => String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim(), th = v => ch(v).toLowerCase(); rows = rows.map(r => Array.from(r || [], ch));
  let dau = -1, cTen = -1, cHo = -1, cGt = -1, cNu = -1;
  for (let i = 0; i < Math.min(rows.length, 30) && dau < 0; i++) {
    const r = rows[i].map(th), full = r.findIndex(x => /^(họ\s*(và|,|&|-)?\s*tên|họ tên|tên học sinh|học sinh|họ và tên học sinh|họ, tên)/.test(x) && x.length < 40);
    const ho = r.findIndex(x => /^họ($|\s*(đệm|lót|và tên đệm|và chữ lót|và đệm|và tên lót))/.test(x) && !/^họ và tên$/.test(x)), ten = r.findIndex(x => x === 'tên');
    if (ho >= 0 && ten >= 0) { dau = i; cHo = ho; cTen = ten; } else if (full >= 0) { dau = i; cTen = full; }
    if (dau >= 0) { cGt = r.findIndex(x => /^(giới tính|gt|phái|giới)$/.test(x)); cNu = r.findIndex(x => x === 'nữ'); }
  }
  const ds = [];
  if (dau >= 0) {
    // ô "Họ và tên" gộp 2 cột: cột kế bên không có tiêu đề và chứa tên
    const sau = rows.slice(dau + 1), ke = cTen + 1; if (cHo < 0 && !ch(rows[dau][ke]) && ke !== cGt && ke !== cNu) { const co = sau.filter(r => laTen(r[cTen] || '')), hai = co.filter(r => laTen(r[ke] || '') && !/^(nam|nữ|x)$/i.test(r[ke]) && r[ke].split(' ').length <= 2); if (co.length && hai.length > co.length * .8) { cHo = cTen; cTen = ke; } }
    let trong = 0;
    for (const r of sau) { const ten = ch(cHo >= 0 ? (r[cHo] || '') + ' ' + (r[cTen] || '') : r[cTen]); if (!laTen(ten) || /^(tổng|cộng|người lập|giáo viên|hiệu trưởng|danh sách)/i.test(ten)) { if (ds.length && ++trong > 3) break; continue; } trong = 0; const g = th(r[cGt]), n = th(r[cNu]); ds.push({ ten, gt: cGt >= 0 && g ? (/^(nữ|nu|f)/.test(g) ? 'nu' : /^(nam|m)/.test(g) ? 'nam' : null) : cNu >= 0 ? (n ? 'nu' : 'nam') : undefined }); }
    return ds;
  }
  // không có tiêu đề: lấy cột có nhiều ô giống họ tên nhất
  const rong = Math.max(0, ...rows.map(r => r.length)); let tot = -1, nh = 0; for (let c = 0; c < rong; c++) { const k = rows.filter(r => laTen(r[c] || '') && r[c].split(' ').length >= 2 && r[c].split(' ').length <= 7).length; if (k > nh) { nh = k; tot = c; } }
  if (tot >= 0) for (const r of rows) { const x = r[tot] || ''; if (laTen(x) && x.split(' ').length >= 2 && x.split(' ').length <= 7) ds.push({ ten: x }); } return ds;
}
let _xlsx; const napXlsx = () => _xlsx || (_xlsx = new Promise((ok, loi) => { const s = document.createElement('script'); const n = document.getElementById('xlsxNhung'); if (n) { s.textContent = n.textContent; document.head.append(s); return window.XLSX ? ok() : loi(new Error('Không nạp được bộ đọc Excel')); } s.src = 'js/xlsx.full.min.js'; s.onload = ok; s.onerror = () => { _xlsx = null; loi(new Error('Không nạp được bộ đọc Excel')); }; document.head.append(s); }));
/* đọc file Excel -> [{ten: tên lớp, hs: [...]}], mỗi trang tính có tên học sinh là một lớp */
async function docExcel(file) {
  await napXlsx(); const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' }), kq = [];
  for (const n of wb.SheetNames) { const hs = docBang(XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: false, defval: '' })); if (hs.length) kq.push({ trang: n, hs }); }
  const goc = file.name.replace(/\.[^.]+$/, ''); return kq.map(k => ({ ten: kq.length > 1 || (!/^(sheet|trang)\s*\d*$/i.test(k.trang) && k.trang.length < 16) ? k.trang : tenLop(goc), hs: k.hs }));
}
/* lop_816 -> Lớp 8/16 */
function tenLop(s) { const m = s.match(/(?:^|[^\d])([6-9])[\s_.\/-]?(\d{1,2})(?!\d)/); return m ? `Lớp ${m[1]}/${+m[2]}` : s.slice(0, 30); }
