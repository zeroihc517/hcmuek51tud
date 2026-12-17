// =========================================================================
// TRANGWEB/modules/tkb_datlich.js — ĐẶT LỊCH HẸN & LỊCH HỌC NHÓM
// (GIAO DIỆN 2 MÀN HÌNH GOM NHÓM CHỦ ĐỀ GIỐNG ĐỒNG BỘ HỌC PHẦN)
// =========================================================================

window.groupStudyCache = [];
window.isLoadingGroupStudy = false;
window.groupedGsTopics = {};
window.currentGsTopicKey = "";
window.currentGsTopicDisplayName = "";

function normalizeGsTopicKey(mon) {
    return String(mon || "").trim().replace(/\s+/g, " ").toLowerCase() || "khac";
}

function escapeGsAttr(str) {
    return String(str || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, "&quot;");
}

// Giữ alias phòng trường hợp chỗ khác gọi -> mở thẳng tab Đặt lịch hẹn
window.openGroupStudyListModal = function() {
    if (!currentUser) { alert("Vui lòng đăng nhập để xem lịch hẹn!"); return; }
    if (typeof openSystemTkbModal === 'function') {
        openSystemTkbModal('dat_lich_hen');
    }
};

// Đóng khung form Thêm / Sửa lịch hẹn inline
window.closeGroupStudyForm = function() {
    $('#gsInlineFormCard').addClass('d-none');
    $('#gsId').val('');
};

// Đưa tab Đặt lịch hẹn về lại Màn hình 1
window.resetGsScreenState = function() {
    window.currentGsTopicKey = "";
    window.currentGsTopicDisplayName = "";
    closeGroupStudyForm();
    $('#gsScreen2Wrap').addClass('d-none');
    $('#gsScreen1Wrap').removeClass('d-none');
    $('#gsTopToolbar').removeClass('d-none');
};

window.backToGsScreen1 = function() {
    resetGsScreenState();
    $('#sysRegSectionTitle').text('Đặt lịch hẹn / Học nhóm');
    renderGroupStudyTable();
};

// Tính mốc thời gian bắt đầu / kết thúc của Năm học & Học kỳ
function getGsSemesterBounds(selectedNH, selectedHK) {
    if (typeof globalConfigHK === 'undefined' || !globalConfigHK.length) return null;

    const calcSingleConfig = (config) => {
        let sDate = parseDateString(config[2]);
        let numAcademicWeeks = parseInt(config[3], 10);
        let breakWeeks = (config[4] || "").split(',').map(w => parseInt(w.trim(), 10)).filter(w => !isNaN(w));
        if (!sDate || !numAcademicWeeks) return null;

        let startMon = getMondayOfDate(sDate);
        startMon.setHours(0, 0, 0, 0);

        let acadWk = 1, calWk = 1;
        while (acadWk <= numAcademicWeeks && calWk <= 52) {
            if (!breakWeeks.includes(calWk)) acadWk++;
            calWk++;
        }
        let endSun = new Date(startMon);
        endSun.setDate(endSun.getDate() + ((calWk - 1) * 7) - 1);
        endSun.setHours(23, 59, 59, 999);

        return { startTime: startMon.getTime(), endTime: endSun.getTime(), config: config };
    };

    if (selectedNH && selectedHK) {
        let conf = globalConfigHK.find(item => item[0] === selectedNH && item[1] === selectedHK);
        return conf ? calcSingleConfig(conf) : null;
    }

    if (selectedNH && !selectedHK) {
        let confs = globalConfigHK.filter(item => item[0] === selectedNH);
        let minStart = Infinity, maxEnd = -Infinity;
        confs.forEach(c => {
            let b = calcSingleConfig(c);
            if (b) {
                if (b.startTime < minStart) minStart = b.startTime;
                if (b.endTime > maxEnd) maxEnd = b.endTime;
            }
        });
        return (minStart !== Infinity && maxEnd !== -Infinity) ? { startTime: minStart, endTime: maxEnd, config: null } : null;
    }

    return null;
}

// Tính ghi chú "Tuần mấy -> Tuần mấy" và khoảng ngày diễn ra
function getGroupStudyWeekRangeInfo(item, selectedNH, selectedHK) {
    let sDate = parseDateString(item.ngayBatDau);
    let eDate = parseDateString(item.ngayKetThuc) || sDate;

    let dateText = "";
    if (item.ngayBatDau && item.ngayKetThuc && item.ngayBatDau !== item.ngayKetThuc) {
        dateText = `${item.ngayBatDau} → ${item.ngayKetThuc}`;
    } else if (item.ngayBatDau) {
        dateText = item.ngayBatDau;
    } else if (item.ngayKetThuc) {
        dateText = item.ngayKetThuc;
    }

    let weekText = "";
    if (sDate && eDate && typeof globalConfigHK !== 'undefined' && globalConfigHK.length > 0) {
        let config = null;
        if (selectedNH && selectedHK) {
            config = globalConfigHK.find(c => c[0] === selectedNH && c[1] === selectedHK);
        }
        if (!config) {
            config = globalConfigHK.find(c => {
                let b = getGsSemesterBounds(c[0], c[1]);
                return b && sDate.getTime() <= b.endTime && eDate.getTime() >= b.startTime;
            });
        }

        if (config) {
            let confStart = parseDateString(config[2]);
            let numAcademicWeeks = parseInt(config[3], 10);
            let breakWeeks = (config[4] || "").split(',').map(w => parseInt(w.trim(), 10)).filter(w => !isNaN(w));

            if (confStart && numAcademicWeeks) {
                let startMon = getMondayOfDate(confStart);
                let acadWk = 1, calWk = 1;
                let matchedWeeks = [];
                let matchedBreak = false;

                let slots = parseGroupStudySlots(item);
                let thuList = slots.length > 0 ? [...new Set(slots.map(s => s.thu))] : [];
                let exceptions = String(item.ngayNgoaiLe || "").split(',').map(d => d.trim()).filter(Boolean);

                while (acadWk <= numAcademicWeeks && calWk <= 52) {
                    let m = new Date(startMon);
                    m.setDate(m.getDate() + ((calWk - 1) * 7));
                    m.setHours(0, 0, 0, 0);
                    let s = new Date(m);
                    s.setDate(s.getDate() + 6);
                    s.setHours(23, 59, 59, 999);

                    let occursInWeek = false;
                    if (thuList.length > 0) {
                        occursInWeek = thuList.some(thu => {
                            let d = new Date(m);
                            d.setDate(d.getDate() + (thu - 2));
                            return d >= sDate && d <= eDate && !exceptions.includes(formatDateDDMMYYYY(d));
                        });
                    } else {
                        occursInWeek = (sDate <= s && eDate >= m);
                    }

                    if (breakWeeks.includes(calWk)) {
                        if (occursInWeek) matchedBreak = true;
                    } else {
                        if (occursInWeek) matchedWeeks.push(acadWk);
                        acadWk++;
                    }
                    calWk++;
                }

                if (matchedWeeks.length === 1) {
                    weekText = `Tuần ${matchedWeeks[0]}`;
                } else if (matchedWeeks.length > 1) {
                    let firstW = matchedWeeks[0];
                    let lastW = matchedWeeks[matchedWeeks.length - 1];
                    let isContiguous = (lastW - firstW + 1) === matchedWeeks.length;
                    if (isContiguous) {
                        weekText = `Tuần ${firstW} → Tuần ${lastW}`;
                    } else if (matchedWeeks.length <= 5) {
                        weekText = `Tuần ${matchedWeeks.join(', ')}`;
                    } else {
                        weekText = `Tuần ${firstW} → Tuần ${lastW} (${matchedWeeks.length} tuần)`;
                    }
                } else if (matchedBreak) {
                    weekText = "Tuần Nghỉ Lễ";
                }
            }
        }
    }

    return {
        weekText: weekText,
        dateText: dateText,
        exceptionText: String(item.ngayNgoaiLe || "").trim()
    };
}

// Dựng danh sách checkbox tuần theo Năm học & Học kỳ
function buildGsWeeksCheckboxes(selectedNH, selectedHK, defaultCheckedNormal = true, idPrefix = 'gs_wk') {
    let config = (globalConfigHK || []).find(item => item[0] === selectedNH && item[1] === selectedHK);
    if (!config) {
        $('#gsWeeksContainer').html('<div class="text-danger small w-100 fw-bold"><i class="fa-solid fa-triangle-exclamation"></i> Vui lòng chọn Năm học và Học kỳ cụ thể trước khi chọn theo tuần (hoặc chuyển sang nhập Ngày bắt đầu / Kết thúc).</div>');
        $('#gsModeWeek').prop('disabled', true);
        return null;
    }

    $('#gsModeWeek').prop('disabled', false);
    let sDate = parseDateString(config[2]);
    let numAcademicWeeks = parseInt(config[3], 10);
    let breakWeeks = (config[4] || "").split(',').map(w => parseInt(w.trim(), 10)).filter(w => !isNaN(w));
    let weekHtml = '';

    if (sDate && numAcademicWeeks) {
        let startMon = getMondayOfDate(sDate);
        let acadWk = 1, calWk = 1;
        let format = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
        while (acadWk <= numAcademicWeeks && calWk <= 52) {
            let m = new Date(startMon); m.setDate(m.getDate() + ((calWk - 1) * 7));
            let s = new Date(m); s.setDate(s.getDate() + 6);
            if (breakWeeks.includes(calWk)) {
                weekHtml += `<div class="form-check border bg-light p-2 rounded shadow-sm d-flex align-items-center" style="width: calc(33.33% - 8px); min-width: 240px; border-color: #fca5a5 !important;">
                    <input class="form-check-input ms-1 gs-week-cb is-break" type="checkbox" value="${m.getTime()}" id="${idPrefix}_break_${calWk}" style="cursor: pointer; border-color: #ef4444;">
                    <label class="form-check-label ms-2 fw-bold text-danger w-100" for="${idPrefix}_break_${calWk}" style="font-size: 13.5px; cursor: pointer;">
                        Tuần Nghỉ Lễ <br><small class="text-danger fw-normal">(${format(m)} - ${format(s)})</small>
                    </label>
                </div>`;
            } else {
                weekHtml += `<div class="form-check border bg-white p-2 rounded shadow-sm d-flex align-items-center" style="width: calc(33.33% - 8px); min-width: 240px;">
                    <input class="form-check-input ms-1 gs-week-cb is-normal border-secondary" type="checkbox" value="${m.getTime()}" id="${idPrefix}_${acadWk}" ${defaultCheckedNormal ? 'checked' : ''} style="cursor: pointer;">
                    <label class="form-check-label ms-2 fw-bold text-dark w-100" for="${idPrefix}_${acadWk}" style="font-size: 13.5px; cursor: pointer;">
                        Tuần ${acadWk} <br><small class="text-muted fw-normal">(${format(m)} - ${format(s)})</small>
                    </label>
                </div>`;
                acadWk++;
            }
            calWk++;
        }
    }
    $('#gsWeeksContainer').html(weekHtml);
    return config;
}

// Lọc danh sách Đặt lịch hẹn theo bộ lọc của #systemTkbModal
window.getFilteredGroupStudyList = function() {
    let selectedNH = $('#sysNamHocFilter').val() || "";
    let selectedHK = $('#sysHocKyFilter').val() || "";
    let keyword = ($('#sysSearchCourseInput').val() || "").trim().toLowerCase();

    let bounds = getGsSemesterBounds(selectedNH, selectedHK);

    return (window.groupStudyCache || []).filter(item => {
        if (bounds) {
            let sDate = parseDateString(item.ngayBatDau);
            let eDate = parseDateString(item.ngayKetThuc);
            let sTime = sDate ? sDate.getTime() : 0;
            let eTime = eDate ? eDate.getTime() : sTime;
            if (sDate || eDate) {
                if (!(sTime <= bounds.endTime && eTime >= bounds.startTime)) return false;
            }
        }

        if (keyword !== "") {
            let haystack = [
                item.mon, item.note, item.creatorName, item.phong, item.hinhThuc, item.gv
            ].join(' ').toLowerCase();
            if (!haystack.includes(keyword)) return false;
        }

        return true;
    });
};

// Đếm số lượng chủ đề (nhóm nội dung) để hiện trên badge Radio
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

function toggleGsTimeMode() {
    let isWeek = $('#gsModeWeek').is(':checked');
    $('#lblGsModeWeek').toggleClass('active', isWeek);
    $('#lblGsModeDate').toggleClass('active', !isWeek);

    if (isWeek) {
        $('#gsDateArea').addClass('d-none');
        $('#gsWeekArea').removeClass('d-none');
    } else {
        updateDateInputsFromWeeks('gs');
        $('#gsDateArea').removeClass('d-none');
        $('#gsWeekArea').addClass('d-none');
    }
}

function toggleAllGsWeeks() {
    let normalWeeks = $('.gs-week-cb.is-normal');
    let allChecked = normalWeeks.filter(':checked').length === normalWeeks.length;
    normalWeeks.prop('checked', !allChecked);
}

// Tách chuỗi nhiều buổi (ngăn cách bằng "|") thành mảng object
function parseGroupStudySlots(item) {
    let thuArr = String(item.thu || "").split('|');
    let tietArr = String(item.tietBd || "").split('|');
    let soTietArr = String(item.soTiet || "").split('|');
    let gioArr = String(item.thoiGian || "").split('|');
    let slots = [];

    for (let i = 0; i < thuArr.length; i++) {
        let thu = parseInt(thuArr[i].trim(), 10);
        if (isNaN(thu) || thu < 2 || thu > 8) continue;
        let tietBd = parseInt((tietArr[i] !== undefined ? tietArr[i] : tietArr[0] || "1").trim(), 10) || 1;
        let soTiet = parseInt((soTietArr[i] !== undefined ? soTietArr[i] : soTietArr[0] || "1").trim(), 10) || 1;
        let thoiGian = (gioArr[i] !== undefined ? gioArr[i] : gioArr[0] || "").trim();
        slots.push({ thu, tietBd, soTiet, thoiGian });
    }
    return slots;
}

// Thêm 1 dòng buổi hẹn mới
window.addGsTimeSlot = function(slotData = null) {
    let slotId = 'gs_slot_' + Math.random().toString(36).substr(2, 9);
    let thuVal = slotData ? slotData.thu : '';
    let tietVal = slotData ? slotData.tietBd : '';
    let soTietVal = slotData ? slotData.soTiet : 3;
    let gioVal = slotData ? (slotData.thoiGian || '') : '';

    let html = `
    <div class="row g-2 align-items-end gs-time-slot mt-2 border-top pt-2" id="${slotId}">
        <div class="col-md-3">
            <input type="text" class="form-control fw-bold gs-slot-thu" placeholder="VD: 2, 4" value="${thuVal}">
        </div>
        <div class="col-md-2">
            <input type="number" class="form-control fw-bold gs-slot-tiet" min="1" max="16" placeholder="Tiết BĐ" value="${tietVal}">
        </div>
        <div class="col-md-2">
            <input type="number" class="form-control fw-bold gs-slot-sotiet" min="1" max="6" value="${soTietVal}" placeholder="Số tiết">
        </div>
        <div class="col-md-3">
            <input type="text" class="form-control gs-slot-thoigian" placeholder="Giờ học" value="${gioVal}">
        </div>
        <div class="col-md-2 text-end">
            <button type="button" class="btn-portal-pill btn-cancel w-100" onclick="$('#${slotId}').remove()">
                <i class="fa-solid fa-xmark text-danger"></i> Xóa buổi
            </button>
        </div>
    </div>`;
    $('#gsTimeSlotsContainer').append(html);
};

// Tự động điền giờ cho tất cả các buổi hẹn
window.autoFillGsThoiGian = function() {
    const timeMapping = {
        1:  { start: "06:30", end: "07:20" }, 2:  { start: "07:20", end: "08:10" },
        3:  { start: "08:10", end: "09:00" }, 4:  { start: "09:10", end: "10:00" },
        5:  { start: "10:00", end: "10:50" }, 6:  { start: "10:50", end: "11:40" },
        7:  { start: "12:30", end: "13:20" }, 8:  { start: "13:20", end: "14:10" },
        9:  { start: "14:10", end: "15:00" }, 10: { start: "15:10", end: "16:00" },
        11: { start: "16:00", end: "16:50" }, 12: { start: "16:50", end: "17:40" },
        13: { start: "17:40", end: "18:30" }, 14: { start: "18:30", end: "19:20" },
        15: { start: "19:20", end: "20:10" }, 16: { start: "20:20", end: "21:10" }
    };
    let filledCount = 0;
    $('.gs-time-slot').each(function() {
        let tietBd = parseInt($(this).find('.gs-slot-tiet').val(), 10);
        let soTiet = parseInt($(this).find('.gs-slot-sotiet').val(), 10);
        if (!isNaN(tietBd) && !isNaN(soTiet) && tietBd >= 1 && soTiet >= 1) {
            let tietKt = tietBd + soTiet - 1;
            if (timeMapping[tietBd] && timeMapping[tietKt]) {
                $(this).find('.gs-slot-thoigian').val(`${timeMapping[tietBd].start}-${timeMapping[tietKt].end}`);
                filledCount++;
            }
        }
    });
    if (filledCount > 0) alert(`Đã tự động điền giờ cho ${filledCount} buổi hẹn!`);
    else alert("Vui lòng nhập 'Tiết BĐ' và 'Số tiết' trước khi tự điền giờ!");
};

// RENDER MÀN HÌNH 1 (GOM NHÓM THEO NỘI DUNG) & TỰ ĐỒNG BỘ MÀN HÌNH 2 NẾU ĐANG MỞ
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

    // Gom nhóm tất cả các lịch hẹn cùng nội dung/chủ đề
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
        if (window.currentGsTopicKey) {
            window.currentGsTopicKey = "";
            window.currentGsTopicDisplayName = "";
            $('#gsScreen2Wrap').addClass('d-none');
            $('#gsScreen1Wrap, #gsTopToolbar').removeClass('d-none');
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

    // Nếu người dùng đang đứng trong Màn hình 2 của 1 chủ đề -> cập nhật luôn Màn hình 2
    if (window.currentGsTopicKey) {
        if (window.groupedGsTopics[window.currentGsTopicKey]) {
            renderGsTopicDetailRows(window.currentGsTopicKey);
        } else {
            backToGsScreen1();
        }
    }
}

// MỞ MÀN HÌNH 2: CHI TIẾT CÁC LỊCH HẸN CỦA 1 CHỦ ĐỀ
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

// VẼ CÁC DÒNG CHI TIẾT BÊN TRONG MÀN HÌNH 2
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

    // Sắp xếp theo ngày bắt đầu mới nhất lên trên
    let sortedItems = [...group.items].sort((a, b) => {
        let dA = parseDateString(a.ngayBatDau);
        let dB = parseDateString(b.ngayBatDau);
        return (dB ? dB.getTime() : 0) - (dA ? dA.getTime() : 0);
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

        // Lọc ẩn hoàn toàn URL khỏi cột Địa điểm
        let slots = parseGroupStudySlots(item);
        let rawLocStr = [item.phong, item.hinhThuc, item.link].join(' ');
        let isOnline = rawLocStr.toLowerCase().match(/online|meet|zoom|teams/);
        let locParts = [stripUrl(item.phong), stripUrl(item.hinhThuc)].filter(Boolean).join(' - ');

        let slotsHtml = slots.map(s => {
            let thuStr = thuNameMap[s.thu] || ("Thứ " + s.thu);
            let tietStr = `Tiết ${s.tietBd}-${s.tietBd + s.soTiet - 1}`;
            let gioStr = s.thoiGian ? ` (${s.thoiGian})` : '';
            return `
                <div class="portal-sched-item ${isOnline ? 'is-online' : ''}">
                    <div class="portal-sched-main">
                        <span class="portal-sched-time">
                            <i class="fa-solid ${isOnline ? 'fa-video' : 'fa-clock'} me-1"></i>${thuStr}, ${tietStr}${gioStr}
                        </span>
                        ${locParts ? `<span class="portal-sched-loc">| ${locParts}</span>` : ''}
                    </div>
                </div>`;
        }).join('');

        let gvClean = stripUrl(item.gv);
        let extraLocHtml = gvClean
            ? `<div class="mt-1 small text-muted"><i class="fa-solid fa-chalkboard-user me-1"></i>GV/HD: <b>${gvClean}</b></div>`
            : '';

        // Tuần mấy -> Tuần mấy & Ngày diễn ra
        let timeInfo = getGroupStudyWeekRangeInfo(item, selectedNH, selectedHK);
        let weekBadgeHtml = timeInfo.weekText
            ? `<div class="mb-1"><span class="portal-sched-date"><i class="fa-solid fa-calendar-week"></i>${timeInfo.weekText}</span></div>`
            : '';
        let dateLineHtml = timeInfo.dateText
            ? `<div class="small fw-semibold text-dark">${timeInfo.dateText}</div>`
            : '<div class="small text-muted">-</div>';
        let excLineHtml = timeInfo.exceptionText
            ? `<div class="small text-danger fw-bold mt-1">Nghỉ: ${timeInfo.exceptionText}</div>`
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
                ${weekBadgeHtml}
                ${dateLineHtml}
                ${excLineHtml}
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

window.updateDateInputsFromWeeks = function(type) {
    let prefix = type === 'tkb' ? 'uTkb' : 'gs';
    let cbClass = type === 'tkb' ? '.utkb-week-cb' : '.gs-week-cb';

    let thuSet = new Set();
    if (type === 'gs') {
        $('.gs-slot-thu').each(function() {
            String($(this).val() || '').split(',').forEach(x => {
                let t = parseInt(x.trim(), 10);
                if (!isNaN(t) && t >= 2 && t <= 8) thuSet.add(t);
            });
        });
    } else {
        let thuRaw = $(`#${prefix}Thu`).val().toString().trim();
        let thuVal = parseInt(thuRaw.split(',')[0], 10) || 2;
        thuSet.add(thuVal);
    }
    if (thuSet.size === 0) thuSet.add(2);
    let thuList = Array.from(thuSet);

    let checkedWeekMs = [];
    $(cbClass + ':checked').each(function() {
        checkedWeekMs.push(parseInt($(this).val(), 10));
    });
    if (checkedWeekMs.length === 0) return;

    checkedWeekMs.sort((a, b) => a - b);
    let selectedDates = [];
    checkedWeekMs.forEach(weekStartMs => {
        thuList.forEach(thuVal => {
            let d = new Date(weekStartMs);
            d.setDate(d.getDate() + (thuVal - 2));
            selectedDates.push(d);
        });
    });

    selectedDates.sort((a, b) => a.getTime() - b.getTime());
    let ngayBd = formatDateDDMMYYYY(selectedDates[0]);
    let ngayKt = formatDateDDMMYYYY(selectedDates[selectedDates.length - 1]);

    let existingExceptions = $(`#${prefix}NgoaiLe`).val().split(',').map(d => d.trim()).filter(Boolean);
    let ngayNgoaiLeArr = [...existingExceptions];
    let selectedDateStrs = selectedDates.map(d => formatDateDDMMYYYY(d));

    let curWeek = new Date(checkedWeekMs[0]);
    let lastWeek = new Date(checkedWeekMs[checkedWeekMs.length - 1]);
    while (curWeek <= lastWeek) {
        thuList.forEach(thuVal => {
            let d = new Date(curWeek);
            d.setDate(d.getDate() + (thuVal - 2));
            let dStr = formatDateDDMMYYYY(d);
            if (d >= selectedDates[0] && d <= selectedDates[selectedDates.length - 1] && !selectedDateStrs.includes(dStr)) {
                if (!ngayNgoaiLeArr.includes(dStr)) ngayNgoaiLeArr.push(dStr);
            }
        });
        curWeek.setDate(curWeek.getDate() + 7);
    }

    $(`#${prefix}NgayBD`).val(ngayBd);
    $(`#${prefix}NgayKT`).val(ngayKt);
    $(`#${prefix}NgoaiLe`).val(ngayNgoaiLeArr.join(', '));
};

// Mở form Thêm lịch hẹn mới (hỗ trợ điền sẵn chủ đề khi bấm từ Màn hình 2)
window.openCreateGroupStudyModal = function(presetTopicName = "") {
    if (!$('#gsInlineFormCard').hasClass('d-none') && $('#gsId').val().trim() === '' && !presetTopicName) {
        closeGroupStudyForm();
        return;
    }

    $('#gsId').val('');
    $('#gsTimeSlotsContainer .gs-time-slot:not(#firstGsSlot)').remove();
    $('#gsMon, #gsThu, #gsTietBd, #gsThoiGian, #gsHinhThuc, #gsPhong, #gsNgayBD, #gsNgayKT, #gsNgoaiLe, #gsNote, #gsLink, #gsGV').val('');
    if (presetTopicName) {
        $('#gsMon').val(presetTopicName);
    }
    $('#gsSoTiet').val(3);
    $('#gsSlot').val(5);
    pickGsPresetColor('#fef9c3');

    $('#gsFormTitle').text(presetTopicName ? `Thêm lịch hẹn mới cho: ${presetTopicName}` : 'Thêm lịch hẹn mới');
    $('#gsInlineFormCard').removeClass('is-editing');
    $('#btnSaveGroupStudy').removeClass('is-edit').html('<i class="fa-solid fa-floppy-disk"></i> Lưu lịch hẹn');

    let selectedNH = $('#sysNamHocFilter').val() || $('#namHocSelect').val();
    let selectedHK = $('#sysHocKyFilter').val() || $('#hocKySelect').val();
    let config = buildGsWeeksCheckboxes(selectedNH, selectedHK, true, 'gs_wk');

    if (config) {
        $('#gsModeWeek').prop('checked', true);
    } else {
        $('#gsModeDate').prop('checked', true);
    }
    toggleGsTimeMode();

    $('#gsInlineFormCard').removeClass('d-none');
    $('#systemTkbModal .modal-body').animate({ scrollTop: 80 }, 200);
    if (presetTopicName) $('#gsThu').focus();
    else $('#gsMon').focus();
};

// Mở form Chỉnh sửa lịch hẹn ngay bên trong tab Đặt lịch hẹn
window.editGroupStudy = function(id) {
    let item = window.groupStudyCache.find(x => x.id === id);
    if (!item) return;

    $('#gsId').val(item.id);
    $('#gsMon').val(item.mon);
    $('#gsSlot').val(item.maxSlot);
    pickGsPresetColor(item.color || '#fef9c3');
    $('#gsHinhThuc').val(item.hinhThuc);
    $('#gsPhong').val(item.phong);
    $('#gsNgayBD').val(item.ngayBatDau);
    $('#gsNgayKT').val(item.ngayKetThuc);
    $('#gsNgoaiLe').val(item.ngayNgoaiLe || '');
    $('#gsNote').val(item.note);
    $('#gsLink').val(item.link || '');
    $('#gsGV').val(item.gv || '');

    $('#gsTimeSlotsContainer .gs-time-slot:not(#firstGsSlot)').remove();
    let slots = parseGroupStudySlots(item);
    if (slots.length > 0) {
        $('#gsThu').val(slots[0].thu);
        $('#gsTietBd').val(slots[0].tietBd);
        $('#gsSoTiet').val(slots[0].soTiet);
        $('#gsThoiGian').val(slots[0].thoiGian);
        for (let i = 1; i < slots.length; i++) {
            addGsTimeSlot(slots[i]);
        }
    } else {
        $('#gsThu, #gsTietBd, #gsThoiGian').val('');
        $('#gsSoTiet').val(3);
    }

    let selectedNH = $('#sysNamHocFilter').val() || $('#namHocSelect').val();
    let selectedHK = $('#sysHocKyFilter').val() || $('#hocKySelect').val();
    let config = buildGsWeeksCheckboxes(selectedNH, selectedHK, false, 'edit_gs_wk');

    let sDate = parseDateString(item.ngayBatDau);
    let eDate = parseDateString(item.ngayKetThuc);
    let hasCheckedWeek = false;
    let thuList = slots.length > 0 ? [...new Set(slots.map(s => s.thu))] : [2];

    if (config && sDate && eDate) {
        $('#gsModeWeek').prop('checked', true);
        toggleGsTimeMode();
        let exceptions = (item.ngayNgoaiLe || "").split(',').map(d => d.trim());

        $('.gs-week-cb').each(function() {
            let weekStartMs = parseInt($(this).val(), 10);
            let matchedAnyDay = thuList.some(thu => {
                let classDate = new Date(weekStartMs);
                classDate.setDate(classDate.getDate() + (thu - 2));
                let formattedDate = formatDateDDMMYYYY(classDate);
                return classDate >= sDate && classDate <= eDate && !exceptions.includes(formattedDate);
            });
            $(this).prop('checked', matchedAnyDay);
            if (matchedAnyDay) hasCheckedWeek = true;
        });

        if (!hasCheckedWeek) {
            $('#gsModeDate').prop('checked', true);
            toggleGsTimeMode();
        }
    } else {
        $('#gsModeDate').prop('checked', true);
        toggleGsTimeMode();
    }

    $('#gsFormTitle').text('Chỉnh sửa lịch hẹn');
    $('#gsInlineFormCard').addClass('is-editing').removeClass('d-none');
    $('#btnSaveGroupStudy').addClass('is-edit').html('<i class="fa-solid fa-floppy-disk"></i> Lưu thay đổi');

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

    let collectedSlots = [];
    let isValidSlots = true;

    $('.gs-time-slot').each(function() {
        let thuRaw = String($(this).find('.gs-slot-thu').val() || '').trim();
        if (!thuRaw) return;

        let thuArr = thuRaw.split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8);
        if (thuArr.length === 0) {
            alert("Thứ học không hợp lệ (Phải từ 2 đến 8, 8 là Chủ nhật)!");
            isValidSlots = false;
            return false;
        }

        let tietBd = parseInt($(this).find('.gs-slot-tiet').val(), 10);
        let soTiet = parseInt($(this).find('.gs-slot-sotiet').val(), 10);
        let thoiGian = String($(this).find('.gs-slot-thoigian').val() || '').trim();

        if (isNaN(tietBd) || isNaN(soTiet) || tietBd < 1 || soTiet < 1) {
            alert("Vui lòng nhập đầy đủ Tiết bắt đầu và Số tiết cho từng buổi hẹn!");
            isValidSlots = false;
            return false;
        }

        thuArr.forEach(thu => {
            collectedSlots.push({ thu, tietBd, soTiet, thoiGian });
        });
    });

    if (!isValidSlots) return;
    if (collectedSlots.length === 0) {
        alert("Vui lòng khai báo ít nhất 1 buổi hẹn (Thứ, Tiết BĐ, Số tiết)!");
        return;
    }

    let ngayBdRaw = "", ngayKtRaw = "", ngayNgoaiLe = "";
    let isWeekMode = $('#gsModeWeek').is(':checked');
    let uniqueThus = [...new Set(collectedSlots.map(s => s.thu))];

    if (isWeekMode) {
        let checkedWeekMs = [];
        $('.gs-week-cb:checked').each(function() {
            checkedWeekMs.push(parseInt($(this).val(), 10));
        });
        if (checkedWeekMs.length === 0) { alert("Vui lòng tick chọn ít nhất 1 tuần!"); return; }

        checkedWeekMs.sort((a, b) => a - b);
        let selectedDates = [];
        checkedWeekMs.forEach(weekStartMs => {
            uniqueThus.forEach(thu => {
                let d = new Date(weekStartMs);
                d.setDate(d.getDate() + (thu - 2));
                selectedDates.push(d);
            });
        });

        selectedDates.sort((a, b) => a.getTime() - b.getTime());
        ngayBdRaw = formatDateDDMMYYYY(selectedDates[0]);
        ngayKtRaw = formatDateDDMMYYYY(selectedDates[selectedDates.length - 1]);

        let existingExceptions = $('#gsNgoaiLe').val().split(',').map(d => d.trim()).filter(Boolean);
        let ngayNgoaiLeArr = [...existingExceptions];
        let selectedDateStrs = selectedDates.map(d => formatDateDDMMYYYY(d));

        let curWeek = new Date(checkedWeekMs[0]);
        let lastWeek = new Date(checkedWeekMs[checkedWeekMs.length - 1]);
        while (curWeek <= lastWeek) {
            uniqueThus.forEach(thu => {
                let d = new Date(curWeek);
                d.setDate(d.getDate() + (thu - 2));
                let dStr = formatDateDDMMYYYY(d);
                if (d >= selectedDates[0] && d <= selectedDates[selectedDates.length - 1] && !selectedDateStrs.includes(dStr)) {
                    if (!ngayNgoaiLeArr.includes(dStr)) ngayNgoaiLeArr.push(dStr);
                }
            });
            curWeek.setDate(curWeek.getDate() + 7);
        }
        ngayNgoaiLe = ngayNgoaiLeArr.join(', ');
    } else {
        ngayBdRaw = $('#gsNgayBD').val().trim();
        ngayKtRaw = $('#gsNgayKT').val().trim();
        ngayNgoaiLe = $('#gsNgoaiLe').val().trim();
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
        hinhThuc: $('#gsHinhThuc').val().trim(),
        phong: $('#gsPhong').val().trim(),
        color: $('#gsColor').val() || '#fef9c3',
        ngayBatDau: ngayBdRaw,
        ngayKetThuc: ngayKtRaw,
        ngayNgoaiLe: ngayNgoaiLe,
        slot: slot,
        note: $('#gsNote').val().trim(),
        link: $('#gsLink').val().trim(),
        gv: $('#gsGV').val().trim()
    };

    let btn = $('#btnSaveGroupStudy');
    let originText = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...').prop('disabled', true);

    postToGAS(payload, function(res) {
        alert(res);
        btn.html(originText).prop('disabled', false);
        // Nếu đang ở Màn hình 2 và vừa sửa tên chủ đề -> chuyển thẳng sang khóa chủ đề mới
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

window.toggleGroupStudyReg = function(id, actionType, btnElement) {
    window.currentRegBtnElement = btnElement;

    if (actionType === 'register') {
        let item = (window.groupStudyCache || []).find(x => String(x.id) === String(id));
        if (item) {
            let slots = parseGroupStudySlots(item);
            let allOverlaps = [];
            slots.forEach(s => {
                let list = checkClassOverlap({
                    thu: s.thu,
                    tietBd: s.tietBd,
                    soTiet: s.soTiet,
                    hinhThuc: item.hinhThuc || '',
                    ngayBatDau: item.ngayBatDau,
                    ngayKetThuc: item.ngayKetThuc
                }, item.mon);
                list.forEach(x => { if (!allOverlaps.includes(x)) allOverlaps.push(x); });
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

$(document).ready(function() {
    // Tự reset về Màn hình 1 và đóng form khi đóng modal Đồng bộ học phần
    $('#systemTkbModal').on('hidden.bs.modal', function() {
        resetGsScreenState();
    });

    // Tải trước dữ liệu Đặt lịch hẹn ngầm ở background
    setTimeout(function() {
        postToGAS({ action: "getGroupStudy" }, function(res) {
            let data = typeof res === 'string' ? JSON.parse(res) : res;
            window.groupStudyCache = data || [];
        }, function() {});
    }, 4000);
});

// Chọn màu nhanh & tự động đổi màu cho form Đặt lịch hẹn inline
window.pickGsPresetColor = function(hexColor) {
    $('#gsColor').val(hexColor);
    $('.gs-color-btn').css('box-shadow', 'none');
    $(`.gs-color-btn[data-color="${hexColor.toLowerCase()}"]`).css('box-shadow', '0 0 0 2px #0f4c81');
};

$(document).on('input', '#gsHinhThuc, #gsMon, #gsPhong', function() {
    let combinedText = ($('#gsHinhThuc').val() || '') + ' ' + ($('#gsMon').val() || '') + ' ' + ($('#gsPhong').val() || '');
    let matchedColor = detectSmartTkbColor(combinedText);
    if (matchedColor) {
        pickGsPresetColor(matchedColor);
    }
});

$(document).on('input change', '#gsColor', function() {
    let val = ($(this).val() || '').toLowerCase();
    $('.gs-color-btn').css('box-shadow', 'none');
    $(`.gs-color-btn[data-color="${val}"]`).css('box-shadow', '0 0 0 2px #0f4c81');
});