// =========================================================================
// TRANGWEB/modules/tkb_form.js — FORM THÊM / SỬA / XÓA LỊCH CÁ NHÂN, NHIỀU CA & KÉO THẢ CHỌN TIẾT
// =========================================================================

function addPendingUTkb() {
    let mon = $('.modal.show #uTkbMon').val() || $('#uTkbMon').val(); mon = mon.trim();
    let maHP = $('#uTkbMaHP').val().trim();
    let hinhThuc = $('#uTkbHinhThuc').val().trim(); let link = $('#uTkbLink').val().trim();
    let phong = $('#uTkbPhong').val().trim(); let gv = $('#uTkbGV').val().trim(); let color = $('#uTkbColor').val();

    if (!mon) { alert("Vui lòng nhập Tên học phần/Môn tự học!"); return; }

    let isWeekMode = $('#modeWeek').is(':checked'); 
    let isValid = true;
    let addedCount = 0;

    // Duyệt qua tất cả các hàng ca học được sinh ra trong Form
    $('.tkb-time-slot').each(function() {
        let thuRaw = $(this).find('.slot-thu').val().toString().trim();
        if (!thuRaw) return; // Bỏ qua nếu dòng này để trống
        
        let thuArray = thuRaw.split(',').map(x => parseInt(x.trim())).filter(x => !isNaN(x) && x >= 2 && x <= 8);
        if (thuArray.length === 0) { alert("Thứ học không hợp lệ (Phải từ 2 đến 8). VD: 2, 4"); isValid = false; return false; }
        
        let tietBd = parseInt($(this).find('.slot-tiet').val()); 
        let soTiet = parseInt($(this).find('.slot-sotiet').val());
        let thoiGian = $(this).find('.slot-thoigian').val().trim();

        if (!tietBd || !soTiet) { alert("Vui lòng nhập Tiết Bắt đầu và Số tiết cho tất cả các ca!"); isValid = false; return false; }

        for (let thu of thuArray) {
            let ngayBatDau = "", ngayKetThuc = "", ngayNgoaiLe = "", scopeDisplay = "", selectedWeekMs = [];

            if (isWeekMode) {
                let selectedDates = [];
                $('.utkb-week-cb:checked').each(function() {
                    let weekStartMs = parseInt($(this).val()); selectedWeekMs.push(weekStartMs);
                    let d = new Date(weekStartMs); d.setDate(d.getDate() + (thu - 2)); selectedDates.push(d);
                });
                if (selectedDates.length === 0) { alert("Vui lòng tick chọn ít nhất 1 tuần!"); isValid = false; return false; }
                selectedDates.sort((a,b) => a.getTime() - b.getTime());
                ngayBatDau = formatDateDDMMYYYY(selectedDates[0]); ngayKetThuc = formatDateDDMMYYYY(selectedDates[selectedDates.length - 1]);
                
                let ngayNgoaiLeArr = []; 
                // TẠO MẢNG CHUỖI DD/MM/YYYY ĐỂ SO SÁNH CHÍNH XÁC TUYỆT ĐỐI
                let selectedDateStrs = selectedDates.map(d => formatDateDDMMYYYY(d)); 
                let curr = new Date(selectedDates[0]);
                
                while (curr <= selectedDates[selectedDates.length - 1]) {
                    let dStr = formatDateDDMMYYYY(curr);
                    if (!selectedDateStrs.includes(dStr)) { // Không nằm trong các tuần được tick -> Là ngày nghỉ
                        ngayNgoaiLeArr.push(dStr); 
                    }
                    curr.setDate(curr.getDate() + 7);
                }
                ngayNgoaiLe = ngayNgoaiLeArr.join(', ');
                scopeDisplay = `<div class="d-flex flex-column align-items-center"><span class="badge bg-success mb-1 shadow-sm" style="font-size: 12px;">${selectedDates.length} tuần</span><small class="text-muted fw-bold">Từ ${ngayBatDau} <br>Đến ${ngayKetThuc}</small></div>`;
            } else {
                ngayBatDau = $('#uTkbNgayBD').val().trim(); ngayKetThuc = $('#uTkbNgayKT').val().trim(); ngayNgoaiLe = $('#uTkbNgoaiLe').val().trim();
                let displayStr = (ngayBatDau && ngayKetThuc && ngayBatDau !== ngayKetThuc) ? `Từ ${ngayBatDau} <br>Đến ${ngayKetThuc}` : (ngayBatDau || "Không rõ");
                scopeDisplay = `<div class="d-flex flex-column align-items-center"><span class="badge bg-primary mb-1 shadow-sm" style="font-size: 12px;">Theo ngày</span><small class="text-muted fw-bold">${displayStr}</small></div>`;
            }

            let newStartDate = parseDateString(ngayBatDau); 
            let newEndDate = parseDateString(ngayKetThuc);
            let newExceptions = ngayNgoaiLe.split(',').map(d => d.trim());

            let tietKt = tietBd + soTiet - 1;
            let isOverlap = false;
            let overlapCourseName = "";

            const checkOverlapWith = (course) => {
                if (!course.mon) return false;
                if (course.thu === thu) {
                    let existingTietBd = parseInt(course.tietBd);
                    let existingTietKt = existingTietBd + parseInt(course.soTiet || 1) - 1;

                    if (Math.max(tietBd, existingTietBd) <= Math.min(tietKt, existingTietKt)) {
                        let isChecking = mon.toLowerCase().includes("kiểm tra"); 
                        let isExistingChecking = course.mon.toLowerCase().includes("kiểm tra");
                        if (isChecking !== isExistingChecking && getBaseSubjectName(mon) === getBaseSubjectName(course.mon)) return false; 
                        
                        let isDateOverlap = true;
                        if (newStartDate && newEndDate && course.ngayBatDau && course.ngayKetThuc) {
                            let exStartDate = parseDateString(course.ngayBatDau); 
                            let exEndDate = parseDateString(course.ngayKetThuc);
                            if (exStartDate && exEndDate) {
                                let d = new Date(Math.max(newStartDate.getTime(), exStartDate.getTime())); 
                                let end = new Date(Math.min(newEndDate.getTime(), exEndDate.getTime()));
                                
                                if (d > end) {
                                    isDateOverlap = false;
                                } else {
                                    let exExceptions = (course.ngayNgoaiLe || "").split(',').map(d => d.trim());
                                    let foundOverlap = false;
                                    while (d <= end) {
                                        if (d.getDay() === (thu === 8 ? 0 : thu - 1)) {
                                            let dateStr = formatDateDDMMYYYY(d);
                                            if (!newExceptions.includes(dateStr) && !exExceptions.includes(dateStr)) { foundOverlap = true; break; }
                                        }
                                        d.setDate(d.getDate() + 1);
                                    }
                                    isDateOverlap = foundOverlap;
                                }
                            }
                        }
                        if (isDateOverlap) { overlapCourseName = course.mon; return true; }
                    }
                }
                return false;
            };

            for (let c of globalTkbData) { if(checkOverlapWith(c)) { isOverlap = true; break; } }
            if (!isOverlap) { for (let c of pendingTkbSchedules) { if(checkOverlapWith(c)) { isOverlap = true; break; } } }

            if (isOverlap) {
                let thuText = thu === 8 ? "Chủ nhật" : "Thứ " + thu;
                let forceAdd = confirm(`Lịch học đang bị cấn tiết với môn "${overlapCourseName}" vào ${thuText}.\nBạn có chắc muốn ép đưa vào danh sách chờ?`);
                if (!forceAdd) continue;
            }

            let finalHinhThuc = hinhThuc; if (link) finalHinhThuc += " " + link;
            let cleanHinhThuc = finalHinhThuc.replace(/#[a-zA-Z0-9_]+/g, '').trim();
            finalHinhThuc = maHP !== "" ? cleanHinhThuc + " #" + maHP : cleanHinhThuc;

            pendingTkbSchedules.push({
                maHP: maHP, mon: mon, thu: thu, tietBd: tietBd, soTiet: soTiet, thoiGian: thoiGian, hinhThuc: finalHinhThuc, phong: phong,
                gv: gv, color: color, ngayBatDau: ngayBatDau, ngayKetThuc: ngayKetThuc, ngayNgoaiLe: ngayNgoaiLe, scopeDisplay: scopeDisplay, isWeekMode: isWeekMode, selectedWeekMs: selectedWeekMs,
		loaiLich: $('#uTkbLoaiLich').val() || 'Lịch học trong trường',
                overlapWarning: isOverlap ? overlapCourseName : ""
            });
            addedCount++;
        }
    });

    if (!isValid) return;
    if (addedCount === 0) { alert("Vui lòng khai báo ít nhất 1 ca học!"); return; }

    // Xóa các hàng thừa và reset về hàng gốc
    $('#tkbTimeSlotsContainer .tkb-time-slot:not(#firstTkbSlot)').remove();
    $('#uTkbMon, #uTkbThu, #uTkbTiet, #uTkbThoiGian').val(''); 

    $('#btnAddPendingUTkb').html('<i class="fa-solid fa-check me-1"></i> Đã thêm vào danh sách chờ').removeClass('text-white').css('background-color', '').addClass('btn-warning text-dark');
    renderPendingUTkb();
    
    setTimeout(() => {
        $('#btnAddPendingUTkb').html('<i class="fa-solid fa-plus me-1"></i> Thêm vào danh sách chờ lưu').removeClass('btn-warning text-dark').addClass('text-white').css('background-color', '#8b5cf6');
    }, 2000);
}

window.addTkbTimeSlot = function() {
    let slotId = 'slot_' + Math.random().toString(36).substr(2, 9);
    let html = `
    <div class="row g-2 align-items-end tkb-time-slot mt-2 border-top pt-3" id="${slotId}">
        <div class="col-md-2">
            <input type="text" class="form-control fw-bold slot-thu" placeholder="VD: 2, 4">
        </div>
        <div class="col-md-2">
            <input type="number" class="form-control fw-bold slot-tiet" min="1" max="15" placeholder="Tiết BĐ">
        </div>
        <div class="col-md-2">
            <input type="number" class="form-control fw-bold slot-sotiet" min="1" max="5" value="3" placeholder="Số tiết">
        </div>
        <div class="col-md-4">
            <input type="text" class="form-control slot-thoigian" placeholder="Giờ học">
        </div>
        <div class="col-md-2 text-end">
            <button type="button" class="btn btn-sm btn-outline-danger px-3 py-1 shadow-sm w-100 fw-bold" onclick="$('#${slotId}').remove()"><i class="fa-solid fa-xmark"></i> Xóa ca này</button>
        </div>
    </div>`;
    $('#tkbTimeSlotsContainer').append(html);
};

function submitEventScope(scope) {
    $('#eventScopeModal').modal('hide');
    pendingEventAction.scope = scope;
    
    let eventDate = new Date(currentSelectedMonday);

    // Xây dựng hàm ép định dạng tĩnh: Ngày/Tháng/Năm (DD/MM/YYYY)
    const formatExactDDMMYYYY = (dateObj) => {
        let d = String(dateObj.getDate()).padStart(2, '0');
        let m = String(dateObj.getMonth() + 1).padStart(2, '0');
        let y = dateObj.getFullYear();
        return `${d}/${m}/${y}`;
    };

    if (scope === 'single' || scope === 'future') {
        // Tính toán ngày chính xác của sự kiện dựa vào "thu" của sự kiện đó
        let dayDiff = pendingEventAction.thu - 2; 
        eventDate.setDate(eventDate.getDate() + dayDiff);
        
        // Gán ngày đã được ép chuẩn định dạng
        pendingEventAction.targetDate = formatExactDDMMYYYY(eventDate); 
    } else {
        pendingEventAction.targetDate = formatExactDDMMYYYY(currentSelectedMonday); 
    }

    if (pendingEventAction.type === 'edit') {
        executeSavePersonalTkb();
    } else if (pendingEventAction.type === 'delete') {
        executeDeletePersonalTkb();
    }
}

// ========================================================
// HỆ THỐNG JAVASCRIPT CHO MODAL GỘP (UNIFIED MODAL)
// ========================================================
let pendingTkbSchedules = [];

function toggleTkbTimeMode() {
    if ($('#modeWeek').is(':checked')) {
        $('#uTkbDateArea').addClass('d-none');
        $('#uTkbWeekArea').removeClass('d-none');
    } else {
        updateDateInputsFromWeeks('tkb'); // <--- Tự động điền khi chuyển chế độ
        $('#uTkbDateArea').removeClass('d-none');
        $('#uTkbWeekArea').addClass('d-none');
    }
}

function toggleAllUTkbWeeks() {
    // Chỉ đếm và tác động lên các tuần học bình thường (bỏ qua tuần nghỉ lễ)
    let normalWeeks = $('.utkb-week-cb.is-normal');
    let allChecked = normalWeeks.filter(':checked').length === normalWeeks.length;
    
    normalWeeks.prop('checked', !allChecked);
    // Tuần nghỉ lễ (.is-break) KHÔNG BỊ TÁC ĐỘNG bởi nút này
}

function openAddTkbModal(triggerAuthModal = false) {
   if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView("Thêm Lịch mới");
    if (triggerAuthModal) { $('#userAuthModal').modal('show'); return; }
    $('#uTkbModalTitle').html('<i class="fa-solid fa-calendar-plus me-2"></i>Thêm Lịch Học / Xếp giờ Tự học');
    $('#uTkbRowIndex').val(''); 
    $('#uTkbMaHP, #uTkbMon, #uTkbPhong, #uTkbThoiGian, #uTkbNgayBD, #uTkbNgayKT, #uTkbHinhThuc, #uTkbLink, #uTkbNgoaiLe').val('');
    $('#uTkbThu').val(''); $('#uTkbTiet').val(''); $('#uTkbSoTiet').val(''); $('#uTkbColor').val('#e0f2fe');
    $('#uTkbGV').val('');
$('#uTkbLoaiLich').val('Lịch học trong trường');
    $('#uTkbMaHP, #uTkbThu, #uTkbTiet, #uTkbSoTiet, #uTkbPhong, #uTkbThoiGian, #uTkbGV, #uTkbNgayBD, #uTkbNgayKT, #uTkbHinhThuc, #uTkbLink').prop('readonly', false).css('background-color', '#fff');
    $('#uTkbOverlapAlert').addClass('d-none');
    $('#uTkbTimeModeSelection, #uTkbPendingSection, #uTkbQuickBtns').removeClass('d-none');

    $('#modeWeek').prop('checked', true); // Thay đổi thành modeWeek
    toggleTkbTimeMode();
    $('#btnAddPendingUTkb').html('<i class="fa-solid fa-plus me-1"></i> Thêm vào danh sách chờ lưu').removeClass('btn-warning text-dark').addClass('text-white').css('background-color', '#8b5cf6');
    $('#btnSaveUnifiedTkb').html('<i class="fa-solid fa-floppy-disk me-1"></i> Lưu tất cả lên TKB').css('background-color', '#10b981');
    pendingTkbSchedules = []; renderPendingUTkb();

    let selectedNH = $('#namHocSelect').val(); let selectedHK = $('#hocKySelect').val();
    let config = globalConfigHK.find(item => item[0] === selectedNH && item[1] === selectedHK);
    let weekHtml = '';
    
    if (!config) {
        weekHtml = '<div class="text-danger small w-100 fw-bold"><i class="fa-solid fa-triangle-exclamation"></i> Vui lòng chọn Năm học và Học kỳ trên thanh công cụ.</div>';
        $('#modeWeek').prop('disabled', true);
    } else {
        $('#modeWeek').prop('disabled', false);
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
                    // CẬP NHẬT: Tuần nghỉ lễ (Hiển thị màu đỏ, bỏ tick mặc định, thêm class is-break)
                    weekHtml += `<div class="form-check border bg-light p-2 rounded shadow-sm d-flex align-items-center" style="width: calc(33.33% - 8px); min-width: 250px; border-color: #fca5a5 !important;">
                        <input class="form-check-input ms-1 utkb-week-cb is-break" type="checkbox" value="${m.getTime()}" id="utkb_wk_break_${calWk}" style="cursor: pointer; border-color: #ef4444;">
                        <label class="form-check-label ms-2 fw-bold text-danger w-100" for="utkb_wk_break_${calWk}" style="font-size: 13.5px; cursor: pointer;">
                            Tuần Nghỉ Lễ <br><small class="text-danger fw-normal">(${format(m)} - ${format(s)})</small>
                        </label>
                    </div>`;
                } else {
                    // Tuần học bình thường (Tự động tick, thêm class is-normal)
                    weekHtml += `<div class="form-check border bg-white p-2 rounded shadow-sm d-flex align-items-center" style="width: calc(33.33% - 8px); min-width: 250px;">
                        <input class="form-check-input ms-1 utkb-week-cb is-normal border-secondary" type="checkbox" value="${m.getTime()}" id="utkb_wk_${acadWk}" checked style="cursor: pointer;">
                        <label class="form-check-label ms-2 fw-bold text-dark w-100" for="utkb_wk_${acadWk}" style="font-size: 13.5px; cursor: pointer;">
                            Tuần ${acadWk} <br><small class="text-muted fw-normal">(${format(m)} - ${format(s)})</small>
                        </label>
                    </div>`;
                    acadWk++;
                }
                calWk++;
            }
        }
    }
    $('#uTkbWeeksContainer').html(weekHtml); 
    $('#unifiedTkbModal').modal('show');
}

function openEditTkbModal(sheetRowIndex) {
    let course = globalTkbData.find(c => String(c.sheetRowIndex) === String(sheetRowIndex)); 
    if (!course) return;
    
    $('#uTkbModalTitle').html('<i class="fa-solid fa-calendar-check me-2"></i>Chỉnh Sửa Lịch Học');
    $('#uTkbRowIndex').val(sheetRowIndex); 
    $('#uTkbMaHP').val(course.classId || ''); 
    $('#uTkbThu').val(course.thu); 
    $('#uTkbTiet').val(course.tietBd); 
    $('#uTkbSoTiet').val(course.soTiet);
    $('#uTkbMon').val(course.mon); 
    $('#uTkbPhong').val(course.phong); 
    $('#uTkbThoiGian').val(course.thoiGian);
    
    let rawHinhThuc = course.hinhThuc || ""; 
    let extLink = checkAndExtractUrl(rawHinhThuc); 
    let displayHT = rawHinhThuc;
    
    if (extLink) { displayHT = rawHinhThuc.replace(extLink, '').trim(); }
    $('#uTkbHinhThuc').val(displayHT.replace(/#[a-zA-Z0-9_]+/g, '').trim()); 
    $('#uTkbLink').val(extLink || ''); 
    $('#uTkbGV').val(course.gv); 
    $('#uTkbColor').val(course.color);
    $('#uTkbNgayBD').val(course.ngayBatDau); 
    $('#uTkbNgayKT').val(course.ngayKetThuc); 
    $('#uTkbNgoaiLe').val(course.ngayNgoaiLe); 
    $('#uTkbLoaiLich').val(course.loaiLichText || 'Lịch học trong trường');
    if (course.isSystem) {
        $('#uTkbMaHP, #uTkbThu, #uTkbTiet, #uTkbSoTiet, #uTkbPhong, #uTkbThoiGian, #uTkbGV, #uTkbNgayBD, #uTkbNgayKT, #uTkbHinhThuc, #uTkbLink').prop('readonly', true).css('background-color', '#e9ecef');
        $('#uTkbOverlapAlert').removeClass('d-none');
        $('#uTkbOverlapMessage').html('Học phần/Lịch hẹn hệ thống: Không thay đổi thời gian/phòng học... được, vui lòng admin hoặc người tạo ra lịch hẹn để chỉnh sửa');
    } else {
        $('#uTkbMaHP, #uTkbThu, #uTkbTiet, #uTkbSoTiet, #uTkbPhong, #uTkbThoiGian, #uTkbGV, #uTkbNgayBD, #uTkbNgayKT, #uTkbHinhThuc, #uTkbLink').prop('readonly', false).css('background-color', '#fff');
        $('#uTkbOverlapAlert').addClass('d-none');
    }
    
    $('#uTkbPendingSection, #uTkbQuickBtns').addClass('d-none');
    $('#uTkbTimeModeSelection').removeClass('d-none');

    let selectedNH = $('#namHocSelect').val(); 
    let selectedHK = $('#hocKySelect').val();
    let config = globalConfigHK.find(item => item[0] === selectedNH && item[1] === selectedHK);
    let weekHtml = '';

    if (!config) {
        weekHtml = '<div class="text-danger small w-100 fw-bold"><i class="fa-solid fa-triangle-exclamation"></i> Vui lòng chọn Năm học và Học kỳ trên thanh công cụ.</div>';
        $('#modeWeek').prop('disabled', true);
    } else {
        $('#modeWeek').prop('disabled', false);
        let confSDate = parseDateString(config[2]); 
        let numAcademicWeeks = parseInt(config[3]); 
        let breakWeeks = (config[4] || "").split(',').map(w => parseInt(w.trim())).filter(w => !isNaN(w));
        
        if (confSDate && numAcademicWeeks) {
            let startMon = getMondayOfDate(confSDate); 
            let acadWk = 1; 
            let calWk = 1; 
            let format = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
            
            while (acadWk <= numAcademicWeeks && calWk <= 52) {
                let m = new Date(startMon); m.setDate(m.getDate() + ((calWk - 1) * 7));
                let s = new Date(m); s.setDate(s.getDate() + 6); 
                
                if (breakWeeks.includes(calWk)) {
                    // CẬP NHẬT: Tuần nghỉ lễ (Hiển thị màu đỏ, class is-break)
                    weekHtml += `<div class="form-check border bg-light p-2 rounded shadow-sm d-flex align-items-center" style="width: calc(33.33% - 8px); min-width: 250px; border-color: #fca5a5 !important;">
                        <input class="form-check-input ms-1 utkb-week-cb is-break" type="checkbox" value="${m.getTime()}" id="edit_utkb_wk_break_${calWk}" style="cursor: pointer; border-color: #ef4444;">
                        <label class="form-check-label ms-2 fw-bold text-danger w-100" for="edit_utkb_wk_break_${calWk}" style="font-size: 13.5px; cursor: pointer;">
                            Tuần Nghỉ Lễ <br><small class="text-danger fw-normal">(${format(m)} - ${format(s)})</small>
                        </label>
                    </div>`;
                } else {
                    // Tuần học bình thường (class is-normal)
                    weekHtml += `<div class="form-check border bg-white p-2 rounded shadow-sm d-flex align-items-center" style="width: calc(33.33% - 8px); min-width: 250px;">
                        <input class="form-check-input ms-1 utkb-week-cb is-normal border-secondary" type="checkbox" value="${m.getTime()}" id="edit_utkb_wk_${acadWk}" style="cursor: pointer;">
                        <label class="form-check-label ms-2 fw-bold text-dark w-100" for="edit_utkb_wk_${acadWk}" style="font-size: 13.5px; cursor: pointer;">
                            Tuần ${acadWk} <br><small class="text-muted fw-normal">(${format(m)} - ${format(s)})</small>
                        </label>
                    </div>`;
                    acadWk++;
                }
                calWk++;
            }
        }
    }
    $('#uTkbWeeksContainer').html(weekHtml);

    let sDate = parseDateString(course.ngayBatDau);
    let eDate = parseDateString(course.ngayKetThuc);

    if (sDate && eDate) {
        $('#modeWeek').prop('checked', true); 
        toggleTkbTimeMode();
        
        let exceptions = (course.ngayNgoaiLe || "").split(',').map(d => d.trim());
        let hasCheckedWeek = false; 
        
        // Quét để phục hồi các tùy chọn đánh dấu Tuần
        $('.utkb-week-cb').each(function() {
            let weekStartMs = parseInt($(this).val());
            let classDate = new Date(weekStartMs);
            classDate.setDate(classDate.getDate() + (course.thu - 2)); 
            
            let formattedDate = formatDateDDMMYYYY(classDate);
            
            // Khôi phục check nếu: Nằm trong Range và KHÔNG dính ngày ngoại lệ
            // Nếu người dùng CHỦ ĐỘNG check tuần nghỉ lễ ở quá khứ, nó không vào exceptions -> sẽ được khôi phục tick bình thường
            if (classDate >= sDate && classDate <= eDate && !exceptions.includes(formattedDate)) {
                $(this).prop('checked', true);
                hasCheckedWeek = true;
            } else {
                $(this).prop('checked', false);
            }
        });

       if (!hasCheckedWeek) {
            // Thay '#modeDate' bằng '#modeWeek'
            $('#modeWeek').prop('checked', true); 
            toggleTkbTimeMode();
            
            if (course.ngayBatDau) {
                $('#uTkbNgayBD').val(course.ngayBatDau);
                $('#uTkbNgayKT').val(course.ngayKetThuc || course.ngayBatDau);
            }
        }

    } else {
        // Thay '#modeDate' bằng '#modeWeek'
        $('#modeWeek').prop('checked', true); 
        toggleTkbTimeMode();
        
        if (course.ngayBatDau) {
            $('#uTkbNgayBD').val(course.ngayBatDau);
            $('#uTkbNgayKT').val(course.ngayKetThuc || course.ngayBatDau);
        }
    }

    $('#btnSaveUnifiedTkb').html('<i class="fa-solid fa-floppy-disk me-1"></i> Lưu thông tin').css('background-color', '#0f4c81');
    $('#unifiedTkbModal').modal('show');
}

function renderPendingUTkb() {
    let tbody = $('#uTkbPendingTableBody');
    if (pendingTkbSchedules.length === 0) { tbody.html('<tr><td colspan="5" class="text-muted py-4">Chưa có môn nào được thêm.</td></tr>'); return; }
    
    let html = '';
    pendingTkbSchedules.forEach((s, idx) => {
        let thuTxt = s.thu === 8 ? "Chủ nhật" : `Thứ ${s.thu}`;
        
        // CSS Đổi màu hàng và cảnh báo nếu bị trùng
        let rowBg = s.overlapWarning ? 'background-color: #fff5f5;' : '';
        let hoverBg = s.overlapWarning ? '#ffe4e6' : '#f8fafc';
        let outBg = s.overlapWarning ? '#fff5f5' : '';
        
        // Gắn huy hiệu cảnh báo thẳng vào Tên Môn trong bảng
        let warningTag = s.overlapWarning ? `<div class="text-danger mt-1 fw-bold" style="font-size: 12px;"><i class="fa-solid fa-triangle-exclamation fa-fade me-1"></i> Cảnh báo trùng với: ${s.overlapWarning}</div>` : '';

        html += `<tr style="transition: background 0.2s; ${rowBg}" onmouseover="this.style.background='${hoverBg}'" onmouseout="this.style.background='${outBg}'">
                <td class="fw-bold text-primary align-middle">${s.mon} ${warningTag}</td>
                <td class="fw-bold text-secondary align-middle">${thuTxt} <br><small class="text-muted">(Tiết ${s.tietBd}-${s.tietBd + s.soTiet - 1})</small></td>
                <td class="align-middle">${s.scopeDisplay}</td>
                <td class="align-middle"><span class="fw-bold">${s.phong || '-'}</span><br><small class="text-muted">${s.hinhThuc.split('#')[0].trim() || '-'}</small></td>
                <td class="align-middle">
                    <div class="d-flex justify-content-center gap-2">
                        <button class="btn btn-sm btn-outline-warning py-1 px-2 fw-bold" onclick="editPendingUTkb(${idx})"><i class="fa-solid fa-pen"></i> Sửa</button>
                        <button class="btn btn-sm btn-outline-danger py-1 px-2 fw-bold" onclick="removePendingUTkb(${idx})"><i class="fa-solid fa-trash"></i> Xóa</button>
                    </div>
                </td>
            </tr>`;
    });
    tbody.html(html);
}

function editPendingUTkb(idx) {
    let s = pendingTkbSchedules[idx]; if (!s) return;
    $('#uTkbMaHP').val(s.maHP); $('#uTkbMon').val(s.mon); $('#uTkbThu').val(s.thu); $('#uTkbTiet').val(s.tietBd); $('#uTkbSoTiet').val(s.soTiet); $('#uTkbThoiGian').val(s.thoiGian);
    let rawHinhThuc = s.hinhThuc || ""; let extLink = checkAndExtractUrl(rawHinhThuc); let displayHT = rawHinhThuc;
    if (extLink) displayHT = rawHinhThuc.replace(extLink, '').trim();
    $('#uTkbHinhThuc').val(displayHT.replace(/#[a-zA-Z0-9_]+/g, '').trim()); $('#uTkbLink').val(extLink || ""); $('#uTkbPhong').val(s.phong); $('#uTkbGV').val(s.gv); $('#uTkbColor').val(s.color);
$('#uTkbLoaiLich').val(s.loaiLich || 'Lịch học trong trường');
    if (s.isWeekMode) {
        $('#modeWeek').prop('checked', true); toggleTkbTimeMode(); $('.utkb-week-cb').prop('checked', false); 
        if (s.selectedWeekMs && s.selectedWeekMs.length > 0) { s.selectedWeekMs.forEach(ms => { $(`.utkb-week-cb[value="${ms}"]`).prop('checked', true); }); }
    } else {
        $('#modeDate').prop('checked', true); toggleTkbTimeMode();
        $('#uTkbNgayBD').val(s.ngayBatDau); $('#uTkbNgayKT').val(s.ngayKetThuc); $('#uTkbNgoaiLe').val(s.ngayNgoaiLe);
    }
    pendingTkbSchedules.splice(idx, 1); renderPendingUTkb();
    $('#btnAddPendingUTkb').html('<i class="fa-solid fa-check me-1"></i> Cập nhật vào danh sách chờ').removeClass('text-white').css('background-color', '').addClass('btn-warning text-dark');
    $('#unifiedTkbModal .modal-body').animate({ scrollTop: 0 }, 300);
}

function removePendingUTkb(idx) { pendingTkbSchedules.splice(idx, 1); renderPendingUTkb(); }

function saveUnifiedTkb() {
    let targetRowIndex = $('#uTkbRowIndex').val().trim();
    if (targetRowIndex !== '') { promptSavePersonalTkb(); return; }
    
    let mon = $('.modal.show #uTkbMon').val() || $('#uTkbMon').val();
    if (mon && mon.trim() !== '') {
        if (confirm("Bạn đang gõ dở môn học trên khung, bạn có muốn đẩy nó vào danh sách chờ và lưu tất cả cùng lúc không?")) { addPendingUTkb(); } else { return; }
    }
    if (pendingTkbSchedules.length === 0) { alert("Danh sách đang chờ trống! Vui lòng điền thông tin và bấm 'Thêm vào danh sách chờ lưu' trước."); return; }

    let btn = $('#btnSaveUnifiedTkb'); let originalText = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-1"></i> Đang lưu...').prop('disabled', true);
    postToGAS({ action: "bulkAddTKBUser", mssv: currentUser.mssv, schedules: pendingTkbSchedules }, function(res) {
        alert(res); $('#unifiedTkbModal').modal('hide'); btn.html(originalText).prop('disabled', false);
        pendingTkbSchedules = []; loadThoiGianBieu(); 
    }, function() { alert("Lỗi kết nối máy chủ khi lưu khối lịch học!"); btn.html(originalText).prop('disabled', false); });
}

// Hàm phụ trợ kiểm tra xem sự kiện có diễn ra đúng 1 lần duy nhất hay không
function isSingleOccurrenceEvent(course) {
    if (!course) return true;
    
    // Nếu không có ngày bắt đầu hoặc ngày kết thúc -> xem như 1 lần
    if (!course.ngayBatDau || !course.ngayKetThuc) return true;
    
    // Nếu ngày bắt đầu trùng ngày kết thúc -> diễn ra đúng 1 ngày
    if (course.ngayBatDau.trim() === course.ngayKetThuc.trim()) return true;

    let sDate = parseDateString(course.ngayBatDau);
    let eDate = parseDateString(course.ngayKetThuc);
    
    if (sDate && eDate) {
        let skipDates = (course.ngayNgoaiLe || "").split(',').map(d => d.trim()).filter(Boolean);
        let targetDayOfWeek = course.thu === 8 ? 0 : course.thu - 1;
        let occurrenceCount = 0;
        let cur = new Date(sDate);

        // Đếm số buổi học thực tế trong khoảng thời gian (trừ ngày ngoại lệ)
        while (cur <= eDate) {
            if (cur.getDay() === targetDayOfWeek) {
                if (!skipDates.includes(formatDateDDMMYYYY(cur))) {
                    occurrenceCount++;
                }
            }
            // Nếu có từ 2 buổi trở lên thì dừng đếm ngay (đây là sự kiện lặp)
            if (occurrenceCount > 1) return false;
            cur.setDate(cur.getDate() + 1);
        }
        
        // Nếu đếm được <= 1 buổi thì là sự kiện diễn ra đúng 1 lần
        return occurrenceCount <= 1;
    }

    return true;
}

function promptSavePersonalTkb() {
    let targetRowIndex = $('#uTkbRowIndex').val().trim();
    if (targetRowIndex !== '') {
        let originalCourse = globalTkbData.find(c => String(c.sheetRowIndex) === targetRowIndex);
        let originalThu = originalCourse ? originalCourse.thu : (parseInt($('#uTkbThu').val()) || 2);
        
        // KIỂM TRA: Nếu sự kiện chỉ diễn ra đúng 1 lần -> Mặc định 'all' và lưu thẳng, không hiện bảng hỏi
        if (isSingleOccurrenceEvent(originalCourse)) {
            pendingEventAction = { type: 'edit', rowIndex: targetRowIndex, thu: originalThu, scope: 'all', targetDate: '' };
            executeSavePersonalTkb();
            return;
        }

        // Nếu là sự kiện lặp lại nhiều lần -> Hiện bảng hỏi phạm vi như bình thường
        pendingEventAction = { type: 'edit', rowIndex: targetRowIndex, thu: originalThu };
        $('#eventScopeModal').modal('show');
    } else {
        pendingEventAction = { type: 'edit', scope: 'all' }; 
        executeSavePersonalTkb();
    }
}

function executeSavePersonalTkb() {
    let targetRowIndex = $('#uTkbRowIndex').val().trim(); 
    let isEditMode = targetRowIndex !== '';
    
    // --- LẤY THỨ TỪ INPUT ---
    let thuRaw = $('#uTkbThu').val().toString().trim();
    let thuArray = thuRaw.split(',').map(x => parseInt(x.trim())).filter(x => !isNaN(x) && x >= 2 && x <= 8);
    if(thuArray.length === 0) { alert("Vui lòng nhập Thứ hợp lệ (2-8)!"); return; }
    
    // SỬA: Chỉ lấy thứ đầu tiên khi đang trong chế độ Edit
    let thuVal = thuArray[0]; 

    let tietBdVal = parseInt($('#uTkbTiet').val()); 
    let soTietVal = parseInt($('#uTkbSoTiet').val()); 
    let monVal = $('#uTkbMon').val().trim();
    let maHpVal = $('#uTkbMaHP').val().trim();

    let isWeekMode = $('#modeWeek').is(':checked');
    let ngayBdRaw = "", ngayKtRaw = "", finalNgoaiLe = "";
    
    if (isWeekMode) {
        let selectedDates = [];
        $('.utkb-week-cb:checked').each(function() {
            let weekStartMs = parseInt($(this).val()); 
            let d = new Date(weekStartMs); d.setDate(d.getDate() + (thuVal - 2)); selectedDates.push(d);
        });
        if (selectedDates.length === 0) { alert("Vui lòng tick chọn ít nhất 1 tuần!"); return; }
        selectedDates.sort((a,b) => a.getTime() - b.getTime());
        ngayBdRaw = formatDateDDMMYYYY(selectedDates[0]); 
        ngayKtRaw = formatDateDDMMYYYY(selectedDates[selectedDates.length - 1]);
        
        let existingExceptions = $('#uTkbNgoaiLe').val().split(',').map(d => d.trim()).filter(d => d !== "");
        let ngayNgoaiLeArr = [...existingExceptions]; 
        
        // TẠO MẢNG CHUỖI DD/MM/YYYY ĐỂ SO SÁNH
        let selectedDateStrs = selectedDates.map(d => formatDateDDMMYYYY(d));
        let curr = new Date(selectedDates[0]);
        
        while (curr <= selectedDates[selectedDates.length - 1]) {
            let dStr = formatDateDDMMYYYY(curr);
            if (!selectedDateStrs.includes(dStr)) {
                if (!ngayNgoaiLeArr.includes(dStr)) ngayNgoaiLeArr.push(dStr);
            }
            curr.setDate(curr.getDate() + 7);
        }
        finalNgoaiLe = ngayNgoaiLeArr.join(', ');
    } else {
        ngayBdRaw = $('#uTkbNgayBD').val().trim(); 
        ngayKtRaw = $('#uTkbNgayKT').val().trim();
        finalNgoaiLe = $('#uTkbNgoaiLe').val().trim();
    }
    
    if(!thuVal || !tietBdVal || !monVal) { alert("Vui lòng nhập đầy đủ Thứ, Tiết và Tên môn học!"); return; }
    let tietKtVal = tietBdVal + soTietVal - 1; 
    let isOverlap = false; 
    let overlapCourseName = "";
    let newStartDate = parseDateString(ngayBdRaw); 
    let newEndDate = parseDateString(ngayKtRaw);

    globalTkbData.forEach(course => {
        if (isEditMode && String(course.sheetRowIndex) === String(targetRowIndex)) return;
        if (!course.mon) return;
        if (course.thu === thuVal) {
            let isTietOverlap = Math.max(tietBdVal, course.tietBd) <= Math.min(tietKtVal, course.tietBd + course.soTiet - 1);
            if (isTietOverlap) {
                let isChecking = monVal.toLowerCase().includes("kiểm tra"); let isExistingChecking = course.mon.toLowerCase().includes("kiểm tra");
                if (isChecking !== isExistingChecking && getBaseSubjectName(monVal) === getBaseSubjectName(course.mon)) return; 
                
                let isDateOverlap = true;
                if (newStartDate && newEndDate && course.ngayBatDau && course.ngayKetThuc) {
                    let existingStartDate = parseDateString(course.ngayBatDau); let existingEndDate = parseDateString(course.ngayKetThuc);
                    let currentExceptions = $('#uTkbNgoaiLe').val().split(',').map(d => d.trim());
                    let existingExceptions = (course.ngayNgoaiLe || "").split(',').map(d => d.trim());
                    let d = new Date(Math.max(newStartDate, existingStartDate)); let end = new Date(Math.min(newEndDate, existingEndDate));
                    let foundOverlap = false;
                    while (d <= end) {
                        if (d.getDay() === (thuVal === 8 ? 0 : thuVal - 1)) {
                            let dateStr = formatDateDDMMYYYY(d);
                            if (!currentExceptions.includes(dateStr) && !existingExceptions.includes(dateStr)) { foundOverlap = true; break; }
                        }
                        d.setDate(d.getDate() + 1);
                    }
                    isDateOverlap = foundOverlap;
                }
                if (isDateOverlap) { isOverlap = true; overlapCourseName = course.mon; }
            }
        }
    });

    // --- ĐÃ THAY ĐỔI: HỎI XÁC NHẬN KHI TRÙNG LỊCH THAY VÌ CHẶN LƯU ---
    if (isOverlap) {
        let thuText = thuVal === 8 ? "Chủ nhật" : "Thứ " + thuVal;
        let forceAdd = confirm(`Hiện đang trùng lịch với môn "${overlapCourseName}" (${thuText}). Bạn có chắc chắn muốn chèn không?`);
        
        if (!forceAdd) {
            // Nếu người dùng chọn Cancel (Không chèn)
            $('#uTkbOverlapMessage').html(`<b>Lỗi:</b> Lịch bị trùng tiết với môn <b>"${overlapCourseName}"</b> (${thuText}). Vui lòng chọn thời gian khác.`);
            $('#uTkbOverlapAlert').removeClass('d-none');
            return; 
        } else {
            // Nếu người dùng chọn OK, ẩn dòng cảnh báo đỏ đi để lưu tiếp
            $('#uTkbOverlapAlert').addClass('d-none');
        }
    }

    let finalHinhThuc = $('#uTkbHinhThuc').val().trim(); 
    let linkVal = $('#uTkbLink').val().trim();
    if (linkVal) finalHinhThuc += " " + linkVal;

    let cleanHinhThuc = finalHinhThuc.replace(/#[a-zA-Z0-9_]+/g, '').trim();
    if (maHpVal !== "") {
        finalHinhThuc = cleanHinhThuc + " #" + maHpVal;
    } else {
        finalHinhThuc = cleanHinhThuc;
    }

    let pData = {
        action: isEditMode ? "editTKBUser" : "addTKBUser", 
        rowIndex: targetRowIndex, mssv: currentUser.mssv, thu: thuVal, tietBd: tietBdVal, soTiet: soTietVal, thoiGian: $('#uTkbThoiGian').val(), 
        hinhThuc: finalHinhThuc, mon: monVal, phong: $('#uTkbPhong').val(), gv: $('#uTkbGV').val(), color: $('#uTkbColor').val(),
        ngayBatDau: ngayBdRaw, ngayKetThuc: ngayKtRaw, ngayNgoaiLe: finalNgoaiLe,
        editScope: pendingEventAction.scope || "all", 
	loaiLich: $('#uTkbLoaiLich').val() || 'Lịch học trong trường',
        targetDate: pendingEventAction.targetDate || ""
    };

    let btn = $('#btnSaveUnifiedTkb'); btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý...').prop('disabled', true);
    postToGAS(pData, function(res) { 
        alert(res); $('#unifiedTkbModal').modal('hide'); btn.html('<i class="fa-solid fa-floppy-disk me-1"></i> Lưu thông tin').prop('disabled', false); 
        loadThoiGianBieu(); if($('#manageTkbListModal').is(':visible')) { $('#manageTkbListModal').modal('hide'); }
    }, function() { alert("Giao tiếp máy chủ thất bại!"); btn.html('<i class="fa-solid fa-floppy-disk me-1"></i> Lưu thông tin').prop('disabled', false); });
}

function promptDeletePersonalTkb(sheetRowIndex) {
    let course = globalTkbData.find(c => String(c.sheetRowIndex) === String(sheetRowIndex));
    if (course && course.isSystem) { alert("Khóa bảo mật: Bạn không thể xóa học phần đã được đồng bộ từ hệ thống Đào tạo."); return; }
    
    pendingEventAction = { type: 'delete', rowIndex: sheetRowIndex, thu: course.thu };
    $('#eventScopeModal').modal('show');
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
        alert(res); loadThoiGianBieu();
        if($('#manageTkbListModal').is(':visible')) { setTimeout(() => { openManageTkbListModal(); }, 600); }
    }, function() { alert("Lỗi khi kết nối yêu cầu xóa bỏ lịch!"); });
}

$('#tkbPersonalModal').on('show.bs.modal', function () { $('#tkbOverlapAlert').addClass('d-none'); });

window.autoFillThoiGian = function() {
    // Bộ từ điển ánh xạ thời gian theo tiết của trường
    const timeMapping = {
        1:  { start: "06:30", end: "07:20" },
        2:  { start: "07:20", end: "08:10" },
        3:  { start: "08:10", end: "09:00" },
        4:  { start: "09:10", end: "10:00" },
        5:  { start: "10:00", end: "10:50" },
        6:  { start: "10:50", end: "11:40" },
        7:  { start: "12:30", end: "13:20" },
        8:  { start: "13:20", end: "14:10" },
        9:  { start: "14:10", end: "15:00" },
        10: { start: "15:10", end: "16:00" },
        11: { start: "16:00", end: "16:50" },
        12: { start: "16:50", end: "17:40" },
        13: { start: "17:40", end: "18:30" },
        14: { start: "18:30", end: "19:20" },
        15: { start: "19:20", end: "20:10" },
        16: { start: "20:20", end: "21:10" }
    };

    let filledCount = 0;

    // Lặp qua tất cả các hàng ca học đang có trên form
    $('.tkb-time-slot').each(function() {
        let tietBd = parseInt($(this).find('.slot-tiet').val());
        let soTiet = parseInt($(this).find('.slot-sotiet').val());

        // Kiểm tra dữ liệu đầu vào hợp lệ
        if (!isNaN(tietBd) && !isNaN(soTiet) && tietBd >= 1 && soTiet >= 1) {
            let tietKt = tietBd + soTiet - 1; // Tính tiết kết thúc

            // Lấy giờ bắt đầu của tiết đầu, và giờ kết thúc của tiết cuối
            if (timeMapping[tietBd] && timeMapping[tietKt]) {
                let startTime = timeMapping[tietBd].start;
                let endTime = timeMapping[tietKt].end;
                
                // Ghi vào ô Giờ học
                $(this).find('.slot-thoigian').val(`${startTime}-${endTime}`);
                filledCount++;
            }
        }
    });

    // Thông báo cho người dùng
    if (filledCount > 0) {
        // Tùy chọn: Dùng hàm alert custom có sẵn của bạn để thông báo góc màn hình
        if (typeof alert === 'function') {
            alert(`Đã tự động điền giờ cho ${filledCount} ca học!`);
        }
    } else {
        alert("Vui lòng nhập 'Tiết Bắt đầu' và 'Số tiết' trước khi tự điền giờ!");
    }
};

window.addPrefixToCourseName = function(prefix) {
    let input = $('#uTkbMon');
    let currentVal = input.val().trim();
    
    // Mảng chứa các tiền tố để kiểm tra và xóa nếu người dùng bấm đổi nút khác
    let prefixes = [
        "Kiểm tra Giữa học phần - ", 
        "Kiểm tra Kết thúc học phần - ", 
        "Kiểm tra Quá trình - ", 
        "Tự học - "
    ];
    
    // Xóa tiền tố cũ (nếu có) khỏi chuỗi hiện tại
    for (let p of prefixes) {
        if (currentVal.startsWith(p)) {
            currentVal = currentVal.substring(p.length).trim();
            break; 
        }
    }
    
    // Gắn tiền tố mới vào
    if (currentVal === "") {
        input.val(prefix + " - ");
    } else {
        input.val(prefix + " - " + currentVal);
    }
    
    // Đưa con trỏ chuột về lại ô nhập để người dùng gõ tiếp
    input.focus();
};

// =========================================================================
// TÍNH NĂNG: ĐÈ & KÉO CHUỘT CHỌN TIẾT TRÊN TKB -> TỰ MỞ BẢNG THÊM LỊCH MỚI
// =========================================================================
(function initTkbDragToAdd() {
    // 1. Chèn CSS hiệu ứng bôi chọn ô
    if (!document.getElementById('tkbDragSelectStyle')) {
        $('<style id="tkbDragSelectStyle">').text(`
            #tkb-body td.tkb-empty-cell {
                cursor: cell;
                transition: background-color 0.1s ease;
                position: relative;
            }
            #tkb-body td.tkb-empty-cell:hover {
                background-color: #f0f9ff;
            }
            #tkb-body.tkb-is-dragging {
                user-select: none;
                -webkit-user-select: none;
            }
            #tkb-body td.tkb-empty-cell.tkb-drag-selecting {
                background-color: #bae6fd !important;
                box-shadow: inset 0 0 0 1.5px #0284c7;
            }
            .tkb-drag-badge {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: #0f4c81;
                color: #ffffff;
                font-size: 11px;
                font-weight: 700;
                padding: 2px 8px;
                border-radius: 50px;
                white-space: nowrap;
                pointer-events: none;
                z-index: 15;
                box-shadow: 0 2px 6px rgba(15, 76, 129, 0.3);
            }
        `).appendTo('head');
    }

    const tietTimeMap = {
        1:  { start: "06:30", end: "07:20" },
        2:  { start: "07:20", end: "08:10" },
        3:  { start: "08:10", end: "09:00" },
        4:  { start: "09:10", end: "10:00" },
        5:  { start: "10:00", end: "10:50" },
        6:  { start: "10:50", end: "11:40" },
        7:  { start: "12:30", end: "13:20" },
        8:  { start: "13:20", end: "14:10" },
        9:  { start: "14:10", end: "15:00" },
        10: { start: "15:10", end: "16:00" },
        11: { start: "16:00", end: "16:50" },
        12: { start: "16:50", end: "17:40" },
        13: { start: "17:40", end: "18:30" },
        14: { start: "18:30", end: "19:20" },
        15: { start: "19:20", end: "20:10" },
        16: { start: "20:20", end: "21:10" }
    };

    let isDragging = false;
    let dragThu = null;
    let startTiet = null;
    let endTiet = null;

    function renderDragHighlight() {
        $('#tkb-body td.tkb-empty-cell').removeClass('tkb-drag-selecting');
        $('#tkb-body .tkb-drag-badge').remove();

        if (!isDragging || !dragThu || !startTiet || !endTiet) return;

        let minT = Math.min(startTiet, endTiet);
        let maxT = Math.max(startTiet, endTiet);
        let soTiet = maxT - minT + 1;
        let thuLabel = dragThu === 8 ? 'CN' : `T${dragThu}`;
        let badgeText = minT === maxT
            ? `${thuLabel} • Tiết ${minT}`
            : `${thuLabel} • Tiết ${minT}-${maxT} (${soTiet}t)`;

        for (let t = minT; t <= maxT; t++) {
            let cell = $(`#tkb-body td.tkb-empty-cell[data-thu="${dragThu}"][data-tiet="${t}"]`);
            if (cell.length) {
                cell.addClass('tkb-drag-selecting');
                if (t === minT) {
                    cell.append(`<span class="tkb-drag-badge">${badgeText}</span>`);
                }
            }
        }
    }

    function clearDragState() {
        isDragging = false;
        dragThu = null;
        startTiet = null;
        endTiet = null;
        $('#tkb-body').removeClass('tkb-is-dragging');
        $('#tkb-body td.tkb-empty-cell').removeClass('tkb-drag-selecting');
        $('#tkb-body .tkb-drag-badge').remove();
    }

    // Nhấn giữ chuột trái trên ô trống
    $(document).on('mousedown', '#tkb-body td.tkb-empty-cell', function(e) {
        if (e.which !== 1) return; // Chỉ nhận chuột trái
        if (!currentUser || currentUser.isGuest) return;

        e.preventDefault();
        isDragging = true;
        dragThu = parseInt($(this).attr('data-thu'), 10);
        startTiet = parseInt($(this).attr('data-tiet'), 10);
        endTiet = startTiet;

        $('#tkb-body').addClass('tkb-is-dragging');
        renderDragHighlight();
    });

    // Di chuột qua các hàng khác để kéo rộng vùng tiết (vẫn khóa theo đúng Thứ ban đầu)
    $(document).on('mouseenter', '#tkb-body tr[data-tiet] td', function() {
        if (!isDragging) return;
        let rowTiet = parseInt($(this).closest('tr').attr('data-tiet'), 10);
        if (!isNaN(rowTiet) && rowTiet !== endTiet) {
            endTiet = rowTiet;
            renderDragHighlight();
        }
    });

    // Thả chuột -> Mở bảng Thêm lịch mới & điền sẵn thông tin
    $(document).on('mouseup', function() {
        if (!isDragging) return;

        let chosenThu = dragThu;
        let minTiet = Math.min(startTiet, endTiet);
        let maxTiet = Math.max(startTiet, endTiet);
        let soTiet = maxTiet - minTiet + 1;

        clearDragState();

        // Mở bảng Thêm lịch mới
        openAddTkbModal(false);

        // Xóa các ca phụ thừa (nếu lần trước còn sót) và điền sẵn dữ liệu vừa kéo
        $('#tkbTimeSlotsContainer .tkb-time-slot:not(#firstTkbSlot)').remove();
        $('#uTkbThu').val(chosenThu);
        $('#uTkbTiet').val(minTiet);
        $('#uTkbSoTiet').val(soTiet);

        // Tự động điền luôn Giờ học tương ứng
        if (tietTimeMap[minTiet] && tietTimeMap[maxTiet]) {
            $('#uTkbThoiGian').val(`${tietTimeMap[minTiet].start}-${tietTimeMap[maxTiet].end}`);
        }

        // Tự khớp phân loại lịch nếu đang xem bộ lọc "Cá nhân"
       if (window.currentTkbTypeFilter === 'canhan') {
    $('#uTkbLoaiLich').val('Lịch cá nhân').trigger('change');
} else {
    $('#uTkbLoaiLich').val('Lịch học trong trường').trigger('change');
}

        // Đưa con trỏ vào ô nhập Tên học phần
        setTimeout(() => $('#uTkbMon').focus(), 350);
    });
})();

// Tự động đổi màu nền khi chuyển Phân loại lịch (vẫn cho phép người dùng tự đổi màu khác)
$(document).on('change', '#uTkbLoaiLich', function() {
    if ($(this).val() === 'Lịch cá nhân') {
        $('#uTkbColor').val('#fef9c3'); // Màu vàng (CV. Lê Thị Riêng / NTD Phú Thọ)
    } else {
        $('#uTkbColor').val('#e0f2fe'); // Màu xanh mặc định (Lịch học trong trường)
    }
});

// =========================================================================
// CHỌN MÀU NHANH THEO CƠ SỞ & TỰ ĐỘNG ĐỔI MÀU THÔNG MINH THEO TỪ KHÓA
// =========================================================================
window.pickTkbPresetColor = function(hexColor) {
    $('#uTkbColor').val(hexColor);
    $('.tkb-color-btn').css('box-shadow', 'none');
    $(`.tkb-color-btn[data-color="${hexColor}"]`).css('box-shadow', '0 0 0 2px #0f4c81');
};

// Tự động đổi màu khi gõ vào ô Cơ sở/Hình thức hoặc Tên học phần
$(document).on('input', '#uTkbHinhThuc, #uTkbMon', function() {
    let combinedText = ($('#uTkbHinhThuc').val() || '') + ' ' + ($('#uTkbMon').val() || '');
    let matchedColor = detectSmartTkbColor(combinedText);
    if (matchedColor) {
        pickTkbPresetColor(matchedColor);
    }
});

// Đồng bộ vòng viền khi người dùng tự chọn màu thủ công bằng bảng màu
$(document).on('input change', '#uTkbColor', function() {
    let val = ($(this).val() || '').toLowerCase();
    $('.tkb-color-btn').css('box-shadow', 'none');
    $(`.tkb-color-btn[data-color="${val}"]`).css('box-shadow', '0 0 0 2px #0f4c81');
});
