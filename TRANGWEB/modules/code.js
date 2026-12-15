// =========================================================================
// TRANGWEB/modules/code.js — KHÔNG GIAN CODE, SHARE CODE & RUN CODE UPCODER
// =========================================================================

window.copyShareCodeDirect = function(index, btnElement) {
    let item = window.shareCodeList[index];
    
    // Bóc tách Code thô từ Markdown (y hệt cách bóc tách của hàm Sửa Code)
    let rawCode = item.codeContent.replace(/^```[a-zA-Z\+\#]*\n?/g, '').replace(/\n?```$/g, '');
    
    navigator.clipboard.writeText(rawCode).then(() => {
        let originalHtml = btnElement.innerHTML;
        let originalBg = btnElement.style.background;
        let originalColor = btnElement.style.color;
        
        // Đổi giao diện sang trạng thái thành công (Nút xanh lá)
        btnElement.innerHTML = '<i class="fa-solid fa-check"></i> Đã Copy';
        btnElement.style.background = '#16a34a'; 
        btnElement.style.color = '#ffffff';
        
        // Trả lại trạng thái ban đầu sau 2 giây
        setTimeout(() => {
            btnElement.innerHTML = originalHtml;
            btnElement.style.background = originalBg;
            btnElement.style.color = originalColor;
        }, 2000);
    }).catch(err => {
        alert('Trình duyệt không hỗ trợ copy tự động!');
    });
};

// 2. Kiểm tra ShareCode có bài mới chưa bình luận
// 2. Kiểm tra ShareCode có bài mới chưa bình luận
function checkNewShareCodeGlobal() {
    $.ajax({
        url: SCRIPT_URL + "?action=getShareCodeData",
        method: "GET",
        dataType: "json",
        success: function(data) {
            if (!data || data.length === 0) {
                window.isShareCodeNew = false;
                updateSidebarThaoLuanBadge();
                return;
            }

            let nowTime = new Date().getTime();
            let oneDayMs = 24 * 60 * 60 * 1000; // 1 ngày
            let hasGlobalNew = false;
            let newCategories = {};

            data.forEach(row => {
                let time = row[0] || '';
                let questionRaw = row[2] || '';
                let answer = row[3] || '';

                let categoryMatch = questionRaw.match(/^\[SHARECODE\|(.*?)(?:\|(.*))?\]/);
                if (categoryMatch) {
                    let category = categoryMatch[1].trim();
                    // Thay đoạn cũ bằng:
let cleanCat = category.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();

                    // Bóc tách ngày giờ thông minh, bao trọn mọi định dạng
                    let postDate = null;
                    let match2 = time.match(/(\d{1,2}):(\d{2})\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/); // Dạng HH:MM DD/MM/YYYY
                    let match1 = time.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/); // Dạng DD/MM/YYYY HH:MM
                    
                    if (match2) {
                        postDate = new Date(parseInt(match2[5]), parseInt(match2[4]) - 1, parseInt(match2[3]), parseInt(match2[1]), parseInt(match2[2]), 0);
                    } else if (match1) {
                        let h = match1[4] ? parseInt(match1[4]) : 0;
                        let m = match1[5] ? parseInt(match1[5]) : 0;
                        postDate = new Date(parseInt(match1[3]), parseInt(match1[2]) - 1, parseInt(match1[1]), h, m, 0);
                    }

                    let isCommented = answer.trim() !== "";
                    let isWithinOneDay = true;

                    if (postDate && (nowTime - postDate.getTime() > oneDayMs)) {
                        isWithinOneDay = false; // Tắt chữ "Mới" nếu qua 24 giờ
                    }

                    if (!isCommented && isWithinOneDay) {
                        hasGlobalNew = true;
                        newCategories[cleanCat] = true;
                    }
                }
            });
if (currentUser && !currentUser.isGuest) {
    let myCleanMssv = currentUser.mssv.replace(/\./g, "").toLowerCase();
    window.personalUnreadShareCode = data.filter(row => {
    let authorCleanMssv = String(row[1] || '').trim().replace(/[-|.]/g, '').toLowerCase();
    let answer = row[3] || ''; // Lấy dữ liệu cột bình luận
    
    // Chỉ lấy thông báo của những bài ĐÃ CÓ BÌNH LUẬN (answer không rỗng)
    return authorCleanMssv === myCleanMssv && answer.trim() !== "" && (row[7] === 'UNREAD' || row[7] === 'READ');
});
    updatePersonalNotificationBell();
}
            window.isShareCodeNew = hasGlobalNew;
            updateSidebarThaoLuanBadge();

            $('.badge-sharecode-cat').addClass('d-none');
            for (let cleanCat in newCategories) {
                $('#badge-share-' + cleanCat).removeClass('d-none');
            }
        }
    });
}

let shareCodeEditor;

let currentShareCategory = "";

let currentShareLang = "cpp";

let editingShareRowIndex = -1; // Biến theo dõi đang Sửa hay Đăng mới

$(document).ready(function() {
    if ($('#shareCodeEditorContainer').length) {
        shareCodeEditor = ace.edit("shareCodeEditorContainer");
        shareCodeEditor.setTheme("ace/theme/textmate"); 
        shareCodeEditor.session.setMode("ace/mode/c_cpp");
        shareCodeEditor.setOptions({ fontSize: "15px", showPrintMargin: false });
    }
});

// 1. Mở màn hình Thảo luận chung
// 1. Mở màn hình Thảo luận chung
function openShareCodeSection() { 
    document.title = "Thảo luận | APMA K51 HCMUE";
    resetNavActive(); 
    $('#btnNavShareCode').addClass('active'); 
    $('#shareCodeSection').removeClass('d-none'); 
    
    // Đảm bảo bật lại màn hình chọn môn và tắt các khung chi tiết
    $('#shareCategoryView').removeClass('d-none');
    $('#shareContentView').addClass('d-none');
    $('#groupLinksView').addClass('d-none');
    
    if (typeof window.setDetailedView === 'function') window.setDetailedView("Tiện ích");
    if (typeof initNoticePublicChat === 'function') initNoticePublicChat();
    // Nếu không có tham số category trên URL thì mới trở về danh mục Thảo luận tổng
    let urlParams = new URLSearchParams(window.location.search);
    if (!urlParams.get('category')) {
        backToShareCategories();
    }
    
    if(window.innerWidth < 992) { sidebar.classList.remove('show'); overlay.classList.remove('show'); } 
    if (currentUser) { $('#txtMSSVShareCode').val(currentUser.mssv).prop('readonly', true).css({ 'background-color': '#e9ecef', 'cursor': 'not-allowed' }); } 
    else { $('#txtMSSVShareCode').val('').prop('readonly', false).css({ 'background-color': '#ffffff', 'cursor': 'text' }); }
}

// 2. Thoát khỏi môn Code -> Trở về danh mục Thảo luận tổng & Phục hồi URL về ?view=sharecode
function backToShareCategories() {
    $('#shareContentView').addClass('d-none');
$('#groupLinksView').addClass('d-none');
    $('#shareCategoryView').removeClass('d-none');
    if (typeof window.setDetailedView === 'function') window.setDetailedView("Tiện ích");
    // Phục hồi lại đường link Thảo luận chung (?view=tienich)
    updateSystemUrl('view', 'tienich');
}

// 1. Hai biến lưu tạm thông tin môn học sinh viên muốn mở
window.pendingShareCategory = "";

window.pendingShareLang = "";

// 2. Hàm khi click vào môn học (Đã tắt yêu cầu nhập mật khẩu)
window.openShareCategory = function(categoryName, lang) {
    executeOpenShareCategory(categoryName, lang);
};

// 3. Hàm kiểm tra mật khẩu khi ấn nút "Mở khóa"
window.verifyCodeSpacePassword = function() {
    let pass = $('#txtCodeSpacePass').val();
    
    if (!pass || pass.trim().toUpperCase() !== "ANALYSIS VA PHAN VI DU") {
        // Báo lỗi bằng chữ đỏ
        $('#codeSpaceAuthError').removeClass('d-none');
        // Kèm hiệu ứng nháy đỏ viền ô input
        $('#txtCodeSpacePass').addClass('is-invalid');
        setTimeout(() => $('#txtCodeSpacePass').removeClass('is-invalid'), 1000);
        return;
    }
    
    // Nếu nhập ĐÚNG -> Đóng modal và gọi hàm mở Không gian code
    $('#codeSpaceAuthModal').modal('hide');
    executeOpenShareCategory(window.pendingShareCategory, window.pendingShareLang);
};

// 4. Hàm thực thi việc bung giao diện Không gian code (Code cũ của bạn)
window.executeOpenShareCategory = function(categoryName, lang) {
    currentShareCategory = categoryName;
    currentShareLang = lang;
    
    $('#currentShareTitle').text(categoryName);
    $('#shareCategoryView').addClass('d-none');
    $('#shareContentView').removeClass('d-none');
    if (typeof window.setDetailedView === 'function') window.setDetailedView("Tiện ích - Không gian Code - " + categoryName);
    
    let cleanCategory = categoryName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").replace(/[^a-zA-Z0-9]/g, "");
    let cleanPath = window.location.pathname;
    let newUrl = cleanPath + `?view=sharecode&category=${cleanCategory}`;
    window.history.pushState({ path: newUrl }, '', newUrl);

    if(lang === 'python') shareCodeEditor.session.setMode("ace/mode/python");
    else shareCodeEditor.session.setMode("ace/mode/c_cpp");
    
    shareCodeEditor.resize(); 
    cancelEditShareCode(); 
    loadShareCodeData();
    
    let urlParams = new URLSearchParams(window.location.search);
    let catParam = urlParams.get('category');
    if (catParam === 'CauTrucDuLieu' || catParam === 'Cấu trúc dữ liệu') {
        executeOpenShareCategory('Cấu trúc dữ liệu', 'cpp');
    }
};

function sendShareCode() {
    let mssvValue = currentUser ? currentUser.mssv : $('#txtMSSVShareCode').val().trim(); 
    let rawCode = shareCodeEditor.getValue().trim();
    let maBai = $('#txtMaBai').val().trim();
    let description = $('#txtShareCodeDescription').val().trim();
    if (!mssvValue) { alert("Vui lòng nhập MSSV!"); return; } 
    if (!rawCode) { alert("Bạn chưa nhập mã nguồn để chia sẻ!"); return; }
    
    let qText = `[SHARECODE|${currentShareCategory}|${maBai}] \n${description}\n\n` + "```" + currentShareLang + "\n" + rawCode + "\n```";

    let btn = $('#btnSubmitShareCode'); 
    let originalHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i> Đang xử lý...').prop('disabled', true);
    
    let actionName = (editingShareRowIndex !== -1) ? "updateShareCode" : "submitShareCode";
    let payload = { action: actionName, mssv: mssvValue, codeData: qText };
    if (editingShareRowIndex !== -1) payload.rowIndex = editingShareRowIndex;
    
    postToGAS(payload, function(response) { 
        alert(response); 
        cancelEditShareCode();
        btn.html(originalHtml).prop('disabled', false); 
        loadShareCodeData(); 
    }, function() { 
        alert("Lỗi kết nối máy chủ!"); 
        btn.html(originalHtml).prop('disabled', false); 
    });
}

window.editShareCode = function(buttonElement, rowIndex, maBai) {
    let codeBlock = $(buttonElement).closest('.qa-item').find('code').first();
    if(codeBlock.length > 0) {
        let rawText = codeBlock.text();
        shareCodeEditor.setValue(rawText);
        $('#txtMaBai').val(maBai);
        editingShareRowIndex = rowIndex; 
        
$('#shareCodeFormTitle').html('<i class="fa-solid fa-pen-to-square me-2 text-primary"></i>Đang chỉnh sửa code trực tiếp');
    $('#btnSubmitShareCode').html('<i class="fa-solid fa-floppy-disk me-2"></i> Lưu chỉnh sửa').css('background', '#0f4c81');
        $('#btnCancelEditCode').removeClass('d-none');
        
        $('html, body').animate({ scrollTop: $('#shareCodeEditorContainer').offset().top - 100 }, 500);
    }
};

function cancelEditShareCode() {
    shareCodeEditor.setValue(''); 
    $('#txtMaBai').val('');
$('#txtShareCodeDescription').val('');
    editingShareRowIndex = -1;
    
    $('#shareCodeFormTitle').html('<i class="fa-solid fa-pen-nib me-2"></i>Soạn thảo Code mới');
    // Thay đổi màu nền ở đây thành #0f4c81
    $('#btnSubmitShareCode').html('<i class="fa-solid fa-share-nodes me-2"></i> Chia sẻ Code này').css('background', '#0f4c81');
    $('#btnCancelEditCode').addClass('d-none');
}

// 1. Hàm tải dữ liệu và tạo khung Danh sách + Khung Chi tiết ẩn
// Cập nhật hàm loadShareCodeData() trong TRANGWEB/qa.js
// Thêm biến toàn cục để lưu từ điển tên sinh viên
// Thêm biến toàn cục để lưu từ điển tên sinh viên
window.allUsersMap = null;

function loadShareCodeData() {
    $('#shareCodeListArea').html(''); 
    $('#shareCodeLoadingStatus').removeClass('d-none');
    
    let activeUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    let isSystemAdmin = activeUser && (activeUser.mssv === "51.01.108.008" || activeUser.mssv === "5101108008");

    // Tự động kéo danh sách sinh viên 1 lần duy nhất cho Admin
    let userMapPromise = new Promise((resolve) => {
        if (isSystemAdmin && !window.allUsersMap) {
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
                error: () => resolve() // Lỗi mạng thì vẫn cho chạy tiếp
            });
        } else {
            resolve();
        }
    });

    userMapPromise.then(() => {
        $.ajax({ 
            url: SCRIPT_URL + "?action=getShareCodeData", 
            method: "GET", 
            dataType: "json", 
            success: function(data) {
                $('#shareCodeLoadingStatus').addClass('d-none');
                if (!data || data.length === 0) {
                    $('#shareCodeListArea').html(`<div class="text-center p-4 text-muted"><i class="fa-solid fa-laptop-code fs-2 mb-2"></i><br>Học phần <b>${currentShareCategory}</b> chưa có bài chia sẻ nào.</div>`);
                    return;
                }
                
                window.shareCodeList = []; 
                let rawList = [];
                let nowTime = new Date().getTime();
                let oneDayMs = 24 * 60 * 60 * 1000;

                data.forEach(row => {
                    let questionRaw = row[2] || '';
                    let targetTag = `[SHARECODE|${currentShareCategory}`;
                    if (!questionRaw.startsWith(targetTag)) return;
                    
                    let time = row[0] || ''; 
                    // Loại bỏ tất cả khoảng trắng, gạch ngang, v.v. để lấy mssv gốc
                    let rawAuthor = String(row[1] || '').trim().replace(/[-|]/g, '');
                    let displayMssv = maskMSSV(rawAuthor); 
                    
                    // ==========================================
                    // 1. NẾU LÀ ADMIN ĐANG XEM -> LẤY TÊN TỪ MAP
                    // ==========================================
                    if (isSystemAdmin) {
    let userObj = window.allUsersMap ? window.allUsersMap[rawAuthor] : null;
    let fullName = userObj ? userObj.name : null;
                        if (fullName) {
                            let shortName = getNaturalShortName(fullName);
                            displayMssv = `${rawAuthor} - ${shortName}`;
                        } else {
                            displayMssv = rawAuthor; 
                        }
                    } 
                    // ==========================================
                    // 2. NẾU TÁC GIẢ BÀI VIẾT ĐANG TỰ XEM BÀI CỦA MÌNH
                    // ==========================================
                    else if (activeUser && activeUser.mssv) {
                        // So sánh chuẩn hóa (bỏ dấu chấm)
                        let myCleanMssv = activeUser.mssv.replace(/\./g, "");
                        let authorCleanMssv = rawAuthor.replace(/\./g, "");
                        
                        if (myCleanMssv === authorCleanMssv) {
                            let shortName = getNaturalShortName(activeUser.name);
                            displayMssv = `${rawAuthor} - ${shortName} (Bạn)`;
                        }
                    }
                    // ==========================================

                    let answer = row[3] || ''; 
                    let rowIndex = row[6];
                    
                    let categoryMatch = questionRaw.match(/^\[SHARECODE\|(.*?)(?:\|(.*))?\]/);
                    let maBaiValue = 'CODE KHÔNG TÊN';
                    
                    if (categoryMatch) {
                        if (categoryMatch[2] && categoryMatch[2].trim() !== "undefined") {
                            maBaiValue = categoryMatch[2].trim();
                        }
                        questionRaw = questionRaw.replace(/^\[SHARECODE\|.*?\]\s*/, '');
                    }

                    let postDate = null;
                    let match2 = time.match(/(\d{1,2}):(\d{2})\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/);
                    let match1 = time.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
                    if (match2) {
                        postDate = new Date(parseInt(match2[5]), parseInt(match2[4]) - 1, parseInt(match2[3]), parseInt(match2[1]), parseInt(match2[2]), 0);
                    } else if (match1) {
                        let h = match1[4] ? parseInt(match1[4]) : 0;
                        let m = match1[5] ? parseInt(match1[5]) : 0;
                        postDate = new Date(parseInt(match1[3]), parseInt(match1[2]) - 1, parseInt(match1[1]), h, m, 0);
                    }

                    let isCommented = answer.trim() !== "";
                    let isWithinOneDay = true;
                    if (postDate && (nowTime - postDate.getTime() > oneDayMs)) {
                        isWithinOneDay = false;
                    }
                    let isNew = !isCommented && isWithinOneDay;

                    rawList.push({
                        time: time, author: displayMssv, rawAuthor: rawAuthor, // Giữ nguyên MSSV thuần
                        maBai: maBaiValue, codeContent: questionRaw, answer: answer, rowIndex: rowIndex, isNew: isNew
                    });
                });

              // === BẮT ĐẦU ĐOẠN CODE THAY THẾ ===
                
// 1. Tách danh sách theo ưu tiên: Mới (Của tôi) -> Mới (Người khác) -> Cũ (Gần nhất)
let activeUserObj = JSON.parse(localStorage.getItem('currentUser')) || null;
let myCleanMssv = activeUserObj ? activeUserObj.mssv.replace(/\./g, "") : "";

let newMyCodes = [];
let newOtherCodes = [];
let oldCodes = [];

// Duyệt ngược mảng để đảm bảo các bài đăng gần nhất (nằm cuối) luôn được lên đầu
for (let i = 0; i <= rawList.length - 1; i++) {
    let item = rawList[i];
    let authorCleanMssv = item.rawAuthor.replace(/\./g, "");
    let isMyCode = (myCleanMssv !== "" && authorCleanMssv === myCleanMssv);
    
    if (item.isNew) {
        if (isMyCode) {
            newMyCodes.push(item);      // [Nhóm 1] Có chữ Mới + Code của Tác giả
        } else {
            newOtherCodes.push(item);   // [Nhóm 2] Có chữ Mới + Code của SV khác
        }
    } else {
        oldCodes.push(item);            // [Nhóm 3] Không có chữ Mới (Đã tự động xếp gần nhất do duyệt ngược)
    }
}

// Gộp lại: Đẩy toàn bộ vào danh sách hiển thị theo đúng thứ tự ưu tiên
window.shareCodeList = newMyCodes.concat(newOtherCodes, oldCodes);

                // 2. Render giao diện danh sách thẻ
                let gridHtml = '<div class="row g-3">'; 
                window.shareCodeList.forEach((item, arrayIndex) => {
                    
                    let authorCleanMssv = item.rawAuthor.replace(/\./g, "");
                    let isMyCode = (myCleanMssv !== "" && authorCleanMssv === myCleanMssv);
                    
                    let newBadgeHtml = item.isNew 
    ? `<span class="badge-new-qa position-absolute shadow-sm" style="top: 12px; left: 12px; z-index: 10; padding: 2px 8px;">Mới</span>` 
    : '';
                    
                    // Thêm nhãn "Của bạn" vào góc phải
                    let myBadgeHtml = isMyCode 
                        ? `<span class="badge bg-success position-absolute shadow-sm" style="top: 8px; right: 8px; z-index: 10; font-size: 10px;"><i class="fa-solid fa-user-check me-1"></i>Bạn</span>` 
                        : `<div class="card-sharecode-badge"><i class="fa-solid fa-code"></i></div>`;
                        
                    // Đổi màu icon trung tâm thành tông xanh lá nếu là bài của mình
                    let iconStyle = isMyCode ? 'background: linear-gradient(135deg, #dcfce7 0%, #86efac 100%); color: #166534;' : '';
                    
                    gridHtml += `
                    <div class="col-6 col-md-4 col-lg-2">
                        <div class="card-sharecode-box position-relative" onclick="openShareCodeDetail(${arrayIndex})">
                            ${newBadgeHtml}
                            ${myBadgeHtml}
                            <div class="card-sharecode-icon" style="${iconStyle}">
                                <i class="fa-solid fa-file-code"></i>
                            </div>
                            <div class="card-sharecode-body">
                                <h6 class="card-sharecode-title" title="${item.maBai}">${item.maBai}</h6>
                                <div class="card-sharecode-meta">
                                    <span class="meta-author"><i class="fa-solid fa-user-circle me-1"></i>${item.author}</span>
                                    <span class="meta-time"><i class="fa-regular fa-clock me-1"></i>${item.time}</span>
                                </div>
                            </div>
                            <div class="card-sharecode-footer">
                                <span>Xem chi tiết</span>
                                <i class="fa-solid fa-arrow-right"></i>
                            </div>
                        </div>
                    </div>`;
                });
                gridHtml += '</div>';
                
                // === KẾT THÚC ĐOẠN CODE THAY THẾ ===
                
                if (window.shareCodeList.length === 0) {
                    gridHtml = `<div class="text-center p-4 text-muted"><i class="fa-solid fa-laptop-code fs-2 mb-2"></i><br>Học phần <b>${currentShareCategory}</b> chưa có code nào. Hãy chia sẻ!</div>`;
                }
                
                let finalHtml = `
                    <div id="shareCodeListWrapper">${gridHtml}</div>
                    <div id="shareCodeDetailWrapper" class="d-none"></div>
                `;
                $('#shareCodeListArea').html(finalHtml); 
            }
        });
    });
}

function processFormattedText(text) {
    if (!text) return "";
    
    // Nếu trong văn bản đã chứa các thẻ HTML cấu trúc (p, table, div, br), giữ nguyên không chèn thêm <br>
    if (/(<p>|<table>|<div>|<br\s*\/?>)/i.test(text)) {
        return text;
    }
    
    // Nếu là văn bản thuần (plain text), chuyển \n thành <br>
    return text.replace(/\n/g, '<br>');
}

window.openShareCodeDetail = function(index) {
    let item = window.shareCodeList[index];
    if(!item) return;
	if (typeof window.setDetailedView === 'function') {
        window.setDetailedView(`Tiện ích - Không gian Code - ${currentShareCategory} - Mã bài: ${item.maBai}`);
    }
    let questionFormatted = formatCodeBlocks(item.codeContent);
    let threadHtml = item.answer.trim() !== "" ? parseThread(item.answer, item.rowIndex) : '';
	
    // KIỂM TRA QUYỀN CHỈNH SỬA
    let canEdit = false;
    if (currentUser) {
        if (currentUser.mssv === "51.01.108.008" || currentUser.mssv === item.rawAuthor) {
            canEdit = true;
        }
    }

    // TẠO NHÓM NÚT THAO TÁC (COPY & SỬA CODE) Ở ĐÂY
    let actionBtnsHtml = `<div class="d-flex align-items-center gap-2">
        <button class="btn fw-bold shadow-sm" style="background: #e0f2fe; color: #0369a1; border-radius: 8px; transition: all 0.2s;" onclick="copyShareCodeDirect(${index}, this)">
            <i class="fa-regular fa-copy"></i> Copy Code
        </button>`;
    
    if (canEdit) {
        actionBtnsHtml += `
        <button class="btn text-white fw-bold shadow-sm" style="background: var(--primary-color); border-radius: 8px; transition: all 0.2s;" onclick="editShareCodeDirect(${index})">
            <i class="fa-solid fa-pen-to-square"></i> Sửa Code
        </button>`;
    }
    actionBtnsHtml += `</div>`;

    let html = `
        <div class="tb-detail-box shadow-sm mb-4" style="border: 1px solid var(--primary-color);">
            <div class="tb-header-blue" style="cursor: pointer; background: linear-gradient(135deg, #0f4c81, #1664a8);" onclick="backToShareCodeList()">
                <i class="fa-solid fa-arrow-left me-2"></i> Trở lại <span class="mx-2">|</span> <i class="fa-solid fa-laptop-code me-2"></i> Chi tiết Share Code
            </div>
            
            <div class="tb-detail-body p-4 p-md-5">
                <!-- Thêm flex-wrap và gap-3 để trên điện thoại các nút tự xuống dòng không bị đè chữ -->
                <div class="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom flex-wrap gap-3">
                    <div>
                        <h4 class="text-primary fw-bold mb-2"><i class="fa-solid fa-hashtag me-2"></i>Mã bài: ${item.maBai}</h4>
                        <div class="qa-time m-0"><i class="fa-regular fa-clock"></i> ${item.time} <span class="mx-3">|</span> Tác giả: <strong class="text-secondary">${item.author}</strong></div>
                    </div>
                    ${actionBtnsHtml}
                </div>
                
                <div class="qa-question" style="font-size: 16px;">${questionFormatted}</div>
                ${threadHtml ? `<div class="mt-5">${threadHtml}</div>` : ''}
                
                <div class="vote-action-bar mt-5 pt-4 border-top">
                    <button class="btn btn-outline-primary fw-bold px-4" onclick="$('#shareReplyBox-${item.rowIndex}').toggleClass('d-none')">
                        <i class="fa-solid fa-comments"></i> Bình luận / Góp ý
                    </button>
                </div>
                
                <div id="shareReplyBox-${item.rowIndex}" class="reply-box d-none mt-3 p-4 bg-light rounded border-primary">
                    <textarea id="txtShareReply-${item.rowIndex}" class="form-control mb-3 border-primary" rows="3" placeholder="Góp ý hoặc chèn code vào đây..."></textarea>
                    <button class="btn btn-primary fw-bold px-4" onclick="sendShareCodeReply(${item.rowIndex})" style="background: var(--primary-color); border:none;"><i class="fa-solid fa-paper-plane me-2"></i>Gửi bình luận</button>
                </div>
            </div>
        </div>`;

    $('#shareCodeDetailWrapper').html(html);
    
    $('#shareCodeListWrapper').addClass('d-none');
    $('#shareCodeDetailWrapper').removeClass('d-none');
    
    window.scrollTo({ top: $('#shareCodeDetailWrapper').offset().top - 80, behavior: 'smooth' });
    
    if (window.Prism) {
        setTimeout(() => { 
            Prism.highlightAllUnder(document.getElementById('shareCodeDetailWrapper')); 
            applyKaTeX('shareCodeDetailWrapper');
        }, 50);
    }
};

// 3. Hàm xử lý nút "Trở lại"
window.backToShareCodeList = function() {
    $('#shareCodeDetailWrapper').addClass('d-none');
    $('#shareCodeListWrapper').removeClass('d-none');
	if (typeof window.setDetailedView === 'function') window.setDetailedView("Tiện ích - Không gian Code - " + currentShareCategory);
};

// Hàm xử lý gửi bình luận / góp ý trong phần Share Code
window.sendShareCodeReply = function(rowIndex) { 
    let replyText = $(`#txtShareReply-${rowIndex}`).val().trim(); 
    if (!replyText) { alert("Vui lòng nhập nội dung bình luận hoặc góp ý!"); return; } 
    
    let studentMssv = currentUser ? currentUser.mssv : "Khách";
    
    let now = new Date();
    let timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} ${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
    
    let formattedReply = studentMssv + ":::" + timeStr + ":::" + replyText;
    
    let btn = $(`#shareReplyBox-${rowIndex} button`); 
    let originalText = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i>Đang gửi...').prop('disabled', true); 
    
    postToGAS({ 
        action: "replyToShareCode",
        rowIndex: rowIndex, 
        replyText: formattedReply 
    }, function(response) { 
        alert(response); 
        $(`#txtShareReply-${rowIndex}`).val('');
        $(`#shareReplyBox-${rowIndex}`).addClass('d-none');
        btn.html('<i class="fa-solid fa-paper-plane me-2"></i>Gửi bình luận').prop('disabled', false); 

        $.ajax({ 
            url: SCRIPT_URL + "?action=getShareCodeData", 
            method: "GET", 
            dataType: "json", 
            success: function(data) {
                window.shareCodeList = []; 
                let activeUser = JSON.parse(localStorage.getItem('currentUser')) || null;
                let isSystemAdmin = activeUser && (activeUser.mssv === "51.01.108.008" || activeUser.mssv === "5101108008");

                data.forEach(row => {
                    let questionRaw = row[2] || '';
                    let targetTag = `[SHARECODE|${currentShareCategory}`;
                    if (!questionRaw.startsWith(targetTag)) return;
                    
                    let time = row[0] || ''; 
                    let rawAuthor = String(row[1] || '').trim().replace(/[-|]/g, '');
                    let displayMssv = maskMSSV(rawAuthor); 
                    
                    // ==========================================
                    // 1. NẾU LÀ ADMIN ĐANG XEM -> LẤY TÊN TỪ MAP
                    // ==========================================
                    if (isSystemAdmin) {
    let userObj = window.allUsersMap ? window.allUsersMap[rawAuthor] : null;
    let fullName = userObj ? userObj.name : null;
                        if (fullName) {
                            let shortName = getNaturalShortName(fullName);
                            displayMssv = `${rawAuthor} - ${shortName}`;
                        } else {
                            displayMssv = rawAuthor;
                        }
                    } 
                    // ==========================================
                    // 2. NẾU TÁC GIẢ BÀI VIẾT ĐANG TỰ XEM BÀI CỦA MÌNH
                    // ==========================================
                    else if (activeUser && activeUser.mssv) {
                        let myCleanMssv = activeUser.mssv.replace(/\./g, "");
                        let authorCleanMssv = rawAuthor.replace(/\./g, "");
                        
                        if (myCleanMssv === authorCleanMssv) {
                            let shortName = getNaturalShortName(activeUser.name);
                            displayMssv = `${rawAuthor} - ${shortName} (Bạn)`;
                        }
                    }
                    // ==========================================
                    
                    let answer = row[3] || ''; 
                    let rIndex = row[6];
                    
                    let categoryMatch = questionRaw.match(/^\[SHARECODE\|(.*?)(?:\|(.*))?\]/);
                    let maBaiValue = 'CODE KHÔNG TÊN';
                    
                    if (categoryMatch) {
                        if (categoryMatch[2] && categoryMatch[2].trim() !== "undefined") {
                            maBaiValue = categoryMatch[2].trim();
                        }
                        questionRaw = questionRaw.replace(/^\[SHARECODE\|.*?\]\s*/, '');
                    }

                    window.shareCodeList.push({
                        time: time, author: displayMssv, rawAuthor: rawAuthor, // Giữ nguyên MSSV thuần
                        maBai: maBaiValue, codeContent: questionRaw, answer: answer, rowIndex: rIndex
                    });
                });
                
                let currentIndex = window.shareCodeList.findIndex(item => item.rowIndex == rowIndex);
                if(currentIndex !== -1) {
                    openShareCodeDetail(currentIndex); 
                }
            }
        });
    }, function() { 
        alert("Có lỗi xảy ra khi kết nối máy chủ để gửi bình luận."); 
        btn.html(originalText).prop('disabled', false); 
    }); 
};

// 4. Hàm xử lý khi nhấn "Sửa Code" ngay bên trong giao diện Chi tiết
window.editShareCodeDirect = function(index) {
    let item = window.shareCodeList[index];
    
    // BẢO MẬT: Kiểm tra lại quyền một lần nữa trước khi cho phép load form sửa
    if (!currentUser || (currentUser.mssv !== "51.01.108.008" && currentUser.mssv !== item.rawAuthor)) {
        alert("Thao tác bị từ chối: Bạn không có quyền chỉnh sửa mã nguồn của người khác!");
        return;
    }
    
    // Tự động quay về màn hình danh sách trước khi cuộn lên chỗ sửa code
    backToShareCodeList();

    // Bóc tách Code thô từ Markdown
    let rawCode = "";
    let codeMatch = item.codeContent.match(/```[a-zA-Z\+\#]*\n?([\s\S]*?)\n?```/);
    if (codeMatch) {
        rawCode = codeMatch[1];
    }

    // 2. Tách phần Nội dung mô tả (Cắt bỏ khối ```code```)
    let rawDesc = item.codeContent.replace(/```[a-zA-Z\+\#]*\n?[\s\S]*?\n?```/g, '').trim();
	let formattedDesc = rawDesc ? `<div class="mb-3 p-3 rounded" style="background: #f8fafc; border-left: 4px solid #0f4c81; font-size: 15px; line-height: 1.6;">${rawDesc.replace(/\n/g, '<br>')}</div>` : '';
let questionFormatted = formatCodeBlocks(item.codeContent);
    shareCodeEditor.setValue(rawCode);
    $('#txtMaBai').val(item.maBai);
$('#txtShareCodeDescription').val(rawDesc);
    editingShareRowIndex = item.rowIndex; 
    
$('#shareCodeFormTitle').html('<i class="fa-solid fa-pen-to-square me-2 text-primary"></i>Đang chỉnh sửa code trực tiếp');
        $('#btnSubmitShareCode').html('<i class="fa-solid fa-floppy-disk me-2"></i> Lưu chỉnh sửa').css('background', '#0f4c81');
    $('#btnCancelEditCode').removeClass('d-none');
    
    // Cuộn mượt mà lên vị trí khung soạn thảo
    $('html, body').animate({ scrollTop: $('#shareCodeEditorContainer').offset().top - 100 }, 500);
};

// Hàm tìm kiếm mã bài Share Code
window.searchShareCode = function() {
    let keyword = $('#txtSearchShareCode').val().toLowerCase().trim();
    $('#shareCodeListWrapper .col-6').each(function() {
        let maBai = $(this).find('.card-sharecode-title').text().toLowerCase();
        // Nếu mã bài chứa keyword thì hiện, ngược lại ẩn
        if (maBai.includes(keyword)) {
            $(this).removeClass('d-none');
        } else {
            $(this).addClass('d-none');
        }
    });
};

// Biến lưu trữ Toàn bộ mã nguồn trên RAM
window.allSidebarSnippets = [];

window.sidebarCodeCache = [];

// 2. MỞ BẢNG HIỂN THỊ (Gộp Lý thuyết, Code & Bình luận)
window.openSidebarCodeViewer = function(index) {
    let item = window.sidebarCodeCache[index];
    if (!item) return;

    let badgeHtml = item.isMine ? `<span class="badge bg-success ms-2" style="font-size:11px; font-weight:normal;">Của bạn</span>` : `<span class="badge bg-secondary ms-2" style="font-size:11px; font-weight:normal;">${item.author}</span>`;
    $('#sidebarCodeViewerTitle').html(`<i class="fa-solid fa-file-code me-2"></i> ${item.maBai} ${badgeHtml}`);
    
    // Khung hiển thị Lý thuyết
    let theoryBox = $('#sidebarTheoryViewerContent');
    if (item.theory && item.theory.trim() !== "") {
        let formattedTheory = item.theory;
        if (!/(<p>|<table>|<ul>|<li>|<div>|<br\s*\/?>)/i.test(formattedTheory)) {
            formattedTheory = formattedTheory.replace(/\n/g, '<br>');
        } else {
            formattedTheory = formattedTheory.replace(/\n/g, ' '); 
        }
        formattedTheory = formattedTheory.replace(/(<p>&nbsp;<\/p>|<p><\/p>)/gi, '').trim();

        theoryBox.html(`<div class="fw-bold text-success mb-2"><i class="fa-solid fa-align-left me-1"></i> Lý thuyết / Phân tích:</div>${formattedTheory}`).removeClass('d-none');
    } else {
        theoryBox.addClass('d-none').html('');
    }

    // Khung hiển thị Code
    let codeWrapper = $('#sidebarCodeWrapper');
    let btnCopy = $('#btnSidebarCopyCode');
    
    if (item.code && item.code.trim() !== "") {
        let escapedCode = item.code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        let codeElem = $('#sidebarCodeViewerContent');
        codeElem.removeClass().addClass(`language-${item.lang}`);
        codeElem.html(escapedCode);
        
        codeWrapper.removeClass('d-none');
        btnCopy.removeClass('d-none'); 
        
        if (window.Prism) {
            Prism.highlightElement(document.getElementById('sidebarCodeViewerContent'));
        }
    } else {
        codeWrapper.addClass('d-none');
        btnCopy.addClass('d-none'); 
    }

    // XỬ LÝ HIỂN THỊ BÌNH LUẬN
    // XỬ LÝ HIỂN THỊ BÌNH LUẬN (Đã nâng cấp)
    let commentsWrapper = $('#sidebarCommentsWrapper');
    let commentsContent = $('#sidebarCommentsContent');

    if (item.answer && item.answer.trim() !== "") {
        // Dùng hàm parseThread có sẵn của hệ thống để vẽ các cuộc hội thoại
        let threadHtml = parseThread(item.answer, item.rowIndex);
        commentsContent.html(threadHtml);
    } else {
        commentsContent.html('<div class="text-muted small italic text-center py-2" id="emptySidebarComments"><i class="fa-regular fa-comment-slash fs-4 mb-2 d-block"></i> Chưa có bình luận / góp ý nào.</div>');
    }
    
    // Gán dữ liệu cho khung soạn thảo bình luận
    $('#sidebarReplyRowIndex').val(item.rowIndex);
    $('#txtSidebarReply').val(''); 
    commentsWrapper.removeClass('d-none'); // Luôn hiện khu vực bình luận để cho phép nhập mới

    $('#sidebarCodeViewerModal').modal('show');
    
    if (typeof applyKaTeX === 'function') {
        setTimeout(() => applyKaTeX('sidebarTheoryViewerContent'), 100);
    }
};

window.copySidebarCode = function(btnElement) {
    let codeText = $('#sidebarCodeViewerContent').text();
    navigator.clipboard.writeText(codeText).then(() => {
        let originalHtml = $(btnElement).html();
        $(btnElement).html('<i class="fa-solid fa-check"></i> Đã Copy').css({'background-color': '#10b981', 'color': '#ffffff', 'border-color': '#10b981'});
        setTimeout(() => {
            $(btnElement).html(originalHtml).css({'background-color': '#f8fafc', 'color': '#0f4c81', 'border-color': '#cbd5e1'});
        }, 2000);
    });
};

// Hàm Gửi Bình luận từ bảng Code Sidebar
window.sendSidebarCodeReply = function() {
    let rowIndex = $('#sidebarReplyRowIndex').val();
    let replyText = $('#txtSidebarReply').val().trim();
    
    if (!replyText) {
        alert("Vui lòng nhập nội dung bình luận / phản hồi!");
        $('#txtSidebarReply').focus();
        return;
    }

    // Xử lý lấy MSSV người dùng
    let studentMssv = "Khách";
    try {
        let currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser && currentUser.mssv) {
            studentMssv = currentUser.mssv;
        }
    } catch (e) {}

    if (!studentMssv || studentMssv === "Khách") {
        alert("Vui lòng đăng nhập để bình luận!");
        return;
    }

    // Khởi tạo thời gian hiện tại
    let now = new Date();
    let pad = (n) => String(n).padStart(2, '0');
    let timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())} ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    let formattedReply = `${studentMssv}:::${timeStr}:::${replyText}`;

    let btn = $('#btnSendSidebarReply');
    let originalHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-1"></i>Đang gửi...').prop('disabled', true);

    postToGAS({
        action: "replyToShareCode",
        rowIndex: rowIndex,
        replyText: formattedReply
    }, function(response) {
        alert("Đã gửi bình luận thành công!");
        $('#txtSidebarReply').val('');
        btn.html(originalHtml).prop('disabled', false);

        // Bổ sung HTML giả lập vào giao diện để sinh viên thấy tin nhắn vừa gửi ngay lập tức
        let tempName = (typeof currentUser !== 'undefined' && currentUser) ? getNaturalShortName(currentUser.name) : "Sinh viên";
        let tempMssv = maskMSSV(studentMssv);
        
        // Hỗ trợ hiển thị Markdown/Code nếu sinh viên có gõ
        let formattedContent = formatCodeBlocks(replyText);
        if (!/(<p>|<table>|<ul>|<li>|<div>|<br\s*\/?>)/i.test(formattedContent)) {
            formattedContent = formattedContent.replace(/\n/g, '<br>');
        }

        let newCommentHtml = `<div class="msg-sv"><i class="fa-solid fa-user-graduate me-2"></i><strong>Sinh viên (${tempMssv} - ${tempName} (Bạn))</strong><span class="text-muted ms-2" style="font-size: 12.5px; font-weight: normal;"><i class="fa-regular fa-clock"></i> ${timeStr}</span>:<br>${formattedContent}</div>`;

        if ($('#emptySidebarComments').length) {
            $('#sidebarCommentsContent').html(newCommentHtml);
        } else {
            $('#sidebarCommentsContent').append(newCommentHtml);
        }

        // Đồng bộ cập nhật thẳng vào RAM để lần sau bấm mở lên vẫn thấy bình luận
        let item = window.sidebarCodeCache.find(i => i.rowIndex == rowIndex);
        if (item) {
            item.answer = item.answer ? item.answer + "\n\n[SV]" + formattedReply + "[/SV]" : "[SV]" + formattedReply + "[/SV]";
        }
        
    }, function() {
        alert("Có lỗi xảy ra khi kết nối máy chủ để gửi bình luận.");
        btn.html(originalHtml).prop('disabled', false);
    });
};

window.toggleOneCompiler = function(btn, isShow) {
    let sidebar = $(btn).closest('#iframeSidebar, #latexSidebar'); 
    
    sidebar.css('transition', 'all 0.3s ease');
    
    if (isShow) {
        sidebar.find('.tools-area').removeClass('d-flex').addClass('d-none');
        sidebar.find('.compiler-area').removeClass('d-none').addClass('d-flex');
        
        let iframe = sidebar.find('iframe');
        if (!iframe.attr('src')) iframe.attr('src', 'https://test.upcoder.xyz/index.php/problems/mysubmit');
        
        sidebar.css({'width': '42.85%', 'max-width': 'none'});
    } else {
        // ĐOẠN THÊM MỚI: Kiểm tra nếu đang phóng to thì thu nhỏ lại trước khi đóng
        let compilerArea = sidebar.find('.compiler-area');
        if (compilerArea.hasClass('compiler-maximized')) {
            compilerArea.removeClass('compiler-maximized').css({'position':'', 'top':'', 'left':'', 'width':'', 'height':'', 'z-index':''});
            compilerArea.find('.btn-maximize-compiler').html('<i class="fa-solid fa-expand me-1"></i> Phóng to');
        }

        sidebar.find('.compiler-area').removeClass('d-flex').addClass('d-none');
        sidebar.find('.tools-area').removeClass('d-none').addClass('d-flex');
        
        sidebar.css({'width': '32%', 'max-width': '450px'});
    }
};

window.toggleCompilerSize = function(btn) {
    let compilerArea = $(btn).closest('.compiler-area');
    let isMaximized = compilerArea.hasClass('compiler-maximized');
    
    if (!isMaximized) {
        compilerArea.addClass('compiler-maximized');
        compilerArea.css({
            'position': 'fixed',
            'top': '0',
            'left': '0',
            'width': '100vw',
            'height': '100vh',
            'z-index': '10800'
        });
        $(btn).html('<i class="fa-solid fa-compress"></i>');
        $(btn).attr('title', 'Thu nhỏ khung');
    } else {
        compilerArea.removeClass('compiler-maximized');
        compilerArea.css({'position': '', 'top': '', 'left': '', 'width': '', 'height': '', 'z-index': ''});
        $(btn).html('<i class="fa-solid fa-expand"></i>');
        $(btn).attr('title', 'Toàn màn hình');
    }
};

window.zoomCompilerContent = function(btn, zoomChange) {
    // Tìm đúng iframe đang hiển thị
    let iframe = $(btn).closest('.compiler-area').find('iframe');
    
    // Lấy mức zoom hiện tại (Mặc định là 1.0 ~ 100%)
    let currentZoom = parseFloat(iframe.attr('data-zoom')) || 1.0;
    let newZoom = currentZoom + zoomChange;
    
    // Khóa giới hạn: Không cho thu nhỏ quá 50% hoặc phóng to quá 250%
    if (newZoom < 0.5) newZoom = 0.5;
    if (newZoom > 2.5) newZoom = 2.5;
    
    // Lưu lại trạng thái zoom
    iframe.attr('data-zoom', newZoom);
    
    // Áp dụng CSS zoom (Phóng to nét căng như dùng Ctrl + cuộn chuột)
    iframe.css({
        'zoom': newZoom,
        '-moz-transform': `scale(${newZoom})`,      // Dự phòng cho Firefox
        '-moz-transform-origin': 'top left',
        'width': navigator.userAgent.toLowerCase().includes('firefox') ? `${100 / newZoom}%` : '100%',
        'height': navigator.userAgent.toLowerCase().includes('firefox') ? `${100 / newZoom}%` : '100%'
    });
};

window.loadSidebarCodeSnippets = function(isLatex = false) {
    let sidebarId = isLatex ? '#latexSidebar' : '#iframeSidebar';
    let searchInputId = isLatex ? '#txtLatexSearchCode' : '#txtSidebarSearchCode';
    let listId = isLatex ? '#latexCodeList' : '#sidebarCodeList';

    let searchInput = $(searchInputId);
    let searchBtn = searchInput.next('button');
    let container = $(listId);

    // 1. TRẠNG THÁI ĐANG TẢI
    searchInput.val('').prop('disabled', true).attr('placeholder', 'Đang tải toàn bộ dữ liệu code...');
    searchBtn.prop('disabled', true).html('<i class="fa-solid fa-spinner fa-spin"></i>');
    
    container.html(`
        <div class="text-muted small text-center py-4">
            <i class="fa-solid fa-spinner fa-spin fs-3 mb-2 d-block text-secondary"></i>
            Hệ thống đang đồng bộ kho Code tham khảo...<br>Vui lòng chờ trong giây lát.
        </div>
    `);

    window.allSidebarSnippets = window.allSidebarSnippets || [];

    // 2. HÀM XỬ LÝ DỮ LIỆU TẤT CẢ CÁC MÔN
    const processSnippetsData = (data) => {
        let activeUserObj = JSON.parse(localStorage.getItem('currentUser')) || null;
        let myCleanMssv = activeUserObj ? activeUserObj.mssv.replace(/\./g, "") : "";

        let myCodes = [];
        let otherCodes = [];

        if (data && data.length > 0) {
            data.forEach(row => {
                let contentRaw = row[2] || '';
                
                // MỞ KHÓA: Lấy toàn bộ các bài bắt đầu bằng [SHARECODE| không phân biệt môn học
                if (contentRaw.startsWith('[SHARECODE|')) {
                    // CÁCH MỚI: Tách chuỗi an toàn tuyệt đối không dùng Regex phức tạp
                    let firstLineEnd = contentRaw.indexOf(']');
                    let courseTag = "Khác";
                    let maBai = "Mã code";
                    
                    if (firstLineEnd !== -1) {
                        let tagStr = contentRaw.substring(1, firstLineEnd); // Cắt lấy: SHARECODE|Tên môn|Mã bài
                        let parts = tagStr.split('|');
                        if (parts[1]) courseTag = parts[1].trim();
                        if (parts[2]) maBai = parts[2].trim();
                    }
                    
                    let cleanContent = contentRaw.replace(/^\[SHARECODE\Vert{}.*?\]\s*/, '').trim();
                    let theoryPart = "", codePart = "", langMatch = "cpp";

                    let codeMatch = cleanContent.match(/```(cpp|python|c\+\+|c)?([\s\S]*?)```/i);
                    if (codeMatch) {
                        let rawLang = (codeMatch[1] || "cpp").toLowerCase();
                        langMatch = (rawLang === 'python' || rawLang === 'py') ? 'python' : 'cpp';
                        codePart = codeMatch[2].trim();
                        theoryPart = cleanContent.replace(codeMatch[0], '').trim();
                    } else {
                        theoryPart = cleanContent; 
                    }
                    
                    theoryPart = theoryPart.replace(/<div class="mb-3"><strong>Lời giải lý thuyết:<\/strong><br>/g, '').replace(/<\/div>$/g, '').replace(/<p><\/p>/g, '').trim();
                    
                    let rawAuthor = String(row[1] || '').trim().replace(/[-|]/g, '');
                    let authorCleanMssv = rawAuthor.replace(/\./g, "");
                    let authorName = maskMSSV(rawAuthor); 
                    let isMyCode = (myCleanMssv !== "" && authorCleanMssv === myCleanMssv);
                    if (isMyCode) authorName = "Bạn";

                    if (codePart || theoryPart) {
                        let codeObj = {
                            maBai: maBai, theory: theoryPart, code: codePart, lang: langMatch,
                            author: authorName, course: courseTag, isMine: isMyCode, answer: row[3] || '', rowIndex: row[6] 
                        };
                        if (isMyCode) myCodes.push(codeObj);
                        else otherCodes.push(codeObj);
                    }
                }
            });
        }
        window.allSidebarSnippets = myCodes.concat(otherCodes);
        
        // --- HOÀN TẤT: Mở khóa ô nhập liệu ---
        searchInput.prop('disabled', false).attr('placeholder', 'Tra cứu mã bài tất cả môn...');
        searchBtn.prop('disabled', false).html('<i class="fa-solid fa-magnifying-glass"></i>');
        container.html(`
            <div class="text-muted small text-center py-4">
                <i class="fa-solid fa-magnifying-glass fs-3 mb-2 d-block text-secondary" style="opacity: 0.5;"></i>
                Kho dữ liệu chung đã sẵn sàng.<br>Nhập mã bài để tra cứu toàn hệ thống...
            </div>
        `);
    };

    // 3. CHẠY FETCH DỮ LIỆU
    if (window.cachedShareCodeData) {
        setTimeout(() => processSnippetsData(window.cachedShareCodeData), 300);
    } else {
        $.ajax({
            url: SCRIPT_URL + "?action=getShareCodeData",
            method: "GET",
            dataType: "json",
            success: function(data) {
                window.cachedShareCodeData = data; 
                processSnippetsData(data);
            },
            error: function() {
                searchInput.prop('disabled', true).attr('placeholder', 'Lỗi tải dữ liệu!');
                searchBtn.prop('disabled', true).html('<i class="fa-solid fa-triangle-exclamation"></i>');
                container.html('<div class="text-danger small text-center py-4"><i class="fa-solid fa-triangle-exclamation fs-3 mb-2 d-block"></i> Lỗi kết nối máy chủ! Không thể tải code.</div>');
            }
        });
    }
};

window.searchSidebarCode = function(isLatex = false) {
    let searchInputId = isLatex ? '#txtLatexSearchCode' : '#txtSidebarSearchCode';
    let listId = isLatex ? '#latexCodeList' : '#sidebarCodeList';

    let maBaiSearch = $(searchInputId).val().trim();
    let container = $(listId);

    if (!maBaiSearch) {
        container.html(`<div class="text-muted small text-center py-4"><i class="fa-solid fa-magnifying-glass fs-3 mb-2 d-block text-secondary" style="opacity: 0.5;"></i>Nhập từ khóa để tra cứu mã bài...</div>`);
        return;
    }

    let cleanSearch = maBaiSearch.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

    // Tìm kiếm trong toàn bộ dữ liệu ở RAM (Quét Tên bài, Tên Sinh viên, và Tên môn học)
    window.sidebarCodeCache = window.allSidebarSnippets.filter(item => {
        let safeMaBai = (item.maBai || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        let safeAuthor = (item.author || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        let safeCourse = (item.course || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        
        return safeMaBai.includes(cleanSearch) || safeAuthor.includes(cleanSearch) || safeCourse.includes(cleanSearch);
    });

    let html = '';
    if (window.sidebarCodeCache.length > 0) {
        window.sidebarCodeCache.forEach((item, idx) => {
            let badgeHtml = item.isMine ? `<span class="badge bg-success shadow-sm ms-1" style="font-size: 10px;"><i class="fa-solid fa-user-check me-1"></i>Của bạn</span>` : ``;
            let borderLeftColor = item.isMine ? '#22c55e' : '#0ea5e9'; 

            html += `
            <div class="d-flex justify-content-between align-items-center p-2 mb-2 bg-white shadow-sm" style="border: 1px solid #cbd5e1; border-left: 3px solid ${borderLeftColor}; border-radius: 6px; cursor: pointer; transition: 0.2s;" onmouseover="this.style.background='#f1f5f9';" onmouseout="this.style.background='#ffffff';" onclick="openSidebarCodeViewer(${idx})">
                <div class="text-truncate" style="max-width: 80%;">
                    <strong style="font-size: 13px; color: #1e293b;">${item.maBai || "Mã code"} ${badgeHtml}</strong><br>
                    <small class="text-muted" style="font-size: 11px;"><i class="fa-solid fa-book me-1"></i>${item.course} <span class="mx-1 text-black-50">|</span> <i class="fa-solid fa-user me-1"></i>${item.author}</small>
                </div>
                <i class="fa-solid fa-up-right-from-square text-primary" style="font-size: 12px;"></i>
            </div>`;
        });
    } else {
        html = `<div class="text-muted small text-center py-4"><i class="fa-regular fa-folder-open fs-3 mb-2 d-block"></i>Không tìm thấy dữ liệu cho "${maBaiSearch}".</div>`;
    }
    container.html(html);
};
