// =========================================================================
// TRANGWEB/modules/tinnhan.js — CHUÔNG THÔNG BÁO CÁ NHÂN & TIN NHẮN RIÊNG (PRIVATE MESSAGES)
// =========================================================================

// =======================================================
// BỘ XỬ LÝ THÔNG BÁO CÁ NHÂN (PRIVATE MESSAGES V3)
// =======================================================
window.privateMessages = [];

window.unreadPrivateMessages = [];

window.selectedSpmUsers = [];

window.pmThreadParts = {};

// TỰ ĐỘNG CHÈN CSS ÉP LỚP HIỂN THỊ ĐỂ CHỐNG LỖI ĐEN MÀN HÌNH CỦA BOOTSTRAP
$('<style>').text(`
    #sendPrivateMsgModal, #privateMsgThreadModal { z-index: 1080 !important; }
    #editPrivateMsgModal { z-index: 1090 !important; }
`).appendTo('head');

// ĐẢM BẢO CHUÔNG QUÉT NGẦM MỖI 5 GIÂY CHÍNH XÁC
$(document).ready(function() {
    setInterval(function() {
        if (typeof checkPrivateMessages === 'function') checkPrivateMessages();
    }, 15000);
    setTimeout(function() { if (typeof checkPrivateMessages === 'function') checkPrivateMessages(); }, 2000);
});

// 1. Ô TÌM KIẾM GỢI Ý SINH VIÊN (GÕ TỪ KHÓA ĐỂ CHỌN)
$(document).on('input', '#spmAssignedSearch', function() {
    let keyword = $(this).val().toLowerCase().trim();
    let dropdown = $('#spmAssignedDropdown');
    
    if (keyword.length === 0) { dropdown.hide(); return; }

    if (!window.allUsersDataForSearch || window.allUsersDataForSearch.length === 0) {
        $.ajax({url: SCRIPT_URL + "?action=getAllUsers", method: "GET", dataType: "json", success: function(users) { window.allUsersDataForSearch = users; }});
    }

    let matches = (window.allUsersDataForSearch || []).filter(u => 
        (u.mssv.toLowerCase().includes(keyword) || u.name.toLowerCase().includes(keyword)) &&
        !window.selectedSpmUsers.includes(u.mssv)
    );

    if (matches.length > 0) {
        let html = '';
        matches.slice(0, 10).forEach(u => {
            html += `<li><a class="dropdown-item py-2" href="javascript:void(0)" onclick="addSpmUser('${u.mssv}', '${u.name}')"><strong class="text-danger">${u.mssv}</strong> - ${u.name}</a></li>`;
        });
        dropdown.html(html).show();
    } else {
        dropdown.html('<li><span class="dropdown-item text-muted py-2">Không tìm thấy sinh viên...</span></li>').show();
    }
});

$(document).on('click', function(e) {
    if (!$(e.target).closest('#adminSpmAssignArea').length) $('#spmAssignedDropdown').hide();
});

window.addSpmUser = function(mssv, name) {
    if (!window.selectedSpmUsers.includes(mssv)) {
        window.selectedSpmUsers.push(mssv);
        renderSpmUserTags();
    }
    $('#spmAssignedSearch').val('').focus();
    $('#spmAssignedDropdown').hide();
};

window.removeSpmUser = function(mssv) {
    window.selectedSpmUsers = window.selectedSpmUsers.filter(id => id !== mssv);
    renderSpmUserTags();
};

window.renderSpmUserTags = function() {
    let html = '';
    window.selectedSpmUsers.forEach(mssv => {
        let user = (window.allUsersDataForSearch || []).find(u => u.mssv === mssv);
        let displayName = user ? `${mssv} - ${getNaturalShortName(user.name)}` : mssv;
        html += `
        <span class="badge bg-danger d-flex align-items-center gap-2 shadow-sm" style="font-size: 13px; padding: 6px 10px; border-radius: 6px;">
            ${displayName}
            <i class="fa-solid fa-xmark" style="cursor: pointer; opacity: 0.8;" onclick="removeSpmUser('${mssv}')"></i>
        </span>`;
    });
    $('#spmAssignedTags').html(html);
    $('#spmTargetMssv').val(window.selectedSpmUsers.join(',')); 
};

// 2. MODAL ADMIN GỬI THÔNG BÁO
window.openSendPrivateMsgModal = function() {
    window.selectedSpmUsers = [];
    renderSpmUserTags();
    $('#spmAssignedSearch, #spmTargetMssv, #spmTitle, #spmContent').val('');
    $('#sendPrivateMsgModal').modal('show');
    
    $('#spmAssignedSearch').attr('placeholder', 'Đang tải dữ liệu sinh viên...').prop('disabled', true);
    
    $.ajax({
        url: SCRIPT_URL + "?action=getAllUsers", method: "GET", dataType: "json", 
        success: function(users) { 
            window.allUsersDataForSearch = users; 
            $('#spmAssignedSearch').attr('placeholder', 'Nhập MSSV hoặc Tên để tìm kiếm...').prop('disabled', false).focus();
        }
    });
};

window.submitSendPrivateMsg = function() {
    let targets = $('#spmTargetMssv').val().trim();
    let title = $('#spmTitle').val().trim();
    let content = $('#spmContent').val().trim();
    
    if(!targets || !title || !content) { alert("Vui lòng chọn Sinh viên và điền nội dung!"); return; }
    
    let btn = $('#btnSubmitSendPrivateMsg');
    let originText = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi...').prop('disabled', true);
    
    postToGAS({ action: "sendPrivateMessage", adminMssv: currentUser.mssv, targetMssvs: targets, title: title, content: content }, function(res) {
        alert(res);
        btn.html(originText).prop('disabled', false);
        $('#sendPrivateMsgModal').modal('hide');
        checkPrivateMessages(); 
        
        let traCuuMssv = $('#adminSearchMSSV').val();
        if (traCuuMssv && targets.includes(traCuuMssv) && typeof adminFetchUserData === 'function') {
            adminFetchUserData();
        }
    }, function() { alert("Lỗi máy chủ!"); btn.html(originText).prop('disabled', false); });
};

// 3. QUÉT THÔNG BÁO ĐỊNH KỲ VÀ TỔNG HỢP BADGE (TỰ ĐỘNG BƠM TIN NHẮN REAL-TIME)
window.checkPrivateMessages = function() {
    if (!currentUser || currentUser.isGuest) return;
    $.ajax({
        url: SCRIPT_URL + "?action=getPrivateMessages&mssv=" + currentUser.mssv,
        method: "GET",
        dataType: "json",
        success: function(data) {
            let isSysAdmin = (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008");
            
            // --- TÍNH NĂNG MỚI: TỰ ĐỘNG BƠM TIN NHẮN VÀO KHUNG CHAT ĐANG MỞ ---
            if ($('#privateMsgThreadModal').is(':visible')) {
                let currentRowIndex = parseInt($('#privateMsgRowIndex').val());
                let oldMsg = (window.privateMessages || []).find(m => m.rowIndex === currentRowIndex);
                let newMsg = data.find(m => m.rowIndex === currentRowIndex);
                
                // So sánh nếu hội thoại trên server có thay đổi (người B vừa nhắn)
                if (newMsg && oldMsg && newMsg.thread !== oldMsg.thread) {
                    window.privateMessages = data; // Ép RAM nhận dữ liệu mới ngay
                    let isFromAdminTable = $('#btnSendPrivateReply').attr('data-from-admin') === '1';
                    
                    // Render lại khung chat ngay lập tức với cờ isUpdateOnly = true để không bị giật màn hình
                    executeOpenThread(currentRowIndex, isFromAdminTable, true); 
                }
            }
            // -------------------------------------------------------------------

            window.privateMessages = data;
            window.unreadPrivateMessages = data.filter(msg => isSysAdmin ? msg.status === 'UNREAD_ADMIN' : msg.status === 'UNREAD_USER');
            updatePersonalNotificationBell();
        }
    });
};

window.openPersonalNotifications = function() {
    if (!currentUser || currentUser.isGuest) { alert("Vui lòng đăng nhập để xem thông báo cá nhân!"); return; }
    
    let html = '';
    let isSysAdmin = (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008" || (typeof isAdmin !== 'undefined' && isAdmin));

    if (isSysAdmin) {
        $('#btnAdminSendPrivateMsgModal').removeClass('d-none');
    } else {
        $('#btnAdminSendPrivateMsgModal').addClass('d-none');
    }

// 1. DEADLINE SẮP ĐẾN HẠN (TRƯỚC 1 NGÀY / HÔM NAY)
    let upcomingDls = (typeof getUpcomingDeadlineNotifs === 'function') ? getUpcomingDeadlineNotifs() : [];
    if (upcomingDls.length > 0) {
        upcomingDls.forEach(dl => {
            let isToday = dl.diffDays === 0;
            let badgeText = isToday ? 'Hết hạn hôm nay' : 'Còn 1 ngày';
            let badgeClass = isToday ? 'bg-danger' : 'bg-warning text-dark';
            let bgColor = isToday ? '#fff1f2' : '#fffbeb';

            html += `
            <div class="p-3 border-bottom position-relative" style="cursor: pointer; background: ${bgColor}; transition: 0.2s;"
                 onclick="$('#personalNotificationModal').modal('hide'); if(typeof jumpToTKBFromNotice === 'function') jumpToTKBFromNotice('${dl.dateStart}', 'dl-card-${dl.dlKey}');">
                <div class="d-flex align-items-start justify-content-between gap-2">
                    <div class="d-flex align-items-start gap-3">
                        <div class="bg-danger text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width: 42px; height: 42px; font-size: 18px;">
                            ${dl.emoji}
                        </div>
                        <div>
                            <div class="fw-bold text-danger mb-1" style="font-size: 14.5px;">
                                Nhắc Deadline <span class="badge ${badgeClass} ms-1">${badgeText}</span>
                            </div>
                            <div class="fw-semibold text-dark" style="font-size: 13.5px;">${dl.title}</div>
                            <div class="text-muted small mt-1"><i class="fa-regular fa-calendar me-1"></i>Hạn chót: ${dl.dateStr}</div>
                        </div>
                    </div>
                    <button class="btn btn-sm btn-success fw-bold flex-shrink-0 shadow-sm"
                            onclick="completeDeadlineFromBell('${dl.dlKey}', event)" title="Đánh dấu hoàn thành">
                        <i class="fa-solid fa-check me-1"></i>Xong
                    </button>
                </div>
            </div>`;
        });
    }

    // 2. DEADLINE ĐÃ NHẤN HOÀN THÀNH
    let completedDlNotifs = (typeof getCompletedDeadlineNotifs === 'function') ? getCompletedDeadlineNotifs() : [];
    if (completedDlNotifs.length > 0) {
        completedDlNotifs.forEach(item => {
            html += `
            <div class="p-3 border-bottom position-relative" style="background: #f0fdf4;">
                <div class="d-flex align-items-start justify-content-between gap-2">
                    <div class="d-flex align-items-start gap-3">
                        <div class="bg-success text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width: 42px; height: 42px;">
                            <i class="fa-solid fa-circle-check fs-5"></i>
                        </div>
                        <div>
                            <div class="fw-bold text-success mb-1" style="font-size: 14.5px;">Đã hoàn thành Deadline</div>
                            <div class="fw-semibold text-dark" style="font-size: 13.5px;">${item.title}</div>
                            <div class="text-muted small mt-1"><i class="fa-regular fa-clock me-1"></i>Hoàn thành lúc: ${item.time}</div>
                        </div>
                    </div>
                    <button class="btn btn-sm btn-light border text-muted py-0 px-2"
                            onclick="removeCompletedDeadlineNotif('${item.dlKey}', event)" title="Ẩn thông báo này">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            </div>`;
        });
    }
    if (window.privateMessages && window.privateMessages.length > 0) {
       window.privateMessages.forEach(msg => {
            let isUnread = isSysAdmin ? (msg.status === 'UNREAD_ADMIN') : (msg.status === 'UNREAD_USER');
            let titleStr = isSysAdmin ? `Giao tiếp: SV ${msg.mssv}` : `Từ: Ban Quản Trị`;
            let bgColor = isUnread ? (isSysAdmin ? "#fffbeb" : "#fff1f2") : "#ffffff";
            let iconColor = isUnread ? (isSysAdmin ? "bg-warning text-dark" : "bg-danger text-white") : "bg-secondary text-white";
            let textColor = isUnread ? (isSysAdmin ? "text-warning-emphasis" : "text-danger") : "text-dark";
            let dotHtml = isUnread ? `<div class="rounded-circle bg-danger" style="width: 8px; height: 8px; position: absolute; top: 15px; right: 15px;"></div>` : '';

            let displayTime = msg.time;
            if (displayTime && displayTime.includes('T')) {
                let d = new Date(displayTime);
                if (!isNaN(d.getTime())) {
                    let pad = (n) => String(n).padStart(2, '0');
                    displayTime = `${pad(d.getHours())}:${pad(d.getMinutes())} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
                }
            }

            html += `
            <div class="p-3 border-bottom position-relative" style="cursor: pointer; background: ${bgColor}; transition: 0.2s;" onmouseover="this.style.filter='brightness(0.95)'" onmouseout="this.style.filter='brightness(1)'" onclick="openPrivateMsgThread(${msg.rowIndex})">
                ${dotHtml}
                <div class="d-flex align-items-start gap-3">
                    <div class="${iconColor} rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width: 42px; height: 42px;"><i class="fa-solid fa-envelope"></i></div>
                    <div>
                        <div class="fw-bold ${textColor} mb-1" style="font-size: 14.5px;"><span class="me-1">${titleStr}</span> | <span class="ms-1 text-secondary">${msg.title}</span></div>
                        <div class="text-muted small"><i class="fa-regular fa-clock me-1"></i>${displayTime}</div>
                    </div>
                </div>
            </div>`;
        });
    }

    if (window.personalUnreadQA && window.personalUnreadQA.length > 0) {
        window.personalUnreadQA.forEach(row => {
            let isUnread = row[7] === 'UNREAD';
            let bgColor = isUnread ? '#f8fafc' : '#ffffff';
            let iconColor = isUnread ? 'bg-primary' : 'bg-secondary';
            let titleColor = isUnread ? 'text-primary' : 'text-dark';
            let titleText = isUnread ? 'Phản hồi mới trong Giải đáp thắc mắc' : 'Phản hồi trong Giải đáp thắc mắc';

            let qPreview = String(row[2]).replace(/<[^>]*>?/gm, '').substring(0, 60) + '...';
            html += `
            <div class="p-3 border-bottom" style="cursor: pointer; background: ${bgColor}; transition: 0.2s;" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='${bgColor}'" onclick="handleNotificationClick('Q&A', ${row[6]})">
                <div class="d-flex align-items-start gap-3">
                    <div class="${iconColor} text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width: 42px; height: 42px;"><i class="fa-solid fa-comments"></i></div>
                    <div>
                        <div class="fw-bold ${titleColor} mb-1" style="font-size: 14.5px;">${titleText}</div>
                        <div class="text-muted small fst-italic">"${qPreview}"</div>
                    </div>
                </div>
            </div>`;
        });
    }

    if (window.personalUnreadShareCode && window.personalUnreadShareCode.length > 0) {
        window.personalUnreadShareCode.forEach(row => {
            let isUnread = row[7] === 'UNREAD';
            let bgColor = isUnread ? '#f0fdf4' : '#ffffff';
            let iconColor = isUnread ? 'bg-success' : 'bg-secondary';
            let titleColor = isUnread ? 'text-success' : 'text-dark';
            let titleText = isUnread ? 'Bình luận mới trong ShareCode' : 'Bình luận trong ShareCode';

           let codePreview = String(row[2]).replace(/<[^>]*>?/gm, '');
let categoryMatch = codePreview.match(/^\[SHARECODE\|(.*?)(?:\|(.*))?\]/);
let maBai = "Mã code";
let catName = "";

if (categoryMatch) {
    catName = categoryMatch[1] ? categoryMatch[1].trim() : "";
    if (categoryMatch[2] && categoryMatch[2].trim() !== "undefined") {
        maBai = categoryMatch[2].trim();
    }
}

            html += `
            <div class="p-3 border-bottom" style="cursor: pointer; background: ${bgColor}; transition: 0.2s;" onmouseover="this.style.background='#dcfce7'" onmouseout="this.style.background='${bgColor}'" onclick="handleNotificationClick('ShareCode', ${row[6]}, '${catName}')">
                <div class="d-flex align-items-start gap-3">
                    <div class="${iconColor} text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width: 42px; height: 42px;"><i class="fa-solid fa-code"></i></div>
                    <div>
                        <div class="fw-bold ${titleColor} mb-1" style="font-size: 14.5px;">${titleText}</div>
                        <div class="text-muted small">Mã bài: <strong class="text-dark">${maBai}</strong></div>
                    </div>
                </div>
            </div>`;
        });
    }
    
    if (html === '') html = '<div class="text-center text-muted p-5"><i class="fa-regular fa-bell-slash fs-1 mb-3"></i><br>Bạn không có thông báo cá nhân nào.</div>';
    
    $('#personalNotificationList').html(html);
    $('#personalNotificationModal').modal('show');
};

// 5. MỞ HỘI THOẠI CHI TIẾT
window.openPrivateMsgThread = function(rowIndex, isFromAdminTable = false) {
    if(!isFromAdminTable) {
        $('#personalNotificationModal').modal('hide');
        // Sử dụng setTimeout để đợi hiệu ứng tắt của Bootstrap, chống đen màn hình
        setTimeout(() => { executeOpenThread(rowIndex, isFromAdminTable); }, 400); 
    } else {
        executeOpenThread(rowIndex, isFromAdminTable);
    }
};

function executeOpenThread(rowIndex, isFromAdminTable, isUpdateOnly = false) {
    let msgList = isFromAdminTable ? window.adminCurrentTargetPMs : window.privateMessages;
    let msg = (msgList || []).find(m => m.rowIndex === rowIndex);
    if(!msg) return;
    
    $('#privateMsgRowIndex').val(rowIndex);
    let isSysAdmin = (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008");
    let roleForApi = isSysAdmin ? 'ADMIN' : 'USER';
    
    let isUnread = isSysAdmin ? (msg.status === 'UNREAD_ADMIN') : (msg.status === 'UNREAD_USER');
    if (isUnread) {
        postToGAS({ action: "markPrivateMessageRead", rowIndex: rowIndex, role: roleForApi }, function() { checkPrivateMessages(); });
    }
    
    $('#privateMsgThreadTitle').html(`<i class="fa-solid fa-envelope-open-text me-2"></i> ${msg.title}`);
    
    let threadHtml = '';
    
    // 1. Dọn dẹp HTML Entity đề phòng dữ liệu từ Google Sheets bị mã hóa
    let safeThread = msg.thread.replace(/&#91;/g, "[").replace(/&#93;/g, "]");
    
    // 2. Tách chính xác từng khối tin nhắn. Đã sửa lỗi \vert{} thành |
    let parts = safeThread.split(/(\[(?:ADMIN|SV)\][\s\S]*?\[\/(?:ADMIN|SV)\])/gi).filter(p => p.trim() !== "");
    window.pmThreadParts[rowIndex] = parts;
    
    parts.forEach((part, index) => {
        let content = part.trim();
        if (!content) return;
        
        // Bỏ qua nếu là các chuỗi rác lọt vào giữa các tin nhắn
        if (!content.toUpperCase().startsWith("[ADMIN]") && !content.toUpperCase().startsWith("[SV]")) return;

        let role = content.toUpperCase().startsWith("[ADMIN]") ? "Admin" : "Sinh viên";
        
        // 3. Xóa các thẻ Tag hệ thống để lấy nội dung thuần
        let textRaw = content.replace(/\[\/?(ADMIN|SV)\]/gi, "").trim();
        
        // Bóc tách thời gian
        let timeMatch = textRaw.match(/^\((.*?)\)\n?/);
        let timeStr = timeMatch ? timeMatch[1] : "";
        if (timeMatch) textRaw = textRaw.replace(timeMatch[0], '').trim();
        
        // 4. Phân luồng lề Trái/Phải (Của mình thì bên phải, người khác bên trái)
       // 4. Phân luồng lề Trái/Phải (Của mình thì bên phải, người khác bên trái)
        let isMe = false;
        if (isSysAdmin && role === "Admin") isMe = true;
        if (!isSysAdmin && role === "Sinh viên") isMe = true;

        let alignClass = isMe ? "justify-content-end" : "justify-content-start";
        let bubbleColor = isMe ? "#0f4c81" : "#ffffff";
        let textColor = isMe ? "#ffffff" : "#1e293b";
        let borderColor = isMe ? "none" : "1px solid #cbd5e1";
        let borderRadius = isMe ? "18px 18px 4px 18px" : "18px 18px 18px 4px";
        let avatarIcon = role === "Admin" ? '<i class="fa-solid fa-user-shield"></i>' : '<i class="fa-solid fa-user-graduate"></i>';
        let avatarBg = role === "Admin" ? "bg-danger" : "bg-primary";
        
       let senderName = "Sinh viên";
            if (role === "Admin") {
                senderName = "Ban Quản Trị";
            } else {
                let cleanMssv = msg.mssv ? String(msg.mssv).replace(/\./g, "").trim() : "";
                let fullName = "";
                
                if (typeof currentUser !== 'undefined' && currentUser && currentUser.mssv) {
                    let myCleanMssv = String(currentUser.mssv).replace(/\./g, "").trim();
                    if (myCleanMssv === cleanMssv) fullName = currentUser.name;
                }
                
                if (!fullName && window.allUsersMap && window.allUsersMap[cleanMssv]) {
                    fullName = window.allUsersMap[cleanMssv].name;
                } 
                else if (!fullName && window.allUsersDataForSearch && window.allUsersDataForSearch.length > 0) {
                    let found = window.allUsersDataForSearch.find(u => String(u.mssv).replace(/\./g, "").trim() === cleanMssv);
                    if (found) fullName = found.name;
                }

                let displayMssv = cleanMssv;
                if (cleanMssv && !isSysAdmin) {
                    displayMssv = cleanMssv.substring(0, 3) + "***" + cleanMssv.slice(-3);
                }

                if (fullName) {
                    let nameParts = fullName.trim().split(/\s+/);
                    let shortName = (nameParts.length >= 2) ? nameParts.slice(-2).join(' ') : fullName;
                    senderName = displayMssv + " - " + shortName;
                } else {
                    senderName = "SV " + displayMssv; 
                }
            }

        if (isMe) senderName = "Bạn";
        // ---------------------------------------------------

        let statusHtml = '';
        if (isMe && index === parts.length - 1) { 
            let isOtherUnread = isSysAdmin ? (msg.status === 'UNREAD_USER') : (msg.status === 'UNREAD_ADMIN');
            if (isOtherUnread) {
                statusHtml = `<small class="text-muted mt-1 px-1 fw-bold" style="font-size: 11px;"><i class="fa-regular fa-circle-check me-1"></i>Đã nhận</small>`;
            } else {
                statusHtml = `<small class="text-primary mt-1 px-1 fw-bold" style="font-size: 11px;"><i class="fa-solid fa-check-double me-1"></i>Đã xem</small>`;
            }
        }
        threadHtml += `
        <div class="d-flex ${alignClass} mb-3 w-100">
            ${!isMe ? `<div class="${avatarBg} text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm me-2 mt-auto" style="width: 35px; height: 35px; font-size: 14px;">${avatarIcon}</div>` : ''}

            <div class="d-flex flex-column ${isMe ? 'align-items-end' : 'align-items-start'}" style="max-width: 80%;">
                <small class="text-muted mb-1 px-1" style="font-size: 12px;">${senderName}</small>
                <!-- Trả lại textRaw, không dùng random icon nữa -->
                <div class="p-3 shadow-sm position-relative" style="background: ${bubbleColor}; color: ${textColor}; border-radius: ${borderRadius}; border: ${borderColor}; font-size: 14.5px; white-space: pre-wrap; word-break: break-word;">${textRaw}</div>
                <div class="d-flex align-items-center mt-1 px-1 gap-2">
                    ${timeStr ? `<small class="text-muted" style="font-size: 11px;"><i class="fa-regular fa-clock me-1"></i>${timeStr}</small>` : ''}
                    ${isSysAdmin && role === "Admin" ? `<button class="btn btn-sm btn-link text-warning p-0 text-decoration-none" onclick="openEditPrivateMsgPart(${rowIndex},${index})" style="font-size: 11px;"><i class="fa-solid fa-pen"></i> Sửa</button>` : ''}
                </div>
                ${statusHtml}
            </div>

            ${isMe ? `<div class="${avatarBg} text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm ms-2 mt-auto" style="width: 35px; height: 35px; font-size: 14px;">${avatarIcon}</div>` : ''}
        </div>`;
    });
    
    if (isSysAdmin) threadHtml += `<div class="text-center mt-4 border-top pt-3"><button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="deleteFullPrivateMsg(${rowIndex}, ${isFromAdminTable})"><i class="fa-solid fa-trash me-1"></i> Xóa toàn bộ hội thoại này</button></div>`;

    $('#privateMsgThreadContent').html(threadHtml);
    $('#txtPrivateMsgReply').val('');
    $('#btnSendPrivateReply').attr('data-from-admin', isFromAdminTable ? '1' : '0');

    if (!isUpdateOnly) $('#privateMsgThreadModal').modal('show');
    setTimeout(() => { let bodyArea = $('#privateMsgThreadModal .modal-body'); bodyArea.scrollTop(bodyArea[0].scrollHeight); }, 300);
}

// 6. GỬI PHẢN HỒI LÊN HỆ THỐNG
// 6. GỬI PHẢN HỒI LÊN HỆ THỐNG
window.sendPrivateMsgReply = function() {
    let rowIndex = $('#privateMsgRowIndex').val();
    let text = $('#txtPrivateMsgReply').val().trim();
    let isFromAdminTable = $('#btnSendPrivateReply').attr('data-from-admin') === '1';

    if(!text) { alert("Vui lòng nhập nội dung!"); return; }
    
    let btn = $('#btnSendPrivateReply'); 
    let originText = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i>').prop('disabled', true);
    
    // --- HIỆU ỨNG ĐANG GỬI / TẢI TIN NHẮN MỚI ---
    let loadingHtml = `
    <div class="d-flex justify-content-end mb-3 w-100" id="tempLoadingMsg">
        <div class="d-flex flex-column align-items-end" style="max-width: 80%;">
            <div class="p-3 shadow-sm position-relative d-flex align-items-center justify-content-center" style="background: #0f4c81; color: #ffffff; border-radius: 18px 18px 4px 18px; height: 42px; opacity: 0.8;">
                <i class="fa-solid fa-ellipsis fa-fade fs-4"></i>
            </div>
            <small class="text-muted mt-1 px-1 fw-bold" style="font-size: 11px;">Đang gửi và đồng bộ...</small>
        </div>
    </div>`;
    
    // Chèn bong bóng loading vào cuối danh sách tin nhắn
    $('#privateMsgThreadContent').append(loadingHtml);
    
    // Tự động cuộn xuống cuối cùng để thấy hiệu ứng
    let bodyArea = $('#privateMsgThreadModal .modal-body');
    bodyArea.scrollTop(bodyArea[0].scrollHeight);
    
    // Xóa trống ô nhập liệu ngay lập tức cho mượt
    $('#txtPrivateMsgReply').val('');
    // ---------------------------------------------

    postToGAS({ action: "replyPrivateMessage", rowIndex: rowIndex, senderMssv: currentUser.mssv, replyText: text }, function(res) {
        btn.html(originText).prop('disabled', false);
        checkPrivateMessages(); 
        
        if (isFromAdminTable && typeof adminFetchUserData === 'function') {
            adminFetchUserData();
            let targetMSSV = window.impersonatedMSSV || $('#adminSearchMSSV').val();
            let adminMSSV = window.realAdminMssv || currentUser.mssv;
            
            $.ajax({
                url: SCRIPT_URL + "?action=adminGetUserData&targetMssv=" + targetMSSV + "&adminMssv=" + adminMSSV,
                method: "GET", dataType: "json",
                success: function(data) {
                    window.adminCurrentTargetPMs = data.privateMessages || [];
                    // Hàm này sẽ tự động ghi đè lại toàn bộ nội dung (bao gồm cả việc xóa cái bong bóng loading)
                    executeOpenThread(parseInt(rowIndex), true, true); 
                }
            });
        } else {
            $.ajax({
                url: SCRIPT_URL + "?action=getPrivateMessages&mssv=" + currentUser.mssv,
                method: "GET", dataType: "json",
                success: function(data) {
                    window.privateMessages = data;
                    executeOpenThread(parseInt(rowIndex), false, true); 
                }
            });
        }
    }, function() { 
        alert("Lỗi máy chủ! Vui lòng thử lại."); 
        btn.html(originText).prop('disabled', false); 
        
        // Nếu lỗi, xóa bong bóng loading và trả lại nội dung text đã gõ
        $('#tempLoadingMsg').remove(); 
        $('#txtPrivateMsgReply').val(text); 
    });
};

// 7. ADMIN CHỈNH SỬA & XÓA TIN NHẮN
let editPmRowIndex = -1; let editPmPartIndex = -1;

window.openEditPrivateMsgPart = function(rowIndex, partIndex) {
    editPmRowIndex = rowIndex; editPmPartIndex = partIndex;
    let fullPart = window.pmThreadParts[rowIndex][partIndex];
    let contentRaw = fullPart.replace(/\[ADMIN\]|\[\/ADMIN\]/g, "").trim();
    let timeMatch = contentRaw.match(/^\((.*?)\)\n/);
    if (timeMatch) contentRaw = contentRaw.replace(timeMatch[0], '').trim();
    $('#editPrivateMsgText').val(contentRaw);
    $('#editPrivateMsgModal').modal('show');
};

window.saveEditPrivateMsg = function() {
    let newText = $('#editPrivateMsgText').val().trim();
    if (!newText) { alert("Nội dung không được rỗng!"); return; }
    let btn = $('#btnSaveEditPrivateMsg'); btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...').prop('disabled', true);
    
    let fullPart = window.pmThreadParts[editPmRowIndex][editPmPartIndex];
    let timeMatch = fullPart.replace(/\[ADMIN\]|\[\/ADMIN\]/g, "").trim().match(/^\((.*?)\)\n/);
    let timeStr = timeMatch ? timeMatch[0] : "";
    let reconstructed = "[ADMIN]\n" + timeStr + newText + "\n[/ADMIN]";
    window.pmThreadParts[editPmRowIndex][editPmPartIndex] = reconstructed;
    let fullThreadToSave = window.pmThreadParts[editPmRowIndex].join("\n\n");
    
    postToGAS({ action: "updatePrivateMsgThread", rowIndex: editPmRowIndex, fullText: fullThreadToSave }, function(res) {
        btn.html('Lưu thay đổi').prop('disabled', false);
        $('#editPrivateMsgModal').modal('hide');
        checkPrivateMessages(); 
        
        let isFromAdminTable = $('#btnSendPrivateReply').attr('data-from-admin') === '1';
        if (isFromAdminTable && typeof adminFetchUserData === 'function') adminFetchUserData();
        
        executeOpenThread(editPmRowIndex, isFromAdminTable, true); 
    }, function() { alert("Lỗi!"); btn.html('Lưu thay đổi').prop('disabled', false); });
};

window.deleteFullPrivateMsg = function(rowIndex, isFromAdminTable) {
    if(!confirm("Bạn có chắc chắn muốn xóa vĩnh viễn TOÀN BỘ hội thoại này?")) return;
    postToGAS({action: "deletePrivateMsg", rowIndex: rowIndex}, function(res) {
        alert(res);
        $('#privateMsgThreadModal').modal('hide');
        checkPrivateMessages();
        if (isFromAdminTable && typeof adminFetchUserData === 'function') {
            adminFetchUserData(); 
        } else {
            setTimeout(openPersonalNotifications, 500); 
        }
    }, function() { alert("Lỗi kết nối!"); });
};

// 8. TÍCH HỢP BẢNG LỊCH SỬ TIN NHẮN VÀO TRANG HỒ SƠ ADMIN
if (typeof window.renderAdminUserDetail !== 'undefined') {
    const originalRenderAdminUserDetail = window.renderAdminUserDetail;
    window.renderAdminUserDetail = function(mssv, data) {
        originalRenderAdminUserDetail(mssv, data);
        window.adminCurrentTargetPMs = data.privateMessages || [];
        
        let pmHtml = `
        <!-- BẢNG 3: LỊCH SỬ TIN NHẮN CÁ NHÂN -->
        <div class="d-flex justify-content-between align-items-center mb-2 mt-4">
            <h6 class="fw-bold text-danger m-0"><i class="fa-solid fa-envelope-open-text me-2"></i>Lịch sử Giao tiếp (Private Messages)</h6>
            <button class="btn btn-sm btn-outline-danger fw-bold" onclick="$('#spmTargetMssv').val('${mssv}'); $('#spmTitle, #spmContent, #spmAssignedSearch').val(''); $('#spmAssignedTags').html('<span class=\\'badge bg-danger shadow-sm\\'>${mssv}</span>'); $('#sendPrivateMsgModal').modal('show');"><i class="fa-solid fa-plus"></i> Gửi tin mới</button>
        </div>
        <div class="table-responsive bg-white rounded border shadow-sm mb-4">
            <table class="table table-bordered table-hover m-0 align-middle text-center">
                <thead class="bg-danger text-white">
                    <tr><th>Thời gian</th><th>Tiêu đề</th><th>Trạng thái</th><th>Thao tác</th></tr>
                </thead>
                <tbody>`;

        if (data.privateMessages && data.privateMessages.length > 0) {
            data.privateMessages.forEach(function(msg) {
                let isUnread = (msg.status === 'UNREAD_ADMIN');
                let statusBadge = isUnread 
                    ? '<span class="badge bg-warning text-dark"><i class="fa-solid fa-bell fa-shake"></i> Có phản hồi mới</span>' 
                    : '<span class="badge bg-light text-secondary border">Đã xem</span>';

                pmHtml += `
                <tr style="${isUnread ? 'background-color: #fffbeb;' : ''}">
                    <td class="text-muted small">${msg.time}</td>
                    <td class="text-start fw-bold text-danger">${msg.title}</td>
                    <td>${statusBadge}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-danger fw-bold py-1 px-3" onclick="openPrivateMsgThread(${msg.rowIndex}, true)">
                            <i class="fa-solid fa-eye me-1"></i> Xem hội thoại
                        </button>
                    </td>
                </tr>`;
            });
        } else {
            pmHtml += '<tr><td colspan="4" class="text-muted py-4"><i class="fa-regular fa-comments fs-3 mb-2"></i><br>Chưa có lịch sử giao tiếp với sinh viên này.</td></tr>';
        }
        pmHtml += '</tbody></table></div>';
        $('#adminUserDetailArea').append(pmHtml);
    };
}

window.handleNotificationClick = function(type, rowIndex, catName) {
    $('#personalNotificationModal').modal('hide');

    window.localReadQA = window.localReadQA || new Set();
    window.localReadSC = window.localReadSC || new Set();

    // 1. GHI NHẬN VÀO BỘ NHỚ TẠM MÁY TÍNH ĐỂ NGĂN SERVER ĐÈ NGƯỢC LẠI
    if (type === 'Q&A') {
        window.localReadQA.add(rowIndex);
        let item = window.personalUnreadQA.find(r => r[6] === rowIndex);
        if (item) item[7] = 'READ';
    } else {
        window.localReadSC.add(rowIndex);
        let item = window.personalUnreadShareCode.find(r => r[6] === rowIndex);
        if (item) item[7] = 'READ';
    }

    // Tắt chấm đỏ trên chuông ngay lập tức
    updatePersonalNotificationBell();

    // 2. BÁO LÊN SERVER NGẦM (Không truyền hàm success để tránh xung đột)
    postToGAS({
        action: "markAsRead",
        sheetName: type,
        rowIndex: rowIndex,
        mssv: currentUser.mssv
    }, function() {}, function() {});

    // 3. DI CHUYỂN MÀN HÌNH TỚI VỊ TRÍ TIN NHẮN
    if (type === 'Q&A') {
        openQASection();
        let retryCount = 0;
        let checkQaInterval = setInterval(() => {
            let targetBlock = $('#replyBox-' + rowIndex).closest('.qa-item');
            if (targetBlock.length > 0) {
                clearInterval(checkQaInterval);
                $('html, body').animate({ scrollTop: targetBlock.offset().top - 100 }, 600);
                // Tạo viền flash màu xanh nhạt
                targetBlock.css({'border-color': '#0f4c81', 'box-shadow': '0 0 20px rgba(15, 76, 129, 0.4)', 'transition': 'all 0.5s ease'});
                setTimeout(() => { targetBlock.css({'border-color': '', 'box-shadow': ''}); }, 4000);
            }
            retryCount++;
            if (retryCount > 30) clearInterval(checkQaInterval); 
        }, 200);
    }
    else if (type === 'ShareCode') {
        // Đảm bảo mở đúng mục ShareCode tổng trước
        openShareCodeSection();
        
        if (catName) {
            let lang = catName.toLowerCase().includes('python') ? 'python' : 'cpp';
            
            // Ép xóa danh sách ShareCode cũ trước khi kích hoạt chọn môn
            window.shareCodeList = []; 
            
            // Kích hoạt ngay lập tức hàm vào môn học, hàm này đã tích hợp sẵn lệnh gọi AJAX loadShareCodeData
            openShareCategory(catName, lang);
            
            // Tạo vòng lặp chờ dữ liệu từ AJAX loadShareCodeData trả về
            let retryCount = 0;
            let checkDataInterval = setInterval(() => {
                if (window.shareCodeList && window.shareCodeList.length > 0) {
                    clearInterval(checkDataInterval); // Hủy vòng lặp ngay khi có data
                    
                    // Quét tìm xem bài code chứa bình luận đó nằm ở index số mấy
                    let itemIndex = window.shareCodeList.findIndex(i => i.rowIndex === rowIndex);
                    if (itemIndex !== -1) {
                        // Kích hoạt mở hộp thoại chứa đoạn Code và Bình luận
                        openShareCodeDetail(itemIndex);
                        
                        // Cuộn mượt màn hình tới chỗ nhập bình luận
                        setTimeout(() => {
                            let targetReplyBox = $('#shareReplyBox-' + rowIndex);
                            if (targetReplyBox.length > 0) {
                                $('html, body').animate({ scrollTop: targetReplyBox.offset().top - 200 }, 600);
                                targetReplyBox.removeClass('d-none'); // Mở sẵn khung bình luận cho tiện
                                $('#txtShareReply-' + rowIndex).focus();
                            }
                        }, 400);
                    }
                }
                retryCount++;
                if (retryCount > 40) clearInterval(checkDataInterval); // Tối đa chờ 8 giây rồi từ bỏ
            }, 200);
        }
    }
};

// Hàm gắn Emoji vào ô Chat PM
window.insertEmojiPM = function(emoji) {
    let txtArea = $('#txtPrivateMsgReply');
    let currentVal = txtArea.val();
    txtArea.val(currentVal + emoji);
    txtArea.focus();
};

// Hàm chèn Icon / Emoji vào ô Nội dung thông báo riêng của Admin
window.insertEmojiToSpm = function(emoji) {
    let txtArea = document.getElementById('spmContent');
    if (!txtArea) return;

    let startPos = txtArea.selectionStart;
    let endPos = txtArea.selectionEnd;
    let textBefore = txtArea.value.substring(0, startPos);
    let textAfter = txtArea.value.substring(endPos, txtArea.value.length);

    // Chèn emoji vào đúng vị trí con trỏ chuột
    txtArea.value = textBefore + emoji + textAfter;
    txtArea.selectionStart = txtArea.selectionEnd = startPos + emoji.length;
    txtArea.focus();
};

window.nearestUpcomingExamStartMs = null;

window.updatePersonalNotificationBell = function() {
    let unreadQACount = 0;
    if (window.personalUnreadQA && window.personalUnreadQA.length > 0) {
        unreadQACount = window.personalUnreadQA.filter(row => row[7] === 'UNREAD').length;
    }

    let unreadSCCount = 0;
    if (window.personalUnreadShareCode && window.personalUnreadShareCode.length > 0) {
        unreadSCCount = window.personalUnreadShareCode.filter(row => row[7] === 'UNREAD').length;
    }

    let unreadPMCount = (window.unreadPrivateMessages && window.unreadPrivateMessages.length > 0) ? window.unreadPrivateMessages.length : 0;
    let upcomingDlCount = (typeof getUpcomingDeadlineNotifs === 'function') ? getUpcomingDeadlineNotifs().length : 0;

    let totalUnread = unreadQACount + unreadSCCount + unreadPMCount + upcomingDlCount;

    let badge = $('#personalNotificationBadge');
    let bellIcon = $('#bellIconUI');
    let notifBtn = $('#btnOpenPersonalNotif');
    let notifSub = $('#personalNotifSubStatus');

    badge.attr('data-count', totalUnread);

    if (totalUnread > 0) {
        badge.text(totalUnread > 99 ? '99+' : totalUnread).removeClass('d-none');
        bellIcon.removeClass('text-secondary').addClass('fa-shake');
        notifBtn.addClass('has-alert');

        if (notifSub.length) {
            let parts = [];
            if (upcomingDlCount > 0) parts.push(`${upcomingDlCount} deadline`);
            let msgCount = unreadQACount + unreadSCCount + unreadPMCount;
            if (msgCount > 0) parts.push(`${msgCount} tin mới`);
            notifSub.text(parts.length ? `Có ${parts.join(' • ')}` : `Có ${totalUnread} thông báo mới`);
        }
    } else {
        badge.text(0).addClass('d-none');
        bellIcon.removeClass('text-danger fa-shake');
        notifBtn.removeClass('has-alert');
        if (notifSub.length) notifSub.text('Không có thông báo mới');
    }

    // Tự đồng bộ luôn nút & khung đếm ngược Lịch thi khi TKB vừa tải xong hoặc chỉnh sửa
    if (typeof window.refreshExamCountdownUI === 'function') {
        window.refreshExamCountdownUI();
    } else if (typeof window.updateNavThongBaoBadge === 'function') {
        window.updateNavThongBaoBadge();
    }
};
window.updateNavThongBaoBadge = function() {
    let personalCount = parseInt($('#personalNotificationBadge').attr('data-count') || '0', 10) || 0;
    let urgentExamCount = window.urgentExam4dCount || 0;
    let qaAlertCount = window.noticeQAAlertCount || 0;
    let total = personalCount + urgentExamCount + qaAlertCount;
    let navBadge = $('#navThongBaoAlertBadge');
    if (!navBadge.length) return;

    if (total > 0) {
        navBadge.text(total > 99 ? '99+' : total).removeClass('d-none');
    } else {
        navBadge.text('0').addClass('d-none');
    }
};
// =======================================================
// THÔNG BÁO DEADLINE TRƯỚC 1 NGÀY & LỊCH SỬ HOÀN THÀNH
// =======================================================
function getDeadlineCompletedNotifKey() {
    let mssv = (typeof currentUser !== 'undefined' && currentUser && currentUser.mssv) ? currentUser.mssv : 'guest';
    return 'dl_completed_notifs_' + mssv;
}

window.getCompletedDeadlineNotifs = function() {
    try {
        let data = JSON.parse(localStorage.getItem(getDeadlineCompletedNotifKey()) || '[]');
        return Array.isArray(data) ? data : [];
    } catch (e) {
        return [];
    }
};

// Ghi nhận / gỡ bỏ thông báo khi nhấn Hoàn thành Deadline
window.recordDeadlineCompletedNotif = function(dlKey, isCompleted, titleOverride = '') {
    if (!currentUser || currentUser.isGuest) return;
    let list = getCompletedDeadlineNotifs();
    let strKey = String(dlKey);

    if (!isCompleted) {
        // Nếu bỏ tích hoàn thành -> xóa khỏi danh sách thông báo đã hoàn thành
        list = list.filter(item => item.dlKey !== strKey);
    } else {
        // Tìm tên công việc từ globalDeadlineData hoặc globalTkbData
        let title = titleOverride;
        if (!title && typeof globalDeadlineData !== 'undefined') {
            let found = globalDeadlineData.find(d => typeof getDlKey === 'function' && getDlKey(d) === strKey);
            if (found) title = found.title;
        }
        if (!title && typeof globalTkbData !== 'undefined') {
            let foundVle = globalTkbData.find(c => typeof getDlKey === 'function' && getDlKey(c) === strKey);
            if (foundVle) title = foundVle.mon;
        }
        title = (title || 'Nhiệm vụ Deadline')
            .replace(/(https?:\/\/[^\s]+)/g, '')
            .replace(/^([a-zA-Z0-9_\.]+)\s*-\s*/, '')
            .trim();

        let now = new Date();
        let pad = n => String(n).padStart(2, '0');
        let timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;

        // Đưa lên đầu danh sách, tránh trùng lặp, giữ tối đa 20 mục gần nhất
        list = list.filter(item => item.dlKey !== strKey);
        list.unshift({ dlKey: strKey, title: title, time: timeStr });
        if (list.length > 20) list = list.slice(0, 20);
    }

    localStorage.setItem(getDeadlineCompletedNotifKey(), JSON.stringify(list));
    if (typeof updatePersonalNotificationBell === 'function') updatePersonalNotificationBell();
};

window.removeCompletedDeadlineNotif = function(dlKey, event) {
    if (event) event.stopPropagation();
    let list = getCompletedDeadlineNotifs().filter(item => item.dlKey !== String(dlKey));
    localStorage.setItem(getDeadlineCompletedNotifKey(), JSON.stringify(list));
    openPersonalNotifications();
    updatePersonalNotificationBell();
};

// Quét các Deadline chưa xong và sắp đến hạn (trước 1 ngày hoặc trong hôm nay)
window.getUpcomingDeadlineNotifs = function() {
    if (!currentUser || currentUser.isGuest) return [];
    let completedList = (typeof getCompletedDeadlines === 'function') ? getCompletedDeadlines() : [];
    let todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    let nowTime = todayStart.getTime();

    const parseVNDate = (str) => {
        if (!str || !String(str).trim()) return null;
        let parts = String(str).trim().split('/');
        if (parts.length === 3) return new Date(parts[2], parts[1] - 1, parts[0]).getTime();
        return null;
    };

    let allItems = [];
    if (typeof globalDeadlineData !== 'undefined' && Array.isArray(globalDeadlineData)) {
        allItems = allItems.concat(globalDeadlineData);
    }
    if (typeof globalTkbData !== 'undefined' && Array.isArray(globalTkbData)) {
        globalTkbData.forEach(c => {
            if ((c.hinhThuc || '').toUpperCase().includes('VLE')) {
                allItems.push({
                    title: c.mon,
                    duration: c.ngayKetThuc || c.ngayBatDau || '',
                    dateStart: c.ngayBatDau || '',
                    dateEnd: c.ngayKetThuc || '',
                    sheetRowIndex: c.sheetRowIndex,
                    isSystem: c.isSystem,
                    emoji: '🌐'
                });
            }
        });
    }

    let upcoming = [];
    let seenKeys = new Set();

    allItems.forEach(d => {
        let dlKey = (typeof getDlKey === 'function') ? getDlKey(d) : String(d.sheetRowIndex);
        if (seenKeys.has(dlKey) || completedList.includes(dlKey)) return;

        let targetDateStr = d.dateEnd || d.dateStart;
        let endT = parseVNDate(targetDateStr);
        if (!endT) return;

        let diffDays = Math.round((endT - nowTime) / (1000 * 60 * 60 * 24));
        // Thông báo trước 1 ngày (diffDays === 1) và trong ngày hết hạn (diffDays === 0)
        if (diffDays === 0 || diffDays === 1) {
            seenKeys.add(dlKey);
            let cleanTitle = (d.title || 'Deadline')
                .replace(/(https?:\/\/[^\s]+)/g, '')
                .replace(/^([a-zA-Z0-9_\.]+)\s*-\s*/, '')
                .trim();
            upcoming.push({
                dlKey: dlKey,
                title: cleanTitle,
                dateStr: targetDateStr,
                dateStart: d.dateStart || targetDateStr,
                diffDays: diffDays,
                emoji: d.emoji || '⏰'
            });
        }
    });

    upcoming.sort((a, b) => a.diffDays - b.diffDays);
    return upcoming;
};

// Nhấn hoàn thành trực tiếp từ chuông thông báo
window.completeDeadlineFromBell = function(dlKey, event) {
    if (event) event.stopPropagation();
    if (typeof toggleDeadlineComplete === 'function') {
        toggleDeadlineComplete(dlKey, event);
    }
    openPersonalNotifications();
};
// =========================================================================
// MỤC RIÊNG: ĐẾM NGƯỢC LỊCH THI / KIỂM TRA TRONG HỌC KỲ HIỆN TẠI
// - Đếm ngược tất cả lịch thi/kiểm tra sắp tới trong học kỳ
// - Chỉ tô đỏ khi còn <= 4 ngày và tự tắt tô đỏ + ẩn đi đúng giờ bắt đầu thi
// =========================================================================
window.isExamCountdownPanelOpen = false;
window.urgentExam4dCount = 0;
window.nearestSemesterExamStartMs = null;

const EXAM_PERIOD_START_MAP = {
    1:  { h: 6,  m: 30 }, 2:  { h: 7,  m: 20 }, 3:  { h: 8,  m: 10 }, 4:  { h: 9,  m: 10 },
    5:  { h: 10, m: 0  }, 6:  { h: 10, m: 50 }, 7:  { h: 12, m: 30 }, 8:  { h: 13, m: 20 },
    9:  { h: 14, m: 10 }, 10: { h: 15, m: 10 }, 11: { h: 16, m: 0  }, 12: { h: 16, m: 50 },
    13: { h: 17, m: 40 }, 14: { h: 18, m: 30 }, 15: { h: 19, m: 20 }, 16: { h: 20, m: 20 }
};

function getMondayOfDateSafe(dateObj) {
    let d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    let day = d.getDay();
    let diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    d.setHours(0, 0, 0, 0);
    return d;
}

function escapeExamHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function parseExamStartHourMinute(thoiGian, tietBd) {
    let raw = String(thoiGian || '').trim();
    let mFull = raw.match(/(\d{1,2})\s*[:hg]\s*(\d{2})/i);
    if (mFull) {
        let h = parseInt(mFull[1], 10), m = parseInt(mFull[2], 10);
        if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return { h, m };
    }
    let mHourOnly = raw.match(/(\d{1,2})\s*[hg]\b/i);
    if (mHourOnly) {
        let h = parseInt(mHourOnly[1], 10);
        if (h >= 0 && h <= 23) return { h, m: 0 };
    }
    let p = parseInt(tietBd, 10);
    if (EXAM_PERIOD_START_MAP[p]) return EXAM_PERIOD_START_MAP[p];
    return { h: 7, m: 0 };
}

// Xác định khung thời gian của học kỳ hiện tại từ globalConfigHK
function getCurrentSemesterExamWindow(nowMs) {
    let fallbackEnd = nowMs + 150 * 24 * 60 * 60 * 1000;
    if (typeof globalConfigHK === 'undefined' || !Array.isArray(globalConfigHK) || globalConfigHK.length === 0) {
        return { label: 'Học kỳ hiện tại', startMs: nowMs, endMs: fallbackEnd };
    }

    let semesters = [];
    globalConfigHK.forEach(conf => {
        let sDate = (typeof parseDateString === 'function') ? parseDateString(conf[2]) : null;
        let numWeeks = parseInt(conf[3], 10);
        if (!sDate || !numWeeks) return;

        let breakWeeks = String(conf[4] || '').split(',').map(w => parseInt(w.trim(), 10)).filter(w => !isNaN(w));
        let startMon = getMondayOfDateSafe(sDate);
        let acadWk = 1, calWk = 1;
        while (acadWk <= numWeeks && calWk <= 52) {
            if (!breakWeeks.includes(calWk)) acadWk++;
            calWk++;
        }
        let endSun = new Date(startMon);
        endSun.setDate(endSun.getDate() + ((calWk - 1) * 7) - 1);
        endSun.setHours(23, 59, 59, 999);

        semesters.push({
            label: `${conf[1]} • ${conf[0]}`,
            startMs: startMon.getTime(),
            endMs: endSun.getTime()
        });
    });

    if (semesters.length === 0) {
        return { label: 'Học kỳ hiện tại', startMs: nowMs, endMs: fallbackEnd };
    }

    // 1. Học kỳ đang diễn ra tại thời điểm hiện tại
    let active = semesters.find(s => nowMs >= s.startMs && nowMs <= s.endMs);
    if (active) return active;

    // 2. Nếu đang ở kỳ nghỉ giữa 2 học kỳ -> lấy học kỳ kế tiếp gần nhất
    let upcoming = semesters.filter(s => s.startMs > nowMs).sort((a, b) => a.startMs - b.startMs);
    if (upcoming.length > 0) return upcoming[0];

    return semesters.sort((a, b) => b.endMs - a.endMs)[0];
}

function buildExamCountdownHtml(msLeft, isUrgent4d) {
    if (msLeft <= 0) return '';
    let totalSec = Math.floor(msLeft / 1000);
    let days = Math.floor(totalSec / 86400);
    let hours = Math.floor((totalSec % 86400) / 3600);
    let mins = Math.floor((totalSec % 3600) / 60);
    let secs = totalSec % 60;
    let pad = n => String(n).padStart(2, '0');

    let iconCls = isUrgent4d ? 'fa-solid fa-stopwatch fa-shake' : 'fa-regular fa-clock';

    return `
        <span class="exam-cd-label"><i class="${iconCls}"></i>Bắt đầu sau:</span>
        <span class="exam-cd-units">
            ${days > 0 ? `<span class="exam-cd-box">${days}<small>ngày</small></span>` : ''}
            <span class="exam-cd-box">${pad(hours)}<small>giờ</small></span>
            <span class="exam-cd-sep">:</span>
            <span class="exam-cd-box">${pad(mins)}<small>phút</small></span>
            <span class="exam-cd-sep">:</span>
            <span class="exam-cd-box">${pad(secs)}<small>giây</small></span>
        </span>`;
}

// Quét toàn bộ lịch kiểm tra / thi sắp tới trong HỌC KỲ HIỆN TẠI (chưa đến giờ bắt đầu)
window.getSemesterUpcomingExams = function() {
    let now = new Date();
    let nowMs = now.getTime();
    let semWin = getCurrentSemesterExamWindow(nowMs);

    if (!currentUser || currentUser.isGuest) return { semLabel: semWin.label, exams: [] };
    if (typeof globalTkbData === 'undefined' || !Array.isArray(globalTkbData) || globalTkbData.length === 0) {
        return { semLabel: semWin.label, exams: [] };
    }

    let todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    let todayStartMs = todayStart.getTime();

    const parseVNDate = (str) => {
        if (!str || !String(str).trim()) return null;
        let parts = String(str).trim().split('/');
        if (parts.length === 3) return new Date(parts[2], parts[1] - 1, parts[0]).getTime();
        return null;
    };

    let pad = (n) => String(n).padStart(2, '0');
    let exams = [];
    let seenKeys = new Set();

    globalTkbData.forEach(c => {
        let monName = String(c.mon || '').trim();
        let isExam = /(kiểm tra giữa học phần|kiểm tra quá trình|kiểm tra kết thúc học phần|kiểm tra|thi cuối kỳ|thi giữa kỳ|thi kết thúc|lịch thi)/i.test(monName);
        if (!isExam || !c.ngayBatDau) return;

        let startRange = parseVNDate(c.ngayBatDau);
        if (!startRange) return;
        let endRange = parseVNDate(c.ngayKetThuc) || startRange;
        if (endRange < todayStartMs || startRange > semWin.endMs) return;

        let skipDates = String(c.ngayNgoaiLe || '').split(',').map(x => x.trim()).filter(Boolean);
        let thuNum = parseInt(c.thu, 10);
        if (isNaN(thuNum) || thuNum < 2 || thuNum > 8) return;
        let targetDayOfWeek = thuNum === 8 ? 0 : thuNum - 1;

        let hm = parseExamStartHourMinute(c.thoiGian, c.tietBd);
        let curDate = new Date(Math.max(todayStartMs, startRange));
        let lastDate = new Date(Math.min(semWin.endMs, endRange));

        while (curDate <= lastDate) {
            if (curDate.getDay() === targetDayOfWeek) {
                let dateStr = `${pad(curDate.getDate())}/${pad(curDate.getMonth() + 1)}/${curDate.getFullYear()}`;
                let examDayStartMs = new Date(curDate.getFullYear(), curDate.getMonth(), curDate.getDate(), 0, 0, 0, 0).getTime();
                let examStartMs = new Date(curDate.getFullYear(), curDate.getMonth(), curDate.getDate(), hm.h, hm.m, 0, 0).getTime();
                let uniqueKey = `${c.sheetRowIndex}_${dateStr}_${examStartMs}`;

                // Chỉ lấy sự kiện CHƯA bắt đầu giờ thi (examStartMs > nowMs)
                if (examStartMs > nowMs && !skipDates.includes(dateStr) && !seenKeys.has(uniqueKey)) {
                    seenKeys.add(uniqueKey);
                    let diffDays = Math.round((examDayStartMs - todayStartMs) / (1000 * 60 * 60 * 24));
                    let isUrgent4d = (diffDays >= 0 && diffDays <= 4);
                    let timeInfo = c.thoiGian
                        ? c.thoiGian
                        : (c.tietBd ? `${pad(hm.h)}:${pad(hm.m)} (Tiết ${c.tietBd}-${parseInt(c.tietBd, 10) + parseInt(c.soTiet || 1, 10) - 1})` : `${pad(hm.h)}:${pad(hm.m)}`);
                    let roomInfo = c.phong ? `Phòng ${c.phong}` : '';

                    exams.push({
                        sheetRowIndex: c.sheetRowIndex,
                        mon: monName,
                        dateStr: dateStr,
                        examDayStartMs: examDayStartMs,
                        examStartMs: examStartMs,
                        diffDays: diffDays,
                        isUrgent4d: isUrgent4d,
                        timeInfo: timeInfo,
                        roomInfo: roomInfo
                    });
                }
            }
            curDate.setDate(curDate.getDate() + 1);
        }
    });

    exams.sort((a, b) => a.examStartMs - b.examStartMs);
    return { semLabel: semWin.label, exams: exams };
};

// Giữ alias tương thích nếu chỗ khác có gọi
window.getUpcomingExamNotifs = function() {
    return getSemesterUpcomingExams().exams.filter(ex => ex.isUrgent4d);
};

// Bật / Tắt khung Lịch thi / Kiểm tra
window.toggleExamCountdownPanel = function(forceState) {
    let panel = $('#examCountdownPanel');
    let btn = $('#btnToggleExamCountdown');
    if (!panel.length) return;

    let shouldOpen = (typeof forceState === 'boolean') ? forceState : !window.isExamCountdownPanelOpen;
    window.isExamCountdownPanelOpen = shouldOpen;

    if (shouldOpen) {
        btn.addClass('is-open');
        refreshExamCountdownUI(true);
        panel.stop(true, true).slideDown(220);
    } else {
        btn.removeClass('is-open');
        panel.stop(true, true).slideUp(180);
    }
};

// Cập nhật nút ngoài + danh sách thẻ đếm ngược Lịch thi trong học kỳ
window.refreshExamCountdownUI = function(forceRenderPanel) {
    let result = getSemesterUpcomingExams();
    let exams = result.exams || [];
    let urgentExams = exams.filter(ex => ex.isUrgent4d);

    window.urgentExam4dCount = urgentExams.length;
    window.nearestSemesterExamStartMs = exams.length > 0 ? exams[0].examStartMs : null;

    let btn = $('#btnToggleExamCountdown');
    let icon = $('#examCountdownBtnIcon');
    let badge = $('#examCountdownUrgentBadge');
    let sub = $('#examCountdownSubStatus');

    if (urgentExams.length > 0) {
        // Chỉ tô đỏ khi có sự kiện sắp diễn ra trong vòng 4 ngày (và chưa tới giờ thi)
        btn.addClass('has-alert');
        icon.addClass('fa-shake');
        badge.text(urgentExams.length > 99 ? '99+' : urgentExams.length).removeClass('d-none');
        if (sub.length) {
            let extra = exams.length > urgentExams.length ? ` • Tổng ${exams.length} trong kỳ` : '';
            sub.text(`Có ${urgentExams.length} lịch thi trong 4 ngày tới${extra}`);
        }
    } else {
        // Không có sự kiện trong 4 ngày -> dừng tô đỏ hoàn toàn
        btn.removeClass('has-alert');
        icon.removeClass('fa-shake');
        badge.text('0').addClass('d-none');
        if (sub.length) {
            sub.text(exams.length > 0
                ? `Còn ${exams.length} lịch thi trong học kỳ`
                : 'Không có lịch thi sắp tới');
        }
    }

    if (typeof window.updateNavThongBaoBadge === 'function') {
        window.updateNavThongBaoBadge();
    }

    // Vẽ danh sách thẻ nếu khung đang tồn tại và đang mở (hoặc được yêu cầu ép vẽ)
    let grid = $('#examCountdownCardsGrid');
    if (!grid.length) return;
    if (!forceRenderPanel && !window.isExamCountdownPanelOpen && !$('#examCountdownPanel').is(':visible')) return;

    $('#examCountdownSemLabel').text(result.semLabel);

    if (exams.length === 0) {
        grid.html(`
            <div class="text-center text-muted py-4" style="grid-column: 1 / -1;">
                <i class="fa-regular fa-calendar-check fs-3 d-block mb-2 opacity-50"></i>
                Hiện không còn lịch kiểm tra / thi nào sắp tới trong <b>${escapeExamHtml(result.semLabel)}</b>.
            </div>`);
        return;
    }

    let nowMs = Date.now();
    let html = '';
    exams.forEach(ex => {
        let msLeft = ex.examStartMs - nowMs;
        if (msLeft <= 0) return;

        let tagText = ex.diffDays === 0
            ? 'Thi hôm nay'
            : (ex.diffDays === 1 ? 'Ngày mai' : `Còn ${ex.diffDays} ngày`);

        let safeRowId = String(ex.sheetRowIndex || '').replace(/'/g, "\\'");

        html += `
        <div class="exam-cd-card ${ex.isUrgent4d ? 'is-urgent-4d' : ''}"
             data-exam-start="${ex.examStartMs}"
             data-exam-day-start="${ex.examDayStartMs}"
             onclick="if(typeof jumpToTKBFromNotice === 'function') jumpToTKBFromNotice('${ex.dateStr}', 'tkb-card-${safeRowId}');">
            <div class="exam-cd-card-top">
                <span class="exam-cd-tag">
                    ${ex.isUrgent4d ? '<i class="fa-solid fa-fire me-1"></i>' : '<i class="fa-regular fa-calendar me-1"></i>'}${tagText}
                </span>
                <span class="text-muted small fw-semibold"><i class="fa-regular fa-calendar-check me-1"></i>${ex.dateStr}</span>
            </div>
            <div class="exam-cd-title">${escapeExamHtml(ex.mon)}</div>
            <div class="exam-cd-meta">
                <span><i class="fa-regular fa-clock me-1 text-primary"></i><b>${escapeExamHtml(ex.timeInfo)}</b></span>
                ${ex.roomInfo ? `<span><i class="fa-solid fa-location-dot me-1 text-danger"></i>${escapeExamHtml(ex.roomInfo)}</span>` : ''}
            </div>
            <div class="exam-bell-countdown" data-exam-start="${ex.examStartMs}">
                ${buildExamCountdownHtml(msLeft, ex.isUrgent4d)}
            </div>
        </div>`;
    });

    grid.html(html);
};

// Vòng lặp đếm ngược 1 giây/lần: cập nhật đồng hồ & tự tắt tô đỏ + ẩn đúng giờ bắt đầu thi
if (window.examBellCountdownTicker) clearInterval(window.examBellCountdownTicker);
window.examBellCountdownTicker = setInterval(function() {
    let now = new Date();
    let nowMs = now.getTime();
    let todayStartMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0).getTime();
    let needFullRefresh = false;

    // 1. Khi khung Lịch thi đang mở: cập nhật từng giây cho từng thẻ
    if ($('#examCountdownPanel').is(':visible')) {
        $('#examCountdownCardsGrid .exam-cd-card').each(function() {
            let card = $(this);
            let startMs = parseInt(card.attr('data-exam-start'), 10);
            let dayStartMs = parseInt(card.attr('data-exam-day-start'), 10);
            if (!startMs) return;

            let msLeft = startMs - nowMs;
            if (msLeft <= 0) {
                // Đã đến đúng giờ bắt đầu thi -> tắt tô đỏ và ẩn khỏi danh sách ngay
                needFullRefresh = true;
                card.removeClass('is-urgent-4d').fadeOut(200, function() {
                    $(this).remove();
                });
            } else {
                let diffDays = Math.round((dayStartMs - todayStartMs) / (1000 * 60 * 60 * 24));
                let isUrgent4d = (diffDays >= 0 && diffDays <= 4);
                let wasUrgent = card.hasClass('is-urgent-4d');

                if (isUrgent4d !== wasUrgent) {
                    needFullRefresh = true;
                }

                card.toggleClass('is-urgent-4d', isUrgent4d);
                card.find('.exam-bell-countdown').html(buildExamCountdownHtml(msLeft, isUrgent4d));
            }
        });
    }

    // 2. Ngay cả khi khung đang đóng: đúng giây bắt đầu buổi thi gần nhất -> tự tắt tô đỏ nút ngoài
    if (window.nearestSemesterExamStartMs && nowMs >= window.nearestSemesterExamStartMs) {
        window.nearestSemesterExamStartMs = null;
        needFullRefresh = true;
    }

    if (needFullRefresh && typeof window.refreshExamCountdownUI === 'function') {
        window.refreshExamCountdownUI(window.isExamCountdownPanelOpen);
    }
}, 1000);