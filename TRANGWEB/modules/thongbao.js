// =========================================================================
// TRANGWEB/modules/thongbao.js — TIN TỨC - THÔNG BÁO, PHÂN TRANG, BÌNH LUẬN & DEADLINE MINI
// =========================================================================

// PROMISE: Giám sát siêu tốc dữ liệu Thông báo (Đã fix lỗi CPU)
function waitForThongBaoData() {
    return new Promise((resolve) => {
        const checkInterval = setInterval(() => {
            if (window.thongBaoData && Object.keys(window.thongBaoData).length > 0) {
                clearInterval(checkInterval);
                resolve(window.thongBaoData);
            }
        }, 200); // 200ms kiểm tra 1 lần là đủ mượt và không hại CPU
    });
}

// Hàm gửi phản hồi tiếp (Dành cho Sinh viên trong phần Thông báo)
window.sendThongBaoReplyChain = function(rowIndex) {
    let replyText = $(`#tb-txtReply-${rowIndex}`).val().trim(); 
    if (!replyText) { alert("Vui lòng nhập nội dung phản hồi!"); return; } 
    
    let studentMssv = currentUser ? currentUser.mssv : "Ẩn danh";
    let now = new Date();
    let pad = (n) => String(n).padStart(2, '0');
    let timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())} ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    
    let formattedReply = studentMssv + ":::" + timeStr + ":::" + replyText;
    
    let btn = $(`#tb-btnSendReply-${rowIndex}`); 
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i>').prop('disabled', true); 
    
    postToGAS({ action: "replyToAdmin", rowIndex: rowIndex, replyText: formattedReply }, function(response) { 
        alert(response); 
        
        // Tải lại khung bình luận thông báo để thấy ngay lập tức
        let tbCode = new URLSearchParams(window.location.search).get('tb');
        if (tbCode) loadThongBaoComments(tbCode);
        
        // Tải ngầm danh sách Q&A gốc để đồng bộ số lượng badge (nếu cần)
        if (typeof loadQAData === 'function') loadQAData(); 
        if (typeof checkNewQA === 'function') checkNewQA(); 
    }, function() { 
        alert("Lỗi khi gửi phản hồi."); btn.html('<i class="fa-solid fa-paper-plane me-1"></i> Gửi phản hồi').prop('disabled', false); 
    }); 
};

// Hàm gửi phản hồi tiếp (Dành cho Admin trong phần Thông báo)
window.sendThongBaoAdminReply = function(rowIndex) {
    let replyText = $(`#tb-txtAdminReply-${rowIndex}`).val().trim(); 
    if (!replyText) { alert("Vui lòng nhập nội dung trả lời!"); return; } 
    
    let btn = $(`#tb-btnAdminSubmit-${rowIndex}`); 
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý...').prop('disabled', true); 
    
    postToGAS({ action: "adminReplyQuestion", rowIndex: rowIndex, replyText: replyText }, function(response) { 
        alert(response); 
        
        // Tải lại khung bình luận
        let tbCode = new URLSearchParams(window.location.search).get('tb');
        if (tbCode) loadThongBaoComments(tbCode);
        
        // Tải ngầm đồng bộ
        if (typeof loadQAData === 'function') loadQAData(); 
        if (typeof checkNewQA === 'function') checkNewQA();  
    }, function() { 
        alert("Lỗi khi gửi trả lời."); btn.html('<i class="fa-solid fa-reply me-1"></i> Đăng câu trả lời').prop('disabled', false); 
    }); 
};

// =========================================================================
// RENDER BẢNG THÔNG BÁO (TÁCH TỪ loadDataByHocPhan)
// =========================================================================
window.renderThongBaoSheet = function(data) {
			   
 let mainHtml = `
<!-- KHUNG CHAT CHUNG ĐẶT TRÊN CÙNG -->
<div id="publicNoticeChatBox" class="notice-shoutbox-card mb-4">
    <div class="notice-shoutbox-marquee">
        <span class="badge bg-danger flex-shrink-0"><i class="fa-solid fa-comments me-1"></i>CHAT CHUNG</span>
        <div class="overflow-hidden flex-grow-1">
            <div class="notice-shoutbox-marquee-track">
                Chào mừng các bạn đến với Phòng Chat chung APMA Khoa Toán - Tin học • Trao đổi lịch sự, hỗ trợ nhau học tập nhé!
            </div>
        </div>
        <button type="button" class="btn btn-sm btn-light py-0 px-2 border flex-shrink-0" onclick="loadNoticePublicChat(true)" title="Làm mới khung chat">
            <i class="fa-solid fa-rotate-right text-primary" style="font-size: 12px;"></i>
        </button>
    </div>

    <div id="noticeChatMessages" class="notice-shoutbox-list">
        <div class="text-center text-muted small py-3">
            <i class="fa-solid fa-spinner fa-spin me-1"></i> Đang tải tin nhắn...
        </div>
    </div>

    <div class="notice-shoutbox-inputbar">
       <input type="text" id="txtNoticeChatInput" class="form-control" maxlength="2000"
       placeholder="Nhập tin nhắn trao đổi chung... (Nhấn Enter để gửi)"
       onkeydown="if(event.key === 'Enter'){ event.preventDefault(); sendNoticePublicChat(); }">
        <button type="button" id="btnSendNoticeChat" class="btn text-white fw-bold px-3 flex-shrink-0"
                style="background-color: #0f4c81; border-radius: 8px; height: 38px;"
                onclick="sendNoticePublicChat()">
            <i class="fa-solid fa-paper-plane me-1"></i> Gửi
        </button>
        <button type="button" class="btn-notice-emoji" id="btnToggleNoticeEmoji"
                onclick="toggleNoticeEmojiPopup(event)" title="Chọn icon / biểu cảm">
            😄
        </button>

        <div id="noticeEmojiPopup" class="notice-emoji-popup d-none">
            <div class="d-flex justify-content-between align-items-center mb-2 pb-1 border-bottom">
                <span class="fw-bold small text-primary"><i class="fa-regular fa-face-smile me-1"></i>Chọn Icon nhanh</span>
                <button type="button" class="btn-close" style="font-size: 10px;" onclick="$('#noticeEmojiPopup').addClass('d-none')"></button>
            </div>
            <div class="notice-emoji-grid" id="noticeEmojiGrid"></div>
        </div>
    </div>
</div>
<div class="tb-list-container shadow-sm mb-4 bg-white">
    <div class="tb-header-blue">
        <div class="d-flex align-items-center"><i class="fa-solid fa-globe me-2"></i> Tin tức - Thông báo mới</div>
        <div class="ms-auto d-flex gap-2 flex-wrap">
            <button class="btn btn-sm text-white fw-bold px-3" style="background: #10b981; border-radius: 6px;" onclick="openStudentAddTbModal()"><i class="fa-solid fa-plus me-1"></i>Đăng bài</button>
            <input type="text" id="tbSearchInput" class="form-control form-control-sm border-0" placeholder="Tìm kiếm thông báo..." style="width: 220px; border-radius: 6px;" onkeyup="searchThongBao()">
            <button class="btn btn-sm text-white fw-bold px-3" style="background: #e61d4a; border-radius: 6px;" onclick="searchThongBao()">Tìm kiếm</button>
        </div>
    </div>
    
    <div class="tb-list-body">
        <div id="tbItemsHeThong" class="mb-4"></div>

        <div class="row g-4">
            <!-- CỘT 1: HỌC THUẬT -->
            <div class="col-md-6 tb-section-block d-flex flex-column" id="tbSectionHocThuat">
                <div class="tb-section-heading ht border-bottom pb-2 mb-2 d-flex justify-content-between align-items-center">
                    <span><i class="fa-solid fa-book-open-reader me-2"></i> Không gian học thuật & Nghiên cứu khoa học</span>
                    <span class="badge bg-primary-subtle text-primary rounded-pill" id="countHocThuatBadge" style="font-size: 12px;">0</span>
                </div>
                <div class="tb-section-items flex-grow-1" id="tbItemsHocThuat"></div>
                <div id="paginationHocThuat" class="mt-auto pt-3 d-flex justify-content-between align-items-center flex-wrap gap-2" style="min-height: 48px;"></div>
            </div>
            
            <!-- CỘT 2: RÈN LUYỆN -->
            <div class="col-md-6 tb-section-block d-flex flex-column" id="tbSectionRenLuyen">
                <div class="tb-section-heading rl border-bottom pb-2 mb-2 d-flex justify-content-between align-items-center">
                    <span><i class="fa-solid fa-person-running me-2"></i> Hoạt động Rèn luyện</span>
                    <span class="badge bg-success-subtle text-success rounded-pill" id="countRenLuyenBadge" style="font-size: 12px;">0</span>
                </div>
                <div class="tb-section-items flex-grow-1" id="tbItemsRenLuyen"></div>
                <div id="paginationRenLuyen" class="mt-auto pt-3 d-flex justify-content-between align-items-center flex-wrap gap-2" style="min-height: 48px;"></div>
            </div>
        </div>
    </div>
</div>`;


    let detailData = [];
    let heThongItemsHtml = '';
    
    // Mảng lưu danh sách HTML từng thẻ thông báo để phân trang
    window.tbListArrays = {
        HocThuat: [],
        RenLuyen: []
    };
    window.tbCurrentPage = {
        HocThuat: 1,
        RenLuyen: 1
    };
    const TB_ITEMS_PER_PAGE = 10;

    // --- TÍNH MÃ ĐỊNH DANH ĐỘC LẬP TỪ DƯỚI LÊN ---
    let yearPrefix = new Date().getFullYear().toString().slice(-2);
    let htCounter = 0, rlCounter = 0, adCounter = 0;
    let tbCodesMap = {};

    for (let i = data.length - 1; i >= 1; i--) {
        let rowC7 = String(data[i][6] || '').toLowerCase();
        let isHeThong = rowC7.includes('hệ thống');
        let isRenLuyen = rowC7.includes('rèn luyện');
        if (isHeThong) { adCounter++; tbCodesMap[i] = `${yearPrefix}AD${String(adCounter).padStart(4, '0')}`; }
        else if (isRenLuyen) { rlCounter++; tbCodesMap[i] = `${yearPrefix}RL${String(rlCounter).padStart(4, '0')}`; }
        else { htCounter++; tbCodesMap[i] = `${yearPrefix}HT${String(htCounter).padStart(4, '0')}`; }
    }

    data.forEach((row, rowIndex) => {
        if (rowIndex === 0) return;
        let c1 = String(row[0] || '').trim();
        let c2 = String(row[1] || '').trim();
        let c3 = String(row[2] || '').trim();
        if (c1 === '' && c2 === '' && c3 === '') return;

        let posterHtml = "";
        c3 = c3.replace(/\[POSTER:(.*?)\|(.*?)\]/g, function(match, pMssv, pName) {
            let shortName = getNaturalShortName(pName);
            let displayMssv = pMssv;
            let isSystemAdminAcc = currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008");
            if (!isSystemAdminAcc && (!currentUser || currentUser.mssv !== pMssv) && pMssv.length > 6) {
                displayMssv = pMssv.substring(0, 2) + '***' + pMssv.substring(pMssv.length - 3);
            }
            posterHtml = `<span class="tb-date-text ms-auto" style="background: #f8fafc; border: 1px solid #cbd5e1; color: #475569;"><i class="fa-solid fa-user-pen me-1"></i>Người đăng: <b class="text-dark">${shortName}</b> (${displayMssv})</span>`;
            return ``;
        });

        let c3_raw = c3;
        let c4_raw = String(row[3] || '').trim();
        let c5 = String(row[4] || '').trim();
        let c6 = String(row[5] || '').trim();
        let c7 = String(row[6] || '').trim();
        let c7_raw = c7;

        let publishDate = null;
        let c4_display = c4_raw;
        let dateMatch = c4_raw.match(/(?:(\d{1,2}):(\d{2}))?\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/);
        if (dateMatch) {
            let hour = dateMatch[1] ? parseInt(dateMatch[1]) : 0;
            let minute = dateMatch[2] ? parseInt(dateMatch[2]) : 0;
            let day = parseInt(dateMatch[3]);
            let month = parseInt(dateMatch[4]) - 1;
            let year = parseInt(dateMatch[5]);
            publishDate = new Date(year, month, day, hour, minute, 0);
            c4_display = `${String(day).padStart(2, '0')}/${String(month + 1).padStart(2, '0')}/${year}`;
        }

        let now = new Date();
        if (publishDate && publishDate > now && (!isAdmin || adminShowHidden)) return;

        let c4 = c4_display;
        let isNew = /^new$/i.test(c1) || c1.toLowerCase().includes('new');
        let isPending = /^pending$/i.test(c1) || c1.toLowerCase().includes('pending');
        let isRealAdmin = currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008");
        if (isPending && !isRealAdmin) return;

        let isHeThong = c7_raw.toLowerCase().includes('hệ thống');
        let isRenLuyen = c7_raw.toLowerCase().includes('rèn luyện');
        let deadlineTime = extractDeadline(c3);

        if (isNew) {
            if (deadlineTime) {
                if (now.getTime() > deadlineTime) isNew = false;
            } else if (publishDate) {
                let diffDays = (now.getTime() - publishDate.getTime()) / (1000 * 60 * 60 * 24);
                if (diffDays > 15) isNew = false;
            }
        }

        let hideTime = extractDeadline(c7_raw);
        let isHidden = (hideTime && now.getTime() > hideTime);
        let isFuturePost = (publishDate && publishDate > now);
        let hiddenClassAttr = (isHidden || isFuturePost) ? 'is-hidden-post' : '';

        let dlStrRegex = /(?:DEADLINE\s*=\s*|Hết hạn(?: lúc\s*)?)\d{1,2}:\d{2}\s*(?:Ngày\s*)?\d{1,2}\/\d{1,2}\/\d{2,4}/ig;
        c3 = c3.replace(dlStrRegex, '').replace(/<[^\/>][^>]*>\s*<\/[^>]+>/g, '').trim();
        c7 = c7_raw.replace(dlStrRegex, '').trim();
        if (isHeThong) c7 = c7.replace(/hệ thống/ig, '').trim();
        else if (isRenLuyen) c7 = c7.replace(/rèn luyện/ig, '').trim();
        c7 = c7.replace(/^[:\-,\s|]+/, '').replace(/[:\-,\s|]+$/, '').trim();

        let assignedTbCode = tbCodesMap[rowIndex] || "";
        detailData[rowIndex] = { c1, c2, c3, c4, c5, c6, c7, isNew, isHidden, tbCode: assignedTbCode, deadlineTime: deadlineTime, posterHtml: posterHtml };

        if (isHidden && !isAdmin) return;

        let dateDisplay = `
        <div class="d-inline-flex gap-2 flex-wrap">
            <span class="tb-date-text"><i class="fa-regular fa-calendar"></i> Ngày đăng: ${c4 || 'Gần đây'}</span>
            ${c5 ? `<span class="tb-date-text text-success"><i class="fa-solid fa-clock-rotate-left"></i> Ngày cập nhật: ${c5}</span>` : ''}
        </div>`;

        let badgeHtml = isNew ? `<div class="tb-badge-new">Mới</div>` : '';
        if (isPending && isRealAdmin) {
            badgeHtml += `<div class="tb-badge-new bg-warning text-dark ms-1 shadow-sm"><i class="fa-solid fa-hourglass-half"></i> Chờ duyệt</div>`;
        }
        let countdownHtml = deadlineTime ? `<div class="tb-countdown tb-countdown-list" data-deadline="${deadlineTime}"><i class="fa-solid fa-spinner fa-spin"></i> Đang tính toán...</div>` : '';

        let adminHtml = '';
        if (isAdmin) {
            let sheetRowIndex = rowIndex + 1;
            const escapeJS = (str) => String(str).replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, "&quot;").replace(/\n/g, "\\n").replace(/\r/g, "");
            let ec1 = escapeJS(c1), ec2 = escapeJS(c2), ec3 = escapeJS(c3_raw), ec4 = escapeJS(c4), ec5 = escapeJS(c5), ec6 = escapeJS(c6), ec7 = escapeJS(c7_raw);
            let approveBtn = isPending ? `<button class="btn btn-sm btn-primary py-0 px-3 fw-bold ms-2" onclick="approveThongBao(${sheetRowIndex}, this)"><i class="fa-solid fa-check-circle me-1"></i>Duyệt bài</button>` : '';
            adminHtml = `
            <div class="mt-2 admin-action-col ${window.isAdminActionsEnabled ? '' : 'd-none'}" onclick="event.stopPropagation();">
                <div class="d-flex flex-wrap gap-1">
                    <button class="btn btn-sm btn-outline-secondary py-0 px-2" title="Lên" onclick="moveRowItem(${sheetRowIndex}, 'up')"><i class="fa-solid fa-arrow-up"></i></button>
                    <button class="btn btn-sm btn-outline-secondary py-0 px-2" title="Xuống" onclick="moveRowItem(${sheetRowIndex}, 'down')"><i class="fa-solid fa-arrow-down"></i></button>
                    <button class="btn btn-sm btn-outline-success py-0 px-2 fw-bold" onclick="openInsertRowModal(${sheetRowIndex})"><i class="fa-solid fa-plus"></i></button>
                    <button class="btn btn-sm btn-outline-warning py-0 px-2 fw-bold" onclick="openEditRowModal(${sheetRowIndex}, '${ec1}', '${ec2}', '${ec3}', '${ec4}', '${ec5}', '${ec6}', '${ec7}')"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn btn-sm btn-outline-danger py-0 px-2 fw-bold" onclick="deleteRowItem(${sheetRowIndex})"><i class="fa-solid fa-trash"></i></button>
                    ${approveBtn}
                </div>
            </div>`;
        }

        let sheetRowIndexDrag = rowIndex + 1;
        let isDragEnabled = window.isAdminActionsEnabled ? 'true' : 'false';
        let dragStyleTb = window.isAdminActionsEnabled ? 'cursor: grab;' : 'cursor: pointer;';
        let dragAttrTb = (isAdmin && window.innerWidth >= 992) ? ` draggable="${isDragEnabled}" ondragstart="handleDragStart(event, ${sheetRowIndexDrag})" ondragover="handleDragOver(event)" ondragenter="handleDragEnter(event)" ondragleave="handleDragLeave(event)" ondrop="handleDrop(event, ${sheetRowIndexDrag}, '${currentSheetName}')" style="${dragStyleTb}"` : 'style="cursor: pointer;"';

if (isHeThong) {
            heThongItemsHtml += `
            <div class="col-12 col-lg-6 ${hiddenClassAttr} drag-handle-row" ${dragAttrTb}>
                <div class="position-relative d-flex align-items-center p-3 shadow-sm h-100" style="background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); border-radius: 12px; border: 1px solid #fde68a; border-left: 5px solid #f59e0b !important; cursor: pointer; transition: all 0.2s ease;" onmouseover="this.style.transform='translateY(-3px)'; this.style.boxShadow='0 10px 15px -3px rgba(245, 158, 11, 0.2)';" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 4px rgba(0,0,0,0.05)';" onclick="viewThongBaoDetail(${rowIndex})">
                    
                    <!-- Icon Hệ thống -->
                    <div class="flex-shrink-0 me-3">
                        <div class="rounded-circle d-flex align-items-center justify-content-center shadow-sm" style="width: 48px; height: 48px; background: linear-gradient(135deg, #fef08a 0%, #fde047 100%); color: #b45309; border: 2px solid #ffffff;">
                            <i class="fa-solid fa-bullhorn fs-5 fa-shake"></i>
                        </div>
                    </div>
                    
                    <!-- Nội dung -->
                    <div class="flex-grow-1 overflow-hidden">
                        <div class="fw-bold mb-1 text-truncate" style="font-size: 15.5px; color: #92400e;">
                            <span class="badge bg-danger me-2 shadow-sm" style="font-size: 11px; letter-spacing: 0.5px; vertical-align: middle;">HỆ THỐNG</span>
                            <span style="vertical-align: middle;" title="${c2.replace(/"/g, '&quot;')}">${c2}</span> ${badgeHtml}
                        </div>
                        <div class="tb-item-dates d-flex align-items-center flex-wrap gap-2 mt-1" style="font-size: 12px; color: #b45309;">
                            ${dateDisplay} 
                            ${countdownHtml ? `<span class="border-start ps-2 border-warning">${countdownHtml}</span>` : ''}
                        </div>
                    </div>
                    
                    <!-- Nút Admin (nếu có) -->
                    ${isAdmin ? `<div class="ms-3 ps-3 border-start border-warning">${adminHtml}</div>` : ''}
                </div>
            </div>`;
        } else {          let itemObj = {
    searchStr: `${assignedTbCode} ${c2} ${c4} ${c5} ${c7}`.toLowerCase(),
    isHiddenPost: (isHidden || isFuturePost),
    html: `
    <div class="tb-list-item ${hiddenClassAttr} drag-handle-row d-flex align-items-center" 
         onclick="viewThongBaoDetail(${rowIndex})" 
         style="height: ${isAdmin && window.isAdminActionsEnabled ? '118px' : '88px'}; padding: 10px 8px; border-bottom: 1px solid #f1f5f9; transition: background 0.15s; ${window.isAdminActionsEnabled ? 'cursor: grab;' : 'cursor: pointer;'}"
         onmouseover="this.style.background='#f8fafc'"
         onmouseout="this.style.background='transparent'"
         ${isAdmin && window.innerWidth >= 992 ? `draggable="${window.isAdminActionsEnabled ? 'true' : 'false'}" ondragstart="handleDragStart(event, ${rowIndex + 1})" ondragover="handleDragOver(event)" ondragenter="handleDragEnter(event)" ondragleave="handleDragLeave(event)" ondrop="handleDrop(event, ${rowIndex + 1}, '${currentSheetName}')"` : ''}>
        
        <div class="tb-icon-wrapper flex-shrink-0">
            <i class="fa-solid fa-bell"></i>
            ${badgeHtml}
        </div>
        
        <div class="tb-item-info flex-grow-1 d-flex flex-column justify-content-center" style="min-width: 0;">
           <div class="tb-item-title" title="${c2.replace(/"/g, '&quot;')}" 
     style="font-size: 15.5px; font-weight: 600; line-height: 1.4; max-height: 2.8em; display: -webkit-box !important; -webkit-line-clamp: 2 !important; -webkit-box-orient: vertical !important; overflow: hidden !important; text-overflow: ellipsis !important; word-break: break-word;">
    ${c2}
</div>
            <div class="tb-item-dates d-flex align-items-center gap-2 mt-1 overflow-hidden" style="font-size: 12.5px; white-space: nowrap;">
                ${dateDisplay}
                ${countdownHtml}
            </div>
            ${adminHtml}
        </div>
    </div>`
};

            if (isRenLuyen) window.tbListArrays.RenLuyen.push(itemObj);
            else window.tbListArrays.HocThuat.push(itemObj);
        }
    });

    window.thongBaoData = detailData;

    // --- HÀM RENDER PHÂN TRANG CHUYÊN NGHIỆP ---
    window.renderThongBaoPage = function(type, page = 1) {
        window.tbCurrentPage[type] = page;
        let keyword = ($('#tbSearchInput').val() || '').toLowerCase().trim();
        let rawList = window.tbListArrays[type] || [];

        // Lọc theo từ khóa tìm kiếm và trạng thái Ẩn/Hiện của Admin
        let filteredList = rawList.filter(item => {
            if (item.isHiddenPost && !window.adminShowHidden) return false;
            if (keyword !== '' && !item.searchStr.includes(keyword)) return false;
            return true;
        });

        let totalItems = filteredList.length;
        $(`#count${type}Badge`).text(`${totalItems} tin`);

        let container = $(`#tbItems${type}`);
        let pagContainer = $(`#pagination${type}`);

        if (totalItems === 0) {
            let emptyMsg = keyword !== '' 
                ? `Không tìm thấy thông báo nào khớp với "${$('#tbSearchInput').val()}".` 
                : (type === 'RenLuyen' ? 'Chưa có hoạt động rèn luyện nào.' : 'Chưa có thông báo học thuật nào.');
            container.html(`<div class="text-muted text-center py-4 bg-light rounded border border-dashed">${emptyMsg}</div>`);
            pagContainer.html('');
            return;
        }

        let totalPages = Math.ceil(totalItems / TB_ITEMS_PER_PAGE);
        if (page < 1) page = 1;
        if (page > totalPages) page = totalPages;
        window.tbCurrentPage[type] = page;

        let startIndex = (page - 1) * TB_ITEMS_PER_PAGE;
        let endIndex = Math.min(startIndex + TB_ITEMS_PER_PAGE, totalItems);
        let pageItems = filteredList.slice(startIndex, endIndex);

        container.html(pageItems.map(i => i.html).join(''));
        applyKaTeX(`tbItems${type}`);

        // Nếu chỉ có 1 trang (<= 10 thông báo), ẩn thanh chuyển trang cho gọn
        if (totalPages <= 1) {
            pagContainer.html(`<small class="text-muted fw-semibold">Hiển thị ${totalItems} / ${totalItems} thông báo</small>`);
            return;
        }

        // Tạo nút số trang thông minh (VD: 1 ... 4 5 6 ... 12)
        let pageBtnsHtml = '';
        let addPageBtn = (p, label = p, isActive = false, isDisabled = false) => {
            let activeStyle = isActive 
                ? 'background-color: #0f4c81; color: #ffffff; border-color: #0f4c81;' 
                : 'background-color: #ffffff; color: #334155; border-color: #cbd5e1;';
            return `<button type="button" class="btn btn-sm fw-bold shadow-sm px-2.5" 
                        style="${activeStyle} border-radius: 6px; min-width: 32px; font-size: 13px; transition: all 0.2s;" 
                        ${isDisabled ? 'disabled' : `onclick="renderThongBaoPage('${type}', ${p}); document.getElementById('tbSection${type}').scrollIntoView({behavior: 'smooth', block: 'nearest'});"`}>
                        ${label}
                    </button>`;
        };

        // Nút Trước
        pageBtnsHtml += addPageBtn(page - 1, '<i class="fa-solid fa-chevron-left"></i>', false, page === 1);

        // Các nút số trang
        let delta = 1;
        let range = [];
        for (let i = Math.max(2, page - delta); i <= Math.min(totalPages - 1, page + delta); i++) {
            range.push(i);
        }
        if (page - delta > 2) range.unshift('...');
        if (page + delta < totalPages - 1) range.push('...');
        range.unshift(1);
        if (totalPages > 1) range.push(totalPages);

        range.forEach(item => {
            if (item === '...') {
                pageBtnsHtml += `<span class="px-1 text-muted fw-bold">...</span>`;
            } else {
                pageBtnsHtml += addPageBtn(item, item, item === page, false);
            }
        });

        // Nút Sau
        pageBtnsHtml += addPageBtn(page + 1, '<i class="fa-solid fa-chevron-right"></i>', false, page === totalPages);

        pagContainer.html(`
            <small class="text-muted fw-semibold">Hiển thị <b>${startIndex + 1}–${endIndex}</b> / <b>${totalItems}</b></small>
            <div class="d-flex align-items-center gap-1">${pageBtnsHtml}</div>
        `);
    };

    // Cập nhật lại hàm tìm kiếm thông báo để tương thích với phân trang
    window.searchThongBao = function() {
        renderThongBaoPage('HocThuat', 1);
        renderThongBaoPage('RenLuyen', 1);
    };

    // Cập nhật lại hàm Ẩn/Hiện của Admin để vẽ lại đúng số trang
    window.toggleAdminShowHidden = function() {
        window.adminShowHidden = !window.adminShowHidden;
        let btn = $('#btnToggleHiddenPosts');

        if (window.adminShowHidden) {
            $('body').removeClass('hide-hidden-posts');
            btn.html('<i class="fa-solid fa-eye-slash me-1"></i> Ẩn');
            btn.removeClass('btn-secondary text-white').addClass('btn-info text-dark');
        } else {
            $('body').addClass('hide-hidden-posts');
            btn.html('<i class="fa-solid fa-eye me-1"></i> Hiện');
            btn.removeClass('btn-info text-dark').addClass('btn-secondary text-white');
        }
        renderThongBaoPage('HocThuat', 1);
        renderThongBaoPage('RenLuyen', 1);
    };

    let detailHtml = `
    <div id="tbDetailContainer" class="d-none">
        <div class="tb-detail-box shadow-sm">
            <div class="tb-header-blue" style="cursor: pointer;" onclick="backToThongBaoList()">
                <i class="fa-solid fa-arrow-left me-2"></i> Trở lại <span class="mx-2">|</span> <i class="fa-solid fa-globe me-2"></i> Tin tức - Thông báo chi tiết
            </div>
            <div class="tb-detail-body" id="tbDetailContent"></div>
        </div>
    </div>`;

                if (!window.tbDetailFunctionsInjected) {
                    window.viewThongBaoDetail = function(index) {
                        let data = window.thongBaoData[index];
                        if(!data) return;
                        if (typeof window.setDetailedView === 'function') {
        window.setDetailedView("Thông báo - " + data.c2); // data.c2 là Tiêu đề
    }
                        // Cập nhật đường dẫn thanh địa chỉ tự động mà KHÔNG làm tải lại trang
                        let currentCode = data.tbCode || "";
                        if (currentCode) {
                            let newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname + '?tb=' + currentCode;
                            window.history.pushState({ path: newUrl }, '', newUrl);
                        }

                        let dateDisplay = `<span class="tb-date-text"><i class="fa-regular fa-calendar text-primary"></i> Ngày đăng: ${data.c4 || 'Gần đây'}</span>`;
                        if (data.c5) dateDisplay += `<span class="tb-date-text"><i class="fa-solid fa-clock-rotate-left text-success"></i> Ngày cập nhật: ${data.c5}</span>`;

                        let linkHtml = data.c6 ? `<div class="mt-4"><a href="${data.c6}" target="_blank" class="btn fw-bold text-white shadow-sm px-4" style="background: #0f4c81; border-radius: 8px;"><i class="fa-solid fa-link me-2"></i>Truy cập liên kết đính kèm</a></div>` : '';
                        let noteHtml = data.c7 ? `<div class="mt-4 p-3 border-start border-4 border-warning rounded text-dark" style="background: #fffbeb;"><strong><i class="fa-solid fa-paperclip me-1"></i> Ghi chú:</strong> ${data.c7}</div>` : '';
                       let detailDeadlineTime = data.deadlineTime;
                        let detailCountdownHtml = '';
                        if (detailDeadlineTime) {
                            detailCountdownHtml = `
                            <div class="tb-countdown" data-deadline="${detailDeadlineTime}" style="font-size: 14px; padding: 6px 14px; border-width: 2px;">
                                <i class="fa-solid fa-spinner fa-spin"></i> Đang tính toán...
                            </div>`;
                        }

                        let processedContent = data.c3;
                        if (!/(<p>|<table>|<br>|<br\s*\/?>)/i.test(processedContent)) {
                            processedContent = processedContent.replace(/\n/g, '<br>');
                        }

                        processedContent = processedContent.replace(/(\[IMG(?:=.*?)?\].*?\[\/IMG\])|(https?:\/\/[^\s<]+)/gi, function(match, isImg, isUrl) {
                            if (isImg) return isImg;
                            if (isUrl) {
                                let cleanUrl = isUrl.replace(/[.,;!?]+$/, ''); 
                                let trailing = isUrl.slice(cleanUrl.length);
                                return `<a href="${cleanUrl}" target="_blank" style="color: #0284c7; text-decoration: underline; font-weight: 600;">${cleanUrl}</a>${trailing}`;
                            }
                            return match;
                        });

                        processedContent = processedContent.replace(/\[IMG=(.*?)\](.*?)\[\/IMG\]/gi, '<div class="text-center my-3"><a href="$2" target="_blank" title="Bấm để xem ảnh gốc"><img src="$2" style="width: $1; max-width: 100%; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); object-fit: contain;"></a></div>');
                        processedContent = processedContent.replace(/\[IMG\](.*?)\[\/IMG\]/gi, '<div class="text-center my-3"><a href="$1" target="_blank" title="Bấm để xem ảnh gốc"><img src="$1" style="max-width: 100%; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);"></a></div>');

                        let fullShareUrl = window.location.href;

                        let hiddenNoticeBadge = data.isHidden ? `<span class="badge bg-secondary ms-2" style="font-size: 12px;"></span>` : '';
// XỬ LÝ NÚT TRỞ LẠI: NẾU LÀ KHÁCH THÌ ẨN LUÔN NÚT TRỞ LẠI VÀ CHỈ HIỂN THỊ TIÊU ĐỀ
    // XỬ LÝ NÚT TÊN THANH HEADER CHO KHÁCH VÀ SINH VIÊN
   // XỬ LÝ NÚT TRỞ LẠI CHO KHÁCH VÀ SINH VIÊN
let backButtonHtml = '';
if (!currentUser || currentUser.isGuest) {
    // Khách: Chỉ hiện thanh tiêu đề + nút Đăng nhập (KHÔNG CÓ nút Trở lại)
    backButtonHtml = `
        <div class="tb-header-blue d-flex justify-content-between align-items-center" style="cursor: default;">
            <span><i class="fa-solid fa-globe me-2"></i> Thông báo hệ thống</span>
            <button class="btn btn-sm btn-light text-primary fw-bold px-3" style="border-radius: 20px;" onclick="window.location.href='login.html'">
                <i class="fa-solid fa-right-to-bracket me-1"></i> Đăng nhập
            </button>
        </div>
    `;
} else {
    // Sinh viên / Admin: Hiển thị nút Trở lại như cũ
    backButtonHtml = `
        <div class="tb-header-blue" style="cursor: pointer;" onclick="backToThongBaoList()">
            <i class="fa-solid fa-arrow-left me-2"></i> Trở lại <span class="mx-2">|</span> <i class="fa-solid fa-globe me-2"></i> Tin tức - Thông báo chi tiết
        </div>
    `;
}
                      // Bổ sung xử lý nháy đơn/nháy kép cho tiêu đề để tránh lỗi JavaScript khi truyền vào onclick

// Thay các ký tự nháy để tránh lỗi chuỗi
let safeTbTitle = data.c2.replace(/'/g, "\\'").replace(/"/g, "&quot;");

let html = `
<div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
    <div class="tb-detail-title-small" style="font-size: 22px; font-weight: bold;">
        [${currentCode}] ${data.c2} ${hiddenNoticeBadge}
    </div>
</div>
<!-- Thêm class w-100 để thanh ngang kéo dài hết màn hình -->
<div class="tb-detail-dates mb-2 d-flex align-items-center flex-wrap gap-3 w-100" style="font-size: 15px; padding-bottom: 8px; border-bottom: none;">
    ${dateDisplay}
    ${detailCountdownHtml}
    ${data.posterHtml || ''} <!-- Nhúng thẻ người đăng vào đây -->
</div>
<div class="tb-detail-main-content" style="font-size: 16px; font-weight: normal; line-height: 1.6; border-top: 2px solid #f3f4f6; padding-top: 16px;">
    ${processedContent}
</div>
${linkHtml}
${noteHtml}

<!-- BẮT ĐẦU: KHUNG BÌNH LUẬN VÀ LỊCH SỬ -->
<div class="mt-5 pt-4 border-top">
    

    <!-- Khung nhập bình luận mới -->
    <div class="bg-light p-3 rounded border border-primary-subtle">
        <textarea id="txtThongBaoComment" class="form-control mb-3 border-primary-subtle" rows="3" placeholder="Nhập câu hỏi hoặc bình luận của bạn về sự kiện/thông báo này..."></textarea>
        <div class="d-flex justify-content-end">
            <button class="btn text-white fw-bold px-4" onclick="submitThongBaoComment('${currentCode}', '${safeTbTitle}')" id="btnSubmitTBComment" style="background: #0f4c81; border:none; border-radius: 8px;">
                <i class="fa-solid fa-paper-plane me-2"></i>Gửi bình luận
            </button>
        </div>
    </div>
<br>
    <h6 class="fw-bold text-primary mb-3"><i class="fa-solid fa-comments me-2"></i>Bình luận & Thắc mắc về thông báo này</h6>
    
    <!-- Lịch sử bình luận -->
    <div id="tbCommentHistory" class="mb-4">
        <div class="text-center text-muted small py-3 bg-white rounded border"><i class="fa-solid fa-spinner fa-spin"></i> Đang tải lịch sử bình luận...</div>
    </div>
</div>
<!-- KẾT THÚC: KHUNG BÌNH LUẬN VÀ LỊCH SỬ -->
`;

$('#tbDetailContent').html(html);
$('#tbMainView').addClass('d-none');
$('#tbDetailContainer').removeClass('d-none');
window.scrollTo({ top: 0, behavior: 'smooth' });
applyKaTeX('tbDetailContent');

// CHÈN DÒNG NÀY VÀO SAU KHI HTML ĐÃ RENDER ĐỂ LẤY LỊCH SỬ BÌNH LUẬN
loadThongBaoComments(currentCode);
                    };

                    // HÀM TRỞ LẠI -> TỰ ĐỘNG XOÁ BỎ THAM SỐ ?tb= TRÊN BIA ĐỊA CHỈ
                  // HÀM TRỞ LẠI -> TỰ ĐỘNG XOÁ BỎ THAM SỐ ?tb= TRÊN BIA ĐỊA CHỈ
                   window.backToThongBaoList = function() {
                        // Bảo mật: Khách bấm lệnh này sẽ báo lỗi ngay
                        if (currentUser && currentUser.isGuest) {
                            alert("Chế độ Khách không thể xem danh sách Thông báo tổng. Vui lòng đăng nhập!");
                            return; 
                        }

                        $('#tbDetailContainer').addClass('d-none');
                        $('#tbMainView').removeClass('d-none').attr('style', ''); // Xóa lệnh ẩn ép buộc để hiện lại bảng
			if (typeof window.setDetailedView === 'function') window.setDetailedView("Thông báo");
                        resetUrlToDefault();
                    };
// 1. Hàm Gửi bình luận
window.submitThongBaoComment = function(tbCode, tbTitle) {
    let mssvValue = currentUser ? currentUser.mssv : "Khách";
    if (mssvValue === "Khách") {
        alert("Vui lòng đăng nhập Sinh viên để có thể bình luận!");
        return;
    }

    let commentText = $('#txtThongBaoComment').val().trim();
    if (!commentText) {
        alert("Vui lòng nhập nội dung bình luận!");
        $('#txtThongBaoComment').focus();
        return;
    }

    // ĐỊNH DẠNG THEO Ý BẠN: Tên thông báo in đậm -> Xuống 2 dòng -> Nội dung sinh viên gõ
    let topic = "Sự kiện";
    let qText = `<strong>Thông báo [${tbCode}]: ${tbTitle}</strong>\n\n${commentText}`;
    
    let finalPayload = `<span class="badge mb-2 shadow-sm" style="background-color: #f1f5f9; color: #475569; font-size: 12.5px; border: 1px solid #e2e8f0;"><i class="fa-solid fa-tag me-1" style="color: #0f4c81;"></i> ${topic}</span>\n\n${qText}`;

    let btn = $('#btnSubmitTBComment');
    let originalHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i> Đang gửi...').prop('disabled', true);

    postToGAS({ action: "submitQuestion", mssv: mssvValue, question: finalPayload }, function(response) {
        alert("Đã gửi bình luận thành công!");
        $('#txtThongBaoComment').val('');
        btn.html(originalHtml).prop('disabled', false);
        
        // Cập nhật lại lịch sử hiển thị
        loadThongBaoComments(tbCode);
        
        // Tải ngầm lại data Q&A để cập nhật thông báo badge nếu cần
        if (typeof loadQAData === 'function') loadQAData();
        if (typeof checkNewQA === 'function') checkNewQA();
    }, function() {
        alert("Lỗi kết nối máy chủ! Vui lòng thử lại sau.");
        btn.html(originalHtml).prop('disabled', false);
    });
};

// Hàm Tải lịch sử bình luận tương ứng với thông báo (Đã mở khóa Avatar toàn hệ thống)
window.loadThongBaoComments = function(tbCode) {
    let container = $('#tbCommentHistory');
    container.html('<div class="text-center text-muted small py-4 bg-white rounded border border-primary-subtle"><i class="fa-solid fa-spinner fa-spin fs-4 mb-2"></i><br>Đang tải bình luận...</div>');
    
    // 1. TẢI TỪ ĐIỂN USERS (CHO TẤT CẢ MỌI NGƯỜI ĐỂ LẤY AVATAR)
    let userMapPromise = new Promise((resolve) => {
        if (!window.allUsersMap) {
            $.ajax({
                url: SCRIPT_URL + "?action=getAllUsers",
                method: "GET",
                dataType: "json",
                success: function(users) {
                    window.allUsersMap = {};
                    users.forEach(u => { 
                        let cleanMssv = u.mssv.replace(/\./g, "");
                        window.allUsersMap[u.mssv] = u; // Lưu nguyên Object để lấy avatar
                        window.allUsersMap[cleanMssv] = u;
                    });
                    resolve();
                },
                error: () => resolve()
            });
        } else {
            resolve();
        }
    });

    userMapPromise.then(() => {
        $.ajax({ 
            url: SCRIPT_URL + "?action=getQAData", 
            method: "GET", 
            dataType: "json", 
            success: function(data) {
                if (!data || data.length === 0) {
                    container.html('<div class="text-center text-muted small py-4 bg-light rounded border border-primary-subtle" style="border-style: dashed !important;"><i class="fa-regular fa-comments fs-3 mb-2 opacity-50"></i><br>Chưa có bình luận nào cho thông báo này.<br>Bạn hãy là người đầu tiên nhé!</div>');
                    return;
                }
                
                let html = '';
                let commentCount = 0;
                
                let activeUser = JSON.parse(localStorage.getItem('currentUser')) || null;
                let isSystemAdmin = activeUser && (activeUser.mssv === "51.01.108.008" || activeUser.mssv === "5101108008");
                
                data.forEach(row => {
                    let rawQuestion = row[2] || '';
                    if (rawQuestion.includes(`[${tbCode}]`)) {
                        commentCount++;
                        let time = row[0] || ''; 
                        let rawMssv = String(row[1] || '').trim().replace(/[-|]/g, ''); 
                        let cleanRawMssv = rawMssv.replace(/\./g, ""); 
                        let displayMssv = maskMSSV(rawMssv); 
                        
                        let authorNameForAvatar = "S";

                        if (isSystemAdmin) {
                            let userObj = window.allUsersMap ? window.allUsersMap[rawMssv] : null;
                            let fullName = userObj ? userObj.name : null;
                            if (fullName) authorNameForAvatar = getNaturalShortName(fullName);
                            displayMssv = fullName ? `${rawMssv} -${authorNameForAvatar}` : rawMssv;
                        } else if (activeUser && activeUser.mssv) {
                            let myCleanMssv = activeUser.mssv.replace(/\./g, "");
                            if (myCleanMssv === cleanRawMssv) {
                                authorNameForAvatar = getNaturalShortName(activeUser.name);
                                displayMssv = `${rawMssv} -${authorNameForAvatar} <span class="badge bg-success ms-1" style="font-size: 10px;">Bạn</span>`;
                            } else if (window.allUsersMap && window.allUsersMap[cleanRawMssv]) {
                                authorNameForAvatar = getNaturalShortName(window.allUsersMap[cleanRawMssv].name);
                            }
                        } else if (window.allUsersMap && window.allUsersMap[cleanRawMssv]) {
                            authorNameForAvatar = getNaturalShortName(window.allUsersMap[cleanRawMssv].name);
                        }

                        let badgeRegex = /(<span class="badge[^>]*>.*?<\/span>)\s*/;
                        rawQuestion = rawQuestion.replace(badgeRegex, ''); 
                        rawQuestion = rawQuestion.replace(/<strong>Thông báo.*?<\/strong>\s*/i, '').trim();
                        let questionFormatted = window.safeFormatTextQA(rawQuestion);
                        
                        let answer = row[3] || ''; 
                        let rowIndex = row[6];
                        
                        // XỬ LÝ AVATAR TỐI ƯU CHO SINH VIÊN CÙNG XEM NHAU
                        let avatarHtml = '';
                        let userAvatar = "";

                        if (activeUser && activeUser.mssv && activeUser.mssv.replace(/\./g, "") === cleanRawMssv) {
                            userAvatar = activeUser.avatar || "";
                        } else if (window.allUsersMap && typeof window.allUsersMap[cleanRawMssv] === 'object' && window.allUsersMap[cleanRawMssv].avatar) {
                            userAvatar = window.allUsersMap[cleanRawMssv].avatar;
                        }

                        if (userAvatar && userAvatar.trim() !== '') {
                            let cleanUrl = userAvatar.trim();
                            if (cleanUrl.includes("drive.google.com/file/d/")) {
                                let matchId = cleanUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
                                if (matchId && matchId[1]) cleanUrl = `https://drive.google.com/thumbnail?id=${matchId[1]}&sz=w100`;
                            } else if (cleanUrl.includes("googleusercontent.com")) {
                                cleanUrl = cleanUrl.replace(/=w\d+|-h\d+|-p|-no|-k/g, '').replace(/=s\d+/g, '') + "=w100-h100-p";
                            } else if (cleanUrl.includes("photos.google.com") || cleanUrl.includes("photos.app.goo.gl")) {
                                cleanUrl = `https://wsrv.nl/?url=${encodeURIComponent(cleanUrl)}&w=100&h=100&fit=cover`;
                            }
                            avatarHtml = `<img src="${cleanUrl}" class="rounded-circle me-2 shadow-sm flex-shrink-0 mt-1" style="width: 32px; height: 32px; object-fit: cover; border: 1.5px solid #0f4c81; user-select: none; -webkit-user-drag: none;">`;
                        } else {
                            let firstChar = authorNameForAvatar.charAt(0).toUpperCase();
                            let bgColors = ['#0f4c81', '#10b981', '#e61d4a', '#f59e0b', '#8b5cf6', '#0ea5e9'];
                            let colorIndex = firstChar.charCodeAt(0) % bgColors.length;
                            let selectedColor = bgColors[colorIndex];
                            avatarHtml = `<div class="text-white rounded-circle d-flex align-items-center justify-content-center me-2 shadow-sm flex-shrink-0 mt-1" style="width: 32px; height: 32px; font-size: 15px; font-weight: bold; background-color: ${selectedColor}; user-select: none;">${firstChar}</div>`;
                        }

                        html += `
                        <div class="mb-4" style="border-left: 3px solid #cbd5e1; padding-left: 15px; margin-left: 5px;">
                            <div class="d-flex align-items-center mb-2">
                                ${avatarHtml}
                                <div>
                                    <div class="fw-bold" style="color: #0f4c81; font-size: 14.5px;">SV: ${displayMssv}</div>
                                    <div class="text-muted" style="font-size: 12px;"><i class="fa-regular fa-clock me-1"></i>${time}</div>
                                </div>
                            </div>
                            
                            <div class="bg-white p-3 rounded shadow-sm border border-primary-subtle" style="font-size: 15px; color: #334155; border-radius: 0 12px 12px 12px; font-weight: normal;">
                                ${questionFormatted}
                            </div>`;
                                        
                        if (answer.trim() !== "") {
                            html += `<div class="mt-2 ms-4 ps-3" style="border-left: 2px dashed #93c5fd;">${parseThread(answer, rowIndex)}</div>`; 
                        } else {
                            html += `<div class="mt-2 ms-4 ps-3 text-muted small fst-italic"><i class="fa-solid fa-reply fa-rotate-180 me-2"></i>Đang chờ Admin phản hồi...</div>`;
                        }
                        
                        html += `
                            <div class="mt-2 ms-4 ps-3">
                                <button class="btn btn-sm btn-outline-primary fw-bold mt-2 shadow-sm" onclick="$('#tb-replyBox-${rowIndex}').toggleClass('d-none')">
                                    <i class="fa-solid fa-comment-dots"></i> Phản hồi tiếp
                                </button>
                                
                                <div id="tb-replyBox-${rowIndex}" class="d-none mt-3 p-3 bg-light rounded border border-primary-subtle shadow-sm">
                                    <!-- Thêm bg-transparent -->
<textarea id="tb-txtReply-${rowIndex}" class="form-control mb-2 bg-transparent border-primary-subtle" rows="2" placeholder="Nhập bình luận hoặc ý kiến phản hồi của bạn..."></textarea>
                                    <div class="d-flex gap-2 justify-content-end">
                                        <button class="btn btn-sm btn-light border fw-bold" onclick="$('#tb-replyBox-${rowIndex}').addClass('d-none')">Hủy</button>
                                        <button class="btn btn-sm text-white fw-bold" onclick="sendThongBaoReplyChain(${rowIndex})" id="tb-btnSendReply-${rowIndex}" style="background: #0f4c81; border:none;">
                                            <i class="fa-solid fa-paper-plane me-1"></i> Gửi phản hồi
                                        </button>
                                    </div>
                                </div>`;
                                
                        if (typeof isAdmin !== 'undefined' && isAdmin) { 
                            html += `
                                <div class="mt-3 p-3 rounded bg-white shadow-sm" style="border: 1px dashed var(--accent-red);">
                                    <h6 class="mb-2" style="color: var(--accent-red); font-size: 14px; font-weight: 700;"><i class="fa-solid fa-user-shield"></i> Trả lời vào chuỗi (Admin)</h6>
                                    <textarea id="tb-txtAdminReply-${rowIndex}" class="form-control mb-2" rows="2" placeholder="Nhập trả lời dành cho sinh viên..."></textarea>
                                    <div class="text-end mt-2">
                                        <button class="btn btn-sm text-white fw-bold" style="background: var(--accent-red);" onclick="sendThongBaoAdminReply(${rowIndex})" id="tb-btnAdminSubmit-${rowIndex}">
                                            <i class="fa-solid fa-reply me-1"></i> Đăng câu trả lời
                                        </button>
                                    </div>
                                </div>`; 
                        }
                        
                        html += `</div></div>`; 
                    }
                });
                
                if (commentCount === 0) {
                    html = '<div class="text-center text-muted small py-4 bg-light rounded border border-primary-subtle" style="border-style: dashed !important;"><i class="fa-regular fa-comments fs-3 mb-2 opacity-50"></i><br>Chưa có bình luận nào cho thông báo này.<br>Bạn hãy là người đầu tiên nhé!</div>';
                }
                container.html(html);
                
                if (window.Prism) Prism.highlightAllUnder(document.getElementById('tbCommentHistory'));
                if (typeof applyKaTeX === 'function') applyKaTeX('tbCommentHistory');
            },
            error: function() {
                container.html('<div class="text-danger small text-center py-3 bg-white rounded border"><i class="fa-solid fa-triangle-exclamation"></i> Lỗi tải lịch sử bình luận!</div>');
            }
        });
    });
};
                    window.copyTBLink = function(url) {
                        navigator.clipboard.writeText(url).then(() => {
                            alert("Đã sao chép liên kết thông báo thành công!");
                        });
                    };

                    window.searchThongBao = function() {
                        let keyword = $('#tbSearchInput').val().toLowerCase().trim();
                        $('.tb-list-item').each(function() {
                            let textContent = $(this).text().toLowerCase();
                            if (textContent.includes(keyword)) {
                                $(this).removeClass('d-none');
                            } else {
                                $(this).addClass('d-none');
                            }
                        });

                        ['HocThuat', 'RenLuyen'].forEach(type => {
                            let visibleCount = $(`#tbItems${type} .tb-list-item:not(.d-none)`).length;
                            if (visibleCount === 0 && keyword !== '') {
                                $(`#tbSection${type}`).addClass('d-none');
                            } else {
                                $(`#tbSection${type}`).removeClass('d-none');
                            }
                        });
                    };

                    window.tbDetailFunctionsInjected = true;
                }

               // Tự động kiểm tra trên URL xem có đang mở link chia sẻ không
                let urlParamsTemp = new URLSearchParams(window.location.search);
                // Nếu là Khách HOẶC đang mở link trực tiếp -> Giấu ngay bảng danh sách
                let hideMainClass = ((currentUser && currentUser.isGuest) || urlParamsTemp.get('tb')) ? 'd-none' : '';

                let customViewHtml = `
                <div class="row g-4 mt-2 mb-4">
                    <div class="col-12 ${hideMainClass}" id="tbMainView" ${hideMainClass ? 'style="display: none !important;"' : ''}>
                        ${mainHtml}
                    </div>
                    <div class="col-12">
                        ${detailHtml}
                    </div>
                </div>
                `;

                if ($('#customViewWrapper').length === 0) {
    $('#tableWrapper').before('<div id="customViewWrapper" class="w-100"></div>');
}
$('#customViewWrapper').html(customViewHtml).removeClass('d-none'); // Nhớ xóa class d-none ở đây

// Bật các khu vực lên và đổ dữ liệu HTML vào
// Bật các khu vực lên và đổ dữ liệu HTML vào (Hiển thị dạng lưới Grid chia cột)
if (heThongItemsHtml === '') {
    $('#tbItemsHeThong').addClass('d-none').html('');
} else {
    $('#tbItemsHeThong').removeClass('d-none').html(`<div class="row g-3">${heThongItemsHtml}</div>`);
}
renderThongBaoPage('HocThuat', 1);
renderThongBaoPage('RenLuyen', 1);
renderDeadlinesOnNoticePage();
initNoticePublicChat();
applyKaTeX('customViewWrapper');
$('#loadingStatus').addClass('d-none');
let urlTb = urlParamsTemp.get('tb');
                    if (urlTb) {
                        let cleanTb = urlTb.trim().toUpperCase();
                        let foundIndex = -1;
                        for (let i = 0; i < detailData.length; i++) {
                            if (detailData[i] && detailData[i].tbCode && detailData[i].tbCode.toUpperCase() === cleanTb) {
                                foundIndex = i;
                                break;
                            }
                        }
                        if (foundIndex !== -1) {
                            setTimeout(() => viewThongBaoDetail(foundIndex), 50);
                        } else {
                            $('#tbMainView').removeClass('d-none').attr('style', '');
                            resetUrlToDefault();
                        }
                    }
                    // =====================================
                    
                    return;

};

function extractDeadline(text) {
    if (!text) return null;
    // Tìm kiếm chuỗi "Hết hạn lúc HH:MM Ngày DD/MM/YYYY" (Có thể khuyết giờ)
let match = text.match(/(?:Hết hạn|DEADLINE\s*=\s*)(?:lúc\s*)?(\d{1,2}:\d{2})?\s*(?:Ng(?:à|&agrave;)y\s*)?(\d{1,2}\/\d{1,2}\/(\d{2,4}))/i);
    if (match) {
        let timeStr = match[1] || "23:59"; // Mặc định 23:59 nếu thầy cô không ghi giờ
        let dateStr = match[2];
        let [day, month, year] = dateStr.split('/');
        let [hour, minute] = timeStr.split(':');
        return new Date(year, month - 1, day, hour, minute, 0).getTime();
    }
    return null;
}

// Chạy vòng lặp mỗi 1 giây để cập nhật toàn bộ các đồng hồ đếm ngược trên giao diện
// Chạy vòng lặp mỗi 1 giây để cập nhật toàn bộ các đồng hồ đếm ngược trên giao diện
setInterval(function() {
    let now = new Date().getTime();
    $('.tb-countdown').each(function() {
        let deadline = parseInt($(this).attr('data-deadline'));
        if (!deadline) return;
        
        let distance = deadline - now;
        if (distance < 0) {
            // =====================================
            // ĐÃ QUA DEADLINE
            // =====================================
            if ($(this).hasClass('tb-countdown-list')) {
                // NẾU LÀ ĐỒNG HỒ Ở BÊN NGOÀI DANH SÁCH -> ẨN ĐI
                $(this).hide(); 
            } else {
                // NẾU LÀ ĐỒNG HỒ TRONG CHI TIẾT -> HIỂN THỊ CHỮ ĐÃ HẾT HẠN
                $(this).html('<i class="fa-solid fa-circle-exclamation me-1"></i> Đã hết hạn');
                $(this).removeClass('active-timer').addClass('expired-timer');
                $(this).show(); // Đảm bảo luôn hiển thị
            }
        } else {
            // =====================================
            // CHƯA HẾT HẠN (VẪN CÒN THỜI GIAN)
            // =====================================
            let days = Math.floor(distance / (1000 * 60 * 60 * 24));
            let hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            let minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            let seconds = Math.floor((distance % (1000 * 60)) / 1000);
            
            let timeText = `Còn lại: `;
            if(days > 0) timeText += `${days} ngày `;
            timeText += `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            
            $(this).html(`<i class="fa-solid fa-stopwatch fa-shake me-1"></i> ${timeText}`);
            $(this).addClass('active-timer').removeClass('expired-timer');
            $(this).show(); // Đảm bảo hiển thị nếu trước đó bị ẩn
        }
    });
}, 1000);

// HÀM TẢI VÀ RENDER DEADLINE TẠI TRANG THÔNG BÁO (ĐÃ NÂNG CẤP ĐỒNG BỘ TKB)
function fetchAndRenderDeadlinesForNotice() {
    if (!currentUser || !currentUser.mssv) return;

    // Tải song song cả Deadline và TKB để trang Thông báo có đủ dữ liệu quét Kỳ thi
    let reqDeadline = $.ajax({
        url: SCRIPT_URL + "?action=getDeadlinesUser&mssv=" + currentUser.mssv + "&_=" + new Date().getTime(),
        method: "GET",
        dataType: "json",
        cache: false
    });

    let reqTKB = $.ajax({
        url: SCRIPT_URL + "?action=getTKBUser&mssv=" + currentUser.mssv + "&_=" + new Date().getTime(),
        method: "GET",
        dataType: "json",
        cache: false
    });

    // Xử lý khi cả 2 dữ liệu đã được tải về
    $.when(reqDeadline, reqTKB).done(function(resDeadline, resTKB) {
        let dataDL = resDeadline[0] || [];
        let dataTKB = resTKB[0] || [];

        // 1. Phân giải dữ liệu Deadline
        globalDeadlineData = dataDL.map(r => ({
            title: r[1], duration: r[2], tag: r[3], icon: r[4], emoji: r[5],
            dateStart: r[6] || "", dateEnd: r[7] || "", 
            sheetRowIndex: r[8]
        }));

        // 2. Phân giải dữ liệu TKB để nạp vào globalTkbData (không gây nhiễu giao diện Lịch học)
        globalTkbData = dataTKB.map((row) => {
            let lastElement = row.pop(); 
            let actualRowIndex = -1;
            let isSystemFlag = false;

            if (typeof lastElement === 'string' && lastElement.startsWith('SYS_')) {
                isSystemFlag = true;
                actualRowIndex = lastElement; 
            } else {
                actualRowIndex = parseInt(lastElement) || -1;
            }

            let extractedClassId = row[12] || ""; 
            let hinhThucRaw = row[4] || "";
            
            if (!extractedClassId && hinhThucRaw.includes("#")) {
                let match = hinhThucRaw.match(/#([a-zA-Z0-9_]+)/);
                if (match) {
                    extractedClassId = match[1];
                    hinhThucRaw = hinhThucRaw.replace(match[0], '').trim();
                    row[4] = hinhThucRaw; 
                }
            }

            if (isSystemFlag && !extractedClassId) {
                let parts = actualRowIndex.split('_'); 
                if (parts.length >= 2) {
                    extractedClassId = parts[1]; 
                }
            }

            return {
                thu: parseInt(row[0]) || 0, tietBd: parseInt(row[1]) || 0, soTiet: parseInt(row[2]) || 1,
                thoiGian: row[3] || "", hinhThuc: row[4] || "", mon: row[5] || "", phong: row[6] || "",
                gv: row[7] || "", color: row[8] || "#e0f2fe", ngayBatDau: row[9] || "", ngayKetThuc: row[10] || "",
                ngayNgoaiLe: row[11] || "", classId: extractedClassId, sheetRowIndex: actualRowIndex, isSystem: isSystemFlag
            };
        }).filter(c => (c.thu >= 2 && c.thu <= 8 && c.tietBd >= 1) || (c.hinhThuc || '').toUpperCase().includes('VLE'));

        // 3. Render ngay thẻ Deadline và Kỳ thi lên giao diện Thông báo
        renderDeadlinesOnNoticePage();
        
    }).fail(function() {
        console.error("Lỗi khi kết nối tải dữ liệu TKB hoặc Deadline.");
    });
}

function renderDeadlinesOnNoticePage() {
    let completedList = [];
    if (currentUser && currentUser.mssv) {
        // [FIX CHỐNG SẬP TRẮNG MÀN HÌNH] Bảo vệ JSON.parse
        try {
            let savedStr = localStorage.getItem('completed_deadlines_' + currentUser.mssv);
            completedList = savedStr ? JSON.parse(savedStr) : [];
            if (!Array.isArray(completedList)) completedList = [];
        } catch(e) {
            completedList = [];
        }
    }

    let nowTime = new Date().setHours(0, 0, 0, 0);
    const getTimeFast = (dateStr) => { 
        if (!dateStr || dateStr.trim() === "") return null; 
        let parts = dateStr.split('/'); 
        if (parts.length === 3) return new Date(parts[2], parts[1] - 1, parts[0]).getTime(); 
        return null; 
    };

    let deadlineHtml = '';

    // 1. RENDER DEADLINE BÌNH THƯỜNG
    if (typeof globalDeadlineData !== 'undefined' && globalDeadlineData.length > 0) {
        globalDeadlineData.forEach(d => {
            let dlKey = getDlKey(d);
            let isDone = completedList.includes(dlKey);
            if (isDone) return; 

            let startT = getTimeFast(d.dateStart) || 0;
            let endT = getTimeFast(d.dateEnd) || startT;
            let isHappeningNow = (nowTime >= startT && nowTime <= endT);

            if (isHappeningNow) {
                let urlRegex = /(https?:\/\/[^\s]+)/g;
                let cleanTitle = d.title ? d.title.replace(urlRegex, '').trim() : 'Nhiệm vụ';
                let emoji = d.emoji || '📌';

                deadlineHtml += `
                <div class="mini-dl-capsule mb-2" onclick="jumpToTKBFromNotice('${d.dateStart}', 'dl-card-${dlKey}')" title="Nhấn để xem Lịch học tuần này">
                    <div class="d-flex align-items-center justify-content-between gap-2 px-3 py-2">
                       <div class="d-flex align-items-center gap-2 overflow-hidden">
                            <span class="mini-dl-emoji align-self-start mt-1">${emoji}</span>
                            <div class="text-wrap" style="word-break: break-word;">
                                <span class="fw-bold mini-dl-title">${cleanTitle}</span>
                                <small class="mini-dl-time ms-2 d-inline-block mt-1 mb-1"><i class="fa-regular fa-clock me-1"></i>${d.duration || d.dateStart}</small>
                            </div>
                        </div>
                        <button class="btn btn-sm btn-mini-done flex-shrink-0" onclick="quickMarkDone('${dlKey}', event)" title="Đánh dấu đã hoàn thành">
                            <i class="fa-solid fa-check me-1"></i>Xong
                        </button>
                    </div>
                </div>`;
            }
        });
    }

    // 2. TÍCH HỢP QUÉT CÁC KỲ THI TRONG THỜI KHÓA BIỂU
    if (typeof globalTkbData !== 'undefined' && globalTkbData.length > 0) {
        globalTkbData.forEach(c => {
            let isExam = /(Kiểm tra Giữa học phần|Kiểm tra Quá trình|Kiểm tra Kết thúc học phần)/i.test(c.mon);
            
            if (isExam && c.ngayBatDau) {
                let startRange = getTimeFast(c.ngayBatDau);
                let endRange = getTimeFast(c.ngayKetThuc) || startRange;
                let skipDates = (c.ngayNgoaiLe || "").split(',').map(x => x.trim());
                let targetDayOfWeek = c.thu === 8 ? 0 : c.thu - 1;
                
                let curDate = new Date(Math.max(nowTime, startRange));
                let maxFutureDate = new Date(nowTime + 5 * 24 * 60 * 60 * 1000);
                let lastDate = new Date(Math.min(maxFutureDate.getTime(), endRange));
                
                while (curDate <= lastDate) {
                    if (curDate.getDay() === targetDayOfWeek) {
                        let pad = (n) => String(n).padStart(2, '0');
                        let dateStr = pad(curDate.getDate()) + '/' + pad(curDate.getMonth() + 1) + '/' + curDate.getFullYear();
                        
                        if (!skipDates.includes(dateStr)) {
                            let diffDays = Math.round((curDate.getTime() - nowTime) / (1000 * 60 * 60 * 24));
                            let timeText = diffDays === 0 ? "Hôm nay" : `Còn ${diffDays} ngày`;
                            
                            deadlineHtml += `
                           <div class="mini-dl-capsule mb-2" onclick="jumpToTKBFromNotice('${dateStr}', 'tkb-card-${c.sheetRowIndex}')" title="Nhấn để xem chi tiết trên Lịch">
                                <div class="d-flex align-items-center justify-content-between gap-2 px-3 py-2" style="border-left: 4px solid #ef4444; background-color: #fef2f2;">
                                   <div class="d-flex align-items-center gap-2 overflow-hidden">
                                        <span class="mini-dl-emoji align-self-start mt-1">✍️</span>
                                        <div class="text-wrap" style="word-break: break-word;">
                                            <span class="fw-bold mini-dl-title text-danger">${c.mon}</span>
                                            <small class="mini-dl-time ms-2 d-inline-block mt-1 mb-1 text-danger">
                                                <i class="fa-solid fa-clock fa-shake me-1"></i>Sắp diễn ra: ${dateStr} (${timeText})
                                            </small>
                                        </div>
                                    </div>
                                </div>
                            </div>`;
                        }
                    }
                    curDate.setDate(curDate.getDate() + 1);
                }
            }
        });
    }

    if (deadlineHtml !== '') {
        $('#tbItemsHeThong .mini-dl-capsule').remove();
        $('#tbItemsHeThong').removeClass('d-none').prepend(deadlineHtml);
    }
}

window.jumpToTKBFromNotice = function(dateStartStr, targetId) {
    // 1. Chuyển giao diện sang tab Lịch học
    loadTKBView();

    // 2. Tính toán để nhảy tới tuần chứa Deadline/Sự kiện
    if (dateStartStr) {
        let targetDate = parseDateString(dateStartStr);
        if (targetDate && typeof globalConfigHK !== 'undefined') {
            let targetTime = targetDate.getTime();
            let foundWeekTime = null;

            for (let conf of globalConfigHK) {
                let sDate = parseDateString(conf[2]); 
                let numWeeks = parseInt(conf[3]); 
                let breakWeeks = (conf[4] || "").split(',').map(w => parseInt(w.trim())).filter(w => !isNaN(w));
                
                if (sDate && numWeeks) {
                    let startMon = getMondayOfDate(sDate);
                    let acadWk = 1, calWk = 1;
                    while (acadWk <= numWeeks && calWk <= 52) {
                        let m = new Date(startMon); m.setDate(m.getDate() + ((calWk - 1) * 7));
                        let nextM = new Date(m); nextM.setDate(nextM.getDate() + 7);
                        
                        if (targetTime >= m.getTime() && targetTime < nextM.getTime()) {
                            $('#namHocSelect').val(conf[0]); onNamHocChange(); 
                            $('#hocKySelect').val(conf[1]); onHocKyChange(); 
                            $('#weekSelect').val(m.getTime().toString()); onWeekChange();
                            foundWeekTime = true; break;
                        }
                        if (!breakWeeks.includes(calWk)) acadWk++;
                        calWk++;
                    }
                    if (foundWeekTime) break;
                }
            }
        }
    }
    
   // 3. TỎA SÁNG VÀ CUỘN MƯỢT (Dùng jQuery hỗ trợ đa chiều)
    if (targetId) {
        let retryCount = 0;
        let checkExistInterval = setInterval(() => {
            let targetElement = $('#' + targetId);
            
            if (targetElement.length > 0) {
                clearInterval(checkExistInterval); // Tìm thấy thì hủy vòng lặp
                
                // 3.1 Cuộn dọc toàn trang (Trừ hao 120px thanh Header)
                $('html, body').animate({
                    scrollTop: targetElement.offset().top - 120
                }, 600);

                // 3.2 Cuộn ngang bảng TKB (Dành riêng cho màn hình điện thoại)
                let tableBox = $('.table-box');
                if (tableBox.length > 0 && targetId.includes('tkb-card')) {
                    let scrollLeftPos = targetElement.offset().left - tableBox.offset().left + tableBox.scrollLeft() - 30;
                    tableBox.animate({ scrollLeft: scrollLeftPos }, 600);
                }

                // 3.3 Hiệu ứng tỏa sáng Đỏ Hồng rực rỡ
                let originalBg = targetElement.css('background-color');
                let originalBoxShadow = targetElement.css('box-shadow');
                let originalBorder = targetElement.css('border');

                targetElement.css({
                    'transition': 'all 0.5s ease',
                    'background-color': '#ffe4e6', 
                    'border': '3px solid #e61d4a',
                    'box-shadow': '0 0 20px rgba(230, 29, 74, 0.8), inset 0 0 15px rgba(230, 29, 74, 0.3)',
                    'z-index': '99'
                });

                // 3.4 Trả về bình thường sau 3.5 giây
                setTimeout(() => {
                    targetElement.css({
                        'background-color': originalBg,
                        'border': originalBorder,
                        'box-shadow': originalBoxShadow,
                        'z-index': '1'
                    });
                }, 3500);
            }
            retryCount++;
            // Dừng vòng lặp sau khoảng 4 giây (200ms * 20) nếu mạng quá chậm hoặc không có dữ liệu
            if (retryCount > 20) clearInterval(checkExistInterval); 
        }, 200);
    }
};

// HÀM TẠO KHÓA CỐ ĐỊNH ĐỂ CHỐNG LỖI NHẢY DỮ LIỆU KHI XÓA DÒNG
function getDlKey(item) {
    // Nếu là dữ liệu hệ thống (có chữ SYS_) thì bản thân nó đã cố định
    if (item.isSystem || String(item.sheetRowIndex).startsWith('SYS_')) {
        return String(item.sheetRowIndex);
    }
    // Lấy tiêu đề và ngày (hỗ trợ cả format của TKB và Deadline)
    let rawTitle = item.title || item.mon || ""; 
    let rawDate = item.dateStart || item.ngayBatDau || "";
    let rawStr = rawTitle + "_" + rawDate;
    
    // Xóa bỏ mọi ký tự đặc biệt, chỉ giữ lại chữ và số
    let key = rawStr.replace(/[^a-zA-Z0-9]/g, '');
    return key ? "DL_" + key : String(item.sheetRowIndex);
}

// HÀM ĐÁNH DẤU XONG NHANH NGAY TẠI TRANG THÔNG BÁO
function quickMarkDone(sheetRowIndex, event) {
    event.stopPropagation();
    
    // 1. Lưu trạng thái hoàn thành vào hệ thống
    toggleDeadlineComplete(sheetRowIndex, event);
    
    // 2. Tìm đúng thẻ capsule chứa nút bấm này và làm hiệu ứng ẩn liền lập tức
    let capsule = $(event.target).closest('.mini-dl-capsule');
    if (capsule.length) {
        capsule.fadeOut(300, function() {
            $(this).remove(); // Xóa khỏi DOM sau khi ẩn
            
            // Nếu không còn deadline nào thì ẩn luôn khung chứa hệ thống (nếu trống)
            if ($('#tbItemsHeThong .mini-dl-capsule').length === 0 && $('#tbItemsHeThong').children(':visible').length === 0) {
                $('#tbItemsHeThong').addClass('d-none');
            }
        });
    } else {
        renderDeadlinesOnNoticePage();
		
    }
}

// --- BỘ CÔNG CỤ HỖ TRỢ ADMIN TẠO DEADLINE (CÓ NHẬP TAY + CHỌN LỊCH) ---
window.insertDeadlineTag = function(targetCol, btnEl, event) {
    if (event) event.preventDefault();
    
    // Xóa popup cũ nếu nhấn lại nút
    let existingPicker = $(btnEl).next('.quick-dl-picker');
    if (existingPicker.length) {
        existingPicker.remove();
        return;
    }
    
    $('.quick-dl-picker').remove(); // Đóng các popup ở ô khác (nếu có)
    
    // Render khung Popup thông minh (Có 2 tùy chọn nhập)
    let pickerHtml = `
        <div class="quick-dl-picker mt-2 p-3 border rounded bg-white shadow-lg" style="position: absolute; z-index: 9999; border: 2px solid var(--primary-color) !important; width: 300px;">
            <label class="small fw-bold text-muted mb-1"><i class="fa-solid fa-keyboard me-1"></i> Nhập thủ công:</label>
            <input type="text" class="form-control form-control-sm mb-3 manual-dl" placeholder="VD: 23:59 01/01/2026">
            
            <label class="small fw-bold text-muted mb-1"><i class="fa-regular fa-calendar-days me-1"></i> Hoặc chọn từ lịch:</label>
            <input type="datetime-local" class="form-control form-control-sm mb-3 picker-dl" style="cursor: pointer;">
            
            <div class="d-flex justify-content-end gap-2">
                <button type="button" class="btn btn-sm btn-light border fw-bold" onclick="$(this).closest('.quick-dl-picker').remove()">Hủy</button>
                <button type="button" class="btn btn-sm text-white fw-bold" style="background: var(--primary-color);" onclick="applyQuickDeadline('${targetCol}', this, event)">Chèn ngay</button>
            </div>
        </div>
    `;
    $(btnEl).after(pickerHtml);
};

window.applyQuickDeadline = function(targetCol, applyBtn, event) {
    if (event) event.preventDefault();
    let pickerDiv = $(applyBtn).closest('.quick-dl-picker');
    
    let manualVal = pickerDiv.find('.manual-dl').val().trim();
    let dtVal = pickerDiv.find('.picker-dl').val();
    
    let str = "";
    
    // Ưu tiên lấy ô Nhập tay nếu có dữ liệu, không thì lấy ô Chọn lịch
    if (manualVal) {
        str = `DEADLINE = ${manualVal}`;
    } else if (dtVal) {
        let d = new Date(dtVal);
        let pad = n => String(n).padStart(2, '0');
        str = `DEADLINE = ${pad(d.getHours())}:${pad(d.getMinutes())} ${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()}`;
    } else {
        alert("Vui lòng nhập tay hoặc chọn ngày giờ từ lịch!");
        return;
    }
    
    // Tìm ô Input/Textarea gốc nằm dưới cái Label
    let actualInput = pickerDiv.closest('label').nextAll('textarea, input').first();
    let inputId = actualInput.attr('id');
    
    if (targetCol === 'c3') {
        // Cột Nội dung (Xử lý chèn vào khung soạn thảo nâng cao TinyMCE)
        if (tinymce.get(inputId)) {
            let currentContent = tinymce.get(inputId).getContent();
            tinymce.get(inputId).setContent(currentContent + `<p><strong>${str}</strong></p>`);
        } else {
            let currentVal = actualInput.val();
            actualInput.val(currentVal + (currentVal ? "\n" : "") + str);
        }
    } else {
        // Cột Ghi chú (Ô input bình thường)
        let currentVal = actualInput.val();
        actualInput.val(currentVal + (currentVal ? " | " : "") + str);
    }
    
    pickerDiv.remove(); // Chèn xong tự động tắt popup
};

window.copyTBLink = function(url) {
    navigator.clipboard.writeText(url).then(() => {
        alert("Đã sao chép đường link thông báo thành công!");
    });
};

function generateThongBaoID(rowIndex, totalRows, isRenLuyen) {
    let yearPrefix = new Date().getFullYear().toString().slice(-2); // Lấy "26" cho năm 2026
    let typePrefix = isRenLuyen ? "RL" : "HT"; // Rèn luyện = RL, Học thuật/Hệ thống = HT
    
    // Tính số thứ tự đếm từ dưới lên: Hàng dưới cùng (rowIndex lớn nhất) sẽ mang số 1
    let orderNumber = totalRows - rowIndex; 
    let numberFormatted = String(orderNumber).padStart(4, '0');
    
    return `${yearPrefix}${typePrefix}${numberFormatted}`; // VD: 26HT0001, 26RL0001
}

// HÀM MỞ BẢNG ĐĂNG THÔNG BÁO CHO SINH VIÊN & ADMIN
window.openStudentAddTbModal = function() {
    if (!currentUser || currentUser.isGuest) {
        alert("Vui lòng đăng nhập để có thể đăng thông báo!");
        return;
    }
    
    let isSystemAdmin = currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008");
    let categorySelect = $('#stuTbCategory');
    
    // Đổi giao diện hiển thị tùy theo quyền của tài khoản
    if (isSystemAdmin) {
        $('#studentAddThongBaoModal .modal-title').html('<i class="fa-solid fa-pen-nib me-2"></i>Đăng Thông Báo Mới');
        $('#studentAddThongBaoModal .alert-success').html('<i class="fa-solid fa-circle-check me-1"></i> Bài viết của Admin sẽ được hiển thị công khai ngay lập tức trên hệ thống.');
        $('#btnSubmitStuTb').html('<i class="fa-solid fa-paper-plane me-1"></i> Đăng công khai');
        
        // --- THÊM PHÂN LOẠI "HỆ THỐNG" ĐỘC QUYỀN CHO ADMIN ---
        categorySelect.html(`
            <option value="Hệ thống">Thông báo Hệ thống</option>
            <option value="Học thuật">Học thuật & NCKH</option>
            <option value="Rèn luyện">Hoạt động Rèn luyện</option>
        `);
        categorySelect.val('Hệ thống'); // Mặc định chọn Hệ thống cho Admin
    } else {
        $('#studentAddThongBaoModal .modal-title').html('<i class="fa-solid fa-pen-nib me-2"></i>Đăng Thông Báo Mới (Chờ duyệt)');
        $('#studentAddThongBaoModal .alert-success').html('<i class="fa-solid fa-circle-info me-1"></i> Bài viết của bạn sẽ được hiển thị cho tất cả sinh viên sau khi Ban quản trị phê duyệt.');
        $('#btnSubmitStuTb').html('<i class="fa-solid fa-paper-plane me-1"></i> Gửi phê duyệt');
        
        // --- ẨN "HỆ THỐNG" ĐỐI VỚI SINH VIÊN THƯỜNG ---
        categorySelect.html(`
            <option value="Học thuật">Học thuật & NCKH</option>
            <option value="Rèn luyện">Hoạt động Rèn luyện</option>
        `);
        categorySelect.val('Học thuật'); // Mặc định chọn Học thuật cho Sinh viên
    }
    
    // Reset Form
    $('#stuTbTitle, #stuTbLink, #stuTbDeadline').val('');
    
    if (tinymce.get('studentTbContent')) {
        tinymce.get('studentTbContent').setContent('');
    } else {
        $('#studentTbContent').val('');
    }
    $('#studentAddThongBaoModal').modal('show');
};

// HÀM XỬ LÝ ĐẨY BÀI VIẾT LÊN SERVER
window.submitStudentThongBao = function() {
    let title = $('#stuTbTitle').val().trim();
    let category = $('#stuTbCategory').val();
    let link = $('#stuTbLink').val().trim();
    let deadline = $('#stuTbDeadline').val();
    let content = tinymce.get('studentTbContent') ? tinymce.get('studentTbContent').getContent().trim() : $('#studentTbContent').val().trim();
    
    if (!title || !content) {
        alert("Vui lòng nhập đầy đủ tiêu đề và nội dung chi tiết!");
        return;
    }
    
    let pad = (n) => String(n).padStart(2, '0');
    
    // Tạo chuỗi đếm ngược Deadline chèn vào Nội dung Cột 3
    let deadlineStr = "";
    if (deadline) {
        let d = new Date(deadline);
        deadlineStr = `<br><p><strong>DEADLINE=${pad(d.getHours())}:${pad(d.getMinutes())} ${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()}</strong></p>`;
    }
    
    // Ghép Nội dung + Deadline đếm ngược + Thẻ nhận diện Tác giả (Để hệ thống tự dịch)
    let signedContent = content + deadlineStr + ` [POSTER:${currentUser.mssv}|${currentUser.name}]`;

    // Admin đăng bài sẽ gán cờ "NEW" (Công khai luôn), Sinh viên gán "PENDING"
    let isSystemAdmin = currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008");
    let c1 = isSystemAdmin ? "NEW" : "PENDING"; 
    
    let c2 = title;
    let c3 = signedContent; 
    
    // Ngày giờ đăng
    let now = new Date();
    let c4 = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    let c5 = ""; 
    let c6 = link;
    let c7 = category; 

    let btn = $('#btnSubmitStuTb');
    let originalBtnHtml = btn.html(); 
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i> Đang xử lý...').prop('disabled', true);
    
    postToGAS({
        action: "insertSheetRowAfter",
        sheetName: "Thông báo",
        rowIndex: 1, 
        col1: c1, col2: c2, col3: c3, col4: c4, col5: c5, col6: c6, col7: c7
    }, function(res) {
        if (isSystemAdmin) {
            alert("Đã đăng thông báo thành công và được công khai trên hệ thống!");
        } else {
            alert("Đã gửi thông báo thành công! Vui lòng chờ Admin phê duyệt để hiển thị công khai.");
        }
        
        $('#studentAddThongBaoModal').modal('hide');
        btn.html(originalBtnHtml).prop('disabled', false);
        
        // --- SỬA Ở ĐÂY: XÓA CACHE VÀ LOAD LẠI ĐÚNG GIAO DIỆN ---
        // 1. Xóa cache của trang Thông báo để ép tải dữ liệu mới từ Server
        if (window.boNhoDemHocPhan && window.boNhoDemHocPhan["Thông báo"]) {
            delete window.boNhoDemHocPhan["Thông báo"];
            sessionStorage.setItem('boNhoDemHocPhan_Cache', JSON.stringify(window.boNhoDemHocPhan));
        }
        
        // 2. Chuyển giao diện về trang Thông báo (Kèm ID của nút bấm để Sidebar sáng màu)
        loadDataByHocPhan("Thông báo", document.getElementById('btnNavThongBao'));
        
    }, function() {
        alert("Lỗi kết nối máy chủ! Vui lòng thử lại.");
        btn.html(originalBtnHtml).prop('disabled', false);
    });
};

// ==========================================
// HÀM DUYỆT BÀI NHANH DÀNH CHO ADMIN
// ==========================================
window.approveThongBao = function(sheetRowIndex, btnEle) {
    if (!confirm("Bạn có chắc chắn muốn duyệt và công khai bài viết này cho tất cả sinh viên?")) return;
    
    let btn = $(btnEle);
    let originalHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang duyệt...').prop('disabled', true);
    
    // Truy xuất dữ liệu gốc của hàng để không bị mất khi gửi API
    let dataRow = window.currentSubjectData[sheetRowIndex - 1];
    if (!dataRow) {
        alert("Lỗi dữ liệu, không thể duyệt!");
        btn.html(originalHtml).prop('disabled', false);
        return;
    }
    
    // Gọi API sửa dòng để đổi Cột 1 (PENDING) thành NEW
    postToGAS({ 
        action: "editSheetRow", 
        sheetName: "Thông báo", 
        rowIndex: sheetRowIndex, 
        col1: "NEW", // Đánh dấu là bài MỚI sau khi duyệt
        col2: dataRow[1] || '', 
        col3: dataRow[2] || '', 
        col4: dataRow[3] || '', 
        col5: dataRow[4] || '', 
        col6: dataRow[5] || '', 
        col7: dataRow[6] || '' 
    }, res => { 
        alert("Đã duyệt bài thành công! Bài viết hiện đã được hiển thị công khai."); 
        loadDataByHocPhan("Thông báo"); 
    }, err => {
        alert("Lỗi kết nối máy chủ! Vui lòng thử lại.");
        btn.html(originalHtml).prop('disabled', false);
    });
};

$(document).ready(function() {
    // 1. Lắng nghe Tiêu đề thông báo
    $('#stuTbTitle').on('input', function() {
        let titleVal = $(this).val().trim();
        $('#previewTitle').text(titleVal !== '' ? titleVal : '[Tiêu đề sẽ hiển thị ở đây]');
    });

    // 2. Lắng nghe Nội dung TinyMCE
    setTimeout(function() {
        let editor = tinymce.get('studentTbContent'); // Bắt đúng ID của Modal Sinh viên đăng thông báo
        if (editor) {
            editor.on('input keyup change', function() {
                let contentHTML = editor.getContent();
                
                if (!contentHTML.trim()) {
                    $('#previewContent').html('[Nội dung bài đăng sẽ hiển thị ở đây]');
                    return;
                }
                
                let processedContent = contentHTML;
                if (!/(<p>|<table>|<br>|<br\s*\/?>)/i.test(processedContent)) {
                    processedContent = processedContent.replace(/\n/g, '<br>');
                }

                $('#previewContent').html(processedContent);
                
                if (typeof applyKaTeX === 'function') {
                    applyKaTeX('previewContent');
                }
            });
        }
    }, 2000); 
});
