import { XEM_THU } from './config.js?v=12';

// Nơi duy nhất lấy dữ liệu thiệp. Giai đoạn 1 đọc khách mẫu trong private/
// (không có trên GitHub Pages). Giai đoạn 3 thay bằng Firestore, giữ nguyên hàm này.

const docJson = async (duongDan) => {
  const r = await fetch(duongDan);
  return r.ok ? r.json() : null;
};

/** Trả về thiệp { ten, goi, xung, loiNhan, toiDa, suKien }, hoặc null nếu không mở được. */
export async function layThiep(ma) {
  if (!/^[A-Za-z0-9]{12}$/.test(ma ?? '')) return null;
  try {
    const [khach, suKien] = await Promise.all([
      docJson('private/khach-mau.json'),
      docJson('private/su-kien.json'),
    ]);
    const thiep = khach?.find((k) => k.ma === ma);
    return thiep && suKien ? { ...thiep, suKien } : null;
  } catch {
    return null;
  }
}

/** Thiệp mời chung cho người chưa có mã. Không chứa số điện thoại. */
export async function layThiepChung() {
  return docJson('content/general-invitation.json').catch(() => null);
}

export async function layTotNghiep() {
  return docJson('content/graduation.json').catch(() => null);
}

export async function layHanhTrinh() {
  return docJson('content/journey.json').catch(() => null);
}

// Tham dự và lời chúc: tạm lưu trong trình duyệt để xem thử. Giai đoạn 3 thay bằng Firestore,
// giữ nguyên các hàm dưới. Mỗi khách một câu trả lời và một lời chúc, sửa lại được.

/** Album: mỗi ảnh là [tên file, rộng, cao]. Chưa có thì trả về danh sách rỗng. */
export async function layAlbum() {
  const kq = await fetch('content/album.json').catch(() => null);
  return kq?.ok ? kq.json() : [];
}

export async function layThamDu(ma) {
  return JSON.parse(localStorage.getItem(`tham-du:${ma}`));
}

/** thamDu: { traLoi: 'co' | 'chuaChac' | 'khong', soNguoi } */
export async function guiThamDu(ma, thamDu) {
  localStorage.setItem(`tham-du:${ma}`, JSON.stringify(thamDu));
}

const khoa = (ma) => `loi-chuc:${ma}`;

export async function layLoiChucCuaToi(ma) {
  return JSON.parse(localStorage.getItem(khoa(ma)));
}

/** loiChuc: { noiDung, kyTen, rieng, hinh, giay } - hinh là { src, rong, cao } hoặc null, giay là tên màu, rieng = true thì chỉ Trinh đọc được. */
export async function guiLoiChuc(ma, loiChuc) {
  localStorage.setItem(khoa(ma), JSON.stringify(loiChuc));
}

/** Lời chúc công khai của các khách khác. */
export async function layTuongLoiChuc() {
  if (!XEM_THU) return [];
  return [
    { noiDung: 'Chúc mừng tân cử nhân! Chặng đường mới thật nhiều niềm vui nha.', kyTen: 'Khách mẫu 1', mau: true },
    { noiDung: 'Giỏi quá trời luôn! Nhớ chừa cho mình một tấm hình chung đó.', kyTen: 'Khách mẫu 2', mau: true },
    { noiDung: 'Chúc con luôn mạnh khỏe, vững vàng và giữ mãi nụ cười. Cả nhà tự hào về con.', kyTen: 'Khách mẫu 3', mau: true },
    { noiDung: 'Tốt nghiệp vui vẻ!', kyTen: 'Khách mẫu 4', mau: true },
    { noiDung: 'Mong những điều tốt đẹp nhất sẽ đến với bạn. Cứ tự tin bước tiếp, phía trước còn nhiều thứ hay ho lắm.', kyTen: '', mau: true },
  ];
}
