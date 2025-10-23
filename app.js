const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./app/api/auth/auth.routes"));
app.use("/api/admission", require("./app/api/admission/admission.routes"));

module.exports = app;

//Tạo admin
// const TaiKhoan = require('./app/models/taiKhoanModel');
// const Admin = require('./app/models/adminModel');
// const bcrypt = require("bcryptjs");

// (async () => {
//     try {
//       // ✅ Kiểm tra xem tài khoản admin đã tồn tại chưa
//       const existedAccount = await TaiKhoan.findOne({ TK_tenDangNhap: "admin123" });
//       if (existedAccount) {
//         console.log("⚠️  Tài khoản admin123 đã tồn tại, không cần tạo lại.");
//         return;
//       }

//       // ✅ Hash mật khẩu
//       const hashedPassword = await bcrypt.hash("admin123", 10);

//       // ✅ Tạo tài khoản Admin
//       const taiKhoan = await TaiKhoan.create({
//         TK_tenDangNhap: "admin123",
//         TK_matKhau: hashedPassword,
//         TK_vaiTro: "Admin",
//       });

//       // ✅ Tạo thông tin Admin, liên kết với tài khoản
//       const admin = await Admin.create({
//         AD_hoTen: "Nguyễn Quản Trị",
//         AD_gioiTinh: "Nam",
//         AD_ngaySinh: new Date("1990-01-01"),
//         AD_soDienThoai: "0909123456",
//         AD_email: "admin@example.com",
//         AD_taiKhoan: taiKhoan._id, // Tham chiếu tới tài khoản vừa tạo
//       });

//       console.log("✅ Đã tạo Admin thành công:");
//       console.log({
//         AD_hoTen: admin.AD_hoTen,
//         TK_tenDangNhap: taiKhoan.TK_tenDangNhap,
//         TK_vaiTro: taiKhoan.TK_vaiTro,
//       });
//     } catch (err) {
//       console.error("❌ Lỗi khi tạo admin:", err.message);
//     }
//   })();

//Tạo cán bộ tuyển sinh
// const admissionService = require("./app/api/admission/admission.service");
// function randomVietnameseName(gender) {
//   const ho = [
//     "Nguyễn",
//     "Trần",
//     "Lê",
//     "Phạm",
//     "Hoàng",
//     "Võ",
//     "Đặng",
//     "Bùi",
//     "Đỗ",
//     "Hồ",
//   ];
//   const tenDemNam = [
//     "Văn",
//     "Hữu",
//     "Quốc",
//     "Đình",
//     "Minh",
//     "Công",
//     "Thanh",
//     "Phúc",
//   ];
//   const tenDemNu = [
//     "Thị",
//     "Ngọc",
//     "Bích",
//     "Mai",
//     "Thanh",
//     "Diệu",
//     "Phương",
//     "Thu",
//   ];
//   const tenNam = [
//     "Hùng",
//     "Dũng",
//     "Tuấn",
//     "Long",
//     "Hiếu",
//     "Phong",
//     "Tài",
//     "Hải",
//   ];
//   const tenNu = ["Lan", "Hương", "Trang", "Ly", "Nhung", "Vy", "Hạnh", "Ngân"];

//   const hoChon = ho[Math.floor(Math.random() * ho.length)];
//   const tenDemChon =
//     gender === "Nam"
//       ? tenDemNam[Math.floor(Math.random() * tenDemNam.length)]
//       : tenDemNu[Math.floor(Math.random() * tenDemNu.length)];
//   const tenChon =
//     gender === "Nam"
//       ? tenNam[Math.floor(Math.random() * tenNam.length)]
//       : tenNu[Math.floor(Math.random() * tenNu.length)];

//   return `${hoChon} ${tenDemChon} ${tenChon}`;
// }

// (async () => {
//   try {
//     console.log("🚀 Bắt đầu tạo cán bộ tuyển sinh mẫu...");

//     const sampleCounselors = [];

//     // Tạo 2 cán bộ mẫu
//     for (let i = 1; i <= 50; i++) {
//       const gender = i % 2 === 0 ? "Nữ" : "Nam";
//       const fullname = randomVietnameseName(gender);
//       const username = `cbts00${i}`;
//       const password = username;
//       const email = `${username}@example.com`;
//       const phone = `09${Math.floor(10000000 + Math.random() * 89999999)}`;
//       const dob = `199${Math.floor(0 + Math.random() * 9)}-${String(
//         Math.floor(1 + Math.random() * 12)
//       ).padStart(2, "0")}-${String(Math.floor(1 + Math.random() * 28)).padStart(
//         2,
//         "0"
//       )}`;

//       sampleCounselors.push({
//         username,
//         password,
//         fullname,
//         gender,
//         dob,
//         email,
//         phone,
//       });
//     }

//     for (const counselor of sampleCounselors) {
//       try {
//         const created = await admissionService.createAdmissionCounselor(
//           counselor
//         );
//         console.log(`✅ Đã tạo: ${created.CBT_hoTen} (${counselor.username})`);
//       } catch (err) {
//         console.warn(`⚠️ Bỏ qua ${counselor.username}: ${err.message}`);
//       }
//     }

//     console.log("🎉 Hoàn tất quá trình tạo cán bộ mẫu!");
//   } catch (err) {
//     console.error("❌ Lỗi tổng:", err.message);
//   }
// })();

//Tạo thông tin tư vấn
// const admissionService = require("./app/api/admission/admission.service");
// function randomVietnameseName() {
//   const ho = [
//     "Nguyễn",
//     "Trần",
//     "Lê",
//     "Phạm",
//     "Hoàng",
//     "Võ",
//     "Đặng",
//     "Bùi",
//     "Đỗ",
//     "Hồ",
//   ];
//   const tenDem = [
//     "Văn",
//     "Thị",
//     "Ngọc",
//     "Minh",
//     "Thanh",
//     "Phương",
//     "Hữu",
//     "Mai",
//     "Quốc",
//   ];
//   const ten = [
//     "Hùng",
//     "Lan",
//     "Dũng",
//     "Trang",
//     "Tuấn",
//     "Hương",
//     "Long",
//     "Vy",
//     "Hiếu",
//     "Nhung",
//     "Tài",
//   ];
//   const hoChon = ho[Math.floor(Math.random() * ho.length)];
//   const tenDemChon = tenDem[Math.floor(Math.random() * tenDem.length)];
//   const tenChon = ten[Math.floor(Math.random() * ten.length)];
//   return `${hoChon} ${tenDemChon} ${tenChon}`;
// }

// function randomPhone() {
//   return `09${Math.floor(10000000 + Math.random() * 89999999)}`;
// }

// function randomEmail(name) {
//   // Bỏ dấu tiếng Việt
//   const noAccent = name
//     .normalize("NFD")
//     .replace(/[\u0300-\u036f]/g, "") // loại bỏ dấu
//     .replace(/đ/g, "d")
//     .replace(/Đ/g, "D");

//   // Chuyển thường, bỏ khoảng trắng, bỏ dấu chấm
//   const normalized = noAccent.toLowerCase().replace(/\s+/g, "");

//   // Thêm 2 số ngẫu nhiên cuối để tránh trùng
//   const rand = Math.floor(10 + Math.random() * 90);

//   return `${normalized}${rand}@gmail.com`;
// }

// function randomTinh() {
//   const tinhs = [
//     "TP. Hồ Chí Minh",
//     "Hà Nội",
//     "Đà Nẵng",
//     "Cần Thơ",
//     "An Giang",
//     "Đồng Nai",
//     "Bình Dương",
//     "Khánh Hòa",
//     "Vĩnh Long",
//     "Sóc Trăng",
//   ];
//   return tinhs[Math.floor(Math.random() * tinhs.length)];
// }

// function randomTruongTHPT() {
//   const truongs = [
//     "THPT Nguyễn Trãi",
//     "THPT Trần Phú",
//     "THPT Lê Quý Đôn",
//     "THPT Phan Chu Trinh",
//     "THPT Bùi Thị Xuân",
//     "THPT Nguyễn Thị Minh Khai",
//     "THPT Chuyên Lê Hồng Phong",
//     "THPT Võ Thị Sáu",
//     "THPT Thăng Long",
//     "THPT Gia Định",
//   ];
//   return truongs[Math.floor(Math.random() * truongs.length)];
// }

// function randomDateInYear(year = 2024) {
//   const start = new Date(`${year}-01-01`);
//   const end = new Date(`${year}-12-31`);
//   return new Date(
//     start.getTime() + Math.random() * (end.getTime() - start.getTime())
//   );
// }

// (async () => {
//   try {
//     console.log("🚀 Bắt đầu tạo thông tin tư vấn mẫu...");

//     const infos = [];

//     for (let i = 1; i <= 20; i++) {
//       const HoTen = randomVietnameseName();
//       const SoDienThoai = randomPhone();
//       const Email = randomEmail(HoTen);
//       const TrinhDo = "Học sinh";
//       const TruongTHPT = randomTruongTHPT();
//       const DiaChiTruong = randomTinh();
//       const createdAt = randomDateInYear(2025);
//       infos.push({
//         HoTen,
//         SoDienThoai,
//         Email,
//         TrinhDo,
//         TruongTHPT,
//         DiaChiTruong,
//         createdAt
//       });
//     }

//     for (const info of infos) {
//       try {
//         const created = await admissionService.submitInfoAdmission(info);
//         console.log(
//           `✅ Đã tạo: ${created.HoTen} (${created.Email}) - ${
//             created.TruongTHPT
//               ? created.TruongTHPT.T_tenTruong
//               : "Không rõ trường"
//           }, ${
//             created.TruongTHPT
//               ? created.TruongTHPT.T_diaChi
//               : "Không rõ địa chỉ"
//           }`
//         );
//       } catch (err) {
//         console.warn(`⚠️ Bỏ qua ${info.Email}: ${err.message}`);
//       }
//     }

//     console.log("🎉 Hoàn tất tạo thông tin tư vấn mẫu!");
//   } catch (err) {
//     console.error("❌ Lỗi tổng:", err.message);
//   }
// })();

// Xóa thông tin tư vấn
// const ThongTinTuVan = require('./app/models/thongtintuvanModel');
// async function deleteAllInfoAdmissions() {
//   try {
//     const result = await ThongTinTuVan.deleteMany({});
//     console.log(`🗑️ Đã xóa ${result.deletedCount} hồ sơ tư vấn.`);
//   } catch (err) {
//     console.error('❌ Lỗi khi xóa thông tin tư vấn:', err.message);
//   }
// }
// deleteAllInfoAdmissions();
