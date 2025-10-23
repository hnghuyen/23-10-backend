const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const ThongTinTuVan = require("../../models/thongtintuvanModel");
const TruongTHPT = require("../../models/truongTHPTModel");
const HoSoTuyenSinh = require("../../models/hosotuyensinhModel");
const TaiKhoan = require("../../models/taiKhoanModel");
const CanBoTuyenSinh = require("../../models/canbotuyensinhModel");
const DoanDuLieu = require("../../models/doandulieuModel");
const PhanCongTuVan = require("../../models/phancongtuvanModel");
const CuocGoi = require("../../models/cuocgoiModel");
const DotTuyenSinh = require("../../models/dottuyensinhModel");

async function submitInfoAdmission(data) {
  try {
    const { HoTen, SoDienThoai, Email, TrinhDo, TruongTHPT: tenTruong, DiaChiTruong } = data;

    // ✅ Kiểm tra dữ liệu bắt buộc
    if (!HoTen || !SoDienThoai || !Email || !TrinhDo || !tenTruong || !DiaChiTruong) {
      throw new Error("Vui lòng điền đầy đủ thông tin");
    }

    // ✅ Kiểm tra email đã tồn tại chưa
    const existedEmail = await ThongTinTuVan.findOne({ Email });
    if (existedEmail) {
      throw new Error("Email đã được sử dụng");
    }

    // ✅ Tìm hoặc tạo mới trường THPT (so khớp theo cả tên và tỉnh)
    let truong = await TruongTHPT.findOne({
      T_tenTruong: tenTruong.trim()
    });

    if (!truong) {
      truong = new TruongTHPT({
        T_tenTruong: tenTruong.trim(),
        T_diaChi: DiaChiTruong.trim(),
      });
      await truong.save();
    }

    // ✅ Tạo mới thông tin tư vấn và gắn id trường
    const newInfo = new ThongTinTuVan({
      HoTen,
      SoDienThoai,
      Email,
      TrinhDo,
      TruongTHPT: truong._id,
      createdAt: data.createdAt
    });

    await newInfo.save();

    await newInfo.populate("TruongTHPT");

    return newInfo;
  } catch (err) {
    console.error("❌ Lỗi trong submitInfoAdmission:", err.message);
    throw err;
  }
}

async function getAllInfoAdmissions() {
  try {
    const infos = await ThongTinTuVan.find()
      .populate({
        path: 'TruongTHPT',       // Tên trường tham chiếu
        select: 'T_tenTruong T_diaChi -_id', // Chỉ lấy tên + địa chỉ, bỏ _id
      })
      .lean(); // Chuyển sang object JS thuần cho gọn

    return infos;
  } catch (err) {
    console.error('Lỗi khi lấy danh sách thông tin tư vấn:', err);
    throw err;
  }
}

async function submitAdmissionDocument(data) {
  try {
    let truong = await TruongTHPT.findOne({ T_tenTruong: data.Truong12 });

    if (!truong) {
      truong = new TruongTHPT({
        T_tenTruong: data.Truong12,
        T_diaChi: data.Tinh12,
      });
      await truong.save();
    }

    // 2. Tạo hồ sơ tuyển sinh tham chiếu tới trường
    const newAdmission = new HoSoTuyenSinh({
      HoTen: data.HoTen,
      NgaySinh: data.NgaySinh,
      GioiTinh: data.GioiTinh,
      CCCD: data.CCCD,
      NgayCap: data.NgayCap,
      NoiCap: data.NoiCap,
      SoDienThoai: data.SoDienThoai,
      Email: data.Email,
      DiaChi: data.DiaChi,
      TruongTHPT: truong._id, // tham chiếu tới TruongTHPT
      ToHop: data.ToHop,
      Diem1: data.Diem1,
      Diem2: data.Diem2,
      Diem3: data.Diem3,
      AnhThe: data.Photo, // đổi tên field Photo → AnhThe
      HocBa: data.Document, // đổi tên field Document → HocBa
    });

    const saved = await newAdmission.save();
    return saved;
  } catch (err) {
    console.error("Lỗi khi thêm hồ sơ:", err);
    throw err;
  }
}

async function getOneInfoAdmission(cccd) {
  try {
    const admission = await HoSoTuyenSinh.findOne({ CCCD: cccd }).populate(
      "TruongTHPT"
    );

    return admission;
  } catch (err) {
    console.error("Lỗi khi tìm hồ sơ:", err);
    throw err;
  }
}

async function createAdmissionCounselor(data) {
  try {
    const { username, password, fullname, gender, dob, email, phone } = data;

    // ✅ Kiểm tra dữ liệu bắt buộc
    if (!username || !password || !fullname || !gender || !dob || !email || !phone) {
      throw new Error("Vui lòng điền đầy đủ thông tin");
    }

    // ✅ Kiểm tra username hoặc email đã tồn tại
    const existedUser = await TaiKhoan.findOne({ TK_tenDangNhap: username });
    if (existedUser) throw new Error("Tên đăng nhập đã tồn tại");

    const existedEmail = await CanBoTuyenSinh.findOne({ CBT_email: email });
    if (existedEmail) throw new Error("Email đã tồn tại");

    // ✅ Hash mật khẩu
    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ Tạo tài khoản
    const taiKhoan = new TaiKhoan({
      TK_tenDangNhap: username,
      TK_matKhau: hashedPassword,
      TK_vaiTro: "CanBoTuyenSinh",
    });
    await taiKhoan.save();

    // ✅ Tạo cán bộ tuyển sinh
    const canBo = new CanBoTuyenSinh({
      CBT_hoTen: fullname,
      CBT_gioiTinh: gender,
      CBT_ngaySinh: dob,
      CBT_soDienThoai: phone,
      CBT_email: email,
      CBT_taiKhoan: taiKhoan._id,
    });
    await canBo.save();

    return canBo;
  } catch (err) {
    console.error("❌ Lỗi trong createAdmissionCounselor:", err.message);
    throw err; // vẫn throw ra cho controller xử lý
  }
}

async function getAllAdmissionCounselor() {
  try {
    const counselors = await CanBoTuyenSinh.find()
      .populate("CBT_taiKhoan", "TK_tenDangNhap TK_vaiTro -_id")
      .sort({ createdAt: -1 }); // sắp xếp mới nhất lên đầu

    return counselors;
  } catch (err) {
    console.error("❌ Lỗi trong getAllAdmissionCounselor:", err.message);
    throw err;
  }
}

async function deleteAdmissionCounselor(id) {
  try {
    // 🔍 Tìm cán bộ theo id
    const counselor = await CanBoTuyenSinh.findById(id);

    if (!counselor) {
      throw new Error("Không tìm thấy cán bộ để xóa");
    }

    // 🔍 Lưu lại id tài khoản liên kết
    const accountId = counselor.CBT_taiKhoan;

    // 🗑 Xóa cán bộ trước
    await CanBoTuyenSinh.findByIdAndDelete(id);

    // 🗑 Sau đó xóa tài khoản liên quan (nếu có)
    if (accountId) {
      await TaiKhoan.findByIdAndDelete(accountId);
    }

    return true;
  } catch (err) {
    console.error("❌ Lỗi trong deleteAdmissionCounselor:", err.message);
    throw err; // vẫn throw để controller xử lý
  }
}

async function getStatistics() {
  try {
    // Tổng học sinh từ ThongTinTuVan
    const tongHocSinh = await ThongTinTuVan.countDocuments();
    
    // Học sinh chưa phân công (chưa có trong PhanCongTuVan)
    const hocSinhDaPhanCong = await PhanCongTuVan.distinct('HocSinh');
    const hocSinhChuaPhanCong = tongHocSinh - hocSinhDaPhanCong.length;
    
    // Học sinh đã phân công
    const hocSinhDaPhanCongCount = hocSinhDaPhanCong.length;
    
    // Tổng cán bộ tuyển sinh
    const tongCanBo = await CanBoTuyenSinh.countDocuments();

    return {
      tongHocSinh,
      hocSinhChuaPhanCong,
      hocSinhDaPhanCong: hocSinhDaPhanCongCount,
      tongCanBo
    };
  } catch (err) {
    console.error('Lỗi khi lấy thống kê:', err);
    throw err;
  }
}

async function getTruongTHPT() {
  try {
    const truongs = await TruongTHPT.find()
      .select('_id T_tenTruong T_diaChi')
      .lean();
    
    return truongs.map(t => ({
      id: t._id,
      tenTruong: t.T_tenTruong,
      tinh: t.T_diaChi  // ĐỔI TÊN từ diaChi thành tinh
    }));
  } catch (err) {
    console.error('Lỗi khi lấy danh sách trường THPT:', err);
    throw err;
  }
}

async function getCanBoTuyenSinh() {
  try {
    const canbos = await CanBoTuyenSinh.find()
      .select('_id CBT_hoTen CBT_soDienThoai CBT_email CBT_soHocSinhToiDa')
      .lean();
    
    // Tính số học sinh đang phụ trách cho mỗi cán bộ
    const result = await Promise.all(
      canbos.map(async (cb) => {
        const soHocSinhDangPhuTrach = await PhanCongTuVan.countDocuments({
          CanBo: cb._id
        });
        
        return {
          id: cb._id,
          hoTen: cb.CBT_hoTen,
          soDienThoai: cb.CBT_soDienThoai,
          email: cb.CBT_email,
          soHocSinhToiDa: cb.CBT_soHocSinhToiDa,
          soHocSinhDangPhuTrach: soHocSinhDangPhuTrach
        };
      })
    );
    
    return result;
  } catch (err) {
    console.error('Lỗi khi lấy danh sách cán bộ tuyển sinh:', err);
    throw err;
  }
}

async function phanDoanTuDong(selectedTruong, selectedTinh, selectedTrinhDo, soHocSinhMoiDoan, dotTuyenSinhId) {
  try {
    // Kiểm tra tham số
    if (!soHocSinhMoiDoan || typeof soHocSinhMoiDoan !== 'number' || soHocSinhMoiDoan <= 0) {
      throw new Error('Tham số soHocSinhMoiDoan phải là số nguyên dương lớn hơn 0');
    }

    if (!dotTuyenSinhId) {
      throw new Error('Vui lòng chọn đợt tuyển sinh');
    }

    // Kiểm tra đợt tuyển sinh tồn tại
    const dotTuyenSinh = await mongoose.model('DotTuyenSinh').findById(dotTuyenSinhId);
    if (!dotTuyenSinh) {
      throw new Error('Đợt tuyển sinh không tồn tại');
    }

    // Bước 1: Lấy tất cả học sinh đã được tư vấn hoàn tất (có 3 trạng thái kết thúc)
    const hocSinhDaTuVanHoanTat = await PhanCongTuVan.find({
      TrangThaiGoi: { $in: ["Quan tâm", "Không quan tâm", "Sai số"] }
    }).distinct('HocSinh');

    // Bước 2: Lấy học sinh đã được phân công trong đợt hiện tại
    const hocSinhDaPhanCongDotNay = await PhanCongTuVan.find({
      DoanDuLieu: { 
        $in: await DoanDuLieu.find({ DotTuyenSinh: dotTuyenSinhId }).distinct('_id')
      }
    }).distinct('HocSinh');

    // Bước 3: Xây dựng điều kiện lọc
    const filter = {
      _id: { 
        $nin: [
          ...hocSinhDaTuVanHoanTat,  // Loại học sinh đã tư vấn xong
          ...hocSinhDaPhanCongDotNay  // Loại học sinh đã phân công trong đợt này
        ]
      }
    };

    // Lọc theo trường/tỉnh
    let truongIds = [];
    if (selectedTinh) {
      const truongsInTinh = await TruongTHPT.find({ T_diaChi: selectedTinh })
        .select('_id')
        .lean();
      truongIds = truongsInTinh.map(t => String(t._id));
    }

    if (selectedTruong) {
      const selectedTruongStr = String(selectedTruong);
      if (truongIds.length > 0 && !truongIds.includes(selectedTruongStr)) {
        throw new Error('Trường đã chọn không thuộc tỉnh đã chọn');
      }
      filter.TruongTHPT = selectedTruong;
    } else if (truongIds.length > 0) {
      filter.TruongTHPT = { $in: truongIds };
    }

    // Lọc theo trình độ
    if (selectedTrinhDo && selectedTrinhDo !== 'Tất cả') {
      filter.TrinhDo = selectedTrinhDo;
    }

    // Lấy danh sách học sinh phù hợp
    const hocSinhs = await ThongTinTuVan.find(filter)
      .populate('TruongTHPT', 'T_tenTruong T_diaChi')
      .lean();

    if (!hocSinhs || hocSinhs.length === 0) {
      throw new Error('Không có học sinh nào phù hợp với điều kiện lọc hoặc tất cả đã được tư vấn');
    }

    // Tính số đoạn
    const soDoan = Math.ceil(hocSinhs.length / soHocSinhMoiDoan);
    const doanDuLieus = [];

    // Tạo mã đoạn tự động
    const lastDoan = await DoanDuLieu.findOne()
      .sort({ MaDoan: -1 })
      .select('MaDoan')
      .lean();

    let nextNumber = 1;
    if (lastDoan && lastDoan.MaDoan) {
      const match = String(lastDoan.MaDoan).match(/\d+$/);
      if (match) {
        nextNumber = parseInt(match[0], 10) + 1;
      }
    }

    // Chia học sinh thành các đoạn
    for (let i = 0; i < soDoan; i++) {
      const start = i * soHocSinhMoiDoan;
      const end = Math.min(start + soHocSinhMoiDoan, hocSinhs.length);
      const hocSinhsInDoan = hocSinhs.slice(start, end);

      // Lấy thông tin trường từ học sinh đầu tiên
      let truongInfo = null;
      if (hocSinhsInDoan.length > 0 && hocSinhsInDoan[0].TruongTHPT) {
        const t = hocSinhsInDoan[0].TruongTHPT;
        if (typeof t === 'object' && t !== null) {
          truongInfo = t;
        }
      }

      const maDoan = `D${dotTuyenSinh.DotSo}-PQ${String(nextNumber).padStart(3, '0')}`;
      nextNumber++;

      const newDoan = new DoanDuLieu({
        MaDoan: maDoan,
        TenDoan: `Đoạn ${maDoan}`,
        TruongTHPT: truongInfo ? (truongInfo._id || truongInfo) : null,
        DotTuyenSinh: dotTuyenSinhId,
        TrinhDo: selectedTrinhDo || 'Tất cả',
        SoHocSinh: hocSinhsInDoan.length,
        TrangThai: 'Chưa phân công',
        NgayTao: new Date()
      });

      await newDoan.save();

      // Tạo bản ghi phân công với trạng thái "Chưa gọi"
      const phanCongs = hocSinhsInDoan.map(hs => ({
        HocSinh: hs._id,
        CanBo: null, // Chưa có cán bộ
        DoanDuLieu: newDoan._id,
        TrangThaiGoi: 'Chưa gọi',
        NguoiPhanCong: null // Sẽ cập nhật khi phân công cán bộ
      }));

      await PhanCongTuVan.insertMany(phanCongs);
      doanDuLieus.push(newDoan);
    }

    return doanDuLieus;

  } catch (err) {
    console.error('Lỗi khi phân đoạn tự động:', err);
    throw err;
  }
}

async function getDanhSachDoan(dotTuyenSinhId = null) {
  try {
    const filter = dotTuyenSinhId ? { DotTuyenSinh: dotTuyenSinhId } : {};

    const doans = await DoanDuLieu.find(filter)
      .populate('TruongTHPT', 'T_tenTruong T_diaChi')
      .populate('DotTuyenSinh', 'DotSo TenDot')
      .sort({ NgayTao: -1 })
      .lean();

    // Lấy thông tin cán bộ từ PhanCongTuVan
    const results = await Promise.all(
      doans.map(async (d) => {
        // Lấy cán bộ phụ trách (lấy từ PhanCongTuVan)
        const phanCong = await PhanCongTuVan.findOne({ DoanDuLieu: d._id })
          .populate('CanBo', 'CBT_hoTen CBT_soDienThoai')
          .lean();

        // Lấy danh sách học sinh
        const danhSachHocSinh = await PhanCongTuVan.find({ DoanDuLieu: d._id })
          .populate('HocSinh', 'HoTen SoDienThoai Email TrinhDo')
          .lean();

        const truong =
          d.TruongTHPT && d.TruongTHPT.T_tenTruong
            ? d.TruongTHPT.T_tenTruong
            : 'Chưa có thông tin';

        const canBo =
          phanCong && phanCong.CanBo && phanCong.CanBo.CBT_hoTen
            ? phanCong.CanBo.CBT_hoTen
            : null;

        return {
          id: d._id,
          maDoan: d.MaDoan,
          tenTruong: truong,
          dotTuyenSinh:
            d.DotTuyenSinh && d.DotTuyenSinh.DotSo
              ? 'Đợt ' + d.DotTuyenSinh.DotSo
              : 'Chưa xác định',
          dotSo:
            d.DotTuyenSinh && typeof d.DotTuyenSinh.DotSo !== 'undefined'
              ? d.DotTuyenSinh.DotSo
              : null,
          trinhDo: d.TrinhDo,
          soHocSinh: d.SoHocSinh,
          canBoPhuTrach: canBo,
          trangThai: d.TrangThai,
          danhSachHocSinh: danhSachHocSinh.map(function (pc) {
            const hocSinh = pc.HocSinh ? pc.HocSinh : {};
            return {
              hoTen: hocSinh.HoTen ? hocSinh.HoTen : '',
              soDienThoai: hocSinh.SoDienThoai ? hocSinh.SoDienThoai : '',
              email: hocSinh.Email ? hocSinh.Email : '',
              trinhDo: hocSinh.TrinhDo ? hocSinh.TrinhDo : '',
            };
          }),
        };
      })
    );

    return results;
  } catch (err) {
    console.error('Lỗi khi lấy danh sách đoạn dữ liệu:', err);
    throw err;
  }
}


async function phanCongCanBo(doanId, canBoId, nguoiPhanCongId) {
  try {
    const doan = await DoanDuLieu.findById(doanId);
    if (!doan) {
      throw new Error('Không tìm thấy đoạn dữ liệu');
    }

    // Kiểm tra xem đoạn đã được phân công chưa
    const daPhanCong = await PhanCongTuVan.findOne({
      DoanDuLieu: doanId,
      CanBo: { $ne: null }
    });

    if (daPhanCong) {
      throw new Error('Đoạn này đã được phân công cán bộ rồi');
    }

    const canbo = await CanBoTuyenSinh.findById(canBoId);
    if (!canbo) {
      throw new Error('Không tìm thấy cán bộ tuyển sinh');
    }

    // Kiểm tra quota
    const soHocSinhDangPhuTrach = await PhanCongTuVan.countDocuments({
      CanBo: canBoId
    });

    const soHocSinhSauPhanCong = soHocSinhDangPhuTrach + doan.SoHocSinh;
    if (soHocSinhSauPhanCong > canbo.CBT_soHocSinhToiDa) {
      throw new Error(
        'Cán bộ ' + canbo.CBT_hoTen + ' không đủ quota! ' +
        'Hiện tại: ' + soHocSinhDangPhuTrach + '/' + canbo.CBT_soHocSinhToiDa + ', ' +
        'cần thêm ' + doan.SoHocSinh + ' học sinh'
      );
    }

    // Cập nhật đoạn dữ liệu
    doan.TrangThai = 'Đã phân công';
    await doan.save();

    // Cập nhật các bản ghi PhanCongTuVan
    await PhanCongTuVan.updateMany(
      { DoanDuLieu: doanId },
      {
        CanBo: canBoId,
        NguoiPhanCong: nguoiPhanCongId,
        NgayPhanCong: new Date()
      }
    );

    // Lấy lại thông tin đoạn đã cập nhật
    const updatedDoan = await DoanDuLieu.findById(doanId)
      .populate('TruongTHPT', 'T_tenTruong')
      .lean();

    const tenTruong =
      updatedDoan.TruongTHPT && updatedDoan.TruongTHPT.T_tenTruong
        ? updatedDoan.TruongTHPT.T_tenTruong
        : '';

    return {
      id: updatedDoan._id,
      maDoan: updatedDoan.MaDoan,
      tenTruong: tenTruong,
      trinhDo: updatedDoan.TrinhDo,
      soHocSinh: updatedDoan.SoHocSinh,
      canBoPhuTrach: canbo.CBT_hoTen,
      trangThai: updatedDoan.TrangThai
    };

  } catch (err) {
    console.error('Lỗi khi phân công cán bộ:', err);
    throw err;
  }
}


async function getChiTietDoan(doanId) {
  try {
    const doan = await DoanDuLieu.findById(doanId)
      .populate('TruongTHPT', 'T_tenTruong T_diaChi')
      .populate('DotTuyenSinh', 'DotSo TenDot')
      .lean();

    if (!doan) {
      throw new Error('Không tìm thấy đoạn dữ liệu');
    }

    // Lấy cán bộ phụ trách
    const phanCong = await PhanCongTuVan.findOne({ DoanDuLieu: doanId })
      .populate('CanBo', 'CBT_hoTen CBT_soDienThoai CBT_email')
      .lean();

    // Lấy danh sách học sinh
    const danhSachPhanCong = await PhanCongTuVan.find({ DoanDuLieu: doanId })
      .populate('HocSinh', 'HoTen SoDienThoai Email TrinhDo')
      .lean();

    const truong = doan.TruongTHPT && doan.TruongTHPT.T_tenTruong
      ? doan.TruongTHPT.T_tenTruong
      : 'Chưa có thông tin';

    const diaChiTruong = doan.TruongTHPT && doan.TruongTHPT.T_diaChi
      ? doan.TruongTHPT.T_diaChi
      : '';

    const dotTuyenSinh =
      doan.DotTuyenSinh && typeof doan.DotTuyenSinh.DotSo !== 'undefined'
        ? 'Đợt ' + doan.DotTuyenSinh.DotSo
        : 'Chưa xác định';

    const canBoPhuTrach =
      phanCong && phanCong.CanBo
        ? {
            hoTen: phanCong.CanBo.CBT_hoTen,
            soDienThoai: phanCong.CanBo.CBT_soDienThoai,
            email: phanCong.CanBo.CBT_email
          }
        : null;

    const danhSachHocSinh = danhSachPhanCong.map(function (pc) {
      const hs = pc.HocSinh ? pc.HocSinh : {};
      return {
        hoTen: hs.HoTen ? hs.HoTen : '',
        soDienThoai: hs.SoDienThoai ? hs.SoDienThoai : '',
        email: hs.Email ? hs.Email : '',
        trinhDo: hs.TrinhDo ? hs.TrinhDo : ''
      };
    });

    return {
      id: doan._id,
      maDoan: doan.MaDoan,
      tenTruong: truong,
      diaChiTruong: diaChiTruong,
      dotTuyenSinh: dotTuyenSinh,
      trinhDo: doan.TrinhDo,
      soHocSinh: doan.SoHocSinh,
      trangThai: doan.TrangThai,
      canBoPhuTrach: canBoPhuTrach,
      danhSachHocSinh: danhSachHocSinh,
      ngayTao: doan.NgayTao
    };

  } catch (err) {
    console.error('Lỗi khi lấy chi tiết đoạn:', err);
    throw err;
  }
}


async function xoaDoan(doanId) {
  try {
    const doan = await DoanDuLieu.findById(doanId);
    
    if (!doan) {
      throw new Error('Không tìm thấy đoạn dữ liệu');
    }

    // Xóa các bản ghi phân công liên quan
    await PhanCongTuVan.deleteMany({
      DoanDuLieu: doanId
    });

    // Xóa đoạn dữ liệu
    await DoanDuLieu.findByIdAndDelete(doanId);

    return { deletedId: doanId };

  } catch (err) {
    console.error('Lỗi khi xóa đoạn:', err);
    throw err;
  }
}

async function getDanhSachTinh() {
  try {
    const truongs = await TruongTHPT.find()
      .select('T_diaChi')
      .lean();
    
    // Lọc lấy danh sách tỉnh duy nhất
    const tinhSet = new Set();
    truongs.forEach(t => {
      if (t.T_diaChi) {
        tinhSet.add(t.T_diaChi);
      }
    });
    
    return Array.from(tinhSet).sort();
  } catch (err) {
    console.error('Lỗi khi lấy danh sách tỉnh:', err);
    throw err;
  }
}

async function getDotTuyenSinh() {
  try {
    const dots = await mongoose.model('DotTuyenSinh').find()
      .sort({ DotSo: 1 })
      .lean();
    
    return dots.map(d => ({
      id: d._id,
      dotSo: d.DotSo,
      tenDot: d.TenDot,
      thoiGianBatDau: d.ThoiGianBatDau,  
      thoiGianKetThuc: d.ThoiGianKetThuc,
      trangThai: d.TrangThai
    }));
  } catch (err) {
    console.error('Lỗi khi lấy danh sách đợt tuyển sinh:', err);
    throw err;
  }
}

async function createDotTuyenSinh(dotSo, tenDot, thoiGianBatDau, thoiGianKetThuc) {
  try {
    // Kiểm tra đợt số đã tồn tại chưa
    const existing = await mongoose.model('DotTuyenSinh').findOne({ DotSo: dotSo });
    if (existing) {
      throw new Error(`Đợt ${dotSo} đã tồn tại`);
    }

    const newDot = new (mongoose.model('DotTuyenSinh'))({
      DotSo: dotSo,
      TenDot: tenDot,
      ThoiGianBatDau: thoiGianBatDau,
      ThoiGianKetThuc: thoiGianKetThuc,
      TrangThai: 'Chưa bắt đầu'
    });

    await newDot.save();

    return {
      id: newDot._id,
      dotSo: newDot.DotSo,
      tenDot: newDot.TenDot,
      thoiGianBatDau: newDot.ThoiGianBatDau,
      thoiGianKetThuc: newDot.ThoiGianKetThuc,
      trangThai: newDot.TrangThai
    };
  } catch (err) {
    console.error('Lỗi khi tạo đợt tuyển sinh:', err);
    throw err;
  }
}

async function updateDotTuyenSinh(id, data) {
  try {
    const dot = await mongoose.model('DotTuyenSinh').findById(id);
    if (!dot) {
      throw new Error('Không tìm thấy đợt tuyển sinh');
    }

    // Kiểm tra nếu thay đổi DotSo, phải đảm bảo không trùng
    if (data.dotSo && data.dotSo !== dot.DotSo) {
      const existing = await mongoose.model('DotTuyenSinh').findOne({ 
        DotSo: data.dotSo,
        _id: { $ne: id }
      });
      if (existing) {
        throw new Error(`Đợt ${data.dotSo} đã tồn tại`);
      }
      dot.DotSo = data.dotSo;
    }

    if (data.tenDot) dot.TenDot = data.tenDot;
    if (data.thoiGianBatDau) dot.ThoiGianBatDau = data.thoiGianBatDau;
    if (data.thoiGianKetThuc) dot.ThoiGianKetThuc = data.thoiGianKetThuc;
    if (data.trangThai) dot.TrangThai = data.trangThai;

    await dot.save();

    return {
      id: dot._id,
      dotSo: dot.DotSo,
      tenDot: dot.TenDot,
      thoiGianBatDau: dot.ThoiGianBatDau,
      thoiGianKetThuc: dot.ThoiGianKetThuc,
      trangThai: dot.TrangThai
    };
  } catch (err) {
    console.error('Lỗi khi cập nhật đợt tuyển sinh:', err);
    throw err;
  }
}

async function deleteDotTuyenSinh(id) {
  try {
    const dot = await mongoose.model('DotTuyenSinh').findById(id);
    if (!dot) {
      throw new Error('Không tìm thấy đợt tuyển sinh');
    }

    // Kiểm tra xem đợt có đoạn dữ liệu nào không
    const doanCount = await DoanDuLieu.countDocuments({ DotTuyenSinh: id });
    if (doanCount > 0) {
      throw new Error(`Không thể xóa đợt ${dot.DotSo} vì đã có ${doanCount} đoạn dữ liệu liên kết`);
    }

    await mongoose.model('DotTuyenSinh').findByIdAndDelete(id);

    return { deletedId: id, dotSo: dot.DotSo };
  } catch (err) {
    console.error('Lỗi khi xóa đợt tuyển sinh:', err);
    throw err;
  }
}

async function getDotTuyenSinhHienTai() {
  try {
    const now = new Date();
    
    // Tìm đợt đang diễn ra
    let dot = await mongoose.model('DotTuyenSinh').findOne({
      TrangThai: 'Đang diễn ra'
    }).lean();

    // Nếu không có, tìm đợt gần nhất chưa kết thúc
    if (!dot) {
      dot = await mongoose.model('DotTuyenSinh').findOne({
        TrangThai: { $ne: 'Đã kết thúc' }
      }).sort({ DotSo: -1 }).lean();
    }

    if (!dot) {
      return null;
    }

    return {
      id: dot._id,
      dotSo: dot.DotSo,
      tenDot: dot.TenDot,
      thoiGianBatDau: dot.ThoiGianBatDau,
      thoiGianKetThuc: dot.ThoiGianKetThuc,
      trangThai: dot.TrangThai
    };
  } catch (err) {
    console.error('Lỗi khi lấy đợt tuyển sinh hiện tại:', err);
    throw err;
  }
}

//Admin thống kê
async function getRegistrationStats() {
  try {
    // Lấy tất cả học sinh đã đăng ký, chỉ cần createdAt
    const students = await ThongTinTuVan.find()
      .select('createdAt')
      .lean();
    
    // Trả về danh sách với ngày tạo
    return students.map(s => ({
      date: s.createdAt
    }));
  } catch (err) {
    console.error('Lỗi khi lấy thống kê đăng ký:', err);
    throw err;
  }
}

//Huyen
async function getAllAdmissions() {
  try {
    // ✅ Lấy toàn bộ danh sách hồ sơ, kèm tên trường
    const admissions = await HoSoTuyenSinh.find()
      .populate("TruongTHPT")
      .sort({ createdAt: -1 }); // sắp xếp hồ sơ mới nhất lên đầu
    return admissions;
  } catch (err) {
    console.error("❌ Lỗi khi lấy danh sách hồ sơ:", err);
    throw err;
  }
}

async function getAdmissionById(id) {
  try {
    const admission = await HoSoTuyenSinh.findById(id)
      .populate("TruongTHPT");
    return admission;
  } catch (err) {
    console.error("❌ Lỗi khi lấy chi tiết hồ sơ:", err);
    throw err;
  }
}

// 🟢 Get all consultation info
async function getAllConsultations() {
  try {
    const consultations = await ThongTinTuVan.find().sort({ createdAt: -1 });
    return consultations;
  } catch (err) {
    console.error("❌ Error in thongTinTuVanService.getAllConsultations:", err);
    throw err;
  }
}

// 🟢 Get consultation info by ID
async function getConsultationById(id) {
  try {
    const consultation = await ThongTinTuVan.findById(id);
    return consultation;
  } catch (err) {
    console.error("❌ Error in thongTinTuVanService.getConsultationById:", err);
    throw err;
  }
}

//


//new



//


/**
 * Lấy danh sách cuộc gọi theo lần và cán bộ
 * Logic:
 * - Lần 1: Học sinh được phân công + chưa có cuộc gọi nào
 * - Lần n (n>1): Chỉ hiện học sinh có lần n-1 với kết quả "Không bắt máy" hoặc "Hẹn gọi lại"
 */
async function layCuocGoiTheoLanVaCanBo(lanGoi, canBoId) {
  try {
    lanGoi = Number(lanGoi);

    if (!mongoose.Types.ObjectId.isValid(canBoId)) {
      throw new Error("ID cán bộ không hợp lệ");
    }

    const canBoObjectId = new mongoose.Types.ObjectId(canBoId);

    // console.log(`🔍 Lấy cuộc gọi lần ${lanGoi} cho cán bộ:`, canBoId);

    // ═══════════════ LẦN 1 ═══════════════
    if (lanGoi === 1) {
      // 1. Lấy tất cả học sinh được phân công cho cán bộ này
      const hocSinhPhanCong = await ThongTinTuVan.find({
        TTV_daPhanCong: true,
        TTV_canBoPhuTrach: canBoObjectId,
      })
        .populate("TruongTHPT", "T_tenTruong")
        .lean();

      // console.log("📊 Tổng học sinh được phân công:", hocSinhPhanCong.length);

      if (hocSinhPhanCong.length === 0) {
        return { success: true, data: [] };
      }

      // 2. Lấy danh sách học sinh đã có cuộc gọi
      const hocSinhDaCoGoi = await CuocGoi.distinct("thongTinTuVan");

      // 3. Lọc ra học sinh chưa có cuộc gọi nào
      const hocSinhChuaGoi = hocSinhPhanCong.filter(
        (hs) => !hocSinhDaCoGoi.some((id) => id.equals(hs._id))
      );

      // console.log("📊 Học sinh chưa có cuộc gọi:", hocSinhChuaGoi.length);

      // 4. Tạo bản ghi cuộc gọi lần 1 cho những học sinh chưa có
      if (hocSinhChuaGoi.length > 0) {
        const cuocGoiMoi = hocSinhChuaGoi.map((hs) => ({
          thongTinTuVan: hs._id,
          canBo: canBoObjectId,
          lanGoi: 1,
          ketQua: "Chưa gọi",
          ketThucLienLac: false,
        }));

        await CuocGoi.insertMany(cuocGoiMoi, { ordered: false });
        console.log("✅ Đã tạo", cuocGoiMoi.length, "bản ghi cuộc gọi lần 1");
      }

      // 5. Lấy tất cả cuộc gọi lần 1 của học sinh được phân công cho cán bộ
      const dsHocSinhIds = hocSinhPhanCong.map((hs) => hs._id);

      const cuocGoiLan1 = await CuocGoi.find({
        lanGoi: 1,
        thongTinTuVan: { $in: dsHocSinhIds },
      })
        .populate({
          path: "thongTinTuVan",
          populate: { path: "TruongTHPT", select: "T_tenTruong" },
        })
        .populate("canBo", "hoTen email")
        .sort({ createdAt: -1 })
        .lean();

      return { success: true, data: cuocGoiLan1 };
    }

    // ═══════════════ LẦN 2-5 ═══════════════
    else {
      // 1. Lấy học sinh được phân công cho cán bộ
      const hocSinhPhanCong = await ThongTinTuVan.find({
        TTV_daPhanCong: true,
        TTV_canBoPhuTrach: canBoObjectId,
      }).lean();

      const dsHocSinhIds = hocSinhPhanCong.map((hs) => hs._id);

      // 2. Lấy cuộc gọi lần trước (n-1) với điều kiện: "Không bắt máy" hoặc "Hẹn gọi lại"
      const cuocGoiLanTruoc = await CuocGoi.find({
        lanGoi: lanGoi - 1,
        thongTinTuVan: { $in: dsHocSinhIds },
        ketQua: { $in: ["Không bắt máy", "Hẹn gọi lại"] },
      }).lean();

      // console.log(`📊 Cuộc gọi lần ${lanGoi - 1} cần gọi lại:`, cuocGoiLanTruoc.length);

      if (cuocGoiLanTruoc.length === 0) {
        return { success: true, data: [] };
      }

      // 3. Tạo cuộc gọi lần n cho những học sinh cần gọi lại
      const dsThongTinIds = cuocGoiLanTruoc.map((cg) => cg.thongTinTuVan);

      // Kiểm tra xem đã có cuộc gọi lần n chưa
      const cuocGoiLanNCoDung = await CuocGoi.find({
        lanGoi: lanGoi,
        thongTinTuVan: { $in: dsThongTinIds },
      });

      // Chỉ tạo mới nếu chưa tồn tại
      const idsCanTao = dsThongTinIds.filter(
        (id) => !cuocGoiLanNCoDung.some((cg) => cg.thongTinTuVan.equals(id))
      );

      if (idsCanTao.length > 0) {
        const cuocGoiMoi = idsCanTao.map((ttId) => ({
          thongTinTuVan: ttId,
          canBo: canBoObjectId,
          lanGoi: lanGoi,
          ketQua: "Chưa gọi",
          ketThucLienLac: false,
        }));

        await CuocGoi.insertMany(cuocGoiMoi, { ordered: false });
        console.log(`✅ Đã tạo ${cuocGoiMoi.length} bản ghi cuộc gọi lần ${lanGoi}`);
      }

      // 4. Lấy tất cả cuộc gọi lần n
      const cuocGoiLanN = await CuocGoi.find({
        lanGoi: lanGoi,
        thongTinTuVan: { $in: dsHocSinhIds },
      })
        .populate({
          path: "thongTinTuVan",
          populate: { path: "TruongTHPT", select: "T_tenTruong" },
        })
        .populate("canBo", "hoTen email")
        .sort({ createdAt: -1 })
        .lean();

      // 5. Gắn kết quả lần trước
      const mapKetQuaTruoc = new Map(
        cuocGoiLanTruoc.map((cg) => [cg.thongTinTuVan.toString(), cg.ketQua])
      );

      const result = cuocGoiLanN.map((cg) => ({
        ...cg,
        ketQuaLanTruoc: mapKetQuaTruoc.get(cg.thongTinTuVan._id.toString()) || "—",
      }));

      return { success: true, data: result };
    }
  } catch (error) {
    console.error("❌ Lỗi trong layCuocGoiTheoLanVaCanBo:", error.message);
    throw error;
  }
}

/**
 * Cập nhật kết quả cuộc gọi
 */
async function capNhatKetQuaCuocGoi(id, { ketQua, canBo }) {
  try {
    // Xác định xem có kết thúc liên lạc không
    const ketThucLienLac = ["Sai số", "Quan tâm", "Không quan tâm"].includes(ketQua);

    const updated = await CuocGoi.findByIdAndUpdate(
      id,
      {
        ketQua,
        canBo,
        ketThucLienLac,
        thoiGianGoi: new Date(),
      },
      { new: true }
    )
      .populate({
        path: "thongTinTuVan",
        populate: { path: "TruongTHPT", select: "T_tenTruong" },
      })
      .populate("canBo", "hoTen email");

    if (!updated) {
      throw new Error("Không tìm thấy cuộc gọi");
    }

    console.log("✅ Đã cập nhật kết quả cuộc gọi:", updated._id);
    return updated;
  } catch (error) {
    console.error("❌ Lỗi cập nhật kết quả:", error.message);
    throw error;
  }
}

/**
 * Lấy lịch sử cuộc gọi của một học sinh
 */
async function layCuocGoiTheoHocVien(thongTinTuVanId) {
  return await CuocGoi.find({ thongTinTuVan: thongTinTuVanId })
    .populate("canBo", "hoTen email")
    .sort({ lanGoi: 1 })
    .lean();
}

async function TK_CB_trangThaiTuVan(canBoId) {
  try {
    const result = await CuocGoi.aggregate([
      {
        $match: { canBo: new mongoose.Types.ObjectId(canBoId) },
      },
      {
        $group: {
          _id: "$ketQua",
          soLuong: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          ketQua: "$_id",
          soLuong: 1,
        },
      },
      {
        $sort: { soLuong: -1 },
      },
    ]);

    const tong = result.reduce((sum, item) => sum + item.soLuong, 0);

    return { canBoId, thongKeKetQua: result, tong };
  } catch (error) {
    console.error("Lỗi thống kê:", error);
    throw error;
  }
}


//
async function getConsultationsByOfficer(canBoId) {
  try {
    if (!mongoose.Types.ObjectId.isValid(canBoId)) {
      throw new Error("ID cán bộ không hợp lệ");
    }

    const canBoObjectId = new mongoose.Types.ObjectId(canBoId);

    // ✅ Lấy danh sách học sinh đã được phân công cho cán bộ này
    const consultations = await ThongTinTuVan.find({
      TTV_daPhanCong: true,
      TTV_canBoPhuTrach: canBoObjectId,
    })
      .populate("TruongTHPT", "T_tenTruong")
      .sort({ createdAt: -1 })
      .lean();

    // ✅ Gắn thông tin cuộc gọi gần nhất cho từng học sinh
    const results = await Promise.all(
      consultations.map(async (item) => {
        const latestCall = await CuocGoi.findOne({ thongTinTuVan: item._id })
          .sort({ lanGoi: -1 })
          .lean();

        return {
          _id: item._id,
          HoTen: item.HoTen,
          Email: item.Email,
          SoDienThoai: item.SoDienThoai,
          TrinhDo: item.TrinhDo,
          TruongTHPT:
            item.TruongTHPT && item.TruongTHPT.T_tenTruong
              ? item.TruongTHPT.T_tenTruong
              : "—",
          ketQua: latestCall && latestCall.ketQua ? latestCall.ketQua : "Chưa gọi",
          lanGoi: latestCall && latestCall.lanGoi ? latestCall.lanGoi : 0,
          createdAt: item.createdAt,
        };
      })
    );

    return results;
  } catch (error) {
    console.error("❌ Lỗi trong admissionService.getConsultationsByOfficer:", error);
    throw error;
  }
}

// ======================
// 🔹 Helper functions
// ======================

// ✅ Lấy khoảng thời gian theo quý
function getQuarterDateRange(quy) {
  const year = 2025;
  let startMonth, endMonth;

  switch (parseInt(quy)) {
    case 1:
      startMonth = 0;
      endMonth = 2;
      break;
    case 2:
      startMonth = 3;
      endMonth = 5;
      break;
    case 3:
      startMonth = 6;
      endMonth = 8;
      break;
    case 4:
      startMonth = 9;
      endMonth = 11;
      break;
    default:
      startMonth = 0;
      endMonth = 2;
  }

  const startDate = new Date(year, startMonth, 1);
  const endDate = new Date(year, endMonth + 1, 0, 23, 59, 59);

  return { startDate, endDate };
}

// ✅ Chia khoảng thời gian thành 6 tuần
function getWeeksInRange(startDate, endDate) {
  const weeks = [];
  const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
  const daysPerWeek = Math.ceil(totalDays / 6);

  for (let i = 0; i < 6; i++) {
    const weekStart = new Date(startDate);
    weekStart.setDate(startDate.getDate() + i * daysPerWeek);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + daysPerWeek - 1);
    weekEnd.setHours(23, 59, 59);

    if (weekEnd > endDate) {
      weekEnd.setTime(endDate.getTime());
    }

    weeks.push({ start: weekStart, end: weekEnd });
  }

  return weeks;
}

// ======================
// 🔹 Main service functions
// ======================

// ✅ 1. Thống kê tổng quan
async function getTongQuan(canBoId, quy) {
  try {
    if (!mongoose.Types.ObjectId.isValid(canBoId)) {
      throw new Error("ID cán bộ không hợp lệ");
    }

    const canBoObjectId = new mongoose.Types.ObjectId(canBoId);
    const { startDate, endDate } = getQuarterDateRange(quy);

    const consultations = await ThongTinTuVan.find({
      TTV_daPhanCong: true,
      TTV_canBoPhuTrach: canBoObjectId,
    })
      .select("_id")
      .lean();

    const tongLienHe = consultations.length;
    const consultationIds = consultations.map((item) => item._id);

    if (consultationIds.length === 0) {
      return {
        success: true,
        data: {
          tongLienHe: 0,
          khongBatMay: 0,
          saiSo: 0,
          henGoiLai: 0,
          quanTam: 0,
          khongQuanTam: 0,
          chuaGoi: 0,
        },
      };
    }

    const results = await Promise.all(
      consultationIds.map(async (id) => {
        const latestCall = await CuocGoi.findOne({
          thongTinTuVan: id,
          thoiGianGoi: { $gte: startDate, $lte: endDate },
        })
          .sort({ lanGoi: -1, thoiGianGoi: -1 })
          .lean();

        return latestCall ? latestCall.ketQua : "Chưa gọi";
      })
    );

    const stats = {
      khongBatMay: 0,
      saiSo: 0,
      henGoiLai: 0,
      quanTam: 0,
      khongQuanTam: 0,
      chuaGoi: 0,
    };

    results.forEach((ketQua) => {
      switch (ketQua) {
        case "Không bắt máy":
          stats.khongBatMay++;
          break;
        case "Sai số":
          stats.saiSo++;
          break;
        case "Hẹn gọi lại":
          stats.henGoiLai++;
          break;
        case "Quan tâm":
          stats.quanTam++;
          break;
        case "Không quan tâm":
          stats.khongQuanTam++;
          break;
        case "Chưa gọi":
          stats.chuaGoi++;
          break;
      }
    });

    return { success: true, data: { tongLienHe, ...stats } };
  } catch (error) {
    console.error("❌ Lỗi trong getTongQuan:", error);
    throw error;
  }
}

// ✅ 2. Xu hướng theo thời gian (6 tuần)
async function getXuHuong(canBoId, quy) {
  try {
    if (!mongoose.Types.ObjectId.isValid(canBoId)) {
      throw new Error("ID cán bộ không hợp lệ");
    }

    const canBoObjectId = new mongoose.Types.ObjectId(canBoId);
    const { startDate, endDate } = getQuarterDateRange(quy);
    const weeks = getWeeksInRange(startDate, endDate);

    const consultations = await ThongTinTuVan.find({
      TTV_daPhanCong: true,
      TTV_canBoPhuTrach: canBoObjectId,
    })
      .select("_id")
      .lean();

    const consultationIds = consultations.map((item) => item._id);

    const xuHuongData = { labels: [], daGoi: [], quanTam: [] };

    for (let i = 0; i < weeks.length; i++) {
      const week = weeks[i];
      xuHuongData.labels.push(`Tuần ${i + 1}`);

      const daGoiCount = await CuocGoi.countDocuments({
        thongTinTuVan: { $in: consultationIds },
        canBo: canBoObjectId,
        thoiGianGoi: { $gte: week.start, $lte: week.end },
        ketQua: { $ne: "Chưa gọi" },
      });

      const quanTamCount = await CuocGoi.countDocuments({
        thongTinTuVan: { $in: consultationIds },
        canBo: canBoObjectId,
        thoiGianGoi: { $gte: week.start, $lte: week.end },
        ketQua: "Quan tâm",
      });

      xuHuongData.daGoi.push(daGoiCount);
      xuHuongData.quanTam.push(quanTamCount);
    }

    return { success: true, data: xuHuongData };
  } catch (error) {
    console.error("❌ Lỗi trong getXuHuong:", error);
    throw error;
  }
}

// ✅ 3. Thống kê chi tiết
async function getThongKeChiTiet(canBoId, quy) {
  try {
    const [tongQuan, xuHuong] = await Promise.all([
      getTongQuan(canBoId, quy),
      getXuHuong(canBoId, quy),
    ]);

    return {
      success: true,
      data: {
        tongQuan: tongQuan.data,
        xuHuong: xuHuong.data,
      },
    };
  } catch (error) {
    console.error("❌ Lỗi trong getThongKeChiTiet:", error);
    throw error;
  }
}

// ✅ 4. Danh sách học sinh theo trạng thái
async function getDanhSachTheoTrangThai(canBoId, trangThai, quy) {
  try {
    if (!mongoose.Types.ObjectId.isValid(canBoId)) {
      throw new Error("ID cán bộ không hợp lệ");
    }

    const canBoObjectId = new mongoose.Types.ObjectId(canBoId);
    const { startDate, endDate } = getQuarterDateRange(quy);

    const consultations = await ThongTinTuVan.find({
      TTV_daPhanCong: true,
      TTV_canBoPhuTrach: canBoObjectId,
    })
      .populate("TruongTHPT", "T_tenTruong")
      .lean();

    const results = await Promise.all(
      consultations.map(async (item) => {
        const latestCall = await CuocGoi.findOne({
          thongTinTuVan: item._id,
          thoiGianGoi: { $gte: startDate, $lte: endDate },
        })
          .sort({ lanGoi: -1, thoiGianGoi: -1 })
          .lean();

        const ketQua = latestCall ? latestCall.ketQua : "Chưa gọi";

        // Tránh optional chaining
        let tenTruong = "—";
        if (item.TruongTHPT && item.TruongTHPT.T_tenTruong) {
          tenTruong = item.TruongTHPT.T_tenTruong;
        }

        if (ketQua === trangThai) {
          return {
            _id: item._id,
            HoTen: item.HoTen,
            Email: item.Email,
            SoDienThoai: item.SoDienThoai,
            TrinhDo: item.TrinhDo,
            TruongTHPT: tenTruong,
            ketQua: ketQua,
            lanGoi: latestCall ? latestCall.lanGoi : 0,
            thoiGianGoi: latestCall ? latestCall.thoiGianGoi : null,
            createdAt: item.createdAt,
          };
        }
        return null;
      })
    );

    const filtered = results.filter(function (item) {
      return item !== null;
    });

    return { success: true, data: filtered, total: filtered.length };
  } catch (error) {
    console.error("❌ Lỗi trong getDanhSachTheoTrangThai:", error);
    throw error;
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
  // TK_CB_trangThaiTuVan,


  getConsultationsByOfficer,
  layCuocGoiTheoLanVaCanBo,
  capNhatKetQuaCuocGoi,
  layCuocGoiTheoHocVien,
  getTongQuan,
  getXuHuong,
  getThongKeChiTiet,
  getDanhSachTheoTrangThai,
};
