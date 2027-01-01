// Trang xác nhận tham dự. Chỉ khách có mã thiệp mới trả lời được, và sửa lại được.
import { guiThamDu, layLoiChucCuaToi, layThamDu } from './du-lieu.js?v=11';
import { gioVN } from './poster.js?v=11';
import { hoa } from './trang.js?v=11';

const $ = (id) => document.getElementById(id);
let thiep;
let traLoi = null;
let soNguoi = 1;

const dangChon = () => document.querySelector('input[name=tra-loi]:checked')?.value;

function veForm() {
  const den = dangChon() === 'co';
  $('hoi-so-nguoi').hidden = !den || thiep.toiDa <= 1;
  $('so-nguoi').textContent = soNguoi;
  $('bot-nguoi').disabled = soNguoi <= 1;
  $('them-nguoi').disabled = soNguoi >= thiep.toiDa;
  $('nut-tham-du-gui').disabled = !dangChon();
}

/** Lời đáp theo từng câu trả lời, đúng cách xưng hô của khách. */
async function veKetQua() {
  const { goi, xung, ma, suKien } = thiep;
  const { gio, ngay } = gioVN(suKien.batDau);
  const vang = traLoi.traLoi === 'khong';
  const [tieuDe, noiDung] = {
    co: [
      'Vui quá trời luôn!',
      `Hẹn gặp ${goi} lúc ${gio}, ${ngay} tại ${suKien.diaDiem.ten} nha.${traLoi.soNguoi > 1 ? ` ${hoa(xung)} giữ chỗ cho ${traLoi.soNguoi} người rồi đó.` : ''}`,
    ],
    chuaChac: ['Không sao đâu nè!', `Khi nào chắc thì ${goi} quay lại đây báo ${xung} nha.`],
    khong: [
      `Thiếu ${goi} là ${xung} buồn xíu đó!`,
      `Không đến được thì ${goi} gửi ${xung} vài lời chúc nha. ${hoa(xung)} mong lắm, và sẽ giữ lại làm kỷ niệm của ngày này.`,
    ],
  }[traLoi.traLoi];
  const daChuc = vang && await layLoiChucCuaToi(ma).catch(() => null);
  $('dap-tieu-de').textContent = tieuDe;
  $('dap-noi-dung').textContent = daChuc
    ? `${hoa(xung)} nhận được lời chúc của ${goi} rồi, cảm ơn ${goi} nhiều nha!` : noiDung;
  $('dap-viet-chuc').hidden = !vang || Boolean(daChuc);
  $('dap-viet-chuc').textContent = `Viết lời chúc cho ${xung}`;
  $('form-tham-du').hidden = true;
  $('dap').hidden = false;
}

function moSua() {
  $('dap').hidden = true;
  $('form-tham-du').hidden = false;
  $('bao-tham-du').textContent = '';
  veForm();
  document.querySelector('input[name=tra-loi]:checked').focus();
}

async function gui(e) {
  e.preventDefault();
  const chon = dangChon();
  if (!chon) return;
  const moi = { traLoi: chon, soNguoi: chon === 'co' ? soNguoi : 0 };
  $('nut-tham-du-gui').disabled = true;
  try {
    await guiThamDu(thiep.ma, moi);
    traLoi = moi;
    await veKetQua();
    $('dap-tieu-de').focus();
  } catch {
    $('bao-tham-du').textContent = `Chưa gửi được. ${hoa(thiep.goi)} kiểm tra mạng rồi bấm gửi lại nha.`;
    $('nut-tham-du-gui').disabled = false;
  }
}

const doiSo = (them) => {
  soNguoi = Math.min(thiep.toiDa, Math.max(1, soNguoi + them));
  veForm();
};

export async function dungThamDu(t) {
  thiep = t;
  // Bạn bè tự xưng "Mình sẽ đến", còn thầy cô, người lớn thì "Cô sẽ đến"
  const toi = t.goi === 'bạn' ? 'Mình' : hoa(t.goi);
  $('chu-co').textContent = `${toi} sẽ đến`;
  $('chu-chua-chac').textContent = `${toi} chưa chắc`;
  $('chu-khong').textContent = `${toi} không đến được`;
  $('hoi-tham-du').textContent = `${hoa(t.goi)} đến chung vui với ${t.xung} được không?`;
  $('chu-so-nguoi').textContent = `${hoa(t.goi)} đi mấy người? (tối đa ${t.toiDa})`;
  $('loi-nhan-qua').textContent = `Mọi người có thể dành một xíu thời gian để xác nhận tham dự lễ tốt nghiệp của ${t.xung} nhennnn! Bởi vì ${t.xung} muốn gửi đến mọi người những món quà chỉn chu nhất nè :33`;
  $('can-ma-tham-du').hidden = true;
  $('form-tham-du').onsubmit = gui;
  $('form-tham-du').onchange = veForm;
  $('bot-nguoi').onclick = () => doiSo(-1);
  $('them-nguoi').onclick = () => doiSo(1);
  $('sua-tham-du').onclick = moSua;

  traLoi = await layThamDu(t.ma);
  if (traLoi) {
    soNguoi = Math.max(1, traLoi.soNguoi);
    document.querySelector(`input[name=tra-loi][value=${traLoi.traLoi}]`).checked = true;
    await veKetQua();
    // Khách có thể vừa viết lời chúc xong rồi quay lại
    addEventListener('hashchange', () => $('dap').hidden || veKetQua());
  } else {
    $('form-tham-du').hidden = false;
    addEventListener('hashchange', () => traLoi && !$('dap').hidden && veKetQua());
  }
  veForm();
}
