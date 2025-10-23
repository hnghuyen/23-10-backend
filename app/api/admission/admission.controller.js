const admissionService = require("./admission.service");
const {
  uploadToCloudinary,
  deleteImageFromCloudinary,
} = require("../../services/cloudinary.service");

async function submitInfoAdmission(req, res) {
  try {
    const result = await admissionService.submitInfoAdmission(req.body);
    res.json(result);
    console.log("Gửi thông tin tư vấn thành công: ", result._id);
  } catch (error) {
    console.error("❌ Lỗi submitInfoAdmission:", error.message);
    res.status(500).send("Gửi thông tin tư vấn thất bại");
  }
}

async function getAllInfoAdmissions(req, res) {
  try {
    const result = await admissionService.getAllInfoAdmissions();
    // console.log(result);
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi getAllInfoAdmissions:", error.message);
    res.status(500).send("Lấy danh sách thông tin tuyển sinh thất bại");
  }
}

async function submitAdmissionDocument(req, res) {
  try {
    const body = req.body;
    const files = req.files;

    const photoFile = files && files.photo ? files.photo[0] : null;
    const documentFile = files && files.document ? files.document[0] : null;

    if (!photoFile || !documentFile) {
      return res.status(400).send("Vui lòng upload đầy đủ ảnh thẻ và file PDF");
    }

    // Upload ảnh
    const photoUpload = await uploadToCloudinary(photoFile.buffer);
    if (!photoUpload) {
      console.error("Lỗi upload ảnh");
      return res.status(500).send("Không thể upload ảnh");
    }
    const photoUrl = photoUpload.secure_url;

    // Upload PDF
    const docUpload = await uploadToCloudinary(documentFile.buffer);
    if (!docUpload) {
      console.error("Lỗi upload PDF");
      return res.status(500).send("Không thể upload PDF");
    }
    const docUrl = docUpload.secure_url;

    // Chuẩn bị dữ liệu lưu DB
    const admissionData = {
      HoTen: body.name,
      SoDienThoai: body.phone,
      Email: body.email,
      NgaySinh: body.birthdate,
      GioiTinh: body.gender,
      CCCD: body.cccd,
      NgayCap: body.ngayCap,
      NoiCap: body.noiCap,
      DiaChi: body.address,
      Tinh12: body.tinh12,
      Truong12: body.truong12,
      ToHop: body.tohop,
      Diem1: Number(body.diem1),
      Diem2: Number(body.diem2),
      Diem3: Number(body.diem3),
      Photo: photoUrl,
      Document: docUrl,
    };

    const result = await admissionService.submitAdmissionDocument(
      admissionData
    );

    res.json(result);
    console.log("Nộp hồ sơ xét tuyển thành công:", result._id);
    return false;
  } catch (error) {
    console.error("Lỗi khi nộp hồ sơ:", error);
    res.status(500).send("Nộp hồ sơ thất bại");
  }
}

async function getOneInfoAdmission(req, res) {
  try {
    const { cccd } = req.body;

    if (!cccd) {
      return res.status(400).json({ message: "Vui lòng cung cấp số CCCD" });
    }

    const result = await admissionService.getOneInfoAdmission(cccd);

    if (!result) {
      return res.status(404).json({ message: "Không tìm thấy hồ sơ" });
    }

    res.json(result);
  } catch (error) {
    console.error("Lỗi khi lấy hồ sơ:", error);
    res.status(500).json({ message: "Lỗi server khi lấy hồ sơ" });
  }
}
///Admin
async function createAdmissionCounselor(req, res) {
  try {
    const result = await admissionService.createAdmissionCounselor(req.body);
    res.json(result);
    console.log("✅ Thêm cán bộ tuyển sinh thành công:", result._id);
  } catch (error) {
    console.error("❌ Lỗi createAdmissionCounselor:", error.message);
    res.status(500).send("Thêm cán bộ tuyển sinh thất bại");
  }
}

async function getAllAdmissionCounselor(req, res) {
  try {
    const result = await admissionService.getAllAdmissionCounselor();
    // console.log(result);
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi getAllAdmissionCounselor:", error.message);
    res.status(500).send("Lấy danh sách cán bộ tuyển sinh thất bại");
  }
}

async function deleteAdmissionCounselor(req, res) {
  try {
    const { id } = req.params;

    const deleted = await admissionService.deleteAdmissionCounselor(id);
    if (!deleted) {
      return res.status(404).json({ message: "Không tìm thấy cán bộ để xóa" });
    }

    res.status(200).json({ message: "Xóa cán bộ tuyển sinh thành công" });
  } catch (error) {
    console.error("❌ Lỗi khi xóa cán bộ:", error);
    res.status(500).json({ message: "Lỗi server khi xóa cán bộ" });
  }
}

async function getStatistics(req, res) {
  try {
    const result = await admissionService.getStatistics();
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi getStatistics:", error.message);
    res.status(500).send("Lấy thống kê thất bại");
  }
}

async function getTruongTHPT(req, res) {
  try {
    const result = await admissionService.getTruongTHPT();
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi getTruongTHPT:", error.message);
    res.status(500).send("Lấy danh sách trường THPT thất bại");
  }
}

async function getCanBoTuyenSinh(req, res) {
  try {
    const result = await admissionService.getCanBoTuyenSinh();
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi getCanBoTuyenSinh:", error.message);
    res.status(500).send("Lấy danh sách cán bộ tuyển sinh thất bại");
  }
}

async function phanDoanTuDong(req, res) {
  try {
    const { selectedTruong, selectedTinh, selectedTrinhDo, soHocSinhMoiDoan, dotTuyenSinhId} =
      req.body; // ← THÊM selectedTinh
    const result = await admissionService.phanDoanTuDong(
      selectedTruong,
      selectedTinh, // ← THÊM DÒNG NÀY
      selectedTrinhDo,
      soHocSinhMoiDoan,
      dotTuyenSinhId
    );
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi phanDoanTuDong:", error.message);
    res.status(500).send("Phân đoạn tự động thất bại");
  }
}

async function getDanhSachDoan(req, res) {
  try {
    const { dotTuyenSinhId } = req.query;
    const result = await admissionService.getDanhSachDoan(dotTuyenSinhId);
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi getDanhSachDoan:", error.message);
    res.status(500).send("Lấy danh sách đoạn dữ liệu thất bại");
  }
}

async function phanCongCanBo(req, res) {
  try {
    const { doanId, canBoId, nguoiPhanCongId } = req.body;
    const result = await admissionService.phanCongCanBo(
      doanId,
      canBoId,
      nguoiPhanCongId
    );
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi phanCongCanBo:", error.message);
    res.status(500).send("Phân công cán bộ thất bại");
  }
}

async function getChiTietDoan(req, res) {
  try {
    const { doanId } = req.params;
    const result = await admissionService.getChiTietDoan(doanId);
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi getChiTietDoan:", error.message);
    res.status(500).send("Lấy chi tiết đoạn thất bại");
  }
}

async function xoaDoan(req, res) {
  try {
    const { doanId } = req.params;
    const result = await admissionService.xoaDoan(doanId);
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi xoaDoan:", error.message);
    res.status(500).send("Xóa đoạn dữ liệu thất bại");
  }
}

async function getDanhSachTinh(req, res) {
  try {
    const result = await admissionService.getDanhSachTinh();
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi getDanhSachTinh:", error.message);
    res.status(500).send("Lấy danh sách tỉnh thất bại");
  }
}

async function getDotTuyenSinh(req, res) {
  try {
    const result = await admissionService.getDotTuyenSinh();
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi getDotTuyenSinh:", error.message);
    res.status(500).send("Lấy danh sách đợt tuyển sinh thất bại");
  }
}

async function createDotTuyenSinh(req, res) {
  try {
    const { dotSo, tenDot, thoiGianBatDau, thoiGianKetThuc } = req.body;
    
    if (!dotSo || !tenDot) {
      return res.status(400).send("Thiếu thông tin đợt tuyển sinh");
    }

    const result = await admissionService.createDotTuyenSinh(
      dotSo, 
      tenDot, 
      thoiGianBatDau, 
      thoiGianKetThuc
    );
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi createDotTuyenSinh:", error.message);
    res.status(500).send(error.message || "Tạo đợt tuyển sinh thất bại");
  }
}

async function updateDotTuyenSinh(req, res) {
  try {
    const { id } = req.params;
    const data = req.body;
    
    const result = await admissionService.updateDotTuyenSinh(id, data);
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi updateDotTuyenSinh:", error.message);
    res.status(500).send(error.message || "Cập nhật đợt tuyển sinh thất bại");
  }
}

async function deleteDotTuyenSinh(req, res) {
  try {
    const { id } = req.params;
    
    const result = await admissionService.deleteDotTuyenSinh(id);
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi deleteDotTuyenSinh:", error.message);
    res.status(500).send(error.message || "Xóa đợt tuyển sinh thất bại");
  }
}

async function getDotTuyenSinhHienTai(req, res) {
  try {
    const result = await admissionService.getDotTuyenSinhHienTai();
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi getDotTuyenSinhHienTai:", error.message);
    res.status(500).send("Lấy đợt tuyển sinh hiện tại thất bại");
  }
}

 //Admin thống kê
 async function getRegistrationStats(req, res) {
  try {
    const result = await admissionService.getRegistrationStats();
    // console.log(result);
    res.json(result);
  } catch (error) {
    console.error("❌ Lỗi getRegistrationStats:", error.message);
    res.status(500).send("Lấy thống kê đăng ký thất bại");
  }
}


//Huyen
// 🟢 Xem danh sách tất cả hồ sơ (cho cán bộ)
async function getAllAdmissions(req, res) {
  try {
    const result = await admissionService.getAllAdmissions();
    res.status(200).json({
      success: true,
      message: "Lấy danh sách hồ sơ thành công",
      data: result,
    });
  } catch (error) {
    console.error("❌ Lỗi getAllAdmissions:", error);
    res.status(500).json({
      success: false,
      message: "Không thể lấy danh sách hồ sơ",
    });
  }
}

// 🟢 Xem chi tiết hồ sơ theo ID
async function getAdmissionById(req, res) {
  try {
    const { id } = req.params;
    const result = await admissionService.getAdmissionById(id);

    if (!result)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy hồ sơ" });

    res.status(200).json({
      success: true,
      message: "Lấy chi tiết hồ sơ thành công",
      data: result,
    });
  } catch (error) {
    console.error("❌ Lỗi getAdmissionById:", error);
    res.status(500).json({
      success: false,
      message: "Không thể lấy chi tiết hồ sơ",
    });
  }
}

// 🟢 Xem danh sách tất cả thông tin tư vấn (cho cán bộ)
async function getAllConsultations(req, res) {
  try {
    const result = await admissionService.getAllConsultations();
    res.status(200).json({
      success: true,
      message: "Lấy danh sách thông tin tư vấn thành công",
      data: result,
    });
  } catch (error) {
    console.error("❌ Lỗi getAllConsultations:", error);
    res.status(500).json({
      success: false,
      message: "Không thể lấy danh sách thông tin tư vấn",
    });
  }
}

// 🟢 Xem chi tiết thông tin tư vấn theo ID
async function getConsultationById(req, res) {
  try {
    const { id } = req.params;
    const result = await admissionService.getConsultationById(id);

    if (!result)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy thông tin tư vấn" });

    res.status(200).json({
      success: true,
      message: "Lấy chi tiết thông tin tư vấn thành công",
      data: result,
    });
  } catch (error) {
    console.error("❌ Lỗi getConsultationById:", error);
    res.status(500).json({
      success: false,
      message: "Không thể lấy chi tiết thông tin tư vấn",
    });
  }
}

async function TK_CB_trangThaiTuVan(req, res) {
  try {
    const canBoId = req.params.canBoId || req.query.canBoId; // ✅ tạm lấy từ URL hoặc query
    if (!canBoId) {
      return res.status(400).json({ success: false, message: "Thiếu canBoId" });
    }

    const data = await admissionService.TK_CB_trangThaiTuVan(canBoId);
    res.json({ success: true, data });
  } catch (error) {
    console.error("Lỗi thống kê:", error);
    res.status(500).json({ success: false, message: "Lỗi khi thống kê" });
  }
}

//CBTS_laythongtintuvatheoCB

/**
/**
 * Lấy danh sách học sinh đã được phân công cho cán bộ
 * GET /api/admission/consultations?canBoId=xxx
 */
async function getConsultationsByOfficer(req, res) {
  try {
    const { canBoId } = req.query;

    if (!canBoId) {
      return res.status(400).json({
        success: false,
        message: "Thiếu ID cán bộ phụ trách.",
      });
    }

    const data = await admissionService.getConsultationsByOfficer(canBoId);

    res.json({
      success: true,
      total: data.length,
      data,
    });
  } catch (error) {
    console.error("❌ Lỗi controller getConsultationsByOfficer:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi máy chủ nội bộ.",
      error: error.message,
    });
  }
}

/**
 * Lấy danh sách cuộc gọi theo lần và cán bộ
 * GET /api/admission/cuoc-goi/lan/:lan?canBoId=xxx
 */
async function layCuocGoiTheoLan(req, res) {
  try {
    const lan = Number(req.params.lan);
    const { canBoId } = req.query;

    // console.log("═══════════════════════════════════════");
    // console.log("🎯 API: Lấy cuộc gọi theo lần");
    // console.log("📥 Lần gọi:", lan);
    // console.log("📥 Cán bộ ID:", canBoId);

    if (isNaN(lan) || lan < 1 || lan > 5) {
      return res.status(400).json({
        success: false,
        message: "Lần gọi phải từ 1 đến 5",
      });
    }

    if (!canBoId) {
      return res.status(400).json({
        success: false,
        message: "Thiếu ID cán bộ",
      });
    }

    const result = await admissionService.layCuocGoiTheoLanVaCanBo(
      lan,
      canBoId
    );

    // console.log("✅ Trả về:", result.data.length, "cuộc gọi");
    // console.log("═══════════════════════════════════════");

    return res.status(200).json(result);
  } catch (error) {
    console.error("❌ Lỗi controller layCuocGoiTheoLan:", error.message);
    return res.status(500).json({
      success: false,
      message: "Lỗi máy chủ: " + error.message,
    });
  }
}

/**
 * Cập nhật kết quả cuộc gọi
 * PUT /api/admission/cuoc-goi/:id
 */
async function capNhatKetQuaCuocGoi(req, res) {
  try {
    const { id } = req.params;
    const { ketQua, canBo } = req.body;

    // console.log("🔄 Cập nhật cuộc gọi:", id);
    // console.log("📝 Kết quả:", ketQua);

    if (!ketQua) {
      return res.status(400).json({
        success: false,
        message: "Thiếu kết quả cuộc gọi",
      });
    }

    const result = await admissionService.capNhatKetQuaCuocGoi(id, {
      ketQua,
      canBo,
    });

    res.json({
      success: true,
      message: "✅ Cập nhật kết quả thành công",
      data: result,
    });
  } catch (error) {
    console.error("❌ Lỗi controller capNhatKetQuaCuocGoi:", error.message);
    res.status(500).json({
      success: false,
      message: "Lỗi máy chủ: " + error.message,
    });
  }
}

/**
 * Lấy lịch sử cuộc gọi của học sinh
 * GET /api/admission/cuoc-goi/hoc-vien/:thongTinTuVanId
 */
async function layCuocGoiTheoHocVien(req, res) {
  try {
    const { thongTinTuVanId } = req.params;
    const result = await admissionService.layCuocGoiTheoHocVien(
      thongTinTuVanId
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("❌ Lỗi layCuocGoiTheoHocVien:", error.message);
    res.status(500).json({
      success: false,
      message: "Lỗi máy chủ: " + error.message,
    });
  }
}

//THONG---KE
// ✅ Lấy thống kê tổng quan
async function getTongQuan(req, res) {
  try {
    const { canBoId, quy = 1 } = req.query;

    if (!canBoId) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng cung cấp canBoId",
      });
    }

    const result = await admissionService.getTongQuan(canBoId, quy);
    return res.status(200).json(result);
  } catch (error) {
    console.error("❌ Lỗi controller getTongQuan:", error);
    return res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
}

// ✅ Lấy xu hướng theo thời gian
async function getXuHuong(req, res) {
  try {
    const { canBoId, quy = 1 } = req.query;

    if (!canBoId) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng cung cấp canBoId",
      });
    }

    const result = await admissionService.getXuHuong(canBoId, quy);
    return res.status(200).json(result);
  } catch (error) {
    console.error("❌ Lỗi controller getXuHuong:", error);
    return res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
}

// ✅ Lấy thống kê chi tiết (tổng quan + xu hướng)
async function getThongKeChiTiet(req, res) {
  try {
    const { canBoId, quy = 1 } = req.query;

    if (!canBoId) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng cung cấp canBoId",
      });
    }

    const result = await admissionService.getThongKeChiTiet(canBoId, quy);
    return res.status(200).json(result);
  } catch (error) {
    console.error("❌ Lỗi controller getThongKeChiTiet:", error);
    return res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
}

// ✅ Lấy danh sách học sinh theo trạng thái
async function getDanhSachTheoTrangThai(req, res) {
  try {
    const { canBoId, trangThai, quy = 1 } = req.query;

    if (!canBoId || !trangThai) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng cung cấp canBoId và trangThai",
      });
    }

    const result = await admissionService.getDanhSachTheoTrangThai(
      canBoId,
      trangThai,
      quy
    );
    return res.status(200).json(result);
  } catch (error) {
    console.error("❌ Lỗi controller getDanhSachTheoTrangThai:", error);
    return res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
}

module.exports = {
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
  TK_CB_trangThaiTuVan,

  getConsultationsByOfficer,
  layCuocGoiTheoLan,
  capNhatKetQuaCuocGoi,
  layCuocGoiTheoHocVien,
  // 📊 Thống kê
  getTongQuan,
  getXuHuong,
  getThongKeChiTiet,
  getDanhSachTheoTrangThai,
};
