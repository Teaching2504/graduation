import { layThiep, layThiepChung } from './data.js?v=12';
import { dungHanhTrinh } from './journey.js?v=12';
import { dungLoiChuc, dungTuongChung } from './wishes.js?v=12';
import { banPhao, dungNen } from './background.js?v=12';
import { batChamChu } from './text-touch.js?v=12';
import { bayPhongBi, choMo, datCheDoNhapMa, mo } from './envelope.js?v=12';
import { dienPoster, taiAnh, vuaMotDong } from './poster.js?v=12';
import { batNutTai } from './download-letter.js?v=12';
import { dungThamDu } from './rsvp.js?v=12';
import { capNhatThanh, moCacTrang } from './pages.js?v=12';

const $ = (id) => document.getElementById(id);

function dienTenPhongBi(ten) {
  $('phong-bi-ten').textContent = ten;
  $('nguoi-nhan').hidden = false;
  $('nguoi-nhan').classList.remove('hai-dong');
  const rong = $('phong-bi-ten').clientWidth;
  if (vuaMotDong($('phong-bi-ten'), rong, 38) >= 22) return;

  // Một dòng thì chữ viết tay nhỏ quá khó đọc: chia hai dòng
  $('nguoi-nhan').classList.add('hai-dong');
  const el = $('phong-bi-ten');
  let co = 23;
  do el.style.fontSize = `${co}px`;
  while ((el.scrollHeight > 46 || el.scrollWidth > rong) && --co > 10);
}

async function dienThiep(thiep) {
  // Phải có font rồi mới đo được độ dài tên. Font lỗi thì vẫn mở thiệp bình thường.
  await Promise.allSettled([
    document.fonts.load("38px 'Great Vibes'", thiep.ten),
    document.fonts.load('92px Anton', thiep.ten),
    document.fonts.load("600 16px 'Be Vietnam Pro'", 'Thương gửi'),
  ]);
  dienTenPhongBi(thiep.ten);
  dienPoster(thiep);
  choMo(capNhatThanh);
}

async function nhanThiep(thiep) {
  datCheDoNhapMa(false);
  $('goi-y').textContent = 'Chạm vào nơ để mở';
  await dienThiep(thiep);
  document.body.toggleAttribute('data-co-ma', true);
  $('nut-tham-du').hidden = false;
  await Promise.all([dungLoiChuc(thiep), dungThamDu(thiep)]);
}

// Khách có thể dán cả đường link thay vì chỉ mã
const tachMa = (chu) => chu.match(/[?&]m=([A-Za-z0-9]+)/)?.[1] ?? chu.replace(/\s/g, '');

async function guiMa(e) {
  e.preventDefault();
  const ma = tachMa($('o-ma').value);
  $('nut-ma').disabled = true;
  const thiep = await layThiep(ma);
  $('nut-ma').disabled = false;
  if (!thiep) {
    $('bao-ma').textContent = 'Chưa mở được thiệp. Bạn chép lại mã trong tin nhắn của Tuyết Trinh giúp mình nha.';
    $('o-ma').focus();
    return;
  }
  history.replaceState(null, '', `?m=${ma}${location.hash}`);
  await nhanThiep(thiep);
  banPhao();
  $('nut-mo').focus({ preventScroll: true });
}

async function batDau() {
  dungNen();
  batChamChu();
  taiAnh();
  moCacTrang();
  batNutTai();
  dungHanhTrinh().then((co) => {
    $('link-hanh-trinh').hidden = !co;
    $('the-hanh-trinh').hidden = !co;
  });
  const ma = new URLSearchParams(location.search).get('m');
  const thiep = ma && await layThiep(ma);
  $('nhap-ma').onsubmit = guiMa;
  $('mo-chung').onclick = mo;
  if (!thiep) datCheDoNhapMa(true);
  bayPhongBi();
  if (thiep) {
    await nhanThiep(thiep);
  } else {
    dungTuongChung();
    const chung = await layThiepChung();
    if (chung) await dienThiep(chung);
    else $('mo-chung').hidden = true;
  }
  setTimeout(banPhao, 500);
}

batDau();
