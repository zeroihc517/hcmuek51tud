// =========================================================================
// TRANGWEB/modules/tkb_datlich.js — ĐẶT LỊCH HẸN & LỊCH HỌC NHÓM
// (MỖI BUỔI CHỌN TUẦN / NGÀY, ĐỊA ĐIỂM, LINK & MÀU RIÊNG GIỐNG THÊM LỊCH CÁ NHÂN)
// =========================================================================

window.groupStudyCache = [];
window.isLoadingGroupStudy = false;
window.groupedGsTopics = {};
window.currentGsTopicKey = "";
window.currentGsTopicDisplayName = "";

const GS_TIME_MAP = {
    1:  { start: "06:30", end: "07:20" }, 2:  { start: "07:20", end: "08:10" },
    3:  { start: "08:10", end: "09:00" }, 4:  { start: "09:10", end: "10:00" },
    5:  { start: "10:00", end: "10:50" }, 6:  { start: "10:50", end: "11:40" },
    7:  { start: "12:30", end: "13:20" }, 8:  { start: "13:20", end: "14:10" },
    9:  { start: "14:10", end: "15:00" }, 10: { start: "15:10", end: "16:00" },
    11: { start: "16:00", end: "16:50" }, 12: { start: "16:50", end: "17:40" },
    13: { start: "17:40", end: "18:30" }, 14: { start: "18:30", end: "19:20" },
    15: { start: "19:20", end: "20:10" }, 16: { start: "20:20", end: "21:10" }
};

function normalizeGsTopicKey(mon) {
    return String(mon || "").trim().replace(/\s+/g, " ").toLowerCase() || "khac";
}

function escapeGsAttr(str) {
    return String(str || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, "&quot;");
}

function sanitizeGsPipe(str, isUrl = false) {
    let val = String(str || "").trim();
    return isUrl ? val.replace(/\|/g, "%7C") : val.replace(/\|/g, " - ");
}

window.openGroupStudyListModal = function() {
    if (!currentUser) { alert("Vui lòng đăng nhập để xem lịch hẹn!"); return; }
    if (typeof openSystemTkbModal === 'function') {
        openSystemTkbModal('dat_lich_hen');
    }
};

function setGsFormVisibility(isOpen) {
    if (isOpen) {
        $('#gsInlineFormCard').removeClass('d-none');
        $('#gsScreen1Wrap, #gsScreen2Wrap, #sysRegisteredSection').addClass('d-none');
        $('#btnToggleGsForm').html('<i class="fa-solid fa-arrow-left"></i> Quay lại danh sách');
    } else {
        $('#gsInlineFormCard').addClass('d-none').removeClass('is-editing');
        $('#sysRegisteredSection').removeClass('d-none');
        $('#btnToggleGsForm').html('<i class="fa-solid fa-plus"></i> Thêm lịch hẹn mới');

        if (window.currentGsTopicKey) {
            $('#gsScreen1Wrap, #gsTopToolbar').addClass('d-none');
            $('#gsScreen2Wrap').removeClass('d-none');
        } else {
            $('#gsScreen2Wrap').addClass('d-none');
            $('#gsScreen1Wrap, #gsTopToolbar').removeClass('d-none');
        }
    }
}

window.closeGroupStudyForm = function() {
    $('#gsId').val('');
    setGsFormVisibility(false);
};

window.resetGsScreenState = function() {
    window.currentGsTopicKey = "";
    window.currentGsTopicDisplayName = "";
    closeGroupStudyForm();
};
window.backToGsScreen1 = function() {
    resetGsScreenState();
    $('#sysRegSectionTitle').text('Đặt lịch hẹn / Học nhóm');
    renderGroupStudyTable();
};

// =========================================================================
// 1. TÍNH MỐC TUẦN HỌC KỲ & PARSE NHIỀU BUỔI (TƯƠNG THÍCH DỮ LIỆU CŨ + MỚI)
// =========================================================================
function getGsSemesterWeeks(selectedNH, selectedHK) {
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

function getGsSemesterBounds(selectedNH, selectedHK) {
    if (selectedNH && selectedHK) {
        let info = getGsSemesterWeeks(selectedNH, selectedHK);
        return info ? { startTime: info.startTime, endTime: info.endTime, config: info.config } : null;
    }
    if (selectedNH && !selectedHK) {
        let confs = (globalConfigHK || []).filter(item => item[0] === selectedNH);
        let minStart = Infinity, maxEnd = -Infinity;
        confs.forEach(c => {
            let info = getGsSemesterWeeks(c[0], c[1]);
            if (info) {
                if (info.startTime < minStart) minStart = info.startTime;
                if (info.endTime > maxEnd) maxEnd = info.endTime;
            }
        });
        return (minStart !== Infinity && maxEnd !== -Infinity) ? { startTime: minStart, endTime: maxEnd, config: null } : null;
    }
    return null;
}

// Tách toàn bộ các buổi của 1 lịch hẹn (mỗi buổi có tuần/ngày, cơ sở, phòng, link, màu riêng)
function parseGroupStudySlots(item) {
    const pickVal = (rawStr, idx, fallback = "") => {
        let arr = String(rawStr || "").split('|');
        if (arr.length > 1) {
            return (arr[idx] !== undefined ? arr[idx] : fallback).trim();
        }
        return (arr[0] !== undefined && arr[0].trim() !== "") ? arr[0].trim() : fallback;
    };

    let thuArr = String(item.thu || "").split('|');
    let slots = [];

    for (let i = 0; i < thuArr.length; i++) {
        let thu = parseInt(thuArr[i].trim(), 10);
        if (isNaN(thu) || thu < 2 || thu > 8) continue;

        let tietBd = parseInt(pickVal(item.tietBd, i, "1"), 10) || 1;
        let soTiet = parseInt(pickVal(item.soTiet, i, "1"), 10) || 1;
        let thoiGian = pickVal(item.thoiGian, i, "");
        let hinhThuc = pickVal(item.hinhThuc, i, "");
        let phong = pickVal(item.phong, i, "");
        let link = pickVal(item.link, i, "");
        let color = pickVal(item.color, i, "#fef9c3") || "#fef9c3";
        let ngayBatDau = pickVal(item.ngayBatDau, i, "");
        let ngayKetThuc = pickVal(item.ngayKetThuc, i, "") || ngayBatDau;
        let ngayNgoaiLe = pickVal(item.ngayNgoaiLe, i, "");

        slots.push({
            thu, tietBd, soTiet, thoiGian,
            hinhThuc, phong, link, color,
            ngayBatDau, ngayKetThuc, ngayNgoaiLe
        });
    }
    return slots;
}

// Tính nhãn "Tuần X → Tuần Y" cho 1 buổi hẹn cụ thể
function getGsSlotWeekBadge(slot, selectedNH, selectedHK) {
    let sDate = parseDateString(slot.ngayBatDau);
    let eDate = parseDateString(slot.ngayKetThuc) || sDate;
    if (!sDate || !eDate) return "";

    let info = (selectedNH && selectedHK) ? getGsSemesterWeeks(selectedNH, selectedHK) : null;
    if (!info && Array.isArray(globalConfigHK)) {
        for (let conf of globalConfigHK) {
            let testInfo = getGsSemesterWeeks(conf[0], conf[1]);
            if (testInfo && sDate.getTime() <= testInfo.endTime && eDate.getTime() >= testInfo.startTime) {
                info = testInfo;
                break;
            }
        }
    }
    if (!info) return "";

    let exceptions = String(slot.ngayNgoaiLe || "").split(',').map(d => d.trim()).filter(Boolean);
    let matchedWeeks = [];
    let matchedBreak = false;

    info.weeks.forEach(w => {
        let d = new Date(w.mondayMs);
        d.setDate(d.getDate() + (slot.thu - 2));
        d.setHours(0, 0, 0, 0);
        if (d >= sDate && d <= eDate && !exceptions.includes(formatDateDDMMYYYY(d))) {
            if (w.isBreak) matchedBreak = true;
            else matchedWeeks.push(w.acadWk);
        }
    });

    if (matchedWeeks.length === 1) return `Tuần ${matchedWeeks[0]}`;
    if (matchedWeeks.length > 1) {
        let firstW = matchedWeeks[0], lastW = matchedWeeks[matchedWeeks.length - 1];
        if ((lastW - firstW + 1) === matchedWeeks.length) return `Tuần ${firstW} → Tuần ${lastW}`;
        if (matchedWeeks.length <= 5) return `Tuần ${matchedWeeks.join(', ')}`;
        return `Tuần ${firstW} → Tuần ${lastW} (${matchedWeeks.length}t)`;
    }
    return matchedBreak ? "Tuần Nghỉ Lễ" : "";
}

// Tính khoảng ngày tổng thể (sớm nhất → muộn nhất) của 1 lịch hẹn nhiều buổi
function getGsOverallDateBounds(item) {
    let slots = parseGroupStudySlots(item);
    let minD = null, maxD = null, minStr = "", maxStr = "";

    const consider = (bdStr, ktStr) => {
        let sD = parseDateString(bdStr);
        let eD = parseDateString(ktStr) || sD;
        if (sD && (!minD || sD < minD)) { minD = sD; minStr = bdStr; }
        if (eD && (!maxD || eD > maxD)) { maxD = eD; maxStr = ktStr || bdStr; }
    };

    if (slots.length > 0) {
        slots.forEach(s => consider(s.ngayBatDau, s.ngayKetThuc));
    } else {
        consider(item.ngayBatDau, item.ngayKetThuc);
    }

    return { minD, maxD, minStr, maxStr };
}

// =========================================================================
// 2. LỌC & TẢI DANH SÁCH ĐẶT LỊCH HẸN
// =========================================================================
window.getFilteredGroupStudyList = function() {
    let selectedNH = $('#sysNamHocFilter').val() || "";
    let selectedHK = $('#sysHocKyFilter').val() || "";
    let keyword = ($('#sysSearchCourseInput').val() || "").trim().toLowerCase();

    let bounds = getGsSemesterBounds(selectedNH, selectedHK);

    return (window.groupStudyCache || []).filter(item => {
        let slots = parseGroupStudySlots(item);

        if (bounds) {
            let hasAnyDatedSlot = false;
            let matchesAnySlot = false;

            slots.forEach(s => {
                let sD = parseDateString(s.ngayBatDau);
                let eD = parseDateString(s.ngayKetThuc) || sD;
                if (sD || eD) {
                    hasAnyDatedSlot = true;
                    let sT = sD ? sD.getTime() : 0;
                    let eT = eD ? eD.getTime() : sT;
                    if (sT <= bounds.endTime && eT >= bounds.startTime) {
                        matchesAnySlot = true;
                    }
                }
            });

            if (hasAnyDatedSlot && !matchesAnySlot) return false;
        }

        if (keyword !== "") {
            let slotTexts = slots.map(s => `${s.phong} ${s.hinhThuc}`).join(' ');
            let haystack = [
                item.mon, item.note, item.creatorName, item.gv, slotTexts
            ].join(' ').toLowerCase();
            if (!haystack.includes(keyword)) return false;
        }

        return true;
    });
};

window.updateGroupStudyBadgeCount = function() {
    let list = getFilteredGroupStudyList();
    let topicSet = new Set(list.map(item => normalizeGsTopicKey(item.mon)));
    $('#badgeCountDLH').text(topicSet.size);
};

window.loadGroupStudyList = function(silentIfOtherTab = false) {
    window.isLoadingGroupStudy = true;
    if (!silentIfOtherTab || (typeof currentSysRegMode !== 'undefined' && currentSysRegMode === 'dat_lich_hen')) {
        let loaderHtml = `
            <tr>
                <td colspan="4" class="text-center py-5 text-muted">
                    <i class="fa-solid fa-spinner fa-spin fs-2 mb-2" style="color: #0f4c81;"></i><br>
                    <span class="fw-bold" style="color: #0f4c81;">Đang tải danh sách lịch hẹn...</span>
                </td>
            </tr>`;
        $('#sysGroupStudyListBody').html(loaderHtml);
        if (window.currentGsTopicKey) {
            $('#sysGroupStudyDetailBody').html(loaderHtml.replace('colspan="4"', 'colspan="7"'));
        }
    }

    postToGAS({ action: "getGroupStudy" }, function(res) {
        let data = typeof res === 'string' ? JSON.parse(res) : res;
        window.groupStudyCache = data || [];
        window.isLoadingGroupStudy = false;

        updateGroupStudyBadgeCount();
        if (typeof currentSysRegMode !== 'undefined' && currentSysRegMode === 'dat_lich_hen') {
            renderGroupStudyTable();
        }
    }, function() {
        window.isLoadingGroupStudy = false;
        $('#sysGroupStudyListBody').html('<tr><td colspan="4" class="text-danger py-4 text-center fw-bold"><i class="fa-solid fa-triangle-exclamation me-2"></i>Lỗi kết nối máy chủ!</td></tr>');
        if (window.currentGsTopicKey) {
            $('#sysGroupStudyDetailBody').html('<tr><td colspan="7" class="text-danger py-4 text-center fw-bold"><i class="fa-solid fa-triangle-exclamation me-2"></i>Lỗi kết nối máy chủ!</td></tr>');
        }
    });
};

// =========================================================================
// 3. QUẢN LÝ THẺ TỪNG BUỔI HẸN TRONG FORM (CHUẨN GIỐNG THÊM LỊCH CÁ NHÂN)
// =========================================================================
function buildGsSlotWeekChipsHtml(slotId, selectedNH, selectedHK, defaultCheckedNormal = true) {
    let info = getGsSemesterWeeks(selectedNH, selectedHK);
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
            <input type="checkbox" class="gs-slot-week-cb ${w.isBreak ? 'is-break' : 'is-normal'}"
                   value="${w.mondayMs}"
                   ${checked ? 'checked' : ''}
                   onchange="onToggleGsSlotWeekChip(this, '${slotId}')">
            <span>${w.shortLabel}</span>
            <small>${w.dateRangeShort}</small>
        </label>`;
    }).join('');

    return { hasConfig: true, html: `<div class="utkb-week-grid">${html}</div>`, info };
}

window.pickGsSlotPresetColor = function(slotId, hexColor) {
    let card = $('#' + slotId);
    if (!card.length) return;
    card.find('.gs-slot-color').val(hexColor).attr('data-custom', '1');
    card.find('.gs-slot-color-btn').css('box-shadow', 'none');
    card.find(`.gs-slot-color-btn[data-color="${hexColor.toLowerCase()}"]`).css('box-shadow', '0 0 0 2px #0f4c81');
};

window.addGsSessionCard = function(data = null, isFromEdit = false) {
    let slotId = 'gs_slot_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    let thuVal = data && data.thu !== undefined ? data.thu : '';
    let tietVal = data && data.tietBd !== undefined ? data.tietBd : '';
    let soTietVal = data && data.soTiet !== undefined ? data.soTiet : 3;
    let gioVal = data && data.thoiGian !== undefined ? data.thoiGian : '';
    let htVal = data && data.hinhThuc !== undefined ? data.hinhThuc : '';
    let phongVal = data && data.phong !== undefined ? data.phong : '';
    let linkVal = data && data.link !== undefined ? data.link : '';
    let colorVal = (data && data.color ? data.color : '#fef9c3').toLowerCase();

    let selectedNH = $('#sysNamHocFilter').val() || $('#namHocSelect').val();
    let selectedHK = $('#sysHocKyFilter').val() || $('#hocKySelect').val();

    let chipRes = buildGsSlotWeekChipsHtml(slotId, selectedNH, selectedHK, !isFromEdit);
    let initialMode = chipRes.hasConfig ? 'week' : 'date';

    const presetColors = [
        { hex: '#e0f2fe', title: 'An Dương Vương (ADV)' },
        { hex: '#e6f9ef', title: 'Lê Văn Sỹ (LVS)' },
        { hex: '#fff3e0', title: 'Lạc Long Quân (LLQ)' },
        { hex: '#fff5fb', title: 'Phân hiệu Long An (PHLA)' },
        { hex: '#fef9c3', title: 'NTD Phú Thọ / CV Lê Thị Riêng / Lịch cá nhân' },
        { hex: '#f3e8ff', title: 'Học / Họp Online' }
    ];
    let presetBtnsHtml = presetColors.map(p => {
        let ring = colorVal === p.hex ? 'box-shadow: 0 0 0 2px #0f4c81;' : '';
        return `<button type="button" class="btn btn-sm p-0 border gs-slot-color-btn" data-color="${p.hex}" title="${p.title}" style="width: 20px; height: 20px; border-radius: 50%; background: ${p.hex}; ${ring}" onclick="pickGsSlotPresetColor('${slotId}', '${p.hex}')"></button>`;
    }).join('');

    let html = `
    <div class="utkb-session-card gs-session-card" id="${slotId}">
        <div class="utkb-session-header">
            <div class="utkb-session-title">
                <i class="fa-regular fa-calendar-check"></i>
                <span class="gs-session-index-label">Buổi #1</span>
                <span class="badge bg-white text-secondary border gs-slot-summary-badge" style="font-size: 11.5px; font-weight: 600;">Chưa chọn tuần</span>
            </div>
            <div class="d-flex flex-wrap align-items-center gap-1">
                <button type="button" class="btn-portal-pill" style="padding: 2px 10px; font-size: 12px;" onclick="duplicateGsSessionCard('${slotId}')" title="Nhân bản buổi hẹn này">
                    <i class="fa-regular fa-copy text-primary"></i> Nhân bản
                </button>
                <button type="button" class="btn-portal-pill btn-cancel" style="padding: 2px 10px; font-size: 12px;" onclick="removeGsSessionCard('${slotId}')" title="Xóa buổi hẹn này">
                    <i class="fa-solid fa-trash text-danger"></i> Xóa buổi
                </button>
            </div>
        </div>

        <div class="utkb-session-body">
            <!-- HÀNG 1: THỨ, TIẾT, GIỜ, CƠ SỞ, PHÒNG -->
            <div class="row g-2 align-items-end">
                <div class="col-6 col-md-2">
                    <label class="gs-portal-label">Thứ (2-8, 8=CN) <span class="text-danger">*</span></label>
                    <input type="text" class="form-control form-control-sm fw-bold gs-slot-thu" placeholder="VD: 2, 4" value="${thuVal}" oninput="updateGsSlotWeekSummary('${slotId}')">
                </div>
                <div class="col-6 col-md-1">
                    <label class="gs-portal-label">Tiết BĐ <span class="text-danger">*</span></label>
                    <input type="number" class="form-control form-control-sm fw-bold gs-slot-tiet" min="1" max="16" value="${tietVal}">
                </div>
                <div class="col-6 col-md-1">
                    <label class="gs-portal-label">Số tiết <span class="text-danger">*</span></label>
                    <input type="number" class="form-control form-control-sm fw-bold gs-slot-sotiet" min="1" max="6" value="${soTietVal}">
                </div>
                <div class="col-6 col-md-3">
                    <label class="gs-portal-label">Giờ học</label>
                    <div class="input-group input-group-sm">
                        <input type="text" class="form-control gs-slot-thoigian" placeholder="VD: 14:10-16:50" value="${escapeGsAttr(gioVal)}">
                        <button type="button" class="btn btn-outline-primary" onclick="autoFillGsSlotTime('${slotId}')" title="Tự điền giờ theo tiết">
                            <i class="fa-solid fa-wand-magic-sparkles"></i>
                        </button>
                    </div>
                </div>
                <div class="col-md-3">
                    <label class="gs-portal-label">Cơ sở / Hình thức</label>
                    <input type="text" class="form-control form-control-sm gs-slot-hinhthuc" placeholder="VD: ADV, LVS, Họp online..." value="${escapeGsAttr(htVal)}">
                </div>
                <div class="col-md-2">
                    <label class="gs-portal-label">Phòng / Nền tảng</label>
                    <input type="text" class="form-control form-control-sm gs-slot-phong" placeholder="VD: B.112 / MS TEAMS" value="${escapeGsAttr(phongVal)}">
                </div>
            </div>

            <!-- HÀNG 2: LINK RIÊNG CỦA BUỔI NÀY + MÀU NỀN RIÊNG -->
            <div class="row g-2 align-items-end mt-1">
                <div class="col-md-8">
                    <label class="gs-portal-label">Link buổi hẹn / Địa điểm (URL) <small class="fw-normal text-muted">(Ẩn khỏi bảng danh sách, chỉ hiện trên TKB sau khi ĐK)</small></label>
                    <input type="text" class="form-control form-control-sm gs-slot-link" placeholder="https://meet.google.com/... hoặc link MS Teams / Zoom riêng cho buổi này" value="${escapeGsAttr(linkVal)}">
                </div>
                <div class="col-md-4">
                    <label class="gs-portal-label">Màu nền TKB của buổi này</label>
                    <div class="d-flex align-items-center gap-2">
                        <input type="color" class="form-control form-control-color form-control-sm p-1 gs-slot-color" data-custom="${isFromEdit ? '1' : '0'}" style="width: 42px; height: 31px; flex-shrink: 0;" value="${colorVal}">
                        <div class="d-flex flex-wrap gap-1">${presetBtnsHtml}</div>
                    </div>
                </div>
            </div>

            <!-- HÀNG 3: PHẠM VI TUẦN / NGÀY RIÊNG CHO BUỔI NÀY -->
            <div class="utkb-slot-scope-box">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                    <div class="utkb-scope-pills">
                        <button type="button" class="utkb-scope-pill ${initialMode === 'week' ? 'active' : ''}" data-mode="week" onclick="setGsSlotTimeMode('${slotId}', 'week')">
                            <i class="fa-solid fa-calendar-week me-1"></i>Chọn theo Tuần
                        </button>
                        <button type="button" class="utkb-scope-pill ${initialMode === 'date' ? 'active' : ''}" data-mode="date" onclick="setGsSlotTimeMode('${slotId}', 'date')">
                            <i class="fa-regular fa-calendar-days me-1"></i>Theo Ngày BĐ / KT
                        </button>
                    </div>
                    <div class="d-flex flex-wrap gap-1 gs-slot-week-quick-btns ${initialMode === 'week' ? '' : 'd-none'}">
                        <button type="button" class="btn btn-sm btn-outline-primary py-0 px-2 fw-bold" style="font-size: 11.5px; border-radius: 50px;" onclick="selectGsSlotWeeksQuick('${slotId}', 'all')">Tất cả</button>
                        <button type="button" class="btn btn-sm btn-outline-success py-0 px-2 fw-bold" style="font-size: 11.5px; border-radius: 50px;" onclick="selectGsSlotWeeksQuick('${slotId}', 'current')">Tuần đang xem</button>
                        <button type="button" class="btn btn-sm btn-outline-secondary py-0 px-2 fw-bold" style="font-size: 11.5px; border-radius: 50px;" onclick="selectGsSlotWeeksQuick('${slotId}', 'none')">Bỏ chọn hết</button>
                    </div>
                </div>

                <!-- VÙNG CHỌN TUẦN CỦA RIÊNG BUỔI NÀY -->
                <div class="gs-slot-week-area ${initialMode === 'week' ? '' : 'd-none'}">
                    <div class="gs-slot-weeks-container">${chipRes.html}</div>
                </div>

                <!-- VÙNG NHẬP NGÀY CỦA RIÊNG BUỔI NÀY -->
                <div class="gs-slot-date-area row g-2 ${initialMode === 'date' ? '' : 'd-none'}">
                    <div class="col-md-4">
                        <label class="form-label small fw-bold mb-1 text-muted">Ngày bắt đầu (DD/MM/YYYY)</label>
                        <input type="text" class="form-control form-control-sm gs-slot-ngaybd" placeholder="VD: 07/09/2026" value="${escapeGsAttr(data ? data.ngayBatDau : '')}" oninput="updateGsSlotWeekSummary('${slotId}')">
                    </div>
                    <div class="col-md-4">
                        <label class="form-label small fw-bold mb-1 text-muted">Ngày kết thúc (DD/MM/YYYY)</label>
                        <input type="text" class="form-control form-control-sm gs-slot-ngaykt" placeholder="VD: 15/12/2026" value="${escapeGsAttr(data ? data.ngayKetThuc : '')}" oninput="updateGsSlotWeekSummary('${slotId}')">
                    </div>
                    <div class="col-md-4">
                        <label class="form-label small fw-bold mb-1 text-danger">Ngày ngoại lệ / Nghỉ</label>
                        <input type="text" class="form-control form-control-sm gs-slot-ngoaile" placeholder="VD: 15/10/2026" value="${escapeGsAttr(data ? data.ngayNgoaiLe : '')}" oninput="updateGsSlotWeekSummary('${slotId}')">
                    </div>
                </div>
            </div>
        </div>
    </div>`;

    $('#gsSessionsContainer').append(html);

    if (isFromEdit && data && (data.ngayBatDau || data.ngayKetThuc)) {
        syncGsWeekChipsFromDates(slotId, data.thu, data.ngayBatDau, data.ngayKetThuc, data.ngayNgoaiLe);
    }

    updateGsSlotWeekSummary(slotId);
    renumberGsSessionCards();
};

function syncGsWeekChipsFromDates(slotId, thuRaw, ngayBD, ngayKT, ngayNgoaiLe) {
    let card = $('#' + slotId);
    let sDate = parseDateString(ngayBD);
    let eDate = parseDateString(ngayKT) || sDate;
    let cbs = card.find('.gs-slot-week-cb');

    if (!sDate || !eDate || cbs.length === 0) {
        setGsSlotTimeMode(slotId, 'date', false);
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

    setGsSlotTimeMode(slotId, matchedCount > 0 ? 'week' : 'date', false);
}

function calcDatesFromGsSlotWeeks(card, thuList) {
    let checkedMs = [];
    card.find('.gs-slot-week-cb:checked').each(function() {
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

window.setGsSlotTimeMode = function(slotId, mode, syncValues = true) {
    let card = $('#' + slotId);
    if (!card.length) return;

    let currentMode = card.find('.utkb-scope-pill.active').attr('data-mode') || 'week';
    if (syncValues && mode === 'date' && currentMode === 'week') {
        let thuArr = String(card.find('.gs-slot-thu').val() || '').split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8);
        let calc = calcDatesFromGsSlotWeeks(card, thuArr);
        if (calc) {
            card.find('.gs-slot-ngaybd').val(calc.ngayBatDau);
            card.find('.gs-slot-ngaykt').val(calc.ngayKetThuc);
            card.find('.gs-slot-ngoaile').val(calc.ngayNgoaiLe);
        }
    } else if (syncValues && mode === 'week' && currentMode === 'date') {
        let bd = card.find('.gs-slot-ngaybd').val().trim();
        let kt = card.find('.gs-slot-ngaykt').val().trim();
        if (bd || kt) {
            syncGsWeekChipsFromDates(slotId, card.find('.gs-slot-thu').val(), bd, kt, card.find('.gs-slot-ngoaile').val());
            updateGsSlotWeekSummary(slotId);
            return;
        }
    }

    card.find('.utkb-scope-pill').removeClass('active');
    card.find(`.utkb-scope-pill[data-mode="${mode}"]`).addClass('active');

    if (mode === 'week') {
        card.find('.gs-slot-week-area, .gs-slot-week-quick-btns').removeClass('d-none');
        card.find('.gs-slot-date-area').addClass('d-none');
    } else {
        card.find('.gs-slot-week-area, .gs-slot-week-quick-btns').addClass('d-none');
        card.find('.gs-slot-date-area').removeClass('d-none');
    }
    updateGsSlotWeekSummary(slotId);
};

window.onToggleGsSlotWeekChip = function(cbEl, slotId) {
    $(cbEl).closest('.utkb-week-chip').toggleClass('is-checked', $(cbEl).is(':checked'));
    updateGsSlotWeekSummary(slotId);
};

window.selectGsSlotWeeksQuick = function(slotId, quickMode) {
    let card = $('#' + slotId);
    if (quickMode === 'all') {
        card.find('.gs-slot-week-cb.is-normal').prop('checked', true).closest('.utkb-week-chip').addClass('is-checked');
        card.find('.gs-slot-week-cb.is-break').prop('checked', false).closest('.utkb-week-chip').removeClass('is-checked');
    } else if (quickMode === 'none') {
        card.find('.gs-slot-week-cb').prop('checked', false).closest('.utkb-week-chip').removeClass('is-checked');
    } else if (quickMode === 'current') {
        let curWeekMs = $('#weekSelect').val() || (typeof currentSelectedMonday !== 'undefined' ? String(currentSelectedMonday.getTime()) : '');
        card.find('.gs-slot-week-cb').prop('checked', false).closest('.utkb-week-chip').removeClass('is-checked');
        if (curWeekMs) {
            card.find(`.gs-slot-week-cb[value="${curWeekMs}"]`).prop('checked', true).closest('.utkb-week-chip').addClass('is-checked');
        }
    }
    updateGsSlotWeekSummary(slotId);
};

window.updateGsSlotWeekSummary = function(slotId) {
    let card = $('#' + slotId);
    if (!card.length) return;
    let mode = card.find('.utkb-scope-pill.active').attr('data-mode') || 'week';
    let badge = card.find('.gs-slot-summary-badge');

    if (mode === 'week') {
        let thuArr = String(card.find('.gs-slot-thu').val() || '').split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8);
        let calc = calcDatesFromGsSlotWeeks(card, thuArr);
        if (!calc) {
            badge.text('Chưa chọn tuần').removeClass('text-primary').addClass('text-danger');
        } else {
            let txt = calc.ngayBatDau === calc.ngayKetThuc
                ? `${calc.weekCount} tuần (${calc.ngayBatDau})`
                : `${calc.weekCount} tuần (${calc.ngayBatDau} → ${calc.ngayKetThuc})`;
            badge.text(txt).removeClass('text-danger').addClass('text-primary');
        }
    } else {
        let bd = card.find('.gs-slot-ngaybd').val().trim();
        let kt = card.find('.gs-slot-ngaykt').val().trim();
        if (!bd && !kt) {
            badge.text('Chưa nhập ngày').removeClass('text-primary').addClass('text-danger');
        } else {
            let txt = (bd && kt && bd !== kt) ? `${bd} → ${kt}` : (bd || kt);
            badge.text(`Theo ngày: ${txt}`).removeClass('text-danger').addClass('text-primary');
        }
    }
};

function refreshAllGsSessionWeekGrids() {
    let selectedNH = $('#sysNamHocFilter').val();
    let selectedHK = $('#sysHocKyFilter').val();
    let isEdit = ($('#gsId').val() || '').trim() !== '';

    $('#gsSessionsContainer .gs-session-card').each(function() {
        let card = $(this);
        let slotId = card.attr('id');
        let mode = card.find('.utkb-scope-pill.active').attr('data-mode') || 'week';

        let savedBD = card.find('.gs-slot-ngaybd').val().trim();
        let savedKT = card.find('.gs-slot-ngaykt').val().trim();
        let savedNL = card.find('.gs-slot-ngoaile').val().trim();
        if (mode === 'week') {
            let thuArr = String(card.find('.gs-slot-thu').val() || '').split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8);
            let calc = calcDatesFromGsSlotWeeks(card, thuArr);
            if (calc) {
                savedBD = calc.ngayBatDau;
                savedKT = calc.ngayKetThuc;
                savedNL = calc.ngayNgoaiLe;
            }
        }

        let chipRes = buildGsSlotWeekChipsHtml(slotId, selectedNH, selectedHK, !isEdit && !savedBD);
        card.find('.gs-slot-weeks-container').html(chipRes.html);

        if (savedBD || savedKT) {
            syncGsWeekChipsFromDates(slotId, card.find('.gs-slot-thu').val(), savedBD, savedKT, savedNL);
        } else {
            setGsSlotTimeMode(slotId, chipRes.hasConfig ? 'week' : 'date', false);
        }
        updateGsSlotWeekSummary(slotId);
    });
}

window.duplicateGsSessionCard = function(slotId) {
    let card = $('#' + slotId);
    if (!card.length) return;
    let mode = card.find('.utkb-scope-pill.active').attr('data-mode') || 'week';
    let thuRaw = card.find('.gs-slot-thu').val().trim();
    let thuArr = thuRaw.split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8);

    let bd = card.find('.gs-slot-ngaybd').val().trim();
    let kt = card.find('.gs-slot-ngaykt').val().trim();
    let nl = card.find('.gs-slot-ngoaile').val().trim();
    if (mode === 'week') {
        let calc = calcDatesFromGsSlotWeeks(card, thuArr);
        if (calc) { bd = calc.ngayBatDau; kt = calc.ngayKetThuc; nl = calc.ngayNgoaiLe; }
    }

    addGsSessionCard({
        thu: thuRaw,
        tietBd: card.find('.gs-slot-tiet').val(),
        soTiet: card.find('.gs-slot-sotiet').val(),
        thoiGian: card.find('.gs-slot-thoigian').val().trim(),
        hinhThuc: card.find('.gs-slot-hinhthuc').val().trim(),
        phong: card.find('.gs-slot-phong').val().trim(),
        link: card.find('.gs-slot-link').val().trim(),
        color: card.find('.gs-slot-color').val(),
        ngayBatDau: bd,
        ngayKetThuc: kt,
        ngayNgoaiLe: nl
    }, true);
};

window.removeGsSessionCard = function(slotId) {
    let cards = $('#gsSessionsContainer .gs-session-card');
    if (cards.length <= 1) {
        alert("Lịch hẹn cần có ít nhất 1 buổi hẹn!");
        return;
    }
    $('#' + slotId).remove();
    renumberGsSessionCards();
};

function renumberGsSessionCards() {
    let cards = $('#gsSessionsContainer .gs-session-card');
    cards.each(function(idx) {
        $(this).find('.gs-session-index-label').text(`Buổi #${idx + 1}`);
    });
    $('#gsSessionCountText').text(`Tổng: ${cards.length} buổi hẹn`);
}

window.autoFillGsSlotTime = function(slotId) {
    let card = $('#' + slotId);
    let tietBd = parseInt(card.find('.gs-slot-tiet').val(), 10);
    let soTiet = parseInt(card.find('.gs-slot-sotiet').val(), 10);
    if (!isNaN(tietBd) && !isNaN(soTiet) && tietBd >= 1 && soTiet >= 1) {
        let tietKt = tietBd + soTiet - 1;
        if (GS_TIME_MAP[tietBd] && GS_TIME_MAP[tietKt]) {
            card.find('.gs-slot-thoigian').val(`${GS_TIME_MAP[tietBd].start}-${GS_TIME_MAP[tietKt].end}`);
            return true;
        }
    }
    alert("Vui lòng nhập 'Tiết BĐ' và 'Số tiết' hợp lệ trước khi tự điền giờ!");
    return false;
};

window.autoFillGsThoiGian = function() {
    let filledCount = 0;
    $('#gsSessionsContainer .gs-session-card').each(function() {
        let tietBd = parseInt($(this).find('.gs-slot-tiet').val(), 10);
        let soTiet = parseInt($(this).find('.gs-slot-sotiet').val(), 10);
        if (!isNaN(tietBd) && !isNaN(soTiet) && tietBd >= 1 && soTiet >= 1) {
            let tietKt = tietBd + soTiet - 1;
            if (GS_TIME_MAP[tietBd] && GS_TIME_MAP[tietKt]) {
                $(this).find('.gs-slot-thoigian').val(`${GS_TIME_MAP[tietBd].start}-${GS_TIME_MAP[tietKt].end}`);
                filledCount++;
            }
        }
    });
    if (filledCount > 0) alert(`Đã tự động điền giờ cho ${filledCount} buổi hẹn!`);
    else alert("Vui lòng nhập 'Tiết BĐ' và 'Số tiết' trước khi tự điền giờ!");
};

// =========================================================================
// 4. RENDER MÀN HÌNH 1 (GOM CHỦ ĐỀ) & MÀN HÌNH 2 (CHI TIẾT TỪNG BUỔI)
// =========================================================================
function renderGroupStudyTable() {
    let tbody = $('#sysGroupStudyListBody');
    if (window.isLoadingGroupStudy) {
        tbody.html(`
            <tr>
                <td colspan="4" class="text-center py-5 text-muted">
                    <i class="fa-solid fa-spinner fa-spin fs-2 mb-2" style="color: #0f4c81;"></i><br>
                    <span class="fw-bold" style="color: #0f4c81;">Đang tải danh sách lịch hẹn...</span>
                </td>
            </tr>
        `);
        return;
    }

    let filteredData = getFilteredGroupStudyList();

    window.groupedGsTopics = {};
    filteredData.forEach(item => {
        let key = normalizeGsTopicKey(item.mon);
        if (!window.groupedGsTopics[key]) {
            window.groupedGsTopics[key] = {
                key: key,
                displayName: String(item.mon || "").trim() || "Lịch hẹn khác",
                items: []
            };
        }
        window.groupedGsTopics[key].items.push(item);
    });

    let topicKeys = Object.keys(window.groupedGsTopics);
    $('#badgeCountDLH').text(topicKeys.length);

    if (topicKeys.length === 0) {
        let isFormOpen = !$('#gsInlineFormCard').hasClass('d-none');
        if (window.currentGsTopicKey) {
            window.currentGsTopicKey = "";
            window.currentGsTopicDisplayName = "";
            $('#gsScreen2Wrap').addClass('d-none');
            if (!isFormOpen) {
                $('#gsScreen1Wrap, #gsTopToolbar').removeClass('d-none');
            }
            $('#sysRegSectionTitle').text('Đặt lịch hẹn / Học nhóm');
        }
        tbody.html(`
            <tr>
                <td colspan="4" class="text-muted py-5 text-center">
                    <i class="fa-regular fa-calendar-xmark me-2 fs-3 mb-2 d-block text-secondary"></i>
                    Không có lịch hẹn nào trong học kỳ này. Hãy bấm <b>"+ Thêm lịch hẹn mới"</b> để tạo nhé!
                </td>
            </tr>
        `);
        return;
    }

    let html = '';
    topicKeys.forEach((key, idx) => {
        let group = window.groupedGsTopics[key];
        let totalSessions = group.items.length;
        let joinedCount = 0;

        group.items.forEach(item => {
            let regList = item.registered ? item.registered.split(',').filter(Boolean) : [];
            if (currentUser && regList.some(r => r.split(':::')[0] === currentUser.mssv)) {
                joinedCount++;
            }
        });

        let safeKey = escapeGsAttr(key);
        let joinedTagHtml = joinedCount > 0
            ? `<span class="badge bg-success-subtle text-success border border-success-subtle ms-2" style="font-size: 12px;">Đã tham gia ${joinedCount}/${totalSessions}</span>`
            : '';

        let btnHtml = joinedCount > 0
            ? `<button type="button" class="btn-portal-green is-registered" onclick="openGsTopicDetail('${safeKey}')"><i class="fa-solid fa-check"></i> Đã ĐK</button>`
            : `<button type="button" class="btn-portal-green" onclick="openGsTopicDetail('${safeKey}')"><i class="fa-solid fa-pen"></i> Đăng ký</button>`;

        html += `
        <tr>
            <td class="text-center">${idx + 1}</td>
            <td class="text-start fw-semibold">
                <span>${group.displayName}</span>${joinedTagHtml}
            </td>
            <td class="text-center fw-bold">${totalSessions}</td>
            <td class="text-center">${btnHtml}</td>
        </tr>`;
    });

    tbody.html(html);

    if (window.currentGsTopicKey) {
        if (window.groupedGsTopics[window.currentGsTopicKey]) {
            renderGsTopicDetailRows(window.currentGsTopicKey);
        } else {
            backToGsScreen1();
        }
    }
}

window.openGsTopicDetail = function(topicKey) {
    let group = window.groupedGsTopics[topicKey];
    if (!group) return;

    window.currentGsTopicKey = topicKey;
    window.currentGsTopicDisplayName = group.displayName;
    closeGroupStudyForm();

    $('#sysRegSectionTitle').text(`Đặt lịch hẹn: ${group.displayName}`);
    $('#gsDetailTopicHeader').html(`<i class="fa-solid fa-calendar-check me-2"></i><span>${group.displayName} (${group.items.length} lịch hẹn)</span>`);

    $('#gsScreen1Wrap, #gsTopToolbar').addClass('d-none');
    $('#gsScreen2Wrap').removeClass('d-none');

    renderGsTopicDetailRows(topicKey);
    $('#systemTkbModal .modal-body').animate({ scrollTop: 0 }, 180);
};

function renderGsTopicDetailRows(topicKey) {
    let group = window.groupedGsTopics[topicKey];
    if (!group) return;

    $('#gsDetailTopicHeader').html(`<i class="fa-solid fa-calendar-check me-2"></i><span>${group.displayName} (${group.items.length} lịch hẹn)</span>`);

    let tbody = $('#sysGroupStudyDetailBody');
    let selectedNH = $('#sysNamHocFilter').val() || "";
    let selectedHK = $('#sysHocKyFilter').val() || "";

    const thuNameMap = {
        2: "Thứ Hai", 3: "Thứ Ba", 4: "Thứ Tư",
        5: "Thứ Năm", 6: "Thứ Sáu", 7: "Thứ Bảy", 8: "Chủ Nhật"
    };
    const stripUrl = (str) => String(str || '').replace(/https?:\/\/[^\s]+/gi, '').trim();

    let sortedItems = [...group.items].sort((a, b) => {
        let bA = getGsOverallDateBounds(a);
        let bB = getGsOverallDateBounds(b);
        return (bB.minD ? bB.minD.getTime() : 0) - (bA.minD ? bA.minD.getTime() : 0);
    });

    let html = '';
    sortedItems.forEach((item, idx) => {
        let registeredList = item.registered ? item.registered.split(',').filter(x => x) : [];
        let currentCount = registeredList.length;
        let isFull = currentCount >= parseInt(item.maxSlot, 10);
        let isRegistered = currentUser && registeredList.some(r => r.split(':::')[0] === currentUser.mssv);
        let isCreator = currentUser && (item.creatorMssv === currentUser.mssv || isAdmin);
        let slotBadge = isFull ? 'bg-danger' : 'bg-success';

        let actionBtn = '';
        if (isRegistered) {
            actionBtn = `<button type="button" class="btn-portal-pill btn-cancel" onclick="toggleGroupStudyReg('${item.id}', 'cancel', this)"><i class="fa-solid fa-xmark text-danger"></i> Hủy ĐK</button>`;
        } else if (isFull) {
            actionBtn = `<button type="button" class="btn btn-sm btn-secondary rounded-pill fw-bold px-3" disabled>Đã đầy</button>`;
        } else {
            actionBtn = `<button type="button" class="btn-portal-green" onclick="toggleGroupStudyReg('${item.id}', 'register', this)"><i class="fa-solid fa-pen"></i> Đăng ký</button>`;
        }

        let ownerBtns = '';
        if (isCreator) {
            ownerBtns = `
                <div class="d-flex justify-content-center gap-1 mt-2">
                    <button type="button" class="btn btn-sm btn-warning fw-bold py-1 px-2" onclick="editGroupStudy('${item.id}')" title="Chỉnh sửa lịch hẹn"><i class="fa-solid fa-pen"></i></button>
                    <button type="button" class="btn btn-sm btn-danger fw-bold py-1 px-2" onclick="deleteGroupStudy('${item.id}')" title="Xóa lịch hẹn"><i class="fa-solid fa-trash"></i></button>
                </div>`;
        }

        // Hiển thị từng buổi với địa điểm (ẩn URL), tuần & ngày nghỉ riêng của chính buổi đó
        let slots = parseGroupStudySlots(item);
        let slotsHtml = slots.map(s => {
            let thuStr = thuNameMap[s.thu] || ("Thứ " + s.thu);
            let tietStr = `Tiết ${s.tietBd}-${s.tietBd + s.soTiet - 1}`;
            let gioStr = s.thoiGian ? ` (${s.thoiGian})` : '';

            let rawLocStr = [s.phong, s.hinhThuc, s.link].join(' ');
            let isOnline = rawLocStr.toLowerCase().match(/online|meet|zoom|teams/);
            let locParts = [stripUrl(s.phong), stripUrl(s.hinhThuc)].filter(Boolean).join(' - ');

            let weekBadge = getGsSlotWeekBadge(s, selectedNH, selectedHK);
            let dateRangeTxt = (s.ngayBatDau && s.ngayKetThuc && s.ngayBatDau !== s.ngayKetThuc)
                ? `${s.ngayBatDau} → ${s.ngayKetThuc}`
                : (s.ngayBatDau || s.ngayKetThuc || '');
            let badgeDisplay = weekBadge
                ? `${weekBadge}${dateRangeTxt ? ' (' + dateRangeTxt + ')' : ''}`
                : dateRangeTxt;

            let excHtml = (s.ngayNgoaiLe && s.ngayNgoaiLe.trim() !== '')
                ? `<div class="w-100 text-danger fw-semibold" style="font-size: 12px;"><i class="fa-regular fa-calendar-xmark me-1"></i>Nghỉ: ${s.ngayNgoaiLe}</div>`
                : '';

            return `
                <div class="portal-sched-item ${isOnline ? 'is-online' : ''}">
                    <div class="portal-sched-main">
                        <span class="portal-sched-time">
                            <i class="fa-solid ${isOnline ? 'fa-video' : 'fa-clock'} me-1"></i>${thuStr}, ${tietStr}${gioStr}
                        </span>
                        ${locParts ? `<span class="portal-sched-loc">| ${locParts}</span>` : ''}
                    </div>
                    ${badgeDisplay ? `<span class="portal-sched-date"><i class="fa-regular fa-calendar"></i>${badgeDisplay}</span>` : ''}
                    ${excHtml}
                </div>`;
        }).join('');

        let gvClean = stripUrl(item.gv);
        let extraLocHtml = gvClean
            ? `<div class="mt-1 small text-muted"><i class="fa-solid fa-chalkboard-user me-1"></i>GV/HD: <b>${gvClean}</b></div>`
            : '';

        // Cột Thời gian tổng quan (Từ ngày sớm nhất → Muộn nhất)
        let overall = getGsOverallDateBounds(item);
        let overallDateHtml = '<div class="small text-muted">-</div>';
        if (overall.minStr && overall.maxStr) {
            overallDateHtml = overall.minStr === overall.maxStr
                ? `<div class="small fw-semibold text-dark">${overall.minStr}</div>`
                : `<div class="small fw-semibold text-dark">${overall.minStr}<br><small class="text-muted">đến</small><br>${overall.maxStr}</div>`;
        }
        let slotCountBadge = slots.length > 1
            ? `<div class="mb-1"><span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size: 11px;">${slots.length} buổi hẹn</span></div>`
            : '';

        let shortCreatorName = getNaturalShortName(item.creatorName);
        let displayNote = item.note && item.note !== 'undefined' && item.note.trim() !== ''
            ? `<div class="text-dark small mb-1">${item.note}</div>`
            : '';
        let regBadgeHtml = isRegistered
            ? `<div class="mb-1"><span class="badge bg-success" style="font-size: 11px;">Đã đăng ký</span></div>`
            : '';

        let registeredHtml = '';
        if (isCreator && registeredList.length > 0) {
            let regDetails = registeredList.map(itemStr => {
                let parts = itemStr.split(':::');
                let mssv = parts[0];
                let note = parts[1] || '';
                let user = (window.allUsersDataForSearch || []).find(u => String(u.mssv).trim() === String(mssv).trim());
                let masked = mssv.length > 6 ? mssv.substring(0, 2) + '***' + mssv.substring(mssv.length - 3) : mssv;
                let displayMssv = isAdmin ? mssv : masked;
                let displayName = user ? getNaturalShortName(user.name) : "Sinh viên";
                let noteHtml = note ? `<br><small class="text-muted fst-italic"><i class="fa-solid fa-comment-dots"></i> Ghi chú: ${note}</small>` : '';
                return `<li class="list-group-item px-2 py-1"><div class="d-flex align-items-start gap-2"><i class="fa-solid fa-user-check text-success mt-1"></i> <div><b>${displayName}</b> (${displayMssv}) ${noteHtml}</div></div></li>`;
            }).join('');

            registeredHtml = `
            <div class="mt-1 text-start">
                <button class="btn btn-sm btn-outline-primary fw-bold py-0 px-2" style="font-size: 12.5px;" type="button" data-bs-toggle="collapse" data-bs-target="#collapseReg_${item.id}" aria-expanded="false">
                    <i class="fa-solid fa-list-ul me-1"></i>Danh sách ĐK (${currentCount})
                </button>
                <div class="collapse mt-2" id="collapseReg_${item.id}">
                    <ul class="list-group" style="font-size: 13px; max-height: 150px; overflow-y: auto;">
                        ${regDetails}
                    </ul>
                </div>
            </div>`;
        }

        let noteColHtml = (regBadgeHtml + displayNote + registeredHtml) || '<span class="text-muted small">-</span>';
        let rowStyle = isRegistered ? 'background-color: #f0fdf4;' : '';

        html += `
        <tr style="${rowStyle}">
            <td class="text-center fw-bold">${idx + 1}</td>
            <td class="portal-schedule-cell">
                <div class="portal-sched-list">${slotsHtml || '-'}</div>
                ${extraLocHtml}
            </td>
            <td class="text-center">
                ${slotCountBadge}
                ${overallDateHtml}
            </td>
            <td class="text-start">${noteColHtml}</td>
            <td class="text-center"><span class="badge bg-light text-dark border">${shortCreatorName}</span></td>
            <td class="text-center"><span class="badge ${slotBadge} fs-6 shadow-sm">${currentCount} / ${item.maxSlot}</span></td>
            <td class="text-center">
                ${actionBtn}
                ${ownerBtns}
            </td>
        </tr>`;
    });

    tbody.html(html);
}

// =========================================================================
// 5. MỞ FORM THÊM / SỬA & LƯU LỊCH HẸN NHIỀU BUỔI
// =========================================================================
window.openCreateGroupStudyModal = function(presetTopicName = "") {
    if (!$('#gsInlineFormCard').hasClass('d-none') && $('#gsId').val().trim() === '' && !presetTopicName) {
        closeGroupStudyForm();
        return;
    }

    $('#gsId').val('');
    $('#gsMon, #gsGV, #gsNote').val('');
    if (presetTopicName) {
        $('#gsMon').val(presetTopicName);
    }
    $('#gsSlot').val(5);

    $('#gsFormTitle').text(presetTopicName ? `Thêm lịch hẹn mới cho: ${presetTopicName}` : 'Thêm lịch hẹn mới');
    $('#gsInlineFormCard').removeClass('is-editing');
    setGsFormVisibility(true);
    $('#btnSaveGroupStudy').removeClass('is-edit').html('<i class="fa-solid fa-floppy-disk"></i> Lưu lịch hẹn');

    $('#gsSessionsContainer').empty();
    addGsSessionCard({ color: '#fef9c3' }, false);

    $('#systemTkbModal .modal-body').animate({ scrollTop: 80 }, 200);
    if (!presetTopicName) $('#gsMon').focus();
};

window.editGroupStudy = function(id) {
    let item = window.groupStudyCache.find(x => x.id === id);
    if (!item) return;

    $('#gsId').val(item.id);
    $('#gsMon').val(item.mon || '');
    $('#gsSlot').val(item.maxSlot || 5);
    $('#gsGV').val(item.gv || '');
    $('#gsNote').val(item.note || '');

   $('#gsFormTitle').text('Chỉnh sửa lịch hẹn');
    $('#gsInlineFormCard').addClass('is-editing');
    setGsFormVisibility(true);
    $('#btnSaveGroupStudy').addClass('is-edit').html('<i class="fa-solid fa-floppy-disk"></i> Lưu thay đổi');

    $('#gsSessionsContainer').empty();
    let slots = parseGroupStudySlots(item);
    if (slots.length > 0) {
        slots.forEach(s => addGsSessionCard(s, true));
    } else {
        addGsSessionCard({ color: '#fef9c3' }, false);
    }

    $('#systemTkbModal .modal-body').animate({ scrollTop: 80 }, 220);
};

window.saveGroupStudy = function() {
    let id = $('#gsId').val().trim();
    let mon = $('#gsMon').val().trim();
    let slot = $('#gsSlot').val();

    if (!mon || !slot) {
        alert("Vui lòng nhập đầy đủ Chủ đề môn học và Giới hạn số người!");
        return;
    }

    let cards = $('#gsSessionsContainer .gs-session-card');
    if (cards.length === 0) {
        alert("Vui lòng thêm ít nhất 1 buổi hẹn!");
        return;
    }

    let collectedSlots = [];
    let isValid = true;

    cards.each(function(idx) {
        let card = $(this);
        let thuRaw = String(card.find('.gs-slot-thu').val() || '').trim();
        let thuArr = thuRaw.split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8);

        if (thuArr.length === 0) {
            alert(`Buổi #${idx + 1}: Thứ học không hợp lệ (Phải nhập từ 2 đến 8, 8 là Chủ nhật)!`);
            isValid = false;
            return false;
        }

        let tietBd = parseInt(card.find('.gs-slot-tiet').val(), 10);
        let soTiet = parseInt(card.find('.gs-slot-sotiet').val(), 10);
        if (isNaN(tietBd) || isNaN(soTiet) || tietBd < 1 || soTiet < 1) {
            alert(`Buổi #${idx + 1}: Vui lòng nhập đầy đủ Tiết bắt đầu và Số tiết!`);
            isValid = false;
            return false;
        }

        let thoiGian = sanitizeGsPipe(card.find('.gs-slot-thoigian').val());
        let hinhThuc = sanitizeGsPipe(card.find('.gs-slot-hinhthuc').val());
        let phong = sanitizeGsPipe(card.find('.gs-slot-phong').val());
        let link = sanitizeGsPipe(card.find('.gs-slot-link').val(), true);
        let color = card.find('.gs-slot-color').val() || '#fef9c3';
        let mode = card.find('.utkb-scope-pill.active').attr('data-mode') || 'week';

        thuArr.forEach(thuVal => {
            let ngayBD = '', ngayKT = '', ngayNgoaiLe = '';
            if (mode === 'week') {
                let calc = calcDatesFromGsSlotWeeks(card, [thuVal]);
                if (!calc) {
                    alert(`Buổi #${idx + 1}: Vui lòng tick chọn ít nhất 1 tuần (hoặc chuyển sang nhập Theo Ngày)!`);
                    isValid = false;
                    return false;
                }
                ngayBD = calc.ngayBatDau;
                ngayKT = calc.ngayKetThuc;
                ngayNgoaiLe = calc.ngayNgoaiLe;
            } else {
                ngayBD = sanitizeGsPipe(card.find('.gs-slot-ngaybd').val());
                ngayKT = sanitizeGsPipe(card.find('.gs-slot-ngaykt').val());
                ngayNgoaiLe = sanitizeGsPipe(card.find('.gs-slot-ngoaile').val());
                if (!ngayBD && !ngayKT) {
                    alert(`Buổi #${idx + 1}: Vui lòng nhập Ngày bắt đầu / Ngày kết thúc!`);
                    isValid = false;
                    return false;
                }
                if (ngayBD && !ngayKT) ngayKT = ngayBD;
                if (!ngayBD && ngayKT) ngayBD = ngayKT;
            }

            collectedSlots.push({
                thu: thuVal,
                tietBd: tietBd,
                soTiet: soTiet,
                thoiGian: thoiGian,
                hinhThuc: hinhThuc,
                phong: phong,
                link: link,
                color: color,
                ngayBatDau: ngayBD,
                ngayKetThuc: ngayKT,
                ngayNgoaiLe: ngayNgoaiLe
            });
        });

        if (!isValid) return false;
    });

    if (!isValid) return;
    if (collectedSlots.length === 0) {
        alert("Vui lòng khai báo ít nhất 1 buổi hẹn hợp lệ!");
        return;
    }

    let actionType = id ? "editGroupStudy" : "addGroupStudy";
    let payload = {
        action: actionType,
        id: id,
        mssv: currentUser.mssv,
        name: currentUser.name,
        mon: mon,
        thu: collectedSlots.map(s => s.thu).join('|'),
        tietBd: collectedSlots.map(s => s.tietBd).join('|'),
        soTiet: collectedSlots.map(s => s.soTiet).join('|'),
        thoiGian: collectedSlots.map(s => s.thoiGian).join('|'),
        hinhThuc: collectedSlots.map(s => s.hinhThuc).join('|'),
        phong: collectedSlots.map(s => s.phong).join('|'),
        color: collectedSlots.map(s => s.color).join('|'),
        ngayBatDau: collectedSlots.map(s => s.ngayBatDau).join('|'),
        ngayKetThuc: collectedSlots.map(s => s.ngayKetThuc).join('|'),
        ngayNgoaiLe: collectedSlots.map(s => s.ngayNgoaiLe).join('|'),
        link: collectedSlots.map(s => s.link).join('|'),
        slot: slot,
        note: $('#gsNote').val().trim(),
        gv: $('#gsGV').val().trim()
    };

    let btn = $('#btnSaveGroupStudy');
    let originText = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...').prop('disabled', true);

    postToGAS(payload, function(res) {
        alert(res);
        btn.html(originText).prop('disabled', false);
        if (window.currentGsTopicKey) {
            window.currentGsTopicKey = normalizeGsTopicKey(mon);
            window.currentGsTopicDisplayName = mon;
            $('#sysRegSectionTitle').text(`Đặt lịch hẹn: ${mon}`);
        }
        closeGroupStudyForm();
        loadGroupStudyList(false);
        loadThoiGianBieu();
    }, function() {
        alert("Lỗi máy chủ!");
        btn.html(originText).prop('disabled', false);
    });
};

// =========================================================================
// 6. ĐĂNG KÝ / HỦY ĐĂNG KÝ & XÓA LỊCH HẸN
// =========================================================================
window.toggleGroupStudyReg = function(id, actionType, btnElement) {
    window.currentRegBtnElement = btnElement;

    if (actionType === 'register') {
        let item = (window.groupStudyCache || []).find(x => String(x.id) === String(id));
        if (item) {
            let slots = parseGroupStudySlots(item);
            let allOverlaps = [];
            slots.forEach(s => {
                // Kiểm tra trùng lịch có trừ ngày ngoại lệ nếu có hàm chuẩn
                let newEndTiet = parseInt(s.tietBd, 10) + parseInt(s.soTiet || 1, 10) - 1;
                (globalTkbData || []).forEach(ex => {
                    if ((ex.hinhThuc || '').toUpperCase().includes('VLE') || parseInt(ex.thu, 10) === 99) return;
                    if (parseInt(ex.thu, 10) !== parseInt(s.thu, 10)) return;

                    let exEndTiet = parseInt(ex.tietBd, 10) + parseInt(ex.soTiet || 1, 10) - 1;
                    if (Math.max(parseInt(s.tietBd, 10), parseInt(ex.tietBd, 10)) > Math.min(newEndTiet, exEndTiet)) return;

                    let overlapDates = typeof hasActualScheduleDateOverlap === 'function'
                        ? hasActualScheduleDateOverlap(s, ex)
                        : true;
                    if (!overlapDates) return;

                    let thuText = s.thu === 8 ? "Chủ nhật" : "Thứ " + s.thu;
                    let label = `<strong>${ex.mon}</strong> (${thuText}, Tiết ${ex.tietBd}-${exEndTiet})`;
                    if (!allOverlaps.includes(label)) allOverlaps.push(label);
                });
            });

            if (allOverlaps.length > 0) {
                let listHtml = `<ul class="text-start text-danger mt-2 mb-0 ps-3">${allOverlaps.map(x => `<li>${x}</li>`).join('')}</ul>`;
                $('#overlapWarningMessage').html(`Lịch hẹn <strong>"${item.mon}"</strong> bị trùng lịch với:${listHtml}`);

                $('#btnCancelOverlapAction').off('click');
                $('#btnForceRegisterAction').off('click').on('click', function() {
                    $('#overlapWarningModal').modal('hide');
                    $('#gsRegTargetId').val(id);
                    $('#gsRegNoteInput').val('');
                    $('#groupStudyNoteModal').modal('show');
                });

                $('#overlapWarningModal').modal('show');
                return;
            }
        }

        $('#gsRegTargetId').val(id);
        $('#gsRegNoteInput').val('');
        $('#groupStudyNoteModal').modal('show');
    } else {
        executeGroupStudyAction(id, actionType, "");
    }
};

window.confirmGroupStudyReg = function() {
    let id = $('#gsRegTargetId').val();
    let note = $('#gsRegNoteInput').val().trim();
    $('#groupStudyNoteModal').modal('hide');
    executeGroupStudyAction(id, 'register', note);
};

function executeGroupStudyAction(id, actionType, note) {
    let btn = $(window.currentRegBtnElement);
    let originText = btn.html();

    btn.closest('tr').find('button').prop('disabled', true);
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý...');

    postToGAS({
        action: "toggleGroupStudyReg",
        id: id,
        mssv: currentUser.mssv,
        type: actionType,
        note: note
    }, function(res) {
        alert(res);
        loadGroupStudyList(false);
        loadThoiGianBieu();
    }, function() {
        alert("Lỗi máy chủ! Vui lòng thử lại.");
        btn.html(originText);
        btn.closest('tr').find('button').prop('disabled', false);
    });
}

window.deleteGroupStudy = function(id) {
    if (!confirm("Bạn có chắc chắn muốn xóa lịch hẹn này?")) return;
    postToGAS({ action: "deleteGroupStudy", id: id, mssv: currentUser.mssv }, function(res) {
        alert(res);
        if ($('#gsId').val().trim() === String(id)) closeGroupStudyForm();
        loadGroupStudyList(false);
        loadThoiGianBieu();
    });
};

// =========================================================================
// 7. TỰ ĐỔI MÀU THÔNG MINH THEO TỪNG BUỔI & CẬP NHẬT LƯỚI TUẦN KHI ĐỔI HỌC KỲ
// =========================================================================
$(document).on('input', '#gsSessionsContainer .gs-slot-hinhthuc, #gsSessionsContainer .gs-slot-phong, #gsSessionsContainer .gs-slot-link', function() {
    let card = $(this).closest('.gs-session-card');
    let text = (card.find('.gs-slot-hinhthuc').val() || '') + ' ' +
               (card.find('.gs-slot-phong').val() || '') + ' ' +
               (card.find('.gs-slot-link').val() || '');
    let matched = detectSmartTkbColor(text);
    if (matched) {
        let hex = matched.toLowerCase();
        card.find('.gs-slot-color').val(hex).attr('data-custom', '1');
        card.find('.gs-slot-color-btn').css('box-shadow', 'none');
        card.find(`.gs-slot-color-btn[data-color="${hex}"]`).css('box-shadow', '0 0 0 2px #0f4c81');
    }
});

$(document).on('input change', '#gsSessionsContainer .gs-slot-color', function() {
    let val = ($(this).val() || '').toLowerCase();
    $(this).attr('data-custom', '1');
    let card = $(this).closest('.gs-session-card');
    card.find('.gs-slot-color-btn').css('box-shadow', 'none');
    card.find(`.gs-slot-color-btn[data-color="${val}"]`).css('box-shadow', '0 0 0 2px #0f4c81');
});

$(document).on('change', '#sysNamHocFilter, #sysHocKyFilter', function() {
    if (!$('#gsInlineFormCard').hasClass('d-none')) {
        refreshAllGsSessionWeekGrids();
    }
});

$(document).ready(function() {
    $('#systemTkbModal').on('hidden.bs.modal', function() {
        resetGsScreenState();
    });

    setTimeout(function() {
        postToGAS({ action: "getGroupStudy" }, function(res) {
            let data = typeof res === 'string' ? JSON.parse(res) : res;
            window.groupStudyCache = data || [];
        }, function() {});
    }, 4000);
});