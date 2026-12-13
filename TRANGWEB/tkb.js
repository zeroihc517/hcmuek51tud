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

function loadDeadlines() {
    $('#deadlineBox').removeClass('d-none');
    $('#deadline-container').html('<div class="w-100 text-center text-muted" style="grid-column: 1/-1"><i class="fa-solid fa-spinner fa-spin me-2"></i> Đang tải dữ liệu Deadline...</div>');

    $.ajax({
        url: SCRIPT_URL + "?action=getDeadlinesUser&mssv=" + currentUser.mssv + "&_=" + new Date().getTime(),
        method: "GET", dataType: "json", cache: false,
        success: function(data) {
            globalDeadlineData = data.map(r => {
                let rIndex = r[8];
                let actualRowIndex = -1;
                let isSystemFlag = false;

                if (typeof rIndex === 'string' && rIndex.startsWith('SYS_')) {
                    isSystemFlag = true;
                    actualRowIndex = rIndex; 
                } else {
                    actualRowIndex = parseInt(rIndex) || -1;
                }

                return {
                    title: r[1], duration: r[2], tag: r[3], icon: r[4], emoji: r[5],
                    dateStart: r[6] || "", dateEnd: r[7] || "", 
                    sheetRowIndex: actualRowIndex, isSystem: isSystemFlag
                };
            });
            renderDeadlines(); 
        },
        error: function() {
            $('#deadline-container').html('<div class="w-100 text-center text-danger" style="grid-column: 1/-1">Lỗi khi tải Deadline!</div>');
        }
    });
}

function renderDeadlines() {
    const container = document.getElementById('deadline-container');
    if (!container) return;
    
    let selectedNH = $('#namHocSelect').val(); 
    let selectedHK = $('#hocKySelect').val();
    let selectedWeekVal = $('#weekSelect').val();

    let startMonTime = null; 
    let endSunTime = null;
    const getTimeFast = (dateStr) => { let d = parseDateString(dateStr); return d ? d.getTime() : null; };

    if (selectedWeekVal && selectedWeekVal !== "") {
        let weekStart = new Date(currentSelectedMonday); weekStart.setHours(0,0,0,0);
        let weekEnd = new Date(weekStart); weekEnd.setDate(weekStart.getDate() + 6); weekEnd.setHours(23,59,59,999);
        startMonTime = weekStart.getTime();
        endSunTime = weekEnd.getTime();
    } else if (selectedNH && selectedHK) {
        let config = globalConfigHK.find(item => item[0] === selectedNH && item[1] === selectedHK);
        if (config) {
            let sDate = parseDateString(config[2]); let numAcademicWeeks = parseInt(config[3]); let breakWeeks = (config[4] || "").split(',').map(w => parseInt(w.trim())).filter(w => !isNaN(w));
            if (sDate && numAcademicWeeks) {
                let startMon = getMondayOfDate(sDate); startMonTime = startMon.getTime();
                let acadWk = 1; let calWk = 1;
                while (acadWk <= numAcademicWeeks && calWk <= 52) { 
                    if (!breakWeeks.includes(calWk)) { acadWk++; } 
                    calWk++; 
                }
                let endSun = new Date(startMon); endSun.setDate(endSun.getDate() + ((calWk - 1) * 7) - 1); endSun.setHours(23, 59, 59, 999); endSunTime = endSun.getTime();
            }
        }
    }

    let virtualDeadlines = [];
    if (typeof globalTkbData !== 'undefined') {
        globalTkbData.forEach(c => {
	            if ((c.hinhThuc || '').toUpperCase().includes('VLE')) {
                let durationStr = (c.ngayBatDau && c.ngayKetThuc && c.ngayBatDau !== c.ngayKetThuc) ? 
                                  `Từ ${c.ngayBatDau} đến ${c.ngayKetThuc}` : (c.ngayBatDau || "Chưa rõ");
                virtualDeadlines.push({
                    title: c.mon, duration: durationStr, tag: c.hinhThuc, icon: "primary", emoji: "🌐",
                    dateStart: c.ngayBatDau || "", dateEnd: c.ngayKetThuc || "", sheetRowIndex: c.sheetRowIndex,
                    isSystem: c.isSystem, isVirtualVLE: true 
                });
            }
        });
    }
    let combinedDeadlineData = [...globalDeadlineData, ...virtualDeadlines];

    let filtered = combinedDeadlineData.filter(d => {
        if (d.isVirtualVLE && (!d.dateStart || !d.dateEnd)) return true;
        if (!startMonTime || !endSunTime) return true;
        let sDate = getTimeFast(d.dateStart); let eDate = getTimeFast(d.dateEnd);
        if (!sDate && !eDate) return true; 
        if (sDate && eDate) return sDate <= endSunTime && eDate >= startMonTime;
        if (sDate) return sDate <= endSunTime;
        if (eDate) return eDate >= startMonTime;
        return true;
    });

    if (filtered.length === 0) {
        let emptyMsg = (selectedNH && selectedHK) ? `Không có Deadline nào trong ${selectedHK} (${selectedNH})!` : "Không có Deadline nào!";
        container.innerHTML = `<div style='grid-column: 1 / -1; text-align:center; padding: 20px 0; color:#6b7280; font-weight:500;'><i class='fa-solid fa-mug-hot me-2'></i>${emptyMsg}</div>`; 
        return;
    }

    let completedList = getCompletedDeadlines();
    let nowTime = new Date().setHours(0, 0, 0, 0);

    filtered.sort((a, b) => {
        let isDoneA = completedList.includes(getDlKey(a)) ? 1 : 0;
        let isDoneB = completedList.includes(getDlKey(b)) ? 1 : 0;
        if (isDoneA !== isDoneB) return isDoneA - isDoneB;

        let startA = getTimeFast(a.dateStart) || 0; let endA = getTimeFast(a.dateEnd) || startA;
        let startB = getTimeFast(b.dateStart) || 0; let endB = getTimeFast(b.dateEnd) || startB;

        let isHappeningA = (nowTime >= startA && nowTime <= endA) ? 1 : 0;
        let isHappeningB = (nowTime >= startB && nowTime <= endB) ? 1 : 0;
        if (isHappeningA !== isHappeningB) return isHappeningB - isHappeningA;
        return startA - startB;
    });

    container.innerHTML = filtered.map(item => {
        let isDone = completedList.includes(getDlKey(item));
        let extLinkTitle = checkAndExtractUrl(item.title);
        let extLinkTag = checkAndExtractUrl(item.tag);
        let extLink = extLinkTitle || extLinkTag;
        
        let displayTitle = item.title; let displayTag = item.tag;
        if (extLinkTitle) displayTitle = displayTitle.replace(extLinkTitle, '').trim();
        if (extLinkTag) displayTag = displayTag.replace(extLinkTag, '').trim();
        if (displayTag === "") displayTag = "Truy cập Liên kết";
        displayTitle = displayTitle.replace(/^([a-zA-Z0-9_\.]+)\s*-\s*/, '').trim();
        
        let actionButtons = '';
        if (!item.isSystem) {
            if (item.isVirtualVLE) {
                actionButtons = `
                    <div class="deadline-actions">
                        <button class="btn-dl-act text-warning shadow-sm" onclick="event.stopPropagation(); openEditTkbModal('${item.sheetRowIndex}')" title="Sửa"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn-dl-act text-danger shadow-sm" onclick="event.stopPropagation(); promptDeletePersonalTkb('${item.sheetRowIndex}')" title="Xóa"><i class="fa-solid fa-trash"></i></button>
                    </div>`;
            } else {
                actionButtons = `
                    <div class="deadline-actions">
                        <button class="btn-dl-act text-warning shadow-sm" onclick="event.stopPropagation(); openEditDeadlineModal('${item.sheetRowIndex}')" title="Sửa"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn-dl-act text-danger shadow-sm" onclick="event.stopPropagation(); deletePersonalDeadline('${item.sheetRowIndex}')" title="Xóa"><i class="fa-solid fa-trash"></i></button>
                    </div>`;
            }
        }
        
        let cardOnClick = extLink ? `onclick="window.open('${extLink}', '_blank')"` : "";
        let cardStyle = extLink ? "cursor: pointer; transition: 0.2s; border: 1px dashed var(--primary-color);" : "";
        let doneBtnHtml = `<button class="btn-dl-done ${isDone ? 'is-done' : ''}" onclick="toggleDeadlineComplete('${getDlKey(item)}', event)" title="Đánh dấu trạng thái"><i class="fa-solid ${isDone ? 'fa-circle-check' : 'fa-circle'} me-1"></i> ${isDone ? 'Đã xong' : 'Chưa xong'}</button>`;

        return `
            <div id="dl-card-${getDlKey(item)}" class="online-card ${isDone ? 'completed-dl' : ''}" ${cardOnClick} style="${cardStyle}" title="${extLink ? 'Bấm để mở liên kết' : ''}">
                ${doneBtnHtml} ${actionButtons}
                <div class="icon-circle ${item.icon}" style="margin-top: 15px;">${item.emoji || '📌'}</div>
                <h3 class="text-danger mb-2" style="font-size: 15px; font-weight: 800;">${item.duration}</h3>
                <p class="desc text-dark mb-3" style="font-size: 16px; font-weight: 600;">${displayTitle}</p>
                <span class="tag">${displayTag}</span>
            </div>
        `;
    }).join('');
}

function openAddDeadlineModal() {
	if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView("Thêm DEADLINE Mới");
    $('#dlModalTitle').html('<i class="fa-solid fa-plus me-2"></i>Thêm Deadline');
    $('#pDlRowIndex').val('');
	$('#datLichRowIndex').val('');
    $('#pDlMaHP, #pDlTitle, #pDlTag, #pDlLink, #pDlEmoji, #pDlStartDate, #pDlEndDate').val(''); 
    $('#pDlIcon').val('fire');
    $('#deadlinePersonalModal').modal('show');
}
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
function openEditDeadlineModal(rowIndex) {
    let dl = globalDeadlineData.find(d => String(d.sheetRowIndex) === String(rowIndex)); 
    if(!dl) return;
    
    $('#dlModalTitle').html('<i class="fa-solid fa-pen me-2"></i>Sửa Deadline');
    $('#pDlRowIndex').val(rowIndex); 
    
    // Tách Mã HP nếu tiêu đề có dạng "MÃ_HP - Tiêu đề"
    let rawTitle = dl.title || "";
    let maHpMatch = rawTitle.match(/^([a-zA-Z0-9_\.]+)\s*-\s*(.*)$/);
    if (maHpMatch) {
        $('#pDlMaHP').val(maHpMatch[1]);
        $('#pDlTitle').val(maHpMatch[2]);
    } else {
        $('#pDlMaHP').val('');
        $('#pDlTitle').val(rawTitle);
    }
    
    // Bóc tách Hình thức và Link
    let rawTag = dl.tag || "";
    let extLink = checkAndExtractUrl(rawTag);
    let displayTag = rawTag;
    if (extLink) {
        displayTag = rawTag.replace(extLink, '').trim();
    }
    
    $('#pDlTag').val(displayTag);
    $('#pDlLink').val(extLink || '');
    
    $('#pDlIcon').val(dl.icon); 
    $('#pDlEmoji').val(dl.emoji); 
    $('#pDlStartDate').val(dl.dateStart); 
    $('#pDlEndDate').val(dl.dateEnd);
    $('#deadlinePersonalModal').modal('show');
}
function savePersonalDeadline() {
    let rowIndex = $('#pDlRowIndex').val(); 
    let startDate = $('#pDlStartDate').val().trim(); 
    let endDate = $('#pDlEndDate').val().trim();
    let maHpVal = $('#pDlMaHP').val().trim();
    let rawTitle = $('#pDlTitle').val().trim();

    if (!rawTitle || !startDate || !endDate) { 
        alert("Vui lòng nhập Tên công việc và Ngày bắt đầu/Kết thúc!"); 
        return; 
    }
    
    // Tự động ghép Mã lớp học phần vào trước Tên tiêu đề (VD: COMP1013 - Nộp bài tập C++)
    let cleanTitle = rawTitle.replace(/^([a-zA-Z0-9_\.]+)\s*-\s*/, '').trim();
    let finalTitle = maHpVal ? `${maHpVal} - ${cleanTitle}` : cleanTitle;

    let autoDuration = (startDate === endDate) ? startDate : "Từ " + startDate + " đến " + endDate;
    let isEditMode = (rowIndex !== null && rowIndex !== '');

    let finalTag = $('#pDlTag').val().trim();
    let linkVal = $('#pDlLink').val().trim();
    if (linkVal) {
        finalTag += " " + linkVal;
    }

    let payload = {
        action: isEditMode ? "editDeadlineUser" : "addDeadlineUser",
        rowIndex: rowIndex,
        mssv: currentUser.mssv,
        title: finalTitle,
        duration: autoDuration,
        tag: finalTag,
        icon: $('#pDlIcon').val(),
        emoji: $('#pDlEmoji').val().trim(),
        startDate: startDate,
        endDate: endDate
    };

    let btn = $('#btnSaveDeadline'); 
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý...').prop('disabled', true);
    
    postToGAS(payload, function(res) { 
        alert(res); 
        $('#deadlinePersonalModal').modal('hide'); 
        btn.html('Lưu Deadline').prop('disabled', false); 
        loadDeadlines(); 
    }, function() { 
        alert("Giao tiếp máy chủ thất bại!"); 
        btn.html('Lưu Deadline').prop('disabled', false); 
    });
}
function deletePersonalDeadline(sheetRowIndex) {
    if(!confirm("Bạn có chắc chắn muốn xóa deadline cá nhân này không?")) return;
    postToGAS({ action: "deleteDeadlineUser", rowIndex: sheetRowIndex, mssv: currentUser.mssv }, function(res) {
        alert(res); loadDeadlines();
    }, function() { alert("Lỗi khi kết nối yêu cầu xóa bỏ deadline!"); });
}

function renderTkbToolBar() {
    $('.tkb-personal-toolbar').remove(); 
    let curMode = window.currentTkbTypeFilter || 'all';
    let toolbarHtml = `
        <div class="tkb-personal-toolbar d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 p-3 bg-white rounded border shadow-sm">
            <div>
                <button class="btn btn-sm fw-bold d-inline-flex align-items-center gap-2" 
                        style="background-color: #ffffff; color: #0f172a; border: 1.5px solid #94a3b8; border-radius: 50px; padding: 6px 18px; font-size: 14px;" 
                        onclick="loadThoiGianBieu(); loadDeadlines();">
                    <i class="fa-solid fa-clock-rotate-left" style="color: #2563eb; font-size: 15px;"></i> Làm mới
                </button>
            </div>

            <div class="btn-group shadow-sm" role="group" style="border-radius: 50px; overflow: hidden; border: 1.5px solid #cbd5e1;">
                <button type="button" class="btn btn-sm fw-bold btn-tkb-type-filter ${curMode === 'all' ? 'active text-white' : ''}" data-mode="all" style="background-color: ${curMode === 'all' ? '#334155' : '#ffffff'}; font-size: 13px;" onclick="setTkbTypeFilter('all')">Cả 2</button>
                <button type="button" class="btn btn-sm fw-bold btn-tkb-type-filter ${curMode === 'truong' ? 'active text-white' : ''}" data-mode="truong" style="background-color: ${curMode === 'truong' ? '#0f4c81' : '#ffffff'}; font-size: 13px;" onclick="setTkbTypeFilter('truong')">Trong trường</button>
                <button type="button" class="btn btn-sm fw-bold btn-tkb-type-filter ${curMode === 'canhan' ? 'active text-white' : ''}" data-mode="canhan" style="background-color: ${curMode === 'canhan' ? '#10b981' : '#ffffff'}; font-size: 13px;" onclick="setTkbTypeFilter('canhan')">Cá nhân</button>
            </div>

            <div class="d-flex gap-2 flex-wrap align-items-center">
                <!-- NÚT DROPDOWN CHÈN LỊCH -->
                <div class="dropdown">
                    <button class="btn btn-sm text-white fw-bold dropdown-toggle d-inline-flex align-items-center gap-1 shadow-sm" 
                            type="button" data-bs-toggle="dropdown" aria-expanded="false"
                            style="background-color: #0f4c81;">
                        <i class="fa-solid fa-plus"></i> Chèn lịch
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end shadow-lg border-0 p-2" style="min-width: 230px; border-radius: 12px; z-index: 1050;">
                        <li>
                            <button class="dropdown-item py-2 px-3 rounded fw-bold d-flex align-items-center gap-2" style="color: #0f4c81; font-size: 14px;" onclick="openAddTkbModal(false)">
                                <i class="fa-solid fa-calendar-plus text-primary" style="width: 18px; text-align: center;"></i> Thêm lịch cá nhân
                            </button>
                        </li>
                        <li>
                            <button class="dropdown-item py-2 px-3 rounded fw-bold d-flex align-items-center gap-2" style="color: #0f4c81; font-size: 14px;" onclick="openSystemTkbModal()">
                                <i class="fa-solid fa-cloud-arrow-down text-info" style="width: 18px; text-align: center;"></i> Đồng bộ học phần
                            </button>
                        </li>
                        <li><hr class="dropdown-divider my-1"></li>
                        <li>
                            <button class="dropdown-item py-2 px-3 rounded fw-bold d-flex align-items-center gap-2" style="color: #059669; font-size: 14px;" onclick="openGroupStudyListModal()">
                                <i class="fa-solid fa-users-rectangle text-success" style="width: 18px; text-align: center;"></i> Đặt lịch hẹn
                            </button>
                        </li>
                    </ul>
                </div>

                <button class="btn btn-sm text-white fw-bold" style="background-color: #0f4c81;" onclick="openManageTkbListModal()"><i class="fa-solid fa-calendar-days text-info"></i> Lịch học</button>
                <button class="btn btn-sm text-white fw-bold" style="background-color: #dc2626;" onclick="openManageDeadlineListModal()"><i class="fa-solid fa-thumbtack text-warning"></i> Deadline</button>

                <!-- NÚT DROPDOWN XUẤT LỊCH -->
                <div class="dropdown">
                    <button class="btn btn-sm text-white fw-bold dropdown-toggle d-inline-flex align-items-center gap-1 shadow-sm" 
                            type="button" data-bs-toggle="dropdown" aria-expanded="false"
                            style="background-color: #16a34a;">
                        <i class="fa-solid fa-file-export"></i> Xuất Lịch
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end shadow-lg border-0 p-2" style="min-width: 215px; border-radius: 12px; z-index: 1050;">
                        <li>
                            <button class="dropdown-item py-2 px-3 rounded fw-bold d-flex align-items-center gap-2" style="color: #15803d; font-size: 14px;" onclick="openExportCalendarModal()">
                                <i class="fa-solid fa-calendar-plus text-success" style="width: 18px; text-align: center;"></i> Xuất Google Lịch (Dạng File .ics)
                            </button>
                        </li>
                        <li>
                            <button class="dropdown-item py-2 px-3 rounded fw-bold d-flex align-items-center gap-2" style="color: #0369a1; font-size: 14px;" onclick="exportHocNhomTKBToExcel(event)">
                                <i class="fa-solid fa-file-excel text-info" style="width: 18px; text-align: center;"></i> Xuất Excel
                            </button>
                        </li>
                        <li>
                            <button class="dropdown-item py-2 px-3 rounded fw-bold d-flex align-items-center gap-2" style="color: #047857; font-size: 14px;" onclick="exportHocNhomTKBToImage(event)">
                                <i class="fa-solid fa-camera text-success" style="width: 18px; text-align: center;"></i> Xuất Ảnh
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
        </div>`;
    $('.table-box').before(toolbarHtml);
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
    if (monLower.includes('tự học') || phongLower.includes('tự học') || hinhThucLower.includes('tự học')) return `<span class="fw-bold" style="color: #9333ea;">Tự học${dateStr}</span>`;
	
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
	sanitizeGlobalTkbData();
   if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView("Tổng hợp Lịch học");
    let selectedNH = $('#namHocSelect').val(); let selectedHK = $('#hocKySelect').val();
    let filteredTkbData = globalTkbData; let titleSuffix = '';
    let startMonTime = null; let endSunTime = null;
    const getTimeFast = (dateStr) => { let d = parseDateString(dateStr); return d ? d.getTime() : null; };

    // LẤY DANH SÁCH CHECKLIST DEADLINE
    let completedList = getCompletedDeadlines();

    if (selectedNH && selectedHK) {
        let config = globalConfigHK.find(item => item[0] === selectedNH && item[1] === selectedHK);
        if (config) {
            let sDate = parseDateString(config[2]); let numAcademicWeeks = parseInt(config[3]); let breakWeeks = (config[4] || "").split(',').map(w => parseInt(w.trim())).filter(w => !isNaN(w));
            if (sDate && numAcademicWeeks) {
                let startMon = getMondayOfDate(sDate); startMonTime = startMon.getTime();
                let acadWk = 1; let calWk = 1;
                while (acadWk <= numAcademicWeeks && calWk <= 52) { if (!breakWeeks.includes(calWk)) { acadWk++; } calWk++; }
                let endSun = new Date(startMon); endSun.setDate(endSun.getDate() + ((calWk - 1) * 7) - 1); endSun.setHours(23, 59, 59, 999); endSunTime = endSun.getTime();
                filteredTkbData = globalTkbData.filter(c => {
                    let cStartTime = getTimeFast(c.ngayBatDau); let cEndTime = getTimeFast(c.ngayKetThuc);
                    if (!cStartTime && !cEndTime) return true; 
                    if (cStartTime && cEndTime) return cStartTime <= endSunTime && cEndTime >= startMonTime;
                    if (cStartTime) return cStartTime <= endSunTime;
                    if (cEndTime) return cEndTime >= startMonTime;
                    return true;
                });
                titleSuffix = ` - ${selectedHK} (${selectedNH})`;
            }
        }
    }

    let filteredTkbSubjectNames = new Set(filteredTkbData.map(c => getBaseSubjectName(c.mon)));

    let pseudoDeadlines = [];
    if (globalDeadlineData && globalDeadlineData.length > 0) {
        let vleDeadlines = globalDeadlineData.filter(d => {
            let searchStr = ((d.tag || "") + " " + (d.title || "")).toLowerCase();
            if (!(searchStr.includes('vle') || searchStr.includes('tiểu luận'))) return false;
            
            if (!filteredTkbSubjectNames.has(getBaseSubjectName(d.title))) return false;

            if (startMonTime && endSunTime) {
                let dStartTime = getTimeFast(d.dateStart); let dEndTime = getTimeFast(d.dateEnd);
                if (!dStartTime && !dEndTime) return true;
                if (dStartTime && dEndTime) return dStartTime <= endSunTime && dEndTime >= startMonTime;
                if (dStartTime) return dStartTime <= endSunTime;
                if (dEndTime) return dEndTime >= startMonTime;
                return true;
            } 
            return true;
        });
        
        pseudoDeadlines = vleDeadlines.map(d => ({ 
            isDeadline: true, 
            mon: d.title, 
            hinhThuc: d.tag || "VLE", 
            ngayBatDau: d.dateStart, 
            ngayKetThuc: d.dateEnd, 
            sheetRowIndex: d.sheetRowIndex, 
            thu: 99, 
            tietBd: 99, 
            soTiet: "-", 
            thoiGian: d.duration || "-", 
            phong: "-", 
            gv: "-" 
        }));
    }

    let combinedData = [...filteredTkbData, ...pseudoDeadlines];
    
    // THÊM NÚT "THÊM LỊCH MỚI" TRÊN TIÊU ĐỀ
    $('#manageTkbListModal .modal-title').html(`
        <span class="me-3"><i class="fa-solid fa-calendar-days me-2"></i>Bảng Tổng hợp Lịch học${titleSuffix}</span>
        <button class="btn btn-sm btn-light text-primary fw-bold" onclick="$('#manageTkbListModal').modal('hide'); setTimeout(() => openAddTkbModal(false), 400);"><i class="fa-solid fa-plus"></i> Thêm lịch mới</button>
    `);

    let tkbHtml = '';
    if (combinedData.length === 0) {
        let emptyMsg = (selectedNH && selectedHK) ? `Không có môn học/sự kiện nào trong ${selectedHK} năm học ${selectedNH}!` : "Chưa có môn học/sự kiện nào được tạo!";
        tkbHtml += `<tr><td colspan="9" class="text-center text-muted py-4 bg-white">${emptyMsg}</td></tr>`;
    } else {
        let groupedByMon = {};
        combinedData.forEach(c => {
            let groupKey = getBaseSubjectName(c.mon);
            if (!groupedByMon[groupKey]) { groupedByMon[groupKey] = []; }
            groupedByMon[groupKey].push(c);
        });

        let groupOrder = [];
        for (let key in groupedByMon) {
            let items = groupedByMon[key];
            let minTime = Number.MAX_SAFE_INTEGER;
            items.forEach(c => {
                let t = getTimeFast(c.ngayBatDau) || Number.MAX_SAFE_INTEGER;
                if (t < minTime) minTime = t;
            });
            groupOrder.push({ key: key, minTime: minTime });
        }

        groupOrder.sort((a, b) => a.minTime - b.minTime);

        let groupIndex = 0;
        // Trong vòng lặp render các nhóm môn học (groupOrder):
for (let g of groupOrder) {
    let key = g.key;
    let items = groupedByMon[key];
    let rowCount = items.length;
    let groupBgColor = (groupIndex % 2 === 0) ? "#dcfce7" : "#e0f2fe";
    groupIndex++;

    // Tự động tìm Mã lớp HP (classId) của môn học này trong nhóm (nếu có)
    let foundClassId = items.find(item => item.classId && String(item.classId).trim() !== "")?.classId;
    let baseNameDisplay = foundClassId ? `${foundClassId} - ${key}` : key;

    items.sort((a, b) => {
        let tA = getTimeFast(a.ngayBatDau) || 0;
        let tB = getTimeFast(b.ngayBatDau) || 0;
        if (tA !== tB) return tA - tB;
        if (a.isDeadline !== b.isDeadline) return a.isDeadline ? 1 : -1;
        if (a.thu !== b.thu) return a.thu - b.thu;
        return a.tietBd - b.tietBd;
    });

    items.forEach((c, index) => {
        let dateDisplay = '-';
        if (c.ngayBatDau && c.ngayKetThuc) { 
            dateDisplay = (c.ngayBatDau === c.ngayKetThuc) ? c.ngayBatDau : `Từ ${c.ngayBatDau}<br>đến ${c.ngayKetThuc}`; 
        } else if (c.ngayBatDau) { dateDisplay = c.ngayBatDau; } 
        else if (c.ngayKetThuc) { dateDisplay = c.ngayKetThuc; }

        let thuText = "";
        if (parseInt(c.thu) === 8) thuText = "Chủ nhật";
        else if (parseInt(c.thu) === 99) thuText = "-";
        else thuText = "Thứ " + c.thu;

        let rowBg = c.isDeadline ? "background-color: #fff5f6;" : `background-color: ${groupBgColor};`;
        let thoiGianHienThi = c.thoiGian || '-';
        if ((c.hinhThuc || "").toLowerCase().includes("vle")) {
            thoiGianHienThi = "";
        }

        let rawHinhThuc = c.hinhThuc || ""; 
        let extLink = checkAndExtractUrl(rawHinhThuc);
        let coSoDisplay = extLink ? rawHinhThuc.replace(extLink, '').trim() : rawHinhThuc.trim();
        
        if (coSoDisplay.toLowerCase().includes("tự học") || coSoDisplay === "") { 
            coSoDisplay = extLink ? "Truy cập" : "-"; 
        }

        let coSoHtml = extLink 
            ? `<a href="${extLink}" target="_blank" class="fw-bold text-decoration-underline" style="color: #0284c7;" title="Mở liên kết">${coSoDisplay} <i class="fa-solid fa-up-right-from-square ms-1" style="font-size: 11px;"></i></a>`
            : `<span class="fw-bold">${coSoDisplay}</span>`;

        tkbHtml += `<tr style="${rowBg}">`;
        
        // Ô Môn học hiển thị: Mã lớp HP - Tên môn (VD: MATH1234 - HÌNH HỌC VI PHÂN)
        if (index === 0) {
            tkbHtml += `<td rowspan="${rowCount}" class="text-start align-middle fw-bold text-primary" style="font-size: 14.5px; background-color: ${groupBgColor}; border-left: 3px solid var(--primary-color) !important;">${baseNameDisplay}</td>`;
        }
        
        if (c.isDeadline) {
            let isDone = completedList.includes(getDlKey(c));
            let doneBtnHtml = `<button class="btn btn-sm ${isDone ? 'btn-success' : 'btn-outline-secondary'} fw-bold" onclick="toggleDeadlineComplete('${getDlKey(c)}', event)"><i class="fa-solid ${isDone ? 'fa-check-double' : 'fa-square'}"></i> ${isDone ? 'Đã xong' : 'Chưa làm'}</button>`;

            tkbHtml += `
                <td class="text-center align-middle fw-bold text-dark">-</td>
                <td class="text-center align-middle"><span class="badge bg-danger">DEADLINE</span></td>
                <td class="text-center align-middle">${coSoHtml}</td>
                <td class="text-center fw-bold text-danger align-middle">${thoiGianHienThi}</td>
                <td class="text-center align-middle" style="font-size: 13.5px;">${dateDisplay}</td>
                <td class="text-center align-middle">${doneBtnHtml}</td>
                <td class="align-middle">-</td>
                <td class="text-center align-middle">
                    <button class="btn btn-sm btn-warning font-weight-bold py-1 px-2 me-1 mb-1" onclick="closeAndOpenEditDeadline('${c.sheetRowIndex}')"><i class="fa-solid fa-pen"></i> Sửa</button>
                    <button class="btn btn-sm btn-danger font-weight-bold py-1 px-2 me-1 mb-1" onclick="deletePersonalDeadline('${c.sheetRowIndex}')"><i class="fa-solid fa-trash"></i> Xóa</button>
                </td>
            </tr>`;
        } else {
            let noteBadge = getNoteFromSubject(c);
let loaiBadge = c.loaiLich === 'canhan'
    ? `<br><span class="badge bg-success-subtle text-success border border-success-subtle mt-1" style="font-size: 11px;">Cá nhân</span>`
    : `<br><span class="badge bg-primary-subtle text-primary border border-primary-subtle mt-1" style="font-size: 11px;">Trong trường</span>`;
noteBadge += loaiBadge;

            let phongDisplayHtml = c.phong || '-';
            if ((c.hinhThuc || '').toUpperCase().includes('VLE')) {
                let isDone = completedList.includes(getDlKey(c));
                phongDisplayHtml = `<button class="btn btn-sm ${isDone ? 'btn-success' : 'btn-outline-secondary'} fw-bold" onclick="toggleDeadlineComplete('${getDlKey(c)}', event)"><i class="fa-solid ${isDone ? 'fa-check-double' : 'fa-square'}"></i> ${isDone ? 'Đã xong' : 'Chưa làm'}</button>`;
            }

            tkbHtml += `
                <td class="text-center align-middle fw-bold text-dark">${thuText}</td>
                <td class="text-center align-middle">${noteBadge}</td>
                <td class="text-center align-middle">${coSoHtml}</td>
                <td class="text-center fw-bold text-danger align-middle">${thoiGianHienThi}</td>
                <td class="text-center align-middle" style="font-size: 13.5px;">${dateDisplay}</td>
                <td class="text-center align-middle">${phongDisplayHtml}</td>
                <td class="align-middle">${c.gv || '-'}</td>
                <td class="text-center align-middle">
                    <button class="btn btn-sm btn-warning font-weight-bold py-1 px-2 me-1 mb-1" onclick="closeAndOpenEditTkb('${c.sheetRowIndex}')"><i class="fa-solid fa-pen"></i> Sửa</button>
                    <button class="btn btn-sm btn-danger font-weight-bold py-1 px-2 me-1 mb-1" onclick="promptDeletePersonalTkb('${c.sheetRowIndex}')"><i class="fa-solid fa-trash"></i> Xóa</button>
                </td>
            </tr>`;
        }
    });
}
    }
    $('#tkbManagerListBody').html(tkbHtml);
    $('#manageTkbListModal').modal('show');
}

// ----------------------------------------------------
// HÀM 2: MỞ BẢNG TỔNG HỢP DEADLINE (Đã xóa cột Ngày diễn ra)
// ----------------------------------------------------
function openManageDeadlineListModal() {
	if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView("Tổng hợp Deadline");
    let selectedNH = $('#namHocSelect').val(); let selectedHK = $('#hocKySelect').val();
    let titleSuffix = '';
    let startMonTime = null; let endSunTime = null;
    let filteredTkbData = globalTkbData;
    const getTimeFast = (dateStr) => { let d = parseDateString(dateStr); return d ? d.getTime() : null; };

    let nowTime = new Date().setHours(0, 0, 0, 0); 
    let completedList = getCompletedDeadlines();

    if (selectedNH && selectedHK) {
        let config = globalConfigHK.find(item => item[0] === selectedNH && item[1] === selectedHK);
        if (config) {
            let sDate = parseDateString(config[2]); let numAcademicWeeks = parseInt(config[3]); let breakWeeks = (config[4] || "").split(',').map(w => parseInt(w.trim())).filter(w => !isNaN(w));
            if (sDate && numAcademicWeeks) {
                let startMon = getMondayOfDate(sDate); startMonTime = startMon.getTime();
                let acadWk = 1; let calWk = 1;
                while (acadWk <= numAcademicWeeks && calWk <= 52) { if (!breakWeeks.includes(calWk)) { acadWk++; } calWk++; }
                let endSun = new Date(startMon); endSun.setDate(endSun.getDate() + ((calWk - 1) * 7) - 1); endSun.setHours(23, 59, 59, 999); endSunTime = endSun.getTime();
                
                filteredTkbData = globalTkbData.filter(c => {
                    let cStartTime = getTimeFast(c.ngayBatDau); let cEndTime = getTimeFast(c.ngayKetThuc);
                    if (!cStartTime && !cEndTime) return true; 
                    if (cStartTime && cEndTime) return cStartTime <= endSunTime && cEndTime >= startMonTime;
                    if (cStartTime) return cStartTime <= endSunTime;
                    if (cEndTime) return cEndTime >= startMonTime;
                    return true;
                });
                titleSuffix = ` - ${selectedHK} (${selectedNH})`;
            }
        }
    }
let tkbSubjectNames = new Set(filteredTkbData.map(c => getBaseSubjectName(c.mon)));
// Cập nhật tiêu đề bảng và chèn thêm nút Thêm Deadline mới
   $('#manageDeadlineListModal .modal-title').html(`
        <span class="me-3"><i class="fa-solid fa-thumbtack me-2"></i>Bảng Tổng hợp Deadline${titleSuffix}</span>
        <button class="btn btn-sm btn-light text-danger fw-bold" onclick="$('#manageDeadlineListModal').modal('hide'); setTimeout(() => openAddDeadlineModal(), 400);"><i class="fa-solid fa-plus"></i> Thêm Deadline mới</button>
    `);
    
    let dlHtml = '';
    let filteredDeadlines = [];

    // 1. Lấy danh sách tên các Deadline thật đã có (để check trùng)
    let existingDeadlineNames = (globalDeadlineData || []).map(d => getBaseSubjectName(d.title));

    // 2. Tạo Deadline ảo từ các môn VLE TỰ NHẬP trong TKB
    let virtualManualVLEs = [];
    if (typeof globalTkbData !== 'undefined') {
        globalTkbData.forEach(c => {

            if (!c.isSystem && (c.hinhThuc || '').toUpperCase().includes('VLE')) {
                // Chỉ hiển thị bên Deadline nếu CHƯA có học phần trùng tên
                if (!existingDeadlineNames.includes(getBaseSubjectName(c.mon))) {
                    let durationStr = (c.ngayBatDau && c.ngayKetThuc && c.ngayBatDau !== c.ngayKetThuc) ? 
                                      `Từ ${c.ngayBatDau} đến ${c.ngayKetThuc}` : (c.ngayBatDau || "Chưa rõ");
                    virtualManualVLEs.push({
                        title: c.mon,
                        duration: durationStr,
                        tag: c.hinhThuc,
                        icon: "primary",
                        emoji: "🌐",
                        dateStart: c.ngayBatDau || "",
                        dateEnd: c.ngayKetThuc || "",
                        sheetRowIndex: c.sheetRowIndex,
                        isSystem: c.isSystem,
                        isVirtualVLE: true // Gắn cờ để xử lý nút bấm
                    });
                }
            }
        });
    }

    // 3. Gộp data và tiến hành lọc theo thời gian
   let combinedDeadlineData = [...(globalDeadlineData || []), ...virtualManualVLEs];

    if (combinedDeadlineData.length > 0) {
        filteredDeadlines = combinedDeadlineData.filter(d => {
            let searchStr = ((d.tag || "") + " " + (d.title || "")).toLowerCase();
            
            // Ẩn VLE nếu là của HỆ THỐNG (VLE tự nhập sẽ được đi tiếp)
           // Ẩn VLE/Tiểu luận nếu môn này ĐÃ XUẤT HIỆN bên bảng TKB
if ((searchStr.includes('vle') || searchStr.includes('tiểu luận')) && tkbSubjectNames.has(getBaseSubjectName(d.title))) {
    return false;
}

            // ---> 2. THÊM ĐOẠN NÀY: Ẩn VLE/Tiểu luận nếu môn này ĐÃ XUẤT HIỆN bên bảng TKB <---
            if ((searchStr.includes('vle') || searchStr.includes('tiểu luận')) && tkbSubjectNames.has(getBaseSubjectName(d.title))) {
                return false;
            }

            if (startMonTime && endSunTime) {
                let dStartTime = getTimeFast(d.dateStart); 
                let dEndTime = getTimeFast(d.dateEnd);
                if (!dStartTime && !dEndTime) return true;
                if (dStartTime && dEndTime) return dStartTime <= endSunTime && dEndTime >= startMonTime;
                if (dStartTime) return dStartTime <= endSunTime;
                if (dEndTime) return dEndTime >= startMonTime;
                return true;
            } 
            return true;
        });
    }

    if (filteredDeadlines.length === 0) {
        let emptyMsg = (selectedNH && selectedHK) ? `Không có Deadline nào trong ${selectedHK} năm học ${selectedNH}!` : "Chưa có Deadline nào được tạo!";
        dlHtml += `<tr><td colspan="5" class="text-center text-muted py-4 bg-white">${emptyMsg}</td></tr>`;
    } else {
        // SẮP XẾP ƯU TIÊN: Đang diễn ra -> Chưa làm -> Đã xong
        filteredDeadlines.sort((a, b) => {
            let isDoneA = completedList.includes(getDlKey(a)) ? 1 : 0;
            let isDoneB = completedList.includes(getDlKey(b)) ? 1 : 0;

            // 1. Đã xong đẩy xuống cuối
            if (isDoneA !== isDoneB) return isDoneA - isDoneB;

            let startA = getTimeFast(a.dateStart) || 0;
            let endA = getTimeFast(a.dateEnd) || startA;
            let startB = getTimeFast(b.dateStart) || 0;
            let endB = getTimeFast(b.dateEnd) || startB;

            let isHappeningA = (nowTime >= startA && nowTime <= endA) ? 1 : 0;
            let isHappeningB = (nowTime >= startB && nowTime <= endB) ? 1 : 0;

            // 2. Đang diễn ra lên đầu
            if (isHappeningA !== isHappeningB) return isHappeningB - isHappeningA;

            return startA - startB;
        });

        filteredDeadlines.forEach(c => {
            let isDone = completedList.includes(getDlKey(c));
            let startT = getTimeFast(c.dateStart) || 0;
            let endT = getTimeFast(c.dateEnd) || startT;
            let isHappeningNow = (nowTime >= startT && nowTime <= endT);

            let rowBgColor = isDone ? "background-color: #f1f5f9 !important; opacity: 0.6;" : (isHappeningNow ? "background-color: #f0fdf4 !important;" : "background-color: #f8fafc !important;");
            let titleStyle = isDone ? "text-decoration: line-through; color: #64748b;" : "color: #1e293b;";
            let happeningBadge = (!isDone && isHappeningNow) ? `<span class="badge bg-success text-white mb-1"><i class="fa-solid fa-bolt"></i> Đang diễn ra</span><br>` : '';

            let extLinkTitle = checkAndExtractUrl(c.title || "");
            let extLinkTag = checkAndExtractUrl(c.tag || "");
            let extLink = extLinkTitle || extLinkTag;
            
            let displayTitle = c.title || "";
            let displayTag = c.tag || "Khác";
            
            if (extLinkTitle) displayTitle = displayTitle.replace(extLinkTitle, '').trim();
            if (extLinkTag) displayTag = displayTag.replace(extLinkTag, '').trim();
            if (displayTag === "") displayTag = "Truy cập";

            let tagHtml = extLink 
                ? `<a href="${extLink}" target="_blank" class="fw-bold text-decoration-underline" style="color: #0284c7;" title="Mở liên kết">${displayTag} <i class="fa-solid fa-up-right-from-square ms-1" style="font-size: 11px;"></i></a>` 
                : `<span class="fw-bold text-dark">${displayTag}</span>`;
		
            let actionButtonsHtml = '';
            if (c.isSystem) {
    actionButtonsHtml = `<span class="badge bg-secondary"><i class="fa-solid fa-lock"></i> Hệ thống</span>`;
} else if (c.isVirtualVLE) {
                // Nút sửa/xóa điều hướng về TKB cho VLE tự nhập
                actionButtonsHtml = `
                    <button class="btn btn-sm btn-warning font-weight-bold py-1 px-2 me-1 mb-1" onclick="closeAndOpenEditTkb('${c.sheetRowIndex}')"><i class="fa-solid fa-pen"></i> Sửa</button>
                    <button class="btn btn-sm btn-danger font-weight-bold py-1 px-2 me-1 mb-1" onclick="$('#manageDeadlineListModal').modal('hide'); setTimeout(() => { promptDeletePersonalTkb('${c.sheetRowIndex}'); }, 400);"><i class="fa-solid fa-trash"></i> Xóa</button>
                `;
            } else {
                // Nút sửa/xóa mặc định cho Deadline
                actionButtonsHtml = `
                    <button class="btn btn-sm btn-warning font-weight-bold py-1 px-2 me-1 mb-1" onclick="closeAndOpenEditDeadline('${c.sheetRowIndex}')"><i class="fa-solid fa-pen"></i> Sửa</button>
                    <button class="btn btn-sm btn-danger font-weight-bold py-1 px-2 me-1 mb-1" onclick="deletePersonalDeadline('${c.sheetRowIndex}')"><i class="fa-solid fa-trash"></i> Xóa</button>
                `;
            }

            dlHtml += `<tr>
                <td class="text-center align-middle" style="${rowBgColor}">
                    <button class="btn btn-sm ${isDone ? 'btn-success' : 'btn-outline-secondary'} fw-bold" onclick="toggleDeadlineComplete('${getDlKey(c)}', event)">
                        <i class="fa-solid ${isDone ? 'fa-check-double' : 'fa-square'}"></i> ${isDone ? 'Đã xong' : 'Chưa làm'}
                    </button>
                </td>
                <td class="text-start align-middle fw-bold" style="${rowBgColor} ${titleStyle}">${happeningBadge}${displayTitle}</td>
                <td class="text-center align-middle fw-bold text-danger" style="${rowBgColor}">${c.duration || '-'}</td>
                <td class="text-center align-middle" style="${rowBgColor}">${tagHtml}</td>
                <td class="text-center align-middle" style="${rowBgColor}">
                    ${actionButtonsHtml}
                </td>
            </tr>`;
        });
    }
    $('#deadlineManagerListBody').html(dlHtml);
    $('#manageDeadlineListModal').modal('show');
}

function closeAndOpenEditTkb(sheetRowIndex) { 
    $('#manageTkbListModal').modal('hide'); 
    setTimeout(() => { openEditTkbModal(sheetRowIndex); }, 400); 
}

function closeAndOpenEditDeadline(sheetRowIndex) { 
    $('#manageDeadlineListModal').modal('hide'); 
    setTimeout(() => { openEditDeadlineModal(sheetRowIndex); }, 400); 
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
   }).filter(c => (c.thu >= 2 && c.thu <= 8 && c.tietBd >= 1) || (c.hinhThuc || '').toUpperCase().includes('VLE'));

        if (typeof sanitizeGlobalTkbData === 'function') sanitizeGlobalTkbData();
    
    filterAndRenderTKB();
    autoSyncTkbToGpa();
    renderDeadlines(); // <--- ĐẢM BẢO DEADLINE ĐƯỢC RENDER ĐỒNG THỜI CÙNG TKB
}


// Ví dụ trong hàm xử lý nút "Chỉ sự kiện này" hoặc khi chuẩn bị gửi data:
function getCorrectLocalDateString(dateInput) {
    if (dateInput instanceof Date) {
        let d = String(dateInput.getDate()).padStart(2, '0');
        let m = String(dateInput.getMonth() + 1).padStart(2, '0');
        let y = dateInput.getFullYear();
        return `${d}/${m}/${y}`;
    }
    return dateInput; 
}

// Khi người dùng chọn "Chỉ sự kiện này", hãy gán lại ngày chuẩn:
pendingEventAction.date = getCorrectLocalDateString(pendingEventAction.date);

function promptDeletePersonalTkb(sheetRowIndex) {
    let course = globalTkbData.find(c => String(c.sheetRowIndex) === String(sheetRowIndex));
    if (course && course.isSystem) { alert("Khóa bảo mật: Bạn không thể xóa học phần đã được đồng bộ từ hệ thống Đào tạo."); return; }
    
    // Xóa dòng cũ bị thiếu: pendingEventAction = { type: 'delete', rowIndex: sheetRowIndex };
    pendingEventAction = { type: 'delete', rowIndex: sheetRowIndex, thu: course.thu };
    $('#eventScopeModal').modal('show');
}

// Xóa bỏ hoàn toàn hàm getCorrectLocalDateString bị sai định dạng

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
    const totalRows = 16; const occupied = Array.from({ length: totalRows + 1 }, () => Array(9).fill(false));
    
    // 1. Quét dữ liệu: Xác định các ngày trong tuần có sự kiện/lịch học
    let hasCourse = Array(9).fill(false);
    courses.forEach(c => {
        if (c.thu >= 2 && c.thu <= 8) hasCourse[c.thu] = true;
    });

   // 2. Xác định trọng số (độ rộng) và trạng thái ẩn của từng cột
    let hideDay = Array(9).fill(false);
    let weights = Array(9).fill(1); 

    if (courses.length > 0) {
        let hasEventMonToSat = false;
        for (let i = 2; i <= 7; i++) {
            if (hasCourse[i]) {
                hasEventMonToSat = true;
                break;
            }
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

    // --- NHÓM CÁC MÔN CÓ KHẢ NĂNG TRÙNG LỊCH LẠI VỚI NHAU ---
    let dailyGroups = {};
    for (let thu = 2; thu <= 8; thu++) {
        dailyGroups[thu] = [];
        let dayCourses = courses.filter(c => c.thu === thu).sort((a,b) => a.tietBd - b.tietBd);
        
        let currentGroup = null;
        for (let c of dayCourses) {
            let tietKt = parseInt(c.tietBd) + parseInt(c.soTiet || 1) - 1;
            if (!currentGroup) {
                currentGroup = { minTiet: parseInt(c.tietBd), maxTiet: tietKt, courses: [c] };
                dailyGroups[thu].push(currentGroup);
            } else {
                if (parseInt(c.tietBd) <= currentGroup.maxTiet) { 
                    currentGroup.maxTiet = Math.max(currentGroup.maxTiet, tietKt);
                    currentGroup.courses.push(c); 
                } else { 
                    currentGroup = { minTiet: parseInt(c.tietBd), maxTiet: tietKt, courses: [c] };
                    dailyGroups[thu].push(currentGroup);
                }
            }
        }
    }
// --- KIỂM TRA KHÁC CƠ SỞ TRONG CÙNG 1 BUỔI (CHỈ TÍNH 5 CƠ SỞ CHÍNH) ---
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
                if (prevCampus && curCampus !== prevCampus) {
                    diffCampusKeys.add(getCourseRenderKey(c));
                }
                prevCampus = curCampus;
            });
        });
    }
    const diffCampusNoteHtml = `
        <div class="fw-bold text-center w-100" style="font-size: 11px; margin: 4px 0; color: #eab308; text-shadow: 0 0 1px rgba(0,0,0,0.25); text-transform: uppercase;">
            <i class="fa-solid fa-location-dot me-1"></i> ------- Khác cơ sở ---------
        </div>`;
    // 4. Render các dòng dữ liệu <tr> <td>
    let tableHtml = "";
for (let i = 1; i <= totalRows; i++) {
    tableHtml += `<tr data-tiet="${i}">`;

    if (i === 1) {
        tableHtml += `<td rowspan="6" class="col-buoi buoi-sang">Sáng</td>`;
    } else if (i === 7) {
        tableHtml += `<td rowspan="6" class="col-buoi buoi-chieu">Chiều</td>`;
    } else if (i === 13) {
        tableHtml += `<td rowspan="4" class="col-buoi buoi-toi">Tối</td>`;
    }

    tableHtml += `<td class="col-tiet">${i}</td>`;
        for (let thu = 2; thu <= 8; thu++) {
            if (hideDay[thu]) continue; 
            if (occupied[i][thu]) continue; 
            
            let group = dailyGroups[thu].find(g => g.minTiet === i);
            
            if (group) {
                const len = group.maxTiet - group.minTiet + 1;
                for (let r = 0; r < len; r++) { if (i + r <= totalRows) occupied[i + r][thu] = true; }
                
                if (group.courses.length === 1) {
                    // ==========================================
                    // TRƯỜNG HỢP 1 MÔN: RENDER Y HỆT BẢN GỐC TKB CŨ
                    // ==========================================
                    let course = group.courses[0];
                    let rawHinhThuc = course.hinhThuc || ""; let customLink = checkAndExtractUrl(rawHinhThuc); let displayHinhThuc = rawHinhThuc;
                    if(customLink) displayHinhThuc = rawHinhThuc.replace(customLink, '').trim();
displayHinhThuc = displayHinhThuc.replace(/#[^\s]+/g, '').trim();
                  let autoColor = course.color || "#e0f2fe";

                    const finalLink = getAutoLink(displayHinhThuc, customLink);
                    let monDisplay = course.mon;
                    let examTypes = ["Kiểm tra Quá trình", "Kiểm tra Giữa học phần", "Kiểm tra Kết thúc học phần"];
                    for (let type of examTypes) {
                        let regex = new RegExp(`^(${type})\\s*[-:]?\\s*`, "i");
                        if (regex.test(monDisplay)) {
                            let subjectName = monDisplay.replace(regex, "").trim();
                            monDisplay = `<b>${type}</b><br>${subjectName}`; break; 
                        }
                    }
let showDiffCampus = diffCampusKeys.has(getCourseRenderKey(course)) ? diffCampusNoteHtml : '';

                    tableHtml += `
                    <td rowspan="${len}" class="td-subject" id="tkb-card-${course.sheetRowIndex}" style="background:${autoColor || '#fff'};">
                        <div class="tkb-actions">
                            <button class="btn-tkb-act text-warning" onclick="openEditTkbModal('${course.sheetRowIndex}')" title="Sửa"><i class="fa-solid fa-pen"></i></button>
                            <button class="btn-tkb-act text-danger" onclick="promptDeletePersonalTkb('${course.sheetRowIndex}')" title="Xóa"><i class="fa-solid fa-trash"></i></button>
                        </div>
                        ${showDiffCampus}
                        <div class="subject">                            ${course.thoiGian ? `<div class="time">${course.thoiGian}</div>` : `<div class="time text-muted">Tiết ${course.tietBd}-${parseInt(course.tietBd) + parseInt(course.soTiet || 1) - 1}</div>`}
                            ${displayHinhThuc ? `<div style="font-weight:600;"><a href="${finalLink}" target="_blank" style="color:#2563eb; text-decoration:none;">${displayHinhThuc}</a></div>` : ''}
                            <div>${monDisplay}</div>
                            ${course.phong ? `<span class="room">Phòng: ${course.phong}</span><br>` : ''}
                            ${course.gv ? `<span class="teacher">GV: ${course.gv}</span>` : ''}
                        </div>
                    </td>`;

                } else {
                    // ==========================================
                    // TRƯỜNG HỢP NHIỀU MÔN TRÙNG LỊCH
                    // ==========================================
                    tableHtml += `<td rowspan="${len}" class="td-subject" style="background: #fff; border: 1.5px solid #fee2e2; vertical-align: top; padding: 5px;">`;
                    
                    group.courses.forEach((course, cIndex) => {
                        let rawHinhThuc = course.hinhThuc || ""; let customLink = checkAndExtractUrl(rawHinhThuc); let displayHinhThuc = rawHinhThuc;
                        if(customLink) displayHinhThuc = rawHinhThuc.replace(customLink, '').trim();
displayHinhThuc = displayHinhThuc.replace(/#[^\s]+/g, '').trim();
                        // => TÍNH MÀU NỀN ĐỘC LẬP CHO TỪNG KHỐI NHỎ
                       let autoColor = course.color || "#f8fafc";

                        let innerBg = autoColor || '#f8fafc';
                        
                        const finalLink = getAutoLink(displayHinhThuc, customLink);
                        let monDisplay = course.mon;
                        let examTypes = ["Kiểm tra Quá trình", "Kiểm tra Giữa học phần", "Kiểm tra Kết thúc học phần"];
                        for (let type of examTypes) {
                            let regex = new RegExp(`^(${type})\\s*[-:]?\\s*`, "i");
                            if (regex.test(monDisplay)) {
                                let subjectName = monDisplay.replace(regex, "").trim();
                                monDisplay = `<b>${type}</b><br>${subjectName}`; break; 
                            }
                        }
if (diffCampusKeys.has(getCourseRenderKey(course))) {
                            tableHtml += diffCampusNoteHtml;
                        }
                        tableHtml += `
                        <div id="tkb-card-${course.sheetRowIndex}" style="position: relative; background: ${innerBg}; border-radius: 6px; padding: 6px; border: 1px solid rgba(0,0,0,0.08); box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
                            <div class="tkb-actions" style="position: absolute; top: 2px; right: 2px; z-index: 10;">
                                <button class="btn-tkb-act text-warning bg-white shadow-sm" onclick="openEditTkbModal('${course.sheetRowIndex}')" title="Sửa"><i class="fa-solid fa-pen"></i></button>
                                <button class="btn-tkb-act text-danger bg-white shadow-sm" onclick="promptDeletePersonalTkb('${course.sheetRowIndex}')" title="Xóa"><i class="fa-solid fa-trash"></i></button>
                            </div>
                            <div class="subject" style="position: relative; z-index: 5;">
                                ${course.thoiGian ? `<div class="time">${course.thoiGian}</div>` : `<div class="time text-muted">Tiết ${course.tietBd}-${parseInt(course.tietBd) + parseInt(course.soTiet || 1) - 1}</div>`}
                                ${displayHinhThuc ? `<div style="font-weight:600;"><a href="${finalLink}" target="_blank" style="color:#2563eb; text-decoration:none;">${displayHinhThuc}</a></div>` : ''}
                                <div>${monDisplay}</div>
                                ${course.phong ? `<span class="room">Phòng: ${course.phong}</span><br>` : ''}
                                ${course.gv ? `<span class="teacher">GV: ${course.gv}</span>` : ''}
                            </div>
                        </div>`;

                        if (cIndex < group.courses.length - 1) {
                            tableHtml += `
                            <div class="text-danger fw-bold text-center w-100" style="font-size: 11px; margin: 4px 0; text-transform: uppercase;">
                                <i class="fa-solid fa-triangle-exclamation fa-fade me-1"></i> ----- Trùng lịch -----
                            </div>`;
                        }
                    });

                    tableHtml += `</td>`;
                }
            } else { 
               tableHtml += `<td class="day tkb-empty-cell" data-thu="${thu}" data-tiet="${i}"></td>`;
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
    today.setHours(0, 0, 0, 0); // Đưa về 0h để so sánh mốc ngày chuẩn xác

    for (let i = 2; i <= 8; i++) {
        let d = new Date(currentSelectedMonday); d.setDate(d.getDate() + (i - 2));
        d.setHours(0, 0, 0, 0); // Đưa về 0h

        let isToday = (d.getTime() === today.getTime());
        let thName = i === 8 ? "Chủ nhật" : "Thứ " + i;
        
        if (isToday) {
            // Hôm nay: Chữ Thứ in đậm, màu vàng (#facc15) và có quầng sáng (text-shadow)
            $(`#th-day-${i}`).html(`
                <span style="color: #facc15; font-weight: 900; text-shadow: 0 0 10px rgba(250, 204, 21, 0.8);">${thName}</span> 
                <br><small style="font-weight: bold; color: #fef08a;">(${formatShort(d)})</small>
            `);
        } else {
            // Cột thường: Thiết kế gốc
            $(`#th-day-${i}`).html(`${thName} <br><small style="font-weight: normal; color: #bae6fd;">(${formatShort(d)})</small>`);
        }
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

  // =======================================================================
// MODULE ĐỒNG BỘ TKB HỆ THỐNG - BẢN FIX MỚI NHẤT
// =======================================================================

let globalSystemCourses = [];
let userRegisteredCourseIds = [];
let groupedSystemCourses = {};
let currentSysSubjectKey = "";
let currentSysRegMode = "theo_ke_hoach"; // Mặc định: Đăng ký theo kế hoạch

// 1. Phân loại học phần vào 1 trong 3 tab: 'gdqp_an' | 'ngoai_ke_hoach' | 'theo_ke_hoach'
function getCourseRegCategory(course) {
    let loai = String(course.loaiDK || "").trim().toLowerCase();
    let ghiChu = String(course.ghiChu || "").trim().toLowerCase();
    let maHP = String(course.id || "").trim().toUpperCase();
    let tenMon = String(course.mon || "").trim().toLowerCase();

    // Ưu tiên nhận diện GDQP-AN
    if (
        loai.includes("gdqp") || loai.includes("quốc phòng") || loai.includes("quoc phong") ||
        ghiChu.includes("[gdqp]") ||
        maHP.includes("MILI") ||
        tenMon.includes("quốc phòng") || tenMon.includes("quân sự") || tenMon.includes("chiến đấu bộ binh")
    ) {
        return "gdqp_an";
    }

    // Nhận diện Ngoài kế hoạch
   // Nhận diện Ngoài kế hoạch
    if (
        loai.includes("nkh") || loai.includes("ngoài") || loai.includes("ngoai") ||
        ghiChu.includes("[nkh]") || ghiChu.includes("ngoài kế hoạch")
    ) {
        return "ngoai_ke_hoach";
    }

    // Mặc định: Theo kế hoạch
    return "theo_ke_hoach";
}

// 2. Kiểm tra môn học (trong tab Theo kế hoạch) là Tự chọn hay Bắt buộc
function isSubjectElective(classes) {
    // Ưu tiên kiểm tra ghi chú ở Cột Q (loaiDK) hoặc Cột P (ghiChu)
    for (let c of classes) {
        let loai = String(c.loaiDK || "").trim().toLowerCase();
        let ghiChu = String(c.ghiChu || "").trim().toLowerCase();
        if (loai.includes("tc") || loai.includes("tự chọn") || loai.includes("tu chon") || ghiChu.includes("[tc]")) {
            return true;
        }
        if (loai.includes("bb") || loai.includes("bắt buộc") || loai.includes("bat buoc")) {
            return false;
        }
    }

    // Nếu Cột Q để trống -> Tự động tra trong SYSTEM_COURSE_DATABASE (main.js)
    if (typeof SYSTEM_COURSE_DATABASE !== 'undefined' && classes.length > 0) {
        let sampleId = String(classes[0].id || "").toUpperCase();
        let sampleName = getBaseSubjectName(classes[0].mon);
        let found = SYSTEM_COURSE_DATABASE.find(db =>
            (db.code && sampleId.includes(db.code.toUpperCase())) ||
            (db.name && getBaseSubjectName(db.name) === sampleName)
        );
        if (found && String(found.type || "").endsWith("_tc")) {
            return true;
        }
    }

    return false; // Mặc định là Bắt buộc
}

// 3. Chuyển đổi qua lại giữa các nút Radio
window.onChangeSysRegMode = function(mode) {
    currentSysRegMode = mode;

    $('#lblRegModeKH').toggleClass('active', mode === 'theo_ke_hoach');
    $('#lblRegModeNKH').toggleClass('active', mode === 'ngoai_ke_hoach');
    $('#lblRegModeGDQP').toggleClass('active', mode === 'gdqp_an');

    if (mode === 'theo_ke_hoach') {
        $('#sysRegSectionTitle').html('<i class="fa-solid fa-calendar-check me-2"></i>Đăng ký theo kế hoạch');
    } else if (mode === 'ngoai_ke_hoach') {
        $('#sysRegSectionTitle').html('<i class="fa-solid fa-layer-group me-2 text-warning"></i>Đăng ký ngoài kế hoạch');
    } else {
        $('#sysRegSectionTitle').html('<i class="fa-solid fa-shield-halved me-2 text-success"></i>Giáo dục Quốc phòng - An ninh (GDQP-AN)');
    }

    renderSystemCoursesList();
};

function buildSystemFilters() {
    let nHocs = [...new Set(globalConfigHK.map(item => item[0]))];
    let hKys = [...new Set(globalConfigHK.map(item => item[1]))];
    
    let nhHtml = '<option value="">-- Tất cả năm học --</option>'; 
    nHocs.forEach(nh => nhHtml += `<option value="${nh}">${nh}</option>`); 
    $('#sysNamHocFilter').html(nhHtml);
    
    let hkHtml = '<option value="">-- Tất cả học kỳ --</option>'; 
    hKys.forEach(hk => hkHtml += `<option value="${hk}">${hk}</option>`); 
    $('#sysHocKyFilter').html(hkHtml);
}

function openSystemTkbModal() {
    if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView("Đồng bộ học phần");

    $('#sysScreen2').addClass('d-none');
    $('#sysFooterActions').addClass('d-none');
    $('#sysScreen1').removeClass('d-none');
    $('#sysSearchCourseInput').val('');

    currentSysRegMode = 'theo_ke_hoach';
    $('#regModeKeHoach').prop('checked', true);
    $('#lblRegModeKH').addClass('active');
    $('#lblRegModeNKH, #lblRegModeGDQP').removeClass('active');
    $('#sysRegSectionTitle').html('<i class="fa-solid fa-calendar-check me-2"></i>Đăng ký theo kế hoạch');

    $('#systemTkbModal').modal('show');
    $('#systemSubjectsContainer').html('<tr><td colspan="3" class="text-center text-muted py-4"><i class="fa-solid fa-spinner fa-spin fs-3 mb-2"></i><br>Đang tải danh sách học phần...</td></tr>');
    
    $.ajax({
        url: SCRIPT_URL + "?action=getSystemTKBList&mssv=" + currentUser.mssv,
        method: "GET", 
        dataType: "json",
        success: function(data) {
            globalSystemCourses = data.allCourses || [];
            userRegisteredCourseIds = (data.registeredIds || []).map(id => String(id).trim());
            
            buildSystemFilters();

            let currentMainNH = $('#namHocSelect').val();
            let currentMainHK = $('#hocKySelect').val();
            
            if (currentMainNH) $('#sysNamHocFilter').val(currentMainNH);
            if (currentMainHK) $('#sysHocKyFilter').val(currentMainHK);

            renderSystemCoursesList();
        },
        error: function() {
            $('#systemSubjectsContainer').html('<tr><td colspan="3"><div class="alert alert-danger m-0 text-center">Lỗi khi tải dữ liệu hệ thống! Vui lòng thử lại sau.</div></td></tr>');
        }
    });
}

// 4. Hàm Render Màn hình 1 (Tự ẩn/hiện GDQP-AN + Tách Bắt buộc & Tự chọn)
function renderSystemCoursesList() {
    let container = $('#systemSubjectsContainer');
    let filterNH = $('#sysNamHocFilter').val(); 
    let filterHK = $('#sysHocKyFilter').val();
    let keyword = ($('#sysSearchCourseInput').val() || "").trim().toLowerCase();
    
    // Lọc theo Năm học & Học kỳ trước để biết kỳ này có GDQP-AN không
    let semesterFiltered = globalSystemCourses.filter(c => {
        let matchNH = filterNH === "" || c.namHoc === filterNH;
        let matchHK = filterHK === "" || c.hocKy === filterHK;
        return matchNH && matchHK;
    });

    // Tự động ẩn/hiện ô GDQP-AN
    let hasGDQPInSemester = semesterFiltered.some(c => getCourseRegCategory(c) === 'gdqp_an');
    if (hasGDQPInSemester) {
        $('#lblRegModeGDQP').removeClass('d-none');
    } else {
        $('#lblRegModeGDQP').addClass('d-none');
        if (currentSysRegMode === 'gdqp_an') {
            currentSysRegMode = 'theo_ke_hoach';
            $('#regModeKeHoach').prop('checked', true);
            $('#lblRegModeKH').addClass('active');
            $('#lblRegModeNKH, #lblRegModeGDQP').removeClass('active');
            $('#sysRegSectionTitle').html('<i class="fa-solid fa-calendar-check me-2"></i>Đăng ký theo kế hoạch');
        }
    }

    // Lọc tiếp theo từ khóa tìm kiếm
    let baseFiltered = semesterFiltered.filter(c => {
        return keyword === "" || 
               String(c.mon || "").toLowerCase().includes(keyword) || 
               String(c.id || "").toLowerCase().includes(keyword);
    });

    // Đếm số môn cho từng Badge
    let setKH = new Set();
    let setNKH = new Set();
    let setGDQP = new Set();
    baseFiltered.forEach(c => {
        let baseName = getBaseSubjectName(c.mon);
        let cat = getCourseRegCategory(c);
        if (cat === 'gdqp_an') setGDQP.add(baseName);
        else if (cat === 'ngoai_ke_hoach') setNKH.add(baseName);
        else setKH.add(baseName);
    });
    $('#badgeCountKH').text(setKH.size);
    $('#badgeCountNKH').text(setNKH.size);
    $('#badgeCountGDQP').text(setGDQP.size);

    // Lọc đúng danh sách của tab Radio đang chọn
    let filteredCourses = baseFiltered.filter(c => getCourseRegCategory(c) === currentSysRegMode);

    if (filteredCourses.length === 0) {
        let emptyMap = {
            'theo_ke_hoach': 'Không có học phần nào thuộc diện <b>Đăng ký theo kế hoạch</b>.',
            'ngoai_ke_hoach': 'Không có học phần nào thuộc diện <b>Đăng ký ngoài kế hoạch</b>.',
            'gdqp_an': 'Không có học phần nào thuộc diện <b>GDQP-AN</b>.'
        };
        container.html(`<tr><td colspan="3" class="text-center text-muted py-5"><i class="fa-regular fa-folder-open fs-2 mb-2"></i><br>${emptyMap[currentSysRegMode]}</td></tr>`);
        return;
    }

    // Gom các ca học cùng Mã lớp HP
    let mergedClasses = {};
  filteredCourses.forEach(course => {
        let rawHt = course.hinhThuc || "";
        let extractedUrl = checkAndExtractUrl(rawHt);
        let cleanHt = extractedUrl ? rawHt.replace(extractedUrl, '').trim() : rawHt.trim();
        let cleanGhiChu = String(course.ghiChu || "").replace(/\[(nkh|gdqp|tc)\]/ig, "").trim();

        // Tách danh sách ngày ngoại lệ của dòng hiện tại
        let rowExceptions = String(course.ngayNgoaiLe || "")
            .split(',')
            .map(d => d.trim())
            .filter(Boolean);

        if (!mergedClasses[course.id]) {
            mergedClasses[course.id] = {
                id: course.id, mon: course.mon, gv: course.gv,
                phongList: [], thoiGianList: [], rawSchedules: [], hinhThucList: [], 
                thoiGianPhongList: [],
                hinhThuc: "", ngayBatDau: course.ngayBatDau, ngayKetThuc: course.ngayKetThuc,
                ngayNgoaiLeList: [...rowExceptions],
                ngayNgoaiLe: "",
                ghiChuList: cleanGhiChu ? [cleanGhiChu] : [],
                ghiChu: cleanGhiChu,
                loaiDK: course.loaiDK || "",
                totalPeriods: 0 // <--- THÊM DÒNG NÀY
            };
            if (cleanHt) mergedClasses[course.id].hinhThucList.push(cleanHt);
        } else {
            let currentStart = parseDateString(mergedClasses[course.id].ngayBatDau);
            let currentEnd = parseDateString(mergedClasses[course.id].ngayKetThuc);
            let newStart = parseDateString(course.ngayBatDau);
            let newEnd = parseDateString(course.ngayKetThuc);
            if (newStart && (!currentStart || newStart < currentStart)) mergedClasses[course.id].ngayBatDau = course.ngayBatDau;
            if (newEnd && (!currentEnd || newEnd > currentEnd)) mergedClasses[course.id].ngayKetThuc = course.ngayKetThuc;
            if (cleanHt && !mergedClasses[course.id].hinhThucList.includes(cleanHt)) {
                mergedClasses[course.id].hinhThucList.push(cleanHt);
            }

            // Gộp thêm ngày ngoại lệ của các ca/giai đoạn sau (tránh trùng)
            rowExceptions.forEach(d => {
                if (!mergedClasses[course.id].ngayNgoaiLeList.includes(d)) {
                    mergedClasses[course.id].ngayNgoaiLeList.push(d);
                }
            });

            // Gộp thêm ghi chú nếu có
            if (cleanGhiChu && !mergedClasses[course.id].ghiChuList.includes(cleanGhiChu)) {
                mergedClasses[course.id].ghiChuList.push(cleanGhiChu);
            }
        }

        let timeStr = (!course.thu || !course.tietBd || isNaN(course.tietBd)) 
            ? "VLE" 
            : `Thứ ${course.thu} (Tiết ${course.tietBd}-${course.tietBd + course.soTiet - 1})`;

        let isVle = (!course.thu || !course.tietBd || isNaN(course.tietBd));
        const thuNameMap = {
            2: "Thứ Hai", 3: "Thứ Ba", 4: "Thứ Tư",
            5: "Thứ Năm", 6: "Thứ Sáu", 7: "Thứ Bảy", 8: "Chủ Nhật"
        };

        let dateRangeStr = "";
        if (course.ngayBatDau && course.ngayKetThuc) {
            dateRangeStr = (course.ngayBatDau === course.ngayKetThuc)
                ? `(${course.ngayBatDau})`
                : `(${course.ngayBatDau} -> ${course.ngayKetThuc})`;
        } else if (course.ngayBatDau) {
            dateRangeStr = `(${course.ngayBatDau})`;
        }

        let timeRoomStr = "";
        if (isVle) {
            let vleParts = ["VLE", course.phong, cleanHt]
                .map(x => String(x || "").trim())
                .filter((x, idx, arr) => x && arr.indexOf(x) === idx);
            timeRoomStr = dateRangeStr
                ? `<div><span style="color: #0f172a; font-weight: 700;">${vleParts.join(', ')}</span><br><span style="color: #0f4c81; font-size: 13.5px; font-weight: 600;">${dateRangeStr}</span></div>`
                : `<div><span style="color: #0f172a; font-weight: 700;">${vleParts.join(', ')}</span></div>`;
        } else {
            let thuNum = parseInt(course.thu, 10);
            let thuStr = thuNameMap[thuNum] || `Thứ ${course.thu}`;
            let tietEnd = parseInt(course.tietBd, 10) + parseInt(course.soTiet || 1, 10) - 1;
            let tietStr = `Tiết(${course.tietBd} - ${tietEnd})`;
            let phongStr = String(course.phong || "").trim();
            let coSoStr = cleanHt;

            let mainLine = [thuStr, tietStr, phongStr, coSoStr].filter(Boolean).join(', ');
            timeRoomStr = dateRangeStr
                ? `<div><span style="color: #0f172a; font-weight: 700;">${mainLine}</span><br><span style="color: #0f4c81; font-size: 13.5px; font-weight: 600;">${dateRangeStr}</span></div>`
                : `<div><span style="color: #0f172a; font-weight: 700;">${mainLine}</span></div>`;
        }
// Cộng dồn tổng số tiết thực học (trừ VLE và trừ ngày ngoại lệ)
        if (!isVle && !cleanHt.toUpperCase().includes('VLE')) {
            let sDate = parseDateString(course.ngayBatDau);
            let eDate = parseDateString(course.ngayKetThuc) || sDate;
            let thuNum = parseInt(course.thu, 10);
            let soTiet = parseInt(course.soTiet || 1, 10);

            if (sDate && eDate && thuNum >= 2 && thuNum <= 8) {
                let targetDay = (thuNum === 8) ? 0 : (thuNum - 1);
                let cur = new Date(sDate);
                let sessionCount = 0;

                while (cur <= eDate) {
                    if (cur.getDay() === targetDay) {
                        let dStr = formatDateDDMMYYYY(cur);
                        if (!rowExceptions.includes(dStr)) {
                            sessionCount++;
                        }
                    }
                    cur.setDate(cur.getDate() + 1);
                }
                mergedClasses[course.id].totalPeriods += (sessionCount * soTiet);
            }
        }

        if (!mergedClasses[course.id].thoiGianList.includes(timeStr)) {
            mergedClasses[course.id].thoiGianList.push(timeStr);
            mergedClasses[course.id].rawSchedules.push({ thu: course.thu, tietBd: course.tietBd, soTiet: course.soTiet });
        }
        if (!mergedClasses[course.id].phongList.includes(course.phong)) mergedClasses[course.id].phongList.push(course.phong);
        if (!mergedClasses[course.id].thoiGianPhongList.includes(timeRoomStr)) {
            mergedClasses[course.id].thoiGianPhongList.push(timeRoomStr);
        }
    });

    for (let id in mergedClasses) {
        let classObj = mergedClasses[id];
        let htList = classObj.hinhThucList;
        let hasNonVle = htList.some(ht => !ht.toUpperCase().includes('VLE'));
        if (hasNonVle) htList = htList.filter(ht => !ht.toUpperCase().includes('VLE'));
        classObj.hinhThuc = htList.join('<br>');

        // Sắp xếp và ghép toàn bộ ngày ngoại lệ + ghi chú
        classObj.ngayNgoaiLeList.sort((a, b) => {
            let dA = parseDateString(a), dB = parseDateString(b);
            return (dA ? dA.getTime() : 0) - (dB ? dB.getTime() : 0);
        });
        classObj.ngayNgoaiLe = classObj.ngayNgoaiLeList.join(', ');
        classObj.ghiChu = classObj.ghiChuList.join(' | ');
    }

    // Gom các lớp cùng Tên môn học
    groupedSystemCourses = {};
    for (let id in mergedClasses) {
        let c = mergedClasses[id];
        let subjectName = getBaseSubjectName(c.mon); 
        if (!groupedSystemCourses[subjectName]) {
            groupedSystemCourses[subjectName] = { displayName: c.mon, classes: [] };
        }
        groupedSystemCourses[subjectName].classes.push(c);
    }

    let globalClaimedTkbRows = [];

    // Hàm tạo HTML cho từng dòng môn học
    const buildSubjectRowHtml = (key, borderAccent) => {
        let subject = groupedSystemCourses[key];
        let syncedCount = 0; 
        let copiedCount = 0;

        subject.classes.forEach(c => {
            let cleanClassId = String(c.id).trim();
            if (userRegisteredCourseIds.some(id => String(id).trim() === cleanClassId)) {
                syncedCount++;
            } else {
                let isCopied = globalTkbData.some(tkb => {
                    if (tkb.isSystem) return false;
                    let hasValidClassId = tkb.classId && String(tkb.classId).trim() !== "";
                    if (hasValidClassId) {
                        if (String(tkb.classId).trim() === cleanClassId) {
                            if (!globalClaimedTkbRows.includes(tkb.sheetRowIndex)) {
                                globalClaimedTkbRows.push(tkb.sheetRowIndex);
                                return true;
                            }
                        }
                        return false;
                    } else {
                        if (getBaseSubjectName(tkb.mon) === getBaseSubjectName(c.mon)) {
                            return c.rawSchedules.some(sch => {
                                let isVle = (c.hinhThuc || '').toUpperCase().includes('VLE');
                                let matchTime = isVle || (tkb.thu == sch.thu && tkb.tietBd == sch.tietBd && tkb.soTiet == sch.soTiet);
                                let matchDate = (tkb.ngayBatDau === c.ngayBatDau) && (tkb.ngayKetThuc === c.ngayKetThuc);
                                let matchGv = true;
                                let tkbGv = String(tkb.gv || "").replace(/-/g, '').trim().toLowerCase();
                                let cGv = String(c.gv || "").replace(/-/g, '').trim().toLowerCase();
                                if (cGv !== "" && tkbGv !== "" && cGv !== tkbGv) matchGv = false;
                                if (matchTime && matchDate && matchGv) {
                                    if (!globalClaimedTkbRows.includes(tkb.sheetRowIndex)) {
                                        globalClaimedTkbRows.push(tkb.sheetRowIndex);
                                        return true;
                                    }
                                }
                                return false;
                            });
                        }
                        return false;
                    }
                });
                if (isCopied) copiedCount++;
            }
        });

        let badgeHtml = '';
        if (syncedCount > 0) badgeHtml += `<span class="badge bg-primary ms-2" title="Đã đồng bộ"><i class="fa-solid fa-link"></i> ${syncedCount}</span>`;
        if (copiedCount > 0) badgeHtml += `<span class="badge bg-success ms-2" title="Đã sao chép"><i class="fa-solid fa-copy"></i> ${copiedCount}</span>`;

        return `
        <tr style="cursor: pointer; transition: background 0.2s;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background=''" onclick="openSubjectDetail('${key}')">
            <td class="text-start fw-bold text-primary align-middle" style="font-size: 15.5px; border-left: 4px solid ${borderAccent};">
                <i class="fa-solid fa-folder-open me-2 text-warning"></i> ${subject.displayName} ${badgeHtml}
            </td>
            <td class="text-center align-middle"><span class="badge bg-secondary" style="font-size: 13.5px;">${subject.classes.length} lớp</span></td>
            <td class="text-center align-middle"><button class="btn btn-sm btn-light border text-primary fw-bold">Xem lớp <i class="fa-solid fa-chevron-right ms-1"></i></button></td>
        </tr>`;
    };

    let html = '';

    // Nếu đang ở tab "Đăng ký theo kế hoạch" -> Tách 2 nhóm: Bắt buộc & Tự chọn
   if (currentSysRegMode === 'theo_ke_hoach' || currentSysRegMode === 'ngoai_ke_hoach') {
        let batBuocKeys = [];
        let tuChonKeys = [];

        for (let key in groupedSystemCourses) {
            if (isSubjectElective(groupedSystemCourses[key].classes)) {
                tuChonKeys.push(key);
            } else {
                batBuocKeys.push(key);
            }
        }

        let bbBorder = currentSysRegMode === 'theo_ke_hoach' ? '#0f4c81' : '#f59e0b';
        let tcBorder = currentSysRegMode === 'theo_ke_hoach' ? '#0ea5e9' : '#fb923c';

        if (batBuocKeys.length > 0) {
            html += `
            <tr class="sys-subgroup-row sys-subgroup-bb">
                <td colspan="3" class="text-start fw-bold py-2 px-3">
                    <i class="fa-solid fa-bookmark me-2"></i>Bắt buộc <span class="badge rounded-pill bg-primary ms-1">${batBuocKeys.length} môn</span>
                </td>
            </tr>`;
            batBuocKeys.forEach(key => { html += buildSubjectRowHtml(key, bbBorder); });
        }

        if (tuChonKeys.length > 0) {
            html += `
            <tr class="sys-subgroup-row sys-subgroup-tc">
                <td colspan="3" class="text-start fw-bold py-2 px-3">
                    <i class="fa-solid fa-list-check me-2"></i>Tự chọn <span class="badge rounded-pill bg-info text-dark ms-1">${tuChonKeys.length} môn</span>
                </td>
            </tr>`;
            tuChonKeys.forEach(key => { html += buildSubjectRowHtml(key, tcBorder); });
        }
    } else {
        // Tab GDQP-AN -> Hiện bình thường
        for (let key in groupedSystemCourses) {
            html += buildSubjectRowHtml(key, '#16a34a');
        }
    }
    
    container.html(html);
}

window.openSubjectDetail = function(subjectKey) {
    currentSysSubjectKey = subjectKey;
    let subject = groupedSystemCourses[subjectKey];
    $('#sysDetailSubjectName').html(`<i class="fa-solid fa-book-open me-2"></i> ${subject.displayName}`);
    
    let html = '';
    let localClaimedTkbRows = []; // BẢN VÁ: Tránh trùng lặp trong nội bộ Detail
    
    subject.classes.forEach(c => {
        let cleanClassId = String(c.id).trim();
        let isSynced = userRegisteredCourseIds.some(id => String(id).trim() === cleanClassId);
        
        let copiedRowIndices = [];
        c.rawSchedules.forEach(sch => {
            globalTkbData.forEach(tkb => {
                if (!tkb.isSystem) {
                    let hasValidClassId = tkb.classId && String(tkb.classId).trim() !== "";
                    
                    if (hasValidClassId) {
                        if (String(tkb.classId).trim() === cleanClassId) {
                            if (!copiedRowIndices.includes(tkb.sheetRowIndex) && !localClaimedTkbRows.includes(tkb.sheetRowIndex)) {
                                copiedRowIndices.push(tkb.sheetRowIndex);
                                localClaimedTkbRows.push(tkb.sheetRowIndex);
                            }
                        }
                    } else {
                        if (getBaseSubjectName(tkb.mon) === getBaseSubjectName(c.mon)) {
                            let isVle = (c.hinhThuc || '').toUpperCase().includes('VLE');
                            let matchTime = isVle || (tkb.thu == sch.thu && tkb.tietBd == sch.tietBd && tkb.soTiet == sch.soTiet);
                            let matchDate = (tkb.ngayBatDau === c.ngayBatDau) && (tkb.ngayKetThuc === c.ngayKetThuc);
                            
                            // BẢN VÁ
                            let matchGv = true;
                            let tkbGv = String(tkb.gv || "").replace(/-/g, '').trim().toLowerCase();
                            let cGv = String(c.gv || "").replace(/-/g, '').trim().toLowerCase();
                            if (cGv !== "" && tkbGv !== "" && cGv !== tkbGv) matchGv = false;
                            
                            if (matchTime && matchDate && matchGv) {
                                if (!copiedRowIndices.includes(tkb.sheetRowIndex) && !localClaimedTkbRows.includes(tkb.sheetRowIndex)) {
                                    copiedRowIndices.push(tkb.sheetRowIndex);
                                    localClaimedTkbRows.push(tkb.sheetRowIndex);
                                }
                            }
                        }
                    }
                }
            });
        });

        let isCopied = !isSynced && (copiedRowIndices.length > 0);
        let rowBg = (isSynced || isCopied) ? "background-color: #f8fafc;" : "background-color: #ffffff;";
       let dateDisplay = (c.ngayBatDau && c.ngayKetThuc) ? `<span style="font-weight: 500; color: #1e293b;">Từ ${c.ngayBatDau}</span><br>đến <span style="font-weight: 500; color: #1e293b;">${c.ngayKetThuc}</span>` : '-';
// --- XỬ LÝ NỘI DUNG CỘT GHI CHÚ ---
        let ghiChuParts = [];
        if (c.ngayNgoaiLe && c.ngayNgoaiLe.trim() !== "") {
            ghiChuParts.push(`<span class="text-danger fw-bold"><i class="fa-solid fa-calendar-xmark me-1"></i>Nghỉ: ${c.ngayNgoaiLe}</span>`);
        }
        if (c.ghiChu && c.ghiChu.trim() !== "") {
            ghiChuParts.push(`<span class="text-muted small">${c.ghiChu}</span>`);
        }
        let ghiChuDisplay = ghiChuParts.length > 0 ? ghiChuParts.join('<br>') : '-';
        let checkboxHtml = '';
        let statusHtml = '';

        if (isSynced) {
            checkboxHtml = `<i class="fa-solid fa-check text-primary fs-5"></i>`;
            statusHtml = `
                <span class="badge bg-primary mb-2 w-100 py-2"><i class="fa-solid fa-link"></i> Đã đồng bộ</span>
                <button class="btn btn-sm btn-outline-danger fw-bold w-100 shadow-sm" onclick="cancelSystemSyncDirect('${c.id}', event)"><i class="fa-solid fa-trash me-1"></i> Hủy</button>
            `;
        } else if (isCopied) {
            checkboxHtml = `<i class="fa-solid fa-check text-success fs-5"></i>`;
            statusHtml = `
                <span class="badge bg-success mb-2 w-100 py-2"><i class="fa-solid fa-copy"></i> Đã sao chép</span>
                <button class="btn btn-sm btn-outline-danger fw-bold w-100 shadow-sm" onclick="cancelPersonalCopyDirect('${copiedRowIndices.join(',')}', event)"><i class="fa-solid fa-trash me-1"></i> Hủy</button>
            `;
        } else {
            checkboxHtml = `<input class="form-check-input system-course-checkbox shadow-sm border-secondary" type="checkbox" value="${c.id}" style="width: 22px; height: 22px; cursor: pointer;" onclick="handleSelectClass('${c.id}', '${subjectKey}', event)">`;
            statusHtml = `<span class="text-muted small">Chưa đăng ký</span>`;
        }

      html += `
        <tr style="cursor: pointer; ${rowBg}" onclick="handleRowClick('${c.id}', '${subjectKey}', ${isSynced}, ${isCopied}, event)">
            <td class="text-center align-middle">${checkboxHtml}</td>
            <td class="text-center fw-bold text-secondary align-middle">${c.id}</td>
            <td class="text-center align-middle">${c.hinhThuc || '-'}</td>
            
            <!-- HIỂN THỊ ĐẦY ĐỦ TỪNG CA / GIAI ĐOẠN HỌC -->
            <td class="text-start align-middle" style="min-width: 280px;">
                <div style="font-size: 15px; color: #0f172a; line-height: 1.55;">
                    ${c.thoiGianPhongList.join('<hr class="my-2 border-secondary-subtle">')}
                </div>
            </td>
            
            <td class="text-center text-warning-emphasis fw-bold align-middle">${c.gv || '-'}</td>
            <td class="text-center align-middle" style="font-size: 14.5px;">${dateDisplay}</td>
            <td class="text-center align-middle">
                <span class="badge bg-primary-subtle text-primary border border-primary-subtle fw-bold" style="font-size: 13.5px;">
                    ${c.totalPeriods > 0 ? c.totalPeriods + ' tiết' : '-'}
                </span>
            </td>
            <td class="text-center align-middle" style="font-size: 13px;">${ghiChuDisplay}</td>
            <td class="text-center align-middle">${statusHtml}</td>
        </tr>
        `;

    });

    $('#systemClassesContainer').html(html);
    
    $('#sysScreen1').addClass('d-none');
    $('#sysScreen2').removeClass('d-none');
    $('#sysFooterActions').removeClass('d-none');
    
    updateFooterActionButtons(subjectKey);
};

// 2. XỬ LÝ CLICK VÀO DÒNG ĐỂ TÍCH CHỌN LỚP
window.handleRowClick = function(classId, subjectKey, isSynced, isCopied, event) {
    if (isSynced || isCopied) return;
    
    let targetCheckbox = $(`.system-course-checkbox[value="${classId}"]`);
    if (targetCheckbox.length) {
        let currentChecked = targetCheckbox.is(':checked');
        if (!currentChecked) {
            handleSelectClass(classId, subjectKey, event);
        } else {
            targetCheckbox.prop('checked', false);
            updateFooterActionButtons(subjectKey);
        }
    }
};
// BIẾN LƯU VẾT XÁC NHẬN BỎ QUA CẢNH BÁO TRÙNG
let bypassOverlapCheck = false;

// 1. LOGIC CHỌN LỚP (CÓ CẢNH BÁO TRÙNG HỌC PHẦN)
window.handleSelectClass = function(newClassId, subjectKey, event) {
    if (event) event.stopPropagation();

    let subject = groupedSystemCourses[subjectKey];
    let newCourseList = globalSystemCourses.filter(c => String(c.id).trim() === String(newClassId).trim());

    if (newCourseList.length > 0 && subject && !bypassOverlapCheck) {
        let allOverlaps = [];
        let allCampusConflicts = [];

        newCourseList.forEach(courseSlot => {
            // 1. Kiểm tra trùng tiết
            let list = checkClassOverlap(courseSlot, subject.displayName);
            list.forEach(item => {
                if (!allOverlaps.includes(item)) allOverlaps.push(item);
            });

            // 2. Kiểm tra khác cơ sở trong cùng 1 buổi
            let campusList = checkDifferentCampusInSession(courseSlot, subject.displayName);
            campusList.forEach(item => {
                if (!allCampusConflicts.includes(item)) allCampusConflicts.push(item);
            });
        });

        if (allOverlaps.length > 0 || allCampusConflicts.length > 0) {
            let msgHtml = '';

            if (allOverlaps.length > 0) {
                msgHtml += `<div>Lớp học <strong>(${newClassId})</strong> bị <b class="text-danger">trùng lịch</b> với các học phần sau:</div>`;
                msgHtml += `<ul class="text-start text-danger mt-2 mb-3 ps-3">${allOverlaps.map(x => `<li>${x}</li>`).join('')}</ul>`;
            }

            if (allCampusConflicts.length > 0) {
                msgHtml += `<div>Lớp học <strong>(${newClassId})</strong> học <b class="text-warning-emphasis">khác cơ sở trong cùng 1 buổi</b> với:</div>`;
                msgHtml += `<ul class="text-start text-warning-emphasis mt-2 mb-0 ps-3">${allCampusConflicts.map(x => `<li>${x}</li>`).join('')}</ul>`;
            }

            $('#overlapWarningMessage').html(msgHtml);

            $('#btnCancelOverlapAction').off('click').on('click', function() {
                $(`.system-course-checkbox[value="${newClassId}"]`).prop('checked', false);
                updateFooterActionButtons(subjectKey);
            });

            $('#btnForceRegisterAction').off('click').on('click', function() {
                bypassOverlapCheck = true;
                $('#overlapWarningModal').modal('hide');
                $('.system-course-checkbox').prop('checked', false);
                $(`.system-course-checkbox[value="${newClassId}"]`).prop('checked', true);
                updateFooterActionButtons(subjectKey);
                setTimeout(() => { bypassOverlapCheck = false; }, 1000);
            });

            $('#overlapWarningModal').modal('show');
            return;
        }
    }

    $('.system-course-checkbox').prop('checked', false);
    $(`.system-course-checkbox[value="${newClassId}"]`).prop('checked', true);
    updateFooterActionButtons(subjectKey);
};
// 4. HÀM CẬP NHẬT GIAO DIỆN NÚT CHÂN TRANG (TỰ ĐỔI THÀNH NÚT "CHUYỂN LỚP HỌC")
function updateFooterActionButtons(subjectKey) {
    let subject = groupedSystemCourses[subjectKey];
    if (!subject) return;

    let localClaimedTkbRows = []; // BẢN VÁ

    let existingSyncedClass = subject.classes.find(c => userRegisteredCourseIds.includes(String(c.id).trim()));
    let existingCopiedClass = subject.classes.find(c => {
        let copiedRowIndices = [];
        c.rawSchedules.forEach(sch => {
            globalTkbData.forEach(tkb => {
                if (!tkb.isSystem) {
                    let hasValidClassId = tkb.classId && String(tkb.classId).trim() !== "";
                    
                    if (hasValidClassId) {
                        if (String(tkb.classId).trim() === String(c.id).trim()) {
                            if (!copiedRowIndices.includes(tkb.sheetRowIndex) && !localClaimedTkbRows.includes(tkb.sheetRowIndex)) {
                                copiedRowIndices.push(tkb.sheetRowIndex);
                                localClaimedTkbRows.push(tkb.sheetRowIndex);
                            }
                        }
                    } else {
                        if (getBaseSubjectName(tkb.mon) === getBaseSubjectName(c.mon)) {
                            let isVle = (c.hinhThuc || '').toUpperCase().includes('VLE');
                            let matchTime = isVle || (tkb.thu == sch.thu && tkb.tietBd == sch.tietBd && tkb.soTiet == sch.soTiet);
                            let matchDate = (tkb.ngayBatDau === c.ngayBatDau) && (tkb.ngayKetThuc === c.ngayKetThuc);
                            
                            // BẢN VÁ
                            let matchGv = true;
                            let tkbGv = String(tkb.gv || "").replace(/-/g, '').trim().toLowerCase();
                            let cGv = String(c.gv || "").replace(/-/g, '').trim().toLowerCase();
                            if (cGv !== "" && tkbGv !== "" && cGv !== tkbGv) matchGv = false;
                            
                            if (matchTime && matchDate && matchGv) {
                                if (!copiedRowIndices.includes(tkb.sheetRowIndex) && !localClaimedTkbRows.includes(tkb.sheetRowIndex)) {
                                    copiedRowIndices.push(tkb.sheetRowIndex);
                                    localClaimedTkbRows.push(tkb.sheetRowIndex);
                                }
                            }
                        }
                    }
                }
            });
        });
        return copiedRowIndices.length > 0;
    });

    let existingRegisteredClass = existingSyncedClass || existingCopiedClass;
    let selectedCheckbox = $('.system-course-checkbox:checked');

    if (existingRegisteredClass && selectedCheckbox.length > 0 && selectedCheckbox.val() !== existingRegisteredClass.id) {
        let switchBtnHtml = `
            <button type="button" class="btn text-white px-4 fw-bold shadow-sm" style="background-color: #f97316;" onclick="saveSystemTkbSelection('switch_class')" id="btnSwitchClassMode">
                <i class="fa-solid fa-right-left me-2"></i> Chuyển sang lớp này
            </button>
        `;
        $('#sysFooterActions').html(switchBtnHtml);
    } else {
        let defaultBtnsHtml = `
            <button type="button" class="btn text-white px-3 fw-bold shadow-sm" style="background-color: #0f4c81;" onclick="saveSystemTkbSelection('personal')" id="btnSavePersonalTkbMode">
                <i class="fa-solid fa-copy me-1"></i> Sao chép (Cá nhân)
            </button>
            <!-- <button type="button" class="btn text-white px-3 fw-bold shadow-sm ${subject.classes.length === 1 ? '' : 'd-none'}" style="background-color: #0f4c81; border: 1px solid #ffffff;" onclick="saveSystemTkbSelection('system')" id="btnSaveSystemTkb">
                <i class="fa-solid fa-cloud-arrow-down me-1"></i> Đồng bộ (Hệ thống)
            </button> -->
        `;
        $('#sysFooterActions').html(defaultBtnsHtml);
    }
}

// HÀM QUAY TRỞ LẠI
window.backToSysScreen1 = function() {
    $('#sysScreen2').addClass('d-none');
    $('#sysScreen1').removeClass('d-none');
    $('#sysFooterActions').addClass('d-none');
    renderSystemCoursesList();
}

// HÀM KIỂM TRA TRÙNG LỊCH HỌC (LOẠI TRỪ LỚP VLE)
function checkClassOverlap(newClassObj, subjectDisplayName) {
    let isVle = (newClassObj.hinhThuc || '').toUpperCase().includes('VLE') || 
                (newClassObj.thoiGianList || []).some(t => t.includes('VLE'));
    if (isVle) return [];

    let newThu = parseInt(newClassObj.thu);
    let newTietBd = parseInt(newClassObj.tietBd);
    let newSoTiet = parseInt(newClassObj.soTiet || 1);
    let newTietKt = newTietBd + newSoTiet - 1;

    let newStartDate = parseDateString(newClassObj.ngayBatDau);
    let newEndDate = parseDateString(newClassObj.ngayKetThuc);

    let overlaps = [];

    globalTkbData.forEach(existingCourse => {
        if (subjectDisplayName && getBaseSubjectName(existingCourse.mon) === getBaseSubjectName(subjectDisplayName)) return;
        if ((existingCourse.hinhThuc || '').toUpperCase().includes('VLE')) return;

        if (parseInt(existingCourse.thu) === newThu) {
            let existingTietBd = parseInt(existingCourse.tietBd);
            let existingTietKt = existingTietBd + parseInt(existingCourse.soTiet || 1) - 1;

            if (Math.max(newTietBd, existingTietBd) <= Math.min(newTietKt, existingTietKt)) {
                let isDateOverlap = true;
                if (newStartDate && newEndDate && existingCourse.ngayBatDau && existingCourse.ngayKetThuc) {
                    let exStartDate = parseDateString(existingCourse.ngayBatDau);
                    let exEndDate = parseDateString(existingCourse.ngayKetThuc);
                    if (exStartDate && exEndDate) {
                        isDateOverlap = (newStartDate <= exEndDate && newEndDate >= exStartDate);
                    }
                }

                if (isDateOverlap) {
                    let thuText = newThu === 8 ? "Chủ nhật" : "Thứ " + newThu;
                    let label = `<strong>${existingCourse.mon}</strong> (${thuText}, Tiết ${existingTietBd}-${existingTietKt})`;
                    if (!overlaps.includes(label)) overlaps.push(label);
                }
            }
        }
    });

    return overlaps;
}
// ==========================================================
// OVERLAY LOADING TOÀN TRANG KHI ĐỒNG BỘ / SAO CHÉP / HỦY LỚP
// ==========================================================
// ==========================================================
// OVERLAY LOADING TOÀN TRANG KHI ĐỒNG BỘ / SAO CHÉP / HỦY LỚP
// ==========================================================
window.sysSyncCountdownTimer = null;

window.showSystemSyncFullLoader = function(message = "Đang xử lý dữ liệu...", startSec = 6) {
    if (!document.getElementById('sysSyncFullLoader')) {
        $('body').append(`
            <div id="sysSyncFullLoader" style="position: fixed; inset: 0; z-index: 20000; background: rgba(15, 23, 42, 0.55); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center;">
                <div class="bg-white shadow-lg text-center px-5 py-4" style="border-radius: 18px; min-width: 280px; max-width: 90vw; border-top: 4px solid #0f4c81;">
                    <div class="spinner-border mb-3" role="status" style="width: 3rem; height: 3rem; color: #0f4c81;"></div>
                    <div id="sysSyncFullLoaderMsg" class="fw-bold" style="color: #0f4c81; font-size: 16px;"></div>
                    <div id="sysSyncFullLoaderCountdown" class="fw-bold text-secondary mt-2" style="font-size: 14.5px;"></div>
                    <div class="text-muted small mt-1">Vui lòng không đóng trình duyệt hoặc thao tác thêm...</div>
                </div>
            </div>
        `);
    }

    if (window.sysSyncCountdownTimer) {
        clearInterval(window.sysSyncCountdownTimer);
        window.sysSyncCountdownTimer = null;
    }

    let timeLeft = startSec;
    $('#sysSyncFullLoaderMsg').text(message);
    $('#sysSyncFullLoaderCountdown').html(`Vui lòng chờ trong <span id="sysSyncCountdownNum" class="text-danger fs-5">${timeLeft}</span> giây...`);
    $('#sysSyncFullLoader').fadeIn(120);

    window.sysSyncCountdownTimer = setInterval(function() {
        timeLeft--;
        if (timeLeft > 0) {
            $('#sysSyncCountdownNum').text(timeLeft);
        } else {
            clearInterval(window.sysSyncCountdownTimer);
            window.sysSyncCountdownTimer = null;
            $('#sysSyncFullLoaderCountdown').text('Đang hoàn tất đồng bộ...');
        }
    }, 1000);
};

window.hideSystemSyncFullLoader = function() {
    if (window.sysSyncCountdownTimer) {
        clearInterval(window.sysSyncCountdownTimer);
        window.sysSyncCountdownTimer = null;
    }
    $('#sysSyncFullLoader').fadeOut(150);
};
window.saveSystemTkbSelection = function(syncType = 'system') {
    let selectedIds = []; 
    $('.system-course-checkbox:checked').each(function() { selectedIds.push($(this).val()); });
    
    if (selectedIds.length === 0) {
        alert("Vui lòng tích chọn 1 lớp để tiếp tục!");
        return;
    }

    let selectedClassId = selectedIds[0];
    let subject = groupedSystemCourses[currentSysSubjectKey];

    // ==========================================================
    // 1. CHẾ ĐỘ: CHUYỂN LỚP HỌC
    // ==========================================================
    if (syncType === 'switch_class') {
        let existingSyncedClass = subject.classes.find(c => userRegisteredCourseIds.includes(String(c.id).trim()));
        
        let existingCopiedClass = subject.classes.find(c => {
            return globalTkbData.some(tkb => {
                if (tkb.isSystem) return false;
                if (tkb.classId && String(tkb.classId).trim() !== "") {
                    return String(tkb.classId).trim() === String(c.id).trim();
                }
                return getBaseSubjectName(tkb.mon) === getBaseSubjectName(c.mon) && 
                       tkb.ngayBatDau === c.ngayBatDau && tkb.ngayKetThuc === c.ngayKetThuc;
            });
        });

        let oldClassId = existingSyncedClass ? existingSyncedClass.id : (existingCopiedClass ? existingCopiedClass.id : "");
        let msgHtml = `Bạn có chắc chắn muốn <strong class="text-danger">HỦY</strong> đăng ký lớp cũ <strong>(${oldClassId})</strong> và <strong class="text-success">CHUYỂN SANG</strong> lớp mới <strong>(${selectedClassId})</strong> không?`;
        $('#confirmSwitchMessage').html(msgHtml);

        $('#btnConfirmSwitchClassAction').off('click').on('click', function() {
            $('#confirmSwitchClassModal').modal('hide');
            showSystemSyncFullLoader(`Đang chuyển sang lớp ${selectedClassId}...`);

            let btn = $('#btnSwitchClassMode');
            if (btn.length) btn.prop('disabled', true);

            if (existingSyncedClass) {
                userRegisteredCourseIds = userRegisteredCourseIds.filter(id => String(id).trim() !== String(existingSyncedClass.id).trim());
                if (!userRegisteredCourseIds.includes(String(selectedClassId).trim())) {
                    userRegisteredCourseIds.push(String(selectedClassId).trim());
                }
                
                globalTkbData = globalTkbData.filter(tkb => !(tkb.isSystem && String(tkb.classId).trim() === String(existingSyncedClass.id).trim()));
                
                postToGAS({ action: "saveSystemTkbSelection", mssv: currentUser.mssv, courseIds: userRegisteredCourseIds.join(',') }, function() {
                    loadThoiGianBieu(); 
                    loadDeadlines();
                    setTimeout(() => {
                        openSubjectDetail(currentSysSubjectKey);
                        hideSystemSyncFullLoader();
                        alert("Đã chuyển lớp thành công (Trạng thái: Đã đồng bộ)!");
                    }, 500);
                }, function() {
                    hideSystemSyncFullLoader();
                    alert("Lỗi kết nối máy chủ!");
                    openSubjectDetail(currentSysSubjectKey);
                });
                
            } else if (existingCopiedClass) {
                let indicesToDelete = [];
                globalTkbData.forEach(tkb => {
                    if (!tkb.isSystem) {
                        let hasValidClassId = tkb.classId && String(tkb.classId).trim() !== "";
                        let isTarget = false;
                        
                        if (hasValidClassId) {
                            isTarget = (String(tkb.classId).trim() === String(oldClassId).trim());
                        } else {
                            let matchName = getBaseSubjectName(tkb.mon) === getBaseSubjectName(subject.displayName);
                            let matchDate = (tkb.ngayBatDau === existingCopiedClass.ngayBatDau) && (tkb.ngayKetThuc === existingCopiedClass.ngayKetThuc);
                            isTarget = matchName && matchDate;
                        }

                        if (isTarget && tkb.sheetRowIndex && String(tkb.sheetRowIndex).indexOf("TEMP_") === -1) {
                            indicesToDelete.push(tkb.sheetRowIndex);
                        }
                    }
                });

                let copyNewClassFunc = function() {
                    let coursesToCopyRaw = globalSystemCourses.filter(c => String(c.id).trim() === String(selectedClassId).trim());
                    if (coursesToCopyRaw.length > 0) {
                        let coursesToCopy = coursesToCopyRaw.map(newCourseObj => {
                            let isVle = (newCourseObj.hinhThuc || '').toUpperCase().includes('VLE');
                            let baseHinhThuc = newCourseObj.hinhThuc || (isVle ? "VLE" : "");
                            let cleanHinhThuc = baseHinhThuc.replace(/#[a-zA-Z0-9_]+/g, '').trim();
                            
                            return {
                                id: newCourseObj.id,
                                classId: newCourseObj.id,
                                mon: newCourseObj.mon,
                                thu: newCourseObj.thu || (isVle ? 99 : 2),
                                tietBd: newCourseObj.tietBd || (isVle ? 99 : 1),
                                soTiet: newCourseObj.soTiet || 1,
                                thoiGian: newCourseObj.thoiGian || (isVle ? "VLE" : ""),
                                hinhThuc: cleanHinhThuc + " #" + newCourseObj.id,
                                phong: newCourseObj.phong || (isVle ? "VLE" : ""),
                                gv: newCourseObj.gv || "",
                                color: newCourseObj.color || "#e0f2fe",
                                ngayBatDau: newCourseObj.ngayBatDau || "",
                                ngayKetThuc: newCourseObj.ngayKetThuc || "",
                                ngayNgoaiLe: newCourseObj.ngayNgoaiLe || ""
                            };
                        });

                        postToGAS({ action: "copySystemTkbToPersonal", mssv: currentUser.mssv, courses: coursesToCopy }, function() {
                            $.ajax({
                                url: SCRIPT_URL + "?action=getTKBUser&mssv=" + currentUser.mssv,
                                method: "GET", dataType: "json", cache: false,
                                success: function(data) {
                                    processTKBData(data);
                                    loadDeadlines();
                                    openSubjectDetail(currentSysSubjectKey);
                                    alert("Đã chuyển lớp thành công (Trạng thái: Đã sao chép)!");
                                },
                                error: function() {
                                    alert("Đã chuyển lớp nhưng lỗi tải lại lịch, vui lòng bấm Làm mới!");
                                },
                                complete: function() {
                                    hideSystemSyncFullLoader();
                                }
                            });
                        }, function() {
                            hideSystemSyncFullLoader();
                            alert("Lỗi kết nối máy chủ khi đăng ký lớp mới!");
                            openSubjectDetail(currentSysSubjectKey);
                        });
                    } else {
                        hideSystemSyncFullLoader();
                    }
                };

                if (indicesToDelete.length > 0) {
                    postToGAS({ action: "deleteMultipleTKBRows", rowIndices: indicesToDelete.join(','), mssv: currentUser.mssv }, function() { copyNewClassFunc(); }, function() { copyNewClassFunc(); });
                } else { 
                    copyNewClassFunc(); 
                }
            } else {
                hideSystemSyncFullLoader();
            }
        });

        $('#confirmSwitchClassModal').modal('show');
        return;
    }

    // ==========================================================
    // 2. CHẾ ĐỘ: ĐỒNG BỘ HỆ THỐNG
    // ==========================================================
    if (syncType === 'system') {
        let btn = $('#btnSaveSystemTkb'); 
        let originalText = btn.html();
        btn.prop('disabled', true);
        showSystemSyncFullLoader(`Đang đồng bộ lớp ${selectedClassId}...`);

        let newArray = [...userRegisteredCourseIds];
        selectedIds.forEach(id => { 
            let cleanId = String(id).trim();
            if(!newArray.includes(cleanId)) newArray.push(cleanId); 
        });

        postToGAS({ action: "saveSystemTkbSelection", mssv: currentUser.mssv, courseIds: newArray.join(',') }, function() {
            userRegisteredCourseIds = newArray; 
            btn.html(originalText).prop('disabled', false); 
            openSubjectDetail(currentSysSubjectKey);
            loadThoiGianBieu(); 
            loadDeadlines();
            hideSystemSyncFullLoader();
            alert("Đã đồng bộ thành công!"); 
        }, function() {
            hideSystemSyncFullLoader();
            alert("Lỗi kết nối máy chủ!");
            btn.html(originalText).prop('disabled', false);
            openSubjectDetail(currentSysSubjectKey);
        });
    } 
    // ==========================================================
    // 3. CHẾ ĐỘ: SAO CHÉP (CÁ NHÂN)
    // ==========================================================
    else if (syncType === 'personal') {
        let btn = $('#btnSavePersonalTkbMode'); 
        let originalText = btn.html();
        btn.prop('disabled', true);
        showSystemSyncFullLoader(`Đang sao chép lớp ${selectedClassId} vào Thời khóa biểu...`);

        let coursesToCopy = globalSystemCourses.filter(c => selectedIds.includes(String(c.id))).map(c => {
            let isVle = (c.hinhThuc || '').toUpperCase().includes('VLE');
            let baseHinhThuc = c.hinhThuc || (isVle ? "VLE" : "");
            let cleanHinhThuc = baseHinhThuc.replace(/#[a-zA-Z0-9_]+/g, '').trim();
            
            return {
                id: c.id, 
                classId: c.id,
                mon: c.mon,
                thu: c.thu || (isVle ? 99 : 2),
                tietBd: c.tietBd || (isVle ? 99 : 1),
                soTiet: c.soTiet || 1,
                thoiGian: c.thoiGian || (isVle ? "VLE" : ""),
                hinhThuc: cleanHinhThuc + " #" + c.id, 
                phong: c.phong || (isVle ? "VLE" : ""),
                gv: c.gv || "", color: c.color || "#e0f2fe",
                ngayBatDau: c.ngayBatDau || "", ngayKetThuc: c.ngayKetThuc || "", ngayNgoaiLe: c.ngayNgoaiLe || ""
            };
        });

        postToGAS({ action: "copySystemTkbToPersonal", mssv: currentUser.mssv, courses: coursesToCopy }, function() {
            $.ajax({
                url: SCRIPT_URL + "?action=getTKBUser&mssv=" + currentUser.mssv,
                method: "GET", dataType: "json", cache: false,
                success: function(data) {
                    processTKBData(data);
                    loadDeadlines();
                    btn.html(originalText).prop('disabled', false);
                    openSubjectDetail(currentSysSubjectKey);
                    alert("Đã sao chép thành công!");
                },
                error: function() {
                    btn.html(originalText).prop('disabled', false);
                    alert("Đã sao chép nhưng lỗi tải lại lịch, vui lòng bấm Làm mới!");
                },
                complete: function() {
                    hideSystemSyncFullLoader();
                }
            });
        }, function() {
            hideSystemSyncFullLoader();
            alert("Lỗi kết nối máy chủ!");
            btn.html(originalText).prop('disabled', false);
            openSubjectDetail(currentSysSubjectKey);
        });
    }
};

// 1. HỦY ĐỒNG BỘ HỆ THỐNG
window.cancelSystemSyncDirect = function(courseId, event) {
    if (event) event.stopPropagation();
    
    $('#confirmCancelSyncMessage').html(`Bạn có chắc muốn <strong class="text-danger">HỦY ĐỒNG BỘ</strong> toàn bộ các buổi học của lớp <strong>(${courseId})</strong> khỏi Thời khóa biểu không?`);
    
    $('#btnConfirmCancelSyncAction').off('click').on('click', function() {
        $('#confirmCancelSyncModal').modal('hide');
        showSystemSyncFullLoader(`Đang hủy đồng bộ lớp ${courseId}...`);

        userRegisteredCourseIds = userRegisteredCourseIds.filter(id => id !== courseId);
        
        postToGAS({ action: "saveSystemTkbSelection", mssv: currentUser.mssv, courseIds: userRegisteredCourseIds.join(',') }, function() {
            openSubjectDetail(currentSysSubjectKey);
            loadThoiGianBieu();
            loadDeadlines();
            hideSystemSyncFullLoader();
            alert("Đã hủy đồng bộ!");
        }, function() {
            hideSystemSyncFullLoader();
            alert("Lỗi kết nối máy chủ!"); 
            openSubjectDetail(currentSysSubjectKey);
        });
    });

    $('#confirmCancelSyncModal').modal('show');
};

// 2. HỦY SAO CHÉP CÁ NHÂN
window.cancelPersonalCopyDirect = function(rowIndicesStr, event) {
    if (event) event.stopPropagation();
    
    let subjectObj = groupedSystemCourses[currentSysSubjectKey];
    let indicesToDelete = [];

    if (rowIndicesStr) {
        indicesToDelete = rowIndicesStr.split(',').map(i => String(i).trim()).filter(i => i.indexOf("TEMP_") === -1 && i !== "");
    }

    if (indicesToDelete.length === 0 && subjectObj) {
        globalTkbData.forEach(tkb => {
            if (!tkb.isSystem) {
                let hasValidClassId = tkb.classId && String(tkb.classId).trim() !== "";
                if (hasValidClassId) {
                    let matchClass = subjectObj.classes.find(c => String(c.id).trim() === String(tkb.classId).trim());
                    if (matchClass && tkb.sheetRowIndex && String(tkb.sheetRowIndex).indexOf("TEMP_") === -1) {
                        indicesToDelete.push(tkb.sheetRowIndex);
                    }
                }
            }
        });
    }

    if (indicesToDelete.length === 0) {
        alert("Dữ liệu đang được đồng bộ, vui lòng tải lại trang (F5) và thử lại!");
        return;
    }

    $('#confirmCancelSyncMessage').html(`Bạn có chắc muốn <strong class="text-danger">XÓA VĨNH VIỄN</strong> toàn bộ các buổi đã sao chép của môn <strong>${subjectObj ? subjectObj.displayName : ''}</strong> không?`);

    $('#btnConfirmCancelSyncAction').off('click').on('click', function() {
        $('#confirmCancelSyncModal').modal('hide');
        showSystemSyncFullLoader(`Đang xóa lớp ${subjectObj ? subjectObj.displayName : ''} khỏi Thời khóa biểu...`);

        postToGAS({ 
            action: "deleteMultipleTKBRows", 
            rowIndices: indicesToDelete.join(','), 
            mssv: currentUser.mssv 
        }, function() {
            $.ajax({
                url: SCRIPT_URL + "?action=getTKBUser&mssv=" + currentUser.mssv,
                method: "GET", dataType: "json", cache: false,
                success: function(data) {
                    processTKBData(data);
                    loadDeadlines();
                    openSubjectDetail(currentSysSubjectKey);
                    alert("Đã hủy lớp sao chép cá nhân thành công!");
                },
                error: function() {
                    alert("Đã xóa nhưng lỗi tải lại lịch, vui lòng bấm Làm mới!");
                },
                complete: function() {
                    hideSystemSyncFullLoader();
                }
            });
        }, function() {
            hideSystemSyncFullLoader();
            alert("Lỗi kết nối máy chủ khi xóa!");
            openSubjectDetail(currentSysSubjectKey);
        });
    });

    $('#confirmCancelSyncModal').modal('show');
};
// Các hàm quản lý trạng thái Checklist Deadline
function getCompletedDeadlinesKey() {
    let mssv = currentUser ? currentUser.mssv : 'guest';
    return 'completed_deadlines_' + mssv;
}

function getCompletedDeadlines() {
    return JSON.parse(localStorage.getItem(getCompletedDeadlinesKey())) || [];
}

function toggleDeadlineComplete(sheetRowIndex, event) {
    if (event) event.stopPropagation();
    
    let completedList = getCompletedDeadlines();
    let strIdx = String(sheetRowIndex);
    let pos = completedList.indexOf(strIdx);
    
    if (pos > -1) {
        completedList.splice(pos, 1);
    } else {
        completedList.push(strIdx);
    }
    
    // 1. Lưu tạm ở Local Storage để giao diện cập nhật ngay lập tức mà không bị giật
    localStorage.setItem(getCompletedDeadlinesKey(), JSON.stringify(completedList));
    
    // 2. Cập nhật các UI đang mở
    renderDeadlines();
    if ($('#manageDeadlineListModal').is(':visible')) {
        openManageDeadlineListModal();
    }
    if ($('#manageTkbListModal').is(':visible')) {
        openManageTkbListModal();
    }
    
    // --- BỔ SUNG ĐOẠN NÀY ĐỂ ĐỒNG BỘ NGƯỢC LẠI RA TRANG THÔNG BÁO ---
    if (typeof renderDeadlinesOnNoticePage === 'function') {
        renderDeadlinesOnNoticePage();
    }

    // 3. ĐỒNG BỘ LÊN GOOGLE SHEETS BẰNG API MỚI
    if (currentUser && currentUser.mssv) {
        postToGAS({
            action: "saveCompletedDeadlines",
            mssv: currentUser.mssv,
            completedData: JSON.stringify(completedList)
        }, function(res) {
            console.log("Đồng bộ trạng thái Deadline thành công:", res);
        }, function() {
            console.error("Lỗi khi đồng bộ trạng thái Deadline lên máy chủ!");
        });
    }
}
// =========================================================================
// TÍNH NĂNG: ĐỒNG BỘ LỊCH & XUẤT THỜI KHÓA BIỂU SANG GOOGLE CALENDAR (.ICS)
// =========================================================================

// 1. Hàm lọc và vẽ danh sách Checkbox môn học dựa theo thời gian được chọn
window.renderSyncCourseList = function() {
    let option = $('input[name="exportDataOption"]:checked').val();
    let fromDateStr = $('#expFromDate').val();
    let toDateStr = $('#expToDate').val();

    if (!fromDateStr || !toDateStr) return;

    let fromDate = new Date(fromDateStr + "T00:00:00");
    let toDate = new Date(toDateStr + "T23:59:59");

    let html = '';
    let uniqueCourses = new Set();

    const parseDateFast = (dateStr) => {
        if (!dateStr || dateStr.trim() === "") return null;
        let parts = dateStr.split('/');
        if (parts.length === 3) return new Date(parts[2], parts[1] - 1, parts[0]);
        return null;
    };

    if ((option === 'both' || option === 'tkb') && typeof globalTkbData !== 'undefined') {
        globalTkbData.forEach(c => {
	let loaiLichFilter = $('input[name="exportLoaiLich"]:checked').val() || 'all';
if (!matchTkbTypeFilter(c, loaiLichFilter)) return;
            if ((c.hinhThuc || '').toUpperCase().includes('VLE')) return;

            let startRange = parseDateFast(c.ngayBatDau) || fromDate;
            let endRange = parseDateFast(c.ngayKetThuc) || toDate;

            if (startRange <= toDate && endRange >= fromDate && !uniqueCourses.has(c.mon)) {
                uniqueCourses.add(c.mon);
                html += `<div class="form-check mb-1"><input class="form-check-input sync-item-cb" type="checkbox" value="${c.mon}" id="cb_sync_tkb_${uniqueCourses.size}" checked><label class="form-check-label fw-bold text-dark" for="cb_sync_tkb_${uniqueCourses.size}">${c.mon}</label></div>`;
            }
        });
    }

    if ((option === 'both' || option === 'deadline') && typeof globalDeadlineData !== 'undefined') {
        globalDeadlineData.forEach(d => {
            let title = d.title ? d.title.replace(/(https?:\/\/[^\s]+)/g, '').trim() : 'Nhiệm vụ';
            let startRange = parseDateFast(d.dateStart);
            let endRange = parseDateFast(d.dateEnd) || startRange;

            let isOverlap = true;
            if (startRange && endRange) {
                isOverlap = (startRange <= toDate && endRange >= fromDate);
            }

            if (isOverlap && !uniqueCourses.has(title)) {
                uniqueCourses.add(title);
                html += `<div class="form-check mb-1"><input class="form-check-input sync-item-cb" type="checkbox" value="${title}" id="cb_sync_dl_${uniqueCourses.size}" checked><label class="form-check-label fw-bold text-danger" for="cb_sync_dl_${uniqueCourses.size}">[DL] ${title}</label></div>`;
            }
        });
    }

    if (html === '') html = '<div class="text-muted small text-center p-2">Không có môn học/sự kiện nào trong khoảng thời gian này.</div>';
    $('#syncCourseList').html(html);
    $('#btnToggleSelectAllSync').text("Bỏ chọn tất cả");
};

// 2. Mở Modal & Đăng ký sự kiện onChange
window.openExportCalendarModal = function() {
	if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView("Xuất Google Lịch");
    if (!currentUser) { alert("Vui lòng đăng nhập để sử dụng tính năng xuất lịch!"); return; }

    let now = new Date();
    let defaultStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let defaultEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 104); // Mặc định dự phòng

    // --- BẮT ĐẦU: LẤY THỜI GIAN THEO HỌC KỲ ĐANG ĐƯỢC CHỌN ---
    let selectedNH = $('#namHocSelect').val(); 
    let selectedHK = $('#hocKySelect').val();
    
    if (selectedNH && selectedHK && typeof globalConfigHK !== 'undefined') {
        let config = globalConfigHK.find(item => item[0] === selectedNH && item[1] === selectedHK);
        if (config) {
            let sDate = parseDateString(config[2]); // Lấy ngày bắt đầu từ cấu hình
            let numAcademicWeeks = parseInt(config[3]); // Số tuần học
            
            if (sDate && numAcademicWeeks) {
                // Tính tổng thời gian = (Số tuần học + Số tuần nghỉ lễ) * 7 ngày
                let breakWeeksCount = (config[4] || "").split(',').filter(w => w.trim() !== "").length;
                let totalDays = (numAcademicWeeks + breakWeeksCount) * 7;
                
                let eDate = new Date(sDate);
                eDate.setDate(eDate.getDate() + totalDays); // Tính ngày kết thúc

                if (now < sDate) {
                    // 1. Chưa tới kỳ: Lấy trọn vẹn từ ngày bắt đầu -> ngày kết thúc
                    defaultStart = new Date(sDate);
                    defaultEnd = new Date(eDate-1);
                } else if (now >= sDate && now <= eDate) {
                    // 2. Đang trong kỳ: Lấy từ hôm nay -> ngày kết thúc
                    defaultStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                    defaultEnd = new Date(eDate);
                } else {
                    // 3. Đã qua kỳ (Xem quá khứ): Lấy trọn vẹn từ ngày bắt đầu -> ngày kết thúc
                    defaultStart = new Date(sDate);
                    defaultEnd = new Date(eDate);
                }
            }
        }
    }
    // --- KẾT THÚC XỬ LÝ LẤY THỜI GIAN ---

    const formatISODate = (d) => { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

    $('#expFromDate').val(formatISODate(defaultStart));
    $('#expToDate').val(formatISODate(defaultEnd));

    $('#expFromDate, #expToDate').off('change').on('change', window.renderSyncCourseList);
    $('input[name="exportDataOption"]').off('change').on('change', window.renderSyncCourseList);
$(`input[name="exportLoaiLich"][value="${window.currentTkbTypeFilter || 'all'}"]`).prop('checked', true);
$('input[name="exportLoaiLich"]').off('change').on('change', window.renderSyncCourseList);
    window.renderSyncCourseList();
let isRootAdmin = (currentUser && String(currentUser.mssv).trim() === "51.01.108.008");
    
    let directSyncButtonHtml = '';
    if (isRootAdmin) {
        // Chỉ hiện nút này nếu là admin 51.01.108.008
        directSyncButtonHtml = `
            <button type="button" class="btn text-white fw-bold px-4 flex-grow-1" style="background-color: #16a34a; border-radius: 50px;" id="btnDirectSync" onclick="processDirectCalendarSync()">
                <i class="fa-brands fa-google me-2"></i> Sao chép trực tiếp qua Google
            </button>
        `;
    }

    // Tự động render lại phần chân Modal (.modal-footer) cho phù hợp với phân quyền
    let modalFooterHtml = `
        <button type="button" class="btn btn-light fw-bold px-4" data-bs-dismiss="modal" style="border-radius: 50px;">Hủy</button>
        ${directSyncButtonHtml}
        <button type="button" class="btn text-white fw-bold px-4 flex-grow-1" style="background-color: #0f4c81; border-radius: 50px;" onclick="processExportCalendar()">
            <i class="fa-solid fa-file-export me-2"></i> Tải File (.ics)
        </button>
    `;
    
    // Gắn vào phần footer của modal xuất lịch trong DOM
    $('#exportCalendarModal .modal-footer').html(modalFooterHtml);
    $('#exportCalendarModal').modal('show');
};

window.toggleSelectAllSyncItems = function() {
    let allChecked = $('.sync-item-cb:checked').length === $('.sync-item-cb').length;
    $('.sync-item-cb').prop('checked', !allChecked);
    $('#btnToggleSelectAllSync').text(allChecked ? "Chọn tất cả" : "Bỏ chọn tất cả");
};

function getSyncConfig() {
    let option = $('input[name="exportDataOption"]:checked').val();
    let fromDateStr = $('#expFromDate').val();
    let toDateStr = $('#expToDate').val();
    let selectedItems = [];
    $('.sync-item-cb:checked').each(function() { selectedItems.push($(this).val()); });
    return { option, fromDateStr, toDateStr, selectedItems };
}
// =========================================================================
// HÀM TÍNH TOÁN THỜI GIAN NHẮC NHỞ TỰ ĐỘNG THÔNG MINH THEO QUY ƯỚC MỚI
// =========================================================================
window.applySmartReminders = function(events) {
    let days = {};
    
    // Phân nhóm các sự kiện theo ngày
    events.forEach(evt => {
        if (evt.type === 'ALLDAY') {
            evt.remindersAbsolute = [new Date(evt.startDate.getTime() + 5.5 * 3600000)]; // 5:30 sáng
            evt.reminders = [-330];
            return; 
        }
        let dateKey = `${evt.start.getFullYear()}-${evt.start.getMonth() + 1}-${evt.start.getDate()}`;
        if (!days[dateKey]) days[dateKey] = [];
        days[dateKey].push(evt);
    });

    for (let key in days) {
        let dayEvts = days[key];
        dayEvts.sort((a, b) => a.start.getTime() - b.start.getTime());

        // Phân loại các ca học trong ngày
        let mornings = dayEvts.filter(e => e.start.getHours() < 12);
        let afternoons = dayEvts.filter(e => e.start.getHours() >= 12 && e.start.getHours() < 17);
        let evenings = dayEvts.filter(e => e.start.getHours() >= 17);

        let aftCa1 = afternoons.filter(e => e.start.getHours() < 15);
        let aftCa2 = afternoons.filter(e => e.start.getHours() >= 15);

        // =======================
        // LUẬT CHO BUỔI SÁNG
        // =======================
        if (mornings.length >= 2) {
            // Có từ 2 môn trở lên: Cả 2 môn đều thông báo lúc 7h tối hôm trước
            let prevDay7PM = new Date(mornings[0].start);
            prevDay7PM.setDate(prevDay7PM.getDate() - 1);
            prevDay7PM.setHours(19, 0, 0, 0);
            mornings.forEach(e => e.remindersAbsolute = [new Date(prevDay7PM)]);
        } else if (mornings.length === 1) {
            // Chỉ có 1 môn: Thông báo trước 30/60 phút tùy cơ sở
            let e = mornings[0];
            let loc = (e.location || "").toUpperCase();
            let isMain = loc.includes("AN DƯƠNG VƯƠNG") || loc.includes("ADV") || loc.includes("PHÂN HIỆU LONG AN") || loc.includes("PHLA");
            let offset = isMain ? 30 : 60;
            e.remindersAbsolute = [new Date(e.start.getTime() - offset * 60000)];
        }

        // =======================
        // LUẬT CHO BUỔI CHIỀU
        // =======================
        let aftSharedReminder = null;
        if (afternoons.length >= 2) {
            let mon1 = afternoons[0];
            let loc = (mon1.location || "").toUpperCase();
            let isMain = loc.includes("AN DƯƠNG VƯƠNG") || loc.includes("ADV") || loc.includes("PHÂN HIỆU LONG AN") || loc.includes("PHLA");

            if (isMain) {
                // Cơ sở chính: 30 phút trước khi sự kiện môn 1 bắt đầu
                aftSharedReminder = new Date(mon1.start.getTime() - 30 * 60000);
            } else {
                // Cơ sở khác: Phụ thuộc vào ca sáng
                if (mornings.length === 0) {
                    aftSharedReminder = new Date(mon1.start.getTime() - 60 * 60000);
                } else {
                    let lastMorning = mornings[mornings.length - 1];
                    // Kiểm tra nếu môn sáng kết thúc lúc 11h40 (>= 11h30 cho an toàn thực tế)
                    if (lastMorning.end.getHours() === 11 && lastMorning.end.getMinutes() >= 30) {
                        aftSharedReminder = new Date(mon1.start);
                        aftSharedReminder.setHours(11, 50, 0, 0);
                    } else {
                        // Môn sáng kết thúc trước 11h
                        aftSharedReminder = new Date(mon1.start.getTime() - 60 * 60000);
                    }
                }
            }
            // Gán chung thời điểm thông báo cho môn 1 và môn 2
            afternoons.forEach(e => { e.remindersAbsolute = [new Date(aftSharedReminder)]; });
        } else if (afternoons.length === 1) {
            // Chỉ học 1 môn chiều: Tính như luật 5-15 phút bình thường
            let e = afternoons[0];
            let loc = (e.location || "").toUpperCase();
            let isMain = loc.includes("AN DƯƠNG VƯƠNG") || loc.includes("ADV") || loc.includes("PHÂN HIỆU LONG AN") || loc.includes("PHLA");
            let offset = isMain ? 30 : 60;
            aftSharedReminder = new Date(e.start.getTime() - offset * 60000);
            e.remindersAbsolute = [new Date(aftSharedReminder)];
        }

        // =======================
        // LUẬT CHO BUỔI TỐI
        // =======================
        evenings.forEach(e => {
            e.remindersAbsolute = [];
            let fiveMinsBefore = new Date(e.start.getTime() - 5 * 60000);
            
            if (aftCa1.length > 0 && aftCa2.length > 0) {
                // Buổi chiều học cả 2 ca
                if (aftCa1[0].remindersAbsolute && aftCa1[0].remindersAbsolute.length > 0) {
                    e.remindersAbsolute.push(new Date(aftCa1[0].remindersAbsolute[0]));
                }
                e.remindersAbsolute.push(fiveMinsBefore);
            } else if (aftCa2.length > 0 && aftCa1.length === 0) {
                // Buổi chiều chỉ học ca 2
                if (aftCa2[0].remindersAbsolute && aftCa2[0].remindersAbsolute.length > 0) {
                    e.remindersAbsolute.push(new Date(aftCa2[0].remindersAbsolute[0]));
                }
                e.remindersAbsolute.push(fiveMinsBefore);
            } else {
                // Chiều chỉ học ca 1 (cách rất xa) hoặc không có học chiều
                e.remindersAbsolute.push(new Date(e.start.getTime() - 30 * 60000));
            }
        });
    }

    // Chuyển đổi Ngày Giờ tuyệt đối (Date) thành Số Phút (Số nguyên) cho API của Google Calendar
    events.forEach(evt => {
        if (evt.type !== 'ALLDAY') {
            evt.reminders = evt.remindersAbsolute.map(d => Math.round((evt.start.getTime() - d.getTime()) / 60000));
        }
    });
};

// 3. ĐỒNG BỘ TRỰC TIẾP (KÈM TÍNH TOÁN THÔNG BÁO THÔNG MINH)
window.processDirectCalendarSync = function() {
    let config = getSyncConfig();
    if (!config.fromDateStr || !config.toDateStr) { alert("Vui lòng chọn ngày bắt đầu và kết thúc!"); return; }
    if (config.selectedItems.length === 0) { alert("Vui lòng chọn ít nhất 1 học phần/deadline để đồng bộ!"); return; }

    let fromDate = new Date(config.fromDateStr + "T00:00:00");
    let toDate = new Date(config.toDateStr + "T23:59:59");
    if (fromDate > toDate) { alert("Ngày bắt đầu không được lớn hơn ngày kết thúc!"); return; }

    let events = [];

    // --- XỬ LÝ TKB ---
    if ((config.option === 'both' || config.option === 'tkb') && typeof globalTkbData !== 'undefined') {
        globalTkbData.forEach(c => {
	let loaiLichFilter = $('input[name="exportLoaiLich"]:checked').val() || 'all';
if (!matchTkbTypeFilter(c, loaiLichFilter)) return;
            if (!config.selectedItems.includes(c.mon)) return; 
            if ((c.hinhThuc || '').toUpperCase().includes('VLE')) return; 

            let startRange = parseDateString(c.ngayBatDau) || fromDate;
            let endRange = parseDateString(c.ngayKetThuc) || toDate;
            let curDate = new Date(Math.max(fromDate.getTime(), startRange.getTime()));
            let lastDate = new Date(Math.min(toDate.getTime(), endRange.getTime()));

            let targetDayOfWeek = c.thu === 8 ? 0 : c.thu - 1; 
            let skipDates = (c.ngayNgoaiLe || "").split(',').map(d => d.trim());

            let sH = 7, sM = 0, eH = 9, eM = 30;
            if (c.thoiGian && c.thoiGian.includes('-')) {
                let isPM = /PM/i.test(c.thoiGian);
                let cleanTime = c.thoiGian.replace(/PM|AM/gi, '').replace(/[hgG]/g, ':').replace(/\s+/g, '');
                let times = cleanTime.split('-');
                const parseTimeStr = (tStr) => { let parts = tStr.split(':'); return [parseInt(parts[0]) || 0, parseInt(parts[1]) || 0]; };
                [sH, sM] = parseTimeStr(times[0]); [eH, eM] = parseTimeStr(times[1]);
                if (isPM || (sH >= 1 && sH <= 5)) sH += 12;
                if (isPM || (eH >= 1 && eH <= 5) || (eH < sH)) eH += 12;
            } else if (c.tietBd) {
                let startMinsTotal = 390 + (c.tietBd - 1) * 50; 
                let endMinsTotal = startMinsTotal + (c.soTiet || 1) * 50;
                sH = Math.floor(startMinsTotal / 60); sM = startMinsTotal % 60;
                eH = Math.floor(endMinsTotal / 60); eM = endMinsTotal % 60;
            }

            let validDates = [];
            while (curDate <= lastDate) {
                if (curDate.getDay() === targetDayOfWeek && !skipDates.includes(formatDateDDMMYYYY(curDate))) {
                    validDates.push(new Date(curDate));
                }
                curDate.setDate(curDate.getDate() + 1);
            }

            if (validDates.length > 0) {
                let groups = [];
                let currentGroup = [validDates[0]];

                for (let i = 1; i < validDates.length; i++) {
                    let prevDate = currentGroup[currentGroup.length - 1];
                    let currDate = validDates[i];
                    if (Math.round((currDate - prevDate) / (1000 * 60 * 60 * 24)) === 7) currentGroup.push(currDate);
                    else { groups.push(currentGroup); currentGroup = [currDate]; }
                }
                groups.push(currentGroup);

                groups.forEach(group => {
                    let groupStart = group[0];
                    let startDT = new Date(groupStart); startDT.setHours(sH, sM, 0, 0);
                    let endDT = new Date(groupStart); endDT.setHours(eH, eM, 0, 0);

                    events.push({
                        type: group.length > 1 ? 'RECURRING' : 'TIMED',
                        title: c.mon, start: startDT, end: endDT, count: group.length,
                        location: c.phong ? `Phòng ${c.phong} (${c.hinhThuc || ''})` : (c.hinhThuc || ''),
                        description: `Giảng viên: ${c.gv || 'Chưa cập nhật'}\nHình thức: ${c.hinhThuc || ''}`
                    });
                });
            }
        });
    }

    // --- XỬ LÝ DEADLINE ---
    if ((config.option === 'both' || config.option === 'deadline') && typeof globalDeadlineData !== 'undefined') {
        globalDeadlineData.forEach(d => {
            let title = d.title ? d.title.replace(/(https?:\/\/[^\s]+)/g, '').trim() : 'Nhiệm vụ';
            if (!config.selectedItems.includes(title)) return; 

            let startDateObj = parseDateString(d.dateStart);
            let endDateObj = parseDateString(d.dateEnd) || startDateObj;

            if (startDateObj && endDateObj >= fromDate && startDateObj <= toDate) {
                events.push({
                    type: 'ALLDAY', title: title, startDate: startDateObj, endDate: endDateObj,
                    location: d.tag || '',
                    description: `Hạn chót: ${d.duration || d.dateStart}\nHình thức: ${d.tag || ''}`
                });
            }
        });
    }

  if (events.length === 0) { alert("Không tìm thấy sự kiện nào trong khoảng thời gian đã chọn!"); return; }

    // --- KHỐI TÍNH TOÁN THỜI GIAN NHẮC NHỞ TỰ ĐỘNG THÔNG MINH MỚI ---
    window.applySmartReminders(events);

    let btn = $('#btnDirectSync');
    let originalHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i>Đang đồng bộ...').prop('disabled', true);

    postToGAS({ action: "syncToGoogleCalendar", events: events }, function(res) {
        alert(res); $('#exportCalendarModal').modal('hide'); btn.html(originalHtml).prop('disabled', false);
    }, function() {
        alert("Lỗi kết nối máy chủ! Không thể đồng bộ lịch."); btn.html(originalHtml).prop('disabled', false);
    });
};

// 4. XUẤT FILE .ICS
window.processExportCalendar = function() {
    let config = getSyncConfig();
    if (!config.fromDateStr || !config.toDateStr) { alert("Vui lòng chọn ngày bắt đầu và kết thúc!"); return; }
    if (config.selectedItems.length === 0) { alert("Vui lòng chọn ít nhất 1 học phần/deadline!"); return; }

    let fromDate = new Date(config.fromDateStr + "T00:00:00");
    let toDate = new Date(config.toDateStr + "T23:59:59");
    if (fromDate > toDate) { alert("Ngày bắt đầu không được lớn hơn ngày kết thúc!"); return; }

    let events = [];

    // TKB ICS
    if ((config.option === 'both' || config.option === 'tkb') && typeof globalTkbData !== 'undefined') {
        globalTkbData.forEach(c => {
	let loaiLichFilter = $('input[name="exportLoaiLich"]:checked').val() || 'all';
if (!matchTkbTypeFilter(c, loaiLichFilter)) return;
            if (!config.selectedItems.includes(c.mon)) return;
            if ((c.hinhThuc || '').toUpperCase().includes('VLE')) return; 
            
            let startRange = parseDateString(c.ngayBatDau) || fromDate;
            let endRange = parseDateString(c.ngayKetThuc) || toDate;
            let curDate = new Date(Math.max(fromDate.getTime(), startRange.getTime()));
            let lastDate = new Date(Math.min(toDate.getTime(), endRange.getTime()));

            let targetDayOfWeek = c.thu === 8 ? 0 : c.thu - 1; 
            let skipDates = (c.ngayNgoaiLe || "").split(',').map(d => d.trim());

            let sH = 7, sM = 0, eH = 9, eM = 30;
            if (c.thoiGian && c.thoiGian.includes('-')) {
                let isPM = /PM/i.test(c.thoiGian);
                let cleanTime = c.thoiGian.replace(/PM|AM/gi, '').replace(/[hgG]/g, ':').replace(/\s+/g, '');
                let times = cleanTime.split('-');
                const parseTimeStr = (tStr) => { let parts = tStr.split(':'); return [parseInt(parts[0]) || 0, parseInt(parts[1]) || 0]; };
                [sH, sM] = parseTimeStr(times[0]); [eH, eM] = parseTimeStr(times[1]);
                if (isPM || (sH >= 1 && sH <= 5)) sH += 12;
                if (isPM || (eH >= 1 && eH <= 5) || (eH < sH)) eH += 12;
            } else if (c.tietBd) {
                let startMinsTotal = 390 + (c.tietBd - 1) * 50; 
                let endMinsTotal = startMinsTotal + (c.soTiet || 1) * 50;
                sH = Math.floor(startMinsTotal / 60); sM = startMinsTotal % 60;
                eH = Math.floor(endMinsTotal / 60); eM = endMinsTotal % 60;
            }

            let validDates = [];
            while (curDate <= lastDate) {
                if (curDate.getDay() === targetDayOfWeek && !skipDates.includes(formatDateDDMMYYYY(curDate))) {
                    validDates.push(new Date(curDate));
                }
                curDate.setDate(curDate.getDate() + 1);
            }

            if (validDates.length > 0) {
                let groups = [];
                let currentGroup = [validDates[0]];

                for (let i = 1; i < validDates.length; i++) {
                    let prevDate = currentGroup[currentGroup.length - 1];
                    let currDate = validDates[i];
                    if (Math.round((currDate - prevDate) / (1000 * 60 * 60 * 24)) === 7) currentGroup.push(currDate);
                    else { groups.push(currentGroup); currentGroup = [currDate]; }
                }
                groups.push(currentGroup);

                groups.forEach(group => {
                    let groupStart = group[0];
                    let startDT = new Date(groupStart); startDT.setHours(sH, sM, 0, 0);
                    let endDT = new Date(groupStart); endDT.setHours(eH, eM, 0, 0);

                    events.push({
                        type: group.length > 1 ? 'RECURRING' : 'TIMED', 
                        title: c.mon, start: startDT, end: endDT, count: group.length,
                        location: c.phong ? `Phòng ${c.phong} (${c.hinhThuc || ''})` : (c.hinhThuc || ''),
                        description: `Giảng viên: ${c.gv || 'Chưa cập nhật'}\nHình thức: ${c.hinhThuc || ''}`
                    });
                });
            }
        });
    }

    // DEADLINE ICS
    if ((config.option === 'both' || config.option === 'deadline') && typeof globalDeadlineData !== 'undefined') {
        globalDeadlineData.forEach(d => {
            let title = d.title ? d.title.replace(/(https?:\/\/[^\s]+)/g, '').trim() : 'Nhiệm vụ';
            if (!config.selectedItems.includes(title)) return; 

            let startDateObj = parseDateString(d.dateStart);
            let endDateObj = parseDateString(d.dateEnd) || startDateObj;

            if (startDateObj && endDateObj >= fromDate && startDateObj <= toDate) {
                events.push({
                    type: 'ALLDAY', title: title, startDate: startDateObj, endDate: endDateObj,
                    location: d.tag || '',
                    description: `Hạn chót: ${d.duration || d.dateStart}\\nHình thức: ${d.tag || ''}`
                });
            }
        });
    }

    if (events.length === 0) { alert("Không tìm thấy dữ liệu để xuất!"); return; }

   // Tính toán Day Summary thông minh bằng thuật toán mới
    window.applySmartReminders(events);
    
    // Tạo ICS (Không cần truyền dayScheduleSummary nữa vì giờ đã lưu thẳng vào events)
    let icsContent = buildICSContent(events);

    let blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8;' });
    let link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `Lich_Hoc_Deadline_${currentUser.mssv}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    $('#exportCalendarModal').modal('hide');
};

// 5. XÂY DỰNG FILE .ICS KÈM THEO THÔNG BÁO TỰ ĐỘNG THÔNG MINH
window.buildICSContent = function(events) {
    let pad = (n) => String(n).padStart(2, '0');
    const formatLocalICS = (date) => { return date.getFullYear() + pad(date.getMonth() + 1) + pad(date.getDate()) + 'T' + pad(date.getHours()) + pad(date.getMinutes()) + pad(date.getSeconds()); };
    const formatDateOnlyICS = (date) => { return date.getFullYear() + pad(date.getMonth() + 1) + pad(date.getDate()); };

    const calculateTriggerOffset = (eventStartDT, alarmTargetDT) => {
        let diffMs = eventStartDT.getTime() - alarmTargetDT.getTime();
        if (diffMs <= 0) return "-PT0M"; 
        let diffMins = Math.floor(diffMs / (1000 * 60));
        let hours = Math.floor(diffMins / 60);
        let mins = diffMins % 60;
        let str = `-PT${hours}H`;
        if (mins > 0) str += `${mins}M`;
        return str;
    };

    let icsLines = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HocNhomKhoaToan//VN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
        'X-WR-TIMEZONE:Asia/Ho_Chi_Minh', 'BEGIN:VTIMEZONE', 'TZID:Asia/Ho_Chi_Minh', 'BEGIN:STANDARD',
        'TZOFFSETFROM:+0700', 'TZOFFSETTO:+0700', 'TZNAME:+07', 'DTSTART:19700101T000000', 'END:STANDARD', 'END:VTIMEZONE'
    ];

    events.forEach((evt, idx) => {
        icsLines.push('BEGIN:VEVENT');
        icsLines.push(`UID:evt-${Date.now()}-${idx}@hocnhomtoan.edu.vn`);
        icsLines.push(`DTSTAMP:${formatLocalICS(new Date())}`);
        icsLines.push(`SUMMARY:${evt.title}`);
        if (evt.location) icsLines.push(`LOCATION:${evt.location}`);
        if (evt.description) icsLines.push(`DESCRIPTION:${evt.description}`);

        if (evt.type === 'ALLDAY') {
            let dtStartStr = formatDateOnlyICS(evt.startDate);
            let nextDayAfterEnd = new Date(evt.endDate);
            nextDayAfterEnd.setDate(nextDayAfterEnd.getDate() + 1);
            let dtEndStr = formatDateOnlyICS(nextDayAfterEnd);
            icsLines.push(`DTSTART;VALUE=DATE:${dtStartStr}`);
            icsLines.push(`DTEND;VALUE=DATE:${dtEndStr}`);

            icsLines.push('BEGIN:VALARM');
            icsLines.push('ACTION:DISPLAY');
            icsLines.push(`DESCRIPTION:Nhắc nhở Deadline: ${evt.title}`);
            icsLines.push('TRIGGER;RELATED=START:-PT5H30M'); // Báo trước mốc 0h là sai, vì là AllDay Event StartTime sẽ tính từ 00:00 -> Muốn nhắc 5:30 sáng thì PT5H30M
            icsLines.push('END:VALARM');

        } else {
            icsLines.push(`DTSTART;TZID=Asia/Ho_Chi_Minh:${formatLocalICS(evt.start)}`);
            icsLines.push(`DTEND;TZID=Asia/Ho_Chi_Minh:${formatLocalICS(evt.end)}`);
            if (evt.type === 'RECURRING') {
                icsLines.push(`RRULE:FREQ=WEEKLY;COUNT=${evt.count}`);
            }

            // Sinh mã VALARM dựa trên những mốc thời gian tuyệt đối đã được tính sẵn
            if (evt.remindersAbsolute && evt.remindersAbsolute.length > 0) {
                evt.remindersAbsolute.forEach((reminderDate) => {
                    icsLines.push('BEGIN:VALARM'); 
                    icsLines.push('ACTION:DISPLAY'); 
                    icsLines.push(`DESCRIPTION:Nhắc nhở lịch học: ${evt.title}`);
                    icsLines.push(`TRIGGER:${calculateTriggerOffset(evt.start, reminderDate)}`); 
                    icsLines.push('END:VALARM');
                });
            }
        }
        icsLines.push('END:VEVENT');
    });

    icsLines.push('END:VCALENDAR');
    return icsLines.join('\r\n');
};
window.exportHocNhomTKBToImage = function(event) {
	if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView("Xuất ảnh");
    const tableBox = document.querySelector('.table-box');
    const weekSelect = document.getElementById('weekSelect');
    const namHocSelect = document.getElementById('namHocSelect');
    const hocKySelect = document.getElementById('hocKySelect');
    
    let weekText = "Tuan_Hoc_Nhom";
    let dateRangeText = "";
    
    // Lấy tên Năm học và Học kỳ hiện tại (kiểm tra chặt chẽ index và value rỗng)
    let namHocText = "...";
    if (namHocSelect && namHocSelect.selectedIndex !== -1 && namHocSelect.value !== "") {
        namHocText = namHocSelect.options[namHocSelect.selectedIndex].text;
    }

    let hocKyText = "...";
    if (hocKySelect && hocKySelect.selectedIndex !== -1 && hocKySelect.value !== "") {
        hocKyText = hocKySelect.options[hocKySelect.selectedIndex].text;
    }

    if (weekSelect && weekSelect.selectedIndex !== -1 && weekSelect.value !== "") {
        let rawText = weekSelect.options[weekSelect.selectedIndex].text;
        weekText = rawText.split('(')[0].trim().replace(/\s+/g, '_'); 
        
        // Trích xuất ngày từ chuỗi "Tuần X (DD/MM/YYYY - DD/MM/YYYY)"
        let match = rawText.match(/\((.*?)\)/);
        if (match) {
            dateRangeText = match[1];
        }
    }

    const btn = event.currentTarget || event.target;
    const originalText = btn.innerHTML;
    // Bật trạng thái "Đang xuất..."
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-1"></i>Đang xuất...';
    btn.disabled = true;

    // SỬ DỤNG SETTIMEOUT ĐỂ ÉP TRÌNH DUYỆT RENDER CHỮ TRƯỚC KHI CHỤP ẢNH
    setTimeout(() => {
        // 1. Tạo phần tử tiêu đề tạm thời
        const headerDiv = document.createElement('div');
        headerDiv.id = 'temp-export-header';
        headerDiv.style.textAlign = 'center';
        headerDiv.style.marginBottom = '25px'; // Tăng lề dưới cho thoáng
        headerDiv.style.fontFamily = "'Inter', sans-serif";

        // Dòng 1: Chữ to (28px), in đậm, màu xanh chủ đạo của trang (#0f4c81)
       let typeSuffix = window.currentTkbTypeFilter === 'truong' ? ' (LỊCH HỌC TRONG TRƯỜNG)'
               : (window.currentTkbTypeFilter === 'canhan' ? ' (LỊCH CÁ NHÂN)' : '');
let titleHtml = `<div style="font-size: 28px; font-weight: 900; margin-bottom: 8px; text-transform: uppercase; color: #0f4c81;">THỜI KHÓA BIỂU${typeSuffix} - ${hocKyText} - NĂM HỌC: ${namHocText}</div>`;
        
        // Dòng 2: Chữ màu đỏ (#dc2626), to (20px) nhưng nhỏ hơn dòng 1
        if (dateRangeText) {
            let dates = dateRangeText.split('-');
            if(dates.length === 2) {
                titleHtml += `<div style="font-size: 20px; font-weight: 700; color: #dc2626;">(Áp dụng từ ngày ${dates[0].trim()} đến ngày ${dates[1].trim()})</div>`;
            } else {
                titleHtml += `<div style="font-size: 20px; font-weight: 700; color: #dc2626;">(Áp dụng: ${dateRangeText})</div>`;
            }
        }
        
        headerDiv.innerHTML = titleHtml;
        
        // Chèn tiêu đề vào đầu khung table-box
        tableBox.insertBefore(headerDiv, tableBox.firstChild);

        // 2. Ép mỏng viền cực đại (0.15px) cho độ phân giải 4K/8K
        const tempStyle = document.createElement('style');
        tempStyle.innerHTML = `
            .sched td { border-width: 0.15px !important; }
            .sched th { border-right-width: 0.15px !important; }
        `;
        document.head.appendChild(tempStyle);

        // Lấy lại các style gốc
        const originalOverflow = tableBox.style.overflowX;
        const originalPadding = tableBox.style.padding;
        const originalBg = tableBox.style.backgroundColor;
        
        tableBox.style.overflowX = 'visible';
        tableBox.style.padding = '30px 20px'; // Thêm padding xung quanh khung chụp ảnh
        tableBox.style.backgroundColor = '#ffffff'; // Nền trắng nguyên khối

        // 3. TIẾN HÀNH CHỤP VỚI SCALE 6 (SIÊU NÉT 4K)
        html2canvas(tableBox, {
            scale: 6, // Hệ số phóng to 6 lần
            backgroundColor: "#ffffff",
            useCORS: true,
            logging: false
        }).then(canvas => {
            // 4. Dọn dẹp DOM (Xóa tiêu đề và khôi phục CSS)
            tableBox.removeChild(headerDiv);
            document.head.removeChild(tempStyle);
            tableBox.style.overflowX = originalOverflow;
            tableBox.style.padding = originalPadding;
            tableBox.style.backgroundColor = originalBg;
            
            const link = document.createElement('a');
            link.download = `TKB_APMA_${weekText}_4K.png`; 
            link.href = canvas.toDataURL('image/png', 1.0);
            link.click();
            
            btn.innerHTML = originalText;
            btn.disabled = false;
        }).catch(err => {
            console.error("Lỗi xuất ảnh:", err);
            alert("Có lỗi xảy ra khi xuất ảnh. Vui lòng tải lại trang và thử lại!");
            
            // Dọn dẹp nếu có lỗi
            if (document.getElementById('temp-export-header')) tableBox.removeChild(headerDiv);
            if (document.head.contains(tempStyle)) document.head.removeChild(tempStyle);
            tableBox.style.overflowX = originalOverflow;
            tableBox.style.padding = originalPadding;
            tableBox.style.backgroundColor = originalBg;
            btn.innerHTML = originalText;
            btn.disabled = false;
        });
    }, 100); 
};
let tokenClient;
let studentAccessToken = null;

// Khởi tạo OAuth 2.0 Client khi trang load xong
window.onload = function () {
  tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com', // Thay Client ID của bạn vào đây
    scope: 'https://www.googleapis.com/auth/calendar.events', // Quyền thao tác lịch
    callback: (tokenResponse) => {
      if (tokenResponse && tokenResponse.access_token) {
        studentAccessToken = tokenResponse.access_token;
        // Gọi hàm đồng bộ lịch của bạn với token của sinh viên
        syncToStudentCalendar(studentAccessToken); 
      }
    },
  });
};

// Hàm kích hoạt khi sinh viên bấm nút Đồng bộ
function handleSyncCalendarClick() {
  if (!studentAccessToken) {
    // Sẽ bật popup yêu cầu sinh viên đăng nhập và cấp quyền Google Calendar
    tokenClient.requestAccessToken();
  } else {
    syncToStudentCalendar(studentAccessToken);
  }
}

// Gửi token xuống Backend hoặc dùng trực tiếp fetch API để thêm lịch
function syncToStudentCalendar(token) {
  // Logic gọi API đến https://www.googleapis.com/calendar/v3/calendars/primary/events
  // Đính kèm header: Authorization: 'Bearer ' + token
  console.log("Đã lấy được token của SV, đang tiến hành đồng bộ...");
}

function saveMasterTkbForm() {
    let isEdit = currentEditMasterRowIndex !== -1;
    let thuRaw = $('#mThu').val().toString().trim();
    let thuArray = thuRaw.split(',').map(x => parseInt(x.trim())).filter(x => !isNaN(x) && x >= 2 && x <= 8);
    
    if (thuArray.length === 0) { alert("Vui lòng nhập Thứ hợp lệ (2-8)!"); return; }

    if (isEdit) {
        // CHẾ ĐỘ SỬA: Chỉ lấy số Thứ đầu tiên
        let payload = {
            action: "editMasterTkb",
            rowIndex: currentEditMasterRowIndex,
            id: $('#mId').val().trim(), mon: $('#mMon').val().trim(), thu: thuArray[0],
            tietBd: $('#mTietBd').val(), soTiet: $('#mSoTiet').val(), phong: $('#mPhong').val().trim(),
            thoiGian: $('#mThoiGian').val().trim(), hinhThuc: $('#mHinhThuc').val().trim(), gv: $('#mGv').val().trim(),
            namHoc: $('#mNamHoc').val().trim(), hocKy: $('#mHocKy').val().trim(), ngayBatDau: $('#mNgayBD').val().trim(),
            ngayKetThuc: $('#mNgayKT').val().trim(), ngayNgoaiLe: $('#mNgoaiLe').val().trim(), color: $('#mColor').val()
        };
        if(!payload.id || !payload.mon) { alert("Vui lòng nhập Mã và Tên môn!"); return; }
        postToGAS(payload, function(res) {
            alert(res);
            $('#masterTkbFormModal').modal('hide');
            fetchAdminMasterTkb();
        });
    } else {
        // CHẾ ĐỘ THÊM: Tạo vòng lặp thêm nhiều lịch học MasterTKB cùng lúc
        if(!$('#mId').val().trim() || !$('#mMon').val().trim()) { alert("Vui lòng nhập Mã và Tên môn!"); return; }
        
        let count = 0;
        let total = thuArray.length;
        
        for (let thu of thuArray) {
            let payload = {
                action: "addMasterTkb",
                rowIndex: currentEditMasterRowIndex,
                id: $('#mId').val().trim(), mon: $('#mMon').val().trim(), thu: thu,
                tietBd: $('#mTietBd').val(), soTiet: $('#mSoTiet').val(), phong: $('#mPhong').val().trim(),
                thoiGian: $('#mThoiGian').val().trim(), hinhThuc: $('#mHinhThuc').val().trim(), gv: $('#mGv').val().trim(),
                namHoc: $('#mNamHoc').val().trim(), hocKy: $('#mHocKy').val().trim(), ngayBatDau: $('#mNgayBD').val().trim(),
                ngayKetThuc: $('#mNgayKT').val().trim(), ngayNgoaiLe: $('#mNgoaiLe').val().trim(), color: $('#mColor').val()
            };
            
            postToGAS(payload, function(res) {
                count++;
                if (count === total) {
                    alert("Đã thêm " + count + " lịch học MasterTKB thành công!");
                    $('#masterTkbFormModal').modal('hide');
                    fetchAdminMasterTkb();
                }
            });
        }
    }
}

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
// Thêm nút vào thanh công cụ (Tìm hàm renderTkbToolBar và thêm dòng sau vào khối div.d-flex.gap-2.flex-wrap)
// <button class="btn btn-sm text-white fw-bold" style="background-color: #10b981;" onclick="openGroupStudyListModal()"><i class="fa-solid fa-users"></i> Lịch học nhóm</button>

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

$(document).ready(function() {
    // Tải trước dữ liệu Nhóm học tập / Đặt lịch hẹn ngầm ở background
    setTimeout(function() {
        postToGAS({ action: "getGroupStudy" }, function(res) {
            let data = typeof res === 'string' ? JSON.parse(res) : res;
            window.groupStudyCache = data;
        }, function() {}); // Im lặng nếu lỗi để không làm phiền người dùng
    }, 4000); // Chờ 4 giây sau khi web khởi động xong mới bắt đầu kéo
});

// =========================================================================
// TÍNH NĂNG: CHỌN TUẦN & XUẤT THỜI KHÓA BIỂU + DEADLINE RA FILE EXCEL (XLSX)
// =========================================================================

// 1. Mở Modal hỏi người dùng muốn xuất những tuần nào
window.exportHocNhomTKBToExcel = function(event) {
    if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView("Xuất Excel");

    const namHoc = $('#namHocSelect').val() || "";
    const hocKy = $('#hocKySelect').val() || "";
    const currentWeekVal = $('#weekSelect').val() || "";

    $('#exportExcelSemesterLabel').html(
        `<i class="fa-solid fa-calendar-week me-1"></i> ${hocKy ? hocKy + ' - ' : ''}${namHoc ? 'Năm học ' + namHoc : 'Tuần hiện tại'}`
    );

    let weekHtml = '';
    const weekOptions = $('#weekSelect option').filter(function() {
        return $(this).val() !== '';
    });

    if (weekOptions.length > 0) {
        weekOptions.each(function(idx) {
            const val = $(this).val();
            const text = $(this).text().trim();
            const isBreak = $(this).data('is-break') === true || $(this).attr('data-is-break') === 'true';
            const isCurrent = (val === currentWeekVal);
            const parts = text.split('(');
            const weekLabel = parts[0].trim();
            const rangeLabel = parts[1] ? '(' + parts[1] : '';

            if (isBreak) {
                weekHtml += `
                <div class="form-check border bg-white p-2 rounded shadow-sm d-flex align-items-center" style="width: calc(33.33% - 6px); min-width: 220px; border-color: #fca5a5 !important;">
                    <input class="form-check-input ms-1 excel-week-cb is-break" type="checkbox"
                           value="${val}" data-label="${weekLabel}" data-range="${rangeLabel.replace(/[()]/g, '')}" data-is-break="true"
                           id="excel_wk_${idx}" ${isCurrent ? 'checked' : ''} onchange="updateExportExcelCount()" style="cursor: pointer; border-color: #ef4444;">
                    <label class="form-check-label ms-2 fw-bold text-danger w-100" for="excel_wk_${idx}" style="font-size: 13px; cursor: pointer;">
                        ${weekLabel} ${isCurrent ? '<span class="badge bg-danger ms-1" style="font-size:10px;">Đang xem</span>' : ''}
                        <br><small class="fw-normal">${rangeLabel}</small>
                    </label>
                </div>`;
            } else {
                weekHtml += `
                <div class="form-check border bg-white p-2 rounded shadow-sm d-flex align-items-center" style="width: calc(33.33% - 6px); min-width: 220px;">
                    <input class="form-check-input ms-1 excel-week-cb is-normal border-secondary" type="checkbox"
                           value="${val}" data-label="${weekLabel}" data-range="${rangeLabel.replace(/[()]/g, '')}" data-is-break="false"
                           id="excel_wk_${idx}" ${isCurrent ? 'checked' : ''} onchange="updateExportExcelCount()" style="cursor: pointer;">
                    <label class="form-check-label ms-2 fw-bold text-dark w-100" for="excel_wk_${idx}" style="font-size: 13px; cursor: pointer;">
                        ${weekLabel} ${isCurrent ? '<span class="badge bg-primary ms-1" style="font-size:10px;">Đang xem</span>' : ''}
                        <br><small class="text-muted fw-normal">${rangeLabel}</small>
                    </label>
                </div>`;
            }
        });
    } else {
        // Dự phòng nếu chưa chọn học kỳ -> Lấy tuần hiện tại
        let start = new Date(currentSelectedMonday);
        let end = new Date(start);
        end.setDate(end.getDate() + 6);
        let rangeStr = `${formatDateDDMMYYYY(start)} - ${formatDateDDMMYYYY(end)}`;
        weekHtml = `
        <div class="form-check border bg-white p-2 rounded shadow-sm d-flex align-items-center w-100">
            <input class="form-check-input ms-1 excel-week-cb is-normal border-secondary" type="checkbox"
                   value="${start.getTime()}" data-label="Tuần hiện tại" data-range="${rangeStr}" data-is-break="false"
                   id="excel_wk_0" checked onchange="updateExportExcelCount()" style="cursor: pointer;">
            <label class="form-check-label ms-2 fw-bold text-dark w-100" for="excel_wk_0" style="font-size: 13.5px; cursor: pointer;">
                Tuần hiện tại <small class="text-muted fw-normal">(${rangeStr})</small>
            </label>
        </div>`;
    }

    $('#exportExcelWeeksContainer').html(weekHtml);
    updateExportExcelCount();
	$(`input[name="excelLoaiLich"][value="${window.currentTkbTypeFilter || 'all'}"]`).prop('checked', true);
    $('#exportExcelModal').modal('show');
};

window.selectExcelWeeksMode = function(mode) {
    if (mode === 'current') {
        const currentVal = $('#weekSelect').val();
        $('.excel-week-cb').prop('checked', false);
        $(`.excel-week-cb[value="${currentVal}"]`).prop('checked', true);
    } else if (mode === 'all') {
        $('.excel-week-cb.is-normal').prop('checked', true);
        $('.excel-week-cb.is-break').prop('checked', false);
    } else {
        $('.excel-week-cb').prop('checked', false);
    }
    updateExportExcelCount();
};

window.updateExportExcelCount = function() {
    const count = $('.excel-week-cb:checked').length;
    $('#exportExcelSelectedCount').text(`Đã chọn: ${count} tuần`);
};

// 2. Thực thi xuất file Excel: Có Sheet Tổng Hợp (Mục lục bấm nhảy nhanh) + Tự động giãn chiều cao ô
window.confirmExportHocNhomTKBToExcel = async function() {
    const selectedWeeks = [];
    $('.excel-week-cb:checked').each(function() {
        selectedWeeks.push({
            mondayMs: parseInt($(this).val(), 10),
            label: $(this).attr('data-label') || 'TKB',
            rangeStr: $(this).attr('data-range') || '',
            isBreak: $(this).attr('data-is-break') === 'true'
        });
    });

    if (selectedWeeks.length === 0) {
        alert("Vui lòng chọn ít nhất 1 tuần để xuất Excel!");
        return;
    }

    const includeDeadline = $('#cbExportExcelDeadline').is(':checked');
    const btn = $('#btnConfirmExportExcel');
    const originalText = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i>Đang tạo file...').prop('disabled', true);

    try {
        if (typeof ExcelJS === 'undefined') {
            await $.getScript("https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.3.0/exceljs.min.js");
            await $.getScript("https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js");
        }

        const workbook = new ExcelJS.Workbook();
        const namHoc = $('#namHocSelect').val() || ".......";
        const hocKy = $('#hocKySelect').val() || ".......";
        const mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : "..........";
        const tenSV = (currentUser && currentUser.name) ? currentUser.name : "..........";
        const nganh = (currentUser && currentUser.chuyenNganh) ? currentUser.chuyenNganh : "..............";

     const usedSheetNames = new Set(['TongHop', 'DEADLINE']);
        const makeSafeSheetName = (rawName) => {
            let clean = String(rawName || 'TKB').replace(/[*?:\\/\[\]]/g, '').trim().substring(0, 28);
            if (!clean) clean = 'TKB';
            let finalName = clean;
            let suffix = 2;
            while (usedSheetNames.has(finalName)) {
                finalName = `${clean.substring(0, 25)}_${suffix++}`;
            }
            usedSheetNames.add(finalName);
            return finalName;
        };

        // Hàm ước lượng chiều cao cần thiết cho 1 ô richText (tránh bị cắt chữ ở ô 1 tiết)
        const calcRequiredCellHeight = (richTextArr, charsPerLine = 22) => {
            const fullText = (richTextArr || []).map(item => item.text || '').join('');
            const lines = fullText.split('\n');
            let totalVisualLines = 0;
            lines.forEach(line => {
                const len = line.trim().length;
                if (len === 0) {
                    totalVisualLines += 0.5;
                } else {
                    totalVisualLines += Math.ceil(len / charsPerLine);
                }
            });
            return Math.max(45, Math.ceil(totalVisualLines * 19 + 16));
        };

        const ensureRowSpanHeight = (worksheet, startRow, endRow, richTextArr) => {
            const requiredHeight = calcRequiredCellHeight(richTextArr, 22);
            let currentTotal = 0;
            for (let r = startRow; r <= endRow; r++) {
                currentTotal += (worksheet.getRow(r).height || 45);
            }
            if (requiredHeight > currentTotal) {
                const extraPerRow = Math.ceil((requiredHeight - currentTotal) / (endRow - startRow + 1));
                for (let r = startRow; r <= endRow; r++) {
                    const rowObj = worksheet.getRow(r);
                    rowObj.height = (rowObj.height || 45) + extraPerRow;
                }
            }
        };

        // =====================================================================
        // SHEET 0: TỔNG HỢP (MỤC LỤC NHẤN NHẢY NHANH QUA CÁC TUẦN)
        // =====================================================================
        const wsSummary = workbook.addWorksheet('TongHop', {
            views: [{ showGridLines: false }]
        });
        wsSummary.columns = [
            { key: 'stt', width: 8 },
            { key: 'week', width: 24 },
            { key: 'range', width: 30 },
            { key: 'sessions', width: 18 },
            { key: 'link', width: 24 }
        ];

        wsSummary.mergeCells('A1:E1');
        const sumTitle1 = wsSummary.getCell('A1');
        sumTitle1.value = `TỔNG HỢP THỜI KHÓA BIỂU\n${hocKy.toUpperCase()} - NĂM HỌC ${namHoc.toUpperCase()}`;
        sumTitle1.font = { size: 18, bold: true, name: 'Times New Roman', color: { argb: 'FF0F4C81' } };
        sumTitle1.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        wsSummary.getRow(1).height = 55;

        wsSummary.mergeCells('A2:E2');
        const sumTitle2 = wsSummary.getCell('A2');
        sumTitle2.value = `MSSV: ${mssv}    |    Sinh viên: ${tenSV}    |    Ngành: ${nganh}`;
        sumTitle2.font = { size: 13, italic: true, name: 'Times New Roman', color: { argb: 'FF334155' } };
        sumTitle2.alignment = { horizontal: 'center', vertical: 'middle' };
        wsSummary.getRow(2).height = 28;

        const sumHeader = wsSummary.getRow(3);
        sumHeader.height = 34;
        sumHeader.values = { stt: 'STT', week: 'Tuần học', range: 'Thời gian', sessions: 'Số buổi học', link: 'Truy cập nhanh' };
        sumHeader.eachCell((cell) => {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F4C81' } };
            cell.font = { color: { argb: 'FFFFFFFF' }, bold: true, size: 12, name: 'Arial' };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
            cell.border = { top: { style: 'thin', color: { argb: 'FFCBD5E1' } }, left: { style: 'thin', color: { argb: 'FFCBD5E1' } }, bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } }, right: { style: 'thin', color: { argb: 'FFCBD5E1' } } };
        });

        const summaryEntries = [];

        // =====================================================================
        // TẠO SHEET THỜI KHÓA BIỂU CHO TỪNG TUẦN ĐÃ CHỌN
        // =====================================================================
        selectedWeeks.forEach((wk) => {
            const weekMonday = new Date(wk.mondayMs);
            weekMonday.setHours(0, 0, 0, 0);

            let dateRangeStr = wk.rangeStr;
            if (!dateRangeStr) {
                let endSun = new Date(weekMonday);
                endSun.setDate(endSun.getDate() + 6);
                dateRangeStr = `${formatDateDDMMYYYY(weekMonday)} - ${formatDateDDMMYYYY(endSun)}`;
            }
            const splitDates = dateRangeStr.split(' - ');

            const sheetName = makeSafeSheetName(wk.label);
            const worksheet = workbook.addWorksheet(sheetName, {
                views: [{ showGridLines: false }]
            });

            // 9 cột: Buổi (A) -> Tiết (B) -> Thứ 2..CN (C..I)
            worksheet.columns = [
                { key: 'buoi', width: 15 },
                { key: 'tiet', width: 9 },
                { key: 't2', width: 28 },
                { key: 't3', width: 28 },
                { key: 't4', width: 28 },
                { key: 't5', width: 28 },
                { key: 't6', width: 28 },
                { key: 't7', width: 28 },
                { key: 'cn', width: 28 }
            ];

            // Tiêu đề TKB
            worksheet.mergeCells('A1:I1');
            const titleRow1 = worksheet.getCell('A1');
            titleRow1.value = `THỜI GIAN BIỂU ${wk.label.toUpperCase()} - ${hocKy.toUpperCase()} - NĂM HỌC ${namHoc.toUpperCase()}\n(Từ ngày ${splitDates[0]} đến ngày ${splitDates[1] || dateRangeStr})`;
            titleRow1.font = { size: 20, bold: true, name: 'Times New Roman', color: { argb: 'FF0F4C81' } };
            titleRow1.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
            worksheet.getRow(1).height = 65;

            // Thông tin SV + Nút quay lại Sheet Tổng hợp ở ô I2
            worksheet.mergeCells('A2:H2');
            const titleRow2 = worksheet.getCell('A2');
            titleRow2.value = `Mã số sinh viên: ${mssv}    |    Sinh viên: ${tenSV}    |    Ngành: ${nganh}`;
            titleRow2.font = { size: 14, italic: true, name: 'Times New Roman', color: { argb: 'FF334155' } };
            titleRow2.alignment = { horizontal: 'center', vertical: 'middle' };

            const backCell = worksheet.getCell('I2');
            backCell.value = { text: '⬅ Về Tổng hợp', hyperlink: "#'TongHop'!A1" };
            backCell.font = { size: 12, bold: true, underline: true, name: 'Arial', color: { argb: 'FF0F4C81' } };
            backCell.alignment = { horizontal: 'center', vertical: 'middle' };
            backCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0F2FE' } };
            worksheet.getRow(2).height = 30;

            // Header cột (Hàng 3)
            const headerRow = worksheet.getRow(3);
            headerRow.height = 44;
            headerRow.getCell(1).value = "Buổi";
            headerRow.getCell(2).value = "Tiết";
            for (let thu = 2; thu <= 8; thu++) {
                let d = new Date(weekMonday);
                d.setDate(d.getDate() + (thu - 2));
                let dayLabel = thu === 8 ? "Chủ nhật" : `Thứ ${thu}`;
                headerRow.getCell(thu + 1).value = `${dayLabel}\n(${formatShort(d)})`;
            }
            headerRow.eachCell((cell) => {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F4C81' } };
                cell.font = { color: { argb: 'FFFFFFFF' }, bold: true, size: 13, name: 'Arial' };
                cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
                cell.border = { top: { style: 'thin', color: { argb: 'FFCBD5E1' } }, left: { style: 'thin', color: { argb: 'FFCBD5E1' } }, bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } }, right: { style: 'thin', color: { argb: 'FFCBD5E1' } } };
            });

            // 16 Tiết học (Cột B: Hàng 4 -> 19)
            for (let i = 1; i <= 16; i++) {
                let row = worksheet.getRow(i + 3);
                row.height = 45;
                let cellTiet = row.getCell(2);
                cellTiet.value = i;
                cellTiet.alignment = { horizontal: 'center', vertical: 'middle' };
                cellTiet.font = { bold: true, color: { argb: 'FF475569' }, size: 13, name: 'Arial' };
                cellTiet.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
            }

            // Kẻ viền lưới ô (Cột A -> I, Hàng 4 -> 19)
            for (let r = 4; r <= 19; r++) {
                for (let c = 1; c <= 9; c++) {
                    worksheet.getCell(r, c).border = { top: { style: 'thin', color: { argb: 'FFCBD5E1' } }, left: { style: 'thin', color: { argb: 'FFCBD5E1' } }, bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } }, right: { style: 'thin', color: { argb: 'FFCBD5E1' } } };
                }
            }

            // Gộp và định dạng Cột Buổi (Cột A): 1-6 Sáng, 7-12 Chiều, 13-16 Tối
            const sessions = [
                { range: 'A4:A9',   cell: 'A4',  label: 'Buổi sáng',  bg: 'FFFEF9C3', fg: 'FF854D0E' },
                { range: 'A10:A15', cell: 'A10', label: 'Buổi chiều', bg: 'FFE0F2FE', fg: 'FF0369A1' },
                { range: 'A16:A19', cell: 'A16', label: 'Buổi tối',   bg: 'FFEDE9FE', fg: 'FF5B21B6' }
            ];
            sessions.forEach((s) => {
                worksheet.mergeCells(s.range);
                const c = worksheet.getCell(s.cell);
                c.value = s.label;
                c.font = { bold: true, size: 13, name: 'Arial', color: { argb: s.fg } };
                c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: s.bg } };
                c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
            });

            // Lọc lịch học của đúng tuần này
            const filteredData = globalTkbData.filter(c => {
		const excelLoaiLich = $('input[name="excelLoaiLich"]:checked').val() || 'all';
if (!matchTkbTypeFilter(c, excelLoaiLich)) return false;
                if ((c.hinhThuc || '').toUpperCase().includes('VLE')) return false;
                if (c.thu < 2 || c.thu > 8 || c.tietBd < 1) return false;
                let classDateInThisWeek = new Date(weekMonday);
                classDateInThisWeek.setDate(classDateInThisWeek.getDate() + (c.thu - 2));
                let isRecurring = true;
                if (c.ngayBatDau && c.ngayKetThuc) {
                    let s = parseDateString(c.ngayBatDau);
                    let e = parseDateString(c.ngayKetThuc);
                    if (s && e) {
                        let diffDays = (e - s) / (1000 * 60 * 60 * 24);
                        if (diffDays <= 7) isRecurring = false;
                    }
                }
                if (wk.isBreak && isRecurring) return false;
                if (c.ngayBatDau && c.ngayKetThuc) {
                    let startDate = parseDateString(c.ngayBatDau);
                    let endDate = parseDateString(c.ngayKetThuc);
                    if (startDate && endDate) {
                        if (classDateInThisWeek < startDate || classDateInThisWeek > endDate) return false;
                    }
                }
                if (c.ngayNgoaiLe && c.ngayNgoaiLe.trim() !== "") {
                    let skipDates = c.ngayNgoaiLe.split(',').map(d => d.trim());
                    let formattedClassDate = formatDateDDMMYYYY(classDateInThisWeek);
                    if (skipDates.includes(formattedClassDate)) return false;
                }
                return true;
            });

            // Ghi nhận thông tin để đổ vào Sheet Tổng hợp
            summaryEntries.push({
                label: wk.label,
                rangeStr: dateRangeStr,
                count: filteredData.length,
                sheetName: sheetName,
                isBreak: wk.isBreak
            });

            // Điền môn học vào lưới + Tự động mở rộng chiều cao hàng nếu nội dung dài
            let cellOccupancy = {};
            let mergeRanges = [];

            filteredData.sort((a, b) => a.tietBd - b.tietBd).forEach(c => {
                let startRow = c.tietBd + 3;
                let endRow = startRow + (parseInt(c.soTiet) || 1) - 1;
                if (endRow > 19) endRow = 19;
                let col = c.thu + 1;

                let rawHinhThuc = c.hinhThuc || "";
                let extLink = checkAndExtractUrl(rawHinhThuc);
                let displayHinhThuc = extLink ? rawHinhThuc.replace(extLink, '').trim() : rawHinhThuc.trim();

                let richTextContent = [];
                let timeStr = c.thoiGian ? c.thoiGian : `[Tiết ${c.tietBd}-${c.tietBd + parseInt(c.soTiet || 1) - 1}]`;
                richTextContent.push({ text: timeStr + '\n', font: { color: { argb: 'FFDC2626' }, bold: true, name: 'Arial', size: 12 } });

                if (displayHinhThuc) {
                    richTextContent.push({ text: displayHinhThuc + '\n', font: { color: { argb: 'FF0284C7' }, bold: true, name: 'Arial', size: 12 } });
                }
                richTextContent.push({ text: c.mon + '\n', font: { color: { argb: 'FF1E293B' }, bold: true, name: 'Arial', size: 12 } });

                if (c.phong && c.phong.trim() !== "" && c.phong.trim() !== "-") {
                    richTextContent.push({ text: `Phòng: ${c.phong}\n`, font: { color: { argb: 'FF334155' }, italic: true, name: 'Arial', size: 11 } });
                }
                if (c.gv && c.gv.trim() !== "" && c.gv.trim() !== "-") {
                    richTextContent.push({ text: `GV: ${c.gv}`, font: { color: { argb: 'FF334155' }, name: 'Arial', size: 11 } });
                }

                let targetCell = worksheet.getCell(startRow, col);
                let isOccupied = false;
                for (let r = startRow; r <= endRow; r++) {
                    if (cellOccupancy[`${r}_${col}`]) isOccupied = true;
                }

                if (isOccupied) {
                    let oldRichText = (targetCell.value && targetCell.value.richText) ? [...targetCell.value.richText] : [];
                    oldRichText.push({ text: '\n--- TRÙNG LỊCH ---\n', font: { color: { argb: 'FFFF0000' }, bold: true, name: 'Arial', size: 12 } });
                    const combinedRichText = oldRichText.concat(richTextContent);
                    targetCell.value = { richText: combinedRichText };
                    ensureRowSpanHeight(worksheet, startRow, endRow, combinedRichText);
                } else {
                    for (let r = startRow; r <= endRow; r++) cellOccupancy[`${r}_${col}`] = true;

                  let argbColor = 'FFFFFFFF';
                    let autoColor = c.color || '#e0f2fe';

                    if (autoColor && autoColor.startsWith('#')) {
                        argbColor = 'FF' + autoColor.substring(1).toUpperCase();
                    }

                    if (startRow !== endRow) mergeRanges.push([startRow, col, endRow, col]);

                    targetCell.value = { richText: richTextContent };
                    targetCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argbColor } };

                    // Tự động giãn chiều cao hàng cho ô 1 tiết (hoặc ô nhiều tiết bị tràn chữ)
                    ensureRowSpanHeight(worksheet, startRow, endRow, richTextContent);
                }

                targetCell.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' };
            });

            mergeRanges.forEach(range => {
                try { worksheet.mergeCells(range[0], range[1], range[2], range[3]); } catch (e) {}
            });
        });

        // =====================================================================
        // ĐỔ DỮ LIỆU & LINK NHẢY NHANH VÀO SHEET TỔNG HỢP
        // =====================================================================
        summaryEntries.forEach((entry, idx) => {
            const row = wsSummary.addRow({
                stt: idx + 1,
                week: entry.label,
                range: entry.rangeStr,
                sessions: entry.isBreak && entry.count === 0 ? 'Nghỉ lễ' : `${entry.count} buổi`,
                link: { text: 'Xem lịch tuần →', hyperlink: `#'${entry.sheetName}'!A1` }
            });
            row.height = 30;
            row.eachCell((cell, colNum) => {
                cell.alignment = { horizontal: 'center', vertical: 'middle' };
                cell.border = { top: { style: 'thin', color: { argb: 'FFCBD5E1' } }, left: { style: 'thin', color: { argb: 'FFCBD5E1' } }, bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } }, right: { style: 'thin', color: { argb: 'FFCBD5E1' } } };
                if (idx % 2 !== 0) {
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
                }
                if (colNum === 2) cell.font = { bold: true, size: 12, name: 'Arial', color: { argb: entry.isBreak ? 'FFDC2626' : 'FF0F4C81' } };
                else if (colNum === 5) cell.font = { bold: true, underline: true, size: 12, name: 'Arial', color: { argb: 'FF0284C7' } };
                else cell.font = { size: 12, name: 'Arial', color: { argb: 'FF334155' } };
            });
        });
        // =====================================================================
        // SHEET DEADLINE (NẾU NGƯỜI DÙNG TICK CHỌN)
        // =====================================================================
        if (includeDeadline) {
            // Thêm 1 dòng link nhanh sang DEADLINE ở cuối Sheet Tổng hợp
            const dlSumRow = wsSummary.addRow({
                stt: '📌',
                week: 'DEADLINE HỌC KỲ',
                range: `${hocKy} (${namHoc})`,
                sessions: 'Tổng hợp',
                link: { text: 'Mở bảng Deadline →', hyperlink: "#'DEADLINE'!A1" }
            });
            dlSumRow.height = 32;
            dlSumRow.eachCell((cell, colNum) => {
                cell.alignment = { horizontal: 'center', vertical: 'middle' };
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF1F2' } };
                cell.border = { top: { style: 'thin', color: { argb: 'FFFECDD3' } }, left: { style: 'thin', color: { argb: 'FFFECDD3' } }, bottom: { style: 'thin', color: { argb: 'FFFECDD3' } }, right: { style: 'thin', color: { argb: 'FFFECDD3' } } };
                if (colNum === 5) cell.font = { bold: true, underline: true, size: 12, name: 'Arial', color: { argb: 'FFE61D4A' } };
                else cell.font = { bold: true, size: 12, name: 'Arial', color: { argb: 'FFBE123C' } };
            });

            const wsDeadline = workbook.addWorksheet('DEADLINE', {
                views: [{ showGridLines: false }]
            });

            wsDeadline.columns = [
                { key: 'stt', width: 8 },
                { key: 'title', width: 45 },
                { key: 'time', width: 35 },
                { key: 'tag', width: 25 },
                { key: 'link', width: 30 },
                { key: 'status', width: 20 }
            ];

            wsDeadline.mergeCells('A1:F1');
            let dlTitle1 = wsDeadline.getCell('A1');
            dlTitle1.value = `TỔNG HỢP DEADLINE & SỰ KIỆN\nNĂM HỌC ${namHoc.toUpperCase()} - ${hocKy.toUpperCase()}`;
            dlTitle1.font = { size: 18, bold: true, name: 'Times New Roman', color: { argb: 'FFDC2626' } };
            dlTitle1.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
            wsDeadline.getRow(1).height = 55;

            wsDeadline.mergeCells('A2:E2');
            let dlTitle2 = wsDeadline.getCell('A2');
            dlTitle2.value = `Mã số sinh viên: ${mssv}    |    Sinh viên: ${tenSV}    |    Ngành: ${nganh}`;
            dlTitle2.font = { size: 13, italic: true, name: 'Times New Roman', color: { argb: 'FF334155' } };
            dlTitle2.alignment = { horizontal: 'center', vertical: 'middle' };

            const dlBackCell = wsDeadline.getCell('F2');
            dlBackCell.value = { text: '⬅ Về Tổng hợp', hyperlink: "#'TongHop'!A1" };
            dlBackCell.font = { size: 12, bold: true, underline: true, name: 'Arial', color: { argb: 'FF0F4C81' } };
            dlBackCell.alignment = { horizontal: 'center', vertical: 'middle' };
            dlBackCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0F2FE' } };
            wsDeadline.getRow(2).height = 30;

            let dlHeader = wsDeadline.getRow(3);
            dlHeader.height = 35;
            dlHeader.values = { stt: 'STT', title: 'Tên công việc / Bài tập', time: 'Thời gian diễn ra', tag: 'Hình thức / Phân loại', link: 'Liên kết đính kèm', status: 'Trạng thái' };
            dlHeader.eachCell((cell) => {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE61D4A' } };
                cell.font = { color: { argb: 'FFFFFFFF' }, bold: true, size: 13, name: 'Arial' };
                cell.alignment = { horizontal: 'center', vertical: 'middle' };
                cell.border = { top: { style: 'thin', color: { argb: 'FFCBD5E1' } }, left: { style: 'thin', color: { argb: 'FFCBD5E1' } }, bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } }, right: { style: 'thin', color: { argb: 'FFCBD5E1' } } };
            });

            let semesterStartTime = null;
            let semesterEndTime = null;
            if (typeof globalConfigHK !== 'undefined') {
                let config = globalConfigHK.find(item => item[0] === $('#namHocSelect').val() && item[1] === $('#hocKySelect').val());
                if (config) {
                    let sDate = parseDateString(config[2]);
                    let numAcademicWeeks = parseInt(config[3]);
                    let breakWeeksCount = (config[4] || "").split(',').filter(w => w.trim() !== "").length;
                    if (sDate && numAcademicWeeks) {
                        let startMon = getMondayOfDate(sDate);
                        semesterStartTime = startMon.getTime();
                        let endSun = new Date(startMon);
                        endSun.setDate(endSun.getDate() + ((numAcademicWeeks + breakWeeksCount) * 7) - 1);
                        endSun.setHours(23, 59, 59, 999);
                        semesterEndTime = endSun.getTime();
                    }
                }
            }

            let virtualDeadlines = [];
            if (typeof globalTkbData !== 'undefined') {
                globalTkbData.forEach(c => {
	                    if ((c.hinhThuc || '').toUpperCase().includes('VLE')) {
                        let durationStr = (c.ngayBatDau && c.ngayKetThuc && c.ngayBatDau !== c.ngayKetThuc) ? `Từ ${c.ngayBatDau} đến ${c.ngayKetThuc}` : (c.ngayBatDau || "Chưa rõ");
                        virtualDeadlines.push({ title: c.mon, duration: durationStr, tag: c.hinhThuc, emoji: "🌐", dateStart: c.ngayBatDau || "", dateEnd: c.ngayKetThuc || "", sheetRowIndex: c.sheetRowIndex, isSystem: c.isSystem, isVirtualVLE: true });
                    }
                });
            }
            let combinedDeadlineData = [...(globalDeadlineData || []), ...virtualDeadlines];

            let filteredDeadlines = combinedDeadlineData.filter(d => {
                if (d.isVirtualVLE && (!d.dateStart || !d.dateEnd)) return true;
                let sDate = parseDateString(d.dateStart);
                let eDate = parseDateString(d.dateEnd);
                let sTime = sDate ? sDate.getTime() : null;
                let eTime = eDate ? eDate.getTime() : null;

                if (!sTime && !eTime) return true;
                if (semesterStartTime && semesterEndTime) {
                    if (sTime && eTime) return sTime <= semesterEndTime && eTime >= semesterStartTime;
                    if (sTime) return sTime <= semesterEndTime;
                    if (eTime) return eTime >= semesterStartTime;
                }
                return true;
            });

            let completedList = getCompletedDeadlines();
            let currentMaxRow = 4;

            if (filteredDeadlines.length === 0) {
                let emptyRow = wsDeadline.addRow({ title: 'Không có deadline hoặc sự kiện nào trong học kỳ này.' });
                wsDeadline.mergeCells('B4:F4');
                emptyRow.getCell(2).alignment = { horizontal: 'center', vertical: 'middle' };
                emptyRow.getCell(2).font = { italic: true, color: { argb: 'FF94A3B8' } };
                emptyRow.height = 40;
            } else {
                filteredDeadlines.sort((a, b) => {
                    let isDoneA = completedList.includes(getDlKey(a)) ? 1 : 0;
                    let isDoneB = completedList.includes(getDlKey(b)) ? 1 : 0;
                    if (isDoneA !== isDoneB) return isDoneA - isDoneB;
                    let timeA = parseDateString(a.dateStart) ? parseDateString(a.dateStart).getTime() : 0;
                    let timeB = parseDateString(b.dateStart) ? parseDateString(b.dateStart).getTime() : 0;
                    return timeA - timeB;
                }).forEach((d, idx) => {
                    let isDone = completedList.includes(getDlKey(d));
                    let statusText = isDone ? "Đã xong" : "Chưa làm";

                    let cleanTitle = d.title || "";
                    let extLinkTitle = checkAndExtractUrl(cleanTitle);
                    if (extLinkTitle) cleanTitle = cleanTitle.replace(extLinkTitle, '').trim();
                    cleanTitle = cleanTitle.replace(/^([a-zA-Z0-9_\.]+)\s*-\s*/, '').trim();
                    let fullTitle = `${d.emoji || '📌'} ${cleanTitle}`;

                    let rawTag = d.tag || "";
                    let extLinkTag = checkAndExtractUrl(rawTag);
                    let cleanTag = rawTag;
                    if (extLinkTag) cleanTag = cleanTag.replace(extLinkTag, '').trim();
                    if (cleanTag === "") cleanTag = "Nhiệm vụ";

                    let finalLink = extLinkTitle || extLinkTag || "";
                    let linkObj = finalLink ? { text: 'Mở liên kết', hyperlink: finalLink } : '-';

                    let row = wsDeadline.addRow({
                        stt: idx + 1,
                        title: fullTitle,
                        time: d.duration || d.dateStart || '-',
                        tag: cleanTag,
                        link: linkObj,
                        status: statusText
                    });
                    row.height = 35;
                    currentMaxRow++;

                    row.eachCell((cell, colNum) => {
                        cell.alignment = { vertical: 'middle', horizontal: colNum === 2 ? 'left' : 'center', wrapText: true };
                        cell.border = { top: { style: 'thin', color: { argb: 'FFCBD5E1' } }, left: { style: 'thin', color: { argb: 'FFCBD5E1' } }, bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } }, right: { style: 'thin', color: { argb: 'FFCBD5E1' } } };

                        if (colNum === 2) cell.font = { bold: true, size: 12, color: { argb: 'FF1E293B' } };
                        if (colNum === 3) cell.font = { bold: true, size: 12, color: { argb: 'FFDC2626' } };
                        if (colNum === 4) cell.font = { size: 12, color: { argb: 'FF475569' } };
                        if (colNum === 5) cell.font = { size: 12, color: { argb: finalLink ? 'FF0284C7' : 'FF94A3B8' }, underline: !!finalLink };
                        if (colNum === 6) {
                            cell.font = { bold: true, size: 12, color: { argb: 'FFE61D4A' } };
                            cell.dataValidation = {
                                type: 'list',
                                allowBlank: false,
                                formulae: ['"Đã xong,Chưa làm"']
                            };
                        }
                        if (idx % 2 !== 0) {
                            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
                        }
                    });
                });

                let rowLimit = currentMaxRow - 1;
                wsDeadline.addConditionalFormatting({
                    ref: `A4:F${rowLimit}`,
                    rules: [{
                        type: 'expression',
                        formulae: ['$F4="Đã xong"'],
                        style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFF1F5F9' } } }
                    }]
                });
                wsDeadline.addConditionalFormatting({
                    ref: `B4:B${rowLimit}`,
                    rules: [{
                        type: 'expression',
                        formulae: ['$F4="Đã xong"'],
                        style: { font: { strike: true, color: { argb: 'FF94A3B8' } } }
                    }]
                });
                wsDeadline.addConditionalFormatting({
                    ref: `F4:F${rowLimit}`,
                    rules: [
                        { type: 'cellIs', operator: 'equal', formulae: ['"Đã xong"'], style: { font: { color: { argb: 'FF16A34A' }, bold: true } } },
                        { type: 'cellIs', operator: 'equal', formulae: ['"Chưa làm"'], style: { font: { color: { argb: 'FFE61D4A' }, bold: true } } }
                    ]
                });
            }
        }

        // Đặt tên file xuất
        let fileNameSuffix = selectedWeeks.length === 1
            ? (selectedWeeks[0].rangeStr || selectedWeeks[0].label).replace(/\//g, '').replace(/\s*-\s*/g, '_').replace(/\s+/g, '_')
            : `${namHoc}_${selectedWeeks.length}Tuan`.replace(/\s+/g, '_');

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `TKB_APMA_${fileNameSuffix}.xlsx`);

        $('#exportExcelModal').modal('hide');
        btn.html(originalText).prop('disabled', false);

    } catch (error) {
        console.error("Lỗi xuất Excel: ", error);
        alert("Có lỗi xảy ra khi xuất Excel. Vui lòng kiểm tra lại kết nối mạng!");
        btn.html(originalText).prop('disabled', false);
    }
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

// Kiểm tra khác cơ sở trong cùng 1 buổi (chỉ dùng cho Đồng bộ học phần)
function checkDifferentCampusInSession(newClassObj, subjectDisplayName) {
    let newCampus = normalizeCampusName(newClassObj.hinhThuc);
    if (!newCampus) return [];

    let newThu = parseInt(newClassObj.thu, 10);
    let newSession = getSessionByTiet(newClassObj.tietBd);
    if (!newThu || !newSession) return [];

    let newStartDate = parseDateString(newClassObj.ngayBatDau);
    let newEndDate = parseDateString(newClassObj.ngayKetThuc);

    let conflicts = [];

    globalTkbData.forEach(existingCourse => {
        if (subjectDisplayName && getBaseSubjectName(existingCourse.mon) === getBaseSubjectName(subjectDisplayName)) return;
        if (parseInt(existingCourse.thu, 10) !== newThu) return;

        let existingSession = getSessionByTiet(existingCourse.tietBd);
        if (existingSession !== newSession) return;

        let existingCampus = normalizeCampusName(existingCourse.hinhThuc);
        if (!existingCampus || existingCampus === newCampus) return;

        // Kiểm tra có trùng khoảng thời gian học không
        let isDateOverlap = true;
        if (newStartDate && newEndDate && existingCourse.ngayBatDau && existingCourse.ngayKetThuc) {
            let exStartDate = parseDateString(existingCourse.ngayBatDau);
            let exEndDate = parseDateString(existingCourse.ngayKetThuc);
            if (exStartDate && exEndDate) {
                isDateOverlap = (newStartDate <= exEndDate && newEndDate >= exStartDate);
            }
        }

        if (isDateOverlap) {
            let thuText = newThu === 8 ? "Chủ nhật" : "Thứ " + newThu;
            let label = `<strong>${existingCourse.mon}</strong> (${thuText} - Buổi ${newSession}: <b>${existingCampus}</b> khác với <b>${newCampus}</b>)`;
            if (!conflicts.includes(label)) conflicts.push(label);
        }
    });

    return conflicts;
}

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