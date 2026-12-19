// =========================================================================
// TRANGWEB/modules/tkb_core.js — LƯỚI THỜI KHÓA BIỂU, BỘ LỌC, NĂM/KỲ/TUẦN & QUẢN LÝ LỊCH HỌC
// =========================================================================
const TKB_SUBJECT_BAR_COLORS = [
    '#2563eb', // 1. Xanh dương
    '#e11d48', // 2. Đỏ tươi
    '#16a34a', // 3. Xanh lá tươi
    '#ea580c', // 4. Cam rực
    '#7c3aed', // 5. Tím
    '#ca8a04', // 6. Vàng đậm
    '#0284c7', // 7. Xanh biển sáng
    '#db2777', // 8. Hồng cánh sen
    '#92400e', // 9. Nâu đất
    '#475569', // 10. Xám chì
    '#4f46e5', // 11. Xanh chàm
    '#dc2626', // 12. Đỏ cờ
    '#0d9488', // 13. Xanh ngọc
    '#d97706', // 14. Vàng cam
    '#c026d3', // 15. Hồng tím
    '#1e40af', // 16. Xanh navy đậm
    '#9f1239', // 17. Đỏ rượu vang
    '#65a30d', // 18. Xanh cốm đậm
    '#f97316', // 19. Cam sáng
    '#6d28d9', // 20. Tím đậm
    '#0891b2', // 21. Xanh lơ
    '#e11d74', // 22. Hồng đỏ
    '#78350f', // 23. Nâu cà phê
    '#059669', // 24. Xanh lục bảo
    '#b45309', // 25. Cam đất
    '#3730a3', // 26. Tím chàm đậm
    '#be123c', // 27. Đỏ thẫm
    '#0369a1', // 28. Xanh đại dương
    '#a21caf', // 29. Tím hoa cà
    '#eab308', // 30. Vàng tươi
    '#15803d', // 31. Xanh rừng
    '#c2410c', // 32. Cam cháy
    '#5b21b6', // 33. Tím than
    '#ec4899', // 34. Hồng dâu
    '#0f766e', // 35. Xanh cổ vịt
    '#b91c1c', // 36. Đỏ gạch đậm
    '#1d4ed8', // 37. Xanh lam đậm
    '#a16207', // 38. Vàng nghệ đậm
    '#86198f', // 39. Tím nho
    '#334155'  // 40. Xám đá đậm
];
// Tự động chia màu thanh trái cố định theo tên môn (mọi buổi/tuần của cùng 1 môn luôn cùng 1 màu)
window.getSubjectBarColor = function(course) {
    let keySet = new Set();
    (globalTkbData || []).forEach(c => {
        if ((c.hinhThuc || '').toUpperCase().includes('VLE')) return;
        if (c.thu < 2 || c.thu > 8) return;
        let k = typeof getBaseSubjectName === 'function' ? getBaseSubjectName(c.mon) : '';
        keySet.add((!k || k === 'KHÁC') ? String(c.mon || 'KHÁC').trim().toUpperCase() : k);
    });

    let sortedKeys = Array.from(keySet).sort((a, b) => a.localeCompare(b, 'vi'));
    let curKey = typeof getBaseSubjectName === 'function' ? getBaseSubjectName(course.mon) : '';
    if (!curKey || curKey === 'KHÁC') curKey = String(course.mon || 'KHÁC').trim().toUpperCase();

    let idx = sortedKeys.indexOf(curKey);
    if (idx < 0) idx = 0;
    return TKB_SUBJECT_BAR_COLORS[idx % TKB_SUBJECT_BAR_COLORS.length];
};
window.currentTkbTypeFilter = 'all'; // 'all' | 'truong' | 'canhan'

function normalizeLoaiLich(rawVal) {
    let str = String(rawVal || '').toLowerCase().trim();
    if (str.includes('cá nhân') || str === 'canhan') return 'canhan';
    return 'truong'; // Mặc định dữ liệu cũ chưa điền cột N là Lịch học trong trường
}

function matchTkbTypeFilter(course, filterMode) {
    if (!filterMode || filterMode === 'all') return true;
    return (course.loaiLich || 'truong') === filterMode;
}

window.setTkbTypeFilter = function(mode) {
    window.currentTkbTypeFilter = mode;
    $('.btn-tkb-type-filter').removeClass('active text-white').css('background-color', '#ffffff');
    let activeBtn = $(`.btn-tkb-type-filter[data-mode="${mode}"]`);
    let bg = mode === 'truong' ? '#0f4c81' : (mode === 'canhan' ? '#10b981' : '#334155');
    activeBtn.addClass('active text-white').css('background-color', bg);
    filterAndRenderTKB();
};

function sanitizeGlobalTkbData() {
    if (!Array.isArray(globalTkbData)) return;
    globalTkbData.forEach(c => {
        // 1. Nếu main.js lỡ gán cột N vào classId thì trả về đúng loaiLich
        if (c.classId && (String(c.classId).includes('Lịch') || String(c.classId).toLowerCase().includes('cá nhân'))) {
            c.loaiLich = normalizeLoaiLich(c.classId);
            c.loaiLichText = c.loaiLich === 'canhan' ? "Lịch cá nhân" : "Lịch học trong trường";
            c.classId = "";
        }
        // 2. Tách #MãLớp ra khỏi Cơ sở (hinhThuc) và đưa về đúng classId
        if (c.hinhThuc && c.hinhThuc.includes('#')) {
            let m = c.hinhThuc.match(/#([^\s]+)/);
            if (m) {
                if (!c.classId) c.classId = m[1];
                c.hinhThuc = c.hinhThuc.replace(m[0], '').trim();
            }
        }
    });
}

function loadTKBView() {
    document.title = "Thời gian biểu | APMA K51 HCMUE";
    resetNavActive(); 
    $('#btnNavTKB').addClass('active'); 
    $('#tkbSection').removeClass('d-none');
    
    updateSystemUrl('view', 'tkb'); 
    if(window.innerWidth < 992) { sidebar.classList.remove('show'); overlay.classList.remove('show'); }
    setTimeout(() => { if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView(); }, 500);

    // Tận dụng cờ isGpaDataLoaded để biết dữ liệu đã tải xong lúc login chưa
    let isDataLoaded = window.isGpaDataLoaded === true;

    if (isDataLoaded || (typeof globalTkbData !== 'undefined' && globalTkbData.length > 0)) {
	sanitizeGlobalTkbData();
        filterAndRenderTKB();
        renderTkbToolBar();
    } else {
        loadThoiGianBieu(); 
    }

    // Xóa bỏ phụ thuộc vào length > 0 để tránh tải lại vô ích khi sinh viên không có deadline nào
    if (isDataLoaded || (typeof globalDeadlineData !== 'undefined' && globalDeadlineData.length > 0)) {
        $('#deadlineBox').removeClass('d-none');
        renderDeadlines();
    } else {
        loadDeadlines();
    }
}

function loadThoiGianBieu() {
    $('.tkb-personal-toolbar').remove();
    if (!currentUser) {
    $('#tkb-body').html(`<tr><td colspan="9" style="text-align: center; padding: 60px; color: #6b7280;"><i class="fa-solid fa-lock fs-1 mb-3 text-secondary"></i><br><h6 class="fw-bold">Bạn chưa đăng nhập</h6><p class="mb-3">Vui lòng đăng nhập để xem và tự điều chỉnh lịch học thời gian biểu cá nhân.</p><button class="btn btn-primary fw-bold px-4" onclick="openAddTkbModal(true)">Đăng nhập / Đăng ký</button></td></tr>`);
        $('#deadlineBox').addClass('d-none'); return;
    }

    let loadingHtml = `
    <tr>
    <td colspan="9" style="text-align: center; padding: 60px 20px; background: #f8fafc;">
            <div class="pro-triangle-loader mx-auto mb-4" style="width: 220px; height: 220px; position: relative;">
                <svg viewBox="0 0 200 200" width="100%" height="100%" style="overflow: visible;">
                    <polygon points="100,25 175,155 25,155" fill="none" stroke="#e2e8f0" stroke-width="3.5" stroke-linejoin="round"/>
                    <g class="pro-node" style="--i: 0; --c: #7dd3fc;"><circle cx="100" cy="25" r="18" /><text x="100" y="31">A</text></g>
                    <g class="pro-node" style="--i: 1; --c: #38bdf8;"><circle cx="137.5" cy="90" r="18" /><text x="137.5" y="96">P</text></g>
                    <g class="pro-node" style="--i: 2; --c: #0ea5e9;"><circle cx="175" cy="155" r="18" /><text x="175" y="161">C</text></g>
                    <g class="pro-node" style="--i: 3; --c: #0284c7;"><circle cx="100" cy="155" r="18" /><text x="100" y="161">N</text></g>
                    <g class="pro-node" style="--i: 4; --c: #0369a1;"><circle cx="25" cy="155" r="18" /><text x="25" y="161">B</text></g>
                    <g class="pro-node" style="--i: 5; --c: #0f4c81;"><circle cx="62.5" cy="90" r="18" /><text x="62.5" y="96">M</text></g>
                </svg>
            </div>
            <div class="fw-bold" style="font-size: 17px; color: #0f4c81; letter-spacing: 0.5px;">Đang đồng bộ Thời khóa biểu...</div>
            <div class="text-muted small mt-1">Vui lòng chờ trong giây lát</div>
        </td>
    </tr>`;
    
    $('#tkb-body').html(loadingHtml);
    
    for (let thu = 2; thu <= 8; thu++) {
    $(`#th-day-${thu}`).show().css("width", "calc((100% - 120px) / 7)");
}
    
    $.ajax({
        url: SCRIPT_URL + "?action=getTKBUser&mssv=" + currentUser.mssv + "&_=" + new Date().getTime(), 
        method: "GET", dataType: "json", cache: false,
        success: function(data) { processTKBData(data); renderTkbToolBar(); },
        error: function() { $('#tkb-body').html('<tr><td colspan="9" class="text-danger text-center">Lỗi khi tải dữ liệu TKB!</td></tr>'); }
    });
}

function renderTkbToolBar() {
    $('.tkb-personal-toolbar').remove();
    let curMode = window.currentTkbTypeFilter || 'all';
    let toolbarHtml = `
        <div class="tkb-personal-toolbar d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div class="d-flex flex-wrap align-items-center gap-2">
                <div class="tkb-segmented-control" role="group">
                    <button type="button" class="btn btn-sm btn-tkb-type-filter ${curMode === 'all' ? 'active' : ''}" data-mode="all" onclick="setTkbTypeFilter('all')">Cả 2</button>
                    <button type="button" class="btn btn-sm btn-tkb-type-filter ${curMode === 'truong' ? 'active' : ''}" data-mode="truong" onclick="setTkbTypeFilter('truong')">Trong trường</button>
                    <button type="button" class="btn btn-sm btn-tkb-type-filter ${curMode === 'canhan' ? 'active' : ''}" data-mode="canhan" onclick="setTkbTypeFilter('canhan')">Cá nhân</button>
                </div>
                <button class="btn btn-sm tkb-action-btn tkb-btn-refresh" onclick="loadThoiGianBieu(); loadDeadlines();" title="Tải lại Thời khóa biểu & Deadline">
                    <i class="fa-solid fa-rotate-right"></i> Làm mới
                </button>
            </div>

            <div class="d-flex gap-2 flex-wrap align-items-center">
                <button class="btn btn-sm tkb-action-btn tkb-btn-sync" onclick="openSystemTkbModal()">
                    <i class="fa-solid fa-cloud-arrow-down"></i> Đồng bộ Lịch
                </button>
                <button class="btn btn-sm tkb-action-btn tkb-btn-manage" onclick="openManageTkbListModal()">
                    <i class="fa-solid fa-calendar-days"></i> Lịch học
                </button>
                <button class="btn btn-sm tkb-action-btn tkb-btn-deadline" onclick="openManageDeadlineListModal()">
                    <i class="fa-solid fa-thumbtack"></i> Deadline
                </button>

                <div class="dropdown">
                    <button class="btn btn-sm tkb-action-btn tkb-btn-export dropdown-toggle"
                            type="button" data-bs-toggle="dropdown" aria-expanded="false">
                        <i class="fa-solid fa-file-export"></i> Xuất Lịch
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end shadow-lg border-0 p-2" style="min-width: 225px; border-radius: 12px; z-index: 1050;">
                        <li>
                            <button class="dropdown-item py-2 px-3 rounded fw-bold d-flex align-items-center gap-2" style="color: #15803d; font-size: 13.5px;" onclick="openExportCalendarModal()">
                                <i class="fa-solid fa-calendar-plus text-success" style="width: 18px; text-align: center;"></i> Xuất Google Lịch (.ics)
                            </button>
                        </li>
                        <li>
                            <button class="dropdown-item py-2 px-3 rounded fw-bold d-flex align-items-center gap-2" style="color: #0369a1; font-size: 13.5px;" onclick="exportHocNhomTKBToExcel(event)">
                                <i class="fa-solid fa-file-excel text-info" style="width: 18px; text-align: center;"></i> Xuất Excel
                            </button>
                        </li>
                        <li>
                            <button class="dropdown-item py-2 px-3 rounded fw-bold d-flex align-items-center gap-2" style="color: #047857; font-size: 13.5px;" onclick="exportHocNhomTKBToImage(event)">
                                <i class="fa-solid fa-camera text-success" style="width: 18px; text-align: center;"></i> Xuất Ảnh 4K
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
        </div>`;

    if ($('#tkbToolbarHost').length) {
        $('#tkbToolbarHost').html(toolbarHtml);
    } else {
        $('.table-box').before(toolbarHtml);
    }
}

function getBaseSubjectName(name) {
    if (!name) return "KHÁC";
    
    // ĐÃ THÊM: Loại bỏ phần "MÃ_HP - " ở đầu chuỗi (nếu có) trước khi xử lý tiếp
    let cleanName = name.replace(/^([a-zA-Z0-9_\.]+)\s*-\s*/, '');
    
    let base = cleanName.toLowerCase()
        .replace(/\(.*?\)/g, "") 
        .replace(/(tiểu luận kết thúc học phần|tiểu luận|kiểm tra quá trình|kiểm tra giữa học phần|kiểm tra kết thúc học phần|kiểm tra|học bù|tự học)/g, "")
        .replace(/^[\s-:]+/, '').replace(/[\s-:]+$/, '').replace(/\s+/g, ' ').trim();
        
    if (base.endsWith("vecto")) { base = base.slice(0, -5) + "vector"; }
    return base.toUpperCase() || "KHÁC";
}

function getNoteFromSubject(c) {
    let monLower = (c.mon || "").toLowerCase(); let phongLower = (c.phong || "").toLowerCase(); let hinhThucLower = (c.hinhThuc || "").toLowerCase();
    let dateMatch = (c.mon || "").match(/\d{1,2}\/\d{1,2}/);
    let dateStr = dateMatch ? ` <br><small class="text-muted">(${dateMatch[0]})</small>` : '';
   if (monLower.includes('tự học') || phongLower.includes('tự học') || hinhThucLower.includes('tự học')) return `<span class="fw-bold" style="color: #16a34a;">Tự học${dateStr}</span>`;
	
    if (monLower.includes('kiểm tra kết thúc học phần')) return `<span class="fw-bold" style="color: #dc2626;">Kiểm tra Kết thúc học phần${dateStr}</span>`;
    if (monLower.includes('kiểm tra giữa học phần')) return `<span class="fw-bold" style="color: #dc2626;">Kiểm tra Giữa học phần${dateStr}</span>`;
    if (monLower.includes('kiểm tra quá trình')) return `<span class="fw-bold" style="color: #dc2626;">Kiểm tra Quá Trình${dateStr}</span>`;
    if (monLower.includes('kiểm tra')) return `<span class="fw-bold" style="color: #dc2626;">Kiểm tra${dateStr}</span>`;
    if (monLower.includes('bù')) return `<span class="fw-bold" style="color: #d97706;">Học bù${dateStr}</span>`;
    if (monLower.includes('thực hành')) return `<span class="fw-bold" style="color: #16a34a;">Thực hành${dateStr}</span>`;
    if (monLower.includes('bài tập')) return `<span class="fw-bold" style="color: #2563eb;">Bài tập${dateStr}</span>`;
    return '<span class="text-muted small">Chính khóa</span>';
}

// ----------------------------------------------------
// HÀM 1: MỞ BẢNG TỔNG HỢP TKB (Sắp xếp theo Ngày thực tế diễn ra sớm nhất)
// ----------------------------------------------------
function openManageTkbListModal() {
    if (typeof openUnifiedTkbHub === 'function') {
        openUnifiedTkbHub('list');
    }
}

function closeAndOpenEditTkb(sheetRowIndex) {
    openEditTkbModal(sheetRowIndex);
}
function checkAndExtractUrl(text) { 
    let urlRegex = /(https?:\/\/[^\s]+)/g; let match = text.match(urlRegex); return match ? match[0] : null; 
}

function processTKBData(data) {
    globalTkbData = data.map((row) => {
        let lastElement = row.pop(); 
        let actualRowIndex = -1;
        let isSystemFlag = false;

        if (typeof lastElement === 'string' && lastElement.startsWith('SYS_')) {
            isSystemFlag = true;
            actualRowIndex = lastElement; 
        } else {
            actualRowIndex = parseInt(lastElement) || -1;
        }

       let loaiLichRaw = row[12] || "";
let loaiLichCode = (typeof normalizeLoaiLich === 'function')
    ? normalizeLoaiLich(loaiLichRaw)
    : (String(loaiLichRaw).toLowerCase().includes('cá nhân') ? 'canhan' : 'truong');
let loaiLichText = loaiLichCode === 'canhan' ? "Lịch cá nhân" : "Lịch học trong trường";

let extractedClassId = "";
let hinhThucRaw = row[4] || "";
if (hinhThucRaw.includes("#")) {
    let match = hinhThucRaw.match(/#([^\s]+)/);
    if (match) {
        extractedClassId = match[1];
        hinhThucRaw = hinhThucRaw.replace(match[0], '').trim();
        row[4] = hinhThucRaw;
    }
}

if (isSystemFlag && !extractedClassId) {
    let parts = actualRowIndex.split('_');
    if (parts.length >= 2) extractedClassId = parts[1];
}

return {
    thu: parseInt(row[0]) || 0, tietBd: parseInt(row[1]) || 0, soTiet: parseInt(row[2]) || 1,
    thoiGian: row[3] || "", hinhThuc: row[4] || "", mon: row[5] || "", phong: row[6] || "",
    gv: row[7] || "", color: row[8] || "#e0f2fe", ngayBatDau: row[9] || "", ngayKetThuc: row[10] || "",
    ngayNgoaiLe: row[11] || "", classId: extractedClassId,
    loaiLich: loaiLichCode, loaiLichText: loaiLichText,
    sheetRowIndex: actualRowIndex, isSystem: isSystemFlag
};
   }).filter(c => (c.thu >= 2 && c.thu <= 8 && c.tietBd >= 1) || (c.hinhThuc || '').toUpperCase().includes('VLE') || (c.phong || '').toUpperCase().includes('VLE'));

        if (typeof sanitizeGlobalTkbData === 'function') sanitizeGlobalTkbData();
    
    filterAndRenderTKB();
    autoSyncTkbToGpa();
    renderDeadlines(); // <--- ĐẢM BẢO DEADLINE ĐƯỢC RENDER ĐỒNG THỜI CÙNG TKB
	if (typeof updatePersonalNotificationBell === 'function') updatePersonalNotificationBell();
}

function getAutoLink(locationName, customLink) {
    if (customLink && customLink.trim() !== "") return customLink;
    if (!locationName) return "#";
    const loc = locationName.toUpperCase();
    if (loc.includes("AN DƯƠNG VƯƠNG") || loc.includes("ADV")) return "https://maps.app.goo.gl/Q8dRKtTZcqGeuEmy5";
    if (loc.includes("LÊ VĂN SỸ") || loc.includes("LVS")) return "https://maps.app.goo.gl/7zCgiMmscdPFfCFv5";
    if (loc.includes("LẠC LONG QUÂN") || loc.includes("LLQ")) return "https://maps.app.goo.gl/oV1mXHYDuW44cGbN6";
    if (loc.includes("LÊ THỊ RIÊNG") || loc.includes("CVLTR")) return "https://maps.app.goo.gl/K7GzwaEcJwSb9dwGA";
 if (loc.includes("NTD.PHU THO")) return "https://maps.app.goo.gl/GUJQhfFCiGL9ss4f9";
    if (loc.includes("PHÂN HIỆU LONG AN") || loc.includes("PHLA")) return "https://maps.app.goo.gl/KNwjk6CUQZM44CZ16";
    return "#";
}

function renderTKBTable(courses) {
    const tbody = document.getElementById('tkb-body'); if (!tbody) return;
    const totalRows = 16;
    const occupied = Array.from({ length: totalRows + 1 }, () => Array(9).fill(false));

    const TIET_START_HOURS = {
        1: "06:30", 2: "07:20", 3: "08:10", 4: "09:10", 5: "10:00", 6: "10:50",
        7: "12:30", 8: "13:20", 9: "14:10", 10: "15:10", 11: "16:00", 12: "16:50",
        13: "17:45", 14: "18:35", 15: "19:30", 16: "20:20"
    };

    // Cập nhật thống kê nhanh số buổi học tuần này trên Header
    if ($('#tkbWeekStatsBadge').length) {
        let filterLabel = window.currentTkbTypeFilter === 'truong' ? ' (Trong trường)'
            : (window.currentTkbTypeFilter === 'canhan' ? ' (Cá nhân)' : '');
        $('#tkbWeekStatsBadge').html(`<i class="fa-solid fa-layer-group"></i> ${courses.length} buổi học tuần này${filterLabel}`);
    }

    // Xác định cột ngày hôm nay (nếu nằm trong tuần đang xem)
    let today = new Date();
    today.setHours(0, 0, 0, 0);
    let todayThu = null;
    for (let thu = 2; thu <= 8; thu++) {
        let d = new Date(currentSelectedMonday);
        d.setDate(d.getDate() + (thu - 2));
        d.setHours(0, 0, 0, 0);
        if (d.getTime() === today.getTime()) { todayThu = thu; break; }
    }

    // 1. Quét dữ liệu: Xác định các ngày trong tuần có sự kiện/lịch học
    let hasCourse = Array(9).fill(false);
    courses.forEach(c => {
        if (c.thu >= 2 && c.thu <= 8) hasCourse[c.thu] = true;
    });

    // 2. Xác định trọng số (độ rộng) và trạng thái hiển thị của từng cột (luôn hiện Chủ nhật)
    let hideDay = Array(9).fill(false);
    let weights = Array(9).fill(1);

    if (courses.length > 0) {
        let hasEventMonToSat = false;
        for (let i = 2; i <= 7; i++) {
            if (hasCourse[i]) { hasEventMonToSat = true; break; }
        }
        if (!hasEventMonToSat && hasCourse[8]) {
            for (let i = 2; i <= 7; i++) weights[i] = 1;
            weights[8] = 3;
        } else {
            for (let i = 2; i <= 8; i++) {
                weights[i] = hasCourse[i] ? 2.5 : 1;
            }
        }
    }

    // 3. Cập nhật thẻ <th> Header & Cân đối lại tỉ lệ width
    let totalWeight = 0;
    for (let thu = 2; thu <= 8; thu++) {
        if (!hideDay[thu]) totalWeight += weights[thu];
    }
    for (let thu = 2; thu <= 8; thu++) {
        if (hideDay[thu]) {
            $(`#th-day-${thu}`).hide();
        } else {
            let colWidth = `calc((100% - 120px) * ${weights[thu]} / ${totalWeight})`;
            $(`#th-day-${thu}`).show().css("width", colWidth);
        }
    }

    // Nhóm các môn có khả năng trùng lịch
    let dailyGroups = {};
    for (let thu = 2; thu <= 8; thu++) {
        dailyGroups[thu] = [];
        let dayCourses = courses.filter(c => c.thu === thu).sort((a, b) => a.tietBd - b.tietBd);
        let currentGroup = null;
        for (let c of dayCourses) {
            let tietKt = parseInt(c.tietBd) + parseInt(c.soTiet || 1) - 1;
            if (!currentGroup) {
                currentGroup = { minTiet: parseInt(c.tietBd), maxTiet: tietKt, courses: [c] };
                dailyGroups[thu].push(currentGroup);
            } else if (parseInt(c.tietBd) <= currentGroup.maxTiet) {
                currentGroup.maxTiet = Math.max(currentGroup.maxTiet, tietKt);
                currentGroup.courses.push(c);
            } else {
                currentGroup = { minTiet: parseInt(c.tietBd), maxTiet: tietKt, courses: [c] };
                dailyGroups[thu].push(currentGroup);
            }
        }
    }

    // Kiểm tra khác cơ sở trong cùng 1 buổi (5 cơ sở chính)
    const TRACKED_CAMPUSES = ["An Dương Vương", "Lê Văn Sỹ", "Lạc Long Quân", "CV Lê Thị Riêng", "NTD Phú Thọ"];
    const getTrackedCampus = (rawHinhThuc) => {
        let name = typeof normalizeCampusName === 'function' ? normalizeCampusName(rawHinhThuc) : "";
        return TRACKED_CAMPUSES.includes(name) ? name : "";
    };
    const getCourseRenderKey = (c) => `${c.sheetRowIndex}_${c.thu}_${c.tietBd}_${c.mon}`;

    let diffCampusKeys = new Set();
    for (let thu = 2; thu <= 8; thu++) {
        ["Sáng", "Chiều", "Tối"].forEach(session => {
            let sessionCourses = courses
                .filter(c => c.thu === thu && getSessionByTiet(c.tietBd) === session && getTrackedCampus(c.hinhThuc) !== "")
                .sort((a, b) => a.tietBd - b.tietBd);
            let prevCampus = "";
            sessionCourses.forEach(c => {
                let curCampus = getTrackedCampus(c.hinhThuc);
                if (prevCampus && curCampus !== prevCampus) diffCampusKeys.add(getCourseRenderKey(c));
                prevCampus = curCampus;
            });
        });
    }

    const diffCampusNoteHtml = `
        <div class="tkb-alert-pill is-diff-campus">
            <i class="fa-solid fa-location-dot"></i> Khác cơ sở
        </div>`;

    const buildSubjectInnerHtml = (course) => {
        let rawHinhThuc = course.hinhThuc || "";
        let customLink = checkAndExtractUrl(rawHinhThuc);
        let displayHinhThuc = (customLink ? rawHinhThuc.replace(customLink, '') : rawHinhThuc)
            .replace(/#[^\s]+/g, '')
            .trim();

        const finalLink = getAutoLink(displayHinhThuc, customLink);
        let monDisplay = course.mon || "";

        let examTypes = ["Kiểm tra Quá trình", "Kiểm tra Giữa học phần", "Kiểm tra Kết thúc học phần"];
        let matchedExam = false;
        for (let type of examTypes) {
            let regex = new RegExp(`^(${type})\\s*[-:]?\\s*`, "i");
            if (regex.test(monDisplay)) {
                let subjectName = monDisplay.replace(regex, "").trim();
                monDisplay = `<span class="tkb-exam-text">${type}</span><br>${subjectName}`;
                matchedExam = true;
                break;
            }
        }
        if (!matchedExam && /^Kiểm tra\b/i.test(monDisplay)) {
            let parts = monDisplay.split(/\s*[-:]\s*/);
            if (parts.length > 1) {
                monDisplay = `<span class="tkb-exam-text">${parts[0]}</span><br>${parts.slice(1).join(' - ')}`;
            } else {
                monDisplay = `<span class="tkb-exam-text">${monDisplay}</span>`;
            }
        }

        let timeText = course.thoiGian
            ? course.thoiGian
            : `Tiết ${course.tietBd}-${parseInt(course.tietBd) + parseInt(course.soTiet || 1) - 1}`;

        let isOnlineLoc = (displayHinhThuc + " " + (course.phong || "")).toLowerCase().match(/online|meet|zoom|teams|họp/);
        let locIcon = isOnlineLoc ? 'fa-video' : 'fa-location-dot';

        let campusHtml = '';
        if (displayHinhThuc) {
            campusHtml = (finalLink && finalLink !== "#")
                ? `<div class="tkb-card-campus"><a href="${finalLink}" target="_blank" title="Mở địa điểm / liên kết"><i class="fa-solid ${locIcon}"></i> ${displayHinhThuc}</a></div>`
                : `<div class="tkb-card-campus"><span class="tkb-campus-pill"><i class="fa-solid ${locIcon}"></i> ${displayHinhThuc}</span></div>`;
        }

        return `
            <div class="subject">
                <div class="tkb-card-time"><i class="fa-regular fa-clock"></i> ${timeText}</div>
                ${campusHtml}
                <div class="tkb-card-title">${monDisplay}</div>
                ${course.phong ? `<span class="room">Phòng: ${course.phong}</span><br>` : ''}
                ${course.gv ? `<span class="teacher">GV: ${course.gv}</span>` : ''}
            </div>`;
    };

    // 4. Render các dòng dữ liệu <tr> <td>
    let tableHtml = "";
    for (let i = 1; i <= totalRows; i++) {
        let sessionEndClass = (i === 6 || i === 12) ? 'tkb-session-end' : '';
        tableHtml += `<tr data-tiet="${i}" class="${sessionEndClass}">`;

        if (i === 1) {
            tableHtml += `<td rowspan="6" class="col-buoi buoi-sang">Sáng</td>`;
        } else if (i === 7) {
            tableHtml += `<td rowspan="6" class="col-buoi buoi-chieu">Chiều</td>`;
        } else if (i === 13) {
            tableHtml += `<td rowspan="4" class="col-buoi buoi-toi">Tối</td>`;
        }

        tableHtml += `
            <td class="col-tiet">
                <span class="tkb-tiet-num">${i}</span>
                <span class="tkb-tiet-hour">${TIET_START_HOURS[i] || ''}</span>
            </td>`;

        for (let thu = 2; thu <= 8; thu++) {
            if (hideDay[thu]) continue;
            if (occupied[i][thu]) continue;

            let group = dailyGroups[thu].find(g => g.minTiet === i);

            if (group) {
                const len = group.maxTiet - group.minTiet + 1;
                for (let r = 0; r < len; r++) { if (i + r <= totalRows) occupied[i + r][thu] = true; }

               if (group.courses.length === 1) {
                    let course = group.courses[0];
                    let autoColor = course.color || "#e0f2fe";
                    let barColor = getSubjectBarColor(course);
                    let innerHtml = buildSubjectInnerHtml(course);
                    let showDiffCampus = diffCampusKeys.has(getCourseRenderKey(course)) ? diffCampusNoteHtml : '';

                    tableHtml += `
                    <td rowspan="${len}" class="td-subject" id="tkb-card-${course.sheetRowIndex}" style="background-color:${autoColor}; --subject-bar:${barColor};">
                        <div class="tkb-actions">
                            <button class="btn-tkb-act text-warning" onclick="openEditTkbModal('${course.sheetRowIndex}')" title="Sửa"><i class="fa-solid fa-pen"></i></button>
                            <button class="btn-tkb-act text-danger" onclick="promptDeletePersonalTkb('${course.sheetRowIndex}')" title="Xóa"><i class="fa-solid fa-trash"></i></button>
                        </div>
                        ${showDiffCampus}
                        ${innerHtml}
                    </td>`;
                } else {
                    tableHtml += `<td rowspan="${len}" class="td-subject is-conflict-cell">`;

                    group.courses.forEach((course, cIndex) => {
                        let innerBg = course.color || "#f8fafc";
                        let barColor = getSubjectBarColor(course);
                        let innerHtml = buildSubjectInnerHtml(course);

                        if (diffCampusKeys.has(getCourseRenderKey(course))) {
                            tableHtml += diffCampusNoteHtml;
                        }

                        tableHtml += `
                        <div id="tkb-card-${course.sheetRowIndex}" class="tkb-conflict-item" style="background-color:${innerBg}; --subject-bar:${barColor};">
                            <div class="tkb-actions" style="z-index: 10;">
                                <button class="btn-tkb-act text-warning" onclick="openEditTkbModal('${course.sheetRowIndex}')" title="Sửa"><i class="fa-solid fa-pen"></i></button>
                                <button class="btn-tkb-act text-danger" onclick="promptDeletePersonalTkb('${course.sheetRowIndex}')" title="Xóa"><i class="fa-solid fa-trash"></i></button>
                            </div>
                            ${innerHtml}
                        </div>`;

                        if (cIndex < group.courses.length - 1) {
                            tableHtml += `
                            <div class="tkb-alert-pill is-conflict">
                                <i class="fa-solid fa-triangle-exclamation"></i> Trùng lịch
                            </div>`;
                        }
                    });

                    tableHtml += `</td>`;
                }
            } else {
                let todayColCls = (todayThu === thu) ? 'is-today-col' : '';
                tableHtml += `<td class="day tkb-empty-cell ${todayColCls}" data-thu="${thu}" data-tiet="${i}"></td>`;
            }
        }
        tableHtml += `</tr>`;
    }
    tbody.innerHTML = tableHtml;
}

function fetchSemesterConfig() {
    $.ajax({
        url: SCRIPT_URL + "?action=getConfigHocKy",
        method: "GET", dataType: "json",
        success: function(data) { globalConfigHK = data; buildNamHocDropdown(); jumpToCurrentWeek(); }
    });
}

function buildNamHocDropdown() {
    let namHocs = [...new Set(globalConfigHK.map(item => item[0]))];
    let html = '<option value="">-- Chọn năm học --</option>';
    namHocs.forEach(nh => html += `<option value="${nh}">${nh}</option>`);
    $('#namHocSelect').html(html);
}

function onNamHocChange() {
    let selectedNH = $('#namHocSelect').val();
    let hks = globalConfigHK.filter(item => item[0] === selectedNH).map(item => item[1]);
    let html = '<option value="">-- Chọn học kỳ --</option>';
    hks.forEach(hk => html += `<option value="${hk}">${hk}</option>`);
    $('#hocKySelect').html(html).val('');
    $('#weekSelect').html('<option value="">-- Chọn tuần --</option>').val('');
	if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView();
}

function onHocKyChange() {
    let selectedNH = $('#namHocSelect').val(); 
    let selectedHK = $('#hocKySelect').val();
    let config = globalConfigHK.find(item => item[0] === selectedNH && item[1] === selectedHK);
    let html = '<option value="">-- Chọn tuần --</option>';
    if (config) {
        let startDate = parseDateString(config[2]); let numAcademicWeeks = parseInt(config[3]); let breakWeeks = (config[4] || "").split(',').map(w => parseInt(w.trim())).filter(w => !isNaN(w));
        if (startDate && numAcademicWeeks) {
            let startMonday = getMondayOfDate(startDate); let academicWk = 1; let calendarWk = 1; 
            while (academicWk <= numAcademicWeeks && calendarWk <= 52) {
                let m = new Date(startMonday); m.setDate(m.getDate() + ((calendarWk - 1) * 7));
                let s = new Date(m); s.setDate(s.getDate() + 6);
                let format = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
                if (breakWeeks.includes(calendarWk)) {
                    html += `<option value="${m.getTime()}" data-is-break="true" style="color: red; font-weight: bold;">Tuần Nghỉ Lễ (${format(m)} - ${format(s)})</option>`;
                } else {
                    html += `<option value="${m.getTime()}" data-is-break="false">Tuần ${academicWk} (${format(m)} - ${format(s)})</option>`;
                    academicWk++; 
                }
                calendarWk++; 
            }
        }
    }
    $('#weekSelect').html(html);
    if ($('#weekSelect option').length > 1) { $('#weekSelect').prop('selectedIndex', 1); onWeekChange(); } else {
        // NẾU KHÔNG CÓ TUẦN NÀO, VẪN PHẢI BÁO CÁO TRẠNG THÁI HIỆN TẠI LÊN MÁY CHỦ
        if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView();
    }
}

function onWeekChange() {
    let val = $('#weekSelect').val();
    if (val) {
        currentSelectedMonday = new Date(parseInt(val));
        updateTableHeaders(); 
        filterAndRenderTKB(); 
        renderDeadlines(); 
        
       if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView();
    }
}

let globalConfigHK = [];

let currentSelectedMonday = new Date();

function getMondayOfDate(d) {
    d = new Date(d); var day = d.getDay(), diff = d.getDate() - day + (day == 0 ? -6 : 1);
    return new Date(d.setHours(0,0,0,0));
}

function updateTableHeaders() {
    let today = new Date();
    today.setHours(0, 0, 0, 0);

    const fmtFullDate = (d) =>
        `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;

    for (let i = 2; i <= 8; i++) {
        let d = new Date(currentSelectedMonday);
        d.setDate(d.getDate() + (i - 2));
        d.setHours(0, 0, 0, 0);

        let isToday = (d.getTime() === today.getTime());
        let thName = i === 8 ? "Chủ nhật" : "Thứ " + i;
        let fullDate = fmtFullDate(d);
        let $th = $(`#th-day-${i}`);

        $th.removeClass('is-today');

        if (isToday) {
            $th.html(`
                <span style="color: #facc15; font-weight: 900; text-shadow: 0 0 10px rgba(250, 204, 21, 0.75);">${thName}</span>
                <br><small style="font-weight: 700; color: #fef08a;">(${fullDate})</small>
            `);
        } else {
            $th.html(`${thName}<br><small style="font-weight: 500; color: #bae6fd;">(${fullDate})</small>`);
        }
    }

    let weekText = $('#weekSelect option:selected').text() || '';
    let hk = $('#hocKySelect').val() || '';
    let nh = $('#namHocSelect').val() || '';
    if (weekText && !weekText.includes('--')) {
        let prefix = [hk, nh].filter(Boolean).join(' • ');
        $('#tkbHeaderSubtitle').text(prefix ? `${prefix} — ${weekText}` : weekText);
    }
}

function changeWeekBtn(delta) {
    let select = document.getElementById('weekSelect');
    if(select.selectedIndex === 0 && select.options.length > 1) { select.selectedIndex = 1; } 
    else { let newIndex = select.selectedIndex + delta; if (newIndex >= 1 && newIndex < select.options.length) { select.selectedIndex = newIndex; } }
    onWeekChange();
}

function jumpToCurrentWeek(forceRealTime = false) {
    let todayTime = new Date().getTime(); 
    let found = false; 
    let targetNH = "", targetHK = "", targetWeekSelectValue = "";

    // --- ƯU TIÊN SỐ 1: ÉP VỀ 2026-2027 HK1 NẾU CHƯA TỚI NGÀY BẮT ĐẦU ---
    // Chỉ kích hoạt khi KHÔNG phải do người dùng bấm nút Hiện tại (forceRealTime = false)
    if (!forceRealTime) {
        let targetConf = globalConfigHK.find(c => c[0] === '2026-2027' && (c[1] === 'Học kỳ 1'));
        if (targetConf) {
            let sDate = parseDateString(targetConf[2]);
            // Nếu đã có ngày bắt đầu và hôm nay NHỎ HƠN ngày bắt đầu đó -> Ép mở Tuần 1 HK1
            if (sDate && todayTime < sDate.getTime()) {
                targetNH = targetConf[0];
                targetHK = targetConf[1];
                targetWeekSelectValue = getMondayOfDate(sDate).getTime().toString();
                
                $('#namHocSelect').val(targetNH); 
                onNamHocChange(); 
                $('#hocKySelect').val(targetHK); 
                onHocKyChange(); 
                $('#weekSelect').val(targetWeekSelectValue); 
                onWeekChange();
                return; // KẾT THÚC HÀM TẠI ĐÂY
            }
        }
    }
    // ---------------------------------------------------------------------

    // --- ƯU TIÊN SỐ 2: TÌM THEO THỜI GIAN THỰC TẾ ---
    for (let conf of globalConfigHK) {
        let sDate = parseDateString(conf[2]); 
        let numAcademicWeeks = parseInt(conf[3]); 
        let breakWeeks = (conf[4] || "").split(',').map(w => parseInt(w.trim())).filter(w => !isNaN(w));
        if (sDate && numAcademicWeeks) {
            let startMon = getMondayOfDate(sDate); let acadWk = 1; let calWk = 1;
            while (acadWk <= numAcademicWeeks && calWk <= 52) {
                let m = new Date(startMon); m.setDate(m.getDate() + ((calWk - 1) * 7));
                let nextM = new Date(m); nextM.setDate(nextM.getDate() + 7);
                if (todayTime >= m.getTime() && todayTime < nextM.getTime()) { 
                    targetNH = conf[0]; targetHK = conf[1]; found = true; targetWeekSelectValue = m.getTime().toString(); break; 
                }
                if (!breakWeeks.includes(calWk)) { acadWk++; } calWk++;
            }
            if (found) break;
        }
    }

    if (found) {
        $('#namHocSelect').val(targetNH); onNamHocChange(); $('#hocKySelect').val(targetHK); onHocKyChange(); $('#weekSelect').val(targetWeekSelectValue); onWeekChange();
    } else {
        $('#namHocSelect').val(''); $('#hocKySelect').html('<option value="">-- Chọn học kỳ --</option>'); $('#weekSelect').html('<option value="">-- Chọn tuần --</option>');
        currentSelectedMonday = getMondayOfDate(new Date()); updateTableHeaders(); filterAndRenderTKB(); renderDeadlines();
    }
}

function filterAndRenderTKB() {
sanitizeGlobalTkbData();
    let isBreakWeek = $('#weekSelect').find(':selected').data('is-break') === true;
    let filteredData = globalTkbData.filter(c => {
	if (!matchTkbTypeFilter(c, window.currentTkbTypeFilter)) return false;
	if ((c.hinhThuc || '').toUpperCase().includes('VLE')) return false;
        if (c.thu < 2 || c.thu > 8 || c.tietBd < 1) return false;
        let classDateInThisWeek = new Date(currentSelectedMonday); classDateInThisWeek.setDate(classDateInThisWeek.getDate() + (c.thu - 2));
        let isRecurring = true; 
        if (c.ngayBatDau && c.ngayKetThuc) {
            let s = parseDateString(c.ngayBatDau); let e = parseDateString(c.ngayKetThuc);
            if (s && e) { let diffDays = (e - s) / (1000 * 60 * 60 * 24); if (diffDays <= 7) isRecurring = false; }
        }
        if (isBreakWeek && isRecurring) return false;
        if (c.ngayBatDau && c.ngayKetThuc) {
            let startDate = parseDateString(c.ngayBatDau); let endDate = parseDateString(c.ngayKetThuc);
            if (startDate && endDate) { if (classDateInThisWeek < startDate || classDateInThisWeek > endDate) return false; }
        } 
        if (c.ngayNgoaiLe && c.ngayNgoaiLe.trim() !== "") {
            let skipDates = c.ngayNgoaiLe.split(',').map(d => d.trim()); 
            let formattedClassDate = formatDateDDMMYYYY(classDateInThisWeek);
            if (skipDates.includes(formattedClassDate)) return false; 
        }
        return true; 
    }); 
    renderTKBTable(filteredData);
}

// BỔ SUNG: Hàm cập nhật chi tiết góc nhìn TKB
window.updateTkbDetailedView = function(actionName = "") {
    // 1. NẾU ĐANG THAO TÁC -> CHỈ HIỆN ĐANG THAO TÁC (Bỏ qua đoạn ghép thời gian biểu dài dòng)
    if (actionName) {
        if (typeof setDetailedView === 'function') setDetailedView(`Đang thao tác: ${actionName}`);
        return;
    }
    
    // 2. NẾU KHÔNG CÓ THAO TÁC NÀO -> GHI ĐẦY ĐỦ TGB - NĂM - HK - TUẦN
    let nh = $('#namHocSelect').val();
    let hk = $('#hocKySelect').val();
    let weekText = $('#weekSelect option:selected').text();
    
    let baseStr = "Thời gian biểu";
    if (nh && hk && weekText && weekText.indexOf('--') === -1) {
        let w = weekText.split('(')[0].trim(); // Tách lấy chữ "Tuần X"
        baseStr += ` - ${nh} - ${hk} - ${w}`;
    }
    
    if (typeof setDetailedView === 'function') setDetailedView(baseStr);
};

function detectSmartTkbColor(text) {
    if (!text) return null;
    let t = text.toUpperCase();

    if (t.includes("AN DƯƠNG VƯƠNG") || t.includes("AN DUONG VUONG") || /\bADV\b/.test(t)) return "#e0f2fe";
    if (t.includes("LÊ VĂN SỸ") || t.includes("LE VAN SY") || /\bLVS\b/.test(t)) return "#e6f9ef";
    if (t.includes("LẠC LONG QUÂN") || t.includes("LAC LONG QUAN") || /\bLLQ\b/.test(t)) return "#fff3e0";
    if (t.includes("PHÂN HIỆU LONG AN") || t.includes("LONG AN") || /\bPHLA\b/.test(t)) return "#fff5fb";
    if (t.includes("PHÚ THỌ") || t.includes("PHU THO") || t.includes("LÊ THỊ RIÊNG") || t.includes("LE THI RIENG") || /\bCVLTR\b/.test(t)) return "#fef9c3";
    if (t.includes("ONLINE") || t.includes("HỌP") || t.includes("MEET") || t.includes("ZOOM") || t.includes("TEAMS")) return "#f3e8ff";

    return null;
}

// Xác định buổi học theo tiết bắt đầu
function getSessionByTiet(tietBd) {
    let t = parseInt(tietBd, 10);
    if (t >= 1 && t <= 6) return "Sáng";
    if (t >= 7 && t <= 12) return "Chiều";
    if (t >= 13 && t <= 16) return "Tối";
    return "";
}

// Chuẩn hóa tên cơ sở để tránh báo nhầm (VD: "ADV" và "An Dương Vương" là cùng 1 cơ sở)
function normalizeCampusName(rawHinhThuc) {
    if (!rawHinhThuc) return "";
    let clean = String(rawHinhThuc)
        .replace(/(https?:\/\/[^\s]+)/g, '')
        .replace(/#[^\s]+/g, '')
        .trim();
    if (!clean) return "";

    let upper = clean.toUpperCase();
    // Bỏ qua các lớp Online / VLE / Tự học và ngoại lệ Phân hiệu Long An
    if (
        upper.includes("VLE") ||
        upper.includes("ONLINE") ||
        upper.includes("HỌP") ||
        upper.includes("TỰ HỌC") ||
        upper.includes("PHÂN HIỆU LONG AN") ||
        upper.includes("LONG AN") ||
        /\bPHLA\b/.test(upper)
    ) {
        return "";
    }

    if (upper.includes("AN DƯƠNG VƯƠNG") || upper.includes("AN DUONG VUONG") || /\bADV\b/.test(upper)) return "An Dương Vương";
    if (upper.includes("LÊ VĂN SỸ") || upper.includes("LE VAN SY") || /\bLVS\b/.test(upper)) return "Lê Văn Sỹ";
    if (upper.includes("LẠC LONG QUÂN") || upper.includes("LAC LONG QUAN") || /\bLLQ\b/.test(upper)) return "Lạc Long Quân";
    if (upper.includes("LÊ THỊ RIÊNG") || upper.includes("LE THI RIENG") || /\bCVLTR\b/.test(upper)) return "CV Lê Thị Riêng";
    if (upper.includes("PHÚ THỌ") || upper.includes("PHU THO")) return "NTD Phú Thọ";

    return clean;
}

// Kiểm tra 2 buổi học cùng Thứ có thực sự trùng ngày học nào không (đã trừ ngày ngoại lệ của cả 2)
function hasActualScheduleDateOverlap(a, b) {
    let thuA = parseInt(a.thu, 10);
    let thuB = parseInt(b.thu, 10);
    if (isNaN(thuA) || isNaN(thuB) || thuA !== thuB) return false;
    if (thuA < 2 || thuA > 8) return false;

    let aStart = parseDateString(a.ngayBatDau);
    let aEnd = parseDateString(a.ngayKetThuc) || aStart;
    let bStart = parseDateString(b.ngayBatDau);
    let bEnd = parseDateString(b.ngayKetThuc) || bStart;

    if (!aStart || !aEnd || !bStart || !bEnd) return true;

    let startMs = Math.max(aStart.getTime(), bStart.getTime());
    let endMs = Math.min(aEnd.getTime(), bEnd.getTime());
    if (startMs > endMs) return false;

    let aExc = new Set(String(a.ngayNgoaiLe || '').split(',').map(s => s.trim()).filter(Boolean));
    let bExc = new Set(String(b.ngayNgoaiLe || '').split(',').map(s => s.trim()).filter(Boolean));

    let targetDay = (thuA === 8) ? 0 : (thuA - 1);
    let cur = new Date(startMs);
    cur.setHours(0, 0, 0, 0);
    let endDate = new Date(endMs);
    endDate.setHours(0, 0, 0, 0);

    let offset = (targetDay - cur.getDay() + 7) % 7;
    cur.setDate(cur.getDate() + offset);

    while (cur <= endDate) {
        let dStr = formatDateDDMMYYYY(cur);
        if (!aExc.has(dStr) && !bExc.has(dStr)) {
            return true;
        }
        cur.setDate(cur.getDate() + 7);
    }
    return false;
}