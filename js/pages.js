// Chuyển giữa các trang Thiệp mời, Hành trình, Tham dự, Lời chúc bằng phần # trên địa chỉ.
// Mã thiệp nằm ở ?m= nên được giữ nguyên khi chuyển trang.

const $ = (id) => document.getElementById(id);
const TRANG = ['thiep', 'hanh-trinh', 'tham-du', 'loi-chuc'];

function hien() {
  const muon = location.hash.slice(1);
  const trang = TRANG.includes(muon) ? muon : 'thiep';
  document.body.dataset.trang = trang;
  $('san-khau').hidden = trang !== 'thiep';
  $('hanh-trinh-trang').hidden = trang !== 'hanh-trinh';
  $('tham-du-trang').hidden = trang !== 'tham-du';
  $('loi-chuc-trang').hidden = trang !== 'loi-chuc';
  document.querySelectorAll('.dieu-huong a').forEach((a) => {
    if (a.hash === `#${trang}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  capNhatThanh();
  scrollTo(0, 0);
}

/** Thanh chuyển trang chỉ ẩn lúc poster đang trượt ra, cho khỏi che. */
export function capNhatThanh() {
  $('dieu-huong').hidden = document.body.dataset.trang === 'thiep' && $('san-khau').dataset.buoc === '1';
}

export const moCacTrang = hien;

addEventListener('hashchange', hien);
addEventListener('scroll', () => document.body.toggleAttribute('data-da-cuon', scrollY > 30), { passive: true });

const theoDoi = 'IntersectionObserver' in window && new IntersectionObserver((ds) => {
  ds.forEach((d) => {
    if (!d.isIntersecting) return;
    d.target.classList.remove('chua-toi');
    theoDoi.unobserve(d.target);
  });
}, { rootMargin: '0px 0px -8% 0px' });

/** Hiện dần khi cuộn tới. Trình duyệt không hỗ trợ thì hiện luôn. */
export function hienDan(el) {
  if (!theoDoi) return;
  el.classList.add('chua-toi');
  theoDoi.observe(el);
}

/** Viết hoa chữ đầu câu. */
export const hoa = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function tao(the, lop = '', chu = '') {
  const e = document.createElement(the);
  if (lop) e.className = lop;
  if (chu) e.textContent = chu;
  return e;
}
