import { guiLoiChuc, layLoiChucCuaToi, layTuongLoiChuc } from './du-lieu.js?v=10';
import { thuNhoAnh } from './thu-nho-anh.js?v=10';
import { hienDan, hoa, tao } from './trang.js?v=10';

const $ = (id) => document.getElementById(id);
const NGHIENG = ['-1.2deg', '.9deg', '-.5deg', '1.4deg'];
// Người chưa có mã vẫn gửi được lời chúc, chỉ cần để lại tên
const KHACH_CHUNG = { ma: 'chung', goi: 'bạn', xung: 'Tuyết Trinh' };
// Lời chúc không kèm hình thì mặt sau là một tấm trong album của Trinh, tất cả đều 800 × 533
const HINH_SAN = ['72', '44', '12', '33', '48', '26', '62', '17'].map((n) => `photos/album/${n}.webp`);
// Màu giấy khách chọn được, mã màu nằm trong css/trang.css
const MAU_GIAY = { hong: 'Hồng', duong: 'Xanh dương', vang: 'Vàng', la: 'Xanh lá', tim: 'Tím', cam: 'Cam đào' };
const TEN_MAU = Object.keys(MAU_GIAY);
const HINH_KHACH = /^data:image\/(webp|jpeg|png);base64,/;
let thiep;
let hinh = null; // hình đang chọn trong ô viết: { src, rong, cao }
let cuaToi = null;
let tuong = [];

function taoLa(loi, i, laCuaToi) {
  const li = tao('li', 'la-chuc');
  li.style.setProperty('--r', NGHIENG[i % NGHIENG.length]);
  li.dataset.giay = TEN_MAU.includes(loi.giay) ? loi.giay : TEN_MAU[i % TEN_MAU.length];
  const truoc = tao('div', 'la-mat la-truoc');
  const nhan = laCuaToi ? (loi.rieng ? 'Chỉ Tuyết Trinh đọc được' : `Lời chúc của ${thiep.goi}`) : loi.mau && 'Mẫu xem thử';
  if (nhan) truoc.append(tao('span', 'nhan', nhan));
  truoc.append(tao('p', '', loi.noiDung));
  if (loi.kyTen) truoc.append(tao('p', 'ten-ky', loi.kyTen));
  const chan = tao('div', 'chan-la');
  const xem = tao('button', 'xem-hinh', 'Xem hình');
  xem.type = 'button';
  chan.append(xem);
  if (laCuaToi) {
    const sua = tao('button', 'nut phu sua', 'Sửa lại');
    sua.type = 'button';
    sua.onclick = moSua;
    chan.append(sua);
  }
  truoc.append(chan);

  const sau = tao('button', 'la-mat la-sau');
  sau.type = 'button';
  sau.inert = true;
  sau.setAttribute('aria-label', 'Lật lại xem lời chúc');
  const coHinh = HINH_KHACH.test(loi.hinh?.src ?? '');
  const anh = new Image(coHinh ? loi.hinh.rong : 800, coHinh ? loi.hinh.cao : 533);
  anh.alt = coHinh ? 'Hình gửi kèm lời chúc' : 'Ảnh của Tuyết Trinh';
  anh.src = coHinh ? loi.hinh.src : HINH_SAN[i % HINH_SAN.length];
  sau.append(anh);

  const lat = (raSau) => {
    li.classList.toggle('lat', raSau);
    truoc.inert = raSau;
    sau.inert = !raSau;
    (raSau ? sau : xem).focus({ preventScroll: true });
  };
  // Bấm chỗ nào trên thư cũng lật, trừ nút sửa và lúc đang bôi đen chữ
  truoc.onclick = (e) => {
    if (!e.target.closest('.sua') && !String(getSelection())) lat(true);
  };
  sau.onclick = () => lat(false);

  const xoay = tao('div', 'la-xoay');
  xoay.append(truoc, sau);
  li.append(xoay);
  return li;
}

function veTuong() {
  const ds = tuong.map((l, i) => taoLa(l, i + 1, false));
  if (cuaToi) ds.unshift(taoLa(cuaToi, 0, true));
  $('tuong').replaceChildren(...ds);
  $('tuong-trong').hidden = ds.length > 0;
  return ds;
}

function dem() {
  $('dem').textContent = `${$('noi-dung').value.length}/500`;
  $('nut-gui').disabled = !$('noi-dung').value.trim() || ($('ky-ten').required && !$('ky-ten').value.trim());
}

function veMau() {
  $('cac-mau').replaceChildren(...TEN_MAU.map((ma) => {
    const o = tao('label', 'o-mau');
    o.dataset.giay = ma;
    o.title = MAU_GIAY[ma];
    const nut = tao('input');
    nut.type = 'radio';
    nut.name = 'giay';
    nut.value = ma;
    nut.setAttribute('aria-label', MAU_GIAY[ma]);
    nut.onchange = () => datMau(ma);
    o.append(nut);
    return o;
  }));
}

/** Tô luôn ô viết theo màu đã chọn để khách thấy trước lá thư. */
function datMau(ma) {
  const giay = TEN_MAU.includes(ma) ? ma : 'hong';
  document.querySelector(`input[name=giay][value=${giay}]`).checked = true;
  $('noi-dung').dataset.giay = giay;
}

const cauMoiHinh = () => (thiep === KHACH_CHUNG
  ? 'Chèn hình ảnh chúng mình chụp cùng mà bạn thích nhất (nếu có)'
  : `Chèn hình ${thiep.goi} chụp cùng ${thiep.xung} mà ${thiep.goi} thích nhất (nếu có)`);

function datHinh(h) {
  hinh = h;
  $('hinh-thu').hidden = !h;
  $('bo-hinh').hidden = !h;
  if (h) $('hinh-thu').src = h.src;
  else $('hinh-thu').removeAttribute('src');
  $('chu-hinh').textContent = h ? 'Đổi hình khác' : 'Bấm để chọn hình';
  $('bao-hinh').textContent = '';
}

async function chonHinh() {
  const tep = $('chon-hinh').files[0];
  $('chon-hinh').value = ''; // để chọn lại đúng tấm cũ vẫn được
  if (!tep) return;
  $('nut-gui').disabled = true;
  $('bao-hinh').textContent = 'Đang chuẩn bị hình...';
  try {
    datHinh(await thuNhoAnh(tep));
  } catch {
    $('bao-hinh').textContent = 'Không mở được hình này. Thử tấm khác dạng JPG hoặc PNG nha.';
  }
  dem();
}

function moSua() {
  $('viet-chuc').hidden = false;
  $('noi-dung').value = cuaToi.noiDung;
  $('ky-ten').value = cuaToi.kyTen;
  document.querySelector(`input[name=ai-doc][value=${cuaToi.rieng ? 'rieng' : 'chung'}]`).checked = true;
  $('bao-chuc').textContent = '';
  datHinh(cuaToi.hinh ?? null);
  datMau(cuaToi.giay);
  dem();
  $('noi-dung').focus();
}

async function gui(e) {
  e.preventDefault();
  const loi = {
    noiDung: $('noi-dung').value.trim(),
    kyTen: $('ky-ten').value.trim(),
    rieng: $('rieng').checked,
    hinh,
    giay: document.querySelector('input[name=giay]:checked').value,
  };
  if (!loi.noiDung || ($('ky-ten').required && !loi.kyTen)) return;
  $('nut-gui').disabled = true;
  try {
    await guiLoiChuc(thiep.ma, loi);
    cuaToi = loi;
    $('viet-chuc').hidden = true;
    veTuong();
    const nut = $('tuong').querySelector('.sua');
    nut.focus({ preventScroll: true });
    nut.closest('li').scrollIntoView({ block: 'center' });
  } catch {
    // Chữ khách đã nhập vẫn còn nguyên trong ô
    $('bao-chuc').textContent = `Chưa gửi được. ${hoa(thiep.goi)} kiểm tra mạng rồi bấm gửi lại nha.`;
    $('nut-gui').disabled = false;
  }
}

export const dungTuongChung = () => dungLoiChuc(KHACH_CHUNG);

export async function dungLoiChuc(t) {
  thiep = t;
  const khongMa = t === KHACH_CHUNG;
  $('ky-ten').required = khongMa;
  $('nhan-ten').textContent = khongMa ? 'Tên của bạn' : 'Ký tên (không bắt buộc)';
  $('nhan-chuc').textContent = `${hoa(t.goi)} viết vài dòng cho ${t.xung} nha`;
  $('noi-dung').oninput = dem;
  $('ky-ten').oninput = dem;
  $('nhan-hinh').textContent = cauMoiHinh();
  datHinh(null);
  veMau();
  datMau('hong');
  $('chon-hinh').onchange = chonHinh;
  $('bo-hinh').onclick = () => datHinh(null);
  $('viet-chuc').onsubmit = gui;
  dem();
  [cuaToi, tuong] = await Promise.all([layLoiChucCuaToi(t.ma), layTuongLoiChuc()]);
  $('viet-chuc').hidden = Boolean(cuaToi);
  veTuong().forEach(hienDan);
}
