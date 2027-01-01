// Hiệu ứng khi rê chuột hoặc chạm vào khối chữ "Lễ tốt nghiệp - Tuyết Trinh" trên nền.
// Khối chữ nằm dưới các lớp khác nên không tự nhận được chạm, phải dò theo vị trí.

import { banSao } from './background.js?v=12';

const giamChuyenDong = matchMedia('(prefers-reduced-motion: reduce)');
const NGHI = 900; // mỗi dòng nghỉ chừng này ms rồi mới chạy lại
const lanCuoi = new WeakMap();
let dangO = null; // dòng chuột đang nằm trên

const nhun = (el, cao, tre = 0) => el.animate([
  { translate: '0 0', scale: '1 1' },
  { translate: '0 0', scale: '1.06 .9', offset: 0.18 },
  { translate: `0 ${-cao}em`, scale: '.97 1.06', offset: 0.45 },
  { translate: '0 0', scale: '1.04 .94', offset: 0.72 },
  { translate: '0 0', scale: '1 1' },
], { duration: 620, delay: tre, easing: 'ease-out' });

function chay(dong) {
  if (dong.matches('.le')) {
    [...dong.children].forEach((tu, i) => nhun(tu, 0.22, i * 110));
  } else if (dong.matches('.ho-ten')) {
    dong.animate([{ scale: 1 }, { scale: 1.08, offset: 0.35 }, { scale: 0.985, offset: 0.7 }, { scale: 1 }], { duration: 800, easing: 'ease-out' });
    // Vệt sáng lướt dọc theo tên
    dong.animate([{ backgroundPosition: '130% 0', opacity: 1 }, { backgroundPosition: '-30% 0', opacity: 1 }], { duration: 850, easing: 'ease-in-out', pseudoElement: '::after' });
  } else {
    nhun(dong, 0.3);
  }
}

function timDong(x, y) {
  const khoi = document.querySelector('.ten-le');
  if (!khoi.offsetWidth || getComputedStyle(khoi.parentElement).opacity < 0.5) return null;
  return [...khoi.children].find((d) => {
    const o = d.getBoundingClientRect();
    return o.width && x > o.left - 4 && x < o.right + 4 && y > o.top && y < o.bottom;
  }) ?? null;
}

function cham(dong, x, y, so) {
  const gio = performance.now();
  if (gio - (lanCuoi.get(dong) ?? -NGHI) < NGHI) return;
  lanCuoi.set(dong, gio);
  chay(dong);
  banSao(x, y, so);
}

export function batChamChu() {
  if (giamChuyenDong.matches) return;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const dong = e.target.closest?.('a,button,input') ? null : timDong(e.clientX, e.clientY);
    if (dong && dong !== dangO) cham(dong, e.clientX, e.clientY, 10);
    dangO = dong;
  }, { passive: true });
  addEventListener('pointerdown', (e) => {
    if (e.target.closest?.('a,button,input')) return;
    const dong = timDong(e.clientX, e.clientY);
    if (dong) cham(dong, e.clientX, e.clientY, 18);
  }, { passive: true });
}
