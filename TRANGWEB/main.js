// =========================================================================
// TRANGWEB/main.js — BỘ NẠP TRUNG TÂM CÁC MODULE (KHÔNG CẦN SỬA FILE HTML)
// =========================================================================
(function () {
    const currentScript = document.currentScript || document.querySelector('script[src*="main.js"]');
    const basePath = currentScript
        ? currentScript.src.substring(0, currentScript.src.lastIndexOf('/') + 1)
        : 'TRANGWEB/';

    // Đổi số phiên bản khi cập nhật code để trình duyệt không giữ cache cũ
    const APP_VERSION = '2026.12.15';

    // Danh sách các file module con theo đúng thứ tự phụ thuộc
    const MODULE_FILES = [
        'modules/core.js',          // Điều hướng, resetNavActive, đồng hồ, đếm ngược, ping online
        'modules/profile.js',       // Hồ sơ cá nhân & Ảnh đại diện
        'modules/weblinks.js',      // Tổng hợp Link hệ thống & cá nhân
        'modules/kho.js',           // Kho thư mục & tệp tin cá nhân
        'modules/gpa.js',           // CSDL môn học, tính GPA, Song ngành, Xuất Excel GPA
        'modules/chat.js',          // Khung Chat chung trang Thông báo
        'modules/thongbao.js',      // Tin tức - Thông báo, phân trang, chi tiết, bình luận, Deadline mini
        'modules/viewer.js',        // Trình xem Iframe/PDF/YouTube, LaTeX Viewer, Sidebar công cụ, Fullscreen lock
        'modules/hocphan.js',       // Học phần, Course Hub, tiến độ, ghi chú, đăng bài SV, kéo thả
        'modules/code.js',          // Không gian Share Code, tìm Code sidebar, Run Code UpCoder
        'modules/nhom.js',          // Chia sẻ Nhóm học tập
        'modules/kythi_cuochop.js', // Phòng thi thử & Cuộc họp trực tuyến
        'modules/admin.js',         // Quản lý Thành viên, Nhập vai, Lịch sử truy cập, MasterTKB
        'modules/tinnhan.js'        // Chuông thông báo cá nhân & Private Messages (nạp sau admin.js)
    ];

    if (document.readyState === 'loading') {
        // Nạp đồng bộ trong luồng parse HTML để mọi hàm sẵn sàng trước renluyen.js & Router
        for (let i = 0; i < MODULE_FILES.length; i++) {
            const src = basePath + MODULE_FILES[i] + '?v=' + APP_VERSION;
            document.write('<script src="' + src + '"><\/script>');
        }
    } else {
        // Dự phòng nếu main.js được nạp động sau khi trang đã parse xong
        (function loadNext(idx) {
            if (idx >= MODULE_FILES.length) return;
            const s = document.createElement('script');
            s.src = basePath + MODULE_FILES[idx] + '?v=' + APP_VERSION;
            s.async = false;
            s.onload = s.onerror = function () { loadNext(idx + 1); };
            document.head.appendChild(s);
        })(0);
    }
})();
