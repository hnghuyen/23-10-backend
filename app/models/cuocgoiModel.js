const mongoose = require("mongoose");

const CuocGoiSchema = new mongoose.Schema(
  {
    thongTinTuVan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ThongTinTuVan",
      required: true,
    },

    canBo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CanBoTuyenSinh",
      required: false,
    },

    lanGoi: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    thoiGianGoi: {
      type: Date,
      default: Date.now,
    },

    ketQua: {
      type: String,
      trim: true,
      required: true,
      enum: [
        "Không bắt máy",
        "Sai số",
        "Hẹn gọi lại",
        "Quan tâm",
        "Không quan tâm",
        "Chưa gọi"
      ],
    },

    ketQuaTruocDo: { type: String, default: null },

    ketThucLienLac: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: "CuocGoi",
  }
);

module.exports = mongoose.model("CuocGoi", CuocGoiSchema);
