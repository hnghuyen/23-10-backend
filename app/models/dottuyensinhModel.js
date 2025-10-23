const mongoose = require("mongoose");

const DotTuyenSinhSchema = new mongoose.Schema(
  {
    DotSo: {
      type: Number,
      required: true,
      unique: true,
    },

    TenDot: {
      type: String,
      required: true,
      trim: true,
    },

    ThoiGianBatDau: {
      type: Date,
      required: true,
    },

    ThoiGianKetThuc: {
      type: Date,
      required: true,
    },

    TrangThai: {
      type: String,
      enum: ["Chưa bắt đầu", "Đang diễn ra", "Đã kết thúc"],
      default: "Chưa bắt đầu",
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "DotTuyenSinh",
  }
);

module.exports = mongoose.model("DotTuyenSinh", DotTuyenSinhSchema);