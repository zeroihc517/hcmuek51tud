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
window.qaReturnTarget = 'thongbao';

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
    // Q&A chỉ còn ở trang Thông báo -> không bật nhãn "Mới" trên nút Tiện ích
    $('#shareCodeSidebarBadge').addClass('d-none');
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
    loadDataByHocPhan('Thông báo', document.getElementById('btnNavThongBao'));
};

function openQASection() {
    window.qaReturnTarget = 'thongbao';
    document.title = "Hỗ trợ & Giải đáp | APMA K51 HCMUE";
    resetNavActive();
    $('#btnNavThongBao').addClass('active');
    $('#qaSection').removeClass('d-none');
    if (typeof window.setDetailedView === 'function') window.setDetailedView("Giải đáp thắc mắc");
    updateSystemUrl('view', 'qa');
    if (window.innerWidth < 992) { sidebar.classList.remove('show'); overlay.classList.remove('show'); }

    if (currentUser) {
        $('#txtMSSV').val(currentUser.mssv).prop('readonly', true).css({ 'background-color': '#e9ecef', 'cursor': 'not-allowed' });
    } else {
        $('#txtMSSV').val('').prop('readonly', false).css({ 'background-color': '#ffffff', 'cursor': 'text' });
    }

    if (isCurrentUserSystemAdmin()) {
        $('#qaAdminNoticeModeBox').removeClass('d-none');
    } else {
        $('#qaAdminNoticeModeBox').addClass('d-none');
        $('#cbQaAdminNoticeMode').prop('checked', false);
    }
    toggleQaAdminNoticeMode();
    loadQAData();
}

// =========================================================================
// QUẢN LÝ TỆP ĐÍNH KÈM TRONG GIẢI ĐÁP THẮC MẮC (Q&A)
// =========================================================================
window.qaThreadParts = window.qaThreadParts || {};
window.qaPostCache = window.qaPostCache || {};
window.qaSelectedFiles = [];
window.qaEditExistingFiles = [];
window.qaEditNewFiles = [];

const QA_MAX_FILES = 5;
const QA_MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

function escapeQaHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatQaFileSize(bytes) {
    let b = parseInt(bytes, 10) || 0;
    if (b <= 0) return '';
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
    return (b / (1024 * 1024)).toFixed(2) + ' MB';
}

function isQaImageFile(name, mime) {
    let n = String(name || '').toLowerCase();
    let m = String(mime || '').toLowerCase();
    return m.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/.test(n);
}

function getQaFileMetaStyle(name, mime) {
    let n = String(name || '').toLowerCase();
    let m = String(mime || '').toLowerCase();
    if (isQaImageFile(n, m)) return { icon: 'fa-solid fa-file-image', cls: 'is-img', label: 'Ảnh' };
    if (n.endsWith('.pdf') || m.includes('pdf')) return { icon: 'fa-solid fa-file-pdf', cls: 'is-pdf', label: 'PDF' };
    if (/\.(doc|docx)$/.test(n) || m.includes('word')) return { icon: 'fa-solid fa-file-word', cls: 'is-doc', label: 'Word' };
    if (/\.(xls|xlsx|csv)$/.test(n) || m.includes('excel') || m.includes('spreadsheet')) return { icon: 'fa-solid fa-file-excel', cls: 'is-xls', label: 'Excel' };
    if (/\.(ppt|pptx)$/.test(n) || m.includes('powerpoint') || m.includes('presentation')) return { icon: 'fa-solid fa-file-powerpoint', cls: 'is-ppt', label: 'Slide' };
    if (/\.(zip|rar|7z)$/.test(n)) return { icon: 'fa-solid fa-file-zipper', cls: 'is-zip', label: 'Nén' };
    return { icon: 'fa-solid fa-file-lines', cls: 'is-other', label: 'Tệp' };
}

function extractQaFilesFromRaw(rawText) {
    let str = String(rawText || '');
    let files = [];
    let match = str.match(/\[QA_FILES\]([\s\S]*?)\[\/QA_FILES\]/);
    if (match) {
        try {
            let parsed = JSON.parse(match[1]);
            if (Array.isArray(parsed)) files = parsed;
        } catch (e) {}
        str = str.replace(match[0], '').trim();
    }
    return { textWithoutFiles: str, files: files };
}

function readFileAsDataURLPromise(file) {
    return new Promise((resolve, reject) => {
        let reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Không thể đọc tệp ' + file.name));
        reader.readAsDataURL(file);
    });
}

async function uploadQaFilesBatch(fileList, mssv, onProgress) {
    let uploaded = [];
    for (let i = 0; i < fileList.length; i++) {
        let file = fileList[i];
        if (typeof onProgress === 'function') onProgress(i + 1, fileList.length, file.name);
        let base64Data = await readFileAsDataURLPromise(file);
        let res = await new Promise((resolve, reject) => {
            postToGAS({
                action: 'uploadQAFile',
                mssv: mssv,
                base64Data: base64Data,
                mimeType: file.type || 'application/octet-stream',
                fileName: file.name
            }, function(r) {
                let parsed = typeof r === 'string' ? (() => { try { return JSON.parse(r); } catch(e){ return { success: false, message: r }; } })() : r;
                if (parsed && parsed.success && parsed.file) resolve(parsed.file);
                else reject(new Error((parsed && parsed.message) || 'Tải tệp thất bại'));
            }, function() {
                reject(new Error('Lỗi kết nối khi tải tệp ' + file.name));
            });
        });
        uploaded.push(res);
    }
    return uploaded;
}

window.onQaFilesSelected = function(inputEl) {
    let files = Array.from(inputEl.files || []);
    for (let f of files) {
        if (window.qaSelectedFiles.length >= QA_MAX_FILES) {
            alert(`Chỉ được đính kèm tối đa ${QA_MAX_FILES} tệp tin mỗi bài đăng!`);
            break;
        }
        if (f.size > QA_MAX_FILE_SIZE) {
            alert(`Tệp "${f.name}" vượt quá giới hạn 10MB!`);
            continue;
        }
        window.qaSelectedFiles.push(f);
    }
    inputEl.value = '';
    renderQaSelectedFilesPreview();
};

window.removeQaSelectedFile = function(idx) {
    window.qaSelectedFiles.splice(idx, 1);
    renderQaSelectedFilesPreview();
};

function renderQaSelectedFilesPreview() {
    let box = $('#qaSelectedFilesPreview');
    if (!window.qaSelectedFiles.length) {
        box.addClass('d-none').html('');
        return;
    }
    let html = window.qaSelectedFiles.map((f, idx) => {
        let meta = getQaFileMetaStyle(f.name, f.type);
        return `
        <div class="qa-upload-chip">
            <span class="qa-file-ico ${meta.cls}"><i class="${meta.icon}"></i></span>
            <span class="qa-upload-chip-name" title="${escapeQaHtml(f.name)}">${escapeQaHtml(f.name)}</span>
            <span class="qa-upload-chip-size">${formatQaFileSize(f.size)}</span>
            <button type="button" class="qa-upload-chip-rm" onclick="removeQaSelectedFile(${idx})" title="Gỡ tệp">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>`;
    }).join('');
    box.removeClass('d-none').html(html);
}

function renderQaAttachmentsHtml(files) {
    if (!Array.isArray(files) || files.length === 0) return '';

    let images = [];
    let docs = [];
    files.forEach(f => {
        if (!f || !f.url) return;
        if (isQaImageFile(f.name, f.mime)) images.push(f);
        else docs.push(f);
    });

    let html = `<div class="qa-attachments-wrap">`;

    if (images.length > 0) {
        html += `<div class="qa-attach-img-grid">`;
        images.forEach(img => {
            let thumbUrl = img.id ? `https://drive.google.com/thumbnail?id=${img.id}&sz=w800` : img.url;
            let dlUrl = img.id ? `https://drive.google.com/uc?export=download&id=${img.id}` : img.url;
            let safeName = escapeQaHtml(img.name || 'Hình ảnh');
            let safeUrlJs = String(img.url).replace(/'/g, "\\'");
            let safeNameJs = String(img.name || 'Hình ảnh').replace(/'/g, "\\'");
            html += `
            <div class="qa-attach-img-card">
                <a href="javascript:void(0)" class="qa-attach-img-link" onclick="openQaAttachmentFile('${safeUrlJs}', '${safeNameJs}', true, '${img.id || ''}')" title="Xem ảnh: ${safeName}">
                    <img src="${thumbUrl}" alt="${safeName}" loading="lazy">
                </a>
                <div class="qa-attach-img-bar">
                    <span class="text-truncate" title="${safeName}">${safeName}</span>
                    <a href="${dlUrl}" target="_blank" rel="noopener" class="qa-attach-dl-mini" title="Tải ảnh" onclick="event.stopPropagation();">
                        <i class="fa-solid fa-download"></i>
                    </a>
                </div>
            </div>`;
        });
        html += `</div>`;
    }

    if (docs.length > 0) {
        html += `<div class="qa-attach-doc-list">`;
        docs.forEach(doc => {
            let meta = getQaFileMetaStyle(doc.name, doc.mime);
            let dlUrl = doc.id ? `https://drive.google.com/uc?export=download&id=${doc.id}` : doc.url;
            let safeName = escapeQaHtml(doc.name || 'Tệp đính kèm');
            let sizeStr = formatQaFileSize(doc.size);
            let safeUrlJs = String(doc.url).replace(/'/g, "\\'");
            let safeNameJs = String(doc.name || 'Tệp đính kèm').replace(/'/g, "\\'");
            html += `
            <div class="qa-attach-doc-card" onclick="openQaAttachmentFile('${safeUrlJs}', '${safeNameJs}', false, '${doc.id || ''}')">
                <div class="qa-file-ico ${meta.cls}"><i class="${meta.icon}"></i></div>
                <div class="qa-attach-doc-info">
                    <div class="qa-attach-doc-name" title="${safeName}">${safeName}</div>
                    <div class="qa-attach-doc-meta">${meta.label}${sizeStr ? ' • ' + sizeStr : ''}</div>
                </div>
                <div class="qa-attach-doc-actions" onclick="event.stopPropagation();">
                    <button type="button" class="btn btn-sm qa-attach-act-btn is-view" onclick="openQaAttachmentFile('${safeUrlJs}', '${safeNameJs}', false, '${doc.id || ''}')" title="Xem trực tiếp">
                        <i class="fa-regular fa-eye"></i><span>Xem</span>
                    </button>
                    <a href="${dlUrl}" target="_blank" rel="noopener" class="btn btn-sm qa-attach-act-btn is-dl" title="Tải xuống">
                        <i class="fa-solid fa-download"></i>
                    </a>
                </div>
            </div>`;
        });
        html += `</div>`;
    }

    html += `</div>`;
    return html;
}

window.qaSlotFiles = window.qaSlotFiles || {};

window.renderQaMiniUploadBar = function(slotKey) {
    return `
    <div class="qa-upload-bar-mini mb-2">
        <input type="file" id="qaFileInput_${slotKey}" class="d-none" multiple
               accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.txt,.zip,.rar"
               onchange="onQaSlotFilesSelected('${slotKey}', this)">
        <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
            <button type="button" class="btn btn-sm qa-btn-attach-mini" onclick="document.getElementById('qaFileInput_${slotKey}').click()">
                <i class="fa-solid fa-paperclip me-1"></i> Đính kèm tệp / Ảnh
            </button>
            <small class="text-muted" style="font-size: 11.5px;">Tối đa ${QA_MAX_FILES} tệp (10MB/tệp)</small>
        </div>
        <div id="qaFilePreview_${slotKey}" class="qa-upload-preview-list d-none mt-2"></div>
    </div>`;
};

window.onQaSlotFilesSelected = function(slotKey, inputEl) {
    window.qaSlotFiles[slotKey] = window.qaSlotFiles[slotKey] || [];
    let files = Array.from(inputEl.files || []);
    for (let f of files) {
        if (window.qaSlotFiles[slotKey].length >= QA_MAX_FILES) {
            alert(`Chỉ được đính kèm tối đa ${QA_MAX_FILES} tệp tin mỗi bình luận!`);
            break;
        }
        if (f.size > QA_MAX_FILE_SIZE) {
            alert(`Tệp "${f.name}" vượt quá giới hạn 10MB!`);
            continue;
        }
        window.qaSlotFiles[slotKey].push(f);
    }
    inputEl.value = '';
    renderQaSlotFilesPreview(slotKey);
};

window.removeQaSlotFile = function(slotKey, idx) {
    if (!window.qaSlotFiles[slotKey]) return;
    window.qaSlotFiles[slotKey].splice(idx, 1);
    renderQaSlotFilesPreview(slotKey);
};

window.clearQaSlotFiles = function(slotKey) {
    window.qaSlotFiles[slotKey] = [];
    renderQaSlotFilesPreview(slotKey);
};

window.renderQaSlotFilesPreview = function(slotKey) {
    let box = $(`#qaFilePreview_${slotKey}`);
    if (!box.length) return;
    let list = window.qaSlotFiles[slotKey] || [];
    if (!list.length) {
        box.addClass('d-none').html('');
        return;
    }
    let html = list.map((f, idx) => {
        let meta = getQaFileMetaStyle(f.name, f.type);
        return `
        <div class="qa-upload-chip">
            <span class="qa-file-ico ${meta.cls}"><i class="${meta.icon}"></i></span>
            <span class="qa-upload-chip-name" title="${escapeQaHtml(f.name)}">${escapeQaHtml(f.name)}</span>
            <span class="qa-upload-chip-size">${formatQaFileSize(f.size)}</span>
            <button type="button" class="qa-upload-chip-rm" onclick="removeQaSlotFile('${slotKey}', ${idx})" title="Gỡ tệp">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>`;
    }).join('');
    box.removeClass('d-none').html(html);
};

window.uploadQaSlotFiles = async function(slotKey, mssv, onProgress) {
    let list = window.qaSlotFiles[slotKey] || [];
    if (!list.length) return { files: [], filesTag: '' };
    let uploaded = await uploadQaFilesBatch(list, mssv, onProgress);
    let filesTag = uploaded.length > 0 ? `[QA_FILES]${JSON.stringify(uploaded)}[/QA_FILES]` : '';
    return { files: uploaded, filesTag: filesTag };
};

window.openQaAttachmentFile = function(url, title, isImage, fileId) {
    // Nếu đang mở Modal Q&A Học phần hoặc đang xem tài liệu sẵn -> mở tab mới để không bị đè/che mất bài đang học
    if ($('#courseQAModal').is(':visible') || $('#documentViewerModal').is(':visible')) {
        window.open(url, '_blank', 'noopener');
        return;
    }

    let previewUrl = (fileId && !isImage) ? `https://drive.google.com/file/d/${fileId}/preview` : url;
    let dlUrl = fileId ? `https://drive.google.com/uc?export=download&id=${fileId}` : url;

    if (typeof setupDocViewerDownload === 'function') {
        setupDocViewerDownload(true, dlUrl, title);
    }
    if (!isImage && typeof openDocumentViewer === 'function') {
        openDocumentViewer(previewUrl, title);
    } else if (isImage && fileId && typeof openDocumentViewer === 'function') {
        openDocumentViewer(`https://drive.google.com/file/d/${fileId}/preview`, title);
    } else {
        window.open(url, '_blank', 'noopener');
    }
};

async function sendQuestion() {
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
    if (!qText && window.qaSelectedFiles.length === 0) {
        alert(isAdminNoticeMode ? "Vui lòng nhập nội dung thông báo hoặc đính kèm tệp!" : "Vui lòng nhập nội dung câu hỏi hoặc đính kèm tệp!");
        return;
    }

    let btn = $('#btnSubmitQ');
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i> Đang gửi...').prop('disabled', true);

    try {
        // 3. TẢI CÁC TỆP ĐÍNH KÈM LÊN DRIVE (NẾU CÓ)
        let uploadedFiles = [];
        if (window.qaSelectedFiles.length > 0) {
            uploadedFiles = await uploadQaFilesBatch(window.qaSelectedFiles, mssvValue, (cur, total) => {
                btn.html(`<i class="fa-solid fa-spinner fa-spin me-2"></i> Đang tải tệp ${cur}/${total}...`);
            });
            btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i> Đang lưu bài...');
        }

        let filesTag = uploadedFiles.length > 0 ? `\n\n[QA_FILES]${JSON.stringify(uploadedFiles)}[/QA_FILES]` : '';

        // 4. ĐÓNG GÓI PAYLOAD
        let finalPayload = isAdminNoticeMode
            ? `${QA_ADMIN_NOTICE_TAG}<span class="badge mb-2 shadow-sm bg-danger text-white" style="font-size: 12.5px;"><i class="fa-solid fa-bullhorn me-1"></i> ${finalTopic}</span>\n\n${qText}${filesTag}`
            : `<span class="badge mb-2 shadow-sm" style="background-color: #f1f5f9; color: #475569; font-size: 12.5px; border: 1px solid #e2e8f0;"><i class="fa-solid fa-tag me-1" style="color: #0f4c81;"></i> ${finalTopic}</span>\n\n${qText}${filesTag}`;

        postToGAS({ action: "submitQuestion", mssv: mssvValue, question: finalPayload }, function(response) {
            alert(isAdminNoticeMode ? "Đã đăng Thông báo Admin thành công (tô viền đỏ trong 5 ngày)!" : response);

            $('#txtQuestion').val('');
            $('#qaTopicHocPhan').val('');
            $('#qaTopicHoTro').val('');
            $('#qaTopicOther').addClass('d-none').val('');
            $('#qaSelectedCourseText').html('<i class="fa-solid fa-book-open text-primary me-2"></i>-- 📚 Chọn học phần chuyên môn --');
            if (typeof codeEditor !== 'undefined' && codeEditor) codeEditor.setValue('');
            window.qaSelectedFiles = [];
            renderQaSelectedFilesPreview();

            btn.prop('disabled', false);
            toggleQaAdminNoticeMode();
            loadQAData();
            checkNewQA();
        }, function() {
            alert("Lỗi kết nối máy chủ!");
            btn.prop('disabled', false);
            toggleQaAdminNoticeMode();
        });
    } catch (err) {
        alert(err.message || "Có lỗi xảy ra khi tải tệp tin!");
        btn.prop('disabled', false);
        toggleQaAdminNoticeMode();
    }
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

    let activeUser = (typeof currentUser !== 'undefined' && currentUser)
        ? currentUser
        : (JSON.parse(localStorage.getItem('currentUser') || 'null'));
    let myCleanMssv = (activeUser && activeUser.mssv) ? String(activeUser.mssv).replace(/\./g, "").trim() : "";
    let isSysAdmin = isCurrentUserSystemAdmin();

    parts.forEach((part, index) => {
        let content = part.trim();
        if (content === "") return;

        if (content.startsWith("[SV]") && content.endsWith("[/SV]")) {
            let svTextRaw = content.replace("[SV]", "").replace("[/SV]", "").trim();
            let svName = "Sinh viên";
            let svMsg = svTextRaw;
            let timeHtml = "";
            let cleanRawMssv = "";
            let avatarHtml = `<div class="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2 shadow-sm flex-shrink-0 mt-1" style="width: 32px; height: 32px; font-size: 14px;"><i class="fa-solid fa-user"></i></div>`;

            let timeMatch = svTextRaw.match(/^\((.*?)\)\n?/);
            if (timeMatch) {
                let timeStr = timeMatch[1];
                timeHtml = `<span class="text-muted ms-2" style="font-size: 12.5px; font-weight: normal;"><i class="fa-regular fa-clock"></i> ${timeStr}</span>`;
                svTextRaw = svTextRaw.replace(timeMatch[0], '').trim();
            }

            if (svTextRaw.includes(":::")) {
                let splitData = svTextRaw.split(":::");
                let rawMssv = splitData[0].trim().replace(/[-|]/g, '');
                cleanRawMssv = rawMssv.replace(/\./g, "").trim();
                let displayMssv = maskMSSV(rawMssv);
                let authorNameForAvatar = "S";

                if (isSysAdmin) {
                    let userObj = window.allUsersMap ? (window.allUsersMap[rawMssv] || window.allUsersMap[cleanRawMssv]) : null;
                    let fullName = userObj ? userObj.name : null;
                    if (fullName) authorNameForAvatar = getNaturalShortName(fullName);
                    displayMssv = fullName ? `${rawMssv} - ${authorNameForAvatar}` : rawMssv;
                } else if (myCleanMssv && myCleanMssv === cleanRawMssv) {
                    authorNameForAvatar = getNaturalShortName(activeUser.name);
                    displayMssv = `${rawMssv} - ${authorNameForAvatar} (Bạn)`;
                } else if (window.allUsersMap && window.allUsersMap[cleanRawMssv]) {
                    authorNameForAvatar = getNaturalShortName(window.allUsersMap[cleanRawMssv].name);
                }

                svName = "Sinh viên (" + displayMssv + ")";

                let userAvatar = "";
                if (myCleanMssv && myCleanMssv === cleanRawMssv) {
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
                    avatarHtml = `<div class="text-white rounded-circle d-flex align-items-center justify-content-center me-2 shadow-sm flex-shrink-0 mt-1" style="width: 32px; height: 32px; font-size: 15px; font-weight: bold; background-color: ${bgColors[colorIndex]}; user-select: none;">${firstChar}</div>`;
                }

                if (splitData.length >= 3) {
                    let timeStr = splitData[1].trim();
                    timeHtml = `<span class="text-muted ms-2" style="font-size: 12.5px; font-weight: normal;"><i class="fa-regular fa-clock"></i> ${timeStr}</span>`;
                    svMsg = splitData.slice(2).join(":::").trim();
                } else {
                    svMsg = splitData.slice(1).join(":::").trim();
                }
            }

            let extractedSv = extractQaFilesFromRaw(svMsg);
            let svFormattedMsg = extractedSv.textWithoutFiles ? window.safeFormatTextQA(extractedSv.textWithoutFiles) : '';
            let svAttachHtml = renderQaAttachmentsHtml(extractedSv.files);
            let isMyComment = (myCleanMssv !== "" && cleanRawMssv !== "" && myCleanMssv === cleanRawMssv);
            let canManageComment = isMyComment || isSysAdmin;

            let actionBtnsHtml = canManageComment
                ? `<div class="mt-2 d-flex justify-content-end gap-1">
                        <button class="btn btn-sm btn-outline-warning py-0 px-2" onclick="openEditQAModal(${rowIndex}, ${index})" style="font-size: 12px;"><i class="fa-solid fa-pen me-1"></i>Sửa</button>
                        <button class="btn btn-sm btn-outline-danger py-0 px-2" onclick="deleteThreadPart(${rowIndex}, ${index})" style="font-size: 12px;"><i class="fa-solid fa-trash me-1"></i>Xóa</button>
                   </div>`
                : '';

            html += `<div class="msg-sv d-flex align-items-start mb-2">
                        ${avatarHtml}
                        <div class="flex-grow-1 min-w-0">
                            <strong style="color: #0f4c81;">${svName}</strong>${timeHtml}
                            ${svFormattedMsg ? `<div class="mt-1 bg-transparent p-0 pt-1" style="font-weight: normal; color: #334155;">${svFormattedMsg}</div>` : ''}
                            ${svAttachHtml}
                            ${actionBtnsHtml}
                        </div>
                    </div>`;
        } else {
            let extractedAdmin = extractQaFilesFromRaw(content);
            let adminText = extractedAdmin.textWithoutFiles ? window.safeFormatTextQA(extractedAdmin.textWithoutFiles) : '';
            let adminAttachHtml = renderQaAttachmentsHtml(extractedAdmin.files);
            html += `<div class="msg-admin"><i class="fa-solid fa-user-shield me-2"></i><strong>Admin:</strong>`;
            if (adminText) {
                html += `<div class="mt-1" style="font-weight: normal;">${adminText}</div>`;
            }
            html += `${adminAttachHtml}`;
            if (isSysAdmin) {
                html += `<div class="mt-2 d-flex justify-content-end gap-1">
                            <button class="btn btn-sm btn-outline-warning py-0 px-2" onclick="openEditQAModal(${rowIndex}, ${index})" style="font-size: 12px;"><i class="fa-solid fa-pen me-1"></i>Sửa</button>
                            <button class="btn btn-sm btn-outline-danger py-0 px-2" onclick="deleteThreadPart(${rowIndex}, ${index})" style="font-size: 12px;"><i class="fa-solid fa-trash me-1"></i>Xóa</button>
                         </div>`;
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
        .replace(/\s*(dir|role|align|aria-level|colgroup)="[^"]*"/gi, "")
        .replace(/<colgroup>[\s\S]*?<\/colgroup>/gi, "")
        .replace(/&nbsp;/g, " ")
        .replace(/<li[^>]*>\s*<p[^>]*>([\s\S]*?)<\/p>\s*<\/li>/gi, "<li>$1</li>")
        .replace(/<td[^>]*>\s*<p[^>]*>([\s\S]*?)<\/p>\s*<\/td>/gi, "<td>$1</td>");
}

function loadQAData() {
    $('#qaListArea').html('');
    $('#qaLoadingStatus').removeClass('d-none');

    let activeUser = (typeof currentUser !== 'undefined' && currentUser)
        ? currentUser
        : (JSON.parse(localStorage.getItem('currentUser') || 'null'));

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
        let reqMssvParam = (activeUser && !activeUser.isGuest && activeUser.mssv)
            ? "&mssv=" + encodeURIComponent(activeUser.mssv)
            : "";

        $.ajax({
            url: SCRIPT_URL + "?action=getQAData" + reqMssvParam,
            method: "GET",
            dataType: "json",
            success: function(data) {
                $('#qaLoadingStatus').addClass('d-none');
                window.lastQADataString = JSON.stringify(data);
                window.qaPostCache = {};

                if (!data || data.length === 0) {
                    $('#qaListArea').html('<div class="text-center p-4 text-muted border rounded bg-white"><i class="fa-regular fa-comments fs-2 mb-2"></i><br>Chưa có câu hỏi nào. Bạn hãy là người đầu tiên đặt câu hỏi nhé!</div>');
                    $('#qaSidebarBadge').addClass('d-none');
                    return;
                }

                let html = '';
                let hasUnanswered = false;
                let isSysAdmin = isCurrentUserSystemAdmin();

                data.forEach(row => {
                    let time = row[0] || '';
                    let rawMssv = String(row[1] || '').trim().replace(/[-|]/g, '');
                    let cleanRawMssv = rawMssv.replace(/\./g, "").trim();

                    let userObj = window.allUsersMap ? window.allUsersMap[cleanRawMssv] : null;
                    let authorName = userObj ? getNaturalShortName(userObj.name) : "Sinh viên";

                    let isMyPost = activeUser && activeUser.mssv && activeUser.mssv.replace(/\./g, "").trim() === cleanRawMssv;

                    let displayMssv = "";
                    if (isSysAdmin) {
                        displayMssv = `${rawMssv} - ${authorName}`;
                    } else if (isMyPost) {
                        displayMssv = `${rawMssv} - ${authorName} (Bạn)`;
                    } else {
                        displayMssv = maskMSSV(rawMssv);
                    }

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

                    let originalRawQuestion = row[2] || '';
                    let rawQuestion = originalRawQuestion;
                    let isAdminNotice = isQaAdminNoticeRow(rawQuestion);
                    if (isAdminNotice) {
                        rawQuestion = rawQuestion.replace(QA_ADMIN_NOTICE_TAG, '').trim();
                    }

                    // Tách tệp đính kèm khỏi nội dung chữ
                    let extractedFiles = extractQaFilesFromRaw(rawQuestion);
                    rawQuestion = extractedFiles.textWithoutFiles;
                    let postAttachments = extractedFiles.files;

                    let adminNoticeInfo = isAdminNotice ? getAdminNoticeRemainingInfo(time) : { isActive: false, daysLeft: 0 };
                    let isRed5Days = isAdminNotice && adminNoticeInfo.isActive;

                    let topicBadgeHtml = '';
                    let topicBadgeRaw = '';
                    let badgeRegex = /(<span class="badge[^>]*>.*?<\/span>)\s*/;
                    let match = rawQuestion.match(badgeRegex);
                    if (match) {
                        topicBadgeRaw = match[1];
                        topicBadgeHtml = match[1].replace('mb-2', 'ms-2');
                        rawQuestion = rawQuestion.replace(badgeRegex, '');
                    }

                    // Giữ lại header ẩn nếu bài viết tạo từ Bài học / Thông báo
                    let extraHeaderRaw = '';
                    let editableBody = rawQuestion.trim();
                    let lessonHeaderMatch = editableBody.match(/^(\[LESSON:[^\]]+\]\s*<strong>Bài học:[\s\S]*?<\/strong>)\s*/i);
                    let tbHeaderMatch = editableBody.match(/^(<strong>Thông báo \[[^\]]+\]:[\s\S]*?<\/strong>)\s*/i);
                    if (lessonHeaderMatch) {
                        extraHeaderRaw = lessonHeaderMatch[1];
                        editableBody = editableBody.slice(lessonHeaderMatch[0].length).trim();
                    } else if (tbHeaderMatch) {
                        extraHeaderRaw = tbHeaderMatch[1];
                        editableBody = editableBody.slice(tbHeaderMatch[0].length).trim();
                    }

                    let rowIndex = row[6];
                    window.qaPostCache[rowIndex] = {
                        rowIndex: rowIndex,
                        isAdminNotice: isAdminNotice,
                        topicBadgeRaw: topicBadgeRaw,
                        extraHeaderRaw: extraHeaderRaw,
                        editableBody: editableBody,
                        attachments: postAttachments
                    };

                    let question = window.safeFormatTextQA(rawQuestion);
                    let attachmentsHtml = renderQaAttachmentsHtml(postAttachments);
                    let answer = row[3] || '';
                    let upvotes = parseInt(row[4]) || 0;
                    let downvotes = parseInt(row[5]) || 0;

                    let isNew = !isAdminNotice && (answer.trim() === "");
                    if (isNew) hasUnanswered = true;

                    let itemClass = 'qa-item';
                    if (isRed5Days) {
                        itemClass = 'qa-item qa-admin-notice-active';
                    } else if (isAdminNotice) {
                        itemClass = 'qa-item qa-admin-notice-past';
                    } else if (isNew) {
                        itemClass = 'qa-item unanswered-item';
                    }

                    let headerAvatarHtml = avatarHtml;
                    let headerAuthorHtml = `<div class="fw-bold" style="color: #0f4c81; font-size: 15.5px;">SV: ${displayMssv}</div>`;

                    if (isAdminNotice) {
                        headerAvatarHtml = `<div class="rounded-circle d-flex align-items-center justify-content-center me-3 shadow-sm flex-shrink-0 text-white" style="width: 42px; height: 42px; font-size: 17px; background: ${isRed5Days ? '#e11d48' : '#0f4c81'};"><i class="fa-solid fa-bullhorn"></i></div>`;
                        let hotTag = isRed5Days
                            ? `<span class="qa-admin-pill-red ms-2">THÔNG BÁO • Còn ${adminNoticeInfo.daysLeft} ngày</span>`
                            : `<span class="badge bg-secondary ms-2" style="font-size: 11px;">THÔNG BÁO ADMIN</span>`;
                        headerAuthorHtml = `<div class="fw-bold ${isRed5Days ? 'text-danger' : 'text-primary'}" style="font-size: 15.5px;"><i class="fa-solid fa-user-shield me-1"></i>Ban Quản Trị (Admin) ${hotTag}</div>`;
                    }

                    // Phân quyền Sửa / Xóa bài đăng chính: Chính chủ SV hoặc Admin
                    let canManagePost = isMyPost || isSysAdmin;
                    let postActionBtns = canManagePost
                        ? `<div class="d-flex align-items-center gap-1 flex-shrink-0">
                                <button class="btn btn-sm btn-outline-warning fw-bold" onclick="openEditQAQuestionModal(${rowIndex})" title="Chỉnh sửa bài đăng"><i class="fa-solid fa-pen me-1"></i>Sửa</button>
                                <button class="btn btn-sm btn-outline-danger fw-bold" onclick="deleteQA(${rowIndex})" id="btnDelQA-${rowIndex}" title="Xóa bài đăng"><i class="fa-solid fa-trash me-1"></i>Xóa</button>
                           </div>`
                        : '';

                    html += `<div class="${itemClass}">
                        <div class="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                            <div class="d-flex align-items-center mb-3">
                                ${headerAvatarHtml}
                                <div>
                                    ${headerAuthorHtml}
                                    <div class="qa-time mt-1 m-0"><i class="fa-regular fa-clock"></i> ${time} ${topicBadgeHtml}</div>
                                </div>
                            </div>
                            ${postActionBtns}
                        </div>
                        <div class="qa-question">${question}</div>
                        ${attachmentsHtml}`;

                    // CHỈ HIỂN THỊ 1 LẦN DUY NHẤT (Đã xóa khối if(!isNew) bị trùng!)
                    if (answer.trim() !== "") {
                        html += parseThread(answer, rowIndex);
                    } else if (!isAdminNotice) {
                        html += `<div class="qa-no-answer"><i class="fa-solid fa-hourglass-half me-2"></i> Đang chờ giải đáp...</div>`;
                    }

                    let myVote = String(row[8] || '').trim(); // Lấy trực tiếp từ Cột H trong Sheet
                    let upClass = myVote === 'up' ? 'btn-vote up voted' : 'btn-vote up';
                    let downClass = myVote === 'down' ? 'btn-vote down voted' : 'btn-vote down';

                    html += `<div class="vote-action-bar">
                                <div class="vote-group" id="voteArea-${rowIndex}" data-voted="${myVote}">
                                    <button type="button" class="${upClass}" onclick="castVote(${rowIndex}, 'up', this)"><i class="fa-solid fa-thumbs-up"></i> Hữu ích (${upvotes})</button>
                                    <button type="button" class="${downClass}" onclick="castVote(${rowIndex}, 'down', this)"><i class="fa-solid fa-thumbs-down"></i> Chưa rõ (${downvotes})</button>
                                </div>
                                <button class="btn-reply-toggle m-0" onclick="$('#replyBox-${rowIndex}').toggleClass('d-none')">
                                    <i class="fa-solid fa-comment-dots"></i> Bình luận / Phản hồi
                                </button>
                            </div>
                            
                            <div id="replyBox-${rowIndex}" class="reply-box d-none mt-3">
                                <textarea id="txtReply-${rowIndex}" class="form-control mb-2 bg-transparent" rows="2" placeholder="Nhập bình luận hoặc ý kiến của bạn..."></textarea>
                                ${renderQaMiniUploadBar('qa_sv_' + rowIndex)}
                                <div class="d-flex gap-2">
                                    <button class="btn btn-sm btn-primary fw-bold" onclick="sendReply(${rowIndex})" id="btnSendReply-${rowIndex}" style="background: var(--primary-color); border:none;">Gửi bình luận</button>
                                    <button class="btn btn-sm btn-light border" onclick="$('#replyBox-${rowIndex}').addClass('d-none')">Hủy</button>
                                </div>
                            </div>`;

                    if (isSysAdmin) {
                        html += `<div class="mt-3 p-3 rounded" style="background: #fff; border: 1px dashed var(--accent-red);">
                                    <h6 class="mb-2" style="color: var(--accent-red); font-size: 14px; font-weight: 700;"><i class="fa-solid fa-user-shield"></i> Trả lời vào chuỗi (Admin)</h6>
                                    <textarea id="txtAdminReply-${rowIndex}" class="form-control mb-2" rows="2" placeholder="Nhập trả lời dành cho sinh viên..."></textarea>
                                    ${renderQaMiniUploadBar('qa_admin_' + rowIndex)}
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

function refreshActiveQAViews() {
    if (!$('#qaSection').hasClass('d-none')) loadQAData();
    if ($('#courseQAModal').is(':visible') && typeof loadCourseQAList === 'function') loadCourseQAList();
    if (!$('#tbDetailContainer').hasClass('d-none') && typeof loadThongBaoComments === 'function') {
        let tbCode = new URLSearchParams(window.location.search).get('tb');
        if (tbCode) loadThongBaoComments(tbCode);
    }
    checkNewQA();
}

function deleteThreadPart(rowIndex, partIndex) {
    if (!confirm("Bạn có chắc chắn muốn xóa bình luận này?")) return;
    window.qaThreadParts[rowIndex].splice(partIndex, 1);
    postToGAS({
        action: "updateQAThread",
        rowIndex: rowIndex,
        fullText: window.qaThreadParts[rowIndex].join("\n\n")
    }, function() {
        refreshActiveQAViews();
    }, function() { alert("Lỗi kết nối máy chủ!"); });
}

let editQARowIndex = -1;
let editQAPartIndex = -1;
window.editQACommentMeta = null;
window.qaEditCommentExistingFiles = [];
window.qaEditCommentNewFiles = [];

function openEditQAModal(rowIndex, partIndex) {
    editQARowIndex = rowIndex;
    editQAPartIndex = partIndex;

    let rawPart = String((window.qaThreadParts[rowIndex] && window.qaThreadParts[rowIndex][partIndex]) || '').trim();
    let rawBody = rawPart;

    if (rawPart.startsWith("[SV]") && rawPart.endsWith("[/SV]")) {
        let inner = rawPart.slice(4, -5).trim();
        let outerTimePrefix = "";
        let timeMatch = inner.match(/^\((.*?)\)\n?/);
        if (timeMatch) {
            outerTimePrefix = timeMatch[0].endsWith('\n') ? timeMatch[0] : (timeMatch[0] + '\n');
            inner = inner.slice(timeMatch[0].length).trim();
        }
        let metaPrefix = "";
        let msgBody = inner;
        if (inner.includes(":::")) {
            let splitData = inner.split(":::");
            if (splitData.length >= 3) {
                metaPrefix = splitData[0].trim() + ":::" + splitData[1].trim() + ":::";
                msgBody = splitData.slice(2).join(":::").trim();
            } else {
                metaPrefix = splitData[0].trim() + ":::";
                msgBody = splitData.slice(1).join(":::").trim();
            }
        }
        window.editQACommentMeta = { isSV: true, outerTimePrefix: outerTimePrefix, metaPrefix: metaPrefix };
        rawBody = msgBody;
    } else {
        window.editQACommentMeta = { isSV: false };
        rawBody = rawPart;
    }

    let extracted = extractQaFilesFromRaw(rawBody);
    window.qaEditCommentExistingFiles = Array.isArray(extracted.files)
        ? extracted.files.map(f => Object.assign({}, f))
        : [];
    window.qaEditCommentNewFiles = [];

    $('#editQAText').val(extracted.textWithoutFiles || '');
    renderQaEditCommentFilesPreview();
    $('#editQAModal').modal('show');
}

window.onQaEditCommentFilesSelected = function(inputEl) {
    let files = Array.from(inputEl.files || []);
    for (let f of files) {
        if (window.qaEditCommentExistingFiles.length + window.qaEditCommentNewFiles.length >= QA_MAX_FILES) {
            alert(`Mỗi bình luận chỉ được đính kèm tối đa ${QA_MAX_FILES} tệp tin!`);
            break;
        }
        if (f.size > QA_MAX_FILE_SIZE) {
            alert(`Tệp "${f.name}" vượt quá giới hạn 10MB!`);
            continue;
        }
        window.qaEditCommentNewFiles.push(f);
    }
    inputEl.value = '';
    renderQaEditCommentFilesPreview();
};

window.removeQaEditCommentExistingFile = function(idx) {
    window.qaEditCommentExistingFiles.splice(idx, 1);
    renderQaEditCommentFilesPreview();
};

window.removeQaEditCommentNewFile = function(idx) {
    window.qaEditCommentNewFiles.splice(idx, 1);
    renderQaEditCommentFilesPreview();
};

function renderQaEditCommentFilesPreview() {
    let box = $('#qaEditCommentFilesPreview');
    if (!box.length) return;
    if (!window.qaEditCommentExistingFiles.length && !window.qaEditCommentNewFiles.length) {
        box.addClass('d-none').html('');
        return;
    }

    let html = '';
    window.qaEditCommentExistingFiles.forEach((f, idx) => {
        let meta = getQaFileMetaStyle(f.name, f.mime);
        html += `
        <div class="qa-upload-chip">
            <span class="qa-file-ico ${meta.cls}"><i class="${meta.icon}"></i></span>
            <span class="qa-upload-chip-name" title="${escapeQaHtml(f.name)}">${escapeQaHtml(f.name)}</span>
            <span class="qa-upload-chip-size">${formatQaFileSize(f.size)}</span>
            <button type="button" class="qa-upload-chip-rm" onclick="removeQaEditCommentExistingFile(${idx})" title="Xóa tệp này">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>`;
    });

    window.qaEditCommentNewFiles.forEach((f, idx) => {
        let meta = getQaFileMetaStyle(f.name, f.type);
        html += `
        <div class="qa-upload-chip is-new">
            <span class="qa-file-ico ${meta.cls}"><i class="${meta.icon}"></i></span>
            <span class="qa-upload-chip-name" title="${escapeQaHtml(f.name)}">${escapeQaHtml(f.name)}</span>
            <span class="qa-upload-chip-size">${formatQaFileSize(f.size)} • Mới</span>
            <button type="button" class="qa-upload-chip-rm" onclick="removeQaEditCommentNewFile(${idx})" title="Gỡ tệp">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>`;
    });

    box.removeClass('d-none').html(html);
}

async function saveEditQA() {
    let newText = $('#editQAText').val().trim();
    if (newText === "" && window.qaEditCommentExistingFiles.length === 0 && window.qaEditCommentNewFiles.length === 0) {
        alert("Nội dung bình luận không được để trống!");
        return;
    }

    let btn = $('#btnSaveEditQA');
    let origHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-1"></i> Đang lưu...').prop('disabled', true);

    try {
        let activeUser = (typeof currentUser !== 'undefined' && currentUser)
            ? currentUser
            : (JSON.parse(localStorage.getItem('currentUser') || 'null'));
        let mssvVal = activeUser ? activeUser.mssv : '';

        let newlyUploaded = [];
        if (window.qaEditCommentNewFiles.length > 0) {
            newlyUploaded = await uploadQaFilesBatch(window.qaEditCommentNewFiles, mssvVal, (cur, total) => {
                btn.html(`<i class="fa-solid fa-spinner fa-spin me-1"></i> Tải tệp ${cur}/${total}...`);
            });
            btn.html('<i class="fa-solid fa-spinner fa-spin me-1"></i> Đang lưu...');
        }

        let finalFiles = window.qaEditCommentExistingFiles.concat(newlyUploaded);
        let bodyParts = [];
        if (newText) bodyParts.push(newText);
        if (finalFiles.length > 0) bodyParts.push(`[QA_FILES]${JSON.stringify(finalFiles)}[/QA_FILES]`);
        let combinedBody = bodyParts.join('\n\n');

        let finalPart = combinedBody;
        if (window.editQACommentMeta && window.editQACommentMeta.isSV) {
            finalPart = `[SV]\n${window.editQACommentMeta.outerTimePrefix}${window.editQACommentMeta.metaPrefix}${combinedBody}\n[/SV]`;
        }
        window.qaThreadParts[editQARowIndex][editQAPartIndex] = finalPart;

        postToGAS({
            action: "updateQAThread",
            rowIndex: editQARowIndex,
            fullText: window.qaThreadParts[editQARowIndex].join("\n\n")
        }, function() {
            btn.html(origHtml).prop('disabled', false);
            $('#editQAModal').modal('hide');
            refreshActiveQAViews();
        }, function() {
            alert("Lỗi kết nối máy chủ!");
            btn.html(origHtml).prop('disabled', false);
        });
    } catch (err) {
        alert(err.message || "Lỗi khi tải tệp tin!");
        btn.html(origHtml).prop('disabled', false);
    }
}

// CHỈNH SỬA BÀI ĐĂNG CHÍNH (CHO CHÍNH CHỦ SV & ADMIN)
let editQAQuestionRowIndex = -1;

window.openEditQAQuestionModal = function(rowIndex) {
    let cached = window.qaPostCache[rowIndex];
    if (!cached) return;

    editQAQuestionRowIndex = rowIndex;
    window.qaEditExistingFiles = Array.isArray(cached.attachments) ? cached.attachments.map(f => Object.assign({}, f)) : [];
    window.qaEditNewFiles = [];

    $('#editQAQuestionModalTitle').html(
        cached.isAdminNotice
            ? '<i class="fa-solid fa-bullhorn me-2"></i>Chỉnh sửa Thông báo Admin'
            : '<i class="fa-solid fa-pen-to-square me-2"></i>Chỉnh sửa câu hỏi / bài đăng'
    );
    $('#editQAQuestionText').val(cached.editableBody || '');
    renderQaEditFilesPreview();
    $('#editQAQuestionModal').modal('show');
};

window.onQaEditFilesSelected = function(inputEl) {
    let files = Array.from(inputEl.files || []);
    for (let f of files) {
        if (window.qaEditExistingFiles.length + window.qaEditNewFiles.length >= QA_MAX_FILES) {
            alert(`Mỗi bài đăng chỉ được đính kèm tối đa ${QA_MAX_FILES} tệp tin!`);
            break;
        }
        if (f.size > QA_MAX_FILE_SIZE) {
            alert(`Tệp "${f.name}" vượt quá giới hạn 10MB!`);
            continue;
        }
        window.qaEditNewFiles.push(f);
    }
    inputEl.value = '';
    renderQaEditFilesPreview();
};

window.removeQaEditExistingFile = function(idx) {
    window.qaEditExistingFiles.splice(idx, 1);
    renderQaEditFilesPreview();
};

window.removeQaEditNewFile = function(idx) {
    window.qaEditNewFiles.splice(idx, 1);
    renderQaEditFilesPreview();
};

function renderQaEditFilesPreview() {
    let box = $('#qaEditFilesPreview');
    if (!window.qaEditExistingFiles.length && !window.qaEditNewFiles.length) {
        box.addClass('d-none').html('');
        return;
    }

    let html = '';
    window.qaEditExistingFiles.forEach((f, idx) => {
        let meta = getQaFileMetaStyle(f.name, f.mime);
        html += `
        <div class="qa-upload-chip">
            <span class="qa-file-ico ${meta.cls}"><i class="${meta.icon}"></i></span>
            <span class="qa-upload-chip-name" title="${escapeQaHtml(f.name)}">${escapeQaHtml(f.name)}</span>
            <span class="qa-upload-chip-size">${formatQaFileSize(f.size)}</span>
            <button type="button" class="qa-upload-chip-rm" onclick="removeQaEditExistingFile(${idx})" title="Gỡ tệp">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>`;
    });

    window.qaEditNewFiles.forEach((f, idx) => {
        let meta = getQaFileMetaStyle(f.name, f.type);
        html += `
        <div class="qa-upload-chip is-new">
            <span class="qa-file-ico ${meta.cls}"><i class="${meta.icon}"></i></span>
            <span class="qa-upload-chip-name" title="${escapeQaHtml(f.name)}">${escapeQaHtml(f.name)}</span>
            <span class="qa-upload-chip-size">${formatQaFileSize(f.size)} • Mới</span>
            <button type="button" class="qa-upload-chip-rm" onclick="removeQaEditNewFile(${idx})" title="Gỡ tệp">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>`;
    });

    box.removeClass('d-none').html(html);
}

window.saveEditQAQuestion = async function() {
    let cached = window.qaPostCache[editQAQuestionRowIndex];
    if (!cached) return;

    let newBody = $('#editQAQuestionText').val().trim();
    if (!newBody && window.qaEditExistingFiles.length === 0 && window.qaEditNewFiles.length === 0) {
        alert("Nội dung bài đăng không được để trống!");
        return;
    }

    let btn = $('#btnSaveEditQAQuestion');
    let origHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-1"></i> Đang lưu...').prop('disabled', true);

    try {
        let mssvVal = currentUser ? currentUser.mssv : '';
        let newlyUploaded = [];
        if (window.qaEditNewFiles.length > 0) {
            newlyUploaded = await uploadQaFilesBatch(window.qaEditNewFiles, mssvVal, (cur, total) => {
                btn.html(`<i class="fa-solid fa-spinner fa-spin me-1"></i> Tải tệp ${cur}/${total}...`);
            });
            btn.html('<i class="fa-solid fa-spinner fa-spin me-1"></i> Đang lưu...');
        }

        let finalFiles = window.qaEditExistingFiles.concat(newlyUploaded);
        let parts = [];
        let head = (cached.isAdminNotice ? QA_ADMIN_NOTICE_TAG : '') + (cached.topicBadgeRaw || '');
        if (head) parts.push(head);
        if (cached.extraHeaderRaw) parts.push(cached.extraHeaderRaw);
        if (newBody) parts.push(newBody);
        if (finalFiles.length > 0) parts.push(`[QA_FILES]${JSON.stringify(finalFiles)}[/QA_FILES]`);

        postToGAS({
            action: "editQAQuestion",
            rowIndex: editQAQuestionRowIndex,
            mssv: mssvVal,
            question: parts.join('\n\n')
        }, function(res) {
            alert(res);
            btn.html(origHtml).prop('disabled', false);
            $('#editQAQuestionModal').modal('hide');
            refreshActiveQAViews();
        }, function() {
            alert("Lỗi kết nối máy chủ!");
            btn.html(origHtml).prop('disabled', false);
        });
    } catch (err) {
        alert(err.message || "Lỗi khi tải tệp tin!");
        btn.html(origHtml).prop('disabled', false);
    }
};

function deleteQA(rowIndex) {
    if (!confirm("Bạn có chắc chắn muốn xóa toàn bộ bài đăng này không?")) return;
    let btn = $(`#btnDelQA-${rowIndex}`);
    let origHtml = btn.length ? btn.html() : '';
    if (btn.length) btn.html('<i class="fa-solid fa-spinner fa-spin"></i>').prop('disabled', true);

    postToGAS({
        action: "deleteQA",
        rowIndex: rowIndex,
        mssv: currentUser ? currentUser.mssv : ""
    }, function(res) {
        alert(res);
        refreshActiveQAViews();
    }, function() {
        alert("Lỗi kết nối máy chủ!");
        if (btn.length) btn.html(origHtml).prop('disabled', false);
    });
}

async function sendReply(rowIndex) {
    let slotKey = 'qa_sv_' + rowIndex;
    let replyText = $(`#txtReply-${rowIndex}`).val().trim();
    let hasFiles = (window.qaSlotFiles[slotKey] || []).length > 0;
    if (!replyText && !hasFiles) {
        alert("Vui lòng nhập nội dung bình luận hoặc đính kèm tệp!");
        return;
    }

    let studentMssv = currentUser ? currentUser.mssv : "Ẩn danh";
    let now = new Date();
    let timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} ${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;

    let btn = $(`#btnSendReply-${rowIndex}`);
    let origHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi...').prop('disabled', true);

    try {
        let upRes = await uploadQaSlotFiles(slotKey, studentMssv, (cur, total) => {
            btn.html(`<i class="fa-solid fa-spinner fa-spin"></i> Tải tệp ${cur}/${total}...`);
        });
        let combinedBody = [replyText, upRes.filesTag].filter(Boolean).join('\n\n');
        let formattedReply = studentMssv + ":::" + timeStr + ":::" + combinedBody;

        postToGAS({ action: "replyToAdmin", rowIndex: rowIndex, replyText: formattedReply }, function(response) {
            alert(response);
            clearQaSlotFiles(slotKey);
            loadQAData();
            checkNewQA();
        }, function() {
            alert("Lỗi khi gửi phản hồi.");
            btn.html(origHtml).prop('disabled', false);
        });
    } catch (err) {
        alert(err.message || "Lỗi khi tải tệp đính kèm!");
        btn.html(origHtml).prop('disabled', false);
    }
}

async function sendAdminReply(rowIndex) {
    let slotKey = 'qa_admin_' + rowIndex;
    let replyText = $(`#txtAdminReply-${rowIndex}`).val().trim();
    let hasFiles = (window.qaSlotFiles[slotKey] || []).length > 0;
    if (!replyText && !hasFiles) {
        alert("Vui lòng nhập nội dung trả lời hoặc đính kèm tệp!");
        return;
    }

    let btn = $(`#btnAdminSubmit-${rowIndex}`);
    let origHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý...').prop('disabled', true);

    try {
        let adminMssv = currentUser ? currentUser.mssv : "ADMIN";
        let upRes = await uploadQaSlotFiles(slotKey, adminMssv, (cur, total) => {
            btn.html(`<i class="fa-solid fa-spinner fa-spin"></i> Tải tệp ${cur}/${total}...`);
        });
        let combinedBody = [replyText, upRes.filesTag].filter(Boolean).join('\n\n');

        postToGAS({ action: "adminReplyQuestion", rowIndex: rowIndex, replyText: combinedBody }, function(response) {
            alert(response);
            clearQaSlotFiles(slotKey);
            loadQAData();
            checkNewQA();
        }, function() {
            alert("Lỗi khi gửi trả lời.");
            btn.html(origHtml).prop('disabled', false);
        });
    } catch (err) {
        alert(err.message || "Lỗi khi tải tệp đính kèm!");
        btn.html(origHtml).prop('disabled', false);
    }
}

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
    let activeUser = (typeof currentUser !== 'undefined' && currentUser)
        ? currentUser
        : (JSON.parse(localStorage.getItem('currentUser') || 'null'));
    let reqMssvParam = (activeUser && !activeUser.isGuest && activeUser.mssv)
        ? "&mssv=" + encodeURIComponent(activeUser.mssv)
        : "";

    $.ajax({ 
        url: SCRIPT_URL + "?action=getQAData" + reqMssvParam, 
        method: "GET", 
        dataType: "json", 
        success: function(data) {
            if (!data || data.length === 0) return;
            
            let newDataString = JSON.stringify(data);
            if (window.lastQADataString === newDataString) return;

            if (window.thongBaoDataLength && data.length > window.thongBaoDataLength) {
                loadQAData();
            } else {
                let nowMs = Date.now();
                data.forEach(row => {
                    let rowIndex = row[6];
                    let upvotes = parseInt(row[4], 10) || 0;
                    let downvotes = parseInt(row[5], 10) || 0;
                    let myVote = String(row[8] || '').trim();

                    let voteArea = $(`#voteArea-${rowIndex}`);
                    let lastVotedAt = voteArea.data('lastVotedAt') || 0;
                    // Tránh nhịp quét cũ ghi đè ngược khi người dùng vừa bấm xong
                    if (voteArea.length && !voteArea.data('voting') && (nowMs - lastVotedAt > 3500)) {
                        voteArea.attr('data-voted', myVote);
                        voteArea.find('.up')
                            .html(`<i class="fa-solid fa-thumbs-up"></i> Hữu ích (${upvotes})`)
                            .toggleClass('voted', myVote === 'up');
                        voteArea.find('.down')
                            .html(`<i class="fa-solid fa-thumbs-down"></i> Chưa rõ (${downvotes})`)
                            .toggleClass('voted', myVote === 'down');
                    }
                });
            }
            window.lastQADataString = newDataString;
            window.thongBaoDataLength = data.length;
        }
    });
}

function castVote(rowIndex, type, btnElement) {
    let activeUser = (typeof currentUser !== 'undefined' && currentUser)
        ? currentUser
        : (JSON.parse(localStorage.getItem('currentUser') || 'null'));

    if (!activeUser || activeUser.isGuest || !activeUser.mssv || activeUser.mssv === 'Khách') {
        alert("Vui lòng đăng nhập tài khoản sinh viên để đánh giá!");
        return;
    }

    let voteArea = $(`#voteArea-${rowIndex}`);
    if (voteArea.data('voting')) return;

    let upBtn = voteArea.find('.btn-vote.up');
    let downBtn = voteArea.find('.btn-vote.down');
    let clickedBtn = $(btnElement);

    // Đọc trạng thái hiện tại để lưu dự phòng (hoàn tác nếu lỗi mạng)
    const readCount = (btn) => {
        let m = btn.text().match(/\((\d+)\)/);
        return m ? parseInt(m[1], 10) : 0;
    };
    let prevUp = readCount(upBtn);
    let prevDown = readCount(downBtn);
    let prevVoted = upBtn.hasClass('voted') ? 'up' : (downBtn.hasClass('voted') ? 'down' : '');

    let mode = (prevVoted === type) ? 'undo' : 'vote';
    let nextUp = prevUp;
    let nextDown = prevDown;
    let nextVoted = prevVoted;

    if (mode === 'undo') {
        nextVoted = '';
        if (type === 'up') nextUp = Math.max(0, prevUp - 1);
        else nextDown = Math.max(0, prevDown - 1);
    } else {
        nextVoted = type;
        if (type === 'up') {
            nextUp = prevUp + 1;
            if (prevVoted === 'down') nextDown = Math.max(0, prevDown - 1);
        } else {
            nextDown = prevDown + 1;
            if (prevVoted === 'up') nextUp = Math.max(0, prevUp - 1);
        }
    }

    const renderVoteBtns = (uCount, dCount, activeType, syncingType) => {
        let upSpin = syncingType === 'up' ? ' <i class="fa-solid fa-circle-notch fa-spin vote-sync-ico"></i>' : '';
        let downSpin = syncingType === 'down' ? ' <i class="fa-solid fa-circle-notch fa-spin vote-sync-ico"></i>' : '';

        upBtn.html(`<i class="fa-solid fa-thumbs-up"></i> Hữu ích (${uCount})${upSpin}`)
             .toggleClass('voted', activeType === 'up')
             .toggleClass('is-syncing', syncingType === 'up');

        downBtn.html(`<i class="fa-solid fa-thumbs-down"></i> Chưa rõ (${dCount})${downSpin}`)
               .toggleClass('voted', activeType === 'down')
               .toggleClass('is-syncing', syncingType === 'down');

        voteArea.attr('data-voted', activeType || '');
    };

    // 1. HIỂN THỊ PHẢN HỒI & HIỆU ỨNG NẢY NGAY LẬP TỨC (0ms)
    voteArea.data('voting', true);
    renderVoteBtns(nextUp, nextDown, nextVoted, type);

    clickedBtn.removeClass('vote-pop');
    void clickedBtn[0].offsetWidth; // Ép chạy lại animation mỗi lần bấm
    clickedBtn.addClass('vote-pop');

    upBtn.prop('disabled', true);
    downBtn.prop('disabled', true);

    // 2. ĐỒNG BỘ XUỐNG GOOGLE SHEET
    postToGAS({
        action: "submitVote",
        rowIndex: rowIndex,
        type: type,
        mssv: activeUser.mssv,
        mode: mode
    }, function(res) {
        let data = typeof res === 'string'
            ? (() => { try { return JSON.parse(res); } catch (e) { return null; } })()
            : res;

        if (data && data.success) {
            renderVoteBtns(data.up, data.down, data.userVote || '', '');
            if (data.alreadyVoted && data.message) {
                alert(data.message);
            }
        } else {
            // Hoàn tác về trạng thái cũ nếu server từ chối
            renderVoteBtns(prevUp, prevDown, prevVoted, '');
            if (data && data.message) alert(data.message);
            else if (typeof res === 'string' && res.trim() !== '') alert(res);
        }

        voteArea.data('voting', false);
        voteArea.data('lastVotedAt', Date.now());
        upBtn.prop('disabled', false);
        downBtn.prop('disabled', false);
    }, function() {
        renderVoteBtns(prevUp, prevDown, prevVoted, '');
        alert("Lỗi kết nối máy chủ khi gửi bình chọn!");
        voteArea.data('voting', false);
        upBtn.prop('disabled', false);
        downBtn.prop('disabled', false);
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
                        ${renderQaMiniUploadBar('course_new')}
                        <div class="text-end mt-2">
                            <button id="btnSubmitCourseNewQA" class="btn text-white fw-bold px-4" style="background-color: #0f4c81; border-radius: 8px;" onclick="submitCourseNewQA()">
                                <i class="fa-solid fa-paper-plane me-1"></i> Gửi thảo luận
                            </button>
                        </div>
                    </div>
                    <br>
                    <h6 class="fw-bold text-primary mb-2"><i class="fa-solid fa-comments me-2"></i>Lịch sử trao đổi</h6>
                    <div id="courseQAList" class="mb-4 mt-2"></div>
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
    clearQaSlotFiles('course_new');
    $('#courseQAModal').modal('show');
    loadCourseQAList();
};

window.loadCourseQAList = function() {
    let activeUser = (typeof currentUser !== 'undefined' && currentUser)
        ? currentUser
        : (JSON.parse(localStorage.getItem('currentUser') || 'null'));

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
                let isSysAdmin = isCurrentUserSystemAdmin();

                if (data && data.length > 0) {
                    data.forEach(row => {
                        let rawQuestion = row[2] || '';

                        if (rawQuestion.includes(`[LESSON:${window.currentCourseQaLesson}]`)) {
                            count++;
                            let time = row[0];
                            let rawMssv = String(row[1]).replace(/[-|]/g, '');
                            let cleanRawMssv = rawMssv.replace(/\./g, "").trim();

                            let userObj = window.allUsersMap ? window.allUsersMap[cleanRawMssv] : null;
                            let authorName = userObj ? getNaturalShortName(userObj.name) : "Sinh viên";

                            let isMyPost = activeUser && activeUser.mssv && activeUser.mssv.replace(/\./g, "").trim() === cleanRawMssv;

                            let displayMssv = "";
                            if (isSysAdmin) {
                                displayMssv = `${rawMssv} - ${authorName}`;
                            } else if (isMyPost) {
                                displayMssv = `${rawMssv} - ${authorName} <span class="badge bg-success ms-1" style="font-size: 10px;">Bạn</span>`;
                            } else {
                                displayMssv = maskMSSV(rawMssv);
                            }

                            let answer = row[3] || '';
                            let rowIndex = row[6];

                            // Tách tệp đính kèm + giữ metadata để Sửa bài không mất tag bài học
                            let extractedFiles = extractQaFilesFromRaw(rawQuestion);
                            let textNoFiles = extractedFiles.textWithoutFiles;
                            let postAttachments = extractedFiles.files;

                            let topicBadgeRaw = '';
                            let badgeMatch = textNoFiles.match(/(<span class="badge[^>]*>.*?<\/span>)\s*/);
                            if (badgeMatch) {
                                topicBadgeRaw = badgeMatch[1];
                                textNoFiles = textNoFiles.replace(badgeMatch[0], '');
                            }

                            let extraHeaderRaw = '';
                            let cleanQuestion = textNoFiles.trim();
                            let lessonHeaderMatch = cleanQuestion.match(/^(\[LESSON:[^\]]+\]\s*<strong>Bài học:[\s\S]*?<\/strong>)\s*/i);
                            if (lessonHeaderMatch) {
                                extraHeaderRaw = lessonHeaderMatch[1];
                                cleanQuestion = cleanQuestion.slice(lessonHeaderMatch[0].length).trim();
                            } else {
                                extraHeaderRaw = `[LESSON:${window.currentCourseQaLesson}]\n<strong>Bài học: ${window.currentCourseQaLesson}</strong>`;
                                cleanQuestion = cleanQuestion
                                    .replace(`[LESSON:${window.currentCourseQaLesson}]`, '')
                                    .replace(/<strong>Bài học:.*?<\/strong>\s*/i, '')
                                    .trim();
                            }

                            window.qaPostCache[rowIndex] = {
                                rowIndex: rowIndex,
                                isAdminNotice: false,
                                topicBadgeRaw: topicBadgeRaw,
                                extraHeaderRaw: extraHeaderRaw,
                                editableBody: cleanQuestion,
                                attachments: postAttachments
                            };

                            let questionFormatted = cleanQuestion ? window.safeFormatTextQA(cleanQuestion) : '';
                            let attachmentsHtml = renderQaAttachmentsHtml(postAttachments);

                            // Xử lý Avatar
                            let avatarHtml = '';
                            let userAvatar = userObj ? userObj.avatar : "";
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
                                let firstChar = authorName !== "Sinh viên" ? authorName.charAt(0).toUpperCase() : "S";
                                let bgColors = ['#0f4c81', '#10b981', '#e61d4a', '#f59e0b', '#8b5cf6', '#0ea5e9'];
                                let selectedColor = bgColors[firstChar.charCodeAt(0) % bgColors.length];
                                avatarHtml = `<div class="text-white rounded-circle d-flex align-items-center justify-content-center me-2 shadow-sm flex-shrink-0" style="width: 32px; height: 32px; font-size: 15px; font-weight: bold; background-color: ${selectedColor}; user-select: none;">${firstChar}</div>`;
                            }

                            let canManagePost = isMyPost || isSysAdmin;
                            let postActionBtns = canManagePost
                                ? `<div class="d-flex align-items-center gap-1 flex-shrink-0">
                                        <button class="btn btn-sm btn-outline-warning py-0 px-2 fw-bold" style="font-size: 12px;" onclick="openEditQAQuestionModal(${rowIndex})"><i class="fa-solid fa-pen me-1"></i>Sửa</button>
                                        <button class="btn btn-sm btn-outline-danger py-0 px-2 fw-bold" style="font-size: 12px;" onclick="deleteQA(${rowIndex})" id="btnDelQA-${rowIndex}"><i class="fa-solid fa-trash me-1"></i>Xóa</button>
                                   </div>`
                                : '';

                            html += `
                            <div class="mb-4" style="border-left: 3px solid #cbd5e1; padding-left: 15px; margin-left: 5px;">
                                <div class="d-flex justify-content-between align-items-start gap-2 mb-2 flex-wrap">
                                    <div class="d-flex align-items-center">
                                        ${avatarHtml}
                                        <div>
                                            <div class="fw-bold" style="color: #0f4c81; font-size: 14.5px;">SV: ${displayMssv}</div>
                                            <div class="text-muted" style="font-size: 12px;"><i class="fa-regular fa-clock me-1"></i>${time}</div>
                                        </div>
                                    </div>
                                    ${postActionBtns}
                                </div>
                                
                                <div class="bg-white p-3 rounded shadow-sm border border-primary-subtle" style="font-size: 15px; color: #334155; border-radius: 0 12px 12px 12px;">
                                    ${questionFormatted}
                                    ${attachmentsHtml}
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
                                        ${renderQaMiniUploadBar('course_sv_' + rowIndex)}
                                        <div class="d-flex gap-2 justify-content-end mt-2">
                                            <button class="btn btn-sm btn-light border fw-bold" onclick="$('#course-replyBox-${rowIndex}').addClass('d-none')">Hủy</button>
                                            <button class="btn btn-sm text-white fw-bold" onclick="sendCourseQAReply(${rowIndex})" id="course-btnSendReply-${rowIndex}" style="background: #0f4c81; border:none;">
                                                <i class="fa-solid fa-paper-plane me-1"></i> Gửi phản hồi
                                            </button>
                                        </div>
                                    </div>`;

                            if (isSysAdmin) {
                                html += `
                                    <div class="mt-3 p-3 rounded bg-white shadow-sm" style="border: 1px dashed var(--accent-red);">
                                        <h6 class="mb-2" style="color: var(--accent-red); font-size: 14px; font-weight: 700;"><i class="fa-solid fa-user-shield"></i> Trả lời vào chuỗi (Admin)</h6>
                                        <textarea id="course-txtAdminReply-${rowIndex}" class="form-control mb-2" rows="2" placeholder="Nhập trả lời dành cho sinh viên..."></textarea>
                                        ${renderQaMiniUploadBar('course_admin_' + rowIndex)}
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

window.submitCourseNewQA = async function() {
    let mssvValue = currentUser ? currentUser.mssv : "Khách";
    if (mssvValue === "Khách") { alert("Vui lòng đăng nhập Sinh viên để thảo luận!"); return; }

    let text = $('#txtCourseNewQA').val().trim();
    let hasFiles = (window.qaSlotFiles['course_new'] || []).length > 0;
    if (!text && !hasFiles) { alert("Vui lòng nhập nội dung hoặc đính kèm tệp!"); return; }

    let topic = window.currentCourseQaTopic || currentSheetName;
    let lesson = window.currentCourseQaLesson;

    let btn = $('#btnSubmitCourseNewQA');
    let originalHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi...').prop('disabled', true);

    try {
        let upRes = await uploadQaSlotFiles('course_new', mssvValue, (cur, total) => {
            btn.html(`<i class="fa-solid fa-spinner fa-spin"></i> Tải tệp ${cur}/${total}...`);
        });
        let body = [text, upRes.filesTag].filter(Boolean).join('\n\n');
        let finalPayload = `<span class="badge mb-2 shadow-sm" style="background-color: #f1f5f9; color: #475569; font-size: 12.5px; border: 1px solid #e2e8f0;"><i class="fa-solid fa-tag me-1" style="color: #0f4c81;"></i> ${topic}</span>\n[LESSON:${lesson}]\n<strong>Bài học: ${lesson}</strong>\n\n${body}`;

        postToGAS({ action: "submitQuestion", mssv: mssvValue, question: finalPayload }, function() {
            alert("Đã gửi nội dung trao đổi thành công!");
            $('#txtCourseNewQA').val('');
            clearQaSlotFiles('course_new');
            btn.html(originalHtml).prop('disabled', false);
            loadCourseQAList();
            if (typeof checkNewQA === 'function') checkNewQA();
        }, function() {
            alert("Lỗi kết nối máy chủ!");
            btn.html(originalHtml).prop('disabled', false);
        });
    } catch (err) {
        alert(err.message || "Lỗi khi tải tệp đính kèm!");
        btn.html(originalHtml).prop('disabled', false);
    }
};

window.sendCourseQAReply = async function(rowIndex) {
    let slotKey = 'course_sv_' + rowIndex;
    let replyText = $(`#course-txtReply-${rowIndex}`).val().trim();
    let hasFiles = (window.qaSlotFiles[slotKey] || []).length > 0;
    if (!replyText && !hasFiles) { alert("Vui lòng nhập nội dung hoặc đính kèm tệp!"); return; }

    let studentMssv = currentUser ? currentUser.mssv : "Ẩn danh";
    let now = new Date();
    let pad = (n) => String(n).padStart(2, '0');
    let timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())} ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;

    let btn = $(`#course-btnSendReply-${rowIndex}`);
    let originalBtnHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi...').prop('disabled', true);

    try {
        let upRes = await uploadQaSlotFiles(slotKey, studentMssv, (cur, total) => {
            btn.html(`<i class="fa-solid fa-spinner fa-spin"></i> Tải tệp ${cur}/${total}...`);
        });
        let combinedBody = [replyText, upRes.filesTag].filter(Boolean).join('\n\n');
        let formattedReply = studentMssv + ":::" + timeStr + ":::" + combinedBody;

        postToGAS({ action: "replyToAdmin", rowIndex: rowIndex, replyText: formattedReply }, function(response) {
            alert(response);
            clearQaSlotFiles(slotKey);
            loadCourseQAList();
        }, function() {
            alert("Lỗi khi gửi phản hồi.");
            btn.html(originalBtnHtml).prop('disabled', false);
        });
    } catch (err) {
        alert(err.message || "Lỗi khi tải tệp đính kèm!");
        btn.html(originalBtnHtml).prop('disabled', false);
    }
};

window.sendCourseQAAdminReply = async function(rowIndex) {
    let slotKey = 'course_admin_' + rowIndex;
    let replyText = $(`#course-txtAdminReply-${rowIndex}`).val().trim();
    let hasFiles = (window.qaSlotFiles[slotKey] || []).length > 0;
    if (!replyText && !hasFiles) { alert("Vui lòng nhập trả lời hoặc đính kèm tệp!"); return; }

    let btn = $(`#course-btnAdminSubmit-${rowIndex}`);
    let originalBtnHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi...').prop('disabled', true);

    try {
        let adminMssv = currentUser ? currentUser.mssv : "ADMIN";
        let upRes = await uploadQaSlotFiles(slotKey, adminMssv, (cur, total) => {
            btn.html(`<i class="fa-solid fa-spinner fa-spin"></i> Tải tệp ${cur}/${total}...`);
        });
        let combinedBody = [replyText, upRes.filesTag].filter(Boolean).join('\n\n');

        postToGAS({ action: "adminReplyQuestion", rowIndex: rowIndex, replyText: combinedBody }, function(response) {
            alert(response);
            clearQaSlotFiles(slotKey);
            loadCourseQAList();
        }, function() {
            alert("Lỗi khi gửi trả lời.");
            btn.html(originalBtnHtml).prop('disabled', false);
        });
    } catch (err) {
        alert(err.message || "Lỗi khi tải tệp đính kèm!");
        btn.html(originalBtnHtml).prop('disabled', false);
    }
};