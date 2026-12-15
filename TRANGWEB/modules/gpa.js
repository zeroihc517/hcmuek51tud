// =========================================================================
// TRANGWEB/modules/gpa.js — BẢNG TÍNH ĐIỂM GPA, SONG NGÀNH & XUẤT EXCEL KẾT QUẢ HỌC TẬP
// =========================================================================

// 1. CƠ SỞ DỮ LIỆU CÁC MÔN HỌC MẪU (ĐÃ PHÂN CHIA NĂM HỌC VÀ HỌC KỲ)
const SYSTEM_COURSE_DATABASE = [
    { code: 'APMA1801', name: 'Đại số tuyến tính', credits: 2, type: 'cn_bb', namHoc: '2025-2026', hocKy: 'Học kì 1' },
    { code: 'APMA1804', name: 'Giải tích hàm một biến', credits: 3, type: 'cn_bb', namHoc: '2025-2026', hocKy: 'Học kì 1' },
    { code: 'APMA1806', name: 'Giải tích vector', credits: 2, type: 'cn_bb', namHoc: '2025-2026', hocKy: 'Học kì 1' },
    { code: 'COMP1010', name: 'Lập trình cơ bản', credits: 3, type: 'cn_bb', namHoc: '2025-2026', hocKy: 'Học kì 1' },
    { code: 'POLI1903', name: 'Pháp luật đại cương', credits: 2, type: 'mc_bb', namHoc: '2025-2026', hocKy: 'Học kì 1' },
    { code: 'POLI2001', name: 'Triết học Mác – Lênin', credits: 3, type: 'mc_bb', namHoc: '2025-2026', hocKy: 'Học kì 1' },
    { code: 'PSYC1001', name: 'Tâm lý học đại cương', credits: 2, type: 'mc_bb', namHoc: '2025-2026', hocKy: 'Học kì 1' },
    { code: 'PHYL2401', name: 'Giáo dục thể chất 1 (Thể dục - Điền kinh)', credits: 1, type: 'gdtc_bb', namHoc: '2025-2026', hocKy: 'Học kì 1' },
    { code: 'APMA1802', name: 'Không gian tuyến tính', credits: 2, type: 'cn_bb', namHoc: '2025-2026', hocKy: 'Học kì 2' },
    { code: 'APMA1805', name: '	Giải tích hàm nhiều biến', credits: 3, type: 'cn_bb', namHoc: '2025-2026', hocKy: 'Học kì 2' },
    { code: 'APMA1807', name: 'Hình học cao cấp hai chiều và ba chiều', credits: 2, type: 'cn_bb', namHoc: '2025-2026', hocKy: 'Học kì 2' },
    { code: 'COMP1013', name: 'Lập trình nâng cao', credits: 3, type: 'cn_bb', namHoc: '2025-2026', hocKy: 'Học kì 2' },
    { code: 'POLI2002', name: '	Kinh tế chính trị học Mác - Lênin', credits: 2, type: 'mc_bb', namHoc: '2025-2026', hocKy: 'Học kì 2' },
    { code: 'POLI2003', name: 'Chủ nghĩa xã hội khoa học', credits: 2, type: 'mc_bb', namHoc: '2025-2026', hocKy: 'Học kì 2' },
    { code: 'EDUC2801', name: 'Phương pháp học tập hiệu quả', credits: 2, type: 'mc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2' },
    { code: 'PSYC1493', name: 'Kỹ năng thích ứng và giải quyết vấn đề', credits: 2, type: 'mc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2' },
    { code: 'PHYL2402', name: 'Giáo dục Thể chất 2 - Bóng chuyền cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'PHYL2403', name: 'Giáo dục Thể chất 2 - Cầu lông cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'PHYL2404', name: 'Giáo dục Thể chất 2 - Đá cầu cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'PHYL2405', name: 'Giáo dục Thể chất 2 - Aerobic cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'PHYL2406', name: 'Giáo dục Thể chất 2 - Bơi lội cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'PHYL2407', name: 'Giáo dục Thể chất 2 - Bóng rổ cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'PHYL2408', name: 'Giáo dục Thể chất 2 - Bóng đá cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'PHYL2409', name: 'Giáo dục Thể chất 2 - Teakwondo cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'PHYL2410', name: 'Giáo dục Thể chất 2 - Khiêu vũ thể thao cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'APMA1803', name: 'Cấu trúc đại số và ứng dụng', credits: 2, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 1' },
    { code: 'COMP1016', name: 'Cấu trúc dữ liệu', credits: 3, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 1' },
    { code: 'COMP1017', name: 'Lập trình hướng đối tượng', credits: 3, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 1' },
    { code: 'MATH1417', name: 'Hình học vi phân', credits: 3, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 1' },
    { code: 'POLI2005', name: 'Tư tưởng Hồ Chí Minh', credits: 2, type: 'mc_bb', namHoc: '2026-2027', hocKy: 'Học kì 1' },
    { code: 'PSYC2801', name: 'Kỹ năng làm việc nhóm và tư duy sáng tạo', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1' },
    { code: 'EDUC1410', name: 'Giáo dục vì sự phát triển bền vững', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1' },
    { code: 'DOMS2801', name: 'Kỹ thuật chế biến món ăn đãi tiệc', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2802', name: 'Kỹ thuật làm bánh Âu', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2803', name: 'Kỹ thuật làm hoa giấy nhún', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2804', name: 'Kỹ thuật làm hoa giấy nhún 2', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2805', name: 'Kỹ thuật cắt may trang phục nữ thường ngày', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2806', name: 'Kỹ thuật cắt may đầm nữ căn bản', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2807', name: 'Kỹ thuật trang điểm ứng dụng', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2808', name: 'Kỹ thuật cắt tỉa rau củ trang trí món ăn', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2809', name: 'Kỹ thuật làm hoa từ vải voan', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2810', name: 'Kỹ thuật pha chế thức uống không cồn', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'PHYL2411', name: 'Giáo dục Thể chất 3 - Bóng chuyền nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'PHYL2412', name: 'Giáo dục Thể chất 3 - Cầu lông nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'PHYL2413', name: 'Giáo dục Thể chất 3 - Aerobic nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'PHYL2414', name: 'Giáo dục Thể chất 3 - Bóng rổ nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'PHYL2415', name: 'Giáo dục Thể chất 3 - Bơi lội nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'PHYL2416', name: 'Giáo dục Thể chất 3 - Đá cầu nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'PHYL2417', name: 'Giáo dục Thể chất 3 - Bóng đá nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'PHYL2418', name: 'Giáo dục Thể chất 3 - Teakwondo nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'PHYL2419', name: 'Giáo dục Thể chất 3 - Khiêu vũ thể thao nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'APMA1817', name: 'Toán rời rạc', credits: 2, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'COMP1314', name: 'Trí tuệ nhân tạo', credits: 3, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'COMP1804', name: 'Lập trình Python', credits: 3, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'MATH1413', name: 'Độ đo và tích phân', credits: 3, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'MATH1817', name: 'Phương trình vi phân và đạo hàm riêng', credits: 3, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'POLI2004', name: 'Lịch sử Đảng cộng sản Việt Nam', credits: 3, type: 'mc_bb', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'MILI2701', name: 'Đường lối quốc phòng và an ninh của Đảng Cộng sản Việt Nam', credits: 3, type: 'ngoai_le', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'MILI2702', name: 'Công tác quốc phòng và an ninh', credits: 2, type: 'ngoai_le', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'MILI2703', name: 'Quân sự chung', credits: 2, type: 'ngoai_le', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'MILI2704', name: 'Kỹ thuật chiến đấu bộ binh và chiến thuật', credits: 4, type: 'ngoai_le', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'APMA1818', name: 'Lý thuyết đồ thị', credits: 3, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 1' },
    { code: 'COMP1018', name: 'Cơ sở dữ liệu', credits: 3, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 1' },
    { code: 'COMP1712', name: 'Học máy', credits: 3, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 1' },
    { code: 'MATH1408', name: 'Lý thuyết tối ưu tuyến tính', credits: 3, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 1' },
    { code: 'MATH1703', name: 'Xác suất thống kê', credits: 2, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 1' },
    { code: 'MATH1816', name: 'Giải tích hàm', credits: 2, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 1' },
    { code: 'APMA1810', name: 'Mô hình thống kê', credits: 2, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 2' },
    { code: 'APMA1811', name: 'Thực hành nghề nghiệp', credits: 2, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 2' },
    { code: 'COMP1015', name: 'Nhập môn mạng máy tính', credits: 3, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 2' },
    { code: 'COMP1829', name: 'Quản lý công việc hiệu quả theo Agile', credits: 2, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 2' },
    { code: 'MATH1421', name: 'Đại cương về phương pháp tính', credits: 2, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 2' },
    { code: 'MATH1804', name: 'Lý thuyết tối ưu phi tuyến', credits: 2, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 2' },
    { code: 'PSYC2804', name: 'Phương pháp nghiên cứu khoa học', credits: 2, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 2' },
    { code: 'APMA1812', name: 'Thực hành nghề nghiệp 1', credits: 2, type: 'chuyen_nganh', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'COMP1313', name: 'Điện toán đám mây', credits: 3, type: 'chuyen_nganh', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'MATH1825', name: 'Nhập môn phân tích dữ liệu tôpô', credits: 2, type: 'chuyen_nganh', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'PSYC2803', name: '	Khởi nghiệp', credits: 2, type: 'mon_chung', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'APMA1808', name: 'Lý thuyết tối ưu đa mục tiêu', credits: 2, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'APMA1809', name: 'Lý thuyết hồi quy và ứng dụng', credits: 2, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'MATH1707', name: 'Xác suất thống kê nâng cao', credits: 2, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'COMP1315', name: 'Khai thác dữ liệu và ứng dụng', credits: 3, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'COMP1504', name: 'Thị giác máy tính và ứng dụng', credits: 3, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'COMP1715', name: 'Xử lý ngôn ngữ tự nhiên', credits: 3, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'APMA1813', name: 'Thực tập nghề nghiệp 2', credits: 6, type: 'chuyen_nganh', namHoc: '2028-2029', hocKy: 'Học kì 2' },
    { code: 'APMA1814', name: 'Khóa luận tốt nghiệp', credits: 6, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 2' },
    { code: 'APMA1815', name: 'Hồ sơ tốt nghiệp', credits: 3, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 2' },
    { code: 'APMA1816', name: 'Sản phẩm nghiên cứu', credits: 3, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 2' },
];

let currentFilteredSysCourses = [];

// ==========================================
// TÍNH NĂNG TÍNH ĐIỂM GPA (BẢN CHUẨN CUỐI CÙNG)
// ==========================================
let myGPADataset = JSON.parse(localStorage.getItem('myGPADataset')) || [];

function loadGPAView() {
	/* if (!isAdmin) {
        // Cập nhật nội dung câu chữ vào Bảng Modal #updatingModal có sẵn trong HTML
       $('#updatingModal .modal-body').html(`
            <div class="mb-3">
                <i class="fa-solid fa-calculator" style="font-size: 50px; color: #0f4c81;"></i>
            </div>
            <h5 class="fw-bold mb-2" style="color: #0f4c81;">Tính năng đang được cập nhật!</h5>
            <p class="text-muted mb-4" style="font-size: 14.5px;">Dữ liệu bảng tính điểm <b>GPA Tích lũy</b> đang trong quá trình đồng bộ và hoàn thiện. Bạn vui lòng quay lại sau nhé!</p>
            <button type="button" class="btn fw-bold px-4 py-2 text-white" style="background-color: #0f4c81; border-radius: 50px; box-shadow: 0 4px 10px rgba(15, 76, 129, 0.2);" data-bs-dismiss="modal">Đã rõ</button>
        `);
        
        // Bật Bảng Cửa Sổ Modal nổi lên chính giữa màn hình
        $('#updatingModal').modal('show');
        
        // Trả URL về mặc định (không thêm ?view=gpa)
        if (typeof resetUrlToDefault === 'function') {
            resetUrlToDefault();
        }

        // Đóng Sidebar nếu đang dùng điện thoại
        if (window.innerWidth < 992 && typeof sidebar !== 'undefined' && sidebar) {
            sidebar.classList.remove('show');
            if (typeof overlay !== 'undefined' && overlay) overlay.classList.remove('show');
        }

        return; // DỪNG HOÀN TOÀN: Sinh viên ở nguyên trang hiện tại, không mở trang GPA
    } */  // (Vô hiệu hóa tính năng Đang cập nhật của Kết quả học tập
    document.title = "Tính điểm GPA | APMA K51 HCMUE";
    resetNavActive(); 
    $('#btnNavGPA').addClass('active'); 
    $('#gpaSection').removeClass('d-none');
    
    updateSystemUrl('view', 'gpa'); // Đổi URL thành ?view=gpa
    if(window.innerWidth < 992) { sidebar.classList.remove('show'); overlay.classList.remove('show'); }    
    if (currentUser) {
        $('#gpaCourseList').html('<div class="text-center text-muted py-5"><i class="fa-solid fa-spinner fa-spin fs-2 mb-2"></i><br>Đang đồng bộ dữ liệu điểm và cấu hình...</div>');
        
        // 1. Gọi lấy cấu hình Song ngành từ Server trước
        $.ajax({
            url: SCRIPT_URL + "?action=getGPAConfig&mssv=" + currentUser.mssv,
            method: "GET", 
            dataType: "json",
            success: function(configRes) {
				
                if (configRes && configRes !== "") {
                    try {
                        let parsedConfig = typeof configRes === 'string' ? JSON.parse(configRes) : configRes;
                        // Chỉ cập nhật nếu có dữ liệu hợp lệ
                        if (parsedConfig && parsedConfig.name1) {
                            gpaConfig = parsedConfig;
                            localStorage.setItem('gpaConfig', JSON.stringify(gpaConfig));
                        }
                    } catch(e) { console.error("Lỗi đọc cấu hình GPA:", e); }
                }
            },
            complete: function() {
              // 2. Sau khi đã cập nhật cấu hình xong, tiến hành tải danh sách môn học
$.ajax({
    url: SCRIPT_URL + "?action=getGPAUser&mssv=" + currentUser.mssv,
    method: "GET", dataType: "json",
    success: function(res) {
        try {
            myGPADataset = typeof res === 'string' ? JSON.parse(res) : res;
            if(!Array.isArray(myGPADataset)) myGPADataset = [];
        } catch(e) { myGPADataset = []; }
        window.isGpaDataLoaded = true; // MỞ KHÓA BẢO VỆ
        renderGPAList(false); 
        autoSyncTkbToGpa(); // GỌI ĐỒNG BỘ
    },
    error: function() {
        myGPADataset = JSON.parse(localStorage.getItem('myGPADataset_' + currentUser.mssv)) || [];
        window.isGpaDataLoaded = true; // MỞ KHÓA BẢO VỆ
        renderGPAList(false);
        autoSyncTkbToGpa(); // GỌI ĐỒNG BỘ
    }
});
            }
        });
    } else {
        myGPADataset = JSON.parse(localStorage.getItem('myGPADataset_guest')) || [];
        renderGPAList(false);
    }
}

const originalResetNav = resetNavActive;

resetNavActive = function() {
	window.userDetailedView = "";
    originalResetNav();
    $('#btnNavGPA').removeClass('active');
    $('#gpaSection').addClass('d-none');
};

function convertGradeToSystem(score10, type) {
    // Bước 1: Khử sai số dấu phẩy động của JS (VD: 5.449999999999999 -> 5.45)
    let cleanScore = Number(Math.round(score10 + 'e3') + 'e-3');
    
    // Bước 2: Làm tròn chuẩn xác đến 1 chữ số thập phân (VD: 5.45 -> 5.5, 5.44 -> 5.4)
    let roundedScore = Number(Math.round(cleanScore + 'e1') + 'e-1');
    
    let scale4 = 0, letter = "F";
    if (roundedScore >= 8.5) { scale4 = 4.0; letter = "A"; }
    else if (roundedScore >= 7.8) { scale4 = 3.5; letter = "B+"; }
    else if (roundedScore >= 7.0) { scale4 = 3.0; letter = "B"; }
    else if (roundedScore >= 6.3) { scale4 = 2.5; letter = "C+"; }
    else if (roundedScore >= 5.5) { scale4 = 2.0; letter = "C"; }
    else if (roundedScore >= 4.8) { scale4 = 1.5; letter = "D+"; }
    else if (roundedScore >= 4.0) { scale4 = 1.0; letter = "D"; }
    else if (roundedScore >= 3.0) { scale4 = 0.0; letter = "F+"; }
    else { scale4 = 0.0; letter = "F"; }

    let t = type || ''; 
    let passed = false;
    
    // Xét điều kiện qua môn
    if (t.startsWith('cn_') || t === 'chuyen_nganh') {
        passed = roundedScore >= 5.5; 
    } else if (t.startsWith('mc_') || t === 'mon_chung') {
        passed = roundedScore >= 4.0; 
    } else if (t.startsWith('gdtc_') || t === 'ngoai_le') {
        passed = roundedScore >= 5.0; 
    } else {
        passed = roundedScore >= 4.0; 
    }

    return { scale4, letter, passed, roundedScore };
}

// 1. HÀM TÍNH TOÁN ĐIỂM SỐ ĐỘC LẬP
function computeStatsForDataset(dataset) {
    let totalAttemptedCredits = 0; 
    let totalAccumulatedCredits = 0; 
    let totalScore4 = 0;
    let totalScore10 = 0;

    dataset.forEach(course => {
        let bestAttempt = 1; 
        let maxScore4 = -1; 
        let maxScore10 = -1; 
        let bestConv = null;

        for(let i = 1; i <= 3; i++) {
            let hasAllScores = true; 
            let currentScore10 = 0;
            let hasAnyColumn = course.columns.length > 0;

            course.columns.forEach(col => {
                let val = parseFloat(col['score' + i]);
                let percentVal = parseFloat(col['percent' + i]);
                if (isNaN(percentVal)) {
                    percentVal = parseFloat(col.percent) || 0;
                }

                if(isNaN(val) || col['score' + i] === '') { 
                    hasAllScores = false; 
                } else {
                    // Nhân 10000 thay vì chia 100 để không sinh ra chuỗi float ảo
                    currentScore10 += (val * 10) * (percentVal * 10) / 10000;
                }
            });

            if(hasAllScores && hasAnyColumn) {
                let conv = convertGradeToSystem(currentScore10, course.type);
                if(conv.scale4 > maxScore4 || (conv.scale4 === maxScore4 && conv.roundedScore > maxScore10)) {
                    maxScore4 = conv.scale4; 
                    maxScore10 = conv.roundedScore; 
                    bestConv = conv; 
                    bestAttempt = i;
                }
            }
        }

        if (maxScore10 >= 0) {
            course.finalScore10 = maxScore10.toFixed(1);
            course.finalScore4 = bestConv.scale4.toFixed(1);
            course.letter = bestConv.letter;
            course.passed = bestConv.passed;
        } else {
            course.finalScore10 = "-";
            course.finalScore4 = "-";
            course.letter = "-";
            course.passed = false;
        }
        
        course.bestAttempt = maxScore10 >= 0 ? bestAttempt : 1;
        let creds = parseInt(course.credits) || 0;

        if (course.type !== 'ngoai_le' && !(course.type || '').startsWith('gdtc_')) {
            if (maxScore10 >= 0) { 
                totalAttemptedCredits += creds; 
                
                // Khử sai số tích lũy bằng cách ép tròn 3 chữ số thập phân sau mỗi lần cộng
                totalScore4 = Number(Math.round((totalScore4 + (maxScore4 * creds)) + 'e3') + 'e-3');
                totalScore10 = Number(Math.round((totalScore10 + (maxScore10 * creds)) + 'e3') + 'e-3');
                
                if (course.passed) {
                    totalAccumulatedCredits += creds;
                }
            }
        }
    });

    // Làm tròn 2 chữ số thập phân chuẩn xác cho điểm tổng (VD: 3.145 -> 3.15)
    let gpa4 = "0.00";
    let gpa10 = "0.00";
    if (totalAttemptedCredits > 0) {
        gpa4 = Number(Math.round((totalScore4 / totalAttemptedCredits) + 'e2') + 'e-2').toFixed(2);
        gpa10 = Number(Math.round((totalScore10 / totalAttemptedCredits) + 'e2') + 'e-2').toFixed(2);
    }

    return { gpa4, gpa10, credits: totalAccumulatedCredits };
}

// 2. HÀM HIỂN THỊ CÁC Ô CARD THỐNG KÊ LÊN GIAO DIỆN (ĐÃ FIX SONG NGÀNH VÀ THÊM XẾP LOẠI)
function renderGPAStats() {
    let statsContainer = $('#gpaStatsArea');
    
    // Hàm phụ trợ tính Xếp loại Tốt nghiệp
    function getRank(stats) {
        // Nếu chưa có điểm hoặc chưa có tín chỉ nào thì trả về "-" (Chưa xếp loại)
        if (stats.gpa4 === "0.00" && stats.gpa10 === "0.00" && stats.credits === 0) {
            return "-"; 
        }
        
        let score = parseFloat(stats.gpa4);
        if (isNaN(score)) return "-";
        if (score >= 3.6) return "Xuất sắc";
        if (score >= 3.2) return "Giỏi";
        if (score >= 2.5) return "Khá";
        if (score >= 2.0) return "Trung bình";
        if (score >= 1.0) return "Yếu";
        return "Kém";
    }

    // NẾU BẬT SONG NGÀNH VÀ ĐANG XEM TAB "TẤT CẢ" -> HIỂN THỊ CHIA ĐÔI
    if (gpaConfig.isDoubleMajor && currentMajorFilter === 'all') {
        let ds1 = myGPADataset.filter(c => {
            let m = c.majors || ['1'];
            if (c.type === 'mon_chung' || c.type === 'ngoai_le') m = ['1', '2'];
            return m.includes('1');
        });
        
        let ds2 = myGPADataset.filter(c => {
            let m = c.majors || ['1'];
            if (c.type === 'mon_chung' || c.type === 'ngoai_le') m = ['1', '2'];
            return m.includes('2');
        });

        let s1 = computeStatsForDataset(ds1);
        let s2 = computeStatsForDataset(ds2);

        let n1 = gpaConfig.name1;
        let n2 = gpaConfig.name2;

        // Truyền cả object điểm vào hàm getRank
        let rank1 = getRank(s1);
        let rank2 = getRank(s2);

        let html = `
            <div class="col-md-6 col-lg-3">
                <div class="online-card text-center shadow-sm border px-2 py-3 h-100">
                    <h6 class="text-muted fw-bold mb-3">GPA (Hệ 4.0)</h6>
                    <div class="d-flex justify-content-center align-items-center">
                        <div class="w-50 text-center"><h3 class="text-danger fw-bold m-0">${s1.gpa4}</h3><small class="text-muted d-block text-truncate mt-1" style="font-size: 11px;">${n1}</small></div>
                        <div style="width: 1px; height: 35px; background-color: #e2e8f0; margin: 0 10px;"></div>
                        <div class="w-50 text-center"><h3 class="text-danger fw-bold m-0">${s2.gpa4}</h3><small class="text-muted d-block text-truncate mt-1" style="font-size: 11px;">${n2}</small></div>
                    </div>
                </div>
            </div>
            <div class="col-md-6 col-lg-3">
                <div class="online-card text-center shadow-sm border px-2 py-3 h-100">
                    <h6 class="text-muted fw-bold mb-3">Trung bình (Hệ 10)</h6>
                    <div class="d-flex justify-content-center align-items-center">
                        <div class="w-50 text-center"><h3 class="text-primary fw-bold m-0">${s1.gpa10}</h3><small class="text-muted d-block text-truncate mt-1" style="font-size: 11px;">${n1}</small></div>
                        <div style="width: 1px; height: 35px; background-color: #e2e8f0; margin: 0 10px;"></div>
                        <div class="w-50 text-center"><h3 class="text-primary fw-bold m-0">${s2.gpa10}</h3><small class="text-muted d-block text-truncate mt-1" style="font-size: 11px;">${n2}</small></div>
                    </div>
                </div>
            </div>
            <div class="col-md-6 col-lg-3">
                <div class="online-card text-center shadow-sm border px-2 py-3 h-100">
                    <h6 class="text-muted fw-bold mb-3">Tín chỉ (Đã qua)</h6>
                    <div class="d-flex justify-content-center align-items-center">
                        <div class="w-50 text-center"><h3 class="text-success fw-bold m-0">${s1.credits}</h3><small class="text-muted d-block text-truncate mt-1" style="font-size: 11px;">${n1}</small></div>
                        <div style="width: 1px; height: 35px; background-color: #e2e8f0; margin: 0 10px;"></div>
                        <div class="w-50 text-center"><h3 class="text-success fw-bold m-0">${s2.credits}</h3><small class="text-muted d-block text-truncate mt-1" style="font-size: 11px;">${n2}</small></div>
                    </div>
                </div>
            </div>
            <div class="col-md-6 col-lg-3">
                <div class="online-card text-center shadow-sm border px-2 py-3 h-100">
                    <h6 class="text-muted fw-bold mb-3">Xếp loại Tốt nghiệp</h6>
                    <div class="d-flex justify-content-center align-items-center">
                        <div class="w-50 text-center"><h4 class="text-info fw-bold m-0" style="font-size: 20px;">${rank1}</h4><small class="text-muted d-block text-truncate mt-1" style="font-size: 11px;">${n1}</small></div>
                        <div style="width: 1px; height: 35px; background-color: #e2e8f0; margin: 0 10px;"></div>
                        <div class="w-50 text-center"><h4 class="text-info fw-bold m-0" style="font-size: 20px;">${rank2}</h4><small class="text-muted d-block text-truncate mt-1" style="font-size: 11px;">${n2}</small></div>
                    </div>
                </div>
            </div>
        `;
        statsContainer.html(html);
    } else {
        // HIỂN THỊ 1 GIÁ TRỊ (Khi không bật Song ngành hoặc đang click Lọc xem 1 ngành cụ thể)
        let displayDataset = myGPADataset.filter(c => {
            let cMajors = c.majors || ['1']; 
            if (c.type === 'mon_chung' || c.type === 'ngoai_le') cMajors = ['1', '2'];

            if (currentMajorFilter === 'all') return true;
            if (currentMajorFilter === '1') return cMajors.includes('1');
            if (currentMajorFilter === '2') return cMajors.includes('2');
            return true;
        });
        
        let s = computeStatsForDataset(displayDataset);
        let rank = getRank(s); // Truyền đối tượng s vào
        
        let labelSuffix = "";
        if (gpaConfig.isDoubleMajor && currentMajorFilter === '1') labelSuffix = `<br><span class="badge bg-primary mt-2" style="font-size:10px;">${gpaConfig.name1}</span>`;
        if (gpaConfig.isDoubleMajor && currentMajorFilter === '2') labelSuffix = `<br><span class="badge bg-success mt-2" style="font-size:10px;">${gpaConfig.name2}</span>`;

        let html = `
            <div class="col-md-6 col-lg-3">
                <div class="online-card text-center shadow-sm border h-100 d-flex flex-column justify-content-center">
                    <h6 class="text-muted fw-bold mb-2">GPA (Hệ 4.0)</h6>
                    <h2 class="text-danger fw-bold m-0">${s.gpa4}</h2>
                    ${labelSuffix}
                </div>
            </div>
            <div class="col-md-6 col-lg-3">
                <div class="online-card text-center shadow-sm border h-100 d-flex flex-column justify-content-center">
                    <h6 class="text-muted fw-bold mb-2">Trung bình (Hệ 10)</h6>
                    <h2 class="text-primary fw-bold m-0">${s.gpa10}</h2>
                    ${labelSuffix}
                </div>
            </div>
            <div class="col-md-6 col-lg-3">
                <div class="online-card text-center shadow-sm border h-100 d-flex flex-column justify-content-center">
                    <h6 class="text-muted fw-bold mb-2">Tín chỉ tích lũy (Đã qua)</h6>
                    <h2 class="text-success fw-bold m-0">${s.credits}</h2>
                    ${labelSuffix}
                </div>
            </div>
            <div class="col-md-6 col-lg-3">
                <div class="online-card text-center shadow-sm border h-100 d-flex flex-column justify-content-center">
                    <h6 class="text-muted fw-bold mb-2">Xếp loại Tốt nghiệp</h6>
                    <h2 class="text-info fw-bold m-0">${rank}</h2>
                    ${labelSuffix}
                </div>
            </div>
        `;
        statsContainer.html(html);
    }
}

// Cờ khóa bảo vệ dữ liệu (Ngăn ghi đè khi chưa tải xong)
window.isGpaDataLoaded = false;

// 1. Hàm trích xuất mã gốc (VD: "2611COMP101301" -> "COMP1013")
function extractBaseCourseCode(classId) {
    if (!classId) return null;
    let upperClassId = String(classId).toUpperCase();

    // ƯU TIÊN 1: Quét trực tiếp xem chuỗi nhập vào có chứa mã học phần nào trong kho CSDL không
    if (typeof SYSTEM_COURSE_DATABASE !== 'undefined') {
        for (let course of SYSTEM_COURSE_DATABASE) {
            if (course.code && upperClassId.includes(course.code.toUpperCase())) {
                // Chỉ cần trong chuỗi có chứa mã nguyên vẹn không bị tách rời là lấy luôn
                return course.code.toUpperCase();
            }
        }
    }

    // ƯU TIÊN 2: Dự phòng bằng Regex (Bắt 3-4 chữ cái đi liền 3-4 chữ số ở bất kỳ vị trí nào)
    let match = upperClassId.match(/[A-Z]{3,4}\d{3,4}/);
    return match ? match[0] : null;
}

// 2. Hàm Đồng bộ TKB sang Bảng điểm GPA (CHỈ THÊM MỚI, KHÔNG XÓA)
function autoSyncTkbToGpa() {
    // BẢO VỆ 1: Khóa an toàn - Tránh ghi đè khi GPA chưa tải xong từ Server
    if (typeof globalTkbData === 'undefined' || typeof myGPADataset === 'undefined') return;
    if (!window.isGpaDataLoaded) return; 

    let tkbCourseCounts = {};
    
    // Đếm số lần xuất hiện của các mã học phần trong Lịch học
    globalTkbData.forEach(course => {
        let baseCode = extractBaseCourseCode(course.classId);
        if (baseCode) {
            tkbCourseCounts[baseCode] = (tkbCourseCounts[baseCode] || 0) + 1;
        }
    });

    let isGpaChanged = false;

    // BẢO VỆ 2: CHỈ THÊM MỚI HOẶC CẬP NHẬT CỜ LẦN 2, TUYỆT ĐỐI KHÔNG XÓA DỮ LIỆU CŨ ("Tạo 1 lần")
    for (let code in tkbCourseCounts) {
        let count = tkbCourseCounts[code];
        let existingIndex = myGPADataset.findIndex(c => c.code === code);

        if (existingIndex === -1) {
            // Tình huống 1: Chưa có -> Tạo mới hoàn toàn với 2 cột mặc định
            let courseTemplate = SYSTEM_COURSE_DATABASE.find(c => c.code === code);
            if (courseTemplate) {
                let newCourse = {
                    id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
                    code: courseTemplate.code,
                    name: courseTemplate.name,
                    credits: courseTemplate.credits,
                    type: courseTemplate.type,
		namHoc: courseTemplate.namHoc || "",
hocKy: normalizeGpaHocKy(courseTemplate.hocKy || ""),
                    note: courseTemplate.groupNote || "Đồng bộ từ Lịch học",
                    columns: [
                        { name: "Quá trình", percent1: "", score1: "", percent2: "", score2: "", percent3: "", score3: "" },
                        { name: "Cuối kỳ", percent1: "", score1: "", percent2: "", score2: "", percent3: "", score3: "" }
                    ],
                    majors: ['1'],
                    isAutoRetake: count >= 2 
                };
                myGPADataset.push(newCourse);
                isGpaChanged = true;
            }
        } else {
            // Tình huống 2: Đã có -> Tuyệt đối giữ nguyên Dữ liệu, chỉ cập nhật cờ Học cải thiện (nếu trùng TKB 2 lần)
            let currentRetakeStatus = myGPADataset[existingIndex].isAutoRetake;
            if (count >= 2 && !currentRetakeStatus) {
                myGPADataset[existingIndex].isAutoRetake = true;
                isGpaChanged = true;
            } else if (count < 2 && currentRetakeStatus) {
                myGPADataset[existingIndex].isAutoRetake = false;
                isGpaChanged = true;
            }
        }
    }

    // Nếu có môn mới được thêm vào, tự động lưu lên Server và vẽ lại bảng
    if (isGpaChanged) {
        renderGPAList(true); 
    }
}

// 2. Hàm kiểm tra xem sinh viên đã nhập điểm chưa
// 2. Hàm kiểm tra xem sinh viên đã can thiệp vào dữ liệu chưa (Bản nâng cấp)
function hasUserEnteredData(course) {
    if (!course || !course.columns) return false;
    
    // a. Nếu người dùng thêm hoặc xóa bớt cột -> Chắc chắn đã can thiệp
    if (course.columns.length !== 2) return true;

    // Danh sách các tên cột mặc định hệ thống tự tạo
    const defaultNames = ["Quá trình", "Cuối kỳ", "Cột 1", "Cột 2"];
    let isModified = false;

    course.columns.forEach(col => {
        // b. Kiểm tra Tên cột có bị thay đổi không
        if (col.name && !defaultNames.includes(col.name.trim())) {
            isModified = true;
        }

        // c. Kiểm tra đã nhập Tỷ lệ % chưa
        if (col.percent1 !== undefined && col.percent1.toString().trim() !== "") isModified = true;
        if (col.percent2 !== undefined && col.percent2.toString().trim() !== "") isModified = true;
        if (col.percent3 !== undefined && col.percent3.toString().trim() !== "") isModified = true;
        if (col.percent !== undefined && col.percent.toString().trim() !== "") isModified = true; // Dành cho dữ liệu cũ

        // d. Kiểm tra đã nhập Điểm số chưa
        if (col.score1 !== undefined && col.score1.toString().trim() !== "") isModified = true;
        if (col.score2 !== undefined && col.score2.toString().trim() !== "") isModified = true;
        if (col.score3 !== undefined && col.score3.toString().trim() !== "") isModified = true;
    });

    return isModified;
}

// 3. HÀM RENDER TỔNG THỂ (ĐƯỢC GỌI KHI CẬP NHẬT GIAO DIỆN)
function renderGPAList(syncToServer = true) {
    applyGpaConfigUI();
    
    // Lọc danh sách học phần theo tab Ngành đang xem
    let displayDataset = myGPADataset.filter(c => {
        let cMajors = c.majors || ['1']; 
	if (c.type === 'mon_chung' || c.type === 'ngoai_le') {
        cMajors = ['1', '2'];
    }
        if (currentMajorFilter === 'all') return true;
        if (currentMajorFilter === '1') return cMajors.includes('1');
        if (currentMajorFilter === '2') return cMajors.includes('2');
        return true;
    });

    // Tính toán để gán điểm số vào object cho việc vẽ Bảng
    computeStatsForDataset(displayDataset);
    
    // Vẽ lại 3 khung thẻ điểm số trên cùng
    renderGPAStats();
    
    let storageKey = currentUser ? 'myGPADataset_' + currentUser.mssv : 'myGPADataset_guest';
    localStorage.setItem(storageKey, JSON.stringify(myGPADataset));
    
    if (syncToServer && currentUser) {
        postToGAS({ action: "saveGPAUser", mssv: currentUser.mssv, gpaData: JSON.stringify(myGPADataset) }, function(){}, function(){});
    }
    
    if (displayDataset.length === 0) {
        let msg = currentMajorFilter === 'all' 
            ? "Chưa có học phần nào được thêm." 
            : "Chưa có học phần nào thuộc ngành này.";
        $('#gpaCourseList').html(`<div class="text-center text-muted py-5"><i class="fa-solid fa-box-open fs-2 mb-2"></i><br>${msg}</div>`);
        return;
    }

    // (Phần vẽ bảng chi tiết ở dưới giữ nguyên như cũ của bạn)
const groups = [
        { type: 'cn_bb', title: 'Chuyên ngành - Bắt buộc', icon: 'fa-book-open', color: 'primary' },
        { type: 'cn_tc', title: 'Chuyên ngành - Tự chọn', icon: 'fa-book-open', color: 'info' },
        { type: 'mc_bb', title: 'Môn chung - Bắt buộc', icon: 'fa-layer-group', color: 'success' },
        { type: 'mc_tc', title: 'Môn chung - Tự chọn', icon: 'fa-layer-group', color: 'warning' },
        
        // GỘP CHUNG TOÀN BỘ GDTC & GDQP VÀO NĂM MỘT NHÓM
        { 
            type: 'gdtc_group', 
            title: 'Giáo dục Thể chất & Giáo dục Quốc phòng-côAn ninh', 
            icon: 'fa-person-running', 
            color: 'secondary',
            match: (t) => t.startsWith('gdtc_') || t === 'ngoai_le'
        },
        
        // Các mục cũ hệ thống
        { type: 'chuyen_nganh', title: 'Chuyên ngành (Hệ thống cũ)', icon: 'fa-book-open', color: 'primary' },
        { type: 'mon_chung', title: 'Môn chung (Hệ thống cũ)', icon: 'fa-layer-group', color: 'success' }
    ];

let html = '<div class="table-responsive border-0"><table class="gpa-main-table w-100" style="border-collapse: collapse; background: #fff;">';
    let globalIndex = 1;
    
    groups.forEach(group => {
        // Kiểm tra môn thuộc nhóm (hỗ trợ hàm match gộp GDTC)
        let coursesInGroup = displayDataset.filter(c => {
            if (typeof group.match === 'function') {
                return group.match(c.type || '');
            }
            return c.type === group.type;
        });
        
        if (coursesInGroup.length > 0) {
            html += `
                <thead>
                    <tr>
                        <th colspan="9" class="text-start fs-6 border-bottom-0 pb-2 pt-4" style="background-color: #f8fafc !important; color: var(--bs-${group.color}); font-weight: 800; text-transform: uppercase;">
                            <i class="fa-solid ${group.icon} me-2"></i>${group.title}
                        </th>
                    </tr>
                    <tr style="background: #0f4c81; color: white;">
                        <th class="text-center" style="padding: 16px 10px; width: 50px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.1);">STT</th>
                        <th class="text-center" style="padding: 16px 10px; width: 110px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.1);">Mã HP</th>
                        <th class="text-start" style="padding: 16px 10px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.1);">Tên học phần</th>
                        <th class="text-center" style="padding: 16px 10px; width: 70px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.1);">Tín chỉ</th>
                        <th class="text-center" style="padding: 16px 10px; width: 80px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.1);">Hệ 10</th>
                        <th class="text-center" style="padding: 16px 10px; width: 80px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.1);">Hệ 4.0</th>
                        <th class="text-center" style="padding: 16px 10px; width: 90px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.1);">Điểm chữ</th>
                        <th class="text-center" style="padding: 16px 10px; width: 70px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.1);">Đạt</th>
                        <th class="text-center" style="padding: 16px 10px; width: 130px; font-weight: 600;">Thao tác</th>
                    </tr>
                </thead>
                <tbody>
            `;
            
            coursesInGroup.forEach((c) => {
                let statusIcon = c.finalScore10 === "-" 
                    ? '<i class="fa-solid fa-minus text-muted" title="Chưa đủ điểm"></i>' 
                    : (c.passed ? '<i class="fa-solid fa-circle-check text-success fs-5"></i>' : '<i class="fa-solid fa-circle-xmark text-danger fs-5"></i>');
                let letterColor = c.finalScore10 === "-" 
                    ? "text-muted" 
                    : (c.passed ? "text-dark" : "text-danger");
                
             let subRows = '';
c.columns.forEach((col, i) => {
    let p1 = col.percent1 !== undefined ? col.percent1 : (col.percent || 0);
    let p2 = col.percent2 !== undefined ? col.percent2 : (col.percent || 0);
    let p3 = col.percent3 !== undefined ? col.percent3 : (col.percent || 0);

    subRows += `
    <tr style="border-bottom: 1px solid #e2e8f0; background: #fff; height: 60px;">
        <td class="text-center" style="padding: 16px; border-right: 1px solid #e2e8f0; color: #4b5563; font-size: 15px;">${i + 1}</td>
        <td class="text-start" style="padding: 16px; border-right: 1px solid #e2e8f0; color: #1e293b; font-weight: 600; font-size: 15px;">${col.name}</td>
        
        <!-- Cột 3: Trọng số Lần 1 -->
        <td class="text-center" style="padding: 16px; border-right: 1px solid #e2e8f0; color: #4b5563; font-size: 15px;">${p1 > 0 ? p1 + '%' : '-'}</td>
        
        <!-- Cột 4: Điểm Lần 1 -->
        <td class="text-center" style="padding: 16px; border-right: 1px solid #e2e8f0; font-weight: 600; color: #1e293b; font-size: 15px;">${col.score1 || ''}</td>
        
        <!-- Cột 5: Trọng số Lần 2 -->
        <td class="text-center" style="padding: 16px; border-right: 1px solid #e2e8f0; color: #4b5563; font-size: 15px;">${p2 > 0 ? p2 + '%' : '-'}</td>
        
        <!-- Cột 6: Điểm Lần 2 -->
        <td class="text-center" style="padding: 16px; border-right: 1px solid #e2e8f0; font-weight: 600; color: #166534; font-size: 15px;">${col.score2 || ''}</td>
        
        <!-- Cột 7: Trọng số Lần 3 -->
        <td class="text-center" style="padding: 16px; border-right: 1px solid #e2e8f0; color: #4b5563; font-size: 15px;">${p3 > 0 ? p3 + '%' : '-'}</td>
        
        <!-- Cột 8: Điểm Lần 3 -->
        <td class="text-center" style="padding: 16px; font-weight: 600; color: #d97706; font-size: 15px;">${col.score3 || ''}</td>
    </tr>`;
});

                let courseCode = c.code || '-';
                let titleDetail = c.code ? `${c.code} - ${c.name}` : c.name;

                let badgeHtml = '';
                if (gpaConfig.isDoubleMajor && currentMajorFilter === 'all') {
                    let cMajors = c.majors || ['1'];
                                      if (cMajors.includes('1')) badgeHtml += `<span class="badge bg-primary ms-2 shadow-sm" style="font-size: 10px; opacity: 0.9;">${gpaConfig.name1}</span>`;
                    if (cMajors.includes('2')) badgeHtml += `<span class="badge bg-success ms-2 shadow-sm" style="font-size: 10px; opacity: 0.9;">${gpaConfig.name2}</span>`;
                }

               let electiveBadge = ((c.type || '').endsWith('_tc') && c.note) ? `<br><span class="badge bg-info text-dark mt-2 shadow-sm border border-info" style="font-size: 11px;"><i class="fa-solid fa-tag me-1"></i> Nhóm: ${c.note}</span>` : '';

html += `
    <tr class="main-row" data-bs-toggle="collapse" data-bs-target="#detail-${c.id}" onclick="$(this).find('.btn-expand').toggleClass('open')" style="border-bottom: 1px solid #e5e7eb; cursor: pointer; transition: background 0.2s;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background=''">
        <td class="text-center text-muted fw-bold" style="padding: 18px 10px;">${globalIndex++}</td>
        <td class="text-center fw-bold text-secondary" style="padding: 18px 10px;">${courseCode}</td>
        <td class="text-start fw-bold" style="padding: 18px 10px; color: #334155;">
            ${c.name} ${badgeHtml}
            ${electiveBadge} <!-- Chèn huy hiệu ghi chú vào dưới tên môn -->
        </td>
                        <td class="text-center" style="padding: 18px 10px;">${c.credits}</td>
                        <td class="text-center text-dark fw-bold" style="padding: 18px 10px;">${c.finalScore10}</td>
                        <td class="text-center text-primary fw-bold" style="padding: 18px 10px;">${c.finalScore4}</td>
                        <td class="text-center ${letterColor} fw-bold fs-6" style="padding: 18px 10px;">${c.letter}</td>
                        <td class="text-center" style="padding: 18px 10px;">${statusIcon}</td>
                        <td class="text-center" style="padding: 18px 10px;">
                            <div class="d-flex align-items-center justify-content-center">
                                <button class="btn btn-sm btn-outline-warning py-1 px-2 border-0 shadow-sm" onclick="event.stopPropagation(); editGPACourse('${c.id}')" title="Sửa"><i class="fa-solid fa-pen"></i></button>
                                <button class="btn btn-sm btn-outline-danger py-1 px-2 border-0 shadow-sm ms-1" onclick="event.stopPropagation(); deleteGPACourse('${c.id}')" title="Xóa"><i class="fa-solid fa-trash"></i></button>
                                <button class="btn-expand ms-2" style="background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; transition: 0.3s;"><i class="fa-solid fa-chevron-down text-secondary" style="font-size: 13px;"></i></button>
                            </div>
                        </td>
                    </tr>
                    
                    <tr class="gpa-detail-row">
                        <td colspan="9" class="p-0 border-0">
                            <div class="collapse" id="detail-${c.id}">
                                <div style="padding: 24px 28px 28px 28px; background: #ffffff; border-bottom: 1px solid #e2e8f0;">
                                    <div class="fw-bold mb-3" style="font-size: 15.5px; color: #1e293b; text-align: left;">
                                        Chi tiết học phần: ${titleDetail}
                                    </div>
                                    <div style="border: 1px solid #cbd5e1; border-radius: 12px; overflow: hidden; background: #fff; box-shadow: 0 4px 15px rgba(0,0,0,0.04);">
                                        <table class="w-100" style="border-collapse: collapse; text-align: center; font-size: 14.5px; min-width: 750px;">
                                            <thead>
                                                <tr style="background: #194670; color: #ffffff; height: 62px;">
                                                    <th class="text-center" style="padding: 20px 16px; font-weight: 600; width: 70px; border-right: 1px solid rgba(255,255,255,0.15); font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">STT</th>
                                                    <th class="text-start" style="padding: 20px 16px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.15); font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Tên thành phần</th>
                                                    <th class="text-center" style="padding: 20px 16px; font-weight: 600; width: 14%; border-right: 1px solid rgba(255,255,255,0.15); font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Trọng số</th>
                                                    <th class="text-center" style="padding: 20px 16px; font-weight: 600; width: 14%; border-right: 1px solid rgba(255,255,255,0.15); font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Điểm lần 1</th>
                                                    <th class="text-center" style="padding: 20px 16px; font-weight: 600; width: 14%; border-right: 1px solid rgba(255,255,255,0.15); font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Trọng số</th>
                                                    <th class="text-center" style="padding: 20px 16px; font-weight: 600; width: 14%; border-right: 1px solid rgba(255,255,255,0.15); font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Điểm lần 2</th>
                                                    <th class="text-center" style="padding: 20px 16px; font-weight: 600; width: 14%; border-right: 1px solid rgba(255,255,255,0.15); font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Trọng số</th>
                                                    <th class="text-center" style="padding: 20px 16px; font-weight: 600; width: 14%; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Điểm lần 3</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                ${subRows}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </td>
                    </tr>
                `;
            });
            html += `</tbody>`;
        }
    });
    
    html += '</table></div>';
    $('#gpaCourseList').html(html);
}

function toggleGPARetakeCols() {
    let isRetake = $('#gpaIsRetake').is(':checked');
    if (isRetake) {
        $('.gpa-col-s2-wrapper, .gpa-col-s3-wrapper').removeClass('d-none');
        $('.gpa-col-s1-wrapper').removeClass('col-md-5').addClass('col-md-3');
    } else {
        $('.gpa-col-s2-wrapper, .gpa-col-s3-wrapper').addClass('d-none');
        $('.gpa-col-s1-wrapper').removeClass('col-md-3').addClass('col-md-5');
    }
}

// Bổ sung thêm p1, p2, p3 vào tham số
function addGPAColumnInput(name = '', p1 = '', p2 = '', p3 = '', s1 = '', s2 = '', s3 = '') {
    let colId = 'col_' + Math.random().toString(36).substr(2, 9);
    let isRetake = $('#gpaIsRetake').is(':checked');
    
    // Điều chỉnh độ rộng Lần 1 khi tắt/mở chế độ học lại
    let s1Class = isRetake ? 'col-md-3' : 'col-md-5'; 
    let retakeClass = isRetake ? '' : 'd-none';

    let html = `
    <div class="col-grade-input row g-2 align-items-center mb-2" id="${colId}">
        <div class="col-md-2">
            <input type="text" class="form-control form-control-sm gpa-col-name fw-bold" placeholder="Tên cột" value="${name}">
        </div>
        
        <!-- Nhóm Lần 1 -->
        <div class="${s1Class} gpa-col-s1-wrapper d-flex gap-1">
            <input type="number" class="form-control form-control-sm gpa-col-p1 text-center" placeholder="% L1" value="${p1}">
            <input type="number" step="0.1" class="form-control form-control-sm gpa-col-s1 fw-bold text-center text-primary" placeholder="Điểm L1" value="${s1}">
        </div>

        <!-- Nhóm Lần 2 -->
        <div class="col-md-3 gpa-col-s2-wrapper ${retakeClass} d-flex gap-1">
            <input type="number" class="form-control form-control-sm gpa-col-p2 text-center" placeholder="% L2" value="${p2}">
            <input type="number" step="0.1" class="form-control form-control-sm gpa-col-s2 fw-bold text-center text-success" placeholder="Điểm L2" value="${s2}">
        </div>

        <!-- Nhóm Lần 3 -->
        <div class="col-md-3 gpa-col-s3-wrapper ${retakeClass} d-flex gap-1">
            <input type="number" class="form-control form-control-sm gpa-col-p3 text-center" placeholder="% L3" value="${p3}">
            <input type="number" step="0.1" class="form-control form-control-sm gpa-col-s3 fw-bold text-center text-warning" placeholder="Điểm L3" value="${s3}">
        </div>

        <div class="col-md-1 text-end">
            <button class="btn btn-sm text-danger p-1" onclick="$('#${colId}').remove()"><i class="fa-solid fa-xmark"></i></button>
        </div>
    </div>`;
    $('#gpaColumnsContainer').append(html);
}

function toggleElectiveNote() {
    let type = $('#gpaCourseType').val() || '';
    // Bất kỳ môn nào có hậu tố _tc (tự chọn) thì mở ô ghi chú
    if (type.endsWith('_tc')) {
        $('#gpaElectiveNoteGroup').removeClass('d-none');
    } else {
        $('#gpaElectiveNoteGroup').addClass('d-none');
    }
}

// 1. Cập nhật hàm mở Modal thêm mới
function openAddCourseGPAModal() {
    $('#gpaEditId').val(''); $('#gpaCourseCode').val(''); $('#gpaCourseName').val('');
    $('#gpaCourseCredits').val(3); $('#gpaCourseType').val('bat_buoc');
    $('#gpaCourseNote').val(''); // Reset ghi chú
    $('#gpaIsRetake').prop('checked', false);
    $('#gpaCourseNamHoc').val('');
$('#gpaCourseHocKy').val('');
    $('#gpaBelongsToMajor1').prop('checked', true).prop('disabled', false);
    $('#gpaBelongsToMajor2').prop('checked', false).prop('disabled', false);

    $('#gpaColumnsContainer').html(''); 
    addGPAColumnInput();
    $('#gpaPercentWarning').addClass('d-none'); 
    
    handleGpaCourseTypeChange();
    toggleElectiveNote(); // Chạy kiểm tra ẩn/hiện
    $('#gpaCourseModal').modal('show');
}

function editGPACourse(id) {
    let course = myGPADataset.find(c => c.id === id); if(!course) return;
    $('#gpaEditId').val(course.id); $('#gpaCourseCode').val(course.code || ''); $('#gpaCourseName').val(course.name);
    $('#gpaCourseCredits').val(course.credits); $('#gpaCourseType').val(course.type);
    $('#gpaCourseNote').val(course.note || ''); // Đổ dữ liệu ghi chú cũ vào form
    let semInfo = getCourseSemesterInfo(course);
$('#gpaCourseNamHoc').val(course.namHoc || (semInfo.namHoc !== 'Khác' ? semInfo.namHoc : ''));
$('#gpaCourseHocKy').val(course.hocKy || (semInfo.hocKy !== 'Khác' ? semInfo.hocKy : ''));
    let courseMajors = course.majors || ['1']; 
    $('#gpaBelongsToMajor1').prop('checked', courseMajors.includes('1')).prop('disabled', false);
    $('#gpaBelongsToMajor2').prop('checked', courseMajors.includes('2')).prop('disabled', false);

   // Tự động bật nếu có nhập điểm Lần 2, Lần 3 HOẶC được đánh dấu là Học cải thiện từ TKB
let hasRetake = course.isAutoRetake || course.columns.some(col => (col.score2 && col.score2 !== '') || (col.score3 && col.score3 !== ''));
$('#gpaIsRetake').prop('checked', hasRetake);
    
    $('#gpaColumnsContainer').html('');
    course.columns.forEach(col => { 
        let p1 = col.percent1 !== undefined ? col.percent1 : (col.percent || '');
        let p2 = col.percent2 !== undefined ? col.percent2 : (col.percent || '');
        let p3 = col.percent3 !== undefined ? col.percent3 : (col.percent || '');
        addGPAColumnInput(col.name, p1, p2, p3, col.score1 || '', col.score2 || '', col.score3 || ''); 
    });
    $('#gpaPercentWarning').addClass('d-none'); 
    
    handleGpaCourseTypeChange();
    toggleElectiveNote(); // Chạy kiểm tra ẩn/hiện
    $('#gpaCourseModal').modal('show');
}

function saveGPACourse() {
    let id = $('#gpaEditId').val() || Date.now().toString();
    let code = $('#gpaCourseCode').val().trim();
    let name = $('#gpaCourseName').val().trim();
    let credits = $('#gpaCourseCredits').val();
    let type = $('#gpaCourseType').val();
    let note = $('#gpaCourseNote').val().trim();
let namHoc = $('#gpaCourseNamHoc').val().trim();
let hocKy = $('#gpaCourseHocKy').val().trim();
    // Lấy danh sách ngành được chọn
    let selectedMajors = [];
    if (gpaConfig.isDoubleMajor) {
        // Chỉ lấy đúng theo trạng thái tick trên giao diện, bất kể loại môn gì
        if ($('#gpaBelongsToMajor1').is(':checked')) selectedMajors.push('1');
        if ($('#gpaBelongsToMajor2').is(':checked')) selectedMajors.push('2');
        if (selectedMajors.length === 0) { alert("Vui lòng chọn ít nhất 1 ngành học cho môn này!"); return; }
    } else {
        selectedMajors = ['1'];
    }

    if(!name || !credits) { alert("Vui lòng nhập Tên môn và Số tín chỉ!"); return; }
    
    
 let columns = [];
    let totalPercent1 = 0;
    let totalPercent2 = 0;
    let totalPercent3 = 0;
    let hasL2 = false;
    let hasL3 = false;

    $('.col-grade-input').each(function() {
        let cName = $(this).find('.gpa-col-name').val().trim();
        
        // Lấy % của từng lần thi dựa theo class mới
        let p1 = parseFloat($(this).find('.gpa-col-p1').val()) || 0;
        let p2 = parseFloat($(this).find('.gpa-col-p2').val()) || 0;
        let p3 = parseFloat($(this).find('.gpa-col-p3').val()) || 0;
        
        let s1 = $(this).find('.gpa-col-s1').val();
        let s2 = $(this).find('.gpa-col-s2').val();
        let s3 = $(this).find('.gpa-col-s3').val();

        if (!cName && p1 === 0 && p2 === 0) return;

        totalPercent1 += p1;
        totalPercent2 += p2;
        totalPercent3 += p3;
        
        // Đánh dấu nếu người dùng có nhập điểm cho L2 hoặc L3
        // Đánh dấu nếu có nhập điểm cho L2 hoặc L3 (Chặn triệt để lỗi undefined)
if (s2 !== undefined && s2 !== '') hasL2 = true;
if (s3 !== undefined && s3 !== '') hasL3 = true;

        columns.push({
            name: cName || "Cột điểm",
            percent1: p1,
            score1: s1,
            percent2: p2,
            score2: s2,
            percent3: p3,
            score3: s3
        });
    });

    // Kiểm tra tổng % cho từng lần thi (chỉ kiểm tra L2, L3 nếu có bật Học cải thiện và có nhập điểm)
    let isRetake = $('#gpaIsRetake').is(':checked');
    let isError = false;

    if (columns.length > 0) {
        if (Math.abs(totalPercent1 - 100) > 0.1) isError = true;
        if (isRetake && hasL2 && Math.abs(totalPercent2 - 100) > 0.1) isError = true;
        if (isRetake && hasL3 && Math.abs(totalPercent3 - 100) > 0.1) isError = true;
    }

    if (isError) {
        $('#gpaPercentWarning').removeClass('d-none');
        return; 
    } else {
        $('#gpaPercentWarning').addClass('d-none');
    }
    
  let courseObj = { id, code, name, credits, type, columns, majors: selectedMajors, note, namHoc, hocKy };
    
    let existingIndex = myGPADataset.findIndex(c => c.id === id);
    if(existingIndex >= 0) { 
        myGPADataset[existingIndex] = courseObj; 
    } else { 
        myGPADataset.push(courseObj); 
    }

    $('#gpaCourseModal').modal('hide'); 
    renderGPAList();
}

function handleGpaCourseTypeChange() {
    if (!gpaConfig.isDoubleMajor) return;
    let type = $('#gpaCourseType').val();
    let isEdit = $('#gpaEditId').val() !== ''; // Kiểm tra xem đang thêm mới hay sửa
    
    // Chỉ tự động tick gợi ý Ngành 2 khi THÊM MỚI môn chung/ngoại lệ
    if (!isEdit && (type === 'mon_chung' || type === 'ngoai_le')) {
        $('#gpaBelongsToMajor1').prop('checked', true);
        $('#gpaBelongsToMajor2').prop('checked', true);
    }
    
    // Đảm bảo luôn MỞ KHÓA để người dùng tự do thay đổi
    $('#gpaBelongsToMajor1').prop('disabled', false);
    $('#gpaBelongsToMajor2').prop('disabled', false);
}

// Lắng nghe sự kiện thay đổi phân loại ngay trên form
$(document).on('change', '#gpaCourseType', function() {
    handleGpaCourseTypeChange();
});

function deleteGPACourse(id) {
    if(confirm("Bạn có chắc muốn xóa học phần này khỏi bảng tính GPA?")) {
        myGPADataset = myGPADataset.filter(c => c.id !== id); renderGPAList();
    }
}

let currentMajorFilter = 'all';

let gpaConfig = JSON.parse(localStorage.getItem('gpaConfig')) || { isDoubleMajor: false, name1: "Ngành 1", name2: "Ngành 2" };

function openGpaConfigModal() {
    $('#enableDoubleMajor').prop('checked', gpaConfig.isDoubleMajor);
    $('#configMajor1Name').val(gpaConfig.name1);
    $('#configMajor2Name').val(gpaConfig.name2);
    toggleDoubleMajorConfig();
    $('#gpaConfigModal').modal('show');
}

function toggleDoubleMajorConfig() {
    if ($('#enableDoubleMajor').is(':checked')) {
        $('#doubleMajorConfigArea').removeClass('d-none');
    } else {
        $('#doubleMajorConfigArea').addClass('d-none');
    }
}

function saveGpaConfig() {
    gpaConfig.isDoubleMajor = $('#enableDoubleMajor').is(':checked');
    gpaConfig.name1 = $('#configMajor1Name').val().trim() || "Ngành 1";
    gpaConfig.name2 = $('#configMajor2Name').val().trim() || "Ngành 2";
    localStorage.setItem('gpaConfig', JSON.stringify(gpaConfig));

    if (currentUser) {
        postToGAS({ 
            action: "saveGPAConfig",
            mssv: currentUser.mssv, 
            config: JSON.stringify(gpaConfig) 
        }, function(res) {
            alert("Đã đồng bộ cấu hình Song ngành lên hệ thống!");
        });
    }
    
    $('#gpaConfigModal').modal('hide');
    applyGpaConfigUI();
    renderGPAList();
}

function applyGpaConfigUI() {
    if (gpaConfig.isDoubleMajor) {
        $('#gpaMajorFilters').removeClass('d-none');
        $('#gpaMajorSelectionGroup').show();
        $('#filterMajor1').text(gpaConfig.name1);
        $('#filterMajor2').text(gpaConfig.name2);
        $('#lblMajor1Name').text(gpaConfig.name1);
        $('#lblMajor2Name').text(gpaConfig.name2);
    } else {
        $('#gpaMajorFilters').addClass('d-none');
        $('#gpaMajorSelectionGroup').hide();
        currentMajorFilter = 'all'; // Reset filter nếu tắt song ngành
    }
}

function setGpaMajorFilter(filterType) {
    currentMajorFilter = filterType;
    $('.btn-major-filter').removeClass('active');
    
    // Đổi màu nút dựa trên trạng thái
    if(filterType === 'all') $('#filterMajorAll').addClass('active');
    if(filterType === '1') $('#filterMajor1').addClass('active');
    if(filterType === '2') $('#filterMajor2').addClass('active');
    
    renderGPAList();
}

// 2. XÂY DỰNG BỘ LỌC NĂM HỌC / HỌC KỲ CHO MODAL GPA
function buildGpaSystemFilters() {
    let nHocs = [...new Set(SYSTEM_COURSE_DATABASE.map(item => item.namHoc).filter(Boolean))].sort().reverse();
    let hKys = [...new Set(SYSTEM_COURSE_DATABASE.map(item => item.hocKy).filter(Boolean))].sort();
    
    let nhHtml = '<option value="">-- Tất cả năm học --</option>'; 
    nHocs.forEach(nh => nhHtml += `<option value="${nh}">${nh}</option>`); 
    $('#gpaSysNamHocFilter').html(nhHtml);
    
    let hkHtml = '<option value="">-- Tất cả học kỳ --</option>'; 
    hKys.forEach(hk => hkHtml += `<option value="${hk}">${hk}</option>`); 
    $('#gpaSysHocKyFilter').html(hkHtml);
}

// 3. MỞ MODAL BẢNG TRA CỨU & RESET TRẠNG THÁI CHECKBOX
function openGpaSystemSelectModal() {
    buildGpaSystemFilters();
    $('#txtSearchGpaSysCourse').val('');
    $('#selectGpaSysCategory').val('all');
    $('#gpaSysNamHocFilter').val('');
    $('#gpaSysHocKyFilter').val('');
    $('#cbGpaSysSelectAll').prop('checked', false);
    
    currentFilteredSysCourses = [...SYSTEM_COURSE_DATABASE];
    renderGpaSystemCoursesTable(currentFilteredSysCourses);
    updateGpaSelectedCount();
    $('#gpaSystemSelectModal').modal('show');
}

// RENDER BẢNG MÔN HỌC GOM NHÓM THEO HỌC KỲ VÀ PHÂN LOẠI (BẮT BUỘC/TỰ CHỌN)
// RENDER BẢNG MÔN HỌC GOM NHÓM THEO HỌC KỲ VÀ PHÂN LOẠI (BẮT BUỘC/TỰ CHỌN)
function renderGpaSystemCoursesTable(dataset) {
    let tbody = $('#gpaSystemCoursesTableBody');
    if (!dataset || dataset.length === 0) {
        tbody.html('<tr><td colspan="5" class="text-center text-muted py-5"><i class="fa-solid fa-box-open fs-3 mb-2"></i><br>Không tìm thấy môn học phù hợp với điều kiện lọc!</td></tr>');
        return;
    }

    let groupedData = {};
    dataset.forEach((course) => {
        let groupKey = `${course.namHoc} - ${course.hocKy}`; 
        
        if (!groupedData[groupKey]) {
            groupedData[groupKey] = { bat_buoc: [], tu_chon: [], khac: [] };
        }

        let t = course.type || '';
        if (t.endsWith('_tc') || t === 'tu_chon') {
            groupedData[groupKey].tu_chon.push(course);
        } else if (t.endsWith('_bb') || t === 'bat_buoc' || t === 'chuyen_nganh' || t === 'mon_chung' || t === 'ngoai_le') {
            groupedData[groupKey].bat_buoc.push(course);
        } else {
            groupedData[groupKey].khac.push(course);
        }
    });

    let html = '';
    
    for (let groupKey in groupedData) {
        let safeGroupId = groupKey.replace(/[^a-zA-Z0-9]/g, '_');

        // --- DÒNG CẤP 1: HỌC KỲ ---
        html += `
        <tr style="background-color: #aebfd1; border-bottom: 1px solid #154c79;">
            <td colspan="5" class="py-2 px-3">
                <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <span class="fw-bold text-dark" style="font-size: 15px;">${groupKey}</span>
                    <button type="button" class="btn btn-sm fw-bold px-3 py-1 shadow-sm" style="font-size: 12px; border-radius: 50px; background-color: rgba(255,255,255,0.6); color: #154c79; border: 1px solid #154c79;" onclick="toggleSelectSemesterGroup('${safeGroupId}')">
                        <i class="fa-solid fa-check-double me-1"></i> Chọn tất cả
                    </button>
                </div>
            </td>
        </tr>`;

        // Hàm vẽ từng nhóm Bắt buộc / Tự chọn
        const renderSubGroup = (coursesArr, titleText, bgColor) => {
            if (!coursesArr || coursesArr.length === 0) return; 

            // --- DÒNG CẤP 2: BẮT BUỘC / TỰ CHỌN ---
            html += `
            <tr style="background-color: ${bgColor}; border-bottom: 1px solid #154c79;">
                <td colspan="5" class="py-2 px-3 fw-bold text-dark" style="font-size: 14.5px;">${titleText}</td>
            </tr>`;

            coursesArr.forEach((course) => {
                let typeBadge = '';
                let t = course.type || '';
                
                if (t.startsWith('cn_') || t === 'chuyen_nganh') typeBadge = '<span class="badge bg-primary">Chuyên ngành</span>';
                else if (t.startsWith('mc_') || t === 'mon_chung') typeBadge = '<span class="badge bg-success">Môn chung</span>';
                else if (t.startsWith('gdtc_') || t === 'ngoai_le') typeBadge = '<span class="badge bg-secondary">GDTC & GDQP</span>';
                else typeBadge = '<span class="badge bg-dark">Khác</span>';

                // Kiểm tra xem môn đã được thêm vào GPA hay chưa
                let isAlreadyAdded = myGPADataset.some(c => c.code === course.code || c.name.toLowerCase() === course.name.toLowerCase());
                
                // Hiển thị ô Checkbox hoặc Dấu tít xanh ở CỘT ĐẦU TIÊN
                let firstColHtml = '';
                if (isAlreadyAdded) {
                    firstColHtml = `<i class="fa-solid fa-circle-check text-success fs-5" title="Môn này đã có trong bảng điểm GPA"></i>`;
                } else {
                    firstColHtml = `<input type="checkbox" class="form-check-input cb-gpa-sys-item" value="${course.code}" onchange="updateGpaSelectedCount()" onclick="event.stopPropagation();">`;
                }

                let rowStyle = isAlreadyAdded ? 'background-color: #f1f5f9; opacity: 0.65;' : 'cursor: pointer;';
                let groupBadge = course.groupNote ? `<br><small class="text-info fw-bold" style="font-size: 11.5px;"><i class="fa-solid fa-layer-group me-1"></i>Nhóm: ${course.groupNote}</small>` : '';

                html += `
                <tr class="semester-row-${safeGroupId}" style="${rowStyle}" onclick="toggleGpaSysRowCheckbox(this, event, ${isAlreadyAdded})">
                    <!-- CỘT ĐẦU TIÊN: HIỂN THỊ CHECKBOX HOẶC DẤU TÍT XANH -->
                    <td class="text-center align-middle" style="width: 60px;">
                        ${firstColHtml}
                    </td>
                    <td class="text-center font-monospace fw-bold text-secondary align-middle" style="width: 15%;">${course.code}</td>
                    <td class="fw-bold text-dark align-middle">
                        ${course.name}
                        ${groupBadge}
                    </td>
                    <td class="text-center fw-bold text-primary align-middle" style="width: 12%;">${course.credits}</td>
                    <td class="text-center align-middle" style="width: 20%;">${typeBadge}</td>
                </tr>`;
            });
        };

        renderSubGroup(groupedData[groupKey].bat_buoc, 'Bắt buộc', '#fca5a5');
        renderSubGroup(groupedData[groupKey].tu_chon, 'Tự chọn', '#fca5a5');
        renderSubGroup(groupedData[groupKey].khac, 'Các môn khác', '#e2e8f0');
    }

    tbody.html(html);
}

// 5. CÁC HÀM TƯƠNG TÁC CHECKBOX & LỌC DỮ LIỆU
function toggleGpaSysRowCheckbox(rowElem, event, isAlreadyAdded) {
    if (isAlreadyAdded) return;
    let cb = $(rowElem).find('.cb-gpa-sys-item');
    if (cb.length && !cb.is(':disabled')) {
        cb.prop('checked', !cb.is(':checked'));
        updateGpaSelectedCount();
    }
}

// Chỉ chọn tất cả các môn ĐANG HIỂN THỊ trên bảng
function toggleSelectAllGpaSysCourses(masterCb) {
    let isChecked = $(masterCb).is(':checked');
    
    // Chỉ chọn các ô checkbox thuộc các dòng hiện đang hiển thị trên bảng (không bị ẩn bởi bộ lọc)
    $('#gpaSystemCoursesTableBody tr:not([style*="display: none"]) .cb-gpa-sys-item:not(:disabled)').prop('checked', isChecked);
    
    updateGpaSelectedCount();
}

// Chọn nhanh tất cả các môn trong một học kỳ cụ thể
function toggleSelectSemesterGroup(safeGroupId) {
    let rows = $(`.semester-row-${safeGroupId}`);
    let checkboxes = rows.find('.cb-gpa-sys-item:not(:disabled)');
    
    let allChecked = true;
    checkboxes.each(function() {
        if (!$(this).is(':checked')) {
            allChecked = false;
            return false;
        }
    });

    checkboxes.prop('checked', !allChecked);
    updateGpaSelectedCount();
}

function updateGpaSelectedCount() {
    let count = $('.cb-gpa-sys-item:checked').length;
    $('#gpaSelectedCountText').text(`Đã chọn: ${count} môn`);
}

function filterGpaSystemCourses() {
    let filterNH = $('#gpaSysNamHocFilter').val();
    let filterHK = $('#gpaSysHocKyFilter').val();
    let selectedType = $('#selectGpaSysCategory').val();
    let keyword = $('#txtSearchGpaSysCourse').val().toLowerCase().trim();

    currentFilteredSysCourses = SYSTEM_COURSE_DATABASE.filter(c => {
        let matchNH = filterNH === "" || c.namHoc === filterNH;
        let matchHK = filterHK === "" || c.hocKy === filterHK;
        let matchType = selectedType === 'all' || c.type === selectedType;
        let matchKeyword = keyword === '' || c.code.toLowerCase().includes(keyword) || c.name.toLowerCase().includes(keyword);
        
        return matchNH && matchHK && matchType && matchKeyword;
    });

    $('#cbGpaSysSelectAll').prop('checked', false);
    renderGpaSystemCoursesTable(currentFilteredSysCourses);
    updateGpaSelectedCount();
}

// 7. THÊM NHIỀU MÔN VÀO GPA CÙNG LÚC
function addSelectedGpaCoursesToDataset() {
    let selectedCodes = [];
    $('.cb-gpa-sys-item:checked').each(function() {
        selectedCodes.push($(this).val());
    });

    if (selectedCodes.length === 0) {
        alert("Vui lòng tích chọn ít nhất 1 môn học!");
        return;
    }

    let addedCount = 0;
    selectedCodes.forEach(code => {
        let courseTemplate = SYSTEM_COURSE_DATABASE.find(c => c.code === code);
        if (courseTemplate) {
            let newCourse = {
                id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
                code: courseTemplate.code,
                name: courseTemplate.name,
                credits: courseTemplate.credits,
                type: courseTemplate.type,
		namHoc: courseTemplate.namHoc || "",
hocKy: normalizeGpaHocKy(courseTemplate.hocKy || ""),
                note: courseTemplate.groupNote || "", // TỰ ĐỘNG GÁN GHI CHÚ NHÓM
                columns: [
                    { name: "Cột 1", percent1: "", score1: "", percent2: "", score2: "", percent3: "", score3: "" },
                    { name: "Cột 2", percent1: "", score1: "", percent2: "", score2: "", percent3: "", score3: "" }
                ],
                majors: ['1']
            };

            myGPADataset.push(newCourse);
            addedCount++;
        }
    });

    $('#gpaSystemSelectModal').modal('hide');
    renderGPAList(true);
    alert(`Đã thêm thành công ${addedCount} môn học vào Bảng tính GPA của bạn!`);
}

function normalizeGpaHocKy(rawHk) {
    if (!rawHk) return "";
    return String(rawHk).trim().replace(/Học kì/gi, "Học kỳ");
}

function getCourseSemesterInfo(course) {
    let nh = (course.namHoc || "").trim();
    let hk = normalizeGpaHocKy(course.hocKy || "");

    if ((!nh || !hk) && typeof SYSTEM_COURSE_DATABASE !== 'undefined') {
        let codeUpper = String(course.code || "").trim().toUpperCase();
        let nameLower = String(course.name || "").trim().toLowerCase();
        let found = SYSTEM_COURSE_DATABASE.find(db =>
            (codeUpper && db.code && db.code.toUpperCase() === codeUpper) ||
            (nameLower && db.name && db.name.trim().toLowerCase() === nameLower)
        );
        if (found) {
            if (!nh) nh = (found.namHoc || "").trim();
            if (!hk) hk = normalizeGpaHocKy(found.hocKy || "");
        }
    }
    return { namHoc: nh || "Khác", hocKy: hk || "Khác" };
}

function getGpaRankLabel(gpa4Str, credits) {
    if (gpa4Str === "0.00" && credits === 0) return "Chưa xếp loại";
    let score = parseFloat(gpa4Str);
    if (isNaN(score)) return "Chưa xếp loại";
    if (score >= 3.6) return "Xuất sắc";
    if (score >= 3.2) return "Giỏi";
    if (score >= 2.5) return "Khá";
    if (score >= 2.0) return "Trung bình";
    if (score >= 1.0) return "Yếu";
    return "Kém";
}

function getGpaTypeLabel(type) {
    const map = {
        'cn_bb': 'Chuyên ngành (BB)',
        'cn_tc': 'Chuyên ngành (TC)',
        'mc_bb': 'Môn chung (BB)',
        'mc_tc': 'Môn chung (TC)',
        'gdtc_bb': 'GDTC/GDQP (BB)',
        'gdtc_tc': 'GDTC/GDQP (TC)',
        'chuyen_nganh': 'Chuyên ngành',
        'mon_chung': 'Môn chung',
        'ngoai_le': 'GDTC / GDQP'
    };
    return map[type] || 'Khác';
}

// Lọc trùng môn học nhiều lần -> chỉ giữ lại kết quả cao nhất, ẩn các bản thấp hơn
function deduplicateHighestGpaCourses(courses) {
    // Tính điểm từng bản ghi trước (computeStatsForDataset đã tự lấy kết quả cao nhất trong các cột điểm của môn)
    let cloned = courses.map(c => Object.assign({}, c));
    computeStatsForDataset(cloned);

    let bestMap = new Map();
    cloned.forEach(c => {
        let key = (c.code && c.code.trim() !== "")
            ? c.code.trim().toUpperCase()
            : String(c.name || "").trim().toLowerCase();

        if (!bestMap.has(key)) {
            bestMap.set(key, c);
        } else {
            let prev = bestMap.get(key);
            let prev4 = prev.finalScore4 === "-" ? -1 : parseFloat(prev.finalScore4);
            let cur4 = c.finalScore4 === "-" ? -1 : parseFloat(c.finalScore4);
            let prev10 = prev.finalScore10 === "-" ? -1 : parseFloat(prev.finalScore10);
            let cur10 = c.finalScore10 === "-" ? -1 : parseFloat(c.finalScore10);

            if (cur4 > prev4 || (cur4 === prev4 && cur10 > prev10)) {
                bestMap.set(key, c);
            }
        }
    });

    return Array.from(bestMap.values());
}

window.onChangeExportGpaMode = function() {
    let mode = $('input[name="expGpaMode"]:checked').val() || 'semester';

    if (mode === 'semester') {
        $('#expGpaFilterRow').removeClass('d-none');
        $('#expGpaNamHocWrap').removeClass('d-none').attr('class', 'col-md-6');
        $('#expGpaHocKyWrap').removeClass('d-none');
        $('#expGpaAllHint').addClass('d-none');
    } else if (mode === 'year') {
        $('#expGpaFilterRow').removeClass('d-none');
        $('#expGpaNamHocWrap').removeClass('d-none').attr('class', 'col-12');
        $('#expGpaHocKyWrap').addClass('d-none');
        $('#expGpaAllHint').addClass('d-none');
    } else {
        $('#expGpaFilterRow').addClass('d-none');
        $('#expGpaAllHint').removeClass('d-none');
    }

    updateExportGpaPreview();
};

function getFilteredGpaCoursesForExport() {
    let mode = $('input[name="expGpaMode"]:checked').val() || 'semester';
    let selNH = $('#expGpaNamHoc').val() || '';
    let selHK = $('#expGpaHocKy').val() || '';
    let selMajor = (gpaConfig && gpaConfig.isDoubleMajor) ? ($('#expGpaMajor').val() || 'all') : 'all';

    let list = (myGPADataset || []).map(c => Object.assign({}, c, getCourseSemesterInfo(c))).filter(c => {
        if (selMajor !== 'all') {
            let cMajors = c.majors || ['1'];
            if (c.type === 'mon_chung' || c.type === 'ngoai_le') cMajors = ['1', '2'];
            if (!cMajors.includes(selMajor)) return false;
        }
        if (mode === 'semester') {
            return c.namHoc === selNH && c.hocKy === selHK;
        }
        if (mode === 'year') {
            return c.namHoc === selNH;
        }
        return true; // mode === 'all'
    });

    // Chế độ Toàn khóa: ẩn các lần học thấp hơn, chỉ giữ kết quả cao nhất của mỗi môn
    if (mode === 'all') {
        return deduplicateHighestGpaCourses(list);
    }

    computeStatsForDataset(list);
    return list;
}

window.openExportGpaExcelModal = function() {
    if (!myGPADataset || myGPADataset.length === 0) {
        alert("Chưa có học phần nào trong bảng điểm GPA để xuất Excel!");
        return;
    }

    let yearSet = new Set();
    let hasOtherYear = false;
    myGPADataset.forEach(c => {
        let info = getCourseSemesterInfo(c);
        if (info.namHoc === "Khác") hasOtherYear = true;
        else yearSet.add(info.namHoc);
    });

    let sortedYears = Array.from(yearSet).sort();
    let nhHtml = '';
    sortedYears.forEach(y => { nhHtml += `<option value="${y}">${y}</option>`; });
    if (hasOtherYear) nhHtml += `<option value="Khác">Chưa phân năm học</option>`;
    if (!nhHtml) nhHtml = `<option value="Khác">Chưa phân năm học</option>`;
    $('#expGpaNamHoc').html(nhHtml);

    // Mặc định chọn năm học mới nhất có trong bảng điểm
    if (sortedYears.length > 0) {
        $('#expGpaNamHoc').val(sortedYears[sortedYears.length - 1]);
    }

    if (gpaConfig && gpaConfig.isDoubleMajor) {
        $('#expGpaMajorGroup').removeClass('d-none');
        $('#expGpaMajor').html(`
            <option value="all">Tất cả các ngành</option>
            <option value="1">${gpaConfig.name1 || 'Ngành 1'}</option>
            <option value="2">${gpaConfig.name2 || 'Ngành 2'}</option>
        `).val(currentMajorFilter || 'all');
    } else {
        $('#expGpaMajorGroup').addClass('d-none');
    }

    $('#expGpaModeSem').prop('checked', true);
    onChangeExportGpaMode();
    $('#exportGpaExcelModal').modal('show');
};

window.updateExportGpaPreview = function() {
    let list = getFilteredGpaCoursesForExport();
    let stats = computeStatsForDataset(list);
    $('#expGpaPreviewCount').text(`${list.length} môn (${stats.credits} TC đạt)`);
    $('#expGpaPreviewScore').text(`${stats.gpa4} / ${stats.gpa10} (${getGpaRankLabel(stats.gpa4, stats.credits)})`);
};

// Hàm phụ: Lấy mảng Điểm thành phần của lần thi cao nhất (không hiện Lần 1/2/3)
function getBestComponentList(course) {
    if (!course.columns || course.columns.length === 0) {
        return [{ name: '-', percent: null, score: null }];
    }
    let attempt = course.bestAttempt || 1;
    return course.columns.map(col => {
        let rawName = (col.name || 'Thành phần').trim();
        // Bỏ chữ "Điểm " lặp thừa ở đầu cho bảng gọn mắt (VD: "Điểm quá trình" -> "Quá trình")
        let cleanName = rawName.replace(/^Điểm\s+/i, '');
        cleanName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);

        let p = col['percent' + attempt];
        if (p === undefined || p === '') p = (col.percent1 !== undefined && col.percent1 !== '') ? col.percent1 : col.percent;
        let s = col['score' + attempt];
        if (s === undefined || s === '') s = col.score1;

        let pNum = (p !== undefined && p !== '' && !isNaN(Number(p)) && Number(p) > 0) ? Number(p) / 100 : null;
        let sNum = (s !== undefined && s !== '' && !isNaN(Number(s))) ? Number(s) : null;
        return { name: cleanName, percent: pNum, score: sNum };
    });
}

window.confirmExportGpaToExcel = async function() {
    let mode = $('input[name="expGpaMode"]:checked').val() || 'semester';
    let selNH = $('#expGpaNamHoc').val() || '';
    let selHK = $('#expGpaHocKy').val() || '';
    let selMajor = (gpaConfig && gpaConfig.isDoubleMajor) ? ($('#expGpaMajor').val() || 'all') : 'all';

    let exportCourses = getFilteredGpaCoursesForExport();
    if (exportCourses.length === 0) {
        alert("Không có học phần nào trong phạm vi bạn vừa chọn!");
        return;
    }

    let btn = $('#btnConfirmExportGpaExcel');
    let originHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i>Đang tạo file...').prop('disabled', true);

    try {
        if (typeof ExcelJS === 'undefined') {
            await $.getScript("https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.3.0/exceljs.min.js");
            await $.getScript("https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js");
        }

        let overallStats = computeStatsForDataset(exportCourses);
        let overallRank = getGpaRankLabel(overallStats.gpa4, overallStats.credits);

        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'APMA K51 HCMUE';
        workbook.created = new Date();

        const mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : "..........";
        const tenSV = (currentUser && currentUser.name) ? currentUser.name : "..........";
        const khoa = (currentUser && currentUser.khoa) ? currentUser.khoa : "Toán - Tin học";
        let nganh = (currentUser && currentUser.chuyenNganh) ? currentUser.chuyenNganh : "Toán ứng dụng";
        if (gpaConfig && gpaConfig.isDoubleMajor) {
            if (selMajor === '1') nganh = gpaConfig.name1;
            else if (selMajor === '2') nganh = gpaConfig.name2;
        }

        let now = new Date();
        let pad = n => String(n).padStart(2, '0');
        let exportDateStr = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;

        // Theo Học kỳ / Theo Năm -> 13 cột (A-M) tách 3 cột con cho Điểm thành phần
        // Tất cả -> 10 cột (A-J) gọn gàng
        const showComponents = (mode === 'semester' || mode === 'year');
        const totalCols = showComponents ? 13 : 10;
        const lastColLetter = showComponents ? 'M' : 'J';
        const headerFreezeRow = showComponents ? 14 : 13;

        let scopeSubtitle = "BẢNG ĐIỂM TÍCH LŨY TOÀN KHÓA";
        let sheetName = "ToanKhoa";
        let fileSuffix = "ToanKhoa";

        if (mode === 'semester') {
            scopeSubtitle = `${selHK.toUpperCase()} - NĂM HỌC ${selNH.toUpperCase()}`;
            let hkShort = selHK.replace(/Học kỳ\s*/i, 'HK').replace(/\s+/g, '');
            sheetName = `${hkShort}_${selNH}`.replace(/[*?:\\/\[\]]/g, '').substring(0, 31);
            fileSuffix = `${selNH}_${hkShort}`;
        } else if (mode === 'year') {
            scopeSubtitle = `NĂM HỌC ${selNH.toUpperCase()} (CẢ NĂM)`;
            sheetName = `NamHoc_${selNH}`.replace(/[*?:\\/\[\]]/g, '').substring(0, 31);
            fileSuffix = `NamHoc_${selNH}`;
        }

        const borderColor = 'FFCBD5E1';
        const thinBorder = {
            top: { style: 'thin', color: { argb: borderColor } },
            left: { style: 'thin', color: { argb: borderColor } },
            bottom: { style: 'thin', color: { argb: borderColor } },
            right: { style: 'thin', color: { argb: borderColor } }
        };

        const ws = workbook.addWorksheet(sheetName, {
            views: [{ showGridLines: false, state: 'frozen', ySplit: headerFreezeRow }],
            pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
        });

        ws.columns = showComponents
            ? [
                { key: 'stt', width: 5.5 },
                { key: 'code', width: 12.5 },
                { key: 'name', width: 32 },
                { key: 'credits', width: 7.5 },
                { key: 'type', width: 17 },
                { key: 'compName', width: 23 },
                { key: 'compPct', width: 9.5 },
                { key: 'compScore', width: 8.5 },
                { key: 'score10', width: 8.5 },
                { key: 'score4', width: 8.5 },
                { key: 'letter', width: 9 },
                { key: 'status', width: 12 },
                { key: 'note', width: 18 }
            ]
            : [
                { key: 'stt', width: 6 },
                { key: 'code', width: 14 },
                { key: 'name', width: 40 },
                { key: 'credits', width: 9 },
                { key: 'type', width: 20 },
                { key: 'score10', width: 11 },
                { key: 'score4', width: 11 },
                { key: 'letter', width: 11 },
                { key: 'status', width: 14 },
                { key: 'note', width: 24 }
            ];

        // Quốc hiệu & Tên trường (Hàng 1-2)
        ws.mergeCells('A1:D1');
        ws.getCell('A1').value = 'TRƯỜNG ĐẠI HỌC SƯ PHẠM TP. HỒ CHÍ MINH';
        ws.getCell('A1').font = { name: 'Times New Roman', size: 11, bold: true, color: { argb: 'FF0F4C81' } };
        ws.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' };

        ws.mergeCells('A2:D2');
        ws.getCell('A2').value = `KHOA ${khoa.toUpperCase()}`;
        ws.getCell('A2').font = { name: 'Times New Roman', size: 11, bold: true, underline: true, color: { argb: 'FF334155' } };
        ws.getCell('A2').alignment = { horizontal: 'center', vertical: 'middle' };

        ws.mergeCells(`G1:${lastColLetter}1`);
        ws.getCell('G1').value = 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM';
        ws.getCell('G1').font = { name: 'Times New Roman', size: 11, bold: true, color: { argb: 'FF1E293B' } };
        ws.getCell('G1').alignment = { horizontal: 'center', vertical: 'middle' };

        ws.mergeCells(`G2:${lastColLetter}2`);
        ws.getCell('G2').value = 'Độc lập - Tự do - Hạnh phúc';
        ws.getCell('G2').font = { name: 'Times New Roman', size: 11, bold: true, underline: true, color: { argb: 'FF1E293B' } };
        ws.getCell('G2').alignment = { horizontal: 'center', vertical: 'middle' };
        ws.getRow(1).height = 20;
        ws.getRow(2).height = 20;

        // Tiêu đề chính (Hàng 4-5)
        ws.mergeCells(`A4:${lastColLetter}4`);
        ws.getCell('A4').value = 'BẢNG KẾT QUẢ HỌC TẬP SINH VIÊN';
        ws.getCell('A4').font = { name: 'Times New Roman', size: 18, bold: true, color: { argb: 'FF0F4C81' } };
        ws.getCell('A4').alignment = { horizontal: 'center', vertical: 'middle' };
        ws.getRow(4).height = 30;

        ws.mergeCells(`A5:${lastColLetter}5`);
        ws.getCell('A5').value = scopeSubtitle;
        ws.getCell('A5').font = { name: 'Times New Roman', size: 12.5, italic: true, bold: true, color: { argb: 'FFDC2626' } };
        ws.getCell('A5').alignment = { horizontal: 'center', vertical: 'middle' };
        ws.getRow(5).height = 22;

        // Thông tin sinh viên (Hàng 7-8)
        ws.mergeCells('A7:E7'); ws.getCell('A7').value = `Họ và tên: ${tenSV}`;
        ws.mergeCells(`F7:${lastColLetter}7`); ws.getCell('F7').value = `Mã số sinh viên: ${mssv}`;
        ws.mergeCells('A8:E8'); ws.getCell('A8').value = `Chuyên ngành: ${nganh}`;
        ws.mergeCells(`F8:${lastColLetter}8`); ws.getCell('F8').value = `Ngày xuất: ${exportDateStr}`;

        [7, 8].forEach(r => {
            ws.getRow(r).height = 24;
            for (let c = 1; c <= totalCols; c++) {
                let cell = ws.getCell(r, c);
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
                cell.font = { name: 'Times New Roman', size: 11.5, bold: true, color: { argb: 'FF1E293B' } };
                cell.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
                cell.border = thinBorder;
            }
        });

        // Khối 4 ô KPI Tổng quan (Hàng 10-11)
        const kpiBlocks = showComponents
            ? [
                { rangeLbl: 'A10:C10', rangeVal: 'A11:C11', lbl: 'GPA (HỆ 4.0)', val: Number(overallStats.gpa4), numFmt: '0.00', bg: 'FFFFF1F2', fg: 'FFBE123C' },
                { rangeLbl: 'D10:F10', rangeVal: 'D11:F11', lbl: 'TRUNG BÌNH (HỆ 10)', val: Number(overallStats.gpa10), numFmt: '0.00', bg: 'FFEFF6FF', fg: 'FF0F4C81' },
                { rangeLbl: 'G10:I10', rangeVal: 'G11:I11', lbl: 'TÍN CHỈ ĐẠT', val: overallStats.credits, numFmt: '#,##0', bg: 'FFECFDF5', fg: 'FF047857' },
                { rangeLbl: 'J10:M10', rangeVal: 'J11:M11', lbl: 'XẾP LOẠI HỌC LỰC', val: overallRank.toUpperCase(), numFmt: '@', bg: 'FFFEFCE8', fg: 'FFB45309' }
            ]
            : [
                { rangeLbl: 'A10:B10', rangeVal: 'A11:B11', lbl: 'GPA (HỆ 4.0)', val: Number(overallStats.gpa4), numFmt: '0.00', bg: 'FFFFF1F2', fg: 'FFBE123C' },
                { rangeLbl: 'C10:D10', rangeVal: 'C11:D11', lbl: 'TRUNG BÌNH (HỆ 10)', val: Number(overallStats.gpa10), numFmt: '0.00', bg: 'FFEFF6FF', fg: 'FF0F4C81' },
                { rangeLbl: 'E10:G10', rangeVal: 'E11:G11', lbl: 'TÍN CHỈ ĐẠT', val: overallStats.credits, numFmt: '#,##0', bg: 'FFECFDF5', fg: 'FF047857' },
                { rangeLbl: 'H10:J10', rangeVal: 'H11:J11', lbl: 'XẾP LOẠI HỌC LỰC', val: overallRank.toUpperCase(), numFmt: '@', bg: 'FFFEFCE8', fg: 'FFB45309' }
            ];

        ws.getRow(10).height = 22;
        ws.getRow(11).height = 30;
        kpiBlocks.forEach(k => {
            ws.mergeCells(k.rangeLbl);
            ws.mergeCells(k.rangeVal);
            let cLbl = ws.getCell(k.rangeLbl.split(':')[0]);
            let cVal = ws.getCell(k.rangeVal.split(':')[0]);
            cLbl.value = k.lbl;
            cLbl.font = { name: 'Arial', size: 9.5, bold: true, color: { argb: 'FF475569' } };
            cLbl.alignment = { horizontal: 'center', vertical: 'middle' };

            cVal.value = k.val;
            cVal.numFmt = k.numFmt;
            cVal.font = { name: 'Arial', size: 15, bold: true, color: { argb: k.fg } };
            cVal.alignment = { horizontal: 'center', vertical: 'middle' };

            const applyStyle = (rangeStr) => {
                let [s, e] = rangeStr.split(':');
                let sCol = ws.getCell(s).col, eCol = ws.getCell(e).col, rNum = ws.getCell(s).row;
                for (let col = sCol; col <= eCol; col++) {
                    let cell = ws.getCell(rNum, col);
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: k.bg } };
                    cell.border = thinBorder;
                }
            };
            applyStyle(k.rangeLbl);
            applyStyle(k.rangeVal);
        });

        // Header bảng chính
        if (showComponents) {
            // Header 2 tầng chuyên nghiệp (Hàng 13-14)
            ws.getRow(13).height = 24;
            ws.getRow(14).height = 24;

            const topCols = [
                { col: 1, label: 'STT' }, { col: 2, label: 'Mã HP' }, { col: 3, label: 'Tên học phần' },
                { col: 4, label: 'Số TC' }, { col: 5, label: 'Phân loại' },
                { col: 9, label: 'Hệ 10' }, { col: 10, label: 'Hệ 4.0' }, { col: 11, label: 'Điểm chữ' },
                { col: 12, label: 'Kết quả' }, { col: 13, label: 'Ghi chú' }
            ];
            topCols.forEach(item => {
                ws.mergeCells(13, item.col, 14, item.col);
                ws.getCell(13, item.col).value = item.label;
            });

            ws.mergeCells(13, 6, 13, 8);
            ws.getCell(13, 6).value = 'ĐIỂM THÀNH PHẦN';
            ws.getCell(14, 6).value = 'Thành phần';
            ws.getCell(14, 7).value = 'Trọng số';
            ws.getCell(14, 8).value = 'Điểm';

            for (let r = 13; r <= 14; r++) {
                for (let c = 1; c <= totalCols; c++) {
                    let cell = ws.getCell(r, c);
                    let isSubHeader = (r === 14 && c >= 6 && c <= 8);
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isSubHeader ? 'FF1E5A8A' : 'FF0F4C81' } };
                    cell.font = { name: 'Arial', size: isSubHeader ? 9.5 : 10, bold: true, color: { argb: 'FFFFFFFF' } };
                    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
                    cell.border = thinBorder;
                }
            }
        } else {
            const headerRow = ws.getRow(13);
            headerRow.height = 34;
            headerRow.values = ['STT', 'Mã HP', 'Tên học phần', 'Số TC', 'Phân loại', 'Hệ 10', 'Hệ 4.0', 'Điểm chữ', 'Kết quả', 'Ghi chú'];
            headerRow.eachCell(cell => {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F4C81' } };
                cell.font = { name: 'Arial', size: 10.5, bold: true, color: { argb: 'FFFFFFFF' } };
                cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
                cell.border = thinBorder;
            });
        }

        let currentRow = showComponents ? 15 : 14;
        let globalStt = 1;
        let totalAllCredits = 0;

        const appendCourseRow = (c, idx) => {
            let creds = parseInt(c.credits) || 0;
            totalAllCredits += creds;

            let isNonGpa = (c.type === 'ngoai_le' || (c.type || '').startsWith('gdtc_'));
            let hasScore = (c.finalScore10 !== "-");
            let statusText = !hasScore ? "Chưa có điểm" : (c.passed ? "Đạt" : "Chưa đạt");

            let noteParts = [];
            if (isNonGpa) noteParts.push("Không tính GPA");
            if (c.note && c.note !== "Đồng bộ từ Lịch học") noteParts.push(c.note);
            let noteText = noteParts.join(' | ');
            let zebraBg = (idx % 2 === 1) ? 'FFF8FAFC' : 'FFFFFFFF';

            if (!showComponents) {
                let row = ws.getRow(currentRow);
                row.height = 25;
                row.values = [
                    globalStt++, c.code || '-', c.name || '', creds, getGpaTypeLabel(c.type),
                    hasScore ? Number(c.finalScore10) : '-',
                    hasScore ? Number(c.finalScore4) : '-',
                    c.letter || '-', statusText, noteText
                ];

                row.eachCell((cell, colNum) => {
                    cell.font = { name: 'Arial', size: 10.5, color: { argb: 'FF1E293B' } };
                    cell.border = thinBorder;
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebraBg } };
                    cell.alignment = { vertical: 'middle', horizontal: (colNum === 3 || colNum === 10) ? 'left' : 'center', wrapText: true };

                    if (colNum === 2) cell.font = { name: 'Consolas', size: 10, bold: true, color: { argb: 'FF475569' } };
                    if (colNum === 3) cell.font = { name: 'Arial', size: 10.5, bold: true, color: { argb: 'FF0F172A' } };
                    if (colNum === 6 && hasScore) { cell.numFmt = '0.0'; cell.font = { name: 'Arial', size: 10.5, bold: true }; }
                    if (colNum === 7 && hasScore) { cell.numFmt = '0.0'; cell.font = { name: 'Arial', size: 10.5, bold: true, color: { argb: 'FF0F4C81' } }; }
                    if (colNum === 8) cell.font = { name: 'Arial', size: 10.5, bold: true, color: { argb: hasScore ? (c.passed ? 'FF0F4C81' : 'FFDC2626') : 'FF94A3B8' } };
                    if (colNum === 9) {
                        if (!hasScore) cell.font = { name: 'Arial', size: 10, italic: true, color: { argb: 'FF64748B' } };
                        else if (c.passed) { cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } }; cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF166534' } }; }
                        else { cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } }; cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFB91C1C' } }; }
                    }
                    if (colNum === 10) cell.font = { name: 'Arial', size: 9.5, italic: true, color: { argb: 'FF64748B' } };
                });
                currentRow++;
                return;
            }

            // CHẾ ĐỘ CÓ 3 CỘT ĐIỂM THÀNH PHẦN (MỖI THÀNH PHẦN 1 DÒNG, GỘP DỌC CÁC CỘT MÔN HỌC)
            let comps = getBestComponentList(c);
            let startRow = currentRow;
            let endRow = currentRow + comps.length - 1;
            let sttVal = globalStt++;

            comps.forEach((comp, cIdx) => {
                let r = ws.getRow(currentRow);
                r.height = 22;

                // Điền thông tin môn học ở dòng đầu tiên của môn
                if (cIdx === 0) {
                    r.getCell(1).value = sttVal;
                    r.getCell(2).value = c.code || '-';
                    r.getCell(3).value = c.name || '';
                    r.getCell(4).value = creds;
                    r.getCell(5).value = getGpaTypeLabel(c.type);
                    r.getCell(9).value = hasScore ? Number(c.finalScore10) : '-';
                    r.getCell(10).value = hasScore ? Number(c.finalScore4) : '-';
                    r.getCell(11).value = c.letter || '-';
                    r.getCell(12).value = statusText;
                    r.getCell(13).value = noteText;
                }

                // Điền 3 cột Điểm thành phần (6: Tên, 7: Trọng số %, 8: Điểm)
                r.getCell(6).value = comp.name;
                r.getCell(7).value = comp.percent !== null ? comp.percent : '-';
                r.getCell(8).value = comp.score !== null ? comp.score : '-';

                for (let colNum = 1; colNum <= 13; colNum++) {
                    let cell = r.getCell(colNum);
                    let isInnerRow = (cIdx > 0);
                    let isLastSubRow = (cIdx === comps.length - 1);

                    // Kẻ viền mảnh nét đứt giữa các thành phần cùng 1 môn, viền liền giữa các môn
                    cell.border = {
                        top: (colNum >= 6 && colNum <= 8 && isInnerRow)
                            ? { style: 'dotted', color: { argb: 'FFE2E8F0' } }
                            : { style: 'thin', color: { argb: borderColor } },
                        bottom: (colNum >= 6 && colNum <= 8 && !isLastSubRow)
                            ? { style: 'dotted', color: { argb: 'FFE2E8F0' } }
                            : { style: 'thin', color: { argb: borderColor } },
                        left: { style: 'thin', color: { argb: borderColor } },
                        right: { style: 'thin', color: { argb: borderColor } }
                    };

                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebraBg } };
                    cell.font = { name: 'Arial', size: 10, color: { argb: 'FF1E293B' } };
                    cell.alignment = {
                        vertical: 'middle',
                        horizontal: (colNum === 3 || colNum === 6 || colNum === 13) ? 'left' : 'center',
                        wrapText: true
                    };

                    if (colNum === 2) cell.font = { name: 'Consolas', size: 10, bold: true, color: { argb: 'FF475569' } };
                    if (colNum === 3) cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF0F172A' } };
                    if (colNum === 6) cell.font = { name: 'Arial', size: 9.5, color: { argb: 'FF334155' } };
                    if (colNum === 7) {
                        if (comp.percent !== null) cell.numFmt = '0%';
                        cell.font = { name: 'Arial', size: 9.5, color: { argb: 'FF64748B' } };
                    }
                    if (colNum === 8) {
                        if (comp.score !== null) {
                            cell.numFmt = '0.0';
                            cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF0F4C81' } };
                        } else {
                            cell.font = { name: 'Arial', size: 9.5, color: { argb: 'FF94A3B8' } };
                        }
                    }
                    if (colNum === 9 && hasScore) { cell.numFmt = '0.0'; cell.font = { name: 'Arial', size: 10.5, bold: true }; }
                    if (colNum === 10 && hasScore) { cell.numFmt = '0.0'; cell.font = { name: 'Arial', size: 10.5, bold: true, color: { argb: 'FF0F4C81' } }; }
                    if (colNum === 11) cell.font = { name: 'Arial', size: 10.5, bold: true, color: { argb: hasScore ? (c.passed ? 'FF0F4C81' : 'FFDC2626') : 'FF94A3B8' } };
                    if (colNum === 12) {
                        if (!hasScore) cell.font = { name: 'Arial', size: 9.5, italic: true, color: { argb: 'FF64748B' } };
                        else if (c.passed) { cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } }; cell.font = { name: 'Arial', size: 9.5, bold: true, color: { argb: 'FF166534' } }; }
                        else { cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } }; cell.font = { name: 'Arial', size: 9.5, bold: true, color: { argb: 'FFB91C1C' } }; }
                    }
                    if (colNum === 13) cell.font = { name: 'Arial', size: 9.5, italic: true, color: { argb: 'FF64748B' } };
                }
                currentRow++;
            });

            // Gộp dọc các cột ngoài (trừ 3 cột Điểm thành phần 6, 7, 8)
            if (endRow > startRow) {
                [1, 2, 3, 4, 5, 9, 10, 11, 12, 13].forEach(colIdx => {
                    ws.mergeCells(startRow, colIdx, endRow, colIdx);
                });
            }
        };

        // Đổ dữ liệu theo chế độ
        if (mode === 'year') {
            let hkGroups = {};
            exportCourses.forEach(c => {
                let hkKey = c.hocKy || "Khác";
                if (!hkGroups[hkKey]) hkGroups[hkKey] = [];
                hkGroups[hkKey].push(c);
            });

            let hkOrder = ['Học kỳ 1', 'Học kỳ 2', 'Học kỳ hè'];
            let sortedHks = Object.keys(hkGroups).sort((a, b) => {
                let iA = hkOrder.indexOf(a), iB = hkOrder.indexOf(b);
                if (iA === -1) iA = 99;
                if (iB === -1) iB = 99;
                return iA - iB;
            });

            sortedHks.forEach(hkKey => {
                let listInHk = hkGroups[hkKey];
                let hkStats = computeStatsForDataset(listInHk);

                ws.mergeCells(currentRow, 1, currentRow, totalCols);
                ws.getCell(currentRow, 1).value = `${hkKey.toUpperCase()} - NĂM HỌC ${selNH}  (${listInHk.length} học phần)`;
                ws.getCell(currentRow, 1).font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FF0F4C81' } };
                ws.getCell(currentRow, 1).alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
                ws.getRow(currentRow).height = 26;
                for (let c = 1; c <= totalCols; c++) {
                    ws.getCell(currentRow, c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0F2FE' } };
                    ws.getCell(currentRow, c).border = thinBorder;
                }
                currentRow++;

                listInHk.forEach((c, idx) => appendCourseRow(c, idx));

                ws.mergeCells(currentRow, 1, currentRow, 3);
                ws.getCell(currentRow, 1).value = `Tổng kết ${hkKey}:`;
                ws.getCell(currentRow, 4).value = hkStats.credits;
                ws.mergeCells(currentRow, 5, currentRow, totalCols);
                ws.getCell(currentRow, 5).value = `GPA Hệ 4.0: ${hkStats.gpa4}   |   TB Hệ 10: ${hkStats.gpa10}   |   Xếp loại kỳ: ${getGpaRankLabel(hkStats.gpa4, hkStats.credits)}`;
                ws.getRow(currentRow).height = 24;
                for (let c = 1; c <= totalCols; c++) {
                    let cell = ws.getCell(currentRow, c);
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
                    cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF334155' } };
                    cell.border = thinBorder;
                    cell.alignment = { vertical: 'middle', horizontal: c === 1 ? 'right' : (c === 4 ? 'center' : 'left'), indent: c === 5 ? 1 : 0 };
                }
                currentRow++;
            });
        } else {
            exportCourses.forEach((c, idx) => appendCourseRow(c, idx));
        }

        // Dòng Tổng kết cuối bảng
        let totalLabel = mode === 'semester'
            ? `TỔNG KẾT ${selHK.toUpperCase()}`
            : (mode === 'year' ? `TỔNG KẾT NĂM HỌC ${selNH}` : 'TỔNG KẾT TOÀN KHÓA');

        ws.mergeCells(currentRow, 1, currentRow, 3);
        ws.getCell(currentRow, 1).value = totalLabel;
        ws.getCell(currentRow, 4).value = totalAllCredits;
        ws.mergeCells(currentRow, 5, currentRow, totalCols);
        ws.getCell(currentRow, 5).value = `Tín chỉ đạt: ${overallStats.credits} TC   •   GPA Hệ 4.0: ${overallStats.gpa4}   •   Hệ 10: ${overallStats.gpa10}   •   Xếp loại: ${overallRank}`;
        ws.getRow(currentRow).height = 30;

        for (let c = 1; c <= totalCols; c++) {
            let cell = ws.getCell(currentRow, c);
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F4C81' } };
            cell.font = { name: 'Arial', size: 10.5, bold: true, color: { argb: 'FFFFFFFF' } };
            cell.border = thinBorder;
            cell.alignment = { vertical: 'middle', horizontal: c === 1 ? 'right' : (c === 4 ? 'center' : 'left'), indent: c === 5 ? 1 : 0 };
        }
        currentRow += 2;

        // Ghi chú thang điểm ở chân trang
        ws.mergeCells(currentRow, 1, currentRow, totalCols);
        ws.getCell(currentRow, 1).value = 'Ghi chú: Thang điểm quy đổi: A (8.5–10 | 4.0), B+ (7.8–8.4 | 3.5), B (7.0–7.7 | 3.0), C+ (6.3–6.9 | 2.5), C (5.5–6.2 | 2.0), D+ (4.8–5.4 | 1.5), D (4.0–4.7 | 1.0), F (<4.0 | 0.0). Các học phần GDTC & GDQP không tính vào điểm trung bình tích lũy.';
        ws.getCell(currentRow, 1).font = { name: 'Times New Roman', size: 10, italic: true, color: { argb: 'FF64748B' } };
        ws.getCell(currentRow, 1).alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
        ws.getRow(currentRow).height = 28;

        let cleanMssv = String(mssv).replace(/[^a-zA-Z0-9]/g, '');
        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `KetQuaHocTap_${cleanMssv}_${fileSuffix}.xlsx`);

        $('#exportGpaExcelModal').modal('hide');
        alert("Đã xuất file Excel Kết quả học tập thành công!");
    } catch (err) {
        console.error("Lỗi xuất Excel GPA:", err);
        alert("Có lỗi xảy ra khi xuất file Excel. Vui lòng thử lại!");
    } finally {
        btn.html(originHtml).prop('disabled', false);
    }
};
