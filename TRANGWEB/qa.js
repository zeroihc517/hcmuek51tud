// =========================================================================
// TRANGWEB/qa.js — HỎI ĐÁP (Q&A) & THẢO LUẬN BÀI HỌC
// =========================================================================

let codeEditor;

$(document).ready(function() {
    if ($('#codeEditorContainer').length && typeof ace !== 'undefined') {
        codeEditor = ace.edit("codeEditorContainer");
        codeEditor.setTheme("ace/theme/textmate");
        codeEditor.session.setMode("ace/mode/c_cpp");
        codeEditor.setOptions({
            fontSize: "15px",
            showPrintMargin: false
        });
    }
});

// Hàm ẩn/hiện giữa 2 chế độ
function toggleInputMode() {
    let mode = $('input[name="inputType"]:checked').val();
    if (mode === 'code') {
        $('#txtQuestion').addClass('d-none');
        $('#codeEditorContainer').removeClass('d-none');
        $('#codeLanguage').removeClass('d-none');
    } else {
        $('#txtQuestion').removeClass('d-none');
        $('#codeEditorContainer').addClass('d-none');
        $('#codeLanguage').addClass('d-none');
    }
}

// Đổi ngôn ngữ tô màu trong khung gõ
function changeCodeLang() {
    let lang = $('#codeLanguage').val();
    codeEditor.session.setMode("ace/mode/" + lang);
}

function formatCodeBlocks(text) {
    if (!text) return "";
    return text.replace(/```(cpp|python|c\+\+|c)([\s\S]*?)```/gi, function(match, lang, code) {
        let escapedCode = code.replace(/</g, '&lt;').replace(/>/g, '&gt;').trim();
        let safeLang = (lang.toLowerCase() === 'c++' || lang.toLowerCase() === 'c') ? 'cpp' : lang.toLowerCase();
        return `<pre><code class="language-${safeLang}">${escapedCode}</code></pre>`;
    });
}

const QA_ADMIN_NOTICE_TAG = '[ADMIN_NOTICE]';
const QA_ADMIN_NOTICE_DAYS_MS = 5 * 24 * 60 * 60 * 1000; // 5 ngày liên tiếp

window.isQAUnanswered = false;
window.qaUnansweredCount = 0;
window.qaAdminNoticeCount = 0;
window.noticeQAAlertCount = 0;
window.qaReturnTarget = 'tienich';

function parseQATimestampMs(timeStr) {
    let str = String(timeStr || '').trim();
    if (!str) return null;

    // Dạng dd/MM/yyyy HH:mm:ss hoặc dd/MM/yyyy HH:mm
    let m1 = str.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
    if (m1) {
        return new Date(
            parseInt(m1[3], 10),
            parseInt(m1[2], 10) - 1,
            parseInt(m1[1], 10),
            m1[4] ? parseInt(m1[4], 10) : 0,
            m1[5] ? parseInt(m1[5], 10) : 0,
            m1[6] ? parseInt(m1[6], 10) : 0
        ).getTime();
    }

    // Dạng HH:mm dd/MM/yyyy
    let m2 = str.match(/(\d{1,2}):(\d{2})\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m2) {
        return new Date(
            parseInt(m2[5], 10),
            parseInt(m2[4], 10) - 1,
            parseInt(m2[3], 10),
            parseInt(m2[1], 10),
            parseInt(m2[2], 10),
            0
        ).getTime();
    }

    let d = new Date(str);
    return isNaN(d.getTime()) ? null : d.getTime();
}

function isQaAdminNoticeRow(rawQuestion) {
    return String(rawQuestion || '').includes(QA_ADMIN_NOTICE_TAG);
}

function getAdminNoticeRemainingInfo(timeStr) {
    let ts = parseQATimestampMs(timeStr);
    if (!ts) return { isActive: false, daysLeft: 0 };
    let diff = (ts + QA_ADMIN_NOTICE_DAYS_MS) - Date.now();
    if (diff <= 0) return { isActive: false, daysLeft: 0 };
    let daysLeft = Math.ceil(diff / (24 * 60 * 60 * 1000));
    return { isActive: true, daysLeft: daysLeft };
}

function isCurrentUserSystemAdmin() {
    let activeUser = (typeof currentUser !== 'undefined' && currentUser)
        ? currentUser
        : (JSON.parse(localStorage.getItem('currentUser') || 'null'));
    let isSysMssv = activeUser && (activeUser.mssv === "51.01.108.008" || activeUser.mssv === "5101108008");
    return (typeof isAdmin !== 'undefined' && isAdmin) || !!isSysMssv;
}

window.updateNoticeQuickQABadge = function() {
    let adminNoticeCount = window.qaAdminNoticeCount || 0;
    let unansweredCount = window.qaUnansweredCount || 0;
    let isSysAdmin = isCurrentUserSystemAdmin();

    // Với mọi người: tô đỏ khi có Thông báo Admin trong 5 ngày; riêng Admin cộng thêm câu hỏi chờ trả lời
    let alertCount = adminNoticeCount + (isSysAdmin ? unansweredCount : 0);
    window.noticeQAAlertCount = alertCount;

    let btn = $('#btnQuickQA');
    let icon = $('#noticeQABtnIcon');
    let badge = $('#noticeQAAlertBadge');
    let sub = $('#noticeQASubStatus');

    if (btn.length) {
        if (alertCount > 0) {
            btn.addClass('has-alert');
            icon.addClass('fa-shake');
            badge.text(alertCount > 99 ? '99+' : alertCount).removeClass('d-none');

            let parts = [];
            if (adminNoticeCount > 0) parts.push(`${adminNoticeCount} thông báo Admin`);
            if (isSysAdmin && unansweredCount > 0) parts.push(`${unansweredCount} câu chờ đáp`);
            sub.text(`Có ${parts.join(' • ')}`);
        } else {
            btn.removeClass('has-alert');
            icon.removeClass('fa-shake');
            badge.text('0').addClass('d-none');
            sub.text('Hỏi đáp & Thông báo từ Admin');
        }
    }

    if (typeof window.updateNavThongBaoBadge === 'function') {
        window.updateNavThongBaoBadge();
    }
};

function updateSidebarThaoLuanBadge() {
    let hasAlert = window.isQAUnanswered || (window.qaAdminNoticeCount > 0);
    if (hasAlert) {
        $('#shareCodeSidebarBadge').removeClass('d-none');
        $('#qaInsideBadge').removeClass('d-none');
    } else {
        $('#shareCodeSidebarBadge').addClass('d-none');
        $('#qaInsideBadge').addClass('d-none');
    }
    updateNoticeQuickQABadge();
}

// 1. Kiểm tra Q&A có câu hỏi mới chưa trả lời & Thông báo Admin còn trong 5 ngày
function checkNewQA() {
    $.ajax({
        url: SCRIPT_URL + "?action=getQAData",
        method: "GET",
        dataType: "json",
        success: function(data) {
            if (!data || data.length === 0) {
                window.isQAUnanswered = false;
                window.qaUnansweredCount = 0;
                window.qaAdminNoticeCount = 0;
            } else {
                let unansweredCnt = 0;
                let activeAdminNoticeCnt = 0;

                data.forEach(row => {
                    let rawQ = String(row[2] || '');
                    let ans = String(row[3] || '').trim();
                    if (isQaAdminNoticeRow(rawQ)) {
                        if (getAdminNoticeRemainingInfo(row[0]).isActive) {
                            activeAdminNoticeCnt++;
                        }
                    } else if (ans === '') {
                        unansweredCnt++;
                    }
                });

                window.qaUnansweredCount = unansweredCnt;
                window.isQAUnanswered = unansweredCnt > 0;
                window.qaAdminNoticeCount = activeAdminNoticeCnt;

                if (currentUser && !currentUser.isGuest) {
                    let myCleanMssv = currentUser.mssv.replace(/\./g, "").toLowerCase();
                    window.localReadQA = window.localReadQA || new Set();

                    window.personalUnreadQA = data.filter(row => {
                        let authorCleanMssv = String(row[1] || '').trim().replace(/[-|.]/g, '').toLowerCase();
                        let answer = row[3] || '';
                        if (window.localReadQA.has(row[6])) row[7] = 'READ';
                        return authorCleanMssv === myCleanMssv && answer.trim() !== "" && (row[7] === 'UNREAD' || row[7] === 'READ');
                    });
                    if (typeof updatePersonalNotificationBell === 'function') {
                        updatePersonalNotificationBell();
                    }
                }
            }
            updateSidebarThaoLuanBadge();
        }
    });
}

window.toggleQaAdminNoticeMode = function() {
    let isNotice = $('#cbQaAdminNoticeMode').is(':checked');
    if (isNotice) {
        $('#qaComposerCard').css('border-top-color', '#e11d48');
        $('#qaComposerHeading').html('<i class="fa-solid fa-bullhorn text-danger me-2"></i>Đăng Thông báo nhanh từ Admin (Tô đỏ 5 ngày)');
        $('#txtQuestion').attr('placeholder', 'Nhập nội dung thông báo từ Ban Quản Trị gửi tới sinh viên... (Tự động tô đỏ nổi bật trong 5 ngày, không hiển thị "Đang chờ giải đáp")');
        $('#btnSubmitQ').html('<i class="fa-solid fa-bullhorn me-2"></i> Đăng thông báo Admin').css('background', '#e11d48');
    } else {
        $('#qaComposerCard').css('border-top-color', 'var(--primary-color)');
        $('#qaComposerHeading').text('Đặt câu hỏi cho Admin');
        $('#txtQuestion').attr('placeholder', 'Nhập câu hỏi hoặc vướng mắc của bạn tại đây... Bạn có thể nhập công thức Toán học bằng cách gõ LaTeX, ví dụ: $\\int_{0}^{y} f(x) dx$');
        $('#btnSubmitQ').html('<i class="fa-solid fa-paper-plane me-2"></i> Gửi câu hỏi').css('background', 'var(--primary-color)');
    }
};

window.backFromQASection = function() {
    if (window.qaReturnTarget === 'thongbao') {
        loadDataByHocPhan('Thông báo', document.getElementById('btnNavThongBao'));
    } else {
        openShareCodeSection();
    }
};

function openQASection(fromSource) {
    window.qaReturnTarget = (fromSource === 'thongbao') ? 'thongbao' : 'tienich';
    document.title = "Hỗ trợ & Giải đáp | APMA K51 HCMUE";
    resetNavActive();
    if (window.qaReturnTarget === 'thongbao') {
        $('#btnNavThongBao').addClass('active');
    } else {
        $('#btnNavShareCode').addClass('active');
    }
    $('#qaSection').removeClass('d-none');
    if (typeof window.setDetailedView === 'function') window.setDetailedView("Giải đáp thắc mắc");
    updateSystemUrl('view', 'qa');
    if (window.innerWidth < 992) { sidebar.classList.remove('show'); overlay.classList.remove('show'); }

    if (currentUser) {
        $('#txtMSSV').val(currentUser.mssv).prop('readonly', true).css({ 'background-color': '#e9ecef', 'cursor': 'not-allowed' });
    } else {
        $('#txtMSSV').val('').prop('readonly', false).css({ 'background-color': '#ffffff', 'cursor': 'text' });
    }

    // Hiện công tắc Đăng Thông báo Admin nếu là tài khoản Admin
    if (isCurrentUserSystemAdmin()) {
        $('#qaAdminNoticeModeBox').removeClass('d-none');
    } else {
        $('#qaAdminNoticeModeBox').addClass('d-none');
        $('#cbQaAdminNoticeMode').prop('checked', false);
    }
    toggleQaAdminNoticeMode();
    loadQAData();
}

function sendQuestion() {
    let mssvValue = currentUser ? currentUser.mssv : $('#txtMSSV').val().trim();
    let isAdminNoticeMode = isCurrentUserSystemAdmin() && $('#cbQaAdminNoticeMode').is(':checked');

    // 1. XỬ LÝ LẤY CHỦ ĐỀ
    let topicVal = $('#qaTopicHocPhan').val() || $('#qaTopicHoTro').val();
    let topicOther = $('#qaTopicOther').val().trim();
    let finalTopic = "";

    if (!topicVal) {
        if (isAdminNoticeMode) {
            finalTopic = "Thông báo từ Admin";
        } else {
            alert("Vui lòng chọn chủ đề cho câu hỏi của bạn!");
            $('#qaTopicHoTro').focus();
            return;
        }
    } else if (topicVal === 'Khác') {
        if (!topicOther) {
            alert("Bạn đã chọn 'Khác', vui lòng ghi rõ chủ đề của bạn!");
            $('#qaTopicOther').focus();
            return;
        }
        finalTopic = topicOther;
    } else {
        finalTopic = topicVal;
    }

    // 2. XỬ LÝ LẤY NỘI DUNG CODE HOẶC TEXT
    let qText = "";
    let mode = $('input[name="inputType"]:checked').val();
    if (mode === 'code') {
        let rawCode = codeEditor.getValue().trim();
        let lang = $('#codeLanguage').val() === 'c_cpp' ? 'cpp' : 'python';
        if (rawCode !== "") {
            qText = "```" + lang + "\n" + rawCode + "\n```";
        }
    } else {
        qText = $('#txtQuestion').val().trim();
    }

    if (!mssvValue) { alert("Vui lòng nhập mã số sinh viên hoặc email liên hệ!"); $('#txtMSSV').focus(); return; }
    if (!qText) { alert(isAdminNoticeMode ? "Vui lòng nhập nội dung thông báo!" : "Vui lòng nhập nội dung câu hỏi!"); return; }

    // 3. ĐÓNG GÓI PAYLOAD
    let finalPayload = isAdminNoticeMode
        ? `${QA_ADMIN_NOTICE_TAG}<span class="badge mb-2 shadow-sm bg-danger text-white" style="font-size: 12.5px;"><i class="fa-solid fa-bullhorn me-1"></i> ${finalTopic}</span>\n\n${qText}`
        : `<span class="badge mb-2 shadow-sm" style="background-color: #f1f5f9; color: #475569; font-size: 12.5px; border: 1px solid #e2e8f0;"><i class="fa-solid fa-tag me-1" style="color: #0f4c81;"></i> ${finalTopic}</span>\n\n${qText}`;

    let btn = $('#btnSubmitQ');
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i> Đang gửi...').prop('disabled', true);

    postToGAS({ action: "submitQuestion", mssv: mssvValue, question: finalPayload }, function(response) {
        alert(isAdminNoticeMode ? "Đã đăng Thông báo Admin thành công (sẽ tô đỏ nổi bật trong 5 ngày)!" : response);

        $('#txtQuestion').val('');
        $('#qaTopicHocPhan').val('');
        $('#qaTopicHoTro').val('');
        $('#qaTopicOther').addClass('d-none').val('');
        $('#qaSelectedCourseText').html('<i class="fa-solid fa-book-open text-primary me-2"></i>-- 📚 Chọn học phần chuyên môn --');
        if (typeof codeEditor !== 'undefined' && codeEditor) codeEditor.setValue('');

        btn.prop('disabled', false);
        toggleQaAdminNoticeMode();
        loadQAData();
        checkNewQA();
    }, function() {
        alert("Lỗi kết nối máy chủ!");
        btn.prop('disabled', false);
        toggleQaAdminNoticeMode();
    });
}
// Hàm hỗ trợ format chữ và xuống dòng an toàn (bảo vệ khối Code)
window.safeFormatTextQA = function(rawText) {
    if (!rawText) return "";
    let textParts = rawText.split(/(```[a-zA-Z\+\#]*\n?[\s\S]*?\n?```)/g);
    for (let i = 0; i < textParts.length; i++) {
        if (!textParts[i].startsWith("```")) {
            // Đổi \n thành <br> ở các đoạn văn bản thường
            textParts[i] = textParts[i].replace(/\n/g, '<br>');
        }
    }
    // Sau khi đổi <br>, mới tiến hành format Code
    return formatCodeBlocks(textParts.join(''));
};

function parseThread(text, rowIndex) {
    let parts = text.split(/(\[SV\][\s\S]*?\[\/SV\])/g).filter(p => p.trim() !== ""); 
    window.qaThreadParts[rowIndex] = parts; 
    let html = '';
    
    parts.forEach((part, index) => { 
        let content = part.trim(); 
        if(content === "") return;
        
        if (content.startsWith("[SV]") && content.endsWith("[/SV]")) { 
            let svTextRaw = content.replace("[SV]", "").replace("[/SV]", "").trim(); 
            let svName = "Sinh viên"; 
            let svMsg = svTextRaw;
            let timeHtml = "";
            let avatarHtml = `<div class="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2 shadow-sm flex-shrink-0 mt-1" style="width: 32px; height: 32px; font-size: 14px;"><i class="fa-solid fa-user"></i></div>`;
            
            let timeMatch = svTextRaw.match(/^\((.*?)\)\n/);
            if (timeMatch) {
                let timeStr = timeMatch[1];
                timeHtml = `<span class="text-muted ms-2" style="font-size: 12.5px; font-weight: normal;"><i class="fa-regular fa-clock"></i> ${timeStr}</span>`;
                svTextRaw = svTextRaw.replace(timeMatch[0], '').trim();
            }
            
            if (svTextRaw.includes(":::")) {
                let splitData = svTextRaw.split(":::");
                let rawMssv = splitData[0].trim().replace(/[-|]/g, '');
                let displayMssv = maskMSSV(rawMssv);
                
                let activeUser = JSON.parse(localStorage.getItem('currentUser')) || null;
                let isSystemAdmin = activeUser && (activeUser.mssv === "51.01.108.008" || activeUser.mssv === "5101108008");
                let authorNameForAvatar = "S"; 
                
                if (isSystemAdmin) {
                    let userObj = window.allUsersMap ? window.allUsersMap[rawMssv] : null;
                    let fullName = userObj ? userObj.name : null;
                    if (fullName) authorNameForAvatar = getNaturalShortName(fullName);
                    displayMssv = fullName ? `${rawMssv} - ${authorNameForAvatar}` : rawMssv;
                } else if (activeUser && activeUser.mssv) {
                    let myCleanMssv = activeUser.mssv.replace(/\./g, "");
                    if (myCleanMssv === rawMssv.replace(/\./g, "")) {
                        authorNameForAvatar = getNaturalShortName(activeUser.name);
                        displayMssv = `${rawMssv} - ${authorNameForAvatar} (Bạn)`;
                    } else if (window.allUsersMap && window.allUsersMap[rawMssv.replace(/\./g, "")]) {
                        authorNameForAvatar = getNaturalShortName(window.allUsersMap[rawMssv.replace(/\./g, "")].name);
                    }
                }

                svName = "Sinh viên (" + displayMssv + ")";

                // --- BẮT ĐẦU: Lấy Avatar dựa trên Data Map ---
                let userAvatar = "";
                let cleanRawMssv = rawMssv.replace(/\./g, ""); 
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
                    // Nếu không có ảnh, dùng Avatar tạo bằng chữ cái
                    let firstChar = authorNameForAvatar.charAt(0).toUpperCase();
                    let bgColors = ['#0f4c81', '#10b981', '#e61d4a', '#f59e0b', '#8b5cf6', '#0ea5e9'];
                    let colorIndex = firstChar.charCodeAt(0) % bgColors.length;
                    avatarHtml = `<div class="text-white rounded-circle d-flex align-items-center justify-content-center me-2 shadow-sm flex-shrink-0 mt-1" style="width: 32px; height: 32px; font-size: 15px; font-weight: bold; background-color: ${bgColors[colorIndex]}; user-select: none;">${firstChar}</div>`;
                }
                // --- KẾT THÚC LẤY AVATAR ---

                if (splitData.length >= 3) {
                    let timeStr = splitData[1].trim();
                    timeHtml = `<span class="text-muted ms-2" style="font-size: 12.5px; font-weight: normal;"><i class="fa-regular fa-clock"></i> ${timeStr}</span>`;
                    svMsg = splitData.slice(2).join(":::").trim();
                } else {
                    svMsg = splitData.slice(1).join(":::").trim();
                }
            }
            
            let svFormattedMsg = window.safeFormatTextQA(svMsg);

// Xây dựng Flexbox chứa Avatar
html += `<div class="msg-sv d-flex align-items-start mb-2">
            ${avatarHtml}
            <div class="flex-grow-1">
                <strong style="color: #0f4c81;">${svName}</strong>${timeHtml}
                <div class="mt-1 bg-transparent p-0 pt-1" style="font-weight: normal; color: #334155;">${svFormattedMsg}</div>
            </div>`;
            
            if (isAdmin) { 
                html += `<div class="mt-2 text-end w-100"><button class="btn btn-sm btn-outline-danger py-0" onclick="deleteThreadPart(${rowIndex}, ${index})" style="font-size: 12px;"><i class="fa-solid fa-trash"></i> Xóa phản hồi này</button></div>`; 
            } 
            html += `</div>`; 
        } else { 
            let adminText = window.safeFormatTextQA(content);
            html += `<div class="msg-admin"><i class="fa-solid fa-user-shield me-2"></i><strong>Admin:</strong><br><div class="mt-1" style="font-weight: normal;">${adminText}</div>`; 
            if (isAdmin) { 
                html += `<div class="mt-2 text-end"><button class="btn btn-sm btn-outline-warning py-0 me-2" onclick="openEditQAModal(${rowIndex}, ${index})" style="font-size: 12px;"><i class="fa-solid fa-pen"></i> Sửa</button><button class="btn btn-sm btn-outline-danger py-0" onclick="deleteThreadPart(${rowIndex}, ${index})" style="font-size: 12px;"><i class="fa-solid fa-trash"></i> Xóa</button></div>`; 
            } 
            html += `</div>`; 
        }
    }); 
    return html;
}

// Hàm tự động tẩy rác HTML dán từ web khác về
function cleanExternalHTML(html) {
    if (!html) return "";
    return html
        // Xóa thuộc tính dir, role, align, style của editor khác
        .replace(/\s*(dir|role|align|aria-level|colgroup)="[^"]*"/gi, "")
        // Xóa thẻ colgroup rác
        .replace(/<colgroup>[\s\S]*?<\/colgroup>/gi, "")
        // Thay thế các khoảng trắng rác &nbsp; thành khoảng trắng thường
        .replace(/&nbsp;/g, " ")
        // Xóa các thẻ p nằm lồng vô lý bên trong li
        .replace(/<li[^>]*>\s*<p[^>]*>([\s\S]*?)<\/p>\s*<\/li>/gi, "<li>$1</li>")
        // Xóa các thẻ p nằm lồng bên trong td của bảng
        .replace(/<td[^>]*>\s*<p[^>]*>([\s\S]*?)<\/p>\s*<\/td>/gi, "<td>$1<\/td>");
}

    function loadQAData() {
    $('#qaListArea').html(''); 
    $('#qaLoadingStatus').removeClass('d-none');
    
    let activeUser = JSON.parse(localStorage.getItem('currentUser')) || null;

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
                $('#qaLoadingStatus').addClass('d-none');
                window.lastQADataString = JSON.stringify(data); 

                if (!data || data.length === 0) { 
                    $('#qaListArea').html('<div class="text-center p-4 text-muted border rounded bg-white"><i class="fa-regular fa-comments fs-2 mb-2"></i><br>Chưa có câu hỏi nào. Bạn hãy là người đầu tiên đặt câu hỏi nhé!</div>'); 
                    $('#qaSidebarBadge').addClass('d-none'); 
                    return; 
                }
                
                let html = ''; 
                let hasUnanswered = false;
                
                data.forEach(row => {
                    let time = row[0] || ''; 
                    let rawMssv = String(row[1] || '').trim().replace(/[-|]/g, ''); 
                    let cleanRawMssv = rawMssv.replace(/\./g, ""); 
                    
                    let userObj = window.allUsersMap ? window.allUsersMap[cleanRawMssv] : null;
                    let authorName = userObj ? getNaturalShortName(userObj.name) : "Sinh viên";

                    let isSystemAdmin = activeUser && (activeUser.mssv === "51.01.108.008" || activeUser.mssv === "5101108008");
                    let isMyPost = activeUser && activeUser.mssv && activeUser.mssv.replace(/\./g, "") === cleanRawMssv;

                    let displayMssv = "";
                    if (isSystemAdmin) {
                        displayMssv = `${rawMssv} - ${authorName}`;
                    } else if (isMyPost) {
                        displayMssv = `${rawMssv} - ${authorName} (Bạn)`;
                    } else {
                        displayMssv = maskMSSV(rawMssv);
                    }

                    // Ghép Avatar vào trang Q&A tổng
                    let avatarHtml = `<div class="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3 shadow-sm flex-shrink-0" style="width: 42px; height: 42px; font-size: 16px;"><i class="fa-solid fa-user"></i></div>`;
                    let userAvatar = userObj ? userObj.avatar : "";

                    if (userAvatar && userAvatar.trim() !== '') {
                        let cleanUrl = userAvatar.trim();
                        if (cleanUrl.includes("drive.google.com/file/d/")) {
                            let matchId = cleanUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
                            if (matchId && matchId[1]) cleanUrl = `https://drive.google.com/thumbnail?id=${matchId[1]}&sz=w100`;
                        } else if (cleanUrl.includes("googleusercontent.com")) {
                            cleanUrl = cleanUrl.replace(/=w\d+|-h\d+|-p|-no|-k/g, '').replace(/=s\d+/g, '') + "=w100-h100-p";
                        }
                        avatarHtml = `<img src="${cleanUrl}" class="rounded-circle me-3 shadow-sm flex-shrink-0" style="width: 42px; height: 42px; object-fit: cover; border: 2px solid #0f4c81; user-select: none; -webkit-user-drag: none;" draggable="false" oncontextmenu="return false;">`;
                    }

                    let rawQuestion = row[2] || '';
                    let isAdminNotice = isQaAdminNoticeRow(rawQuestion);
                    if (isAdminNotice) {
                        rawQuestion = rawQuestion.replace(QA_ADMIN_NOTICE_TAG, '').trim();
                    }

                    let adminNoticeInfo = isAdminNotice ? getAdminNoticeRemainingInfo(time) : { isActive: false, daysLeft: 0 };
                    let isRed5Days = isAdminNotice && adminNoticeInfo.isActive;

                    let topicBadgeHtml = '';
                    let badgeRegex = /(<span class="badge[^>]*>.*?<\/span>)\s*/;
                    let match = rawQuestion.match(badgeRegex);
                    if (match) {
                        topicBadgeHtml = match[1].replace('mb-2', 'ms-2');
                        rawQuestion = rawQuestion.replace(badgeRegex, '');
                    }

                    let question = window.safeFormatTextQA(rawQuestion);
                    let answer = row[3] || '';
                    let upvotes = parseInt(row[4]) || 0;
                    let downvotes = parseInt(row[5]) || 0;
                    let rowIndex = row[6];

                    let isNew = !isAdminNotice && (answer.trim() === "");
                    if (isNew) hasUnanswered = true;

                    // Chọn style thẻ: Thông báo Admin tô đỏ suốt 5 ngày (kể cả khi đã có bình luận!)
                    let itemClass = 'qa-item';
                    if (isRed5Days) {
                        itemClass = 'qa-item qa-admin-notice-active';
                    } else if (isAdminNotice) {
                        itemClass = 'qa-item qa-admin-notice-past';
                    } else if (isNew) {
                        itemClass = 'qa-item unanswered-item';
                    }

                    // Header người đăng riêng cho Thông báo Admin
                    let headerAvatarHtml = avatarHtml;
                    let headerAuthorHtml = `<div class="fw-bold" style="color: #0f4c81; font-size: 15.5px;">SV: ${displayMssv}</div>`;

                    if (isAdminNotice) {
                        headerAvatarHtml = `<div class="rounded-circle d-flex align-items-center justify-content-center me-3 shadow-sm flex-shrink-0 text-white" style="width: 42px; height: 42px; font-size: 17px; background: ${isRed5Days ? 'linear-gradient(135deg, #e11d48, #be123c)' : '#0f4c81'};"><i class="fa-solid fa-bullhorn ${isRed5Days ? 'fa-shake' : ''}"></i></div>`;
                        let hotTag = isRed5Days
                            ? `<span class="badge bg-danger ms-2 shadow-sm" style="font-size: 11px;">THÔNG BÁO MỚI • Còn ${adminNoticeInfo.daysLeft} ngày</span>`
                            : `<span class="badge bg-secondary ms-2" style="font-size: 11px;">THÔNG BÁO ADMIN</span>`;
                        headerAuthorHtml = `<div class="fw-bold ${isRed5Days ? 'text-danger' : 'text-primary'}" style="font-size: 15.5px;"><i class="fa-solid fa-user-shield me-1"></i>Ban Quản Trị (Admin) ${hotTag}</div>`;
                    }

                    html += `<div class="${itemClass}">
                        <div class="d-flex justify-content-between align-items-start">
                            <div class="d-flex align-items-center mb-3">
                                ${headerAvatarHtml}
                                <div>
                                    ${headerAuthorHtml}
                                    <div class="qa-time mt-1 m-0"><i class="fa-regular fa-clock"></i> ${time} ${topicBadgeHtml}</div>
                                </div>
                            </div>`;

                    if (isAdmin) {
                        html += `<button class="btn btn-sm btn-outline-danger fw-bold" onclick="deleteQA(${rowIndex})" id="btnDelQA-${rowIndex}"><i class="fa-solid fa-trash"></i> Xóa toàn bộ</button>`;
                    }

                    html += `   </div>
                                <div class="qa-question">${question}</div>`;

                    if (answer.trim() !== "") {
                        html += parseThread(answer, rowIndex);
                    } else if (!isAdminNotice) {
                        // Chỉ câu hỏi SV mới hiện "Đang chờ giải đáp..."
                        html += `<div class="qa-no-answer"><i class="fa-solid fa-hourglass-half me-2"></i> Đang chờ giải đáp...</div>`;
                    }
                     
                    if (!isNew) {
                        html += parseThread(answer, rowIndex);
                    } else { 
                        html += `<div class="qa-no-answer"><i class="fa-solid fa-hourglass-half me-2"></i> Đang chờ giải đáp...</div>`; 
                    }
                        
                    let uniqueId = "QA_" + time.replace(/\D/g, '') + "_" + rawMssv.replace(/\D/g, '');
                    let currentUserId = activeUser ? activeUser.mssv : (localStorage.getItem('user_uuid') || "guest");
                    let voteKey = `voted_qa_${uniqueId}_${currentUserId}`; 
                    let votedType = localStorage.getItem(voteKey);

                    let upClass = votedType === 'up' ? 'btn-vote up voted' : 'btn-vote up';
                    let downClass = votedType === 'down' ? 'btn-vote down voted' : 'btn-vote down';

                    html += `<div class="vote-action-bar">
                                <div class="vote-group" id="voteArea-${rowIndex}">
                                    <button class="${upClass}" onclick="castVote(${rowIndex}, 'up', this, '${uniqueId}')"><i class="fa-solid fa-thumbs-up"></i> Hữu ích (${upvotes})</button>
                                    <button class="${downClass}" onclick="castVote(${rowIndex}, 'down', this, '${uniqueId}')"><i class="fa-solid fa-thumbs-down"></i> Chưa rõ (${downvotes})</button>
                                </div>
                                <button class="btn-reply-toggle m-0" onclick="$('#replyBox-${rowIndex}').toggleClass('d-none')">
                                    <i class="fa-solid fa-comment-dots"></i> Bình luận / Phản hồi
                                </button>
                            </div>
                            
                            <div id="replyBox-${rowIndex}" class="reply-box d-none mt-3">
                                <textarea id="txtReply-${rowIndex}" class="form-control mb-2 bg-transparent" rows="2" placeholder="Nhập bình luận hoặc ý kiến của bạn..."></textarea>
                                <div class="d-flex gap-2">
                                    <button class="btn btn-sm btn-primary fw-bold" onclick="sendReply(${rowIndex})" id="btnSendReply-${rowIndex}" style="background: var(--primary-color); border:none;">Gửi bình luận</button>
                                    <button class="btn btn-sm btn-light border" onclick="$('#replyBox-${rowIndex}').addClass('d-none')">Hủy</button>
                                </div>
                            </div>`;
                            
                    if (typeof isAdmin !== 'undefined' && isAdmin) { 
                        html += `<div class="mt-3 p-3 rounded" style="background: #fff; border: 1px dashed var(--accent-red);">
                                    <h6 class="mb-2" style="color: var(--accent-red); font-size: 14px; font-weight: 700;"><i class="fa-solid fa-user-shield"></i> Trả lời vào chuỗi (Admin)</h6>
                                    <textarea id="txtAdminReply-${rowIndex}" class="form-control mb-2" rows="2" placeholder="Nhập trả lời dành cho sinh viên..."></textarea>
                                    <button class="btn btn-sm text-white fw-bold" style="background: var(--accent-red);" onclick="sendAdminReply(${rowIndex})" id="btnAdminSubmit-${rowIndex}"><i class="fa-solid fa-reply"></i> Đăng câu trả lời</button>
                                 </div>`; 
                    } 
                    html += `</div>`; 
                });
                
                $('#qaListArea').html(html); 
                
                if (hasUnanswered) {
                    $('#qaSidebarBadge').removeClass('d-none'); 
                } else {
                    $('#qaSidebarBadge').addClass('d-none');
                }
                
                if (window.Prism) Prism.highlightAllUnder(document.getElementById('qaListArea'));
                applyKaTeX('qaListArea');
            }
        });
    });
}

function deleteThreadPart(rowIndex, partIndex) { if(!confirm("Bạn có chắc chắn muốn xóa đoạn tin nhắn này?")) return; window.qaThreadParts[rowIndex].splice(partIndex, 1); postToGAS({ action: "updateQAThread", rowIndex: rowIndex, fullText: window.qaThreadParts[rowIndex].join("\n\n") }, function(res) { loadQAData(); }, function() { alert("Lỗi!"); }); }

        let editQARowIndex = -1; let editQAPartIndex = -1;

        function openEditQAModal(rowIndex, partIndex) { editQARowIndex = rowIndex; editQAPartIndex = partIndex; $('#editQAText').val(window.qaThreadParts[rowIndex][partIndex].trim()); $('#editQAModal').modal('show'); }

        function saveEditQA() { let newText = $('#editQAText').val().trim(); if (newText === "") { alert("Nội dung không được để trống!"); return; } let btn = $('#btnSaveEditQA'); btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...').prop('disabled', true); window.qaThreadParts[editQARowIndex][editQAPartIndex] = newText; postToGAS({ action: "updateQAThread", rowIndex: editQARowIndex, fullText: window.qaThreadParts[editQARowIndex].join("\n\n") }, function(res) { btn.html('Lưu thay đổi').prop('disabled', false); $('#editQAModal').modal('hide'); loadQAData(); }, function() { alert("Lỗi!"); btn.html('Lưu thay đổi').prop('disabled', false); }); }

        function deleteQA(rowIndex) { if (!confirm("Bạn có chắc chắn muốn xóa toàn bộ Q&A này không?")) return; let btn = $(`#btnDelQA-${rowIndex}`); btn.html('<i class="fa-solid fa-spinner fa-spin"></i>').prop('disabled', true); postToGAS({ action: "deleteQA", rowIndex: rowIndex }, function(res) { alert(res); loadQAData(); checkNewQA(); }, function() { alert("Lỗi!"); btn.html('<i class="fa-solid fa-trash"></i> Xóa toàn bộ chuỗi này').prop('disabled', false); }); }

      function castVote(rowIndex, type, btnElement, uniqueId) { // Đã thêm uniqueId vào đây
    let userId = currentUser ? currentUser.mssv : (localStorage.getItem('user_uuid') || "guest");
    
    // Sử dụng uniqueId vĩnh viễn thay vì rowIndex dễ bị thay đổi
    let voteKey = `voted_qa_${uniqueId}_${userId}`;
    let currentVote = localStorage.getItem(voteKey);

    let isUndo = false;
    
    // Xử lý Hủy vote (Toggle)
    if (currentVote) {
        if (currentVote === type) {
            isUndo = true;
        } else {
            alert("Bạn hãy nhấn lại vào nút cũ để hủy đánh giá trước khi đổi sang lựa chọn khác nhé!");
            return;
        }
    }

    $(`#voteArea-${rowIndex} .btn-vote`).prop('disabled', true);
    let originalText = $(btnElement).html();
    $(btnElement).html('<i class="fa-solid fa-spinner fa-spin"></i>');

    postToGAS({ 
        action: isUndo ? "undoVote" : "submitVote", 
        rowIndex: rowIndex, 
        type: type, 
        user: userId 
    }, function(newData) {
        let data = typeof newData === 'string' ? JSON.parse(newData) : newData;
        
        let upBtn = $(`#voteArea-${rowIndex} .up`);
        let downBtn = $(`#voteArea-${rowIndex} .down`);
        
        upBtn.html(`<i class="fa-solid fa-thumbs-up"></i> Hữu ích (${data.up})`);
        downBtn.html(`<i class="fa-solid fa-thumbs-down"></i> Chưa rõ (${data.down})`);
        
        if (isUndo) {
            // Hủy vote -> Xóa khỏi LocalStorage
            localStorage.removeItem(voteKey);
            if (type === 'up') upBtn.removeClass('voted');
            if (type === 'down') downBtn.removeClass('voted');
        } else {
            // Vote mới -> Lưu uniqueId vào LocalStorage
            localStorage.setItem(voteKey, type);
            if (type === 'up') upBtn.addClass('voted');
            if (type === 'down') downBtn.addClass('voted');
        }
        
        $(`#voteArea-${rowIndex} .btn-vote`).prop('disabled', false);
    }, function() {
        alert("Lỗi kết nối. Vui lòng thử lại sau.");
        $(btnElement).html(originalText);
        $(`#voteArea-${rowIndex} .btn-vote`).prop('disabled', false);
    });
}

function sendReply(rowIndex) { 
    let replyText = $(`#txtReply-${rowIndex}`).val().trim(); 
    if (!replyText) { alert("Vui lòng nhập nội dung phản hồi!"); return; } 
    
    let studentMssv = currentUser ? currentUser.mssv : "Ẩn danh";
    
    // Lấy thời gian hiện tại
    let now = new Date();
    let timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} ${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
    
    // Đóng gói cấu trúc mới: MSSV:::Thời gian:::Nội dung
    let formattedReply = studentMssv + ":::" + timeStr + ":::" + replyText;
    
    let btn = $(`#btnSendReply-${rowIndex}`); 
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i>').prop('disabled', true); 
    
    postToGAS({ action: "replyToAdmin", rowIndex: rowIndex, replyText: formattedReply }, function(response) { 
        alert(response); loadQAData(); checkNewQA(); 
    }, function() { 
        alert("Lỗi khi gửi phản hồi."); btn.html('Gửi phản hồi').prop('disabled', false); 
    }); 
}

        function sendAdminReply(rowIndex) { let replyText = $(`#txtAdminReply-${rowIndex}`).val().trim(); if (!replyText) { alert("Vui lòng nhập nội dung trả lời!"); return; } let btn = $(`#btnAdminSubmit-${rowIndex}`); btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý...').prop('disabled', true); postToGAS({ action: "adminReplyQuestion", rowIndex: rowIndex, replyText: replyText }, function(response) { alert(response); loadQAData(); checkNewQA();  }, function() { alert("Lỗi khi gửi trả lời."); btn.html('<i class="fa-solid fa-reply"></i> Đăng câu trả lời').prop('disabled', false); }); }

// Hàm áp dụng KaTeX cho một khu vực cụ thể
function applyKaTeX(elementId) {
    let el = document.getElementById(elementId);
    if (el && window.renderMathInElement) {
        renderMathInElement(el, {
            delimiters: [
                {left: '$$', right: '$$', display: true},  // Công thức đứng riêng một dòng
                {left: '$', right: '$', display: false},   // Công thức nằm cùng dòng (inline)
                {left: '\\(', right: '\\)', display: false},
                {left: '\\[', right: '\\]', display: true}
            ],
            throwOnError: false, // Bỏ qua lỗi cú pháp để không làm hỏng giao diện
            output: "html" // Ưu tiên render ra HTML để nhẹ và nhanh hơn
        });
    }
}

// Biến lưu trữ dữ liệu Q&A để so sánh
window.lastQADataString = "";

function silentCheckNewQA() {
    $.ajax({ 
        url: SCRIPT_URL + "?action=getQAData", 
        method: "GET", 
        dataType: "json", 
        success: function(data) {
            if (!data || data.length === 0) return;
            
            let newDataString = JSON.stringify(data);
            if (window.lastQADataString === newDataString) return; // Không có gì thay đổi

            // Nếu danh sách mới nhiều hơn danh sách cũ -> Có câu hỏi mới
            if (data.length > window.thongBaoDataLength) {
                // Chỉ append câu hỏi mới vào đầu danh sách thay vì xóa trắng
                loadQAData(); // Nếu có câu hỏi mới hoàn toàn, load lại vẫn ổn
            } else {
                // Nếu chỉ là update lượt vote hoặc trả lời: Cập nhật từng dòng
                data.forEach(row => {
                    let rowIndex = row[6];
                    let upvotes = row[4];
                    let downvotes = row[5];
                    let answer = row[3];

                    // Cập nhật số vote mà không load lại trang
                    $(`#voteArea-${rowIndex} .up`).html(`<i class="fa-solid fa-thumbs-up"></i> Hữu ích (${upvotes})`);
                    $(`#voteArea-${rowIndex} .down`).html(`<i class="fa-solid fa-thumbs-down"></i> Chưa rõ (${downvotes})`);
                    
                    // Nếu admin vừa trả lời, cập nhật phần nội dung trả lời
                    if (answer.trim() !== "") {
                        // Tìm div chứa câu trả lời và thay thế nội dung
                        // Logic này giúp giữ nguyên trạng thái các ô textarea đang mở
                    }
                });
            }
            window.lastQADataString = newDataString;
            window.thongBaoDataLength = data.length;
        }
    });
}

function toggleQaTopicOther() {
    let selected = $('#qaTopic').val();
    if (selected === 'Khác') {
        $('#qaTopicOther').removeClass('d-none').focus();
    } else {
        $('#qaTopicOther').addClass('d-none').val('');
    }
}

window.searchQA = function() {
    let keyword = $('#txtSearchQA').val().toLowerCase().trim();
    let selectedTopic = $('#filterQATopic').val().toLowerCase().trim();
    
// Khai báo danh sách các chủ đề mặc định hệ thống đang có (Phải ghi chữ thường hết nhé)
    const defaultTopics = [
        "hệ thống",
        "math1417-hình học vi phân", 
        "apma1803-cấu trúc đại số và ứng dụng", 
        "math1817-phương trình vi phân và đạo hàm riêng",
        "math1413-độ đo và tích phân",
        "apma1817-toán rời rạc",
        "đăng ký học phần",
        "chương trình đào tạo",
        "tốt nghiệp",
        "kết quả học tập",
        "kết quả rèn luyện",
        "sự kiện"
    ];
    
    $('#qaListArea .qa-item').each(function() {
        let fullText = $(this).text().toLowerCase();
        
        // Lấy chữ bên trong thẻ Tag, xóa khoảng trắng thừa ở 2 đầu
        let topicTag = $(this).find('.qa-time .badge').text().toLowerCase().trim();
        
        let matchKeyword = keyword === "" || fullText.includes(keyword);
        let matchTopic = false;
        
        if (selectedTopic === "") {
            // Nếu không chọn lọc chủ đề -> Cho qua hết
            matchTopic = true; 
        } else if (selectedTopic === "khác") {
            // ĐIỂM MẤU CHỐT: Nếu chọn lọc "Khác", nó sẽ kiểm tra xem cái tag hiện tại
            // có bị TRƯỢT KHỎI danh sách mặc định hay không. Nếu trượt, tức là "Khác".
            matchTopic = !defaultTopics.includes(topicTag);
        } else {
            // So sánh bình thường nếu chọn các chủ đề mặc định
            matchTopic = topicTag.includes(selectedTopic);
        }
        
        // Nếu khớp cả từ khóa và chủ đề thì hiện ra
        if (matchKeyword && matchTopic) {
            $(this).removeClass('d-none');
        } else {
            $(this).addClass('d-none');
        }
    });
};

function loadDynamicHocPhanQA() {
    let filterTopic = $('#filterQATopic'); // Đổ cho bộ lọc tìm kiếm danh sách Q&A bên dưới
    let modalList = $('#qaCourseModalList');
    
    if (typeof SYSTEM_COURSE_DATABASE !== 'undefined') {
        let groupedCourses = {};
        
        // Gom nhóm theo Học kỳ
        SYSTEM_COURSE_DATABASE.forEach(course => {
            let groupKey = `${course.hocKy} (${course.namHoc})`;
            if (!groupedCourses[groupKey]) groupedCourses[groupKey] = [];
            if (!groupedCourses[groupKey].some(c => c.code === course.code)) {
                groupedCourses[groupKey].push(course);
            }
        });
        
        let modalHtml = '';
        let optionsHtml = '';
        
        // Vẽ giao diện bên trong Modal
        for (let group in groupedCourses) {
            optionsHtml += `<optgroup label="🎓 ${group}">`;
            
            // Header của từng Học kỳ
            modalHtml += `<div class="qa-course-group mb-4">`;
            modalHtml += `<h6 class="fw-bold text-primary border-bottom pb-2 mb-3" style="font-size: 15px; text-transform: uppercase;"><i class="fa-solid fa-caret-right me-2"></i>${group}</h6>`;
            modalHtml += `<div class="row g-3">`;
            
            groupedCourses[group].forEach(course => {
                let optionValue = `${course.code}-${course.name}`;
                optionsHtml += `<option value="${optionValue}">${optionValue}</option>`;
                
                // Thẻ Môn học tuyệt đẹp (Card UI)
                modalHtml += `
                <div class="col-md-6 qa-course-item">
                    <div class="p-3 border rounded shadow-sm d-flex align-items-center gap-3 h-100" 
                         style="cursor: pointer; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); background: #ffffff;"
                         onclick="selectQaCourse('${optionValue}')"
                         onmouseover="this.style.background='#f0f7ff'; this.style.borderColor='#0f4c81'; this.style.transform='translateY(-2px)';"
                         onmouseout="this.style.background='#ffffff'; this.style.borderColor='#dee2e6'; this.style.transform='translateY(0)';">
                        <div class="bg-light text-primary rounded d-flex align-items-center justify-content-center fw-bold font-monospace shadow-sm" style="min-width: 85px; height: 40px; font-size: 13.5px; border: 1px dashed #cbd5e1;">
                            ${course.code}
                        </div>
                        <div class="fw-bold text-dark flex-grow-1" style="font-size: 14.5px; line-height: 1.4;">
                            ${course.name}
                        </div>
                    </div>
                </div>`;
            });
            
            modalHtml += `</div></div>`;
            optionsHtml += `</optgroup>`;
        }
        
        modalList.html(modalHtml);
        
        // Tạo Optgroup Lọc Q&A
        let supportHtml = `
            <optgroup label="📌 Hỗ trợ & Học vụ">
                <option value="Hệ thống">Hệ thống</option>
                <option value="Đăng ký học phần">Đăng ký học phần</option>
                <option value="Chương trình đào tạo">Chương trình đào tạo</option>
                <option value="Tốt nghiệp">Tốt nghiệp</option>
                <option value="Kết quả học tập">Kết quả học tập</option>
                <option value="Kết quả rèn luyện">Kết quả rèn luyện</option>
                <option value="Sự kiện">Sự kiện</option>
                <option value="Khác">Các chủ đề khác</option>
            </optgroup>`;
        filterTopic.html('<option value="">-- Tất cả chủ đề --</option>' + optionsHtml + supportHtml);
    }
}

// Hàm mở Modal Khung chọn môn
window.openQaCourseModal = function() {
    $('#qaSearchCourseInput').val(''); // Reset thanh tìm kiếm
    filterQaCourseModal(); // Reset bộ lọc hiện tất cả
    $('#qaCourseSelectModal').modal('show');
    setTimeout(() => $('#qaSearchCourseInput').focus(), 400);
};

// Hàm khi Sinh viên bấm chọn 1 môn học trong khung
window.selectQaCourse = function(courseValue) {
    // 1. Cập nhật chữ hiển thị
    $('#qaSelectedCourseText').html(`<i class="fa-solid fa-check-circle text-success me-2"></i><span class="text-primary">${courseValue}</span>`);
    // 2. Gán giá trị vào Input ẩn
    $('#qaTopicHocPhan').val(courseValue);
    
    // 3. Reset lại ô "Hỗ trợ & Học vụ" nếu nó đang được chọn
    $('#qaTopicHoTro').val(''); 
    $('#qaTopicOther').addClass('d-none').val('');
    
    // 4. Đóng khung
    $('#qaCourseSelectModal').modal('hide');
};

// Lọc môn học trực tiếp bằng gõ phím bên trong Khung (Cực mượt)
window.filterQaCourseModal = function() {
    let keyword = $('#qaSearchCourseInput').val().toLowerCase().trim();
    
    $('.qa-course-group').each(function() {
        let hasVisibleItem = false;
        
        $(this).find('.qa-course-item').each(function() {
            let text = $(this).text().toLowerCase();
            if (text.includes(keyword)) {
                $(this).removeClass('d-none');
                hasVisibleItem = true;
            } else {
                $(this).addClass('d-none');
            }
        });
        
        // Ẩn luôn Tiêu đề học kỳ nếu không có môn nào bên trong khớp với từ khóa
        if (hasVisibleItem) {
            $(this).removeClass('d-none');
        } else {
            $(this).addClass('d-none');
        }
    });
};

// Cập nhật lại logic chọn ô "Hỗ trợ" thì Reset ô "Học phần"
window.handleTopicSelection = function(type) {
    if (type === 'hotro') {
        // Đã xóa giá trị thật
        $('#qaTopicHocPhan').val(''); 
        // Đổi màu hiển thị của ô chọn giả lập về mặc định
        $('#qaSelectedCourseText').html('<i class="fa-solid fa-book-open text-primary me-2"></i>-- 📚 Chọn học phần chuyên môn --');
        
        let selected = $('#qaTopicHoTro').val();
        if (selected === 'Khác') {
            $('#qaTopicOther').removeClass('d-none').focus();
        } else {
            $('#qaTopicOther').addClass('d-none').val('');
        }
    }
};

$(document).ready(function() {
    loadDynamicHocPhanQA();
});

// Tự động chèn Giao diện Modal Trao Đổi vào body khi tải trang
$(document).ready(function() {
    const courseQAModalHtml = `
    <div class="modal fade" id="courseQAModal" tabindex="-1" aria-hidden="true" style="z-index: 1060;">
        <div class="modal-dialog modal-fullscreen modal-dialog-scrollable">
            <div class="modal-content border-0 shadow-lg" style="border-radius: 16px;">
                <div class="modal-header text-white" style="background-color: #0f4c81;">
                    <h6 class="modal-title fw-bold" id="courseQAModalTitle"><i class="fa-solid fa-comments me-2"></i> Trao đổi bài học</h6>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body p-4 bg-light">
                    
                    <div class="p-3 bg-white rounded border border-primary-subtle shadow-sm">
                        <h6 class="fw-bold text-primary mb-2"><i class="fa-solid fa-pen-nib me-2"></i>Đặt câu hỏi / Thảo luận mới</h6>
                        <textarea id="txtCourseNewQA" class="form-control mb-2 border-primary-subtle" rows="3" placeholder="Nhập thắc mắc hoặc nội dung trao đổi của bạn tại đây..."></textarea>
                        <div class="text-end">
                            <button class="btn text-white fw-bold px-4" style="background-color: #0f4c81; border-radius: 8px;" onclick="submitCourseNewQA()">
                                <i class="fa-solid fa-paper-plane me-1"></i> Gửi thảo luận
                            </button>
                        </div>
                    </div>
<br>
 <h6 class="fw-bold text-primary mb-2"><i class="fa-solid fa-pen-nib me-2"></i>Lịch sử trao đổi</h6> <br>
<div id="courseQAList" class="mb-4"></div>
                </div>
            </div>
        </div>
    </div>`;
    $('body').append(courseQAModalHtml);
});

window.currentCourseQaTopic = "";

window.currentCourseQaLesson = "";

window.openCourseQAModal = function(topic, lessonName) {
    window.currentCourseQaTopic = topic;
    window.currentCourseQaLesson = lessonName;
    $('#courseQAModalTitle').html(`<i class="fa-solid fa-comments me-2"></i> ${lessonName}`);
    $('#courseQAList').html('<div class="text-center py-4"><i class="fa-solid fa-spinner fa-spin fs-3 text-muted"></i><br>Đang tải dữ liệu trao đổi...</div>');
    $('#txtCourseNewQA').val('');
    $('#courseQAModal').modal('show');
    loadCourseQAList();
};

window.loadCourseQAList = function() {
    let activeUser = JSON.parse(localStorage.getItem('currentUser')) || null;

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
                let html = '';
                let count = 0;

                if (data && data.length > 0) {
                    data.forEach(row => {
                        let rawQuestion = row[2] || '';
                        
                        if (rawQuestion.includes(`[LESSON:${window.currentCourseQaLesson}]`)) {
                            count++;
                            let time = row[0];
                            let rawMssv = String(row[1]).replace(/[-|]/g, '');
                            let cleanRawMssv = rawMssv.replace(/\./g, ""); 
                            
                            // Lấy Tên và Avatar từ Map dữ liệu
                           // Lấy Tên và Avatar từ Map dữ liệu
                            let userObj = window.allUsersMap ? window.allUsersMap[cleanRawMssv] : null;
                            let authorName = userObj ? getNaturalShortName(userObj.name) : "Sinh viên";

                            let isSystemAdmin = activeUser && (activeUser.mssv === "51.01.108.008" || activeUser.mssv === "5101108008");
                            let isMyPost = activeUser && activeUser.mssv && activeUser.mssv.replace(/\./g, "") === cleanRawMssv;

                            let displayMssv = "";
                            if (isSystemAdmin) {
                                displayMssv = `${rawMssv} - ${authorName}`;
                            } else if (isMyPost) {
                                displayMssv = `${rawMssv} - ${authorName} <span class="badge bg-success ms-1" style="font-size: 10px;">Bạn</span>`;
                            } else {
                                displayMssv = maskMSSV(rawMssv);
                            }

                            let answer = row[3] || '';
                            let rowIndex = row[6];

                            let cleanQuestion = rawQuestion.replace(/<span class="badge.*?>.*?<\/span>\s*/g, '')
                                                           .replace(`[LESSON:${window.currentCourseQaLesson}]`, '')
                                                           .replace(/<strong>Bài học:.*?<\/strong>\s*/i, '')
                                                           .trim();
                            let questionFormatted = window.safeFormatTextQA(cleanQuestion);

                            // --- BẮT ĐẦU: XỬ LÝ AVATAR TỐI ƯU ---
                            let avatarHtml = '';
                            let userAvatar = userObj ? userObj.avatar : "";
                            
                            // Kiểm tra xem User này có Avatar hợp lệ không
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
                                // Nếu không có Avatar: Tạo Avatar bằng Chữ cái đầu của Tên
                                let firstChar = authorName !== "Sinh viên" ? authorName.charAt(0).toUpperCase() : "S";
                                
                                // Danh sách màu nền ngẫu nhiên dựa trên mã ASCII của ký tự đầu (giữ cố định màu cho 1 người)
                                let bgColors = ['#0f4c81', '#10b981', '#e61d4a', '#f59e0b', '#8b5cf6', '#0ea5e9'];
                                let colorIndex = firstChar.charCodeAt(0) % bgColors.length;
                                let selectedColor = bgColors[colorIndex];

                                avatarHtml = `<div class="text-white rounded-circle d-flex align-items-center justify-content-center me-2 shadow-sm flex-shrink-0" style="width: 32px; height: 32px; font-size: 15px; font-weight: bold; background-color: ${selectedColor}; user-select: none;">${firstChar}</div>`;
                            }
                            // --- KẾT THÚC XỬ LÝ AVATAR ---

                            html += `
                            <div class="mb-4" style="border-left: 3px solid #cbd5e1; padding-left: 15px; margin-left: 5px;">
                                <div class="d-flex align-items-center mb-2">
                                    ${avatarHtml}
                                    <div>
                                        <div class="fw-bold" style="color: #0f4c81; font-size: 14.5px;">SV: ${displayMssv}</div>
                                        <div class="text-muted" style="font-size: 12px;"><i class="fa-regular fa-clock me-1"></i>${time}</div>
                                    </div>
                                </div>
                                
                                <div class="bg-white p-3 rounded shadow-sm border border-primary-subtle" style="font-size: 15px; color: #334155; border-radius: 0 12px 12px 12px;">
                                    ${questionFormatted}
                                </div>`;
                                        
                            if (answer.trim() !== "") {
                                html += `<div class="mt-2 ms-4 ps-3" style="border-left: 2px dashed #93c5fd;">${parseThread(answer, rowIndex)}</div>`; 
                            } else {
                                html += `<div class="mt-2 ms-4 ps-3 text-muted small fst-italic"><i class="fa-solid fa-reply fa-rotate-180 me-2"></i>Đang chờ Admin phản hồi...</div>`;
                            }
                            
                            html += `
                                <div class="mt-2 ms-4 ps-3">
                                    <button class="btn btn-sm btn-outline-primary fw-bold mt-2 shadow-sm" onclick="$('#course-replyBox-${rowIndex}').toggleClass('d-none')">
                                        <i class="fa-solid fa-comment-dots"></i> Phản hồi tiếp
                                    </button>
                                    
                                    <div id="course-replyBox-${rowIndex}" class="d-none mt-3 p-3 bg-light rounded border border-primary-subtle shadow-sm">
                                         <textarea id="course-txtReply-${rowIndex}" class="form-control mb-2 bg-transparent" rows="2" placeholder="Nhập bình luận của bạn..."></textarea>
                                        <div class="d-flex gap-2 justify-content-end">
                                            <button class="btn btn-sm btn-light border fw-bold" onclick="$('#course-replyBox-${rowIndex}').addClass('d-none')">Hủy</button>
                                            <button class="btn btn-sm text-white fw-bold" onclick="sendCourseQAReply(${rowIndex})" id="course-btnSendReply-${rowIndex}" style="background: #0f4c81; border:none;">
                                                <i class="fa-solid fa-paper-plane me-1"></i> Gửi phản hồi
                                            </button>
                                        </div>
                                    </div>`;
                                    
                            if (typeof isAdmin !== 'undefined' && isAdmin) { 
                                html += `
                                    <div class="mt-3 p-3 rounded bg-white shadow-sm" style="border: 1px dashed var(--accent-red);">
                                        <h6 class="mb-2" style="color: var(--accent-red); font-size: 14px; font-weight: 700;"><i class="fa-solid fa-user-shield"></i> Trả lời vào chuỗi (Admin)</h6>
                                        <textarea id="course-txtAdminReply-${rowIndex}" class="form-control mb-2" rows="2" placeholder="Nhập trả lời dành cho sinh viên..."></textarea>
                                        <div class="text-end mt-2">
                                            <button class="btn btn-sm text-white fw-bold" style="background: var(--accent-red);" onclick="sendCourseQAAdminReply(${rowIndex})" id="course-btnAdminSubmit-${rowIndex}">
                                                <i class="fa-solid fa-reply me-1"></i> Đăng câu trả lời
                                            </button>
                                        </div>
                                    </div>`; 
                            }
                            
                            html += `</div></div>`;
                        }
                    });
                }

                if (count === 0) {
                    html = '<div class="text-center text-muted py-4"><i class="fa-regular fa-comments fs-2 mb-2 opacity-50"></i><br>Chưa có thảo luận nào cho bài học này.<br>Bạn hãy là người đầu tiên nhé!</div>';
                }
                
                $('#courseQAList').html(html);
                if (window.Prism) Prism.highlightAllUnder(document.getElementById('courseQAList'));
                if (typeof applyKaTeX === 'function') applyKaTeX('courseQAList');
            }
        });
    });
};

window.submitCourseNewQA = function() {
    let mssvValue = currentUser ? currentUser.mssv : "Khách";
    if (mssvValue === "Khách") { alert("Vui lòng đăng nhập Sinh viên để thảo luận!"); return; }

    let text = $('#txtCourseNewQA').val().trim();
    if (!text) { alert("Vui lòng nhập nội dung!"); return; }

    let topic = window.currentCourseQaTopic || currentSheetName;
    let lesson = window.currentCourseQaLesson;

    // Đóng gói 3 lớp: Thẻ Badge Topic + Mã Ẩn Định Danh Bài + Header in đậm
    let finalPayload = `<span class="badge mb-2 shadow-sm" style="background-color: #f1f5f9; color: #475569; font-size: 12.5px; border: 1px solid #e2e8f0;"><i class="fa-solid fa-tag me-1" style="color: #0f4c81;"></i> ${topic}</span>\n[LESSON:${lesson}]\n<strong>Bài học: ${lesson}</strong>\n\n${text}`;

    // Fix nút Load bằng ID chính xác
    let btn = $('#courseQAModal button').last(); 
    let originalHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi...').prop('disabled', true);

    postToGAS({ action: "submitQuestion", mssv: mssvValue, question: finalPayload }, function(res) {
        alert("Đã gửi nội dung trao đổi thành công!");
        $('#txtCourseNewQA').val('');
        btn.html(originalHtml).prop('disabled', false);
        loadCourseQAList();
        
        // Tải ngầm list QA tổng để cập nhật thông báo (nếu có)
        if (typeof checkNewQA === 'function') checkNewQA();
    }, function() {
        alert("Lỗi kết nối máy chủ!");
        btn.html(originalHtml).prop('disabled', false);
    });
};

window.sendCourseQAReply = function(rowIndex) {
    let replyText = $(`#course-txtReply-${rowIndex}`).val().trim();
    if (!replyText) { alert("Vui lòng nhập nội dung!"); return; }

    let studentMssv = currentUser ? currentUser.mssv : "Ẩn danh";
    let now = new Date();
    let pad = (n) => String(n).padStart(2, '0');
    let timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())} ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;

    let formattedReply = studentMssv + ":::" + timeStr + ":::" + replyText;

    let btn = $(`#course-btnSendReply-${rowIndex}`);
    let originalBtnHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i>').prop('disabled', true);

    postToGAS({ action: "replyToAdmin", rowIndex: rowIndex, replyText: formattedReply }, function(response) {
        alert(response);
        loadCourseQAList();
    }, function() {
        alert("Lỗi khi gửi phản hồi.");
        btn.html(originalBtnHtml).prop('disabled', false);
    });
};

window.sendCourseQAAdminReply = function(rowIndex) {
    let replyText = $(`#course-txtAdminReply-${rowIndex}`).val().trim();
    if (!replyText) { alert("Vui lòng nhập trả lời!"); return; }

    let btn = $(`#course-btnAdminSubmit-${rowIndex}`);
    let originalBtnHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i>').prop('disabled', true);

    postToGAS({ action: "adminReplyQuestion", rowIndex: rowIndex, replyText: replyText }, function(response) {
        alert(response);
        loadCourseQAList();
    }, function() {
        alert("Lỗi khi gửi trả lời.");
        btn.html(originalBtnHtml).prop('disabled', false);
    });
};
