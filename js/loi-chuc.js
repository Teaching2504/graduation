import { guiLoiChuc, layLoiChucCuaToi, layTuongLoiChuc } from './du-lieu.js';
import { hienDan, hoa, tao } from './trang.js';

const $ = (id) => document.getElementById(id);
const NGHIENG = ['-1.2deg', '.9deg', '-.5deg', '1.4deg'];
let thiep;
let cuaToi = null;
let tuong = [];

function taoLa(loi, i, laCuaToi) {
  const li = tao('li', 'la-chuc');
  li.style.setProperty('--r', NGHIENG[i % NGHIENG.length]);
  const nhan = laCuaToi ? (loi.rieng ? 'Chỉ Trinh đọc được' : `Lời chúc của ${thiep.goi}`) : loi.mau && 'Mẫu xem thử';
  if (nhan) li.append(tao('span', 'nhan', nhan));
  li.append(tao('p', '', loi.noiDung));
  if (loi.kyTen) li.append(tao('p', 'ten-ky', loi.kyTen));
  if (laCuaToi) {
    const sua = tao('button', 'nut phu', 'Sửa lại');
    sua.type = 'button';
    sua.onclick = moSua;
    li.append(sua);
  }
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
  $('nut-gui').disabled = !$('noi-dung').value.trim();
}

function moSua() {
  $('viet-chuc').hidden = false;
  $('noi-dung').value = cuaToi.noiDung;
  $('ky-ten').value = cuaToi.kyTen;
  $('rieng').checked = cuaToi.rieng;
  $('bao-chuc').textContent = '';
  dem();
  $('noi-dung').focus();
}

async function gui(e) {
  e.preventDefault();
  const loi = {
    noiDung: $('noi-dung').value.trim(),
    kyTen: $('ky-ten').value.trim(),
    rieng: $('rieng').checked,
  };
  if (!loi.noiDung) return;
  $('nut-gui').disabled = true;
  try {
    await guiLoiChuc(thiep.ma, loi);
    cuaToi = loi;
    $('viet-chuc').hidden = true;
    veTuong();
    const nut = $('tuong').querySelector('button');
    nut.focus({ preventScroll: true });
    nut.closest('li').scrollIntoView({ block: 'center' });
  } catch {
    // Chữ khách đã nhập vẫn còn nguyên trong ô
    $('bao-chuc').textContent = `Chưa gửi được. ${hoa(thiep.goi)} kiểm tra mạng rồi bấm gửi lại nha.`;
    $('nut-gui').disabled = false;
  }
}

/** Người chưa có mã chỉ xem tường lời chúc, không gửi được. */
export async function dungTuongChung() {
  tuong = await layTuongLoiChuc();
  veTuong().forEach(hienDan);
}

export async function dungLoiChuc(t) {
  thiep = t;
  $('can-ma').hidden = true;
  $('nhan-chuc').textContent = `${hoa(t.goi)} viết vài dòng cho ${t.xung} nha`;
  $('noi-dung').oninput = dem;
  $('viet-chuc').onsubmit = gui;
  dem();
  [cuaToi, tuong] = await Promise.all([layLoiChucCuaToi(t.ma), layTuongLoiChuc()]);
  $('viet-chuc').hidden = Boolean(cuaToi);
  veTuong().forEach(hienDan);
}
