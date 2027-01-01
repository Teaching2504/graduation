// Mở và đóng phong bì: bước 0 (đóng) -> 1 (nắp mở, poster trượt ra) -> 2 (poster vừa màn hình).
// Thời lượng và độ trễ từng lớp nằm trong css/envelope.css.

import { banPhao } from './background.js?v=12';

const $ = (id) => document.getElementById(id);
const CHO_MO = 2300;   // từ lúc chạm tới lúc poster bắt đầu phóng to
const CHO_DONG = 1150; // từ lúc bấm đóng tới lúc poster chui vào phong bì
const giamChuyenDong = matchMedia('(prefers-reduced-motion: reduce)');

const sanKhau = $('san-khau');
let buoc = 0;
let hen;
let dangNhapMa = false;
let formCao = 200;
let khiDoiBuoc = () => {};

/** Mọi vị trí suy từ khung thiết kế 390 x 844; đúng cỡ đó thì trùng từng pixel. */
function tinhViTri(W, H) {
  const posterCao = Math.min(W * 16 / 9, H - 134); // chừa chỗ cho thanh chuyển trang và nút Đóng thư
  const posterRong = posterCao * 9 / 16;
  let k = Math.min(W / 390, posterCao / 600);
  const r = H / 844;
  const du = H - posterCao - 110; // khoảng trống còn lại ngoài thanh chuyển trang (60) và nút (50)
  const posterY = 60 + Math.round(du * 0.25);
  let tam = (dangNhapMa ? 325 : 390) * r; // nhích phong bì lên để có chỗ cho ô nhập mã
  if (dangNhapMa) {
    // Ô nhập mã và ba nút phải nằm trọn phía trên dải phim: thiếu chỗ thì nhích lên rồi thu nhỏ phong bì
    formCao = $('nhap-ma').offsetHeight || formCao;
    const phim = document.querySelector('.phim');
    const ghep = $('ghep-nho'); // điện thoại: chừa cả chỗ chân dung ló lên
    const day = Math.min(phim?.offsetHeight ? phim.offsetTop - 16 : H - 8, ghep.offsetHeight ? ghep.offsetTop - 10 : H);
    const goiYMax = day - formCao;
    if (tam + 206 * k > goiYMax) {
      const tren = W < 1000 ? Math.max(66, tam - 184 * k) : 72;
      k = Math.min(k, (goiYMax - tren) / 390);
      tam = goiYMax - 206 * k;
    }
  }

  const biX = (W - 350 * k) / 2;
  const biY = [tam - 184 * k, 480 * r, H + 216 * k][buoc];
  const poster = [
    { x: 19, y: 26, s: 312 / 1080, cao: 330 * 1080 / 312 },
    { x: 19, y: (96 * r - biY) / k, s: 312 / 1080, cao: 1920 },
    { x: ((W - posterRong) / 2 - biX) / k, y: (posterY - biY) / k, s: posterRong / 1080 / k, cao: 1920 },
  ][buoc];

  return {
    '--k': k, '--bi-x': `${biX}px`, '--bi-y': `${biY}px`,
    '--px': `${poster.x}px`, '--py': `${poster.y}px`, '--ps': poster.s, '--ph': `${poster.cao}px`,
    '--goi-y': `${tam + (dangNhapMa ? 206 : 222) * k}px`,
    '--nut-y': `${Math.round(posterY + posterCao + du * 0.35)}px`,
  };
}

function xepCho() {
  if (!sanKhau.clientWidth) return; // đang ở trang khác
  const viTri = tinhViTri(sanKhau.clientWidth, sanKhau.clientHeight);
  for (const [ten, giaTri] of Object.entries(viTri)) sanKhau.style.setProperty(ten, giaTri);
}

function xepLaiNgay() {
  sanKhau.classList.add('dang-do');
  xepCho();
  sanKhau.getBoundingClientRect(); // ép trình duyệt nhận vị trí mới trước khi bật lại chuyển động
  sanKhau.classList.remove('dang-do');
}

function chuyen(buocMoi, chieu) {
  buoc = buocMoi;
  sanKhau.dataset.buoc = buoc;
  sanKhau.dataset.chieu = chieu;
  document.body.dataset.thu = buoc;
  xepCho();

  $('nut-mo').hidden = buoc !== 0;
  $('nut-dong').hidden = buoc !== 2;
  $('to-poster').inert = buoc !== 2;
  khiDoiBuoc();
}

export function mo() {
  clearTimeout(hen);
  const xong = () => {
    chuyen(2, 'mo');
    $('nut-dong').focus({ preventScroll: true });
  };
  if (giamChuyenDong.matches) return xong();
  chuyen(1, 'mo');
  setTimeout(banPhao, 900); // đúng lúc poster bắt đầu trượt ra
  hen = setTimeout(xong, CHO_MO);
}

function dong() {
  clearTimeout(hen);
  scrollTo(0, 0);
  const xong = () => {
    chuyen(0, 'dong');
    $('nut-mo').focus({ preventScroll: true });
  };
  if (giamChuyenDong.matches) return xong();
  chuyen(1, 'dong');
  hen = setTimeout(xong, CHO_DONG);
}

/** Bày phong bì đang đóng lên màn hình. */
export function bayPhongBi() {
  xepLaiNgay();
  sanKhau.dataset.sanSang = '';
  const canh = new ResizeObserver(xepLaiNgay);
  canh.observe(sanKhau);
  const phim = document.querySelector('.phim'); // dải phim chỉ hiện khi có ảnh, lúc đó phải tính lại chỗ
  if (phim) canh.observe(phim);
  document.fonts?.ready.then(xepLaiNgay); // chữ tải xong có thể làm ô nhập mã cao thêm
}

/** Khách chưa có mã: hiện ô nhập mã dưới phong bì chung. */
export function datCheDoNhapMa(bat) {
  dangNhapMa = bat;
  $('nhap-ma').hidden = !bat;
  document.body.toggleAttribute('data-chua-co-ma', bat);
  if ('sanSang' in sanKhau.dataset) xepCho();
}

/** Cho phép khách mở thư. Chỉ gọi khi đã có dữ liệu thiệp. */
export function choMo(doiBuoc) {
  khiDoiBuoc = doiBuoc;
  $('nut-mo').onclick = mo;
  $('nut-dong').onclick = dong;
  $('nut-mo').hidden = false;
}
