// =========================================================================
// TRANGWEB/modules/tkb_deadline.js — QUẢN LÝ DEADLINE CÁ NHÂN & CHECKLIST HOÀN THÀNH
// =========================================================================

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
		if (typeof updatePersonalNotificationBell === 'function') updatePersonalNotificationBell();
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

    let completedList = getCompletedDeadlines();
    let pendingCount = filtered.filter(item => !completedList.includes(getDlKey(item))).length;
    if ($('#tkbDeadlineCountBadge').length) {
        $('#tkbDeadlineCountBadge').text(
            filtered.length === 0 ? '0 việc' : `${pendingCount} chưa xong / ${filtered.length} tổng`
        );
    }

    if (filtered.length === 0) {
        let emptyMsg = (selectedNH && selectedHK) ? `Không có Deadline nào trong ${selectedHK} (${selectedNH})!` : "Không có Deadline nào!";
        container.innerHTML = `<div style='grid-column: 1 / -1; text-align:center; padding: 26px 0; color:#64748b; font-weight:600; font-size:14.5px;'><i class='fa-solid fa-mug-hot me-2 text-primary'></i>${emptyMsg}</div>`;
        return;
    }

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

        let displayTitle = item.title || "";
        let displayTag = item.tag || "";
        if (extLinkTitle) displayTitle = displayTitle.replace(extLinkTitle, '').trim();
        if (extLinkTag) displayTag = displayTag.replace(extLinkTag, '').trim();
        if (displayTag === "") displayTag = "Truy cập Liên kết";
        displayTitle = displayTitle.replace(/^([a-zA-Z0-9_\.]+)\s*-\s*/, '').trim();

        let actionButtons = '';
        if (!item.isSystem) {
            if (item.isVirtualVLE) {
                actionButtons = `
                    <div class="deadline-actions">
                        <button class="btn-dl-act text-warning" onclick="event.stopPropagation(); openEditTkbModal('${item.sheetRowIndex}')" title="Sửa"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn-dl-act text-danger" onclick="event.stopPropagation(); promptDeletePersonalTkb('${item.sheetRowIndex}')" title="Xóa"><i class="fa-solid fa-trash"></i></button>
                    </div>`;
            } else {
                actionButtons = `
                    <div class="deadline-actions">
                        <button class="btn-dl-act text-warning" onclick="event.stopPropagation(); openEditDeadlineModal('${item.sheetRowIndex}')" title="Sửa"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn-dl-act text-danger" onclick="event.stopPropagation(); deletePersonalDeadline('${item.sheetRowIndex}')" title="Xóa"><i class="fa-solid fa-trash"></i></button>
                    </div>`;
            }
        }

        let cardOnClick = extLink ? `onclick="window.open('${extLink}', '_blank')"` : "";
        let cardStyle = extLink ? "cursor: pointer;" : "";
        let accentType = item.icon || 'primary';
        let doneBtnHtml = `<button class="btn-dl-done ${isDone ? 'is-done' : ''}" onclick="toggleDeadlineComplete('${getDlKey(item)}', event)" title="Đánh dấu trạng thái"><i class="fa-solid ${isDone ? 'fa-circle-check' : 'fa-regular fa-circle'} me-1"></i>${isDone ? 'Đã xong' : 'Chưa xong'}</button>`;
        let linkIconHtml = extLink ? `<i class="fa-solid fa-up-right-from-square" style="font-size: 10px;"></i>` : '';

        return `
            <div id="dl-card-${getDlKey(item)}" class="online-card tkb-dl-card accent-${accentType} ${isDone ? 'completed-dl' : ''}" ${cardOnClick} style="${cardStyle}" title="${extLink ? 'Bấm để mở liên kết' : ''}">
                <div class="tkb-dl-card-top">
                    <div class="d-flex align-items-center gap-2">
                        <div class="icon-circle ${accentType}">${item.emoji || '📌'}</div>
                        ${doneBtnHtml}
                    </div>
                    ${actionButtons}
                </div>
                <p class="tkb-dl-card-title">${displayTitle}</p>
                <div class="tkb-dl-card-footer">
                    <span class="tkb-dl-duration"><i class="fa-regular fa-clock"></i> ${item.duration}</span>
                    <span class="tag">${displayTag} ${linkIconHtml}</span>
                </div>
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

function closeAndOpenEditDeadline(sheetRowIndex) { 
    $('#manageDeadlineListModal').modal('hide'); 
    setTimeout(() => { openEditDeadlineModal(sheetRowIndex); }, 400); 
}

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
    
   let isNowCompleted = (pos === -1);
    if (pos > -1) {
        completedList.splice(pos, 1);
    } else {
        completedList.push(strIdx);
    }
    
    localStorage.setItem(getCompletedDeadlinesKey(), JSON.stringify(completedList));

    // Ghi nhận / gỡ bỏ thông báo hoàn thành ở chuông cá nhân
    if (typeof recordDeadlineCompletedNotif === 'function') {
        recordDeadlineCompletedNotif(strIdx, isNowCompleted);
    }
    
    // 2. Cập nhật các UI đang mở
    renderDeadlines();
    if ($('#manageDeadlineListModal').is(':visible')) {
        openManageDeadlineListModal();
    }
    if ($('#unifiedTkbModal').is(':visible') && typeof renderUnifiedTkbListTable === 'function') {
        renderUnifiedTkbListTable();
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
