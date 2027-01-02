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

// Hàm gửi phản hồi tiếp (Dành cho Sinh viên trong phần Thông báo — có đính kèm tệp/ảnh)
window.sendThongBaoReplyChain = async function(rowIndex) {
    let slotKey = 'tb_sv_' + rowIndex;
    let replyText = $(`#tb-txtReply-${rowIndex}`).val().trim();
    let hasFiles = (window.qaSlotFiles && window.qaSlotFiles[slotKey] && window.qaSlotFiles[slotKey].length > 0);
    if (!replyText && !hasFiles) {
        alert("Vui lòng nhập nội dung phản hồi hoặc đính kèm tệp!");
        return;
    }

    let studentMssv = currentUser ? currentUser.mssv : "Ẩn danh";
    let now = new Date();
    let pad = (n) => String(n).padStart(2, '0');
    let timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())} ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;

    let btn = $(`#tb-btnSendReply-${rowIndex}`);
    let originalHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi...').prop('disabled', true);

    try {
        let upRes = (typeof uploadQaSlotFiles === 'function')
            ? await uploadQaSlotFiles(slotKey, studentMssv, (cur, total) => {
                btn.html(`<i class="fa-solid fa-spinner fa-spin"></i> Tải tệp ${cur}/${total}...`);
            })
            : { filesTag: '' };

        let combinedBody = [replyText, upRes.filesTag].filter(Boolean).join('\n\n');
        let formattedReply = studentMssv + ":::" + timeStr + ":::" + combinedBody;

        postToGAS({ action: "replyToAdmin", rowIndex: rowIndex, replyText: formattedReply }, function(response) {
            alert(response);
            if (typeof clearQaSlotFiles === 'function') clearQaSlotFiles(slotKey);

            let tbCode = window.currentViewingTbCode || new URLSearchParams(window.location.search).get('tb');
            if (tbCode) loadThongBaoComments(tbCode);

            if (typeof loadQAData === 'function') loadQAData();
            if (typeof checkNewQA === 'function') checkNewQA();
        }, function() {
            alert("Lỗi khi gửi phản hồi.");
            btn.html(originalHtml).prop('disabled', false);
        });
    } catch (err) {
        alert(err.message || "Lỗi khi tải tệp đính kèm!");
        btn.html(originalHtml).prop('disabled', false);
    }
};

// Hàm gửi phản hồi tiếp (Dành cho Admin trong phần Thông báo — có đính kèm tệp/ảnh)
window.sendThongBaoAdminReply = async function(rowIndex) {
    let slotKey = 'tb_admin_' + rowIndex;
    let replyText = $(`#tb-txtAdminReply-${rowIndex}`).val().trim();
    let hasFiles = (window.qaSlotFiles && window.qaSlotFiles[slotKey] && window.qaSlotFiles[slotKey].length > 0);
    if (!replyText && !hasFiles) {
        alert("Vui lòng nhập nội dung trả lời hoặc đính kèm tệp!");
        return;
    }

    let btn = $(`#tb-btnAdminSubmit-${rowIndex}`);
    let originalHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý...').prop('disabled', true);

    try {
        let adminMssv = currentUser ? currentUser.mssv : "ADMIN";
        let upRes = (typeof uploadQaSlotFiles === 'function')
            ? await uploadQaSlotFiles(slotKey, adminMssv, (cur, total) => {
                btn.html(`<i class="fa-solid fa-spinner fa-spin"></i> Tải tệp ${cur}/${total}...`);
            })
            : { filesTag: '' };

        let combinedBody = [replyText, upRes.filesTag].filter(Boolean).join('\n\n');

        postToGAS({ action: "adminReplyQuestion", rowIndex: rowIndex, replyText: combinedBody }, function(response) {
            alert(response);
            if (typeof clearQaSlotFiles === 'function') clearQaSlotFiles(slotKey);

            let tbCode = window.currentViewingTbCode || new URLSearchParams(window.location.search).get('tb');
            if (tbCode) loadThongBaoComments(tbCode);

            if (typeof loadQAData === 'function') loadQAData();
            if (typeof checkNewQA === 'function') checkNewQA();
        }, function() {
            alert("Lỗi khi gửi trả lời.");
            btn.html(originalHtml).prop('disabled', false);
        });
    } catch (err) {
        alert(err.message || "Lỗi khi tải tệp đính kèm!");
        btn.html(originalHtml).prop('disabled', false);
    }
};

// =========================================================================
// RENDER BẢNG THÔNG BÁO (PHÒNG CHAT TRÊN CÙNG + BẢNG TIN TÔNG NAVY SẠCH)
// =========================================================================
window.renderThongBaoSheet = function(data) {
   let mainHtml = `
    <div class="nt-shell">
        

    
<!-- 1. THANH 3 NÚT MỞ NHANH: GIẢI ĐÁP THẮC MẮC | LỊCH THI | THÔNG BÁO CÁ NHÂN -->
        <div id="ntQuickActionBar" class="nt-quick-bar">
            <button type="button" id="btnQuickQA" class="nt-quick-btn" onclick="openQASection('thongbao')">
                <span class="nt-quick-icon-wrap">
                    <i class="fa-solid fa-comments" id="noticeQABtnIcon"></i>
                    <span id="noticeQAAlertBadge" class="nt-quick-badge d-none">0</span>
                </span>
                <span class="nt-quick-text">
                    <span class="nt-quick-label">Giải đáp thắc mắc</span>
                    <span class="nt-quick-sub" id="noticeQASubStatus">Hỏi đáp &amp; Thông báo từ Admin</span>
                </span>
                <i class="fa-solid fa-arrow-up-right-from-square nt-quick-chevron" style="font-size: 13px;"></i>
            </button>

            <button type="button" id="btnToggleExamCountdown" class="nt-quick-btn" onclick="toggleExamCountdownPanel()">
                <span class="nt-quick-icon-wrap">
                    <i class="fa-solid fa-hourglass-half" id="examCountdownBtnIcon"></i>
                    <span id="examCountdownUrgentBadge" class="nt-quick-badge d-none">0</span>
                </span>
                <span class="nt-quick-text">
                    <span class="nt-quick-label">Lịch thi / Kiểm tra</span>
                    <span class="nt-quick-sub" id="examCountdownSubStatus">Nhấn để xem đếm ngược học kỳ</span>
                </span>
                <i class="fa-solid fa-chevron-down nt-quick-chevron" id="examCountdownChevron"></i>
            </button>

            <button type="button" id="btnOpenPersonalNotif" class="nt-quick-btn" onclick="openPersonalNotifications()">
                <span class="nt-quick-icon-wrap">
                    <i class="fa-solid fa-bell" id="bellIconUI"></i>
                    <span id="personalNotificationBadge" class="nt-quick-badge d-none">0</span>
                </span>
                <span class="nt-quick-text">
                    <span class="nt-quick-label">Thông báo cá nhân</span>
                    <span class="nt-quick-sub" id="personalNotifSubStatus">Nhấn để xem nhắc lịch &amp; tin riêng</span>
                </span>
                <i class="fa-solid fa-arrow-up-right-from-square nt-quick-chevron" style="font-size: 13px;"></i>
            </button>
        </div>
		<!-- KHUNG ĐẾM NGƯỢC LỊCH THI / KIỂM TRA HỌC KỲ (MẶC ĐỊNH ẨN - NHẤN NÚT MỚI HIỆN) -->
        <div id="examCountdownPanel" class="nt-exam-panel" style="display: none;">
            <div class="nt-exam-panel-header">
                <div class="d-flex align-items-center gap-2 flex-wrap">
                    <span class="nt-chat-title"><i class="fa-solid fa-file-signature me-1"></i>Đếm ngược Lịch thi &amp; Kiểm tra</span>
                    <span class="nt-exam-sem-pill" id="examCountdownSemLabel">Học kỳ hiện tại</span>
                </div>
                <div class="d-flex align-items-center gap-1 flex-shrink-0">
                    <button type="button" class="nt-chat-iconbtn" onclick="refreshExamCountdownUI(true)" title="Cập nhật danh sách thi">
                        <i class="fa-solid fa-rotate-right"></i>
                    </button>
                    <button type="button" class="nt-chat-iconbtn" onclick="toggleExamCountdownPanel(false)" title="Đóng khung lịch thi">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            </div>
            <div id="examCountdownCardsGrid" class="nt-exam-grid">
                <div class="text-center text-muted small py-3" style="grid-column: 1 / -1;">
                    <i class="fa-solid fa-spinner fa-spin me-1"></i> Đang tải lịch thi học kỳ...
                </div>
            </div>
        </div>
        <!-- 2. KHUNG TIN TỨC - THÔNG BÁO -->
        <section class="nt-board-card">
            <div class="nt-board-header">
                <h5 class="nt-board-title">
                    <i class="fa-solid fa-globe"></i> Tin tức - Thông báo mới
                </h5>

                <div class="nt-board-controls">
                    <div class="nt-search-wrap">
                        <i class="fa-solid fa-magnifying-glass nt-search-ico"></i>
                        <input type="text" id="tbSearchInput" placeholder="Tìm tiêu đề, mã tin..." oninput="searchThongBao()">
                        <button type="button" id="btnClearTbSearch" class="nt-search-clear d-none" onclick="$('#tbSearchInput').val(''); searchThongBao();" title="Xóa từ khóa">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>
                    <button type="button" class="nt-btn-create" onclick="openStudentAddTbModal()">
                        <i class="fa-solid fa-plus"></i> Đăng bài
                    </button>
                </div>
            </div>

            <!-- Thanh lọc nhanh -->
            <div class="nt-filter-bar">
                <div class="nt-filter-tabs" id="ntFilterTabs">
                    <button type="button" class="nt-tab-pill active" data-tab="all" onclick="switchNoticeFilterTab('all', this)">
                        Tất cả <span class="nt-pill-count" id="ntTabCountAll">0</span>
                    </button>
                    <button type="button" class="nt-tab-pill" data-tab="HocThuat" onclick="switchNoticeFilterTab('HocThuat', this)">
                        Học thuật &amp; NCKH <span class="nt-pill-count" id="ntTabCountHT">0</span>
                    </button>
                    <button type="button" class="nt-tab-pill" data-tab="RenLuyen" onclick="switchNoticeFilterTab('RenLuyen', this)">
                        Rèn luyện <span class="nt-pill-count" id="ntTabCountRL">0</span>
                    </button>
                    <button type="button" class="nt-tab-pill tab-new" data-tab="new" onclick="switchNoticeFilterTab('new', this)">
                        Tin mới <span class="nt-pill-count" id="ntTabCountNew">0</span>
                    </button>
                </div>
            </div>

            <!-- Thông báo Hệ thống (Ghim) -->
            <div id="tbItemsHeThong" class="d-none"></div>

            <!-- 2 Cột Thông báo song song -->
            <div class="nt-columns-wrap">
                <div class="row g-3" id="ntSectionsGrid">
                    <div class="col-12 col-lg-6 tb-section-block nt-col-divider" id="tbSectionHocThuat">
                        <div class="nt-col-box">
                            <div class="nt-col-head is-ht">
                                <h6 class="nt-col-title"><i class="fa-solid fa-book-open-reader"></i> Không gian Học thuật &amp; NCKH</h6>
                                <span class="nt-col-count" id="countHocThuatBadge">0 tin</span>
                            </div>
                            <div class="nt-list-body tb-section-items" id="tbItemsHocThuat"></div>
                            <div id="paginationHocThuat" class="nt-col-footer"></div>
                        </div>
                    </div>

                    <div class="col-12 col-lg-6 tb-section-block nt-col-right" id="tbSectionRenLuyen">
                        <div class="nt-col-box">
                            <div class="nt-col-head is-rl">
                                <h6 class="nt-col-title"><i class="fa-solid fa-medal"></i> Hoạt động Rèn luyện</h6>
                                <span class="nt-col-count" id="countRenLuyenBadge">0 tin</span>
                            </div>
                            <div class="nt-list-body tb-section-items" id="tbItemsRenLuyen"></div>
                            <div id="paginationRenLuyen" class="nt-col-footer"></div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </div>`;

    let detailData = [];
    let heThongItemsHtml = '';

    window.tbListArrays = { HocThuat: [], RenLuyen: [] };
    window.tbCurrentPage = { HocThuat: 1, RenLuyen: 1 };
    window.tbActiveFilterTab = 'all';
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
        if (publishDate && publishDate > now && !isAdmin) return;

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
        let catKey = isHeThong ? 'sys' : (isRenLuyen ? 'rl' : 'ht');
        detailData[rowIndex] = { c1, c2, c3, c4, c5, c6, c7, isNew, isHidden, catKey, tbCode: assignedTbCode, deadlineTime, posterHtml };

        if (isHidden && !isAdmin) return;

        let countdownHtml = deadlineTime
            ? `<span class="tb-countdown tb-countdown-list" data-deadline="${deadlineTime}"><i class="fa-solid fa-spinner fa-spin"></i> Đang tính...</span>`
            : '';

        let adminHtml = '';
        if (isAdmin) {
            let sheetRowIndex = rowIndex + 1;
            const escapeJS = (str) => String(str).replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, "&quot;").replace(/\n/g, "\\n").replace(/\r/g, "");
            let ec1 = escapeJS(c1), ec2 = escapeJS(c2), ec3 = escapeJS(c3_raw), ec4 = escapeJS(c4), ec5 = escapeJS(c5), ec6 = escapeJS(c6), ec7 = escapeJS(c7_raw);
            let approveBtn = isPending ? `<button class="btn btn-sm btn-primary py-0 px-2 fw-bold" onclick="approveThongBao(${sheetRowIndex}, this)"><i class="fa-solid fa-check-circle me-1"></i>Duyệt</button>` : '';
            adminHtml = `
            <div class="mt-2 admin-action-col ${window.isAdminActionsEnabled ? '' : 'd-none'}" onclick="event.stopPropagation();">
                <div class="d-flex flex-wrap gap-1">
                    <button class="btn btn-sm btn-outline-secondary py-0 px-2" title="Lên" onclick="moveRowItem(${sheetRowIndex}, 'up')"><i class="fa-solid fa-arrow-up"></i></button>
                    <button class="btn btn-sm btn-outline-secondary py-0 px-2" title="Xuống" onclick="moveRowItem(${sheetRowIndex}, 'down')"><i class="fa-solid fa-arrow-down"></i></button>
                    <button class="btn btn-sm btn-outline-success py-0 px-2 fw-bold" onclick="openInsertRowModal(${sheetRowIndex})"><i class="fa-solid fa-plus"></i></button>
                    <button class="btn btn-sm btn-outline-warning py-0 px-2 fw-bold" onclick="openEditRowModal(${sheetRowIndex}, '${ec1}', '${ec2}', '${ec3}', '${ec4}', '${ec5}', '${ec6}', '${ec7}')"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn btn-sm btn-outline-danger py-0 px-2 fw-bold" onclick="deleteRowItem(${sheetRowIndex})"><i class="fa-solid fa-trash"></i></button>
                    <button class="btn btn-sm btn-outline-success py-0 px-2 fw-bold" title="Gửi lên Google Classroom" onclick="openSendClassroomModal(${rowIndex})"><i class="fa-solid fa-chalkboard-user"></i></button>
                    ${approveBtn}
                </div>
            </div>`;
        }

        let sheetRowIndexDrag = rowIndex + 1;
        let dragAttrTb = (isAdmin && window.innerWidth >= 992)
            ? ` draggable="${window.isAdminActionsEnabled ? 'true' : 'false'}" ondragstart="handleDragStart(event, ${sheetRowIndexDrag})" ondragover="handleDragOver(event)" ondragenter="handleDragEnter(event)" ondragleave="handleDragLeave(event)" ondrop="handleDrop(event, ${sheetRowIndexDrag}, '${currentSheetName}')"`
            : '';

        let badgesInline = [
            isNew ? `<span class="nt-badge-new">MỚI</span>` : '',
            (isPending && isRealAdmin) ? `<span class="nt-badge-pending"><i class="fa-solid fa-hourglass-half me-1"></i>Chờ duyệt</span>` : ''
        ].filter(Boolean).join('');

        if (isHeThong) {
            heThongItemsHtml += `
            <div class="col-12 col-lg-6 ${hiddenClassAttr} drag-handle-row" ${dragAttrTb}>
                <div class="nt-pinned-card ${isNew ? 'is-new-item' : ''}" onclick="viewThongBaoDetail(${rowIndex})">
                    <div class="nt-pinned-icon ${isNew ? 'is-new-icon' : ''}"><i class="fa-solid fa-bullhorn"></i></div>
                    <div class="flex-grow-1 min-w-0">
                        <div class="nt-item-topmeta">
                            <span class="nt-pinned-tag">HỆ THỐNG</span>
                            ${badgesInline}
                        </div>
                        <div class="nt-pinned-title" title="${c2.replace(/"/g, '&quot;')}">${c2}</div>
                        <div class="nt-item-meta">
                            <span class="nt-meta-chip"><i class="fa-regular fa-calendar"></i> Ngày đăng: ${c4 || 'Gần đây'}</span>
                            ${c5 ? `<span class="nt-meta-chip is-updated"><i class="fa-solid fa-clock-rotate-left"></i> Cập nhật: ${c5}</span>` : ''}
                            ${countdownHtml}
                        </div>
                        ${adminHtml}
                    </div>
                </div>
            </div>`;
        } else {
            let iconCls = isNew ? 'is-new-icon' : (isRenLuyen ? 'cat-rl' : 'cat-ht');
            let faIcon = isRenLuyen ? 'fa-medal' : 'fa-file-lines';

            let itemObj = {
                searchStr: `${c2} ${c4} ${c5} ${c7}`.toLowerCase(),
                isHiddenPost: (isHidden || isFuturePost),
                isNew: isNew,
                html: `
                <div class="tb-list-item nt-item ${isNew ? 'is-new-item' : ''} ${hiddenClassAttr} drag-handle-row"
                     onclick="viewThongBaoDetail(${rowIndex})" ${dragAttrTb}>
                    <div class="nt-item-icon ${iconCls}">
                        <i class="fa-solid ${faIcon}"></i>
                    </div>
                    <div class="nt-item-main">
                        ${badgesInline ? `<div class="nt-item-topmeta">${badgesInline}</div>` : ''}
                        <div class="nt-item-title" title="${c2.replace(/"/g, '&quot;')}">${c2}</div>
                        <div class="nt-item-meta">
                            <span class="nt-meta-chip"><i class="fa-regular fa-calendar"></i> Ngày đăng: ${c4 || 'Gần đây'}</span>
                            ${c5 ? `<span class="nt-meta-chip is-updated"><i class="fa-solid fa-clock-rotate-left"></i> Cập nhật: ${c5}</span>` : ''}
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

    function updateNoticeTabCounts() {
        let keyword = ($('#tbSearchInput').val() || '').toLowerCase().trim();
        const matchBase = (item) => {
            if (item.isHiddenPost && !window.adminShowHidden) return false;
            if (keyword !== '' && !item.searchStr.includes(keyword)) return false;
            return true;
        };
        let htList = (window.tbListArrays.HocThuat || []).filter(matchBase);
        let rlList = (window.tbListArrays.RenLuyen || []).filter(matchBase);
        let newCount = htList.filter(i => i.isNew).length + rlList.filter(i => i.isNew).length;

        $('#ntTabCountHT').text(htList.length);
        $('#ntTabCountRL').text(rlList.length);
        $('#ntTabCountAll').text(htList.length + rlList.length);
        $('#ntTabCountNew').text(newCount);
    }

    window.switchNoticeFilterTab = function(tab, btnEl) {
        window.tbActiveFilterTab = tab;
        $('#ntFilterTabs .nt-tab-pill').removeClass('active');
        if (btnEl) $(btnEl).addClass('active');

        let secHT = $('#tbSectionHocThuat');
        let secRL = $('#tbSectionRenLuyen');

        if (tab === 'HocThuat') {
            secHT.removeClass('d-none col-lg-6 nt-col-divider').addClass('col-lg-12');
            secRL.addClass('d-none');
        } else if (tab === 'RenLuyen') {
            secRL.removeClass('d-none col-lg-6 nt-col-right').addClass('col-lg-12');
            secHT.addClass('d-none');
        } else {
            secHT.removeClass('d-none col-lg-12').addClass('col-lg-6 nt-col-divider');
            secRL.removeClass('d-none col-lg-12').addClass('col-lg-6 nt-col-right');
        }

        renderThongBaoPage('HocThuat', 1);
        renderThongBaoPage('RenLuyen', 1);
    };

    window.renderThongBaoPage = function(type, page = 1) {
        window.tbCurrentPage[type] = page;
        let keyword = ($('#tbSearchInput').val() || '').toLowerCase().trim();
        let onlyNew = (window.tbActiveFilterTab === 'new');
        let rawList = window.tbListArrays[type] || [];

        let filteredList = rawList.filter(item => {
            if (item.isHiddenPost && !window.adminShowHidden) return false;
            if (onlyNew && !item.isNew) return false;
            if (keyword !== '' && !item.searchStr.includes(keyword)) return false;
            return true;
        });

        let totalItems = filteredList.length;
        $(`#count${type}Badge`).text(`${totalItems} tin`);

        let container = $(`#tbItems${type}`);
        let pagContainer = $(`#pagination${type}`);

        if (totalItems === 0) {
            let emptyMsg = keyword !== ''
                ? `Không tìm thấy thông báo khớp với "${$('#tbSearchInput').val()}"`
                : (onlyNew ? 'Hiện chưa có thông báo mới trong mục này.' : (type === 'RenLuyen' ? 'Chưa có hoạt động rèn luyện nào.' : 'Chưa có thông báo học thuật nào.'));
            container.html(`<div class="nt-empty-box"><i class="fa-regular fa-folder-open"></i>${emptyMsg}</div>`);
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

        if (totalPages <= 1) {
            pagContainer.html(`<small class="text-muted fw-semibold">Hiển thị ${totalItems} / ${totalItems} tin</small>`);
            return;
        }

        let pageBtnsHtml = '';
        let addPageBtn = (p, label = p, isActive = false, isDisabled = false) => {
            let activeStyle = isActive
                ? 'background-color: #0f4c81; color: #ffffff; border-color: #0f4c81;'
                : 'background-color: #ffffff; color: #334155; border-color: #cbd5e1;';
            return `<button type="button" class="btn btn-sm fw-bold px-2"
                        style="${activeStyle} border-radius: 6px; min-width: 30px; font-size: 12.5px;"
                        ${isDisabled ? 'disabled' : `onclick="renderThongBaoPage('${type}', ${p}); document.getElementById('tbSection${type}').scrollIntoView({behavior: 'smooth', block: 'nearest'});"`}>
                        ${label}
                    </button>`;
        };

        pageBtnsHtml += addPageBtn(page - 1, '<i class="fa-solid fa-chevron-left"></i>', false, page === 1);

        let delta = 1;
        let range = [];
        for (let i = Math.max(2, page - delta); i <= Math.min(totalPages - 1, page + delta); i++) range.push(i);
        if (page - delta > 2) range.unshift('...');
        if (page + delta < totalPages - 1) range.push('...');
        range.unshift(1);
        if (totalPages > 1) range.push(totalPages);

        range.forEach(item => {
            if (item === '...') pageBtnsHtml += `<span class="px-1 text-muted fw-bold">...</span>`;
            else pageBtnsHtml += addPageBtn(item, item, item === page, false);
        });

        pageBtnsHtml += addPageBtn(page + 1, '<i class="fa-solid fa-chevron-right"></i>', false, page === totalPages);

        pagContainer.html(`
            <small class="text-muted fw-semibold"><b>${startIndex + 1}–${endIndex}</b> / <b>${totalItems}</b> tin</small>
            <div class="d-flex align-items-center gap-1">${pageBtnsHtml}</div>
        `);
    };

    window.searchThongBao = function() {
        let kw = ($('#tbSearchInput').val() || '').trim();
        $('#btnClearTbSearch').toggleClass('d-none', kw === '');
        updateNoticeTabCounts();
        renderThongBaoPage('HocThuat', 1);
        renderThongBaoPage('RenLuyen', 1);
    };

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
        updateNoticeTabCounts();
        renderThongBaoPage('HocThuat', 1);
        renderThongBaoPage('RenLuyen', 1);
    };

    let detailHtml = `
    <div id="tbDetailContainer" class="d-none">
        <div class="nt-detail-card">
            <div class="nt-detail-topbar" id="tbDetailTopBar"></div>
            <div class="nt-detail-article" id="tbDetailContent"></div>
        </div>
    </div>`;

    if (!window.tbDetailFunctionsInjected) {
        window.toggleTbAdminNoticeMode = function() {
            let isNotice = $('#cbTbAdminNoticeMode').is(':checked');
            let composer = $('#tbCommentComposerBox');
            if (isNotice) {
                composer.addClass('is-admin-notice');
                $('#tbCommentComposerHeading').html('<i class="fa-solid fa-bullhorn text-danger me-2"></i>Đăng Thông báo Admin cho bài này (Tô đỏ 5 ngày)');
                $('#txtThongBaoComment').attr('placeholder', 'Nhập nội dung thông báo Admin đính kèm dưới bài này... (Tự động tô viền đỏ 5 ngày, không hiện "Đang chờ phản hồi")');
                $('#btnSubmitTBComment').html('<i class="fa-solid fa-bullhorn me-1"></i> Đăng thông báo Admin').css('background', '#e11d48');
            } else {
                composer.removeClass('is-admin-notice');
                $('#tbCommentComposerHeading').html('<i class="fa-solid fa-comments me-2"></i>Thảo luận &amp; Giải đáp về thông báo này');
                $('#txtThongBaoComment').attr('placeholder', 'Nhập câu hỏi hoặc ý kiến của bạn về thông báo này...');
                $('#btnSubmitTBComment').html('<i class="fa-solid fa-paper-plane me-1"></i> Gửi bình luận').css('background', '#0f4c81');
            }
        };

        window.viewThongBaoDetail = function(index) {
            let data = window.thongBaoData[index];
            if (!data) return;
            if (typeof window.setDetailedView === 'function') {
                window.setDetailedView("Thông báo - " + data.c2);
            }

            let currentCode = data.tbCode || "";
            window.currentViewingTbCode = currentCode;
            window.currentViewingTbIndex = index;

            if (currentCode) {
                let newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname + '?tb=' + currentCode;
                window.history.pushState({ path: newUrl }, '', newUrl);
            }

            let fullShareUrl = window.location.href;
            let safeShareUrl = fullShareUrl.replace(/'/g, "\\'");
            let isSysAdmin = (typeof isCurrentUserSystemAdmin === 'function')
                ? isCurrentUserSystemAdmin()
                : ((typeof isAdmin !== 'undefined' && isAdmin) || (currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008")));

            let classroomBtnHtml = isSysAdmin
                ? `<button type="button" class="nt-btn-classroom" onclick="openSendClassroomModal(${index})">
                       <i class="fa-solid fa-chalkboard-user"></i> Gửi Classroom
                   </button>`
                : '';

            let topBarHtml = '';
            if (!currentUser || currentUser.isGuest) {
                topBarHtml = `
                    <div class="d-flex align-items-center gap-2 fw-bold">
                        <i class="fa-solid fa-globe"></i> Thông báo hệ thống APMA
                    </div>
                    <div class="d-flex align-items-center gap-2 flex-wrap">
                        <button type="button" class="nt-btn-share" onclick="copyTBLink('${safeShareUrl}', this)">
                            <i class="fa-regular fa-copy"></i> Sao chép link
                        </button>
                        <button type="button" class="nt-btn-create" onclick="window.location.href='login.html'">
                            <i class="fa-solid fa-right-to-bracket"></i> Đăng nhập
                        </button>
                    </div>`;
            } else {
                topBarHtml = `
                    <button type="button" class="nt-btn-back" onclick="backToThongBaoList()">
                        <i class="fa-solid fa-arrow-left"></i> Quay lại danh sách
                    </button>
                    <div class="d-flex align-items-center gap-2 flex-wrap">
                        ${classroomBtnHtml}
                        <button type="button" class="nt-btn-share" onclick="copyTBLink('${safeShareUrl}', this)">
                            <i class="fa-regular fa-copy"></i> Sao chép liên kết
                        </button>
                    </div>`;
            }
            $('#tbDetailTopBar').html(topBarHtml);

            let catLabel = data.catKey === 'sys'
                ? '<span class="nt-cat-pill cat-sys"><i class="fa-solid fa-bullhorn"></i> Thông báo Hệ thống</span>'
                : (data.catKey === 'rl'
                    ? '<span class="nt-cat-pill cat-rl"><i class="fa-solid fa-medal"></i> Hoạt động Rèn luyện</span>'
                    : '<span class="nt-cat-pill cat-ht"><i class="fa-solid fa-book-open-reader"></i> Học thuật &amp; NCKH</span>');

            let dateDisplay = `<span class="tb-date-text"><i class="fa-regular fa-calendar text-primary"></i> Ngày đăng: ${data.c4 || 'Gần đây'}</span>`;
            if (data.c5) dateDisplay += `<span class="tb-date-text"><i class="fa-solid fa-clock-rotate-left text-success"></i> Cập nhật: ${data.c5}</span>`;

            let detailCountdownHtml = data.deadlineTime
                ? `<span class="tb-countdown" data-deadline="${data.deadlineTime}" style="font-size: 13px; padding: 4px 12px; border-radius: 999px;"><i class="fa-solid fa-spinner fa-spin"></i> Đang tính...</span>`
                : '';

            let linkHtml = data.c6 ? `
                <div class="nt-attachment-card">
                    <div class="d-flex align-items-center gap-3 min-w-0">
                        <div class="nt-item-icon cat-ht m-0"><i class="fa-solid fa-paperclip"></i></div>
                        <div class="min-w-0">
                            <div class="fw-bold text-dark" style="font-size: 14px;">Liên kết / Tài liệu đính kèm</div>
                            <div class="text-muted small text-truncate" style="max-width: 480px;">${data.c6}</div>
                        </div>
                    </div>
                    <a href="${data.c6}" target="_blank" rel="noopener" class="btn btn-sm text-white fw-bold px-3 text-decoration-none" style="background: #0f4c81; border-radius: 999px; padding-top: 7px; padding-bottom: 7px;">
                        Mở liên kết <i class="fa-solid fa-arrow-up-right-from-square ms-1"></i>
                    </a>
                </div>` : '';

            let noteHtml = data.c7 ? `
                <div class="nt-note-callout">
                    <strong><i class="fa-solid fa-circle-info me-1 text-primary"></i> Ghi chú:</strong> ${data.c7}
                </div>` : '';

            let processedContent = data.c3;
            if (!/(<p>|<table>|<br>|<br\s*\/?>)/i.test(processedContent)) {
                processedContent = processedContent.replace(/\n/g, '<br>');
            }

            processedContent = processedContent.replace(/(\[IMG(?:=.*?)?\].*?\[\/IMG\])|(https?:\/\/[^\s<]+)/gi, function(match, isImg, isUrl) {
                if (isImg) return isImg;
                if (isUrl) {
                    let cleanUrl = isUrl.replace(/[.,;!?]+$/, '');
                    let trailing = isUrl.slice(cleanUrl.length);
                    return `<a href="${cleanUrl}" target="_blank" style="color: #0f4c81; text-decoration: underline; font-weight: 600;">${cleanUrl}</a>${trailing}`;
                }
                return match;
            });

            processedContent = processedContent.replace(/\[IMG=(.*?)\](.*?)\[\/IMG\]/gi, '<div class="text-center my-3"><a href="$2" target="_blank" title="Bấm để xem ảnh gốc"><img src="$2" style="width: $1; max-width: 100%; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); object-fit: contain;"></a></div>');
            processedContent = processedContent.replace(/\[IMG\](.*?)\[\/IMG\]/gi, '<div class="text-center my-3"><a href="$1" target="_blank" title="Bấm để xem ảnh gốc"><img src="$1" style="max-width: 100%; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);"></a></div>');

            let safeTbTitle = data.c2.replace(/'/g, "\\'").replace(/"/g, "&quot;");
            let miniUploadHtml = (typeof renderQaMiniUploadBar === 'function') ? renderQaMiniUploadBar('tb_new') : '';

            let adminSwitchHtml = isSysAdmin
                ? `<label class="qa-admin-switch-pill mb-0" for="cbTbAdminNoticeMode">
                       <input class="form-check-input m-0" type="checkbox" id="cbTbAdminNoticeMode" onchange="toggleTbAdminNoticeMode()">
                       <span><i class="fa-solid fa-bullhorn me-1"></i>Đăng dạng Thông báo Admin (Tô đỏ 5 ngày)</span>
                   </label>`
                : '';

            let html = `
            <div class="nt-detail-badges">
                ${catLabel}
                ${currentCode ? `<span class="nt-code-tag" style="font-size:12px; padding:3px 10px;">#${currentCode}</span>` : ''}
                ${data.isNew ? `<span class="nt-badge-new">Tin mới</span>` : ''}
            </div>

            <h2 class="nt-detail-heading">${data.c2}</h2>

            <div class="nt-detail-metabar">
                ${dateDisplay}
                ${detailCountdownHtml}
                ${data.posterHtml || ''}
            </div>

            <div class="tb-detail-main-content" style="font-size: 15.5px; line-height: 1.75;">
                ${processedContent}
            </div>

            ${linkHtml}
            ${noteHtml}

            <div class="nt-comment-box">
                <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                    <h6 class="fw-bold m-0" id="tbCommentComposerHeading" style="color: #0f4c81;">
                        <i class="fa-solid fa-comments me-2"></i>Thảo luận &amp; Giải đáp về thông báo này
                    </h6>
                    ${adminSwitchHtml}
                </div>
                <div class="nt-comment-composer" id="tbCommentComposerBox">
                    <textarea id="txtThongBaoComment" class="form-control mb-2" rows="3" placeholder="Nhập câu hỏi hoặc ý kiến của bạn về thông báo này..."></textarea>
                    ${miniUploadHtml}
                    <div class="d-flex justify-content-end mt-2">
                        <button class="btn text-white fw-bold px-4" style="background: #0f4c81; border-radius: 999px;" onclick="submitThongBaoComment('${currentCode}', '${safeTbTitle}')" id="btnSubmitTBComment">
                            <i class="fa-solid fa-paper-plane me-1"></i> Gửi bình luận
                        </button>
                    </div>
                </div>
                <div id="tbCommentHistory">
                    <div class="text-center text-muted small py-3 bg-light rounded border"><i class="fa-solid fa-spinner fa-spin"></i> Đang tải bình luận...</div>
                </div>
            </div>`;

            $('#tbDetailContent').html(html);
            if (typeof clearQaSlotFiles === 'function') clearQaSlotFiles('tb_new');
            $('#tbMainView').addClass('d-none');
            $('#tbDetailContainer').removeClass('d-none');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            applyKaTeX('tbDetailContent');
            loadThongBaoComments(currentCode);
        };

        window.backToThongBaoList = function() {
            if (currentUser && currentUser.isGuest) {
                alert("Chế độ Khách không thể xem danh sách Thông báo tổng. Vui lòng đăng nhập!");
                return;
            }
            window.currentViewingTbCode = "";
            $('#tbDetailContainer').addClass('d-none');
            $('#tbMainView').removeClass('d-none').attr('style', '');
            if (typeof window.setDetailedView === 'function') window.setDetailedView("Thông báo");
            resetUrlToDefault();
        };

        window.submitThongBaoComment = async function(tbCode, tbTitle) {
            let mssvValue = currentUser ? currentUser.mssv : "Khách";
            if (mssvValue === "Khách") {
                alert("Vui lòng đăng nhập Sinh viên để có thể bình luận!");
                return;
            }

            let isSysAdmin = (typeof isCurrentUserSystemAdmin === 'function')
                ? isCurrentUserSystemAdmin()
                : ((typeof isAdmin !== 'undefined' && isAdmin) || (currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008")));
            let isAdminNoticeMode = isSysAdmin && $('#cbTbAdminNoticeMode').is(':checked');

            let commentText = $('#txtThongBaoComment').val().trim();
            let hasFiles = (window.qaSlotFiles && window.qaSlotFiles['tb_new'] && window.qaSlotFiles['tb_new'].length > 0);
            if (!commentText && !hasFiles) {
                alert(isAdminNoticeMode ? "Vui lòng nhập nội dung thông báo Admin hoặc đính kèm tệp!" : "Vui lòng nhập nội dung bình luận hoặc đính kèm tệp!");
                $('#txtThongBaoComment').focus();
                return;
            }

            let btn = $('#btnSubmitTBComment');
            let originalHtml = btn.html();
            btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i> Đang gửi...').prop('disabled', true);

            try {
                let upRes = (typeof uploadQaSlotFiles === 'function')
                    ? await uploadQaSlotFiles('tb_new', mssvValue, (cur, total) => {
                        btn.html(`<i class="fa-solid fa-spinner fa-spin me-2"></i> Tải tệp ${cur}/${total}...`);
                    })
                    : { filesTag: '' };

                let body = [commentText, upRes.filesTag].filter(Boolean).join('\n\n');
                let noticeTag = (typeof QA_ADMIN_NOTICE_TAG !== 'undefined') ? QA_ADMIN_NOTICE_TAG : '[ADMIN_NOTICE]';
                let qText = `<strong>Thông báo [${tbCode}]: ${tbTitle}</strong>\n\n${body}`;

                let finalPayload = isAdminNoticeMode
                    ? `${noticeTag}<span class="badge mb-2 shadow-sm bg-danger text-white" style="font-size: 12.5px;"><i class="fa-solid fa-bullhorn me-1"></i> Thông báo từ Admin</span>\n\n${qText}`
                    : `<span class="badge mb-2 shadow-sm" style="background-color: #f1f5f9; color: #475569; font-size: 12.5px; border: 1px solid #e2e8f0;"><i class="fa-solid fa-tag me-1" style="color: #0f4c81;"></i> Sự kiện</span>\n\n${qText}`;

                postToGAS({ action: "submitQuestion", mssv: mssvValue, question: finalPayload }, function() {
                    alert(isAdminNoticeMode ? "Đã đăng Thông báo Admin thành công (tô viền đỏ 5 ngày)!" : "Đã gửi bình luận thành công!");
                    $('#txtThongBaoComment').val('');
                    $('#cbTbAdminNoticeMode').prop('checked', false);
                    if (typeof clearQaSlotFiles === 'function') clearQaSlotFiles('tb_new');
                    btn.prop('disabled', false);
                    toggleTbAdminNoticeMode();
                    loadThongBaoComments(tbCode);
                    if (typeof loadQAData === 'function') loadQAData();
                    if (typeof checkNewQA === 'function') checkNewQA();
                }, function() {
                    alert("Lỗi kết nối máy chủ! Vui lòng thử lại sau.");
                    btn.html(originalHtml).prop('disabled', false);
                });
            } catch (err) {
                alert(err.message || "Lỗi khi tải tệp đính kèm!");
                btn.html(originalHtml).prop('disabled', false);
            }
        };

        window.loadThongBaoComments = function(tbCode) {
            let container = $('#tbCommentHistory');
            container.html('<div class="text-center text-muted small py-4 bg-white rounded border"><i class="fa-solid fa-spinner fa-spin fs-4 mb-2"></i><br>Đang tải bình luận...</div>');

            let userMapPromise = new Promise((resolve) => {
                if (!window.allUsersMap) {
                    $.ajax({
                        url: SCRIPT_URL + "?action=getAllUsers",
                        method: "GET",
                        dataType: "json",
                        success: function(users) {
                            window.allUsersMap = {};
                            users.forEach(u => {
                                let cleanMssv = String(u.mssv).replace(/\./g, "").trim();
                                window.allUsersMap[u.mssv] = u;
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
                            container.html('<div class="nt-empty-box bg-light rounded-3 border"><i class="fa-regular fa-comments"></i>Chưa có bình luận nào cho thông báo này.</div>');
                            return;
                        }

                        window.qaPostCache = window.qaPostCache || {};

                        let html = '';
                        let commentCount = 0;
                        let activeUser = (typeof currentUser !== 'undefined' && currentUser)
                            ? currentUser
                            : (JSON.parse(localStorage.getItem('currentUser') || 'null'));
                        let myCleanMssv = (activeUser && activeUser.mssv) ? String(activeUser.mssv).replace(/\./g, "").trim() : "";
                        let isSysAdmin = (typeof isCurrentUserSystemAdmin === 'function')
                            ? isCurrentUserSystemAdmin()
                            : ((typeof isAdmin !== 'undefined' && isAdmin) || (myCleanMssv === "5101108008"));

                        data.forEach(row => {
                            let originalRawQuestion = row[2] || '';
                            if (originalRawQuestion.includes(`[${tbCode}]`)) {
                                commentCount++;
                                let time = row[0] || '';
                                let rawMssv = String(row[1] || '').trim().replace(/[-|]/g, '');
                                let cleanRawMssv = rawMssv.replace(/\./g, "").trim();
                                let isMyPost = (myCleanMssv !== "" && cleanRawMssv !== "" && myCleanMssv === cleanRawMssv);

                                let displayMssv = maskMSSV(rawMssv);
                                let authorNameForAvatar = "S";

                                if (isSysAdmin) {
                                    let userObj = window.allUsersMap ? (window.allUsersMap[rawMssv] || window.allUsersMap[cleanRawMssv]) : null;
                                    let fullName = userObj ? userObj.name : null;
                                    if (fullName) authorNameForAvatar = getNaturalShortName(fullName);
                                    displayMssv = fullName ? `${rawMssv} - ${authorNameForAvatar}` : rawMssv;
                                } else if (isMyPost) {
                                    authorNameForAvatar = getNaturalShortName(activeUser.name);
                                    displayMssv = `${rawMssv} - ${authorNameForAvatar} <span class="badge bg-success ms-1" style="font-size: 10px;">Bạn</span>`;
                                } else if (window.allUsersMap && window.allUsersMap[cleanRawMssv]) {
                                    authorNameForAvatar = getNaturalShortName(window.allUsersMap[cleanRawMssv].name);
                                }

                                let isAdminNotice = (typeof isQaAdminNoticeRow === 'function')
                                    ? isQaAdminNoticeRow(originalRawQuestion)
                                    : originalRawQuestion.includes('[ADMIN_NOTICE]');
                                let textWorking = isAdminNotice
                                    ? originalRawQuestion.replace(/\[ADMIN_NOTICE\]/g, '').trim()
                                    : originalRawQuestion;

                                let adminNoticeInfo = (isAdminNotice && typeof getAdminNoticeRemainingInfo === 'function')
                                    ? getAdminNoticeRemainingInfo(time)
                                    : { isActive: false, daysLeft: 0 };
                                let isRed5Days = isAdminNotice && adminNoticeInfo.isActive;

                                // Tách tệp đính kèm + giữ lại header để sửa bài không mất liên kết [tbCode]
                                let extractedFiles = (typeof extractQaFilesFromRaw === 'function')
                                    ? extractQaFilesFromRaw(textWorking)
                                    : { textWithoutFiles: textWorking, files: [] };
                                let textNoFiles = extractedFiles.textWithoutFiles;
                                let postAttachments = extractedFiles.files || [];

                                let topicBadgeRaw = '';
                                let badgeMatch = textNoFiles.match(/(<span class="badge[^>]*>.*?<\/span>)\s*/);
                                if (badgeMatch) {
                                    topicBadgeRaw = badgeMatch[1];
                                    textNoFiles = textNoFiles.replace(badgeMatch[0], '');
                                }

                                let extraHeaderRaw = '';
                                let cleanQuestion = textNoFiles.trim();
                                let tbHeaderMatch = cleanQuestion.match(/^(<strong>Thông báo \[[^\]]+\]:[\s\S]*?<\/strong>)\s*/i);
                                if (tbHeaderMatch) {
                                    extraHeaderRaw = tbHeaderMatch[1];
                                    cleanQuestion = cleanQuestion.slice(tbHeaderMatch[0].length).trim();
                                } else {
                                    extraHeaderRaw = `<strong>Thông báo [${tbCode}]:</strong>`;
                                    cleanQuestion = cleanQuestion.replace(/<strong>Thông báo.*?<\/strong>\s*/i, '').trim();
                                }

                                let answer = row[3] || '';
                                let rowIndex = row[6];

                                // Lưu cache để dùng chung modal Sửa (#editQAQuestionModal) từ qa.js
                                window.qaPostCache[rowIndex] = {
                                    rowIndex: rowIndex,
                                    isAdminNotice: isAdminNotice,
                                    topicBadgeRaw: topicBadgeRaw,
                                    extraHeaderRaw: extraHeaderRaw,
                                    editableBody: cleanQuestion,
                                    attachments: postAttachments
                                };

                                let questionFormatted = cleanQuestion ? window.safeFormatTextQA(cleanQuestion) : '';
                                let attachmentsHtml = (typeof renderQaAttachmentsHtml === 'function') ? renderQaAttachmentsHtml(postAttachments) : '';

                                // Avatar & Tên tác giả
                                let avatarHtml = '';
                                let headerAuthorHtml = `<div class="fw-bold" style="color: #0f4c81; font-size: 14px;">SV: ${displayMssv}</div>`;

                                if (isAdminNotice) {
                                    avatarHtml = `<div class="rounded-circle d-flex align-items-center justify-content-center me-2 shadow-sm flex-shrink-0 text-white" style="width: 34px; height: 34px; font-size: 15px; background: ${isRed5Days ? '#e11d48' : '#0f4c81'};"><i class="fa-solid fa-bullhorn"></i></div>`;
                                    let hotTag = isRed5Days
                                        ? `<span class="qa-admin-pill-red ms-2">THÔNG BÁO • Còn ${adminNoticeInfo.daysLeft} ngày</span>`
                                        : `<span class="badge bg-secondary ms-2" style="font-size: 10.5px;">THÔNG BÁO ADMIN</span>`;
                                    headerAuthorHtml = `<div class="fw-bold ${isRed5Days ? 'text-danger' : 'text-primary'}" style="font-size: 14px;"><i class="fa-solid fa-user-shield me-1"></i>Ban Quản Trị (Admin) ${hotTag}</div>`;
                                } else {
                                    let userAvatar = "";
                                    if (isMyPost) {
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
                                        avatarHtml = `<img src="${cleanUrl}" class="rounded-circle me-2 shadow-sm flex-shrink-0 mt-1" style="width: 34px; height: 34px; object-fit: cover; border: 1.5px solid #0f4c81;">`;
                                    } else {
                                        let firstChar = authorNameForAvatar.charAt(0).toUpperCase();
                                        let bgColors = ['#0f4c81', '#0f766e', '#1e40af', '#475569', '#0369a1'];
                                        let selectedColor = bgColors[firstChar.charCodeAt(0) % bgColors.length];
                                        avatarHtml = `<div class="text-white rounded-circle d-flex align-items-center justify-content-center me-2 shadow-sm flex-shrink-0 mt-1" style="width: 34px; height: 34px; font-size: 14px; font-weight: bold; background-color: ${selectedColor};">${firstChar}</div>`;
                                    }
                                }

                                // Nút Sửa / Xóa cho chính chủ SV và Admin (đồng bộ hoàn toàn với Q&A)
                                let canManagePost = isMyPost || isSysAdmin;
                                let postActionBtns = canManagePost
                                    ? `<div class="d-flex align-items-center gap-1 flex-shrink-0">
                                           <button class="btn btn-sm btn-outline-warning py-0 px-2 fw-bold" style="font-size: 12px;" onclick="openEditQAQuestionModal(${rowIndex})" title="Chỉnh sửa">
                                               <i class="fa-solid fa-pen me-1"></i>Sửa
                                           </button>
                                           <button class="btn btn-sm btn-outline-danger py-0 px-2 fw-bold" style="font-size: 12px;" onclick="deleteQA(${rowIndex})" id="btnDelQA-${rowIndex}" title="Xóa">
                                               <i class="fa-solid fa-trash me-1"></i>Xóa
                                           </button>
                                       </div>`
                                    : '';

                                let wrapClass = isRed5Days
                                    ? 'tb-comment-wrap tb-admin-notice-active mb-4'
                                    : (isAdminNotice ? 'tb-comment-wrap tb-admin-notice-past mb-4' : 'tb-comment-wrap mb-4');

                                let svUploadHtml = (typeof renderQaMiniUploadBar === 'function') ? renderQaMiniUploadBar('tb_sv_' + rowIndex) : '';
                                let adminUploadHtml = (typeof renderQaMiniUploadBar === 'function') ? renderQaMiniUploadBar('tb_admin_' + rowIndex) : '';

                                html += `
                                <div class="${wrapClass}">
                                    <div class="d-flex justify-content-between align-items-start gap-2 mb-2 flex-wrap">
                                        <div class="d-flex align-items-center">
                                            ${avatarHtml}
                                            <div>
                                                ${headerAuthorHtml}
                                                <div class="text-muted" style="font-size: 12px;"><i class="fa-regular fa-clock me-1"></i>${time}</div>
                                            </div>
                                        </div>
                                        ${postActionBtns}
                                    </div>
                                    <div class="tb-comment-bubble bg-white p-3 rounded-3 shadow-sm border" style="font-size: 14.5px; color: #334155;">
                                        ${questionFormatted}
                                        ${attachmentsHtml}
                                    </div>`;

                                if (answer.trim() !== "") {
                                    html += `<div class="mt-2 ms-3 ps-3" style="border-left: 2px dashed #93c5fd;">${parseThread(answer, rowIndex)}</div>`;
                                } else if (!isAdminNotice) {
                                    html += `<div class="mt-2 ms-3 ps-3 text-muted small fst-italic"><i class="fa-solid fa-reply fa-rotate-180 me-2"></i>Đang chờ Admin phản hồi...</div>`;
                                }

                                html += `
                                    <div class="mt-2 ms-3 ps-3">
                                        <button class="btn btn-sm btn-outline-primary fw-bold mt-1" style="border-radius: 999px;" onclick="$('#tb-replyBox-${rowIndex}').toggleClass('d-none')">
                                            <i class="fa-solid fa-comment-dots me-1"></i> Phản hồi tiếp
                                        </button>
                                        <div id="tb-replyBox-${rowIndex}" class="d-none mt-2 p-3 bg-light rounded-3 border">
                                            <textarea id="tb-txtReply-${rowIndex}" class="form-control mb-2" rows="2" placeholder="Nhập phản hồi của bạn..."></textarea>
                                            ${svUploadHtml}
                                            <div class="d-flex gap-2 justify-content-end mt-2">
                                                <button class="btn btn-sm btn-light border fw-bold" onclick="$('#tb-replyBox-${rowIndex}').addClass('d-none')">Hủy</button>
                                                <button class="btn btn-sm text-white fw-bold" onclick="sendThongBaoReplyChain(${rowIndex})" id="tb-btnSendReply-${rowIndex}" style="background: #0f4c81;">
                                                    <i class="fa-solid fa-paper-plane me-1"></i> Gửi
                                                </button>
                                            </div>
                                        </div>`;

                                if (isSysAdmin) {
                                    html += `
                                        <div class="mt-2 p-3 rounded-3 bg-white border" style="border-style: dashed !important; border-color: var(--accent-red) !important;">
                                            <h6 class="mb-2" style="color: var(--accent-red); font-size: 13.5px; font-weight: 700;"><i class="fa-solid fa-user-shield me-1"></i> Trả lời vào chuỗi (Admin)</h6>
                                            <textarea id="tb-txtAdminReply-${rowIndex}" class="form-control mb-2" rows="2" placeholder="Nhập trả lời dành cho sinh viên..."></textarea>
                                            ${adminUploadHtml}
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
                            html = '<div class="nt-empty-box bg-light rounded-3 border"><i class="fa-regular fa-comments"></i>Chưa có bình luận nào cho thông báo này. Bạn hãy là người đầu tiên nhé!</div>';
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

        window.copyTBLink = function(url, btnEl) {
            navigator.clipboard.writeText(url).then(() => {
                if (btnEl) {
                    let oldHtml = btnEl.innerHTML;
                    btnEl.classList.add('is-copied');
                    btnEl.innerHTML = '<i class="fa-solid fa-check"></i> Đã sao chép';
                    setTimeout(() => {
                        btnEl.classList.remove('is-copied');
                        btnEl.innerHTML = oldHtml;
                    }, 1800);
                } else {
                    alert("Đã sao chép liên kết thông báo thành công!");
                }
            });
        };

        window.tbDetailFunctionsInjected = true;
    }
        

    let urlParamsTemp = new URLSearchParams(window.location.search);
    let isGuestUser = !!(window.__isGuestSingleNoticeMode || !currentUser || currentUser.isGuest);

    if (isGuestUser) {
        let urlTb = (urlParamsTemp.get('tb') || '').trim().toUpperCase();
        let foundIndex = -1;
        for (let i = 0; i < detailData.length; i++) {
            if (detailData[i] && detailData[i].tbCode && detailData[i].tbCode.toUpperCase() === urlTb) {
                foundIndex = i;
                break;
            }
        }

        if (foundIndex === -1) {
            alert("Liên kết thông báo không tồn tại hoặc chỉ dành cho sinh viên đã đăng nhập!");
            window.location.replace("login.html");
            return;
        }

        let singleData = {};
        singleData[foundIndex] = detailData[foundIndex];
        window.thongBaoData = singleData;

        let guestViewHtml = `
        <div class="row g-3 mt-1 mb-4">
            <div class="col-12 d-none" id="tbMainView"></div>
            <div class="col-12">${detailHtml}</div>
        </div>`;

        if ($('#customViewWrapper').length === 0) {
            $('#tableWrapper').before('<div id="customViewWrapper" class="w-100"></div>');
        }
        $('#customViewWrapper').html(guestViewHtml).removeClass('d-none');
        $('#loadingStatus').addClass('d-none');

        setTimeout(() => viewThongBaoDetail(foundIndex), 30);
        return;
    }
	let hideMainClass = urlParamsTemp.get('tb') ? 'd-none' : '';

    let customViewHtml = `
    <div class="row g-3 mt-1 mb-4">
        <div class="col-12 ${hideMainClass}" id="tbMainView" ${hideMainClass ? 'style="display: none !important;"' : ''}>
            ${mainHtml}
        </div>
        <div class="col-12">
            ${detailHtml}
        </div>
    </div>`;

    if ($('#customViewWrapper').length === 0) {
        $('#tableWrapper').before('<div id="customViewWrapper" class="w-100"></div>');
    }
    $('#customViewWrapper').html(customViewHtml).removeClass('d-none');

    if (heThongItemsHtml === '') {
        $('#tbItemsHeThong').addClass('d-none').html('');
    } else {
        $('#tbItemsHeThong').removeClass('d-none').html(`
            <div class="nt-pinned-strip">
                <div class="nt-pinned-label">
                    <i class="fa-solid fa-thumbtack"></i> Thông báo Hệ thống quan trọng
                </div>
                <div class="row g-2">${heThongItemsHtml}</div>
            </div>
        `);
    }

    if (typeof window.adminShowHidden === 'undefined') window.adminShowHidden = false;
    updateNoticeTabCounts();
    renderThongBaoPage('HocThuat', 1);
    renderThongBaoPage('RenLuyen', 1);
    $('#loadingStatus').addClass('d-none');

    try { renderDeadlinesOnNoticePage(); } catch (e) { console.error(e); }
    try { if (typeof updateNoticeQuickQABadge === 'function') updateNoticeQuickQABadge(); } catch (e) { console.error(e); }
    try { if (typeof updatePersonalNotificationBell === 'function') updatePersonalNotificationBell(); } catch (e) { console.error(e); }
    try { if (typeof refreshExamCountdownUI === 'function') refreshExamCountdownUI(); } catch (e) { console.error(e); }
    try { if (typeof applyKaTeX === 'function') applyKaTeX('customViewWrapper'); } catch (e) { console.error(e); }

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
};
function extractDeadline(text) {
    if (!text) return null;
    // Tìm kiếm chuỗi "Hết hạn lúc HH:MM Ngày DD/MM/YYYY" (Có thể khuyết giờ)
let match = text.match(/(?:Hết hạn|DEADLINE\s*=\s*)(?:lúc\s*)?(\d{1,2}:\d{2})?\s*(?:Ng(?:à|&agrave;)y\s*)?(\d{1,2}\/\d{1,2}\/(\d{2,4}))/i);
    if (match) {
        let timeStr = match[1] || "23:59"; // Mặc định 23:59 nếu thầy cô không ghi giờ
        let dateStr = match[2];
        let [day, month, year] = dateStr.split('/');
	if (year.length === 2) year = "20" + year;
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
            let parentCard = $(this).closest('.nt-item, .nt-pinned-card');
            if (parentCard.length && parentCard.hasClass('is-new-item')) {
                parentCard.removeClass('is-new-item');
                parentCard.find('.nt-item-icon, .nt-pinned-icon').removeClass('is-new-icon');
                parentCard.find('.nt-badge-new').remove();
            }

            if ($(this).hasClass('tb-countdown-list')) {
                $(this).hide();
            } else {
                $(this).html('<i class="fa-solid fa-circle-exclamation me-1"></i> Đã hết hạn');
                $(this).removeClass('active-timer').addClass('expired-timer');
                $(this).show();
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
       // 3. Render ngay thẻ Deadline và Kỳ thi lên giao diện Thông báo
        renderDeadlinesOnNoticePage();
        if (typeof updatePersonalNotificationBell === 'function') updatePersonalNotificationBell();
        
    }).fail(function() {
        console.error("Lỗi khi kết nối tải dữ liệu TKB hoặc Deadline.");
    });
}

function renderDeadlinesOnNoticePage() {
    // Đã chuyển toàn bộ nhắc Deadline & Lịch kiểm tra sang Chuông thông báo cá nhân
    $('#tbItemsHeThong .mini-dl-capsule').remove();
    if ($('#tbItemsHeThong').children().length === 0) {
        $('#tbItemsHeThong').addClass('d-none');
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

// =========================================================================
// GỬI THÔNG BÁO SANG GOOGLE CLASSROOM (DÀNH CHO ADMIN)
// Lớp: https://classroom.google.com/c/ODI0MjY2NDc0OTQx?cjc=vtxiagi4
// Course ID (giải mã Base64): 824266474941
// =========================================================================
const APMA_CLASSROOM_COURSE_ID = "824266474941";
const APMA_CLASSROOM_URL = "https://classroom.google.com/c/ODI0MjY2NDc0OTQx?cjc=vtxiagi4";

function htmlToClassroomPlainText(htmlStr) {
    if (!htmlStr) return "";
    let s = String(htmlStr);
    // Đổi thẻ ảnh tùy chỉnh [IMG] thành dòng mô tả gọn
    s = s.replace(/\[IMG(?:=.*?)?\](.*?)\[\/IMG\]/gi, "\n🖼️ Hình ảnh: $1\n");
    // Giữ xuống dòng cho các thẻ khối HTML
    s = s.replace(/<\s*br\s*\/?>/gi, "\n")
         .replace(/<\/\s*(p|div|tr|h[1-6]|blockquote)\s*>/gi, "\n")
         .replace(/<\s*li[^>]*>/gi, "\n• ")
         .replace(/<\/\s*li\s*>/gi, "")
         .replace(/<\/\s*(td|th)\s*>/gi, " | ");

    // Gắn URL ngay cạnh chữ link nếu văn bản chưa có URL
    s = s.replace(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, function(_, href, label) {
        let cleanLabel = label.replace(/<[^>]*>/g, '').trim();
        if (!cleanLabel || cleanLabel.includes(href)) return href;
        return `${cleanLabel} (${href})`;
    });

    let tmp = document.createElement("div");
    tmp.innerHTML = s;
    let plain = (tmp.textContent || tmp.innerText || "")
        .replace(/\u00A0/g, " ")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    return plain;
}

function ensureSendClassroomModal() {
    if ($('#sendClassroomModal').length > 0) return;
    $('body').append(`
    <div class="modal fade" id="sendClassroomModal" tabindex="-1" aria-hidden="true" style="z-index: 1080;">
        <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
            <div class="modal-content border-0 shadow-lg" style="border-radius: 16px; overflow: hidden;">
                <div class="modal-header text-white" style="background: linear-gradient(135deg, #137333, #1e8e3e);">
                    <h6 class="modal-title m-0 fw-bold">
                        <i class="fa-solid fa-chalkboard-user me-2"></i>Gửi thông báo lên Google Classroom
                    </h6>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body p-4 bg-white">
                    <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 p-2 px-3 rounded-3 mb-3" style="background: #e6f4ea; border: 1px solid #ceead6;">
                        <div class="small fw-bold" style="color: #137333;">
                            <i class="fa-solid fa-graduation-cap me-1"></i>Lớp nhận: <code>${APMA_CLASSROOM_COURSE_ID}</code> (Mã mời: <code>vtxiagi4</code>)
                        </div>
                        <a href="${APMA_CLASSROOM_URL}" target="_blank" rel="noopener" class="btn btn-sm btn-light border fw-bold py-0 px-2" style="color: #137333; font-size: 12px;">
                            Mở lớp <i class="fa-solid fa-arrow-up-right-from-square ms-1"></i>
                        </a>
                    </div>

                    <div class="mb-3">
                        <label class="form-label fw-bold small text-muted">Nội dung sẽ đăng lên Bảng tin (có thể chỉnh sửa trước khi gửi)</label>
                        <textarea id="crAnnouncementText" class="form-control" rows="8" style="font-size: 14px; line-height: 1.55;"></textarea>
                    </div>

                    <div class="p-3 rounded-3 bg-light border mb-3">
                        <div class="fw-bold small text-secondary mb-2"><i class="fa-solid fa-paperclip me-1"></i>Liên kết đính kèm thẻ trên Classroom</div>
                        <div class="form-check mb-1">
                            <input class="form-check-input" type="checkbox" id="cbCrAttachWebUrl" checked>
                            <label class="form-check-label small fw-semibold text-dark text-break" for="cbCrAttachWebUrl">
                                Link bài viết trên Web APMA: <span id="crPreviewWebUrl" class="text-primary"></span>
                            </label>
                        </div>
                        <div class="form-check d-none" id="crAttachFileUrlWrap">
                            <input class="form-check-input" type="checkbox" id="cbCrAttachFileUrl" checked>
                            <label class="form-check-label small fw-semibold text-dark text-break" for="cbCrAttachFileUrl">
                                Link đính kèm của thông báo: <span id="crPreviewAttachUrl" class="text-primary"></span>
                            </label>
                        </div>
                    </div>

                    <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
                        <label class="form-label fw-bold small text-muted m-0">Chế độ đăng:</label>
                        <div class="d-flex gap-3">
                            <div class="form-check m-0">
                                <input class="form-check-input" type="radio" name="crPostState" id="crStatePublish" value="PUBLISHED" checked>
                                <label class="form-check-label small fw-bold text-success" for="crStatePublish">Đăng ngay (Công khai)</label>
                            </div>
                            <div class="form-check m-0">
                                <input class="form-check-input" type="radio" name="crPostState" id="crStateDraft" value="DRAFT">
                                <label class="form-check-label small fw-bold text-secondary" for="crStateDraft">Lưu bản nháp (Draft)</label>
                            </div>
                        </div>
                    </div>

                    <div id="crSendResultBox" class="mt-3 d-none"></div>
                </div>
                <div class="modal-footer border-0 bg-light d-flex justify-content-between flex-wrap gap-2">
                    <button type="button" class="btn btn-outline-success fw-bold" onclick="copyAndOpenGoogleClassroom()">
                        <i class="fa-regular fa-copy me-1"></i> Sao chép &amp; Mở Classroom
                    </button>
                    <div class="d-flex gap-2">
                        <button type="button" class="btn btn-light border fw-bold" data-bs-dismiss="modal">Đóng</button>
                        <button type="button" class="btn text-white fw-bold px-4" id="btnConfirmSendClassroom" style="background-color: #137333;" onclick="submitSendToGoogleClassroom()">
                            <i class="fa-solid fa-paper-plane me-1"></i> Đăng lên Classroom
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>`);
}

window.openSendClassroomModal = function(tbIndex) {
    let isSysAdmin = (typeof isCurrentUserSystemAdmin === 'function')
        ? isCurrentUserSystemAdmin()
        : ((typeof isAdmin !== 'undefined' && isAdmin) || (currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008")));

    if (!isSysAdmin) {
        alert("Chức năng này chỉ dành cho Quản trị viên!");
        return;
    }

    let data = window.thongBaoData && window.thongBaoData[tbIndex];
    if (!data) {
        alert("Không tìm thấy dữ liệu thông báo!");
        return;
    }

    ensureSendClassroomModal();

    let baseUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
    let noticeWebUrl = data.tbCode ? `${baseUrl}?tb=${encodeURIComponent(data.tbCode)}` : window.location.href;
    let attachUrl = String(data.c6 || '').trim();

    let plainBody = htmlToClassroomPlainText(data.c3 || '');
    let lines = [`📢 ${String(data.c2 || '').toUpperCase()}`];
    if (plainBody) lines.push("", plainBody);

    if (data.deadlineTime) {
        let d = new Date(data.deadlineTime);
        let pad = n => String(n).padStart(2, '0');
        let dlStr = `${pad(d.getHours())}:${pad(d.getMinutes())} ngày ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
        lines.push("", `⏰ Hạn chót: ${dlStr}`);
    }
    if (data.c7) {
        lines.push("", `📌 Ghi chú: ${data.c7}`);
    }
    lines.push("", `🔗 Xem chi tiết & thảo luận trên Web APMA: ${noticeWebUrl}`);

    window.crCurrentWebUrl = noticeWebUrl;
    window.crCurrentAttachUrl = /^https?:\/\//i.test(attachUrl) ? attachUrl : "";

    $('#crAnnouncementText').val(lines.join("\n"));
    $('#crPreviewWebUrl').text(noticeWebUrl);
    $('#cbCrAttachWebUrl').prop('checked', /^https?:\/\//i.test(noticeWebUrl));

    if (window.crCurrentAttachUrl) {
        $('#crPreviewAttachUrl').text(window.crCurrentAttachUrl);
        $('#cbCrAttachFileUrl').prop('checked', true);
        $('#crAttachFileUrlWrap').removeClass('d-none');
    } else {
        $('#cbCrAttachFileUrl').prop('checked', false);
        $('#crAttachFileUrlWrap').addClass('d-none');
    }

    $('#crStatePublish').prop('checked', true);
    $('#crSendResultBox').addClass('d-none').html('');
    $('#sendClassroomModal').modal('show');
};

window.copyAndOpenGoogleClassroom = function() {
    let text = $('#crAnnouncementText').val().trim();
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
        window.open(APMA_CLASSROOM_URL, '_blank', 'noopener');
        $('#crSendResultBox')
            .removeClass('d-none')
            .html('<div class="alert alert-success py-2 px-3 small m-0"><i class="fa-solid fa-check me-1"></i>Đã sao chép nội dung vào khay nhớ tạm và mở lớp Google Classroom. Bạn chỉ cần dán (Ctrl + V) vào ô thông báo!</div>');
    }).catch(() => {
        window.open(APMA_CLASSROOM_URL, '_blank', 'noopener');
    });
};

window.submitSendToGoogleClassroom = function() {
    let text = $('#crAnnouncementText').val().trim();
    if (!text) {
        alert("Nội dung thông báo không được để trống!");
        return;
    }

    let state = $('input[name="crPostState"]:checked').val() || 'PUBLISHED';
    let links = [];
    if ($('#cbCrAttachWebUrl').is(':checked') && /^https?:\/\//i.test(window.crCurrentWebUrl || '')) {
        links.push(window.crCurrentWebUrl);
    }
    if ($('#cbCrAttachFileUrl').is(':checked') && /^https?:\/\//i.test(window.crCurrentAttachUrl || '')) {
        if (!links.includes(window.crCurrentAttachUrl)) links.push(window.crCurrentAttachUrl);
    }

    let btn = $('#btnConfirmSendClassroom');
    let origHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-1"></i> Đang gửi...').prop('disabled', true);
    $('#crSendResultBox').addClass('d-none').html('');

    postToGAS({
        action: "postToGoogleClassroom",
        mssv: currentUser ? currentUser.mssv : "",
        courseId: APMA_CLASSROOM_COURSE_ID,
        text: text,
        links: links,
        state: state
    }, function(res) {
        btn.html(origHtml).prop('disabled', false);
        let parsed = typeof res === 'string'
            ? (() => { try { return JSON.parse(res); } catch (e) { return { success: false, message: res }; } })()
            : res;

        if (parsed && parsed.success) {
            let openLink = parsed.alternateLink || APMA_CLASSROOM_URL;
            $('#crSendResultBox')
                .removeClass('d-none')
                .html(`<div class="alert alert-success py-2 px-3 small m-0 d-flex justify-content-between align-items-center flex-wrap gap-2">
                           <span><i class="fa-solid fa-circle-check me-1"></i>${parsed.message || 'Đã gửi lên Google Classroom thành công!'}</span>
                           <a href="${openLink}" target="_blank" rel="noopener" class="btn btn-sm btn-success fw-bold py-0 px-2">Xem bài đăng</a>
                       </div>`);
        } else {
            let errMsg = (parsed && parsed.message) ? parsed.message : "Không thể gửi tự động lên Google Classroom.";
            $('#crSendResultBox')
                .removeClass('d-none')
                .html(`<div class="alert alert-danger py-2 px-3 small m-0">
                           <i class="fa-solid fa-triangle-exclamation me-1"></i>${errMsg}<br>
                           <span class="text-muted">Mẹo: Bạn có thể bấm nút <b>Sao chép &amp; Mở Classroom</b> bên trái để đăng thủ công ngay.</span>
                       </div>`);
        }
    }, function() {
        btn.html(origHtml).prop('disabled', false);
        $('#crSendResultBox')
            .removeClass('d-none')
            .html('<div class="alert alert-danger py-2 px-3 small m-0"><i class="fa-solid fa-triangle-exclamation me-1"></i>Lỗi kết nối máy chủ Apps Script!</div>');
    });
};