// =========================================================================
// TRANGWEB/modules/tkb_datlich.js — ĐẶT LỊCH HẸN & LỊCH HỌC NHÓM
// =========================================================================

window.groupStudyCache = [];

window.openGroupStudyListModal = function() {
    if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView("Đặt lịch hẹn");
    if (!currentUser) { alert("Vui lòng đăng nhập để xem lịch học nhóm!"); return; }
    
    // BẬT CỜ ĐANG TẢI ĐỂ KHÓA HÀM RENDER KHÔNG GHI ĐÈ CHỮ "CHƯA CÓ LỊCH"
    window.isLoadingGroupStudy = true;
    window.groupStudyCache = [];
    
    $('#groupStudyListBody').html(`
        <tr>
            <td colspan="5" class="text-center py-5 text-muted">
                <i class="fa-solid fa-spinner fa-spin fs-2 mb-2" style="color: #0f4c81;"></i><br>
                <span class="fw-bold" style="color: #0f4c81;">Đang tải danh sách lịch hẹn...</span>
            </td>
        </tr>
    `);

    $('#groupStudyListModal').modal('show');
    
    // Đồng bộ bộ lọc Năm học / Học kỳ / Tuần (lúc này renderGroupStudyTable sẽ bị chặn nhờ cờ trên)
    buildGsListFilters();
    
    if (!window.allUsersDataForSearch || window.allUsersDataForSearch.length === 0) {
        $.ajax({
            url: SCRIPT_URL + "?action=getAllUsers",
            method: "GET",
            dataType: "json",
            success: function(users) {
                window.allUsersDataForSearch = users;
                loadGroupStudyList();
            },
            error: function() {
                loadGroupStudyList();
            }
        });
    } else {
        loadGroupStudyList();
    }
};

function buildGsListFilters() {
    if (typeof globalConfigHK === 'undefined' || globalConfigHK.length === 0) return;
    
    let nHocs = [...new Set(globalConfigHK.map(item => item[0]))];
    let nhHtml = '<option value="">-- Chọn năm học --</option>';
    nHocs.forEach(nh => nhHtml += `<option value="${nh}">${nh}</option>`);
    $('#gsListNamHoc').html(nhHtml);

    // Đồng bộ với lựa chọn hiện tại của TKB bên ngoài trang chủ
    let currentMainNH = $('#namHocSelect').val();
    if (currentMainNH) {
        $('#gsListNamHoc').val(currentMainNH);
        onGsListNamHocChange();
        
        let currentMainHK = $('#hocKySelect').val();
        if (currentMainHK) {
            $('#gsListHocKy').val(currentMainHK);
            onGsListHocKyChange();
            
            let currentMainWeek = $('#weekSelect').val();
            if (currentMainWeek) {
                $('#gsListWeek').val(currentMainWeek);
            }
        }
    }
}

window.onGsListNamHocChange = function() {
    let selectedNH = $('#gsListNamHoc').val();
    let hks = globalConfigHK.filter(item => item[0] === selectedNH).map(item => item[1]);
    let html = '<option value="">-- Chọn học kỳ --</option>';
    hks.forEach(hk => html += `<option value="${hk}">${hk}</option>`);
    $('#gsListHocKy').html(html).val('');
    $('#gsListWeek').html('<option value="">-- Chọn tuần --</option>').val('');
    renderGroupStudyTable();
}

window.onGsListHocKyChange = function() {
    let selectedNH = $('#gsListNamHoc').val(); 
    let selectedHK = $('#gsListHocKy').val();
    let config = globalConfigHK.find(item => item[0] === selectedNH && item[1] === selectedHK);
    let html = '<option value="">-- Tất cả các tuần --</option>';
    
    if (config) {
        let startDate = parseDateString(config[2]); 
        let numAcademicWeeks = parseInt(config[3]); 
        if (startDate && numAcademicWeeks) {
            let startMonday = getMondayOfDate(startDate); 
            let academicWk = 1; let calendarWk = 1; 
            let breakWeeks = (config[4] || "").split(',').map(w => parseInt(w.trim())).filter(w => !isNaN(w));
            
            // ĐÃ THÊM: /${d.getFullYear()} vào định dạng
            let format = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
            
            while (academicWk <= numAcademicWeeks && calendarWk <= 52) {
                let m = new Date(startMonday); m.setDate(m.getDate() + ((calendarWk - 1) * 7));
                let s = new Date(m); s.setDate(s.getDate() + 6);
                
                if (!breakWeeks.includes(calendarWk)) {
                    html += `<option value="${m.getTime()}">Tuần ${academicWk} (${format(m)} - ${format(s)})</option>`;
                    academicWk++; 
                }
                calendarWk++; 
            }
        }
    }
    $('#gsListWeek').html(html);
    renderGroupStudyTable();
}

window.loadGroupStudyList = function() {
    window.isLoadingGroupStudy = true;
    $('#groupStudyListBody').html(`
        <tr>
            <td colspan="5" class="text-center py-5 text-muted">
                <i class="fa-solid fa-spinner fa-spin fs-2 mb-2" style="color: #0f4c81;"></i><br>
                <span class="fw-bold" style="color: #0f4c81;">Đang tải dữ liệu tuần học...</span>
            </td>
        </tr>
    `);
    
    postToGAS({ action: "getGroupStudy" }, function(res) {
        let data = typeof res === 'string' ? JSON.parse(res) : res;
        window.groupStudyCache = data || [];
        
        // TẮT CỜ ĐANG TẢI VÀ CHO PHÉP VẼ DỮ LIỆU THẬT
        window.isLoadingGroupStudy = false;
        renderGroupStudyTable(); 
    }, function() {
        window.isLoadingGroupStudy = false;
        $('#groupStudyListBody').html('<tr><td colspan="5" class="text-danger py-4 text-center fw-bold"><i class="fa-solid fa-triangle-exclamation me-2"></i>Lỗi kết nối máy chủ!</td></tr>');
    });
};

function toggleGsTimeMode() {
    if ($('#gsModeWeek').is(':checked')) {
        $('#gsDateArea').addClass('d-none');
        $('#gsWeekArea').removeClass('d-none');
    } else {
        updateDateInputsFromWeeks('gs'); // <--- Tự động điền khi chuyển chế độ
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

// Thêm 1 dòng buổi hẹn mới trong modal Tạo/Sửa lịch hẹn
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
            <button type="button" class="btn btn-sm btn-outline-danger py-1 w-100 fw-bold" onclick="$('#${slotId}').remove()">
                <i class="fa-solid fa-xmark"></i> Xóa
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

function renderGroupStudyTable() {
    let tbody = $('#groupStudyListBody');
    if (window.isLoadingGroupStudy) {
        tbody.html(`
            <tr>
                <td colspan="5" class="text-center py-5 text-muted">
                    <i class="fa-solid fa-spinner fa-spin fs-2 mb-2" style="color: #0f4c81;"></i><br>
                    <span class="fw-bold" style="color: #0f4c81;">Đang tải danh sách lịch hẹn...</span>
                </td>
            </tr>
        `);
        return;
    }

    let selectedNH = $('#gsListNamHoc').val();
    let selectedHK = $('#gsListHocKy').val();
    let selectedWeekVal = $('#gsListWeek').val();

    let startMonTime = null;
    let endSunTime = null;

    if (selectedWeekVal && selectedWeekVal !== "") {
        let weekStart = new Date(parseInt(selectedWeekVal));
        weekStart.setHours(0, 0, 0, 0);
        let weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        weekEnd.setHours(23, 59, 59, 999);
        startMonTime = weekStart.getTime();
        endSunTime = weekEnd.getTime();
    } else if (selectedNH && selectedHK) {
        let config = globalConfigHK.find(item => item[0] === selectedNH && item[1] === selectedHK);
        if (config) {
            let sDate = parseDateString(config[2]);
            let numAcademicWeeks = parseInt(config[3]);
            let breakWeeks = (config[4] || "").split(',').map(w => parseInt(w.trim())).filter(w => !isNaN(w));
            if (sDate && numAcademicWeeks) {
                let startMon = getMondayOfDate(sDate); startMonTime = startMon.getTime();
                let acadWk = 1; let calWk = 1;
                while (acadWk <= numAcademicWeeks && calWk <= 52) {
                    if (!breakWeeks.includes(calWk)) { acadWk++; }
                    calWk++;
                }
                let endSun = new Date(startMon);
                endSun.setDate(endSun.getDate() + ((calWk - 1) * 7) - 1);
                endSun.setHours(23, 59, 59, 999);
                endSunTime = endSun.getTime();
            }
        }
    }

    let filteredData = window.groupStudyCache.filter(item => {
        if (!startMonTime || !endSunTime) return true;
        let sDate = parseDateString(item.ngayBatDau);
        let eDate = parseDateString(item.ngayKetThuc);
        let sTime = sDate ? sDate.getTime() : 0;
        let eTime = eDate ? eDate.getTime() : sTime;
        if (!sDate && !eDate) return true;
        return sTime <= endSunTime && eTime >= startMonTime;
    });

    if (filteredData.length === 0) {
        tbody.html('<tr><td colspan="5" class="text-danger py-4"><i class="fa-regular fa-calendar-xmark me-2 fs-5"></i> Không có lịch học nhóm nào trong khoảng thời gian này.</td></tr>');
        return;
    }

    let html = '';
    filteredData.forEach(item => {
        let registeredList = item.registered ? item.registered.split(',').filter(x => x) : [];
        let currentCount = registeredList.length;
        let isFull = currentCount >= parseInt(item.maxSlot);
        let isRegistered = registeredList.some(r => r.split(':::')[0] === currentUser.mssv);
        let isCreator = item.creatorMssv === currentUser.mssv || isAdmin;
        let slotBadge = isFull ? 'bg-danger' : 'bg-success';

        let actionBtn = '';
        if (isRegistered) {
            actionBtn = `<button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="toggleGroupStudyReg('${item.id}', 'cancel', this)"><i class="fa-solid fa-xmark me-1"></i>Hủy đăng ký</button>`;
        } else if (isFull) {
            actionBtn = `<button class="btn btn-sm btn-secondary fw-bold shadow-sm" disabled>Đã đầy</button>`;
        } else {
            actionBtn = `<button class="btn btn-sm text-white fw-bold shadow-sm" style="background-color: #0f4c81;" onclick="toggleGroupStudyReg('${item.id}', 'register', this)"><i class="fa-solid fa-check me-1"></i>Đăng ký</button>`;
        }

        if (isCreator) {
            actionBtn += `
                <button class="btn btn-sm btn-warning fw-bold shadow-sm ms-2" onclick="editGroupStudy('${item.id}')" title="Sửa lịch"><i class="fa-solid fa-pen"></i></button>
                <button class="btn btn-sm btn-danger fw-bold shadow-sm ms-1" onclick="deleteGroupStudy('${item.id}')" title="Xóa lịch"><i class="fa-solid fa-trash"></i></button>
            `;
        }

        // Hiển thị tất cả các thứ / buổi của cuộc hẹn
        let slots = parseGroupStudySlots(item);
        let slotsHtml = slots.map(s => {
            let thuText = s.thu == 8 ? "Chủ nhật" : "Thứ " + s.thu;
            let timeDisplay = s.thoiGian ? s.thoiGian : `Tiết ${s.tietBd}-${s.tietBd + s.soTiet - 1}`;
            return `<span class="fw-bold text-danger">${thuText} (${timeDisplay})</span>`;
        }).join('<br>');

        let shortCreatorName = getNaturalShortName(item.creatorName);
        let displayNote = item.note && item.note !== 'undefined' ? `<small class="text-muted fw-normal fst-italic">${item.note}</small>` : '';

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
            <div class="mt-2 text-start">
                <button class="btn btn-sm btn-outline-primary fw-bold" type="button" data-bs-toggle="collapse" data-bs-target="#collapseReg_${item.id}" aria-expanded="false">
                    <i class="fa-solid fa-list-ul"></i> Xem danh sách đăng ký (${currentCount})
                </button>
                <div class="collapse mt-2" id="collapseReg_${item.id}">
                    <ul class="list-group" style="font-size: 13px; max-height: 150px; overflow-y: auto;">
                        ${regDetails}
                    </ul>
                </div>
            </div>`;
        }

        html += `
        <tr>
            <td class="text-start fw-bold text-primary">
                ${item.mon} <br>
                ${displayNote}
                ${registeredHtml}
            </td>
            <td>
                ${slotsHtml}<br>
                <small>${item.ngayBatDau} ${item.ngayKetThuc ? '- ' + item.ngayKetThuc : ''}</small><br>
                <small class="fw-bold">${item.phong} ${item.hinhThuc ? '(' + item.hinhThuc + ')' : ''}</small>
            </td>
            <td><span class="badge bg-light text-dark border">${shortCreatorName}</span></td>
            <td><span class="badge ${slotBadge} fs-6 shadow-sm">${currentCount} / ${item.maxSlot}</span></td>
            <td>${actionBtn}</td>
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

window.openCreateGroupStudyModal = function() {
    $('#groupStudyListModal').modal('hide');
    setTimeout(() => {
        // FIX QUAN TRỌNG: Reset #gsId về rỗng để luôn tạo mới, không ghi đè cuộc hẹn cũ
        $('#gsId').val('');
        $('#gsTimeSlotsContainer .gs-time-slot:not(#firstGsSlot)').remove();
        $('#gsMon, #gsThu, #gsTietBd, #gsThoiGian, #gsHinhThuc, #gsPhong, #gsNgayBD, #gsNgayKT, #gsNgoaiLe, #gsNote, #gsLink, #gsGV').val('');
        $('#gsSoTiet').val(3);
        $('#gsSlot').val(5);
        pickGsPresetColor('#fef9c3'); // Màu vàng mặc định giống NTD.Phú Thọ
        $('#createGroupStudyModal').find('.modal-title').html('<i class="fa-solid fa-calendar-plus me-2"></i>Tạo Lịch Học Nhóm Mới');
        $('#btnSaveGroupStudy').html('<i class="fa-solid fa-floppy-disk me-1"></i> Đăng lịch học nhóm');

        $('#gsModeWeek').prop('checked', true);
        toggleGsTimeMode();

        let selectedNH = $('#namHocSelect').val();
        let selectedHK = $('#hocKySelect').val();
        let config = globalConfigHK.find(item => item[0] === selectedNH && item[1] === selectedHK);
        let weekHtml = '';

        if (!config) {
            weekHtml = '<div class="text-danger small w-100 fw-bold"><i class="fa-solid fa-triangle-exclamation"></i> Vui lòng chọn Năm học và Học kỳ trên thanh công cụ của TKB trước.</div>';
            $('#gsModeWeek').prop('disabled', true);
        } else {
            $('#gsModeWeek').prop('disabled', false);
            let sDate = parseDateString(config[2]);
            let numAcademicWeeks = parseInt(config[3]);
            let breakWeeks = (config[4] || "").split(',').map(w => parseInt(w.trim())).filter(w => !isNaN(w));
            if (sDate && numAcademicWeeks) {
                let startMon = getMondayOfDate(sDate); let acadWk = 1; let calWk = 1;
                let format = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
                while (acadWk <= numAcademicWeeks && calWk <= 52) {
                    let m = new Date(startMon); m.setDate(m.getDate() + ((calWk - 1) * 7));
                    let s = new Date(m); s.setDate(s.getDate() + 6);
                    if (breakWeeks.includes(calWk)) {
                        weekHtml += `<div class="form-check border bg-light p-2 rounded shadow-sm d-flex align-items-center" style="width: calc(33.33% - 8px); min-width: 250px; border-color: #fca5a5 !important;">
                            <input class="form-check-input ms-1 gs-week-cb is-break" type="checkbox" value="${m.getTime()}" id="gs_wk_break_${calWk}" style="cursor: pointer; border-color: #ef4444;">
                            <label class="form-check-label ms-2 fw-bold text-danger w-100" for="gs_wk_break_${calWk}" style="font-size: 13.5px; cursor: pointer;">
                                Tuần Nghỉ Lễ <br><small class="text-danger fw-normal">(${format(m)} - ${format(s)})</small>
                            </label>
                        </div>`;
                    } else {
                        weekHtml += `<div class="form-check border bg-white p-2 rounded shadow-sm d-flex align-items-center" style="width: calc(33.33% - 8px); min-width: 250px;">
                            <input class="form-check-input ms-1 gs-week-cb is-normal border-secondary" type="checkbox" value="${m.getTime()}" id="gs_wk_${acadWk}" checked style="cursor: pointer;">
                            <label class="form-check-label ms-2 fw-bold text-dark w-100" for="gs_wk_${acadWk}" style="font-size: 13.5px; cursor: pointer;">
                                Tuần ${acadWk} <br><small class="text-muted fw-normal">(${format(m)} - ${format(s)})</small>
                            </label>
                        </div>`;
                        acadWk++;
                    }
                    calWk++;
                }
            }
        }
        $('#gsWeeksContainer').html(weekHtml);
        $('#createGroupStudyModal').modal('show');
    }, 400);
};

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

    // Khôi phục lại danh sách nhiều buổi hẹn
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

    let selectedNH = $('#namHocSelect').val();
    let selectedHK = $('#hocKySelect').val();
    let config = globalConfigHK.find(c => c[0] === selectedNH && c[1] === selectedHK);
    let weekHtml = '';

    if (!config) {
        weekHtml = '<div class="text-danger small w-100 fw-bold"><i class="fa-solid fa-triangle-exclamation"></i> Vui lòng chọn Năm học và Học kỳ trên thanh công cụ của TKB trước.</div>';
        $('#gsModeWeek').prop('disabled', true);
    } else {
        $('#gsModeWeek').prop('disabled', false);
        let confSDate = parseDateString(config[2]);
        let numAcademicWeeks = parseInt(config[3]);
        let breakWeeks = (config[4] || "").split(',').map(w => parseInt(w.trim())).filter(w => !isNaN(w));

        if (confSDate && numAcademicWeeks) {
            let startMon = getMondayOfDate(confSDate); let acadWk = 1; let calWk = 1;
            let format = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
            while (acadWk <= numAcademicWeeks && calWk <= 52) {
                let m = new Date(startMon); m.setDate(m.getDate() + ((calWk - 1) * 7));
                let s = new Date(m); s.setDate(s.getDate() + 6);
                if (breakWeeks.includes(calWk)) {
                    weekHtml += `<div class="form-check border bg-light p-2 rounded shadow-sm d-flex align-items-center" style="width: calc(33.33% - 8px); min-width: 250px; border-color: #fca5a5 !important;">
                        <input class="form-check-input ms-1 gs-week-cb is-break" type="checkbox" value="${m.getTime()}" id="edit_gs_wk_break_${calWk}" style="cursor: pointer; border-color: #ef4444;">
                        <label class="form-check-label ms-2 fw-bold text-danger w-100" for="edit_gs_wk_break_${calWk}" style="font-size: 13.5px; cursor: pointer;">
                            Tuần Nghỉ Lễ <br><small class="text-danger fw-normal">(${format(m)} - ${format(s)})</small>
                        </label>
                    </div>`;
                } else {
                    weekHtml += `<div class="form-check border bg-white p-2 rounded shadow-sm d-flex align-items-center" style="width: calc(33.33% - 8px); min-width: 250px;">
                        <input class="form-check-input ms-1 gs-week-cb is-normal border-secondary" type="checkbox" value="${m.getTime()}" id="edit_gs_wk_${acadWk}" style="cursor: pointer;">
                        <label class="form-check-label ms-2 fw-bold text-dark w-100" for="edit_gs_wk_${acadWk}" style="font-size: 13.5px; cursor: pointer;">
                            Tuần ${acadWk} <br><small class="text-muted fw-normal">(${format(m)} - ${format(s)})</small>
                        </label>
                    </div>`;
                    acadWk++;
                }
                calWk++;
            }
        }
    }
    $('#gsWeeksContainer').html(weekHtml);

    let sDate = parseDateString(item.ngayBatDau);
    let eDate = parseDateString(item.ngayKetThuc);
    let hasCheckedWeek = false;
    let thuList = slots.length > 0 ? [...new Set(slots.map(s => s.thu))] : [2];

    if (sDate && eDate) {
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

    $('#groupStudyListModal').modal('hide');
    setTimeout(() => {
        $('#createGroupStudyModal').find('.modal-title').html('<i class="fa-solid fa-pen-to-square me-2 text-warning"></i>Chỉnh sửa Lịch Học Nhóm');
        $('#btnSaveGroupStudy').html('<i class="fa-solid fa-floppy-disk me-1"></i> Lưu thay đổi');
        $('#createGroupStudyModal').modal('show');
    }, 400);
};

window.saveGroupStudy = function() {
    let id = $('#gsId').val().trim();
    let mon = $('#gsMon').val().trim();
    let slot = $('#gsSlot').val();

    if (!mon || !slot) {
        alert("Vui lòng nhập đầy đủ Chủ đề môn học và Giới hạn số người!");
        return;
    }

    // Gom tất cả các thứ / buổi hẹn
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
        $('#gsId').val(''); // Xóa sạch ID sau khi lưu xong
        btn.html(originText).prop('disabled', false);
        $('#createGroupStudyModal').modal('hide');
        loadThoiGianBieu();
        setTimeout(() => openGroupStudyListModal(), 400);
    }, function() {
        alert("Lỗi máy chủ!"); btn.html(originText).prop('disabled', false);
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

// 2. Hàm được gọi khi sinh viên bấm "Xác nhận Đăng ký" trên Modal
window.confirmGroupStudyReg = function() {
    let id = $('#gsRegTargetId').val();
    let note = $('#gsRegNoteInput').val().trim();
    
    $('#groupStudyNoteModal').modal('hide'); // Đóng khung nhập liệu
    executeGroupStudyAction(id, 'register', note); // Gửi dữ liệu đi
};

// 3. Hàm xử lý API gửi dữ liệu lên Google Sheets
function executeGroupStudyAction(id, actionType, note) {
    let btn = $(window.currentRegBtnElement);
    let originText = btn.html();
    
    // Khóa nút và hiện hiệu ứng xoay
    btn.closest('tr').find('button').prop('disabled', true);
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý...');

    // Gửi data lên máy chủ
    postToGAS({ 
        action: "toggleGroupStudyReg", 
        id: id, 
        mssv: currentUser.mssv, 
        type: actionType, 
        note: note 
    }, function(res) {
        alert(res); 
        loadGroupStudyList(); 
        loadThoiGianBieu();   
    }, function() {
        alert("Lỗi máy chủ! Vui lòng thử lại.");
        btn.html(originText);
        btn.closest('tr').find('button').prop('disabled', false); 
    });
}

window.deleteGroupStudy = function(id) {
    if (!confirm("Bạn có chắc chắn muốn xóa lịch học nhóm này?")) return;
    postToGAS({ action: "deleteGroupStudy", id: id, mssv: currentUser.mssv }, function(res) {
        alert(res); 
        loadGroupStudyList();
        loadThoiGianBieu();
    });
};

$(document).ready(function() {
    // Tải trước dữ liệu Nhóm học tập / Đặt lịch hẹn ngầm ở background
    setTimeout(function() {
        postToGAS({ action: "getGroupStudy" }, function(res) {
            let data = typeof res === 'string' ? JSON.parse(res) : res;
            window.groupStudyCache = data;
        }, function() {}); // Im lặng nếu lỗi để không làm phiền người dùng
    }, 4000); // Chờ 4 giây sau khi web khởi động xong mới bắt đầu kéo
});

// Chọn màu nhanh & tự động đổi màu cho modal Đặt lịch hẹn (#createGroupStudyModal)
window.pickGsPresetColor = function(hexColor) {
    $('#gsColor').val(hexColor);
    $('.gs-color-btn').css('box-shadow', 'none');
    $(`.gs-color-btn[data-color="${hexColor.toLowerCase()}"]`).css('box-shadow', '0 0 0 2px #0f4c81');
};

// Tự động đổi màu khi gõ vào Cơ sở/Hình thức, Chủ đề hoặc Phòng/Link Meet
$(document).on('input', '#gsHinhThuc, #gsMon, #gsPhong', function() {
    let combinedText = ($('#gsHinhThuc').val() || '') + ' ' + ($('#gsMon').val() || '') + ' ' + ($('#gsPhong').val() || '');
    let matchedColor = detectSmartTkbColor(combinedText);
    if (matchedColor) {
        pickGsPresetColor(matchedColor);
    }
});

// Đồng bộ vòng viền khi tự chọn màu thủ công bằng bảng màu #gsColor
$(document).on('input change', '#gsColor', function() {
    let val = ($(this).val() || '').toLowerCase();
    $('.gs-color-btn').css('box-shadow', 'none');
    $(`.gs-color-btn[data-color="${val}"]`).css('box-shadow', '0 0 0 2px #0f4c81');
});
