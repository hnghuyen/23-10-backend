const mongoose = require("mongoose");

const DoanDuLieuSchema = new mongoose.Schema(
  {
    MaDoan: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    TenDoan: {
      type: String,
      required: false,
      trim: true,
    },
    TruongTHPT: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TruongTHPT",
      default: null,
    },
    DotTuyenSinh: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DotTuyenSinh",
      required: true,
    },
    TrinhDo: {
      type: String,
      enum: ["THPT", "Cao đẳng", "Đại học", "Tất cả"],
      default: "Tất cả",
    },
    SoHocSinh: {
      type: Number,
      required: true,
      default: 0,
    },
    TrangThai: {
      type: String,
      enum: ["Chưa phân công", "Đã phân công", "Đang tư vấn", "Hoàn thành"],
      default: "Chưa phân công",
    },
    NgayTao: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    collection: "DoanDuLieu",
  }
);

module.exports = mongoose.model("DoanDuLieu", DoanDuLieuSchema);
