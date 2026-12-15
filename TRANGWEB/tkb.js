// =========================================================================
// TRANGWEB/tkb.js — BỘ NẠP TRUNG TÂM CÁC MODULE THỜI KHÓA BIỂU (KHÔNG SỬA HTML)
// =========================================================================
(function () {
    const currentScript = document.currentScript || document.querySelector('script[src*="tkb.js"]');
    const basePath = currentScript
        ? currentScript.src.substring(0, currentScript.src.lastIndexOf('/') + 1)
        : 'TRANGWEB/';

    // Đổi số phiên bản khi cập nhật code TKB để trình duyệt không giữ cache cũ
    const TKB_VERSION = '2026.12.15';

    // Thứ tự nạp các module TKB theo đúng chuỗi phụ thuộc
    const TKB_MODULES = [
        'modules/tkb_core.js',      // Lưới TKB, bộ lọc, Năm/Kỳ/Tuần, bảng tổng hợp, helper cơ sở & màu
        'modules/tkb_form.js',      // Form Thêm/Sửa/Xóa lịch cá nhân, nhiều ca, kéo thả chọn tiết
        'modules/tkb_deadline.js',  // Quản lý Deadline cá nhân & checklist hoàn thành
        'modules/tkb_dongbo.js',    // Đồng bộ học phần hệ thống (MasterTKB) & kiểm tra trùng lịch
        'modules/tkb_datlich.js',   // Đặt lịch hẹn & Lịch học nhóm
        'modules/tkb_export.js'     // Xuất Google Calendar (.ics), Xuất Excel & Xuất Ảnh 4K
    ];

    if (document.readyState === 'loading') {
        for (let i = 0; i < TKB_MODULES.length; i++) {
            const src = basePath + TKB_MODULES[i] + '?v=' + TKB_VERSION;
            document.write('<script src="' + src + '"><\/script>');
        }
    } else {
        (function loadNext(idx) {
            if (idx >= TKB_MODULES.length) return;
            const s = document.createElement('script');
            s.src = basePath + TKB_MODULES[idx] + '?v=' + TKB_VERSION;
            s.async = false;
            s.onload = s.onerror = function () { loadNext(idx + 1); };
            document.head.appendChild(s);
        })(0);
    }
})();
