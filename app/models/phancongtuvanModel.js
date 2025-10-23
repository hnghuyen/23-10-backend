const mongoose = require("mongoose");

const PhanCongTuVanSchema = new mongoose.Schema(
  {
    HocSinh: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ThongTinTuVan",
      required: true,
    },
    CanBo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CanBoTuyenSinh"
    },
    DoanDuLieu: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DoanDuLieu",
      required: true,
    },
    NgayPhanCong: {
      type: Date,
      default: Date.now,
    },
    TrangThaiGoi: {
      type: String,
      enum: [
        "Không bắt máy",
        "Sai số",
        "Hẹn gọi lại",
        "Quan tâm",
        "Không quan tâm",
        "Chưa gọi",
      ],
      default: "Chưa gọi",
    },
    NguoiPhanCong: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TaiKhoan",
    },
  },
  {
    timestamps: true,
    collection: "PhanCongTuVan",
  }
);

module.exports = mongoose.model("PhanCongTuVan", PhanCongTuVanSchema);
