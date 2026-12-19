// =========================================================================
// TRANGWEB/modules/tkb_form.js — QUẢN LÝ & THÊM / SỬA LỊCH CÁ NHÂN TÍCH HỢP
// (GỘP CHUNG MÔN + CHỌN TUẦN RIÊNG TỪNG BUỔI + CHECK TRÙNG CÓ TRỪ NGÀY NGHỈ)
// =========================================================================

window.uTkbListFilterMode = 'all';       // 'all' | 'truong' | 'canhan'
window.uTkbFormMode = 'add';             // 'add' | 'edit'
window.uTkbEditingGroupKey = '';
window.uTkbDeletedSessions = [];         // [{ rowIndex, snapshot }]
window.uTkbGroupedMap = {};              // groupKey -> groupObj

const UTKB_TIME_MAP = {
    1:  { start: "06:30", end: "07:20" }, 2:  { start: "07:20", end: "08:10" },
    3:  { start: "08:10", end: "09:00" }, 4:  { start: "09:10", end: "10:00" },
    5:  { start: "10:00", end: "10:50" }, 6:  { start: "10:50", end: "11:40" },
    7:  { start: "12:30", end: "13:20" }, 8:  { start: "13:20", end: "14:10" },
    9:  { start: "14:10", end: "15:00" }, 10: { start: "15:10", end: "16:00" },
    11: { start: "16:00", end: "16:50" }, 12: { start: "16:50", end: "17:40" },
    13: { start: "17:40", end: "18:30" }, 14: { start: "18:30", end: "19:20" },
    15: { start: "19:20", end: "20:10" }, 16: { start: "20:20", end: "21:10" }
};

function escapeUTkbAttr(str) {
    return String(str || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

// Bóc tách loại buổi từ tên môn / hình thức để tô màu & giữ nguyên khi sửa nhóm gộp
function detectUTkbSessionType(c) {
    let monLower = String(c.mon || '').toLowerCase();
    let phongLower = String(c.phong || '').toLowerCase();
    let htLower = String(c.hinhThuc || '').toLowerCase();

    if (monLower.includes('kiểm tra kết thúc học phần')) {
        return { value: 'Kiểm tra Kết thúc học phần', label: 'Kiểm tra Kết thúc học phần', color: '#dc2626', cssClass: 'is-exam', order: 8 };
    }
    if (monLower.includes('kiểm tra giữa học phần')) {
        return { value: 'Kiểm tra Giữa học phần', label: 'Kiểm tra Giữa học phần', color: '#dc2626', cssClass: 'is-exam', order: 6 };
    }
    if (monLower.includes('kiểm tra quá trình')) {
        return { value: 'Kiểm tra Quá trình', label: 'Kiểm tra Quá trình', color: '#dc2626', cssClass: 'is-exam', order: 5 };
    }
    if (monLower.includes('kiểm tra')) {
        return { value: 'Kiểm tra', label: 'Kiểm tra', color: '#dc2626', cssClass: 'is-exam', order: 7 };
    }
    if (monLower.includes('tự học') || phongLower.includes('tự học') || htLower.includes('tự học')) {
        return { value: 'Tự học', label: 'Tự học', color: '#16a34a', cssClass: 'is-selfstudy', order: 4 };
    }
    if (monLower.includes('học bù') || /\bbù\b/.test(monLower)) {
        return { value: 'Học bù', label: 'Học bù', color: '#d97706', cssClass: 'is-makeup', order: 3 };
    }
    if (monLower.includes('thực hành')) {
        return { value: 'Thực hành', label: 'Thực hành', color: '#0284c7', cssClass: '', order: 2 };
    }
    if (monLower.includes('bài tập')) {
        return { value: 'Bài tập', label: 'Bài tập', color: '#2563eb', cssClass: '', order: 2 };
    }
    return { value: '', label: 'Chính khóa', color: '#64748b', cssClass: '', order: 0 };
}

function stripUTkbSessionPrefix(monName) {
    return String(monName || '')
        .replace(/^([a-zA-Z0-9_\.]+)\s*-\s*/, '')
        .replace(/^(Kiểm tra Kết thúc học phần|Kiểm tra Giữa học phần|Kiểm tra Quá trình|Kiểm tra|Tự học|Học bù)\s*[-:]?\s*/i, '')
        .trim();
}

function buildUTkbSessionMonName(baseMonInput, sessionTypeVal) {
    let raw = String(baseMonInput || '').trim();
    if (!sessionTypeVal) return raw;
    let cleanBase = stripUTkbSessionPrefix(raw);
    return cleanBase ? `${sessionTypeVal} - ${cleanBase}` : sessionTypeVal;
}

// Gom tất cả buổi CHUNG MÔN (Chính khóa + Kiểm tra + Tự học + VLE) vào 1 nhóm
function getUTkbGroupKey(c) {
    let baseMon = typeof getBaseSubjectName === 'function'
        ? getBaseSubjectName(c.mon || '')
        : String(c.mon || '').trim().toUpperCase();
    let sysFlag = c.isSystem ? 'SYS' : 'USR';
    return `${sysFlag}||${baseMon}`;
}

// =========================================================================
// 1. BỘ LỌC NĂM HỌC / HỌC KỲ & MỐC THỜI GIAN TUẦN
// =========================================================================
function buildUTkbSemesterFilters() {
    let nHocs = [...new Set((globalConfigHK || []).map(item => item[0]))];
    let hKys = [...new Set((globalConfigHK || []).map(item => item[1]))];

    let nhHtml = '<option value="">-- Tất cả năm học --</option>';
    nHocs.forEach(nh => nhHtml += `<option value="${nh}">${nh}</option>`);
    $('#uTkbNamHocFilter').html(nhHtml);

    let hkHtml = '<option value="">-- Tất cả học kỳ --</option>';
    hKys.forEach(hk => hkHtml += `<option value="${hk}">${hk}</option>`);
    $('#uTkbHocKyFilter').html(hkHtml);
}

function getUTkbSemesterWeeks(selectedNH, selectedHK) {
    let config = (globalConfigHK || []).find(item => item[0] === selectedNH && item[1] === selectedHK);
    if (!config) return null;

    let sDate = parseDateString(config[2]);
    let numAcademicWeeks = parseInt(config[3], 10);
    let breakWeeks = (config[4] || "").split(',').map(w => parseInt(w.trim(), 10)).filter(w => !isNaN(w));
    if (!sDate || !numAcademicWeeks) return null;

    let startMon = getMondayOfDate(sDate);
    startMon.setHours(0, 0, 0, 0);

    let weeks = [];
    let acadWk = 1, calWk = 1;
    let fmtShort = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;

    while (acadWk <= numAcademicWeeks && calWk <= 52) {
        let m = new Date(startMon);
        m.setDate(m.getDate() + ((calWk - 1) * 7));
        m.setHours(0, 0, 0, 0);

        let s = new Date(m);
        s.setDate(s.getDate() + 6);
        s.setHours(23, 59, 59, 999);

        let isBreak = breakWeeks.includes(calWk);
        weeks.push({
            mondayMs: m.getTime(),
            sundayMs: s.getTime(),
            isBreak: isBreak,
            acadWk: isBreak ? null : acadWk,
            calWk: calWk,
            shortLabel: isBreak ? `Tuần Nghỉ` : `Tuần ${acadWk}`,
            fullLabel: isBreak ? `Tuần Nghỉ Lễ` : `Tuần ${acadWk}`,
            dateRangeShort: `${fmtShort(m)}-${fmtShort(s)}`
        });

        if (!isBreak) acadWk++;
        calWk++;
    }

    let startTime = weeks.length > 0 ? weeks[0].mondayMs : startMon.getTime();
    let endTime = weeks.length > 0 ? weeks[weeks.length - 1].sundayMs : startMon.getTime();
    return { weeks, startTime, endTime, config };
}

function getUTkbBounds(selectedNH, selectedHK) {
    if (selectedNH && selectedHK) {
        let info = getUTkbSemesterWeeks(selectedNH, selectedHK);
        return info ? { startTime: info.startTime, endTime: info.endTime } : null;
    }
    if (selectedNH && !selectedHK) {
        let confs = (globalConfigHK || []).filter(c => c[0] === selectedNH);
        let minStart = Infinity, maxEnd = -Infinity;
        confs.forEach(c => {
            let info = getUTkbSemesterWeeks(c[0], c[1]);
            if (info) {
                if (info.startTime < minStart) minStart = info.startTime;
                if (info.endTime > maxEnd) maxEnd = info.endTime;
            }
        });
        return (minStart !== Infinity && maxEnd !== -Infinity) ? { startTime: minStart, endTime: maxEnd } : null;
    }
    return null;
}

function getUTkbSessionWeekBadge(course, selectedNH, selectedHK) {
    let sDate = parseDateString(course.ngayBatDau);
    let eDate = parseDateString(course.ngayKetThuc) || sDate;
    if (!sDate || !eDate) return '';

    let info = (selectedNH && selectedHK) ? getUTkbSemesterWeeks(selectedNH, selectedHK) : null;
    if (!info && Array.isArray(globalConfigHK)) {
        for (let conf of globalConfigHK) {
            let testInfo = getUTkbSemesterWeeks(conf[0], conf[1]);
            if (testInfo && sDate.getTime() <= testInfo.endTime && eDate.getTime() >= testInfo.startTime) {
                info = testInfo;
                break;
            }
        }
    }
    if (!info) return '';

    let thuNum = parseInt(course.thu, 10);
    let exceptions = String(course.ngayNgoaiLe || '').split(',').map(d => d.trim()).filter(Boolean);
    let matchedWeeks = [];
    let matchedBreak = false;

    info.weeks.forEach(w => {
        let occurs = false;
        if (thuNum >= 2 && thuNum <= 8) {
            let d = new Date(w.mondayMs);
            d.setDate(d.getDate() + (thuNum - 2));
            d.setHours(0, 0, 0, 0);
            occurs = (d >= sDate && d <= eDate && !exceptions.includes(formatDateDDMMYYYY(d)));
        } else {
            occurs = (sDate.getTime() <= w.sundayMs && eDate.getTime() >= w.mondayMs);
        }
        if (occurs) {
            if (w.isBreak) matchedBreak = true;
            else matchedWeeks.push(w.acadWk);
        }
    });

    if (matchedWeeks.length === 1) return `Tuần ${matchedWeeks[0]}`;
    if (matchedWeeks.length > 1) {
        let firstW = matchedWeeks[0];
        let lastW = matchedWeeks[matchedWeeks.length - 1];
        if ((lastW - firstW + 1) === matchedWeeks.length) {
            return `Tuần ${firstW} → Tuần ${lastW}`;
        }
        if (matchedWeeks.length <= 5) {
            return `Tuần ${matchedWeeks.join(', ')}`;
        }
        return `Tuần ${firstW} → Tuần ${lastW} (${matchedWeeks.length}t)`;
    }
    return matchedBreak ? 'Tuần Nghỉ Lễ' : '';
}

// =========================================================================
// 2. MỞ MODAL GỘP (THÊM / SỬA / XEM TỔNG HỢP CHUNG 1 MÀN HÌNH)
// =========================================================================
function setUTkbFormVisibility(isOpen) {
    if (isOpen) {
        $('#uTkbInlineFormCard').removeClass('d-none');
        $('#uTkbRegisteredSection').addClass('d-none');
        $('#btnToggleUTkbForm').html('<i class="fa-solid fa-arrow-left"></i> Quay lại danh sách');
    } else {
        $('#uTkbInlineFormCard').addClass('d-none').removeClass('is-editing');
        $('#uTkbRegisteredSection').removeClass('d-none');
        $('#btnToggleUTkbForm').html('<i class="fa-solid fa-plus"></i> Thêm lịch mới');
    }
}

window.openUnifiedTkbHub = function(mode = 'list', presetSlot = null) {
    if (!currentUser) {
        $('#userAuthModal').modal('show');
        return;
    }

    if (typeof sanitizeGlobalTkbData === 'function') sanitizeGlobalTkbData();
    if (typeof updateTkbDetailedView === 'function') {
        updateTkbDetailedView(mode === 'add' ? "Thêm lịch cá nhân" : "Tổng hợp & Quản lý Lịch học");
    }

    buildUTkbSemesterFilters();

    let mainNH = $('#namHocSelect').val();
    let mainHK = $('#hocKySelect').val();
    if (mainNH) $('#uTkbNamHocFilter').val(mainNH);
    if (mainHK) $('#uTkbHocKyFilter').val(mainHK);

    $('#uTkbSearchInput').val('');

    window.uTkbListFilterMode = window.currentTkbTypeFilter || 'all';
    $(`input[name="uTkbListTypeFilter"][value="${window.uTkbListFilterMode}"]`).prop('checked', true);
    updateUTkbListFilterBadgesStyle();

    if (mode === 'add') {
        prepareAddUnifiedTkbForm(presetSlot);
        setUTkbFormVisibility(true);
    } else {
        closeUnifiedTkbForm();
    }

    renderUnifiedTkbListTable();
    $('#unifiedTkbModal').modal('show');

    if (mode === 'add') {
        $('#unifiedTkbModal .modal-body').animate({ scrollTop: 0 }, 150);
    }
};

function openAddTkbModal(triggerAuthModal = false, presetSlot = null) {
    if (triggerAuthModal || !currentUser) {
        $('#userAuthModal').modal('show');
        return;
    }
    openUnifiedTkbHub('add', presetSlot);
}

window.toggleUnifiedTkbForm = function() {
    if (!$('#uTkbInlineFormCard').hasClass('d-none')) {
        closeUnifiedTkbForm();
        return;
    }
    prepareAddUnifiedTkbForm(null);
    setUTkbFormVisibility(true);
    $('#unifiedTkbModal .modal-body').animate({ scrollTop: 0 }, 200);
    setTimeout(() => $('#uTkbMon').focus(), 200);
};

window.closeUnifiedTkbForm = function() {
    setUTkbFormVisibility(false);
    $('#uTkbOverlapAlert').addClass('d-none');
    window.uTkbFormMode = 'add';
    window.uTkbEditingGroupKey = '';
    window.uTkbDeletedSessions = [];
    updateUTkbDeletedBanner();
};
function updateUTkbListFilterBadgesStyle() {
    $('#lblUTkbFilterAll').toggleClass('active', window.uTkbListFilterMode === 'all');
    $('#lblUTkbFilterTruong').toggleClass('active', window.uTkbListFilterMode === 'truong');
    $('#lblUTkbFilterCaNhan').toggleClass('active', window.uTkbListFilterMode === 'canhan');
}

window.onChangeUTkbListFilter = function(val) {
    window.uTkbListFilterMode = val || 'all';
    updateUTkbListFilterBadgesStyle();
    renderUnifiedTkbListTable();
};

window.onUTkbSemesterFilterChange = function() {
    renderUnifiedTkbListTable();
    if (!$('#uTkbInlineFormCard').hasClass('d-none')) {
        refreshAllSessionWeekGrids();
    }
};

window.refreshUnifiedTkbHubData = function() {
    if (!currentUser) return;
    $('#uTkbRegisteredTableBody').html('<tr><td colspan="7" class="text-center py-4 text-muted"><i class="fa-solid fa-spinner fa-spin me-2"></i>Đang tải lại danh sách lịch học...</td></tr>');
    $.ajax({
        url: SCRIPT_URL + "?action=getTKBUser&mssv=" + currentUser.mssv + "&_=" + new Date().getTime(),
        method: "GET",
        dataType: "json",
        cache: false,
        success: function(data) {
            if (typeof processTKBData === 'function') processTKBData(data);
            if (typeof loadDeadlines === 'function') loadDeadlines();
            renderUnifiedTkbListTable();
        },
        error: function() {
            $('#uTkbRegisteredTableBody').html('<tr><td colspan="7" class="text-center py-4 text-danger fw-bold">Lỗi kết nối máy chủ!</td></tr>');
        }
    });
};

// =========================================================================
// 3. CHUẨN BỊ FORM THÊM MỚI & FORM SỬA NHIỀU BUỔI
// =========================================================================

function openEditTkbModal(sheetRowIndex) {
    if (!currentUser) return;
    if (typeof sanitizeGlobalTkbData === 'function') sanitizeGlobalTkbData();

    let targetCourse = (globalTkbData || []).find(c => String(c.sheetRowIndex) === String(sheetRowIndex));
    if (!targetCourse) return;

    if (targetCourse.isSystem) {
        alert("Lịch học / Lịch hẹn hệ thống: Bạn không thể chỉnh sửa trực tiếp tại đây. Vui lòng thay đổi tại mục Đồng bộ Lịch hoặc liên hệ người tạo!");
        return;
    }

    let groupKey = getUTkbGroupKey(targetCourse);

    if (!$('#unifiedTkbModal').is(':visible')) {
        openUnifiedTkbHub('list');
    }

    renderUnifiedTkbListTable();
    if (!window.uTkbGroupedMap[groupKey]) {
        $('#uTkbNamHocFilter').val('');
        $('#uTkbHocKyFilter').val('');
        $('#uTkbSearchInput').val('');
        window.uTkbListFilterMode = 'all';
        $('input[name="uTkbListTypeFilter"][value="all"]').prop('checked', true);
        updateUTkbListFilterBadgesStyle();
        renderUnifiedTkbListTable();
    }

    openEditTkbGroup(groupKey, sheetRowIndex);
}

function prepareAddUnifiedTkbForm(presetSlot = null) {
    window.uTkbFormMode = 'add';
    window.uTkbEditingGroupKey = '';
    window.uTkbDeletedSessions = [];
    updateUTkbDeletedBanner();

    $('#uTkbOverlapAlert').addClass('d-none');
    $('#uTkbFormLegend').text('Thêm lịch học mới');
    $('#uTkbFormHintText').html('Bạn có thể thêm nhiều buổi học cho cùng 1 lịch và chọn <b>tuần / ngày, cơ sở, phòng, link, màu riêng</b> cho từng buổi.');
    $('#uTkbInlineFormCard').removeClass('is-editing');
    $('#btnSaveUnifiedTkb').removeClass('is-edit').html('<i class="fa-solid fa-floppy-disk"></i> Lưu lịch lên TKB');

    $('#uTkbMaHP, #uTkbMon, #uTkbGV').val('');

    let defaultLoai = (window.currentTkbTypeFilter === 'truong') ? 'Lịch học trong trường' : 'Lịch cá nhân';
    $('#uTkbLoaiLich').val(defaultLoai);
    let defaultColor = defaultLoai === 'Lịch cá nhân' ? '#fef9c3' : '#e0f2fe';

    $('#tkbSessionsContainer').empty();
    addTkbSessionCard(presetSlot ? {
        thu: presetSlot.thu,
        tietBd: presetSlot.tietBd,
        soTiet: presetSlot.soTiet,
        thoiGian: presetSlot.thoiGian || '',
        color: defaultColor,
        loaiLich: defaultLoai
    } : { color: defaultColor, loaiLich: defaultLoai });
}

window.openEditTkbGroup = function(groupKey, highlightRowIndex = null) {
    let group = window.uTkbGroupedMap[groupKey];
    if (!group || !group.items || group.items.length === 0) return;

    if (group.isSystem) {
        alert("Lịch học / Lịch hẹn hệ thống không hỗ trợ chỉnh sửa tại đây!");
        return;
    }

    window.uTkbFormMode = 'edit';
    window.uTkbEditingGroupKey = groupKey;
    window.uTkbDeletedSessions = [];
    updateUTkbDeletedBanner();

    let first = group.items[0];

    $('#uTkbMaHP').val(group.classId || '');
    $('#uTkbMon').val(group.displayMon || first.mon || '');
    $('#uTkbLoaiLich').val(first.loaiLichText || 'Lịch học trong trường');
    $('#uTkbGV').val(group.gv || '');

    let headerLabel = group.classId ? `${group.classId} - ${group.displayMon}` : group.displayMon;
    $('#uTkbOverlapAlert').addClass('d-none');
    $('#uTkbFormLegend').text(`Chỉnh sửa lịch: ${headerLabel}`);
    $('#uTkbFormHintText').html('Bạn đang chỉnh sửa tất cả các buổi của môn này (gồm Chính khóa, Kiểm tra, Tự học...). Mỗi buổi có cơ sở, phòng, link và tuần riêng.');
   $('#uTkbInlineFormCard').addClass('is-editing');
    setUTkbFormVisibility(true);
    $('#btnSaveUnifiedTkb').addClass('is-edit').html('<i class="fa-solid fa-floppy-disk"></i> Lưu thay đổi');

    $('#tkbSessionsContainer').empty();
    group.items.forEach(item => {
        let rawHT = item.hinhThuc || '';
        let itemLink = checkAndExtractUrl(rawHT) || '';
        let itemCleanHT = (itemLink ? rawHT.replace(itemLink, '') : rawHT).replace(/#[^\s]+/g, '').trim();
        let sType = detectUTkbSessionType(item);

        addTkbSessionCard({
            rowIndex: item.sheetRowIndex,
            thu: item.thu,
            tietBd: item.tietBd,
            soTiet: item.soTiet,
            thoiGian: item.thoiGian || '',
            hinhThuc: itemCleanHT,
            phong: item.phong || '',
            link: itemLink,
            color: item.color || (item.loaiLich === 'canhan' ? '#fef9c3' : '#e0f2fe'),
            ngayBatDau: item.ngayBatDau || '',
            ngayKetThuc: item.ngayKetThuc || '',
            ngayNgoaiLe: item.ngayNgoaiLe || '',
            sessionType: sType.value,
            loaiLich: item.loaiLichText || 'Lịch học trong trường',
            isHighlighted: highlightRowIndex !== null && String(item.sheetRowIndex) === String(highlightRowIndex)
        }, true);
    });

    $('#unifiedTkbModal .modal-body').animate({ scrollTop: 0 }, 220);
};
// =========================================================================
// 4. QUẢN LÝ TỪNG THẺ BUỔI HỌC (MỖI BUỔI CHỌN TUẦN / NGÀY & LOẠI RIÊNG)
// =========================================================================
function buildSlotWeekChipsHtml(slotId, selectedNH, selectedHK, defaultCheckedNormal = true) {
    let info = getUTkbSemesterWeeks(selectedNH, selectedHK);
    if (!info || info.weeks.length === 0) {
        return {
            hasConfig: false,
            html: `<div class="text-danger small fw-semibold"><i class="fa-solid fa-triangle-exclamation me-1"></i>Vui lòng chọn <b>Năm học</b> và <b>Học kỳ</b> ở thanh phía trên để hiện danh sách tuần (hoặc chuyển sang nhập <b>Theo Ngày BĐ / KT</b>).</div>`
        };
    }

    let html = info.weeks.map(w => {
        let checked = !w.isBreak && defaultCheckedNormal;
        return `
        <label class="utkb-week-chip ${w.isBreak ? 'is-break' : 'is-normal'} ${checked ? 'is-checked' : ''}" title="${w.fullLabel} (${w.dateRangeShort})">
            <input type="checkbox" class="utkb-slot-week-cb ${w.isBreak ? 'is-break' : 'is-normal'}"
                   value="${w.mondayMs}"
                   data-week-label="${w.fullLabel}"
                   data-acad-wk="${w.acadWk || ''}"
                   ${checked ? 'checked' : ''}
                   onchange="onToggleSlotWeekChip(this, '${slotId}')">
            <span>${w.shortLabel}</span>
            <small>${w.dateRangeShort}</small>
        </label>`;
    }).join('');

    return { hasConfig: true, html: `<div class="utkb-week-grid">${html}</div>`, info };
}


function syncWeekChipsFromDates(slotId, thuRaw, ngayBD, ngayKT, ngayNgoaiLe) {
    let card = $('#' + slotId);
    let sDate = parseDateString(ngayBD);
    let eDate = parseDateString(ngayKT) || sDate;
    let cbs = card.find('.utkb-slot-week-cb');

    if (!sDate || !eDate || cbs.length === 0) {
        setSlotTimeMode(slotId, 'date', false);
        return;
    }

    let thuArr = String(thuRaw || '').split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8);
    if (thuArr.length === 0) thuArr = [2];
    let exceptions = String(ngayNgoaiLe || '').split(',').map(d => d.trim()).filter(Boolean);

    let matchedCount = 0;
    cbs.each(function() {
        let weekMs = parseInt($(this).val(), 10);
        let isMatch = thuArr.some(thu => {
            let d = new Date(weekMs);
            d.setDate(d.getDate() + (thu - 2));
            d.setHours(0, 0, 0, 0);
            return d >= sDate && d <= eDate && !exceptions.includes(formatDateDDMMYYYY(d));
        });
        $(this).prop('checked', isMatch);
        $(this).closest('.utkb-week-chip').toggleClass('is-checked', isMatch);
        if (isMatch) matchedCount++;
    });

    if (matchedCount > 0) {
        setSlotTimeMode(slotId, 'week', false);
    } else {
        setSlotTimeMode(slotId, 'date', false);
    }
}

function calcDatesFromSlotWeeks(card, thuList) {
    let checkedMs = [];
    card.find('.utkb-slot-week-cb:checked').each(function() {
        checkedMs.push(parseInt($(this).val(), 10));
    });
    if (checkedMs.length === 0) return null;

    checkedMs.sort((a, b) => a - b);
    let daysToUse = (thuList && thuList.length > 0) ? thuList : [2];

    let selectedDates = [];
    checkedMs.forEach(wMs => {
        daysToUse.forEach(thu => {
            let d = new Date(wMs);
            d.setDate(d.getDate() + (thu - 2));
            d.setHours(0, 0, 0, 0);
            selectedDates.push(d);
        });
    });

    selectedDates.sort((a, b) => a.getTime() - b.getTime());
    let firstD = selectedDates[0];
    let lastD = selectedDates[selectedDates.length - 1];
    let selectedStrs = new Set(selectedDates.map(d => formatDateDDMMYYYY(d)));

    let exceptions = [];
    let curWeek = new Date(checkedMs[0]);
    let lastWeek = new Date(checkedMs[checkedMs.length - 1]);
    while (curWeek <= lastWeek) {
        daysToUse.forEach(thu => {
            let d = new Date(curWeek);
            d.setDate(d.getDate() + (thu - 2));
            d.setHours(0, 0, 0, 0);
            let dStr = formatDateDDMMYYYY(d);
            if (d >= firstD && d <= lastD && !selectedStrs.has(dStr) && !exceptions.includes(dStr)) {
                exceptions.push(dStr);
            }
        });
        curWeek.setDate(curWeek.getDate() + 7);
    }

    return {
        ngayBatDau: formatDateDDMMYYYY(firstD),
        ngayKetThuc: formatDateDDMMYYYY(lastD),
        ngayNgoaiLe: exceptions.join(', '),
        weekCount: checkedMs.length
    };
}

window.setSlotTimeMode = function(slotId, mode, syncValues = true) {
    let card = $('#' + slotId);
    if (!card.length) return;

    let currentMode = card.find('.utkb-scope-pill.active').attr('data-mode') || 'week';
    if (syncValues && mode === 'date' && currentMode === 'week') {
        let thuArr = String(card.find('.slot-thu').val() || '').split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8);
        let calc = calcDatesFromSlotWeeks(card, thuArr);
        if (calc) {
            card.find('.slot-ngaybd').val(calc.ngayBatDau);
            card.find('.slot-ngaykt').val(calc.ngayKetThuc);
            card.find('.slot-ngoaile').val(calc.ngayNgoaiLe);
        }
    } else if (syncValues && mode === 'week' && currentMode === 'date') {
        let bd = card.find('.slot-ngaybd').val().trim();
        let kt = card.find('.slot-ngaykt').val().trim();
        if (bd || kt) {
            syncWeekChipsFromDates(slotId, card.find('.slot-thu').val(), bd, kt, card.find('.slot-ngoaile').val());
            updateSlotWeekSummary(slotId);
            return;
        }
    }

    card.find('.utkb-scope-pill').removeClass('active');
    card.find(`.utkb-scope-pill[data-mode="${mode}"]`).addClass('active');

    if (mode === 'week') {
        card.find('.slot-week-area, .slot-week-quick-btns').removeClass('d-none');
        card.find('.slot-date-area').addClass('d-none');
    } else {
        card.find('.slot-week-area, .slot-week-quick-btns').addClass('d-none');
        card.find('.slot-date-area').removeClass('d-none');
    }
    updateSlotWeekSummary(slotId);
};

window.onToggleSlotWeekChip = function(cbEl, slotId) {
    $(cbEl).closest('.utkb-week-chip').toggleClass('is-checked', $(cbEl).is(':checked'));
    updateSlotWeekSummary(slotId);
};

window.selectSlotWeeksQuick = function(slotId, quickMode) {
    let card = $('#' + slotId);
    if (quickMode === 'all') {
        card.find('.utkb-slot-week-cb.is-normal').prop('checked', true).closest('.utkb-week-chip').addClass('is-checked');
        card.find('.utkb-slot-week-cb.is-break').prop('checked', false).closest('.utkb-week-chip').removeClass('is-checked');
    } else if (quickMode === 'none') {
        card.find('.utkb-slot-week-cb').prop('checked', false).closest('.utkb-week-chip').removeClass('is-checked');
    } else if (quickMode === 'current') {
        let curWeekMs = $('#weekSelect').val() || (typeof currentSelectedMonday !== 'undefined' ? String(currentSelectedMonday.getTime()) : '');
        card.find('.utkb-slot-week-cb').prop('checked', false).closest('.utkb-week-chip').removeClass('is-checked');
        if (curWeekMs) {
            card.find(`.utkb-slot-week-cb[value="${curWeekMs}"]`).prop('checked', true).closest('.utkb-week-chip').addClass('is-checked');
        }
    }
    updateSlotWeekSummary(slotId);
};

window.updateSlotWeekSummary = function(slotId) {
    let card = $('#' + slotId);
    if (!card.length) return;
    let mode = card.find('.utkb-scope-pill.active').attr('data-mode') || 'week';
    let badge = card.find('.utkb-slot-summary-badge');

    if (mode === 'week') {
        let thuArr = String(card.find('.slot-thu').val() || '').split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8);
        let calc = calcDatesFromSlotWeeks(card, thuArr);
        if (!calc) {
            badge.text('Chưa chọn tuần').removeClass('text-primary').addClass('text-danger');
        } else {
            let txt = calc.ngayBatDau === calc.ngayKetThuc
                ? `${calc.weekCount} tuần (${calc.ngayBatDau})`
                : `${calc.weekCount} tuần (${calc.ngayBatDau} → ${calc.ngayKetThuc})`;
            badge.text(txt).removeClass('text-danger').addClass('text-primary');
        }
    } else {
        let bd = card.find('.slot-ngaybd').val().trim();
        let kt = card.find('.slot-ngaykt').val().trim();
        if (!bd && !kt) {
            badge.text('Chưa nhập ngày').removeClass('text-primary').addClass('text-danger');
        } else {
            let txt = (bd && kt && bd !== kt) ? `${bd} → ${kt}` : (bd || kt);
            badge.text(`Theo ngày: ${txt}`).removeClass('text-danger').addClass('text-primary');
        }
    }
};

function refreshAllSessionWeekGrids() {
    let selectedNH = $('#uTkbNamHocFilter').val();
    let selectedHK = $('#uTkbHocKyFilter').val();

    $('#tkbSessionsContainer .utkb-session-card').each(function() {
        let card = $(this);
        let slotId = card.attr('id');
        let mode = card.find('.utkb-scope-pill.active').attr('data-mode') || 'week';

        let savedBD = card.find('.slot-ngaybd').val().trim();
        let savedKT = card.find('.slot-ngaykt').val().trim();
        let savedNL = card.find('.slot-ngoaile').val().trim();
        if (mode === 'week') {
            let thuArr = String(card.find('.slot-thu').val() || '').split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8);
            let calc = calcDatesFromSlotWeeks(card, thuArr);
            if (calc) {
                savedBD = calc.ngayBatDau;
                savedKT = calc.ngayKetThuc;
                savedNL = calc.ngayNgoaiLe;
            }
        }

        let chipRes = buildSlotWeekChipsHtml(slotId, selectedNH, selectedHK, window.uTkbFormMode === 'add' && !savedBD);
        card.find('.slot-weeks-container').html(chipRes.html);

        if (savedBD || savedKT) {
            syncWeekChipsFromDates(slotId, card.find('.slot-thu').val(), savedBD, savedKT, savedNL);
        } else {
            setSlotTimeMode(slotId, chipRes.hasConfig ? 'week' : 'date', false);
        }
        updateSlotWeekSummary(slotId);
    });
}
window.pickSlotPresetColor = function(slotId, hexColor) {
    let card = $('#' + slotId);
    if (!card.length) return;
    card.find('.slot-color').val(hexColor).attr('data-custom', '1');
    card.find('.slot-color-btn').css('box-shadow', 'none');
    card.find(`.slot-color-btn[data-color="${hexColor.toLowerCase()}"]`).css('box-shadow', '0 0 0 2px #0f4c81');
};

window.addTkbSessionCard = function(data = null, isFromEdit = false) {
    let slotId = 'utkb_slot_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    let rowIndex = data && data.rowIndex ? String(data.rowIndex) : '';
    let isVle = data && (parseInt(data.thu, 10) === 99 || String(data.hinhThuc || '').toUpperCase().includes('VLE'));

    let defaultLoaiLich = data && data.loaiLich ? data.loaiLich : ($('#uTkbLoaiLich').val() || 'Lịch cá nhân');
    let defaultHT = data && data.hinhThuc !== undefined ? data.hinhThuc : '';
    let defaultPhong = data && data.phong !== undefined ? data.phong : '';
    let defaultLink = data && data.link !== undefined ? data.link : '';
    let defaultColor = (data && data.color ? data.color : (defaultLoaiLich === 'Lịch cá nhân' ? '#fef9c3' : '#e0f2fe')).toLowerCase();
    let defaultSessionType = data && data.sessionType !== undefined ? data.sessionType : '';

    let selectedNH = $('#uTkbNamHocFilter').val() || $('#namHocSelect').val();
    let selectedHK = $('#uTkbHocKyFilter').val() || $('#hocKySelect').val();

    let chipRes = buildSlotWeekChipsHtml(slotId, selectedNH, selectedHK, !isFromEdit);
    let initialMode = chipRes.hasConfig ? 'week' : 'date';

    let statusBadge = rowIndex
        ? `<span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size: 11px;">Đã lưu</span>`
        : `<span class="badge bg-success-subtle text-success border border-success-subtle" style="font-size: 11px;">Buổi mới</span>`;
    let highlightBadge = (data && data.isHighlighted)
        ? `<span class="badge bg-warning text-dark" style="font-size: 11px;"><i class="fa-solid fa-star me-1"></i>Đang chọn</span>`
        : '';

    let thuVal = data && data.thu !== undefined ? data.thu : '';
    let tietVal = data && data.tietBd !== undefined ? data.tietBd : '';
    let soTietVal = data && data.soTiet !== undefined ? data.soTiet : 3;
    let gioVal = data && data.thoiGian !== undefined ? data.thoiGian : '';

    const typeOptions = [
        { val: '', text: 'Chính khóa' },
        { val: 'Kiểm tra Quá trình', text: 'Kiểm tra Quá trình' },
        { val: 'Kiểm tra Giữa học phần', text: 'Kiểm tra Giữa học phần' },
        { val: 'Kiểm tra Kết thúc học phần', text: 'Kiểm tra Kết thúc học phần' },
        { val: 'Kiểm tra', text: 'Kiểm tra' },
        { val: 'Tự học', text: 'Tự học' },
        { val: 'Học bù', text: 'Học bù' }
    ].map(opt => `<option value="${opt.val}" ${defaultSessionType === opt.val ? 'selected' : ''}>${opt.text}</option>`).join('');

    const presetColors = [
        { hex: '#e0f2fe', title: 'An Dương Vương (ADV)' },
        { hex: '#e6f9ef', title: 'Lê Văn Sỹ (LVS)' },
        { hex: '#fff3e0', title: 'Lạc Long Quân (LLQ)' },
        { hex: '#fff5fb', title: 'Phân hiệu Long An (PHLA)' },
        { hex: '#fef9c3', title: 'NTD Phú Thọ / CV Lê Thị Riêng / Lịch cá nhân' },
        { hex: '#f3e8ff', title: 'Học / Họp Online' }
    ];
    let presetBtnsHtml = presetColors.map(p => {
        let ring = defaultColor === p.hex ? 'box-shadow: 0 0 0 2px #0f4c81;' : '';
        return `<button type="button" class="btn btn-sm p-0 border slot-color-btn" data-color="${p.hex}" title="${p.title}" style="width: 20px; height: 20px; border-radius: 50%; background: ${p.hex}; ${ring}" onclick="pickSlotPresetColor('${slotId}', '${p.hex}')"></button>`;
    }).join('');

    let html = `
    <div class="utkb-session-card ${data && data.isHighlighted ? 'is-highlighted' : ''}" id="${slotId}" data-row-index="${rowIndex}" data-is-vle="${isVle ? '1' : '0'}">
        <div class="utkb-session-header">
            <div class="utkb-session-title">
                <i class="fa-regular fa-calendar-check"></i>
                <span class="utkb-session-index-label">Buổi #1</span>
                ${statusBadge}
                ${highlightBadge}
                <span class="badge bg-white text-secondary border utkb-slot-summary-badge" style="font-size: 11.5px; font-weight: 600;">Chưa chọn tuần</span>
            </div>
            <div class="d-flex flex-wrap align-items-center gap-2">
                <select class="form-select form-select-sm fw-bold slot-session-type" style="width: auto; font-size: 12px; border-radius: 50px; padding-right: 28px;" title="Loại buổi học">
                    ${typeOptions}
                </select>
                <select class="form-select form-select-sm fw-semibold slot-loailich" data-custom="${isFromEdit ? '1' : '0'}" style="width: auto; font-size: 12px; border-radius: 50px; padding-right: 28px;" title="Phân loại lịch của buổi này">
                    <option value="Lịch học trong trường" ${defaultLoaiLich === 'Lịch học trong trường' ? 'selected' : ''}>Trong trường</option>
                    <option value="Lịch cá nhân" ${defaultLoaiLich === 'Lịch cá nhân' ? 'selected' : ''}>Cá nhân</option>
                </select>
                <button type="button" class="btn-portal-pill" style="padding: 2px 10px; font-size: 12px;" onclick="duplicateTkbSessionCard('${slotId}')" title="Nhân bản buổi này">
                    <i class="fa-regular fa-copy text-primary"></i> Nhân bản
                </button>
                <button type="button" class="btn-portal-pill btn-cancel" style="padding: 2px 10px; font-size: 12px;" onclick="removeTkbSessionCard('${slotId}')" title="Xóa buổi học này">
                    <i class="fa-solid fa-trash text-danger"></i> Xóa buổi
                </button>
            </div>
        </div>

        <div class="utkb-session-body">
            <!-- HÀNG 1: THỨ, TIẾT, GIỜ, CƠ SỞ, PHÒNG -->
            <div class="row g-2 align-items-end">
                <div class="col-6 col-md-2">
                    <label class="gs-portal-label">Thứ (2-8, 8=CN) <span class="text-danger">*</span></label>
                    <input type="text" class="form-control form-control-sm fw-bold slot-thu" placeholder="${rowIndex ? 'VD: 2' : 'VD: 2, 4'}" value="${isVle ? '99' : thuVal}" ${isVle ? 'readonly' : ''} oninput="updateSlotWeekSummary('${slotId}')">
                </div>
                <div class="col-6 col-md-1">
                    <label class="gs-portal-label">Tiết BĐ <span class="text-danger">*</span></label>
                    <input type="number" class="form-control form-control-sm fw-bold slot-tiet" min="1" max="16" value="${isVle ? '99' : tietVal}" ${isVle ? 'readonly' : ''}>
                </div>
                <div class="col-6 col-md-1">
                    <label class="gs-portal-label">Số tiết <span class="text-danger">*</span></label>
                    <input type="number" class="form-control form-control-sm fw-bold slot-sotiet" min="1" max="6" value="${soTietVal}" ${isVle ? 'readonly' : ''}>
                </div>
                <div class="col-6 col-md-3">
                    <label class="gs-portal-label">Giờ học</label>
                    <div class="input-group input-group-sm">
                        <input type="text" class="form-control slot-thoigian" placeholder="07:20-09:50" value="${escapeUTkbAttr(gioVal)}">
                        <button type="button" class="btn btn-outline-primary" onclick="autoFillSlotTime('${slotId}')" title="Tự điền giờ theo tiết">
                            <i class="fa-solid fa-wand-magic-sparkles"></i>
                        </button>
                    </div>
                </div>
                <div class="col-md-3">
                    <label class="gs-portal-label">Cơ sở / Hình thức</label>
                    <input type="text" class="form-control form-control-sm slot-hinhthuc" placeholder="VD: ADV, LVS, Học online..." value="${escapeUTkbAttr(defaultHT)}">
                </div>
                <div class="col-md-2">
                    <label class="gs-portal-label">Phòng học</label>
                    <input type="text" class="form-control form-control-sm slot-phong" placeholder="VD: B.112 / MS TEAMS" value="${escapeUTkbAttr(defaultPhong)}">
                </div>
            </div>

            <!-- HÀNG 2: LINK RIÊNG CỦA BUỔI NÀY + MÀU NỀN RIÊNG -->
            <div class="row g-2 align-items-end mt-1">
                <div class="col-md-8">
                    <label class="gs-portal-label">Link buổi học / Địa điểm (URL) <small class="fw-normal text-muted">(Các cơ sở ADV, LVS, LLQ, NTD Phú Thọ, PHLA tự có link bản đồ)</small></label>
                    <input type="text" class="form-control form-control-sm slot-link" placeholder="https://meet.google.com/... hoặc link MS Teams / Zoom riêng cho buổi này" value="${escapeUTkbAttr(defaultLink)}">
                </div>
                <div class="col-md-4">
                    <label class="gs-portal-label">Màu nền buổi học</label>
                    <div class="d-flex align-items-center gap-2">
                        <input type="color" class="form-control form-control-color form-control-sm p-1 slot-color" data-custom="${isFromEdit ? '1' : '0'}" style="width: 42px; height: 31px; flex-shrink: 0;" value="${defaultColor}">
                        <div class="d-flex flex-wrap gap-1">${presetBtnsHtml}</div>
                    </div>
                </div>
            </div>

            <!-- HÀNG 3: PHẠM VI TUẦN / NGÀY RIÊNG CHO BUỔI NÀY -->
            <div class="utkb-slot-scope-box">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                    <div class="utkb-scope-pills">
                        <button type="button" class="utkb-scope-pill ${initialMode === 'week' ? 'active' : ''}" data-mode="week" onclick="setSlotTimeMode('${slotId}', 'week')">
                            <i class="fa-solid fa-calendar-week me-1"></i>Chọn theo Tuần
                        </button>
                        <button type="button" class="utkb-scope-pill ${initialMode === 'date' ? 'active' : ''}" data-mode="date" onclick="setSlotTimeMode('${slotId}', 'date')">
                            <i class="fa-regular fa-calendar-days me-1"></i>Theo Ngày BĐ / KT
                        </button>
                    </div>
                    <div class="d-flex flex-wrap gap-1 slot-week-quick-btns ${initialMode === 'week' ? '' : 'd-none'}">
                        <button type="button" class="btn btn-sm btn-outline-primary py-0 px-2 fw-bold" style="font-size: 11.5px; border-radius: 50px;" onclick="selectSlotWeeksQuick('${slotId}', 'all')">Tất cả</button>
                        <button type="button" class="btn btn-sm btn-outline-success py-0 px-2 fw-bold" style="font-size: 11.5px; border-radius: 50px;" onclick="selectSlotWeeksQuick('${slotId}', 'current')">Tuần đang xem</button>
                        <button type="button" class="btn btn-sm btn-outline-secondary py-0 px-2 fw-bold" style="font-size: 11.5px; border-radius: 50px;" onclick="selectSlotWeeksQuick('${slotId}', 'none')">Bỏ chọn hết</button>
                    </div>
                </div>

                <!-- VÙNG CHỌN TUẦN CỦA RIÊNG BUỔI NÀY -->
                <div class="slot-week-area ${initialMode === 'week' ? '' : 'd-none'}">
                    <div class="slot-weeks-container">${chipRes.html}</div>
                </div>

                <!-- VÙNG NHẬP NGÀY CỦA RIÊNG BUỔI NÀY -->
                <div class="slot-date-area row g-2 ${initialMode === 'date' ? '' : 'd-none'}">
                    <div class="col-md-4">
                        <label class="form-label small fw-bold mb-1 text-muted">Ngày bắt đầu (DD/MM/YYYY)</label>
                        <input type="text" class="form-control form-control-sm slot-ngaybd" placeholder="VD: 07/09/2026" value="${escapeUTkbAttr(data ? data.ngayBatDau : '')}" oninput="updateSlotWeekSummary('${slotId}')">
                    </div>
                    <div class="col-md-4">
                        <label class="form-label small fw-bold mb-1 text-muted">Ngày kết thúc (DD/MM/YYYY)</label>
                        <input type="text" class="form-control form-control-sm slot-ngaykt" placeholder="VD: 15/12/2026" value="${escapeUTkbAttr(data ? data.ngayKetThuc : '')}" oninput="updateSlotWeekSummary('${slotId}')">
                    </div>
                    <div class="col-md-4">
                        <label class="form-label small fw-bold mb-1 text-danger">Ngày ngoại lệ / Nghỉ</label>
                        <input type="text" class="form-control form-control-sm slot-ngoaile" placeholder="VD: 15/10/2026, 20/11/2026" value="${escapeUTkbAttr(data ? data.ngayNgoaiLe : '')}" oninput="updateSlotWeekSummary('${slotId}')">
                    </div>
                </div>
            </div>
        </div>
    </div>`;

    $('#tkbSessionsContainer').append(html);

    if (isFromEdit && data && (data.ngayBatDau || data.ngayKetThuc)) {
        syncWeekChipsFromDates(slotId, data.thu, data.ngayBatDau, data.ngayKetThuc, data.ngayNgoaiLe);
    }

    updateSlotWeekSummary(slotId);
    renumberUTkbSessionCards();
};

window.duplicateTkbSessionCard = function(slotId) {
    let card = $('#' + slotId);
    if (!card.length) return;
    let mode = card.find('.utkb-scope-pill.active').attr('data-mode') || 'week';
    let thuRaw = card.find('.slot-thu').val().trim();
    let thuArr = thuRaw.split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8);

    let bd = card.find('.slot-ngaybd').val().trim();
    let kt = card.find('.slot-ngaykt').val().trim();
    let nl = card.find('.slot-ngoaile').val().trim();
    if (mode === 'week') {
        let calc = calcDatesFromSlotWeeks(card, thuArr);
        if (calc) { bd = calc.ngayBatDau; kt = calc.ngayKetThuc; nl = calc.ngayNgoaiLe; }
    }

    addTkbSessionCard({
        rowIndex: '',
        thu: thuRaw,
        tietBd: card.find('.slot-tiet').val(),
        soTiet: card.find('.slot-sotiet').val(),
        thoiGian: card.find('.slot-thoigian').val().trim(),
        hinhThuc: card.find('.slot-hinhthuc').val().trim(),
        phong: card.find('.slot-phong').val().trim(),
        link: card.find('.slot-link').val().trim(),
        color: card.find('.slot-color').val(),
        sessionType: card.find('.slot-session-type').val(),
        loaiLich: card.find('.slot-loailich').val(),
        ngayBatDau: bd,
        ngayKetThuc: kt,
        ngayNgoaiLe: nl
    }, true);
};

window.removeTkbSessionCard = function(slotId) {
    let card = $('#' + slotId);
    if (!card.length) return;

    let totalCards = $('#tkbSessionsContainer .utkb-session-card').length;
    let rowIndex = card.attr('data-row-index');

    if (window.uTkbFormMode === 'add' && totalCards <= 1) {
        alert("Lịch học mới cần có ít nhất 1 buổi học!");
        return;
    }

    if (rowIndex && rowIndex.trim() !== '') {
        let mode = card.find('.utkb-scope-pill.active').attr('data-mode') || 'week';
        let thuRaw = card.find('.slot-thu').val().trim();
        let thuArr = thuRaw.split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8);
        let bd = card.find('.slot-ngaybd').val().trim();
        let kt = card.find('.slot-ngaykt').val().trim();
        let nl = card.find('.slot-ngoaile').val().trim();
        if (mode === 'week') {
            let calc = calcDatesFromSlotWeeks(card, thuArr);
            if (calc) { bd = calc.ngayBatDau; kt = calc.ngayKetThuc; nl = calc.ngayNgoaiLe; }
        }

        window.uTkbDeletedSessions.push({
            rowIndex: rowIndex,
            snapshot: {
                rowIndex: rowIndex,
                thu: thuRaw,
                tietBd: card.find('.slot-tiet').val(),
                soTiet: card.find('.slot-sotiet').val(),
                thoiGian: card.find('.slot-thoigian').val().trim(),
                hinhThuc: card.find('.slot-hinhthuc').val().trim(),
                phong: card.find('.slot-phong').val().trim(),
                link: card.find('.slot-link').val().trim(),
                color: card.find('.slot-color').val(),
                sessionType: card.find('.slot-session-type').val(),
                loaiLich: card.find('.slot-loailich').val(),
                ngayBatDau: bd,
                ngayKetThuc: kt,
                ngayNgoaiLe: nl
            }
        });
    }

    card.remove();
    renumberUTkbSessionCards();
    updateUTkbDeletedBanner();
};
window.undoDeletedTkbSessions = function() {
    if (!window.uTkbDeletedSessions || window.uTkbDeletedSessions.length === 0) return;
    let toRestore = [...window.uTkbDeletedSessions];
    window.uTkbDeletedSessions = [];
    toRestore.forEach(item => addTkbSessionCard(item.snapshot, true));
    updateUTkbDeletedBanner();
};

function updateUTkbDeletedBanner() {
    let count = (window.uTkbDeletedSessions || []).length;
    $('#uTkbDeletedCount').text(count);
    $('#uTkbDeletedNotice').toggleClass('d-none', count === 0);
}

function renumberUTkbSessionCards() {
    let cards = $('#tkbSessionsContainer .utkb-session-card');
    cards.each(function(idx) {
        $(this).find('.utkb-session-index-label').text(`Buổi #${idx + 1}`);
    });
    let delCount = (window.uTkbDeletedSessions || []).length;
    let txt = `Tổng: ${cards.length} buổi học` + (delCount > 0 ? ` • Sẽ xóa ${delCount} buổi` : '');
    $('#uTkbSessionCountText').text(txt);
}

window.autoFillSlotTime = function(slotId) {
    let card = $('#' + slotId);
    let tietBd = parseInt(card.find('.slot-tiet').val(), 10);
    let soTiet = parseInt(card.find('.slot-sotiet').val(), 10);
    if (!isNaN(tietBd) && !isNaN(soTiet) && tietBd >= 1 && soTiet >= 1) {
        let tietKt = tietBd + soTiet - 1;
        if (UTKB_TIME_MAP[tietBd] && UTKB_TIME_MAP[tietKt]) {
            card.find('.slot-thoigian').val(`${UTKB_TIME_MAP[tietBd].start}-${UTKB_TIME_MAP[tietKt].end}`);
            return true;
        }
    }
    alert("Vui lòng nhập 'Tiết BĐ' và 'Số tiết' hợp lệ trước khi tự điền giờ!");
    return false;
};

window.autoFillThoiGian = function() {
    let filledCount = 0;
    $('#tkbSessionsContainer .utkb-session-card').each(function() {
        let tietBd = parseInt($(this).find('.slot-tiet').val(), 10);
        let soTiet = parseInt($(this).find('.slot-sotiet').val(), 10);
        if (!isNaN(tietBd) && !isNaN(soTiet) && tietBd >= 1 && soTiet >= 1) {
            let tietKt = tietBd + soTiet - 1;
            if (UTKB_TIME_MAP[tietBd] && UTKB_TIME_MAP[tietKt]) {
                $(this).find('.slot-thoigian').val(`${UTKB_TIME_MAP[tietBd].start}-${UTKB_TIME_MAP[tietKt].end}`);
                filledCount++;
            }
        }
    });
    if (filledCount > 0) alert(`Đã tự động điền giờ cho ${filledCount} buổi học!`);
    else alert("Vui lòng nhập 'Tiết BĐ' và 'Số tiết' trước khi tự điền giờ!");
};

// =========================================================================
// 5. LƯU LỊCH (THÊM NHIỀU BUỔI / SỬA NHIỀU BUỔI + XÓA BUỔI LẺ TRONG 1 LẦN)
// =========================================================================
window.saveUnifiedTkbForm = function() {
    let mon = ($('#uTkbMon').val() || '').trim();
    let maHP = ($('#uTkbMaHP').val() || '').trim();
    let gv = ($('#uTkbGV').val() || '').trim();
        let defaultLoaiLich = $('#uTkbLoaiLich').val() || 'Lịch cá nhân';

    let cards = $('#tkbSessionsContainer .utkb-session-card');
    let deletions = (window.uTkbDeletedSessions || []).map(x => parseInt(x.rowIndex, 10)).filter(n => !isNaN(n));

    if (window.uTkbFormMode === 'edit' && cards.length === 0 && deletions.length > 0) {
        if (!confirm(`Bạn đã xóa toàn bộ ${deletions.length} buổi của lịch "${mon}". Xác nhận xóa hẳn lịch này khỏi Thời khóa biểu?`)) {
            return;
        }
        executeBatchSyncTkb([], [], deletions);
        return;
    }

    if (!mon) {
        alert("Vui lòng nhập Tên học phần / Môn tự học!");
        $('#uTkbMon').focus();
        return;
    }

    if (cards.length === 0) {
        alert("Vui lòng thêm ít nhất 1 buổi học!");
        return;
    }

    let updates = [];
    let additions = [];
    let isValid = true;
    let editingRowSet = new Set(deletions.map(String));

    cards.each(function(idx) {
        let card = $(this);
        let rowIndex = (card.attr('data-row-index') || '').trim();
        let isVle = card.attr('data-is-vle') === '1';
        if (rowIndex) editingRowSet.add(rowIndex);

        let thuRaw = String(card.find('.slot-thu').val() || '').trim();
        let tietBd = parseInt(card.find('.slot-tiet').val(), 10);
        let soTiet = parseInt(card.find('.slot-sotiet').val(), 10);
        let thoiGian = String(card.find('.slot-thoigian').val() || '').trim();
       let slotHT = String(card.find('.slot-hinhthuc').val() || '').trim();
        let slotPhong = String(card.find('.slot-phong').val() || '').trim();
        let slotLink = String(card.find('.slot-link').val() || '').trim();
        let slotSessionType = card.find('.slot-session-type').val() || '';
        let slotLoaiLich = card.find('.slot-loailich').val() || defaultLoaiLich;
        let slotColor = card.find('.slot-color').val() || (slotLoaiLich === 'Lịch cá nhân' ? '#fef9c3' : '#e0f2fe');

        let thuArr = isVle
            ? [99]
            : thuRaw.split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8);

        if (!isVle && thuArr.length === 0) {
            alert(`Buổi #${idx + 1}: Thứ học không hợp lệ (Phải nhập từ 2 đến 8, 8 là Chủ nhật)!`);
            isValid = false;
            return false;
        }
        if (!isVle && (isNaN(tietBd) || isNaN(soTiet) || tietBd < 1 || soTiet < 1)) {
            alert(`Buổi #${idx + 1}: Vui lòng nhập đầy đủ Tiết bắt đầu và Số tiết!`);
            isValid = false;
            return false;
        }

        let mode = card.find('.utkb-scope-pill.active').attr('data-mode') || 'week';
        let finalSessionMon = buildUTkbSessionMonName(mon, slotSessionType);

        thuArr.forEach((thuVal, tIdx) => {
            let ngayBD = '', ngayKT = '', ngayNgoaiLe = '';
            if (mode === 'week') {
                let calc = calcDatesFromSlotWeeks(card, isVle ? [2] : [thuVal]);
                if (!calc) {
                    alert(`Buổi #${idx + 1}: Vui lòng tick chọn ít nhất 1 tuần (hoặc chuyển sang nhập Theo Ngày)!`);
                    isValid = false;
                    return false;
                }
                ngayBD = calc.ngayBatDau;
                ngayKT = calc.ngayKetThuc;
                ngayNgoaiLe = calc.ngayNgoaiLe;
            } else {
                ngayBD = String(card.find('.slot-ngaybd').val() || '').trim();
                ngayKT = String(card.find('.slot-ngaykt').val() || '').trim();
                ngayNgoaiLe = String(card.find('.slot-ngoaile').val() || '').trim();
                if (!ngayBD && !ngayKT) {
                    alert(`Buổi #${idx + 1}: Vui lòng nhập Ngày bắt đầu / Ngày kết thúc!`);
                    isValid = false;
                    return false;
                }
                if (ngayBD && !ngayKT) ngayKT = ngayBD;
                if (!ngayBD && ngayKT) ngayBD = ngayKT;
            }

           let cleanHT = slotHT.replace(/(https?:\/\/[^\s]+)/g, '').replace(/#[^\s]+/g, '').trim();
            let finalHTParts = [];
            if (cleanHT) finalHTParts.push(cleanHT);
            if (slotLink) finalHTParts.push(slotLink);
            if (maHP) finalHTParts.push('#' + maHP);

            let record = {
                mon: finalSessionMon,
                thu: isVle ? 99 : thuVal,
                tietBd: isVle ? 99 : tietBd,
                soTiet: isVle ? 1 : soTiet,
                thoiGian: thoiGian,
                hinhThuc: finalHTParts.join(' '),
                phong: slotPhong,
                gv: gv,
                color: slotColor,
                ngayBatDau: ngayBD,
                ngayKetThuc: ngayKT,
                ngayNgoaiLe: ngayNgoaiLe,
                loaiLich: slotLoaiLich
            };

            if (rowIndex && tIdx === 0) {
                record.rowIndex = parseInt(rowIndex, 10);
                updates.push(record);
            } else {
                additions.push(record);
            }
        });

        if (!isValid) return false;
    });

    if (!isValid) return;

  
// KIỂM TRA TRÙNG LỊCH THỰC TẾ (ĐÃ TRỪ NGÀY NGOẠI LỆ)
    let allPending = [...updates, ...additions];
    let conflictItems = [];
    let seenConflicts = new Set();

    allPending.forEach(newSlot => {
        if (parseInt(newSlot.thu, 10) === 99) return;
        let newEndTiet = parseInt(newSlot.tietBd, 10) + parseInt(newSlot.soTiet || 1, 10) - 1;

        (globalTkbData || []).forEach(ex => {
            if (editingRowSet.has(String(ex.sheetRowIndex))) return;
            if ((ex.hinhThuc || '').toUpperCase().includes('VLE') || parseInt(ex.thu, 10) === 99) return;
            if (parseInt(newSlot.thu, 10) !== parseInt(ex.thu, 10)) return;

            let exEndTiet = parseInt(ex.tietBd, 10) + parseInt(ex.soTiet || 1, 10) - 1;
            if (Math.max(parseInt(newSlot.tietBd, 10), parseInt(ex.tietBd, 10)) > Math.min(newEndTiet, exEndTiet)) return;

            if (!hasActualScheduleDateOverlap(newSlot, ex)) return;

            let isExamNew = newSlot.mon.toLowerCase().includes('kiểm tra');
            let isExamEx = String(ex.mon || '').toLowerCase().includes('kiểm tra');
            if (isExamNew !== isExamEx && getBaseSubjectName(newSlot.mon) === getBaseSubjectName(ex.mon)) return;

            let dedupeKey = `${newSlot.thu}_${newSlot.tietBd}_${newEndTiet}_${ex.sheetRowIndex}_${ex.mon}`;
            if (seenConflicts.has(dedupeKey)) return;
            seenConflicts.add(dedupeKey);

            let rawHT = ex.hinhThuc || '';
            let extUrl = checkAndExtractUrl(rawHT);
            let cleanCampus = (extUrl ? rawHT.replace(extUrl, '') : rawHT).replace(/#[^\s]+/g, '').trim();

            conflictItems.push({
                thuTxt: newSlot.thu === 8 ? 'Chủ nhật' : `Thứ ${newSlot.thu}`,
                newTietRange: `Tiết ${newSlot.tietBd}-${newEndTiet}`,
                exMon: ex.mon || 'Lịch đã có',
                exTietRange: `Tiết ${ex.tietBd}-${exEndTiet}`,
                exTime: ex.thoiGian || '',
                exPhong: ex.phong || '',
                exCampus: cleanCampus
            });
        });
    });

    if (conflictItems.length > 0) {
        showUTkbConflictDialog(
            conflictItems,
            function onForceSave() {
                $('#uTkbOverlapAlert').addClass('d-none');
                executeBatchSyncTkb(updates, additions, deletions);
            },
            function onCancelEdit() {
                let inlineSummary = conflictItems
                    .map(it => `<b>${it.thuTxt} (${it.newTietRange})</b> trùng với <b>"${escapeUTkbHtml(it.exMon)}"</b>`)
                    .join(' &nbsp;•&nbsp; ');
                $('#uTkbOverlapMessage').html(`Phát hiện trùng lịch: ${inlineSummary}`);
                $('#uTkbOverlapAlert').removeClass('d-none');
                $('#unifiedTkbModal .modal-body').animate({ scrollTop: 0 }, 200);
            }
        );
        return;
    }

    $('#uTkbOverlapAlert').addClass('d-none');
    executeBatchSyncTkb(updates, additions, deletions);
};

function escapeUTkbHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function showUTkbConflictDialog(conflictItems, onConfirm, onCancel) {
    $('#uTkbConflictOverlay').remove();
    $(document).off('keydown.utkbConflict');

    let itemsHtml = conflictItems.map(it => {
        let metaParts = [`<span><i class="fa-regular fa-clock me-1"></i>Đang có: <b>${it.exTietRange}</b>${it.exTime ? ' (' + escapeUTkbHtml(it.exTime) + ')' : ''}</span>`];
        if (it.exPhong && it.exPhong !== '-') {
            metaParts.push(`<span><i class="fa-solid fa-door-open me-1"></i>${escapeUTkbHtml(it.exPhong)}</span>`);
        }
        if (it.exCampus) {
            metaParts.push(`<span><i class="fa-solid fa-location-dot me-1"></i>${escapeUTkbHtml(it.exCampus)}</span>`);
        }

        return `
        <div class="utkb-cf-item">
            <div class="utkb-cf-time-pill">
                <span>${it.thuTxt}</span>
                <small>${it.newTietRange}</small>
            </div>
            <div class="utkb-cf-item-info">
                <div class="utkb-cf-course">${escapeUTkbHtml(it.exMon)}</div>
                <div class="utkb-cf-meta">${metaParts.join('')}</div>
            </div>
        </div>`;
    }).join('');

    let overlayHtml = `
    <div id="uTkbConflictOverlay" class="utkb-cf-overlay" role="dialog" aria-modal="true">
        <div class="utkb-cf-dialog">
            <div class="utkb-cf-header">
                <div class="utkb-cf-header-left">
                    <div class="utkb-cf-icon">
                        <i class="fa-solid fa-triangle-exclamation"></i>
                    </div>
                    <div>
                        <h6 class="utkb-cf-title">Cảnh báo trùng lịch học</h6>
                        <div class="utkb-cf-sub">Phát hiện ${conflictItems.length} buổi bị cấn khung giờ trên Thời khóa biểu</div>
                    </div>
                </div>
                <button type="button" class="utkb-cf-close" id="btnCloseUTkbConflict" title="Đóng">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>

            <div class="utkb-cf-body">
                <div class="utkb-cf-lead">
                    Buổi học bạn sắp lưu đang trùng thời gian với các lịch sau:
                </div>
                <div class="utkb-cf-list">
                    ${itemsHtml}
                </div>
                <div class="utkb-cf-tip">
                    <i class="fa-solid fa-circle-info"></i>
                    <span>Bạn có thể quay lại điều chỉnh thứ/tiết hoặc chọn <b>Vẫn lưu lịch này</b> (hệ thống sẽ hiển thị nhãn trùng lịch trên TKB).</span>
                </div>
            </div>

            <div class="utkb-cf-footer">
                <button type="button" class="utkb-cf-btn-cancel" id="btnCancelUTkbConflict">
                    <i class="fa-solid fa-pen-to-square"></i> Quay lại chỉnh sửa
                </button>
                <button type="button" class="utkb-cf-btn-force" id="btnForceUTkbConflict">
                    <i class="fa-solid fa-floppy-disk"></i> Vẫn lưu lịch này
                </button>
            </div>
        </div>
    </div>`;

    $('body').append(overlayHtml);

    const closeDialog = (runCancel) => {
        $('#uTkbConflictOverlay').fadeOut(120, function() { $(this).remove(); });
        $(document).off('keydown.utkbConflict');
        if (runCancel && typeof onCancel === 'function') onCancel();
    };

    $('#btnCloseUTkbConflict, #btnCancelUTkbConflict').on('click', () => closeDialog(true));
    $('#uTkbConflictOverlay').on('click', function(e) {
        if (e.target === this) closeDialog(true);
    });
    $('#btnForceUTkbConflict').on('click', function() {
        closeDialog(false);
        if (typeof onConfirm === 'function') onConfirm();
    });

    $(document).on('keydown.utkbConflict', function(e) {
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            closeDialog(true);
        }
    });
}
function executeBatchSyncTkb(updates, additions, deletions) {
    let loaderMsg = window.uTkbFormMode === 'edit'
        ? "Đang lưu thay đổi các buổi học lên Thời khóa biểu..."
        : `Đang thêm ${additions.length} buổi học vào Thời khóa biểu...`;

    if (typeof showSystemSyncFullLoader === 'function') showSystemSyncFullLoader(loaderMsg, 5);
    let btn = $('#btnSaveUnifiedTkb');
    let origHtml = btn.html();
    btn.prop('disabled', true);

    postToGAS({
        action: "batchSyncTkbUser",
        mssv: currentUser.mssv,
        updates: updates,
        additions: additions,
        deletions: deletions
    }, function(res) {
        $.ajax({
            url: SCRIPT_URL + "?action=getTKBUser&mssv=" + currentUser.mssv + "&_=" + new Date().getTime(),
            method: "GET",
            dataType: "json",
            cache: false,
            success: function(data) {
                if (typeof processTKBData === 'function') processTKBData(data);
                if (typeof loadDeadlines === 'function') loadDeadlines();
                closeUnifiedTkbForm();
                renderUnifiedTkbListTable();
                if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
                btn.html(origHtml).prop('disabled', false);
                alert(res);
            },
            error: function() {
                if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
                btn.html(origHtml).prop('disabled', false);
                loadThoiGianBieu();
                closeUnifiedTkbForm();
                alert(res);
            }
        });
    }, function() {
        if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
        btn.html(origHtml).prop('disabled', false);
        alert("Lỗi kết nối máy chủ khi lưu lịch học!");
    });
}

// =========================================================================
// 6. BẢNG BÊN DƯỚI: DANH SÁCH NHỮNG LỊCH ĐÃ THÊM (GỘP CHUNG MÔN)
// =========================================================================
window.renderUnifiedTkbListTable = function() {
    if (typeof sanitizeGlobalTkbData === 'function') sanitizeGlobalTkbData();

    let tbody = $('#uTkbRegisteredTableBody');
    let selectedNH = $('#uTkbNamHocFilter').val() || '';
    let selectedHK = $('#uTkbHocKyFilter').val() || '';
    let keyword = ($('#uTkbSearchInput').val() || '').trim().toLowerCase();

    let bounds = getUTkbBounds(selectedNH, selectedHK);
    const getTimeFast = (dateStr) => { let d = parseDateString(dateStr); return d ? d.getTime() : null; };

    // Khóa định danh riêng cho từng buổi học (tránh trùng key với các buổi hệ thống cùng mã lớp)
    const getSessionConflictKey = (c) =>
        `${c.sheetRowIndex}_${c.thu}_${c.tietBd}_${c.soTiet}_${c.ngayBatDau || ''}_${c.ngayKetThuc || ''}`;

    const isPureVleSession = (c) =>
        parseInt(c.thu, 10) === 99 ||
        ((c.hinhThuc || '').toUpperCase().includes('VLE') && (!c.thu || !c.tietBd || parseInt(c.tietBd, 10) === 99));

    const checkActualDateOverlap = (a, b) => {
        if (typeof hasActualScheduleDateOverlap === 'function') {
            return hasActualScheduleDateOverlap(a, b);
        }
        let thuA = parseInt(a.thu, 10), thuB = parseInt(b.thu, 10);
        if (isNaN(thuA) || isNaN(thuB) || thuA !== thuB || thuA < 2 || thuA > 8) return false;
        let aS = parseDateString(a.ngayBatDau), aE = parseDateString(a.ngayKetThuc) || aS;
        let bS = parseDateString(b.ngayBatDau), bE = parseDateString(b.ngayKetThuc) || bS;
        if (!aS || !aE || !bS || !bE) return true;
        let sMs = Math.max(aS.getTime(), bS.getTime()), eMs = Math.min(aE.getTime(), bE.getTime());
        if (sMs > eMs) return false;
        let aExc = new Set(String(a.ngayNgoaiLe || '').split(',').map(x => x.trim()).filter(Boolean));
        let bExc = new Set(String(b.ngayNgoaiLe || '').split(',').map(x => x.trim()).filter(Boolean));
        let targetDay = thuA === 8 ? 0 : thuA - 1;
        let cur = new Date(sMs); cur.setHours(0, 0, 0, 0);
        let end = new Date(eMs); end.setHours(0, 0, 0, 0);
        cur.setDate(cur.getDate() + ((targetDay - cur.getDay() + 7) % 7));
        while (cur <= end) {
            let dStr = formatDateDDMMYYYY(cur);
            if (!aExc.has(dStr) && !bExc.has(dStr)) return true;
            cur.setDate(cur.getDate() + 7);
        }
        return false;
    };

    // 1. Lọc theo Học kỳ / Năm học
    let semesterFiltered = (globalTkbData || []).filter(c => {
        if (!bounds) return true;
        let sT = getTimeFast(c.ngayBatDau);
        let eT = getTimeFast(c.ngayKetThuc) || sT;
        if (!sT && !eT) return true;
        return sT <= bounds.endTime && eT >= bounds.startTime;
    });

    // 2. Gom nhóm TẤT CẢ buổi chung môn
    let allGroupsMap = {};
    semesterFiltered.forEach(c => {
        let gKey = getUTkbGroupKey(c);
        if (!allGroupsMap[gKey]) {
            allGroupsMap[gKey] = {
                key: gKey,
                displayMon: '',
                classId: '',
                gv: '',
                hasTruong: false,
                hasCaNhan: false,
                isSystem: !!c.isSystem,
                items: [],
                minStartDate: null,
                maxEndDate: null,
                minStartStr: '',
                maxEndStr: ''
            };
        }
        let g = allGroupsMap[gKey];
        g.items.push(c);

        if (c.loaiLich === 'canhan') g.hasCaNhan = true;
        else g.hasTruong = true;

        if (!g.classId && c.classId) g.classId = String(c.classId).trim();
        if (!g.gv && c.gv) g.gv = String(c.gv).trim();

        let sType = detectUTkbSessionType(c);
        if (!sType.value && c.mon) {
            g.displayMon = stripUTkbSessionPrefix(c.mon) || c.mon;
        } else if (!g.displayMon && c.mon) {
            g.displayMon = stripUTkbSessionPrefix(c.mon) || c.mon;
        }

        let sD = parseDateString(c.ngayBatDau);
        let eD = parseDateString(c.ngayKetThuc) || sD;
        if (sD && (!g.minStartDate || sD < g.minStartDate)) {
            g.minStartDate = sD;
            g.minStartStr = c.ngayBatDau;
        }
        if (eD && (!g.maxEndDate || eD > g.maxEndDate)) {
            g.maxEndDate = eD;
            g.maxEndStr = c.ngayKetThuc || c.ngayBatDau;
        }
    });

    window.uTkbGroupedMap = allGroupsMap;

    // 3. Kiểm tra trùng lịch & khác cơ sở chính xác cho TỪNG BUỔI (có lưu tên môn bị cấn)
    let allGroupsArr = Object.values(allGroupsMap);
    let timeConflictMap = {};
    let campusConflictMap = {};

    const pushConflict = (mapObj, key, label) => {
        if (!mapObj[key]) mapObj[key] = new Set();
        mapObj[key].add(label);
    };

    for (let i = 0; i < allGroupsArr.length; i++) {
        for (let j = i + 1; j < allGroupsArr.length; j++) {
            let itemsA = allGroupsArr[i].items;
            let itemsB = allGroupsArr[j].items;
            for (let a of itemsA) {
                if (isPureVleSession(a)) continue;
                for (let b of itemsB) {
                    if (isPureVleSession(b)) continue;
                    if (!checkActualDateOverlap(a, b)) continue;

                    let keyA = getSessionConflictKey(a);
                    let keyB = getSessionConflictKey(b);
                    let aEndT = parseInt(a.tietBd, 10) + parseInt(a.soTiet || 1, 10) - 1;
                    let bEndT = parseInt(b.tietBd, 10) + parseInt(b.soTiet || 1, 10) - 1;

                    if (Math.max(parseInt(a.tietBd, 10), parseInt(b.tietBd, 10)) <= Math.min(aEndT, bEndT)) {
                        pushConflict(timeConflictMap, keyA, allGroupsArr[j].displayMon || b.mon);
                        pushConflict(timeConflictMap, keyB, allGroupsArr[i].displayMon || a.mon);
                    } else {
                        let sA = getSessionByTiet(a.tietBd);
                        let sB = getSessionByTiet(b.tietBd);
                        let cA = normalizeCampusName(a.hinhThuc);
                        let cB = normalizeCampusName(b.hinhThuc);
                        if (sA && sA === sB && cA && cB && cA !== cB) {
                            pushConflict(campusConflictMap, keyA, `${allGroupsArr[j].displayMon || b.mon} (${cB})`);
                            pushConflict(campusConflictMap, keyB, `${allGroupsArr[i].displayMon || a.mon} (${cA})`);
                        }
                    }
                }
            }
        }
    }

    // 4. Lọc theo từ khóa tìm kiếm & cập nhật số lượng trên 3 nút Radio
    let searchedGroups = allGroupsArr.filter(g => {
        if (!keyword) return true;
        let hay = [
            g.displayMon, g.classId, g.gv,
            ...g.items.map(x => `${x.mon} ${x.phong} ${x.hinhThuc} ${x.loaiLichText}`)
        ].join(' ').toLowerCase();
        return hay.includes(keyword);
    });

    $('#badgeUTkbAll').text(searchedGroups.length);
    $('#badgeUTkbTruong').text(searchedGroups.filter(g => g.hasTruong).length);
    $('#badgeUTkbCaNhan').text(searchedGroups.filter(g => g.hasCaNhan).length);

    // 5. Lọc theo Radio (Tất cả / Trong trường / Cá nhân)
    let visibleGroups = searchedGroups.filter(g => {
        if (window.uTkbListFilterMode === 'truong') return g.hasTruong;
        if (window.uTkbListFilterMode === 'canhan') return g.hasCaNhan;
        return true;
    });

    visibleGroups.sort((a, b) => {
        let tA = a.minStartDate ? a.minStartDate.getTime() : Number.MAX_SAFE_INTEGER;
        let tB = b.minStartDate ? b.minStartDate.getTime() : Number.MAX_SAFE_INTEGER;
        if (tA !== tB) return tA - tB;
        return (a.displayMon || '').localeCompare(b.displayMon || '', 'vi');
    });

    $('#uTkbListSummaryText').text(`${visibleGroups.length} môn / lịch học`);

    if (visibleGroups.length === 0) {
        tbody.html('<tr><td colspan="7" class="text-center text-muted py-4">Chưa có lịch học nào phù hợp với bộ lọc hiện tại.</td></tr>');
        return;
    }

    const thuNameMap = {
        2: "Thứ Hai", 3: "Thứ Ba", 4: "Thứ Tư",
        5: "Thứ Năm", 6: "Thứ Sáu", 7: "Thứ Bảy", 8: "Chủ Nhật"
    };
    let completedList = typeof getCompletedDeadlines === 'function' ? getCompletedDeadlines() : [];
// Lọc chỉ giữ lại những ngày ngoại lệ mà khung giờ đó của môn học TRỐNG THỰC SỰ
    // (Ẩn ngày ngoại lệ nếu ngày đó đã có buổi khác cùng môn như Kiểm tra / Tự học / Chính khóa / Học bù thay thế)
    const getTrueEmptyExceptionDates = (currentItem) => {
        let rawExc = String(currentItem.ngayNgoaiLe || '').split(',').map(s => s.trim()).filter(Boolean);
        if (rawExc.length === 0) return [];
        if (isPureVleSession(currentItem)) return rawExc;

        let curBaseMon = getBaseSubjectName(currentItem.mon);
        let curTietBd = parseInt(currentItem.tietBd, 10);
        let curTietKt = curTietBd + parseInt(currentItem.soTiet || 1, 10) - 1;

        return rawExc.filter(dStr => {
            let dObj = parseDateString(dStr);
            if (!dObj) return true;
            dObj.setHours(0, 0, 0, 0);
            let normDateStr = formatDateDDMMYYYY(dObj);
            let dThu = dObj.getDay() === 0 ? 8 : (dObj.getDay() + 1);

            let isReplacedByOther = semesterFiltered.some(other => {
                if (other === currentItem) return false;
                if (isPureVleSession(other)) return false;
                if (getBaseSubjectName(other.mon) !== curBaseMon) return false;

                let oThu = parseInt(other.thu, 10);
                if (oThu !== dThu) return false;

                // Phải cùng khung tiết (tránh trường hợp buổi tối che mất buổi chiều bị nghỉ thật)
                let oTietBd = parseInt(other.tietBd, 10);
                let oTietKt = oTietBd + parseInt(other.soTiet || 1, 10) - 1;
                if (!isNaN(curTietBd) && !isNaN(oTietBd)) {
                    if (Math.max(curTietBd, oTietBd) > Math.min(curTietKt, oTietKt)) return false;
                }

                let oStart = parseDateString(other.ngayBatDau);
                let oEnd = parseDateString(other.ngayKetThuc) || oStart;
                if (oStart && oEnd) {
                    oStart.setHours(0, 0, 0, 0);
                    oEnd.setHours(0, 0, 0, 0);
                    if (dObj < oStart || dObj > oEnd) return false;
                }

                let oExcSet = new Set(
                    String(other.ngayNgoaiLe || '')
                        .split(',')
                        .map(x => {
                            let p = parseDateString(x.trim());
                            return p ? formatDateDDMMYYYY(p) : x.trim();
                        })
                        .filter(Boolean)
                );
                if (oExcSet.has(normDateStr)) return false;

                return true;
            });

            return !isReplacedByOther;
        });
    };
    let html = '';
    visibleGroups.forEach((g, idx) => {
        let displayItems = g.items.filter(c => {
            if (window.uTkbListFilterMode === 'truong') return c.loaiLich !== 'canhan';
            if (window.uTkbListFilterMode === 'canhan') return c.loaiLich === 'canhan';
            return true;
        });

        // Sắp xếp từng buổi trong môn: Chính khóa -> VLE -> Học bù -> Tự học -> Kiểm tra -> ngày/thứ/tiết
        const getItemSortOrder = (c) => {
            let sType = detectUTkbSessionType(c);
            if (!sType.value && isPureVleSession(c)) return 1;
            return sType.order;
        };

        displayItems.sort((a, b) => {
            let oA = getItemSortOrder(a), oB = getItemSortOrder(b);
            if (oA !== oB) return oA - oB;
            let tA = getTimeFast(a.ngayBatDau) || 0;
            let tB = getTimeFast(b.ngayBatDau) || 0;
            if (tA !== tB) return tA - tB;
            if (a.thu !== b.thu) return a.thu - b.thu;
            return a.tietBd - b.tietBd;
        });

        // Khoảng ngày chung của cả môn
        let visMinD = null, visMaxD = null, visMinStr = '', visMaxStr = '';
        displayItems.forEach(c => {
            let sD = parseDateString(c.ngayBatDau);
            let eD = parseDateString(c.ngayKetThuc) || sD;
            if (sD && (!visMinD || sD < visMinD)) { visMinD = sD; visMinStr = c.ngayBatDau; }
            if (eD && (!visMaxD || eD > visMaxD)) { visMaxD = eD; visMaxStr = c.ngayKetThuc || c.ngayBatDau; }
        });

        let dateSummaryHtml = '-';
        if (visMinStr && visMaxStr) {
            dateSummaryHtml = visMinStr === visMaxStr
                ? visMinStr
                : `${visMinStr}<br><small class="text-muted">đến</small><br>${visMaxStr}`;
        }

        let safeKey = escapeUTkbAttr(g.key);
        let actionHtml = g.isSystem
            ? `<span class="badge bg-secondary"><i class="fa-solid fa-lock me-1"></i>Đồng bộ</span>`
            : `<div class="d-flex justify-content-center align-items-center gap-1 flex-wrap">
                    <button type="button" class="btn-portal-pill" onclick="openEditTkbGroup('${safeKey}')" title="Sửa các buổi của môn này">
                        <i class="fa-solid fa-pen text-warning"></i> Sửa
                    </button>
                    <button type="button" class="btn-portal-pill btn-cancel" onclick="deleteTkbGroupDirect('${safeKey}')" title="Xóa các buổi đang hiển thị của môn này">
                        <i class="fa-solid fa-trash text-danger"></i> Xóa
                    </button>
               </div>`;

        let fullCourseTitle = g.classId
            ? `<span class="text-dark fw-bold">${g.classId}</span><span class="text-muted mx-1">-</span><span class="text-primary fw-bold">${g.displayMon}</span>`
            : `<span class="text-primary fw-bold">${g.displayMon}</span>`;

        let rowSpan = displayItems.length;

        // MỖI BUỔI HỌC LÀ 1 HÀNG RIÊNG BIỆT (Ghi chú riêng từng buổi + Tô màu riêng buổi bị cấn)
        displayItems.forEach((c, itemIdx) => {
            let isLastItemRow = (itemIdx === rowSpan - 1);
            let isVle = isPureVleSession(c);
            let sType = detectUTkbSessionType(c);
            let nt = (!sType.value && isVle)
                ? { value: 'VLE', label: 'VLE', color: '#d97706', cssClass: 'is-vle' }
                : sType;

            let cKey = getSessionConflictKey(c);
            let timeList = timeConflictMap[cKey] ? Array.from(timeConflictMap[cKey]) : [];
            let campusList = campusConflictMap[cKey] ? Array.from(campusConflictMap[cKey]) : [];

            let cellConflictClass = timeList.length > 0
                ? 'utkb-cell-conflict'
                : (campusList.length > 0 ? 'utkb-cell-campus' : '');

            let noteLabelHtml = '';
            if (nt.cssClass === 'is-exam') {
                noteLabelHtml = `<div class="fw-bold" style="color: #dc2626; font-size: 13.5px;">${nt.label}</div>`;
            } else if (nt.cssClass === 'is-selfstudy') {
                noteLabelHtml = `<div class="fw-bold" style="color: #16a34a; font-size: 13.5px;">${nt.label}</div>`;
            } else if (nt.cssClass === 'is-vle') {
                noteLabelHtml = `<div class="fw-bold" style="color: #d97706; font-size: 13.5px;">${nt.label}</div>`;
            } else if (nt.value) {
                noteLabelHtml = `<div class="fw-bold" style="color: ${nt.color}; font-size: 13px;">${nt.label}</div>`;
            } else {
                noteLabelHtml = `<div class="text-muted small fw-semibold">${nt.label}</div>`;
            }

            let loaiBadgeHtml = c.loaiLich === 'canhan'
                ? `<div class="mt-1"><span class="badge bg-success-subtle text-success border border-success-subtle" style="font-size: 11px;"><i class="fa-solid fa-user me-1"></i>Lịch cá nhân</span></div>`
                : `<div class="mt-1"><span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size: 11px;"><i class="fa-solid fa-school me-1"></i>Lịch học trong trường</span></div>`;

            let sysTagHtml = g.isSystem
                ? `<div class="mt-1"><span class="badge bg-secondary-subtle text-secondary border" style="font-size: 10.5px;"><i class="fa-solid fa-lock me-1"></i>Hệ thống</span></div>`
                : '';

            let conflictDetailHtml = '';
            if (timeList.length > 0) {
                conflictDetailHtml += `<div class="mt-1 fw-bold text-danger" style="font-size: 11.5px; line-height: 1.35;"><i class="fa-solid fa-triangle-exclamation me-1"></i>Trùng: ${timeList.join(', ')}</div>`;
            }
            if (campusList.length > 0) {
                conflictDetailHtml += `<div class="mt-1 fw-bold text-danger" style="font-size: 11.5px; line-height: 1.35;"><i class="fa-solid fa-location-dot me-1"></i>Khác CS: ${campusList.join(', ')}</div>`;
            }

            // Nội dung thẻ của đúng 1 buổi này
            let rawHT = c.hinhThuc || '';
            let extLink = checkAndExtractUrl(rawHT);
            let cleanHT = (extLink ? rawHT.replace(extLink, '') : rawHT).replace(/#[^\s]+/g, '').trim();

            let weekBadge = getUTkbSessionWeekBadge(c, selectedNH, selectedHK);
            let dateRangeTxt = (c.ngayBatDau && c.ngayKetThuc && c.ngayBatDau !== c.ngayKetThuc)
                ? `${c.ngayBatDau} → ${c.ngayKetThuc}`
                : (c.ngayBatDau || c.ngayKetThuc || '');
            let badgeDisplay = weekBadge
                ? `${weekBadge}${dateRangeTxt ? ' (' + dateRangeTxt + ')' : ''}`
                : dateRangeTxt;

            let trueEmptyExcDates = getTrueEmptyExceptionDates(c);
            let excHtml = trueEmptyExcDates.length > 0
                ? `<div class="w-100 text-danger fw-semibold" style="font-size: 12px;"><i class="fa-regular fa-calendar-xmark me-1"></i>Nghỉ: ${trueEmptyExcDates.join(', ')}</div>`
                : '';

            let sessionCardHtml = '';
            if (isVle) {
                let extraVleParts = [c.phong, cleanHT]
                    .map(x => String(x || '').trim())
                    .filter(x => x && x !== '-' && x.toUpperCase() !== 'VLE' && !x.toLowerCase().includes('tự học'));
                extraVleParts = [...new Set(extraVleParts)];
                let extraVleText = extraVleParts.join(' - ');

                let vleTitleHtml = extLink
                    ? `<a href="${extLink}" target="_blank" class="portal-sched-time text-decoration-none" title="Mở liên kết VLE"><i class="fa-solid fa-laptop me-1"></i>VLE <i class="fa-solid fa-up-right-from-square ms-1" style="font-size: 10px;"></i></a>`
                    : `<span class="portal-sched-time"><i class="fa-solid fa-laptop me-1"></i>VLE</span>`;

                let isDone = completedList.includes(getDlKey(c));
                let donePillHtml = `
                    <button type="button" class="dl-status-pill ${isDone ? 'is-done' : 'is-pending'}" onclick="toggleDeadlineComplete('${getDlKey(c)}', event)" title="Nhấn để đổi trạng thái hoàn thành">
                        <i class="fa-solid ${isDone ? 'fa-circle-check' : 'fa-regular fa-circle'}"></i> ${isDone ? 'Đã xong' : 'Chưa xong'}
                    </button>`;

                sessionCardHtml = `
                <div class="portal-sched-item is-vle">
                    <div class="portal-sched-main">
                        ${vleTitleHtml}
                        ${extraVleText ? `<span class="portal-sched-loc">| ${extraVleText}</span>` : ''}
                    </div>
                    <div class="d-flex flex-wrap align-items-center gap-2">
                        ${badgeDisplay ? `<span class="portal-sched-date"><i class="fa-regular fa-calendar"></i>${badgeDisplay}</span>` : ''}
                        ${donePillHtml}
                    </div>
                    ${excHtml}
                </div>`;
            } else {
                let locTextParts = [];
                if (c.phong && c.phong.trim() !== '' && c.phong.trim() !== '-') locTextParts.push(c.phong.trim());
                if (cleanHT && !cleanHT.toLowerCase().includes('tự học')) locTextParts.push(cleanHT);
                let locJoined = locTextParts.join(' - ');
                let locHtml = extLink
                    ? `<a href="${extLink}" target="_blank" class="fw-bold text-decoration-underline" style="color: #0284c7;">${locJoined || 'Mở link'} <i class="fa-solid fa-up-right-from-square ms-1" style="font-size: 10px;"></i></a>`
                    : (locJoined ? `<span class="portal-sched-loc">| ${locJoined}</span>` : '');

                let thuStr = thuNameMap[parseInt(c.thu, 10)] || `Thứ ${c.thu}`;
                let tietEnd = parseInt(c.tietBd, 10) + parseInt(c.soTiet || 1, 10) - 1;
                let gioStr = c.thoiGian ? ` (${c.thoiGian})` : '';
                let isOnline = (cleanHT + ' ' + (c.phong || '')).toLowerCase().match(/online|meet|zoom|teams/);

                let itemClass = nt.cssClass || (isOnline ? 'is-online' : '');
                let iconHtml = isOnline ? '<i class="fa-solid fa-video me-1"></i>' : '<i class="fa-regular fa-clock me-1"></i>';

                sessionCardHtml = `
                <div class="portal-sched-item ${itemClass}">
                    <div class="portal-sched-main">
                        <span class="portal-sched-time">${iconHtml}${thuStr}, Tiết ${c.tietBd}-${tietEnd}${gioStr}</span>
                        ${locHtml}
                    </div>
                    ${badgeDisplay ? `<span class="portal-sched-date"><i class="fa-regular fa-calendar"></i>${badgeDisplay}</span>` : ''}
                    ${excHtml}
                </div>`;
            }

            html += `<tr class="${isLastItemRow ? 'utkb-group-last-row' : ''}">`;

            if (itemIdx === 0) {
                html += `
                <td rowspan="${rowSpan}" class="text-center fw-bold utkb-merged-cell">${idx + 1}</td>
                <td rowspan="${rowSpan}" class="text-start utkb-merged-cell" style="font-size: 14.5px; line-height: 1.45;">
                    ${fullCourseTitle}
                </td>`;
            }

            html += `
                <td class="text-center ${cellConflictClass}">
                    ${noteLabelHtml}
                    ${loaiBadgeHtml}
                    ${sysTagHtml}
                    ${conflictDetailHtml}
                </td>
                <td class="portal-schedule-cell ${cellConflictClass}">
                    ${sessionCardHtml}
                </td>`;

            if (itemIdx === 0) {
                html += `
                <td rowspan="${rowSpan}" class="text-start utkb-merged-cell">${g.gv || '-'}</td>
                <td rowspan="${rowSpan}" class="text-center text-nowrap utkb-merged-cell" style="font-size: 12.5px;">${dateSummaryHtml}</td>
                <td rowspan="${rowSpan}" class="text-center utkb-merged-cell">${actionHtml}</td>`;
            }

            html += `</tr>`;
        });
    });

    tbody.html(html);
};

// Xóa các buổi đang hiển thị của 1 lịch trực tiếp từ bảng bên dưới
window.deleteTkbGroupDirect = function(groupKey) {
    let group = window.uTkbGroupedMap[groupKey];
    if (!group || group.isSystem) return;

    let targetItems = group.items.filter(c => {
        if (window.uTkbListFilterMode === 'truong') return c.loaiLich !== 'canhan';
        if (window.uTkbListFilterMode === 'canhan') return c.loaiLich === 'canhan';
        return true;
    });

    let rowIndices = targetItems
        .map(x => parseInt(x.sheetRowIndex, 10))
        .filter(n => !isNaN(n));

    if (rowIndices.length === 0) return;

    let titleLabel = group.classId ? `${group.classId} - ${group.displayMon}` : group.displayMon;
    if (!confirm(`Bạn có chắc chắn muốn XÓA ${rowIndices.length} buổi của lịch "${titleLabel}" khỏi Thời khóa biểu không?`)) {
        return;
    }

    if (typeof showSystemSyncFullLoader === 'function') {
        showSystemSyncFullLoader(`Đang xóa lịch "${group.displayMon}"...`, 4);
    }

    postToGAS({
        action: "deleteMultipleTKBRows",
        rowIndices: rowIndices.join(','),
        mssv: currentUser.mssv
    }, function(res) {
        $.ajax({
            url: SCRIPT_URL + "?action=getTKBUser&mssv=" + currentUser.mssv + "&_=" + new Date().getTime(),
            method: "GET",
            dataType: "json",
            cache: false,
            success: function(data) {
                if (typeof processTKBData === 'function') processTKBData(data);
                if (typeof loadDeadlines === 'function') loadDeadlines();
                if (window.uTkbEditingGroupKey === groupKey) closeUnifiedTkbForm();
                renderUnifiedTkbListTable();
                if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
                alert(res);
            },
            error: function() {
                if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
                loadThoiGianBieu();
                alert(res);
            }
        });
    }, function() {
        if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
        alert("Lỗi kết nối máy chủ khi xóa lịch!");
    });
};

// =========================================================================
// 7. XÓA NHANH TRỰC TIẾP TỪ Ô TRÊN LƯỚI TKB CHÍNH
// =========================================================================
function promptDeletePersonalTkb(sheetRowIndex) {
    let course = (globalTkbData || []).find(c => String(c.sheetRowIndex) === String(sheetRowIndex));
    if (!course) return;
    if (course.isSystem) {
        alert("Khóa bảo mật: Bạn không thể xóa học phần / lịch hẹn đã đồng bộ từ hệ thống tại đây. Hãy hủy tại mục Đồng bộ Lịch!");
        return;
    }

    if (isSingleOccurrenceEvent(course)) {
        if (!confirm(`Bạn có chắc chắn muốn xóa buổi "${course.mon}" khỏi Thời khóa biểu không?`)) return;
        pendingEventAction = { type: 'delete', rowIndex: sheetRowIndex, thu: course.thu, scope: 'all', targetDate: '' };
        executeDeletePersonalTkb();
        return;
    }

    pendingEventAction = { type: 'delete', rowIndex: sheetRowIndex, thu: course.thu };
    $('#eventScopeModal').modal('show');
}

function submitEventScope(scope) {
    $('#eventScopeModal').modal('hide');
    pendingEventAction.scope = scope;

    let eventDate = new Date(currentSelectedMonday);
    const formatExactDDMMYYYY = (dateObj) => {
        let d = String(dateObj.getDate()).padStart(2, '0');
        let m = String(dateObj.getMonth() + 1).padStart(2, '0');
        let y = dateObj.getFullYear();
        return `${d}/${m}/${y}`;
    };

    if (scope === 'single' || scope === 'future') {
        let dayDiff = pendingEventAction.thu - 2;
        eventDate.setDate(eventDate.getDate() + dayDiff);
        pendingEventAction.targetDate = formatExactDDMMYYYY(eventDate);
    } else {
        pendingEventAction.targetDate = formatExactDDMMYYYY(currentSelectedMonday);
    }

    if (pendingEventAction.type === 'delete') {
        executeDeletePersonalTkb();
    }
}

function executeDeletePersonalTkb() {
    let sheetRowIndex = pendingEventAction.rowIndex;
    postToGAS({
        action: "deleteTKBUser",
        rowIndex: sheetRowIndex,
        mssv: currentUser.mssv,
        deleteScope: pendingEventAction.scope || "all",
        targetDate: pendingEventAction.targetDate || ""
    }, function(res) {
        alert(res);
        loadThoiGianBieu();
        if ($('#unifiedTkbModal').is(':visible')) {
            setTimeout(() => renderUnifiedTkbListTable(), 600);
        }
    }, function() {
        alert("Lỗi khi kết nối yêu cầu xóa bỏ lịch!");
    });
}

function isSingleOccurrenceEvent(course) {
    if (!course || !course.ngayBatDau || !course.ngayKetThuc) return true;
    if (course.ngayBatDau.trim() === course.ngayKetThuc.trim()) return true;

    let sDate = parseDateString(course.ngayBatDau);
    let eDate = parseDateString(course.ngayKetThuc);
    if (sDate && eDate) {
        let skipDates = (course.ngayNgoaiLe || "").split(',').map(d => d.trim()).filter(Boolean);
        let targetDayOfWeek = course.thu === 8 ? 0 : course.thu - 1;
        let occurrenceCount = 0;
        let cur = new Date(sDate);
        while (cur <= eDate) {
            if (cur.getDay() === targetDayOfWeek && !skipDates.includes(formatDateDDMMYYYY(cur))) {
                occurrenceCount++;
                if (occurrenceCount > 1) return false;
            }
            cur.setDate(cur.getDate() + 1);
        }
        return occurrenceCount <= 1;
    }
    return true;
}

// =========================================================================
// 8. TIỆN ÍCH GẮN TIỀN TỐ, MÀU THÔNG MINH & KÉO CHUỘT CHỌN TIẾT TRÊN TKB
// =========================================================================
window.addPrefixToCourseName = function(prefix) {
    let input = $('#uTkbMon');
    let currentVal = stripUTkbSessionPrefix(input.val().trim());
    input.val(currentVal === "" ? (prefix + " - ") : (prefix + " - " + currentVal)).focus();
};

$(document).on('change', '#uTkbLoaiLich', function() {
    let val = $(this).val();
    let defaultHex = val === 'Lịch cá nhân' ? '#fef9c3' : '#e0f2fe';
    $('#tkbSessionsContainer .utkb-session-card').each(function() {
        let card = $(this);
        if (card.find('.slot-loailich').attr('data-custom') === '0') {
            card.find('.slot-loailich').val(val);
        }
        if (window.uTkbFormMode !== 'edit' && card.find('.slot-color').attr('data-custom') === '0') {
            card.find('.slot-color').val(defaultHex);
            card.find('.slot-color-btn').css('box-shadow', 'none');
            card.find(`.slot-color-btn[data-color="${defaultHex}"]`).css('box-shadow', '0 0 0 2px #0f4c81');
        }
    });
});

$(document).on('change', '#tkbSessionsContainer .slot-loailich', function() {
    $(this).attr('data-custom', '1');
    let card = $(this).closest('.utkb-session-card');
    if (card.find('.slot-color').attr('data-custom') === '0') {
        let hex = $(this).val() === 'Lịch cá nhân' ? '#fef9c3' : '#e0f2fe';
        card.find('.slot-color').val(hex);
        card.find('.slot-color-btn').css('box-shadow', 'none');
        card.find(`.slot-color-btn[data-color="${hex}"]`).css('box-shadow', '0 0 0 2px #0f4c81');
    }
});

// Tự đổi màu riêng cho buổi học khi gõ Cơ sở / Hình thức hoặc dán Link Meet/Zoom/Teams
$(document).on('input', '#tkbSessionsContainer .slot-hinhthuc, #tkbSessionsContainer .slot-link', function() {
    let card = $(this).closest('.utkb-session-card');
    let text = (card.find('.slot-hinhthuc').val() || '') + ' ' + (card.find('.slot-link').val() || '');
    let matched = detectSmartTkbColor(text);
    if (matched) {
        let hex = matched.toLowerCase();
        card.find('.slot-color').val(hex).attr('data-custom', '1');
        card.find('.slot-color-btn').css('box-shadow', 'none');
        card.find(`.slot-color-btn[data-color="${hex}"]`).css('box-shadow', '0 0 0 2px #0f4c81');
    }
});

$(document).on('input change', '#tkbSessionsContainer .slot-color', function() {
    let val = ($(this).val() || '').toLowerCase();
    $(this).attr('data-custom', '1');
    let card = $(this).closest('.utkb-session-card');
    card.find('.slot-color-btn').css('box-shadow', 'none');
    card.find(`.slot-color-btn[data-color="${val}"]`).css('box-shadow', '0 0 0 2px #0f4c81');
});

// Kéo chuột chọn tiết trên lưới TKB -> mở thẳng modal gộp & điền sẵn buổi 1
(function initTkbDragToAdd() {
    if (!document.getElementById('tkbDragSelectStyle')) {
        $('<style id="tkbDragSelectStyle">').text(`
            #tkb-body td.tkb-empty-cell { cursor: cell; transition: background-color 0.1s ease; position: relative; }
            #tkb-body td.tkb-empty-cell:hover { background-color: #f0f9ff; }
            #tkb-body.tkb-is-dragging { user-select: none; -webkit-user-select: none; }
            #tkb-body td.tkb-empty-cell.tkb-drag-selecting { background-color: #bae6fd !important; box-shadow: inset 0 0 0 1.5px #0284c7; }
            .tkb-drag-badge {
                position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
                background: #0f4c81; color: #ffffff; font-size: 11px; font-weight: 700;
                padding: 2px 8px; border-radius: 50px; white-space: nowrap; pointer-events: none;
                z-index: 15; box-shadow: 0 2px 6px rgba(15, 76, 129, 0.3);
            }
        `).appendTo('head');
    }

    let isDragging = false, dragThu = null, startTiet = null, endTiet = null;

    function renderDragHighlight() {
        $('#tkb-body td.tkb-empty-cell').removeClass('tkb-drag-selecting');
        $('#tkb-body .tkb-drag-badge').remove();
        if (!isDragging || !dragThu || !startTiet || !endTiet) return;

        let minT = Math.min(startTiet, endTiet);
        let maxT = Math.max(startTiet, endTiet);
        let soTiet = maxT - minT + 1;
        let thuLabel = dragThu === 8 ? 'CN' : `T${dragThu}`;
        let badgeText = minT === maxT ? `${thuLabel} • Tiết ${minT}` : `${thuLabel} • Tiết ${minT}-${maxT} (${soTiet}t)`;

        for (let t = minT; t <= maxT; t++) {
            let cell = $(`#tkb-body td.tkb-empty-cell[data-thu="${dragThu}"][data-tiet="${t}"]`);
            if (cell.length) {
                cell.addClass('tkb-drag-selecting');
                if (t === minT) cell.append(`<span class="tkb-drag-badge">${badgeText}</span>`);
            }
        }
    }

    function clearDragState() {
        isDragging = false; dragThu = null; startTiet = null; endTiet = null;
        $('#tkb-body').removeClass('tkb-is-dragging');
        $('#tkb-body td.tkb-empty-cell').removeClass('tkb-drag-selecting');
        $('#tkb-body .tkb-drag-badge').remove();
    }

    $(document).on('mousedown', '#tkb-body td.tkb-empty-cell', function(e) {
        if (e.which !== 1) return;
        if (!currentUser || currentUser.isGuest) return;
        e.preventDefault();
        isDragging = true;
        dragThu = parseInt($(this).attr('data-thu'), 10);
        startTiet = parseInt($(this).attr('data-tiet'), 10);
        endTiet = startTiet;
        $('#tkb-body').addClass('tkb-is-dragging');
        renderDragHighlight();
    });

    $(document).on('mouseenter', '#tkb-body tr[data-tiet] td', function() {
        if (!isDragging) return;
        let rowTiet = parseInt($(this).closest('tr').attr('data-tiet'), 10);
        if (!isNaN(rowTiet) && rowTiet !== endTiet) {
            endTiet = rowTiet;
            renderDragHighlight();
        }
    });

    $(document).on('mouseup', function() {
        if (!isDragging) return;
        let chosenThu = dragThu;
        let minTiet = Math.min(startTiet, endTiet);
        let maxTiet = Math.max(startTiet, endTiet);
        let soTiet = maxTiet - minTiet + 1;
        clearDragState();

        let thoiGianAuto = (UTKB_TIME_MAP[minTiet] && UTKB_TIME_MAP[maxTiet])
            ? `${UTKB_TIME_MAP[minTiet].start}-${UTKB_TIME_MAP[maxTiet].end}`
            : '';

        openAddTkbModal(false, {
            thu: chosenThu,
            tietBd: minTiet,
            soTiet: soTiet,
            thoiGian: thoiGianAuto
        });

        setTimeout(() => $('#uTkbMon').focus(), 350);
    });
})();