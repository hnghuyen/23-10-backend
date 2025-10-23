const express = require("express");
const upload = require("../../config/multer");
const {
  submitInfoAdmission,
  submitAdmissionDocument,
  getOneInfoAdmission,
  createAdmissionCounselor,
  getAllAdmissionCounselor,
  deleteAdmissionCounselor,
  getAllInfoAdmissions,
  getStatistics,
  getTruongTHPT,
  getCanBoTuyenSinh,
  phanDoanTuDong,
  getDanhSachDoan,
  phanCongCanBo,
  getChiTietDoan,
  xoaDoan,
  getDanhSachTinh,

  getDotTuyenSinh,
  createDotTuyenSinh,
  updateDotTuyenSinh,
  deleteDotTuyenSinh,
  getDotTuyenSinhHienTai,

  //Admin thống kê
  getRegistrationStats,
  
  //Huyen
  getAllAdmissions,
  getAdmissionById,
  getAllConsultations,       
  getConsultationById, 
  // taoCuocGoi,
  // layTatCaCuocGoi,
  // layCuocGoiChuaKetThuc,
  // layCuocGoiTheoLan,
  // layCuocGoiTheoHocVien,
  // xoaCuocGoi,
  // capNhatKetQuaCuocGoi,
  // TK_CB_trangThaiTuVan,
  layCuocGoiTheoLan,
  capNhatKetQuaCuocGoi,
  layCuocGoiTheoHocVien,

  getConsultationsByOfficer,
  getTongQuan,
  getXuHuong,
  getThongKeChiTiet,
  getDanhSachTheoTrangThai,
} = require("./admission.controller");

const router = express.Router();

router.post("/submitInfoAdmission", submitInfoAdmission);
router.get("/getAllInfoAdmissions", getAllInfoAdmissions);
router.post(
  "/submitAdmissionDocument",
  upload.fields([
    { name: "photo", maxCount: 1 },
    { name: "document", maxCount: 1 },
  ]),
  submitAdmissionDocument
);
router.post("/getOneInfoAdmission", getOneInfoAdmission);

//Admin
router.post("/createAdmissionCounselor", createAdmissionCounselor);
router.get("/getAllAdmissionCounselor", getAllAdmissionCounselor);
router.delete("/deleteAdmissionCounselor/:id", deleteAdmissionCounselor);

router.get("/getStatistics", getStatistics);
router.get("/getTruongTHPT", getTruongTHPT);
router.get("/getDanhSachTinh", getDanhSachTinh);
router.get("/getCanBoTuyenSinh", getCanBoTuyenSinh);
router.post("/phanDoanTuDong", phanDoanTuDong);
router.post("/getDanhSachDoan", getDanhSachDoan);
router.post("/phanCongCanBo", phanCongCanBo);
router.get("/getChiTietDoan/:doanId", getChiTietDoan);
router.delete("/xoaDoan/:doanId", xoaDoan);

router.get("/getDotTuyenSinh", getDotTuyenSinh);
router.post("/createDotTuyenSinh", createDotTuyenSinh);
router.put("/updateDotTuyenSinh/:id", updateDotTuyenSinh);
router.delete("/deleteDotTuyenSinh/:id", deleteDotTuyenSinh);
router.get("/getDotTuyenSinhHienTai", getDotTuyenSinhHienTai);

//Admin thống kê
router.get("/getRegistrationStats", getRegistrationStats);

//Huyen
router.get("/all", getAllAdmissions);
router.get("/detail/:id", getAdmissionById);

// Lấy chi tiết thông tin tư vấn theo ID
router.get("/consultations/:id", getConsultationById);


//CBTS
router.get("/consultations", getConsultationsByOfficer);
/**
 * Lấy cuộc gọi theo lần
 * GET /api/admission/cuoc-goi/lan/:lan?canBoId=xxx
 */
router.get("/cuoc-goi/lan/:lan", layCuocGoiTheoLan);

/**
 * Cập nhật kết quả cuộc gọi
 * PUT /api/admission/cuoc-goi/:id
 */
router.put("/cuoc-goi/:id", capNhatKetQuaCuocGoi);

/**
 * Lấy lịch sử cuộc gọi của học sinh
 * GET /api/admission/cuoc-goi/hoc-vien/:thongTinTuVanId
 */
router.get("/cuoc-goi/hoc-vien/:thongTinTuVanId", layCuocGoiTheoHocVien);

// ✅ Lấy thống kê tổng quan
router.get("/thong-ke/tong-quan", getTongQuan);

// ✅ Lấy xu hướng theo thời gian
router.get("/thong-ke/xu-huong", getXuHuong);

// ✅ Lấy thống kê chi tiết (tổng quan + xu hướng)
router.get("/thong-ke/chi-tiet", getThongKeChiTiet);

// ✅ Lấy danh sách học sinh theo trạng thái
router.get(
  "/thong-ke/danh-sach-trang-thai",
  getDanhSachTheoTrangThai
);

module.exports = router;
