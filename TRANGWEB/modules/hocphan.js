// =========================================================================
// TRANGWEB/modules/hocphan.js — DANH MỤC HỌC PHẦN, COURSE HUB, TIẾN ĐỘ & GHI CHÚ BÀI HỌC
// =========================================================================
// --- HÀM LỌC PENDING (CỘT A & CỘT E) & MỤC TIÊU DÙNG CHUNG ---
function normalizeCourseCellText(str) {
    return String(str || '')
        .replace(/<[^>]*>?/gm, '')
        .replace(/&nbsp;/gi, ' ')
        .normalize('NFC')
        .trim();
}

function removeVietnameseAccentsCourse(str) {
    return normalizeCourseCellText(str)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/gi, 'd')
        .toLowerCase();
}

// Kiểm tra PENDING ở Cột A (row[0]) hoặc Cột E (row[4])
function isCourseRowPending(row) {
    if (!row) return false;
    let c1 = removeVietnameseAccentsCourse(row[0]).replace(/[\u200B-\u200D\uFEFF\u00A0\s]+/g, '');
    let c5 = removeVietnameseAccentsCourse(row[4]).replace(/[\u200B-\u200D\uFEFF\u00A0\s]+/g, '');
    return c1.includes('pending') || c5.includes('pending');
}
// Kiểm tra "Mục tiêu" ở Cột A (row[0]), đầu Cột B (row[1]) hoặc Cột E (row[4])
function isCourseRowMucTieu(row) {
    if (!row) return false;
    let c1NoAcc = removeVietnameseAccentsCourse(row[0]).replace(/[\u200B-\u200D\uFEFF\u00A0\s]+/g, '');
    let c2NoAcc = removeVietnameseAccentsCourse(row[1]).trim();
    let c5NoAcc = removeVietnameseAccentsCourse(row[4]).replace(/[\u200B-\u200D\uFEFF\u00A0\s]+/g, '');
    return c1NoAcc.includes('muctieu')
        || c5NoAcc.includes('muctieu')
        || /^(?:\d+[\.\)\-\s]*)?muc\s*tieu\b/i.test(c2NoAcc);
}
// Đếm tiến độ học phần cho Trang tổng (loại sạch PENDING ở Cột A/E, nhánh con của Phần/Chương/Bài PENDING và Mục tiêu)
function countCourseHubProgress(courseData, courseName, mssv) {
    let totalLessons = 0;
    let learnedLessons = 0;
    let isPartPending = false;
    let isChapterPending = false;
    let isLessonPending = false;

    courseData.forEach((row, rowIndex) => {
        if (rowIndex === 0) return;
        if (!row || row.length === 0 || row.filter(cell => String(cell).trim() !== '').length === 0) return;

        let c1Plain = normalizeCourseCellText(row[0]);
        let c2Plain = normalizeCourseCellText(row[1]);
        let c4Plain = normalizeCourseCellText(row[3]);

        let fullRowText = row.map(cell => normalizeCourseCellText(cell)).join(' ').toLowerCase().replace(/\s+/g, ' ');
        let textToCheck = fullRowText.replace(/\s+/g, '');

        // 1. Bỏ qua dòng thông tin học phần / giảng viên
        if (/mãhọcphần|họcphần|giảngviênphụtrách|emailgiảngviên/.test(textToCheck)) return;

        let firstCellText = c1Plain.toLowerCase().replace(/\s+/g, '');
        let c1NoAccent = removeVietnameseAccentsCourse(c1Plain).replace(/\s+/g, '');
        let c2NoAccent = removeVietnameseAccentsCourse(c2Plain).trim();
        let rowPending = isCourseRowPending(row) || /^\[?pending\]?\b/i.test(c2NoAccent);

        // 2. Xử lý Minigame / Đề thi thử (độc lập, không kế thừa cờ PENDING của Chương/Bài)
        if (/(minigame tuần|minigame hè|minigame số|đề thi thử|đề demo)/i.test(fullRowText)) {
            if (rowPending || isCourseRowMucTieu(row)) return;
            let dangMatch = c4Plain.match(/ĐĂNG=((?:\d{2}:\d{2}\s)?\d{2}\/\d{2}\/\d{4})/i);
            if (dangMatch) {
                let dp = dangMatch[1].match(/(?:(\d{1,2}):(\d{2}))?\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/);
                if (dp) {
                    let publishDate = new Date(
                        parseInt(dp[5], 10),
                        parseInt(dp[4], 10) - 1,
                        parseInt(dp[3], 10),
                        dp[1] ? parseInt(dp[1], 10) : 0,
                        dp[2] ? parseInt(dp[2], 10) : 0,
                        0
                    );
                    if (publishDate > new Date() && !isAdmin) return;
                }
            }
            totalLessons++;
            let rawCardName = String(row[1] || row[0] || '').replace(/<[^>]*>?/gm, '').replace(/[^a-zA-Z0-9_]/g, '');
            let cardKey = rawCardName ? rawCardName : (rowIndex + 1);
            let cardProg = localStorage.getItem(`prog_${mssv}_${courseName}_${cardKey}`) || 'white';
            if (cardProg === 'yellow' || cardProg === 'green') learnedLessons++;
            return;
        }

        // 3. Dòng tiêu đề phân cấp Phần / Chương / Bài -> lưu trạng thái PENDING cho các dòng con rồi bỏ qua
        if (/phần/.test(firstCellText)) {
            isPartPending = rowPending;
            isChapterPending = false;
            isLessonPending = false;
            return;
        }
        if (/chủđề|chương/.test(firstCellText)) {
            isChapterPending = rowPending;
            isLessonPending = false;
            return;
        }
        if (/bài/.test(firstCellText)) {
            isLessonPending = rowPending;
            return;
        }

        // 4. Bỏ qua mọi bài PENDING (chính nó hoặc nằm trong Phần/Chương/Bài PENDING)
        if (rowPending || isPartPending || isChapterPending || isLessonPending) return;

// 5. Bỏ qua dòng Mục tiêu (ở Cột A, đầu Cột B hoặc Cột E)
        if (isCourseRowMucTieu(row)) return;

        // 6. Bài học hợp lệ
        totalLessons++;
        let rawLessonName = String(row[1] || row[0] || '').replace(/<[^>]*>?/gm, '').replace(/[^a-zA-Z0-9_]/g, '');
        let stableKey = rawLessonName ? rawLessonName : (rowIndex + 1);
        let progVal = localStorage.getItem(`prog_${mssv}_${courseName}_${stableKey}`) || 'white';
        if (progVal === 'yellow' || progVal === 'green') {
            learnedLessons++;
        }
    });

    return { totalLessons, learnedLessons };
}
// 1. Hàm lấy màu nền theo trạng thái tiến độ
function getProgressColor(val) {
    if (val === 'yellow') return '#fef08a'; // Vàng nhạt (Còn học)
    if (val === 'green') return '#bbf7d0';  // Xanh lá (Hoàn thành)
    return '#ffffff';                       // Trắng (Chưa học)
}

// --- BỘ SOẠN THẢO RICH TEXT CHO GHI CHÚ CÁ NHÂN ---
$(document).ready(function() {
    tinymce.init({
        selector: '#pnContentEditor',
        height: 300,
        menubar: false,
        plugins: 'lists link table textcolor colorpicker',
        toolbar: 'undo redo | fontfamily fontsize | bold italic underline strikethrough | forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist | table link | removeformat',
        toolbar_mode: 'wrap',
        branding: false,
        setup: function (editor) {
            editor.on('change', function () {
                editor.save(); 
            });
        }
    });
});

// 1. Hàm mở Modal nhập Ghi chú cá nhân
window.openPersonalNoteModal = function(sheetName, rowIndex) {
    let mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : 'guest';
    let noteData = JSON.parse(localStorage.getItem(`note_${mssv}_${sheetName}_${rowIndex}`)) || null;
    
    $('#pnSheetName').val(sheetName);
    $('#pnRowIndex').val(rowIndex);
    
    if (noteData && noteData.content) {
        // Nạp dữ liệu vào khung soạn thảo nâng cao
        if (tinymce.get('pnContentEditor')) {
            tinymce.get('pnContentEditor').setContent(noteData.content);
        } else {
            $('#pnContentEditor').val(noteData.content);
        }
        $('#pnLastUpdated span').text(noteData.updatedAt);
        $('#pnLastUpdated').removeClass('d-none');
    } else {
        if (tinymce.get('pnContentEditor')) {
            tinymce.get('pnContentEditor').setContent('');
        } else {
            $('#pnContentEditor').val('');
        }
        $('#pnLastUpdated').addClass('d-none');
    }
    $('#personalNoteModal').modal('show');
};

// Hàm gửi lưu / xóa riêng 1 ghi chú theo Mã bài lên sheet LearningNotes
window.saveSingleNoteToServer = function(sheetName, maBai, noteData) {
    if (!currentUser || currentUser.isGuest || !currentUser.mssv || !sheetName || !maBai) return;

    postToGAS({
        action: "saveSingleNote",
        mssv: currentUser.mssv,
        hocPhan: sheetName,
        maBai: maBai,
        content: noteData ? noteData.content : "",
        updatedAt: noteData ? noteData.updatedAt : ""
    }, function(res) {
        if (typeof res === 'string' && res.toLowerCase().includes('lỗi')) {
            alert(res);
        } else {
            console.log("[DEBUG] Lưu ghi chú đơn:", res);
        }
    }, function(err) {
        console.error("[DEBUG] Lỗi lưu ghi chú đơn:", err);
        alert("Lỗi kết nối máy chủ: Không thể lưu ghi chú!");
    });
};

// 2. Hàm Lưu Ghi chú cá nhân (Lưu riêng từng Mã bài vào 1 ô trên LearningNotes)
window.savePersonalNote = function() {
    let sheetName = $('#pnSheetName').val();
    let rowIndex = $('#pnRowIndex').val(); // chính là stableKey (Mã bài)

    let content = "";
    if (tinymce.get('pnContentEditor')) {
        content = tinymce.get('pnContentEditor').getContent().trim();
    } else {
        content = $('#pnContentEditor').val().trim();
    }

    if (content.length > 49000) {
        alert("Ghi chú bài này đang vượt quá 49.000 ký tự (giới hạn 1 ô Google Sheet). Vui lòng rút gọn hoặc bỏ ảnh dán trực tiếp!");
        return;
    }

    let mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : 'guest';
    let now = new Date();
    let pad = (n) => String(n).padStart(2, '0');
    let timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())} ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;

    if (content && content !== "<p></p>") {
        let noteData = { content: content, updatedAt: timeStr };
        localStorage.setItem(`note_${mssv}_${sheetName}_${rowIndex}`, JSON.stringify(noteData));
        alert("Đã lưu ghi chú cá nhân thành công!");

        $(`#btnNote_${rowIndex}`)
            .removeClass('btn-outline-secondary bg-white')
            .addClass('btn-primary text-white')
            .html('<i class="fa-solid fa-clipboard-check fs-6"></i>')
            .attr('title', 'Xem ghi chú');

        saveSingleNoteToServer(sheetName, rowIndex, noteData);
    } else {
        localStorage.removeItem(`note_${mssv}_${sheetName}_${rowIndex}`);
        $(`#btnNote_${rowIndex}`)
            .removeClass('btn-primary text-white')
            .addClass('btn-outline-secondary')
            .html('<i class="fa-regular fa-clipboard fs-6"></i>')
            .attr('title', 'Thêm ghi chú');

        saveSingleNoteToServer(sheetName, rowIndex, null);
    }
    $('#personalNoteModal').modal('hide');
};

// 3. Hàm Xóa Ghi chú cá nhân (Chỉ xóa đúng dòng của Mã bài đó)
window.deletePersonalNote = function() {
    let sheetName = $('#pnSheetName').val();
    let rowIndex = $('#pnRowIndex').val();
    let mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : 'guest';

    if (confirm("Bạn có chắc chắn muốn xóa ghi chú này?")) {
        localStorage.removeItem(`note_${mssv}_${sheetName}_${rowIndex}`);

        if (tinymce.get('pnContentEditor')) {
            tinymce.get('pnContentEditor').setContent('');
        } else {
            $('#pnContentEditor').val('');
        }
        $('#pnLastUpdated').addClass('d-none');
        $(`#btnNote_${rowIndex}`)
            .removeClass('btn-primary text-white')
            .addClass('btn-outline-secondary')
            .html('<i class="fa-regular fa-clipboard fs-6"></i>')
            .attr('title', 'Thêm ghi chú');
        $('#personalNoteModal').modal('hide');

        saveSingleNoteToServer(sheetName, rowIndex, null);
    }
};

// =========================================================
// XỬ LÝ TẢI TỆP TỪ LINK CỘT C KHI CỘT E CÓ CHỮ "DOWNLOAD"
// =========================================================
window.buildCourseDownloadUrl = function(rawColC) {
    if (!rawColC) return '';
    let clean = String(rawColC)
        .replace(/\[LOAD_WEB\]|\[LOAD_IFRAME\]|\[LOAD_MINIGAME\]|\[MINIGAME\]/gi, '')
        .trim();
    if (!clean) return '';

    let urlMatch = clean.match(/(https?:\/\/[^\s<"]+)/i);
    let url = urlMatch ? urlMatch[1] : clean;

    // Bỏ qua nếu Cột C là văn bản LaTeX/HTML chứ không phải đường dẫn file
    if (!/^https?:\/\//i.test(url) && !/\.[a-z0-9]{2,5}(\?.*)?$/i.test(url)) {
        return '';
    }

    // 1. Google Drive file -> Link tải trực tiếp
    if (url.includes('drive.google.com')) {
        let m1 = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
        let m2 = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
        let fileId = (m1 && m1[1]) || (m2 && m2[1]);
        if (fileId) return `https://drive.google.com/uc?export=download&id=${fileId}`;
    }

    // 2. Google Docs / Sheets / Slides -> Link xuất file
    if (url.includes('docs.google.com/document/d/')) {
        let m = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
        if (m && m[1]) return `https://docs.google.com/document/d/${m[1]}/export?format=pdf`;
    }
    if (url.includes('docs.google.com/spreadsheets/d/')) {
        let m = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
        if (m && m[1]) return `https://docs.google.com/spreadsheets/d/${m[1]}/export?format=xlsx`;
    }
    if (url.includes('docs.google.com/presentation/d/')) {
        let m = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
        if (m && m[1]) return `https://docs.google.com/presentation/d/${m[1]}/export?format=pptx`;
    }

    return url;
};

window.triggerCourseFileDownload = function(rawUrl, fileName) {
    let dlUrl = buildCourseDownloadUrl(rawUrl);
    if (!dlUrl) {
        alert("Không tìm thấy đường dẫn tệp hợp lệ để tải xuống!");
        return;
    }

    let a = document.createElement('a');
    a.href = dlUrl;
    if (/^https?:\/\//i.test(dlUrl)) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
    } else if (fileName) {
        a.download = fileName;
    }
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
};

window.setupDocViewerDownload = function(canDownload, rawUrl, title) {
    let btn = $('#btnDownloadDocViewer');
    if (!btn.length) return;

    let dlUrl = canDownload ? buildCourseDownloadUrl(rawUrl) : '';
    if (dlUrl) {
        btn.removeClass('d-none').addClass('d-inline-flex').off('click').on('click', function() {
            triggerCourseFileDownload(dlUrl, title || '');
        });
    } else {
        btn.addClass('d-none').removeClass('d-inline-flex').off('click');
    }
};

$(document).ready(function() {
    $('#documentViewerModal').on('hidden.bs.modal', function() {
        $('#btnDownloadDocViewer').addClass('d-none').removeClass('d-inline-flex').off('click');
    });
});
window.saveSingleProgressToServer = function(sheetName, progKey, progVal, protectGreen = false) {
    if (!currentUser || currentUser.isGuest || !currentUser.mssv || !sheetName) return;

    postToGAS({
        action: "updateSingleProgress",
        mssv: currentUser.mssv,
        hocPhan: sheetName,
        progKey: progKey,
        progVal: progVal,
        protectGreen: protectGreen
    }, function(res) {
        console.log("[DEBUG] Lưu tiến độ đơn:", res);
    }, function(err) {
        console.error("[DEBUG] Lỗi kết nối GAS:", err);
        alert("Lỗi kết nối máy chủ: Không thể lưu tiến độ!");
    });
};

// 1. Nhấn vào bài -> Tự chuyển sang "Còn học" & luôn đồng bộ lên Sheet nếu chưa sync trong phiên
window.autoMarkLessonInProgress = function(sheetName, stableKey) {
    if (!sheetName || !stableKey) return 'white';
    let mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : 'guest';
    let progKey = `prog_${mssv}_${sheetName}_${stableKey}`;
    let progVal = localStorage.getItem(progKey) || 'white';

    if (progVal === 'white' || !progVal) {
        progVal = 'yellow';
        localStorage.setItem(progKey, 'yellow');

        let outerSelect = $(`select[onchange*="'${stableKey}'"]`);
        if (outerSelect.length) {
            outerSelect.val('yellow').css('background-color', getProgressColor('yellow'));
        }
        saveSingleProgressToServer(sheetName, progKey, 'yellow', true);
    } else if (progVal === 'yellow') {
        window._syncedYellowKeys = window._syncedYellowKeys || new Set();
        if (!window._syncedYellowKeys.has(progKey)) {
            window._syncedYellowKeys.add(progKey);
            saveSingleProgressToServer(sheetName, progKey, 'yellow', true);
        }
    }
    return progVal;
};

// 2. Kéo tiến độ từ Sheet về và cập nhật TRỰC TIẾP vào các ô Tiến độ đang hiện (không gây chớp/đóng chương)
function fetchLearningDataFromServer() {
    if (!currentUser || currentUser.isGuest) return;

    $.ajax({
        url: SCRIPT_URL + "?action=getLearningData&mssv=" + encodeURIComponent(currentUser.mssv) + "&_=" + Date.now(),
        method: "GET",
        dataType: "json",
        cache: false,
        success: function(res) {
            if (res && Object.keys(res).length > 0) {
                if (res.progress) {
                    let mssv = currentUser.mssv;
                    for (let key in res.progress) {
                        let val = res.progress[key];
                        localStorage.setItem(key, val);

                        // Nếu đang mở đúng môn học đó -> cập nhật thẳng vào ô <select> trên màn hình
                        if (typeof currentSheetName !== 'undefined' && currentSheetName) {
                            let prefix = `prog_${mssv}_${currentSheetName}_`;
                            if (key.startsWith(prefix)) {
                                let stableKey = key.substring(prefix.length);
                                let sel = $(`select[onchange*="'${stableKey}'"]`);
                                if (sel.length && sel.val() !== val) {
                                    sel.val(val).css('background-color', getProgressColor(val));
                                }
                            }
                        }
                    }
                }
                if (res.notes) {
                    let mssv = currentUser.mssv;
                    for (let key in res.notes) {
                        localStorage.setItem(key, JSON.stringify(res.notes[key]));

                        if (typeof currentSheetName !== 'undefined' && currentSheetName) {
                            let prefix = `note_${mssv}_${currentSheetName}_`;
                            if (key.startsWith(prefix)) {
                                let stableKey = key.substring(prefix.length);
                                let btn = $(`#btnNote_${stableKey}`);
                                if (btn.length && res.notes[key] && res.notes[key].content) {
                                    btn.removeClass('btn-outline-secondary bg-white')
                                       .addClass('btn-primary text-white')
                                       .html('<i class="fa-solid fa-clipboard-check fs-6"></i>')
                                       .attr('title', 'Xem ghi chú');
                                }
                            }
                        }
                    }
                }
                if (!$('#courseHubSection').hasClass('d-none') && typeof renderCourseHubCards === 'function') {
                    renderCourseHubCards();
                }
            }
        }
    });
}

// 3. Tự động đồng bộ tiến độ mỗi khi chuyển quay lại tab trình duyệt này
document.addEventListener("visibilitychange", function() {
    if (!document.hidden && typeof fetchLearningDataFromServer === 'function') {
        fetchLearningDataFromServer();
    }
});

function syncLearningDataToServer(targetSheetName) {
    if (!currentUser || currentUser.isGuest) return;
    let sheetName = targetSheetName || (typeof currentSheetName !== 'undefined' ? currentSheetName : '');
    if (!sheetName) return;

    let mssv = currentUser.mssv;
    let progObj = {};
    let noteObj = {};
    let progPrefix = `prog_${mssv}_${sheetName}_`;
    let notePrefix = `note_${mssv}_${sheetName}_`;

    for (let i = 0; i < localStorage.length; i++) {
        let key = localStorage.key(i);
        if (key && key.startsWith(progPrefix)) {
            progObj[key] = localStorage.getItem(key);
        } else if (key && key.startsWith(notePrefix)) {
            try {
                noteObj[key] = JSON.parse(localStorage.getItem(key));
            } catch (e) {}
        }
    }

    postToGAS({
        action: "saveLearningData",
        mssv: mssv,
        hocPhan: sheetName,
        progressStr: JSON.stringify(progObj),
        notesStr: JSON.stringify(noteObj)
    }, function(res) {
        console.log("[DEBUG] Đồng bộ môn " + sheetName + ":", res);
    }, function(err) {
        console.error("[DEBUG] Lỗi kết nối GAS:", err);
    });
}

function updateProgress(selectEl, sheetName, rowIndex) {
    let val = $(selectEl).val();
    $(selectEl).css('background-color', getProgressColor(val));
    let mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : 'guest';
    let progKey = `prog_${mssv}_${sheetName}_${rowIndex}`;
    localStorage.setItem(progKey, val);

    saveSingleProgressToServer(sheetName, progKey, val, false);
}

function renderSidebarCategories() {
    let optionsHtml = '';
    if (currentUser && currentUser.isGuest) {
        $('#dynamicCourseList').html(`
            <div class="text-center p-3 text-muted mt-2" style="background: #f8fafc; border-radius: 8px; border: 1px dashed #cbd5e1; font-size: 13.5px;">
                <i class="fa-solid fa-lock mb-2" style="font-size: 24px; color: #94a3b8;"></i><br>
                <strong>Nội dung bị khóa</strong><br>Vui lòng đăng nhập để truy cập tài liệu môn học.
            </div>
        `);
        return; // Dừng hàm ngay lập tức
    }
    // 1. Cấu hình phân nhóm danh mục (Bạn tự thêm tên Sheet thực tế vào mảng tương ứng)
    const categoryGroups = {
	'HK2 - Năm 2': ["Độ đo và tích phân", "Toán rời rạc", "Lập trình Python", "Phương trình vi phân và đạo hàm riêng", "Trí tuệ nhân tạo", "Lịch sử Đảng", "Quốc phòng An ninh"],
	'HK1 - Năm 2': ['Hình học vi phân', 'Cấu trúc đại số', 'Cấu trúc dữ liệu', 'Lập trình hướng đối tượng', 'Tư tưởng Hồ Chí Minh'], 
	'Năm 1':  ['Năm 1', 'Giải tích hàm nhiều biến', 'Không gian tuyến tính', 'Hình học cao cấp hai chiều và ba chiều'],
    'Khác': [],
    };

    // Tạo object lưu trữ HTML tạm cho từng nhóm
    let groupHtml = {};
    for (const key in categoryGroups) { groupHtml[key] = ''; }
    groupHtml['Khác'] = '';

    globalCategories.forEach((name) => {
        let lowerName = name.trim().toLowerCase();
        
        // Bỏ qua các sheet dữ liệu hệ thống ẩn
if (lowerName === 'deadlines_admin' || lowerName === 'deadlines_status' || lowerName === 'tkb_admin' || lowerName === 'khaosat' || lowerName === 'weblinks_personal' || lowerName === 'userregisteredcourses' || lowerName === 'mastertkb' || lowerName === 'datlichhen' || lowerName === 'learningdata' || lowerName === 'learningnotes' || lowerName === 'groupstudybooking'  || lowerName === 'gpa_data'  || lowerName === 'mastertkbassignees' || lowerName === 'exercisequestions' || lowerName === 'sharecode' || lowerName === 'renLuyen_data' || lowerName === 'grouplinks' || lowerName === 'renluyen_data' || lowerName === 'exercise_status' || lowerName === 'privatemessages' || lowerName === 'chathistory'  || lowerName === 'mastertkbassignees' || lowerName === 'personalfolders' ) return;


        if (lowerName !== 'thông báo') {
            if (lowerName === 'users' && !isAdmin) return;
            if (lowerName === 'cauhinhhocky' && !isAdmin) return; 
            if (lowerName === 'mastertkb' && !isAdmin) return; 

            // Cấu hình icon
            let icon = 'fa-folder-closed';
            if (lowerName === 'users') icon = 'fa-users-gear';
            if (lowerName === 'cauhinhhocky') icon = 'fa-calendar-check'; 
            if (lowerName === 'mastertkb') icon = 'fa-table-list'; 
            
            let btnHtml = `<button class="btn-course nav-hocphan" onclick="loadDataByHocPhan('${name}', this)"><i class="fa-solid ${icon}"></i> ${name}</button>`;

            // 2. Kiểm tra xem danh mục này thuộc nhóm nào
            let matchedGroup = 'Khác';
            for (const [groupName, subjects] of Object.entries(categoryGroups)) {
                // So sánh chữ thường để đảm bảo không bị lỗi viết hoa/thường
                if (subjects.some(sub => sub.toLowerCase() === lowerName)) {
                    matchedGroup = groupName;
                    break;
                }
            }
            
            // 3. Đưa HTML của nút vào nhóm tương ứng
            groupHtml[matchedGroup] += btnHtml;
        }
    });

    // 4. Lắp ráp HTML cuối cùng để hiển thị ra giao diện
for (const [groupName, html] of Object.entries(groupHtml)) {
    if (html !== '') { // Chỉ in ra những nhóm có chứa danh mục bên trong
        optionsHtml += `
            <div class="mt-2 mb-1 ps-1 text-uppercase fw-bold" style="font-size: 14px; color: var(--primary-color); letter-spacing: 0.5px; opacity: 1;">
                <i class="fa-solid fa-caret-right me-1" style="font-size: 11px;"></i> ${groupName}
            </div>
            <div class="course-list mb-2">${html}</div>
        `;
        }
    }

    // Đổ dữ liệu vào vùng chứa danh sách danh mục
    $('#dynamicCourseList').html(optionsHtml);
}

      function fetchAndRenderCategories() {
    // 1. Danh sách gõ sẵn (Load tức thì)
    let hardcodedCategories = [ 
		'Độ đo và tích phân',
		'Phương trình vi phân và đạo hàm riêng',
		'Lập trình Python',
        'Hình học vi phân', 
        'Cấu trúc đại số', 
		'Giải tích hàm nhiều biến',
		'Không gian tuyến tính'
    ];

    // 2. Chỉ khi nào Admin bật "Dành cho bản quản trị" (isAdmin = true) mới load từ Sheet
    if (isAdmin) {
        $('#dynamicCourseList').html('<span class="text-muted small px-2">Đang tải toàn bộ dữ liệu...</span>');
        $.ajax({ 
            url: SCRIPT_URL + "?action=getHocPhanList", 
            method: "GET", 
            dataType: "json",
            success: function(list) { 
                globalCategories = list; // Cập nhật mảng thành danh sách đầy đủ
                renderSidebarCategories(); 
                if ($('#manageCategoryModal').is(':visible')) { renderCategoryManager(); } 
            },
            error: function() {
                globalCategories = hardcodedCategories;
                renderSidebarCategories();
            }
        });
    } else {
        // Trạng thái bình thường: Sinh viên, Khách, và Admin chưa bật chế độ quản trị
        globalCategories = hardcodedCategories;
        renderSidebarCategories(); 
        if ($('#manageCategoryModal').is(':visible')) { renderCategoryManager(); }
    }
}

function generateChessLoaderHTML() {
    let pieces = ['fa-chess-knight', 'fa-chess-pawn', 'fa-chess-rook', 'fa-chess-bishop', 'fa-chess-queen', 'fa-chess-king'];
    
    // Thuật toán xáo trộn [0,1,2,3,4,5] để đảm bảo mỗi cột có đúng 1 quân cờ chính, mỗi hàng 1 quân
    let cols = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);

    let html = '<div class="chess-loader-container">';
    for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 6; c++) {
            let randomPiece = pieces[Math.floor(Math.random() * pieces.length)];
            
            if (cols[r] === c) {
                // Quân cờ chính chắc chắn xuất hiện (để đảm bảo điều kiện mỗi hàng/cột có ít nhất 1 con)
                html += `<div class="chess-square"><i class="fa-solid ${randomPiece} chess-piece"></i></div>`;
            } else {
                // Xác suất 30% xuất hiện quân cờ phụ nhấp nháy nhanh hơn
                let extraPiece = (Math.random() > 0.7) ? `<i class="fa-solid ${randomPiece} chess-piece" style="animation-duration: 0.8s; opacity: 0.5;"></i>` : '';
                html += `<div class="chess-square">${extraPiece}</div>`;
            }
        }
    }
    html += '</div>';
    return html;
}

function loadDataByHocPhan(sheetName, element) {
    if(!sheetName) return; 
    document.title = sheetName + " | APMA K51 HCMUE";
    currentSheetName = sheetName; 
    resetNavActive(); 
    
    // --- BẮT ĐẦU SỬA FIX LỖI MẤT ACTIVE KHI F5 ---
    if(element) {
        $(element).addClass('active');
    } else {
        // Tự động tìm element tương ứng trong sidebar để active nếu F5
        if (sheetName.toLowerCase() === 'thông báo') {
            $('#btnNavThongBao').addClass('active');
        } else {
            $('.nav-hocphan').filter(function() {
                return $(this).text().trim() === sheetName;
            }).addClass('active');
        }
    }
    // --- KẾT THÚC SỬA ---

    $('#courseHeaderTitle').html(`<i class="fa-solid fa-book-open me-2"></i> ${sheetName}`);
    if (currentSheetName.toLowerCase() !== 'thông báo') {
        $('#groupLinkWrapper').removeClass('d-none');
        
        // Ẩn/Hiện nút Đăng bài tùy thuộc vào việc đã đăng nhập hay chưa
        if (currentUser && !currentUser.isGuest) {
            $('#studentPostWrapper').removeClass('d-none');
        } else {
            $('#studentPostWrapper').addClass('d-none');
        }
    } else {
        $('#groupLinkWrapper').addClass('d-none');
        $('#studentPostWrapper').addClass('d-none');
    }
    // Reset giao diện trước khi tải
    $('#courseSection').removeClass('d-none'); 
    $('#tableWrapper').addClass('d-none'); 
    $('#swipeHint').addClass('d-none');
    $('#instructorWrapper').addClass('d-none'); 
    $('#instructorListContainer').html('');
    
    // ĐÓNG CÁC KHUNG GẬP MỞ KHI CHUYỂN MÔN MỚI
    $('#collapseMinigames').collapse('hide');
    $('#collapseMockExams').collapse('hide');
    $('#collapseInstructor').collapse('hide');
    
    // ... (Giữ nguyên toàn bộ code phía dưới của bạn)
    
    // ==========================================
    // LOGIC CHỌN LOADING: BẬC THANG HAY BÀN CỜ 
    // ==========================================
    let isEvenIndex = false;
    if (element) {
        // Lấy tất cả các nút danh mục đang hiển thị
        let allNavButtons = $('.nav-hocphan'); 
        let currentIndex = allNavButtons.index(element);
        
        // Trong lập trình, index 0 là vị trí lẻ thứ 1, index 1 là vị trí chẵn thứ 2
        isEvenIndex = (currentIndex % 2 !== 0); 
    }

    // HTML Loading Bậc thang (Mặc định)
   // HTML Loading Bậc thang (Đa sắc màu)
    let stairHtml = `
    <div class="stair-loader-container mx-auto mb-3">
        <div class="stair-col">
            <div class="stair-box" style="--i: 1; --c: #ef4444;"></div> <!-- Đỏ -->
            <div class="stair-box" style="--i: 2; --c: #f97316;"></div> <!-- Cam -->
            <div class="stair-box" style="--i: 3; --c: #f59e0b;"></div> <!-- Vàng cam -->
            <div class="stair-box" style="--i: 4; --c: #eab308;"></div> <!-- Vàng -->
            <div class="stair-box" style="--i: 5; --c: #84cc16;"></div> <!-- Xanh chanh -->
        </div>
        <div class="stair-col">
            <div class="stair-box" style="--i: 6; --c: #22c55e;"></div> <!-- Xanh lá -->
            <div class="stair-box" style="--i: 7; --c: #10b981;"></div> <!-- Xanh ngọc -->
            <div class="stair-box" style="--i: 8; --c: #14b8a6;"></div> <!-- Xanh mòng két -->
            <div class="stair-box" style="--i: 9; --c: #06b6d4;"></div> <!-- Xanh Cyan -->
        </div>
        <div class="stair-col">
            <div class="stair-box" style="--i: 10; --c: #0ea5e9;"></div> <!-- Xanh da trời -->
            <div class="stair-box" style="--i: 11; --c: #3b82f6;"></div> <!-- Xanh dương -->
            <div class="stair-box" style="--i: 12; --c: #6366f1;"></div> <!-- Xanh chàm -->
        </div>
        <div class="stair-col">
            <div class="stair-box" style="--i: 13; --c: #8b5cf6;"></div> <!-- Tím Violet -->
            <div class="stair-box" style="--i: 14; --c: #d946ef;"></div> <!-- Tím hồng -->
        </div>
        <div class="stair-col">
            <div class="stair-box" style="--i: 15; --c: #e61d4a;"></div> <!-- Đỏ hồng (Màu chủ đạo) -->
        </div>
    </div>`;

    // Quyết định dùng HTML nào
    let finalLoaderHtml = isEvenIndex ? generateChessLoaderHTML() : stairHtml;

    // Đổ vào khu vực Loading
    $('#loadingStatus').html(`
        ${finalLoaderHtml}
        <span class="text-muted fw-bold" style="font-size: 16px; color: #0f4c81 !important;">Đang tải dữ liệu...</span>
    `);
    $('#loadingStatus').removeClass('d-none');
    
    // (Phần code hiển thị Admin và gọi AJAX getHocPhanData của bạn giữ nguyên tiếp theo bên dưới...)
   if ($('#customViewWrapper').length > 0) $('#customViewWrapper').addClass('d-none');
    
    // ẨN KHUNG VÀ XÓA SẠCH DỮ LIỆU CŨ CỦA MINIGAME & ĐỀ THI THỬ
    $('#minigameWrapper').addClass('d-none');
    $('#mockExamWrapper').addClass('d-none'); 
    $('#minigameCardsContainer').html('');
    $('#mockExamCardsContainer').html('');
    $('#examCardsContainer').html('');

    // ... Toàn bộ đoạn code dưới giữ nguyên
    // ==========================================
    // BỔ SUNG CHẶN KHÁCH XEM TRANG TỔNG (ĐÃ ĐƯA RA NGOÀI VÀ LÊN ĐẦU)
    // ==========================================
 if (sheetName.toLowerCase() === 'thông báo') {
        let urlParams = new URLSearchParams(window.location.search);
        let tbParam = urlParams.get('tb');

        // Nếu người dùng là Khách VÀ KHÔNG CÓ mã thông báo cụ thể (?tb=...)
        if (currentUser && currentUser.isGuest && !tbParam) {
            // Lập tức chuyển hướng sang trang đăng nhập thay vì hiện khung khóa
            window.location.href = 'login.html';
            return; // Dừng hàm ngay lập tức, không cho tải bảng phía dưới nữa!
        }
    }
    // ==========================================

    if (sheetName.toLowerCase() !== 'thông báo') {
        updateSystemUrl('course', sheetName); 
    } else {
        // Chỉ reset URL về mặc định nếu người dùng thực sự click bấm chọn vào nút "Thông báo" trên Sidebar
        if (element) {
            resetUrlToDefault();
        }
$('#tbMainView').removeClass('d-none').attr('style', '');
    $('#tbDetailContainer').addClass('d-none');
    }

    // Hiển thị form thêm dữ liệu nếu là Admin và Đổi nhãn thông minh
    // Hiển thị form thêm dữ liệu nếu là Admin và Đổi nhãn thông minh
  // Hiển thị form thêm dữ liệu nếu là Admin và Đổi nhãn thông minh
if (isAdmin) {
    $('#adminAddRowArea').removeClass('d-none');
    if (sheetName.toLowerCase() === 'thông báo') {
        $('#btnToggleHiddenPosts').removeClass('d-none');
    } else {
        $('#btnToggleHiddenPosts').addClass('d-none');
    }
    if (typeof syncAdminRowFormsLayout === 'function') {
        syncAdminRowFormsLayout(sheetName);
    }
} else {
    $('#adminAddRowArea').addClass('d-none');
}    
    // Đóng sidebar trên mobile
    if(window.innerWidth < 992) { sidebar.classList.remove('show'); overlay.classList.remove('show'); }
    
$.ajax({ 
        url: SCRIPT_URL + "?action=getHocPhanData&sheetName=" + encodeURIComponent(sheetName), 
        method: "GET", 
        dataType: "json",
        success: function(data) {
            // 1. Bắt lỗi nếu Google Server bị nghẽn và trả về object báo lỗi
            if (data && data.error) {
                $('#loadingStatus').html('<span class="text-danger fw-bold"><i class="fa-solid fa-triangle-exclamation"></i> Lỗi Google Server: ' + data.error + '</span>');
                return;
            }

            // 2. Chống sập vòng lặp nếu data không phải là Mảng hợp lệ
            if (!data || !Array.isArray(data) || data.length === 0) { 
                currentSheetTotalRows = 1; 
                $('#sheetTableBody').html('<tr><td colspan="5" class="text-center py-5 text-muted"><i class="fa-regular fa-folder-open fs-1 mb-3 d-block"></i>Chưa có dữ liệu.</td></tr>'); 
                $('#loadingStatus').addClass('d-none'); 
                $('#tableWrapper').removeClass('d-none'); 
                $('#swipeHint').removeClass('d-none'); 
                return; 
            }
            
            currentSheetTotalRows = data.length;
window.currentSubjectData = data;
           if (sheetName.toLowerCase() === 'thông báo') {
               if (typeof window.renderThongBaoSheet === 'function') {
                   window.renderThongBaoSheet(data);
               }
               return;
           }

        // ==========================================
            // XỬ LÝ CHO CÁC HỌC PHẦN BÌNH THƯỜNG (BẢNG 7 CỘT)
            // ==========================================
           let bodyHtml = ''; let headHtml = ''; let instructorInfos = [];
let examCardsHtml = ''; let hasExamCards = false; // Phục hồi biến cũ để tránh lỗi undefined bên dưới
let hasMinigameCards = false; let minigameCardsHtml = '';
let hasMockExamCards = false; let mockExamCardsHtml = '';
            
         // THÊM MỚI: Biến quản lý ID nhóm cho tính năng Thu gọn/Thả xuống đa cấp
            let currentChapterId = 0;
        let currentLessonId = 0;
        let activeChapterId = 0;
        
        // THÊM 3 DÒNG NÀY VÀO ĐÂY:
        let trackingPartName = "";
        let trackingChapterName = "";
        let trackingLessonName = "";
           data.forEach((row, rowIndex) => {
    if (!row || row.length === 0 || row.filter(cell => String(cell).trim() !== "").length === 0) return;
    let fullRowText = row.join(" ").toLowerCase().replace(/\s+/g, ' '); 
    let firstCellTextRaw = String(row[0]).trim(); 
    let firstCellText = firstCellTextRaw.toLowerCase().replace(/\s+/g, '');
                
                // 1. Xử lý tiêu đề cột
                if (rowIndex === 0) { 
                    if (sheetName.toLowerCase() === 'thông báo') {
                        row.forEach((cell) => { headHtml += `<th>${String(cell || '')}</th>`; });
                    } else {
        // Lấy tiêu đề trực tiếp từ dữ liệu dòng đầu tiên trong Sheet (Cột 1, Cột 2, Cột 4)
        let h1 = String(row[0] || 'STT');
        let h2 = String(row[1] || 'Nội dung bài học');
        let h4 = String(row[3] || 'Ghi chú');
        
       headHtml += `<th style="width: 105px;">${h1}</th><th>${h2}</th><th style="width: 250px;">${h4}</th>`;
// THÊM 2 CỘT MỚI: TIẾN ĐỘ & GHI CHÚ
headHtml += `<th style="width: 130px;" class="text-center">Tiến độ</th><th style="width: 120px;" class="text-center">Note cá nhân</th><th style="width: 100px;" class="text-center">Trao đổi</th>`;

    }
                   if (isAdmin) headHtml += `<th class="admin-action-col d-none" style="width: 180px; min-width: 180px;">Thao tác</th>`;
                    return; 
                }
                
             // 2. Trích xuất thông tin giảng viên
let textToCheck = fullRowText.replace(/\s+/g, '');
if (/mãhọcphần|họcphần|giảngviênphụtrách|emailgiảngviên/.test(textToCheck)) { 
    let info = row.filter(cell => String(cell).trim() !== "")
                  .map(cell => String(cell).replace(/mục tiêu/gi, '').trim()) // Xóa chữ "mục tiêu" (không phân biệt hoa thường)
                  .filter(cell => cell !== "") // Loại bỏ các ô nếu sau khi xóa bị rỗng
                  .join(" <span class='mx-2 text-black-50'>|</span> "); 
    
    if(info) instructorInfos.push(info); 
    return; 
}
// 3. Trích xuất thẻ bài kiểm tra/minigame/đề thi
let isMinigame = /(minigame tuần|minigame hè|minigame số)/i.test(fullRowText);
let isMockExam = /(đề thi thử|đề demo)/i.test(fullRowText);

if (isMinigame || isMockExam) {
    let isRealAdminCard = currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008");
    if (isCourseRowPending(row) && !isRealAdminCard) return;
    let rawColD = String(row[3] || '').trim();
    
    // --- BẮT ĐẦU THÊM MỚI: KIỂM TRA THỜI GIAN ĐĂNG BÀI ĐỐI VỚI ĐỀ THI/MINIGAME ---
    let dangMatch = rawColD.match(/ĐĂNG=((?:\d{2}:\d{2}\s)?\d{2}\/\d{2}\/\d{4})/i);
    if (dangMatch) {
        let dateStr = dangMatch[1];
        let dateParts = dateStr.match(/(?:(\d{1,2}):(\d{2}))?\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/);
        if (dateParts) {
            let hour = dateParts[1] ? parseInt(dateParts[1]) : 0;
            let minute = dateParts[2] ? parseInt(dateParts[2]) : 0;
            let day = parseInt(dateParts[3]);
            let month = parseInt(dateParts[4]) - 1;
            let year = parseInt(dateParts[5]);
            let publishDate = new Date(year, month, day, hour, minute, 0);
            
            // Nếu chưa tới thời điểm đăng bài và KHÔNG phải là Admin thì ẨN (không vẽ ra web)
            if (publishDate > new Date() && !isAdmin) {
                return; 
            }
        }
    }
    // --- KẾT THÚC THÊM MỚI ---

    if (isMinigame) hasMinigameCards = true;
    if (isMockExam) hasMockExamCards = true;
    
    let titleText = String(row[1] || row[0]).trim(); 
    let rawColC = String(row[2] || '').trim();
    
    let cleanColC = rawColC.replace(/\[LOAD_WEB\]|\[LOAD_IFRAME\]|\[LOAD_MINIGAME\]|\[MINIGAME\]/gi, '').trim();
    let linkUrl = cleanColC !== '' ? cleanColC : '#';
    
    let _extRegex = /(https?:\/\/[^\s"']+)/; 
    let imgMatch = rawColD.match(_extRegex);
    let imageUrl = imgMatch ? imgMatch[0] : rawColD;
    
    if (imageUrl.includes("drive.google.com/file/d/")) {
        let matchId = imageUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
        if (matchId && matchId[1]) imageUrl = `https://drive.google.com/thumbnail?id=${matchId[1]}&sz=w400`; 
    }                    
    
    let imgDisplayHtml = '';
    if (imageUrl) {
        imgDisplayHtml = `<div class="card-minigame-img"><img src="${imageUrl}"></div>`;
    } else {
        let iconClass = isMinigame ? "fa-gamepad" : "fa-file-lines";
        imgDisplayHtml = `<div class="card-minigame-img default-icon"><i class="fa-solid ${iconClass}"></i></div>`;
    }

    let safeTitle = titleText.replace(/'/g, "\\'").replace(/"/g, "&quot;");
    let trackStr = `${currentSheetName} - Đề thi/Minigame: ${safeTitle}`;

    let sheetRowIndexDrag = rowIndex + 1;
    let isDragEnabled = window.isAdminActionsEnabled ? 'true' : 'false';
    let dragStyleTb = window.isAdminActionsEnabled ? 'cursor: grab;' : '';
    let dragAttrTb = (isAdmin && window.innerWidth >= 992) ? ` draggable="${isDragEnabled}" ondragstart="handleDragStart(event, ${sheetRowIndexDrag})" ondragover="handleDragOver(event)" ondragenter="handleDragEnter(event)" ondragleave="handleDragLeave(event)" ondrop="handleDrop(event, ${sheetRowIndexDrag}, '${currentSheetName}')" style="${dragStyleTb}"` : '';

    let adminMinigameBtns = '';
    if (isAdmin) {
        let escapedCells = row.map(c => String(c || '').replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, "&quot;").replace(/\n/g, "\\n").replace(/\r/g, ""));
        while(escapedCells.length < 7) escapedCells.push(''); 
        
        adminMinigameBtns = `
        <div class="admin-action-col d-none position-absolute w-100 h-100" style="top: 0; left: 0; z-index: 10; pointer-events: none;">
            <div class="d-flex flex-column justify-content-center align-items-center gap-2 w-100 h-100 p-2" style="background: rgba(255,255,255,0.85); border-radius: 12px; border: 2px dashed var(--accent-red); pointer-events: auto;" onclick="event.stopPropagation();">
                <div class="d-flex w-100 justify-content-center gap-2">
                    <button class="btn btn-sm btn-light border-secondary py-1 px-3 shadow-sm" title="Qua trái" onclick="moveRowItem(${sheetRowIndexDrag}, 'up')"><i class="fa-solid fa-arrow-left"></i></button>
                    <button class="btn btn-sm btn-light border-secondary py-1 px-3 shadow-sm" title="Qua phải" onclick="moveRowItem(${sheetRowIndexDrag}, 'down')"><i class="fa-solid fa-arrow-right"></i></button>
                </div>
                <div class="d-flex w-100 justify-content-center gap-2">
                    <button class="btn btn-sm btn-warning py-1 px-3 shadow-sm fw-bold text-dark" title="Sửa" onclick="openEditRowModal(${sheetRowIndexDrag}, '${escapedCells[0]}', '${escapedCells[1]}', '${escapedCells[2]}', '${escapedCells[3]}', '${escapedCells[4]}', '${escapedCells[5]}', '${escapedCells[6]}')"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn btn-sm btn-danger py-1 px-3 shadow-sm fw-bold text-white" title="Xóa" onclick="deleteRowItem(${sheetRowIndexDrag})"><i class="fa-solid fa-trash"></i></button>
                </div>
            </div>
        </div>`;
    }

    let stableKey = titleText.replace(/<[^>]*>?/gm, '').replace(/[^a-zA-Z0-9_]/g, '');
    if (!stableKey) stableKey = sheetRowIndexDrag;

    let mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : 'guest';
    let progVal = localStorage.getItem(`prog_${mssv}_${currentSheetName}_${stableKey}`) || 'white';
    let bgProgColor = getProgressColor(progVal);

    let noteData = JSON.parse(localStorage.getItem(`note_${mssv}_${currentSheetName}_${stableKey}`));
    let hasNote = noteData && noteData.content && noteData.content.trim() !== '';

    let noteBtnClass = hasNote ? 'btn-primary text-white' : 'btn-outline-secondary bg-white';
    let noteBtnIcon = hasNote ? '<i class="fa-solid fa-clipboard-check fs-6"></i>' : '<i class="fa-regular fa-clipboard fs-6"></i>';

    let cleanSheetNameQA = currentSheetName.replace(/[\u200B-\u200D\uFEFF\u00A0]/g, '').trim();
    let qaTopicForMinigame = cleanSheetNameQA;
    
    // Rút gọn để code đỡ dài
    let safeTopic = qaTopicForMinigame.replace(/'/g, "\\'").replace(/"/g, "&quot;").replace(/\n/g, " ").replace(/\r/g, "");
    let safeLessonNameQA = titleText.replace(/'/g, "\\'").replace(/"/g, "&quot;").replace(/\n/g, " ").replace(/\r/g, "");
let rawColE = String(row[4] || '').trim();
    let cardDownloadUrl = buildCourseDownloadUrl(rawColC);
    let canDownloadCard = /\bdownload\b/i.test(rawColE) && !!cardDownloadUrl;
    let safeCardDlUrl = cardDownloadUrl.replace(/'/g, "\\'");
    let cardDownloadBtnHtml = canDownloadCard
        ? `<button type="button" class="btn btn-sm btn-outline-success bg-white shadow-sm d-inline-flex align-items-center justify-content-center" style="border-radius: 8px; width: 30px; height: 26px; padding: 0;" onclick="event.stopPropagation(); triggerCourseFileDownload('${safeCardDlUrl}', '${safeTitle}')" title="Tải tài liệu"><i class="fa-solid fa-download" style="font-size: 13px;"></i></button>`
        : '';
    let extraControls = `
    <div class="d-flex align-items-center justify-content-between mt-2 gap-2 w-100">
        <select class="form-select form-select-sm fw-bold border-secondary shadow-sm flex-grow-1" style="background-color: ${bgProgColor}; color: #334155; border-radius: 8px; font-size: 12px; cursor: pointer; padding: 2px 10px;" onchange="updateProgress(this, '${currentSheetName}', '${stableKey}')">
            <option value="white" ${progVal === 'white' ? 'selected' : ''}>Chưa làm</option>
            <option value="yellow" ${progVal === 'yellow' ? 'selected' : ''}>Đang làm</option>
            <option value="green" ${progVal === 'green' ? 'selected' : ''}>Đã xong</option>
        </select>
        <div class="d-flex gap-1 flex-shrink-0">
            <button id="btnNote_${stableKey}" class="btn btn-sm ${noteBtnClass} shadow-sm d-inline-flex align-items-center justify-content-center" style="border-radius: 8px; width: 30px; height: 26px; padding: 0;" onclick="openPersonalNoteModal('${currentSheetName}', '${stableKey}')" title="${hasNote ? 'Xem ghi chú' : 'Thêm ghi chú'}">
                ${noteBtnIcon}
            </button>
            <button id="btnQA_${stableKey}" class="btn btn-sm btn-outline-info bg-white shadow-sm d-inline-flex align-items-center justify-content-center" style="border-radius: 8px; width: 30px; height: 26px; padding: 0;" onclick="event.stopPropagation(); openCourseQAModal('${safeTopic}', '${safeLessonNameQA}')" title="Trao đổi, giải đáp đề này">
                <i class="fa-solid fa-comments" style="font-size: 14px;"></i>
            </button>

            ${cardDownloadBtnHtml}
        </div>
    </div>`;

    // Sử dụng class tương ứng dựa vào loại thẻ
    let boxClass = isMinigame ? "card-minigame-box" : "card-mockexam-box";
    let titleClass = isMinigame ? "card-minigame-title" : "card-mockexam-title";

    let cardHtml = `
    <div class="position-relative drag-handle-row d-flex flex-column h-100" ${dragAttrTb}>
        ${adminMinigameBtns}
        <a href="javascript:void(0)" onclick="setDetailedView('${trackStr}'); setupDocViewerDownload(${canDownloadCard}, '${safeCardDlUrl}', '${safeTitle}'); openDocumentViewer('${linkUrl}', '${safeTitle}', '${currentSheetName}', '${stableKey}')" class="${boxClass} flex-grow-1" title="${titleText}" style="margin-bottom: 0;">
            ${imgDisplayHtml}
            <div class="${titleClass}">${titleText}</div>
        </a>
        ${extraControls}
    </div>`;
    
    if (isMinigame) {
        minigameCardsHtml += cardHtml;
    } else {
        mockExamCardsHtml += cardHtml;
    }
    return; 
}


              // KIỂM TRA TRẠNG THÁI CHỜ DUYỆT (PENDING Ở CỘT A HOẶC CỘT E)
                let isPendingColA = normalizeCourseCellText(row[0]).toLowerCase().includes('pending');
                let isPendingColE = normalizeCourseCellText(row[4]).toLowerCase().includes('pending');
                let isPending = isPendingColA || isPendingColE;
                let isRealAdmin = currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008");
                let isMyPending = false;

                if (currentUser) {
                    let pMatch = String(row[1] || '').match(/\[POSTER:(.*?)\|.*?\]/);
                    if (pMatch && pMatch[1] === currentUser.mssv) isMyPending = true;
                }

                // Ẩn bài PENDING đối với sinh viên khác (trước khi vẽ thẻ <tr>)
                if (isPending && !isRealAdmin && !isMyPending) {
                    return;
                }

                // 4. Nhận diện trạng thái "Mới" và Phân cấp Chương/Bài
               let isNewRow = false;
    let rowClass = 'grid-row'; let iconPrefix = '';
    
    let isChapter = false;
    let isLesson = false;
    let isPart = false;

   if (/phần/.test(firstCellText)) { 
        rowClass += ' row-part'; 
        isPart = true; 
        activeChapterId = 0; 
        currentLessonId = 0; 
        
        // Lưu tên Phần (Gộp Cột 1 và Cột 2)
        trackingPartName = `${String(row[0] || '').trim()} ${String(row[1] || '').trim()}`.trim();
        // Reset lại khi sang Phần mới
        trackingChapterName = ""; 
        trackingLessonName = ""; 
    } 
    else if (/chủđề|chương/.test(firstCellText)) { 
        rowClass += ' row-topic is-chapter'; 
        isChapter = true;
        currentChapterId = rowIndex; 
        activeChapterId = rowIndex; 
        currentLessonId = 0; 
        
        // Lưu tên Chủ đề/Chương
        trackingChapterName = `${String(row[0] || '').trim()} ${String(row[1] || '').trim()}`.trim();
        trackingLessonName = ""; // Reset Bài
    } 
    else if (/bài/.test(firstCellText)) { 
        rowClass += ' row-lesson is-lesson'; 
        iconPrefix = '<i class="fa-solid fa-folder-open me-2 text-success"></i>'; 
        isLesson = true;
        currentLessonId = rowIndex; 
        
        // Lưu tên Bài
        trackingLessonName = `${String(row[0] || '').trim()} ${String(row[1] || '').trim()}`.trim();
    }

   let sheetRowIndex = rowIndex + 1;
    let isDragEnabled = window.isAdminActionsEnabled ? 'true' : 'false';
    let dragStyle = window.isAdminActionsEnabled ? 'cursor: grab;' : '';
    let dragAttr = (isAdmin && window.innerWidth >= 992) ? ` draggable="${isDragEnabled}" ondragstart="handleDragStart(event, ${sheetRowIndex})" ondragover="handleDragOver(event)" ondragenter="handleDragEnter(event)" ondragleave="handleDragLeave(event)" ondrop="handleDrop(event, ${sheetRowIndex}, '${currentSheetName}')" style="${dragStyle}"` : '';
    
    // LOGIC ĐÃ FIX: Xử lý hiển thị phân cấp (Không ẩn nhầm hàng độc lập)
    let childClass = '';
    let clickEvent = '';

    if (isChapter) {
        clickEvent = ` onclick="toggleChapter(${currentChapterId}, this)" style="cursor: pointer;" title="Bấm để mở rộng"`;
    } else if (isLesson) {
        clickEvent = ` onclick="toggleLesson(${activeChapterId}, ${currentLessonId}, this)" style="cursor: pointer;" title="Bấm để mở rộng"`;
        if (activeChapterId > 0) {
            // Nằm trong Chương -> Ẩn đi chờ mở
            childClass = ` child-of-chapter-${activeChapterId} is-lesson d-none`; 
        } else {
            // Nằm trực tiếp dưới Phần (Không có Chương) -> KHÔNG ẨN
            childClass = ` is-lesson`; 
        }
    } else if (isPart) {
        // Hàng Phần độc lập hoàn toàn, luôn hiện
        childClass = ''; 
    } else {
        // Hàng Nội dung chi tiết
        if (currentLessonId > 0 && activeChapterId > 0) {
            // Nằm trong Bài + Có Chương
            childClass = ` child-of-chapter-${activeChapterId} child-of-lesson-${activeChapterId}-${currentLessonId} d-none`; 
        } else if (currentLessonId > 0 && activeChapterId === 0) {
            // Nằm trong Bài + Không có Chương
            childClass = ` child-of-lesson-0-${currentLessonId} d-none`; 
        } else if (activeChapterId > 0) {
            // Nằm trực tiếp dưới Chương (Không có Bài)
            childClass = ` child-of-chapter-${activeChapterId} direct-chapter-child d-none`; 
        } else {
            // Nằm trực tiếp dưới Phần (Chỉ có nội dung) -> KHÔNG ẨN
            childClass = ''; 
        }
    }

              bodyHtml += `<tr class="${rowClass}${childClass} drag-handle-row"${clickEvent}${dragAttr}>`;
                
                if (sheetName.toLowerCase() === 'thông báo') {
                    // GIỮ NGUYÊN LOGIC CŨ CHO BẢNG THÔNG BÁO
                    row.forEach((cell, cellIndex) => {
                        let cellText = String(cell).trim();
                        if (cellIndex === 0 && isNewRow) cellText = cellText.replace(/new/i, '<span class="badge-new">Mới</span>');
                        
                        let chevronHtml = '';
                        if ((isChapter || isLesson) && cellIndex === 1) {
                            chevronHtml = `<button class="btn-expand ms-2" style="background: transparent; border: none; padding: 0; width: 24px; height: 24px; color: inherit; pointer-events: none;"><i class="fa-solid fa-chevron-down" style="transition: transform 0.3s ease; transform: rotate(-90deg);"></i></button>`;
                        }

                        let _urlRegex = /(https?:\/\/[^\s]+)/g; let _match = cellText.match(_urlRegex); let extractedUrl = _match ? _match[0] : null;
                        if (extractedUrl) { 
                            let label = cellText.replace(extractedUrl, '').trim() || "Truy cập tài liệu"; 
                            bodyHtml += `<td onclick="window.open('${extractedUrl}', '_blank'); event.stopPropagation();" style="cursor: pointer; color: #0284c7; font-weight: 600; text-decoration: underline;" title="Nhấn để truy cập tài liệu">${label}</td>`; 
                        } else { 
                            if (cellText.toLowerCase().includes('đang cập nhật')) {
                                let contentHtml = cellIndex === 0 && !isNewRow ? iconPrefix + cellText : cellText;
                                bodyHtml += `<td onclick="alert('Chưa tới ngày phát hành'); event.stopPropagation();" style="cursor: pointer; color: #d97706; font-style: italic;">${contentHtml} ${chevronHtml}</td>`;
                            }
                            else if (cellText === "") { 
                                bodyHtml += `<td></td>`; 
                            } else { 
                                bodyHtml += `<td>${cellIndex === 0 && !isNewRow ? iconPrefix + cellText : cellText} ${chevronHtml}</td>`; 
                            }
                        }
                    });
                } else {
// LOGIC MỚI CHO DANH MỤC HỌC PHẦN
                    let c1 = String(row[0] || '').trim(); // Cột 1: STT
                    let c2 = String(row[1] || '').trim(); // Cột 2: Hình thức / Tên bài học
if (isPending) {
    let myPendingBtns = '';
    if (isMyPending) {
        myPendingBtns = `
        <div class="d-flex gap-1 mt-1" onclick="event.stopPropagation();">
            <button type="button" class="btn btn-sm btn-outline-warning py-0 px-2 fw-bold" title="Sửa bài chờ duyệt" onclick="openEditStudentCoursePost(${rowIndex})"><i class="fa-solid fa-pen" style="font-size: 11px;"></i></button>
            <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 fw-bold" title="Xóa bài chờ duyệt" onclick="deleteStudentCoursePost(${rowIndex + 1})"><i class="fa-solid fa-trash" style="font-size: 11px;"></i></button>
        </div>`;
    }
    let pendingBadgeHtml = `<span class="badge bg-warning text-dark shadow-sm"><i class="fa-solid fa-hourglass-half"></i> Chờ duyệt</span>${myPendingBtns}`;
    c1 = isPendingColA ? pendingBadgeHtml : (c1 ? `${c1}<br>${pendingBadgeHtml}` : pendingBadgeHtml);
}

// XỬ LÝ NHẬN DIỆN VÀ RENDER TÊN TÁC GIẢ BÀI ĐĂNG
let posterHtml = "";
c2 = c2.replace(/\[POSTER:(.*?)\|(.*?)\]/g, function(match, pMssv, pName) {
    let shortName = getNaturalShortName(pName); 
    let displayMssv = pMssv;
    let nameToDisplay = "";
    let isMe = currentUser && currentUser.mssv === pMssv;
    
    if (isRealAdmin) {
        displayMssv = pMssv; // Hiện FULL MSSV
        nameToDisplay = shortName; // Họ tên 2 chữ cuối
    } else if (isMe) {
        displayMssv = pMssv; // Hiện FULL MSSV cho chủ bài đăng
        nameToDisplay = "Bạn";
    } else {
        // Che MSSV của sinh viên khác (Dạng 51***001)
        if (pMssv.length > 6) {
            displayMssv = pMssv.substring(0, 2) + '***' + pMssv.substring(pMssv.length - 3);
        }
        nameToDisplay = "SV"; 
    }
    
    posterHtml = `<br><span class="badge bg-light text-secondary border mt-2" style="font-size: 12px; font-weight: 600;"><i class="fa-solid fa-user-pen me-1"></i>${nameToDisplay} (${displayMssv})</span>`;
    return ``; 
});
                    let c3 = String(row[2] || '').trim(); // Cột 3: Link
                    let c4 = String(row[3] || '').trim(); // Cột 4: Ghi chú
                    	let c5 = String(row[4] || '').trim(); // Cột E: Ghi chú quyền DOWNLOAD
                    // --- BẮT ĐẦU: Xử lý tách Ngày đăng và Ngày cập nhật ---
                   let dangMatch = c4.match(/ĐĂNG=((?:\d{2}:\d{2}\s)?\d{2}\/\d{2}\/\d{4})/i);
let updateMatch = c4.match(/UPDATE=((?:\d{2}:\d{2}\s)?\d{2}\/\d{2}\/\d{4})/i);

                    let dateInfoHtml = '';
                    if (dangMatch) {
                        // Áp dụng class tb-date-text chuẩn của mục Thông báo để đóng khung chuyên nghiệp
                        dateInfoHtml += `<span class="tb-date-text" style="font-size: 12px; font-weight: 600; padding: 2px 8px;"><i class="fa-regular fa-calendar text-primary"></i> Ngày đăng: ${dangMatch[1]}</span>`;
                        c4 = c4.replace(dangMatch[0], '').trim();
                    }
                    if (updateMatch) {
                        dateInfoHtml += `<span class="tb-date-text text-success" style="font-size: 12px; font-weight: 600; padding: 2px 8px;"><i class="fa-solid fa-clock-rotate-left"></i> Ngày cập nhật: ${updateMatch[1]}</span>`;
                        c4 = c4.replace(updateMatch[0], '').trim();
                    }
                    c4 = c4.replace(/^[\s,\-]+|[\s,\-]+$/g, '');
                    // --- KẾT THÚC XỬ LÝ ---

                    if (isNewRow) c1 = c1.replace(/new/i, '<span class="badge-new">Mới</span>');
                    
                    let chevronHtml = '';
                    if ((isChapter || isLesson)) {
                        chevronHtml = `<button class="btn-expand ms-2" style="background: transparent; border: none; padding: 0; width: 24px; height: 24px; color: inherit; pointer-events: none;"><i class="fa-solid fa-chevron-down" style="transition: transform 0.3s ease; transform: rotate(-90deg);"></i></button>`;
                    }

                    // Trích xuất link từ cột 3
                    let _urlRegex = /(https?:\/\/[^\s<"]+)/g; 
                    let extractedUrl = c3.match(_urlRegex) ? c3.match(_urlRegex)[0] : null;

                    // Cột 4: Ghi chú (Kiểm tra chữ "Đang cập nhật")
                   // Cột 4: Ghi chú (Kiểm tra chữ "Đang cập nhật")
let col4Html = c4.replace(/<\/?p[^>]*>/gi, '').replace(/&nbsp;/gi, ' ').replace(/(<br\s*\/?>|\n)+/gi, ' ').trim();
let isUpdating = col4Html.toLowerCase().includes('đang cập nhật');

// --- BẮT ĐẦU CỘT 2: TÊN BÀI HỌC VÀ LOGO ---
let col2Html = c2.replace(/<\/?(p|div)[^>]*>/gi, '').replace(/&nbsp;/gi, ' ').replace(/(<br\s*\/?>|\n)+/gi, ' ').trim();

                    // Tạo Stable Key sớm để truyền vào Iframe
let rawLessonName = String(row[1] || row[0] || '').replace(/<[^>]*>?/gm, '').replace(/[^a-zA-Z0-9_]/g, '');
let stableKey = rawLessonName ? rawLessonName : sheetRowIndex;
                    // Thêm Logo tự động: CHỈ hiện logo file tài liệu cho các hàng nội dung nhỏ bên trong
                    let lessonIcon = ''; 
if (!isChapter && !isLesson && !rowClass.includes('row-part')) {
    lessonIcon = '<i class="fa-solid fa-file-lines me-2" style="color: #0ea5e9; font-size: 16px;"></i>';
}

     // --- LOGIC PHÂN LOẠI HIỂN THỊ: LINK HAY NỘI DUNG LATEX ---
let isLoadWeb = c3.trim().startsWith('[LOAD_WEB]');
let isLoadIframe = c3.trim().startsWith('[LOAD_IFRAME]');
let isLoadMinigame = c3.trim().startsWith('[LOAD_MINIGAME]') || c3.trim().startsWith('[MINIGAME]');
if (isLoadWeb && typeof isTimerActive === 'function' && isTimerActive()) {
    isLoadWeb = false; isLoadIframe = true;
    c3 = c3.replace('[LOAD_WEB]', '[LOAD_IFRAME]');
}

let webFileUrl = isLoadWeb ? c3.trim().replace('[LOAD_WEB]', '').trim() : '';
let iframeFileUrl = isLoadIframe ? c3.trim().replace('[LOAD_IFRAME]', '').trim() : '';
let isLinkOnly = extractedUrl && c3.replace(_urlRegex, '').trim() === '';

// FIX: Bổ sung replace dọn dẹp ký tự xuống dòng (\n, \r) để không làm gãy lệnh onclick
let safeTitle = col2Html.replace(/'/g, "\\'").replace(/"/g, "&quot;").replace(/\n/g, " ").replace(/\r/g, ""); 
let safeUrl = extractedUrl ? extractedUrl.replace(/'/g, "\\'") : ''; 

// TẠO CHUỖI TRACKING ĐA CẤP (Lấy Tên bài thay vì STT)
let trackStr = `${currentSheetName}`; // Tên môn
if (trackingPartName) trackStr += ` - ${trackingPartName}`;       // Phần
if (trackingChapterName) trackStr += ` - ${trackingChapterName}`; // Chương
if (trackingLessonName) trackStr += ` - ${trackingLessonName}`;   // Bài

if (!isChapter && !isLesson && !isPart) {
    let cleanContentName = c2.replace(/<[^>]*>?/gm, '').trim();
    if (cleanContentName) trackStr += ` - ${cleanContentName}`;
}

// FIX: Tránh lỗi SyntaxError khi Tracking Name bị kẹt dấu Enter
let safeTrackStr = trackStr.replace(/'/g, "\\'").replace(/"/g, "&quot;").replace(/\n/g, " ").replace(/\r/g, "");

// THÊM BIẾN NHẬN DIỆN TỪ KHÓA MINIGAME / LÀM ĐỀ THỰC CHIẾN
let isMinigamePrompt = col2Html.toLowerCase().includes('hãy làm đề') || col2Html.toLowerCase().includes('minigame') || col2Html.toLowerCase().includes('hãy tiến hành làm đề') ;



                   let downloadUrlForRow = buildCourseDownloadUrl(c3);
let canDownloadRow = /\bdownload\b/i.test(c5) && !!downloadUrlForRow && !(isUpdating && !isAdmin);
let safeDownloadUrl = downloadUrlForRow ? downloadUrlForRow.replace(/'/g, "\\'") : '';

let downloadBtnHtml = canDownloadRow
    ? `<button type="button" class="btn btn-sm btn-outline-success fw-bold shadow-sm d-inline-flex align-items-center gap-1 flex-shrink-0" style="border-radius: 8px; padding: 3px 12px; font-size: 13px;" onclick="event.stopPropagation(); triggerCourseFileDownload('${safeDownloadUrl}', '${safeTitle}')" title="Tải xuống tệp tài liệu"><i class="fa-solid fa-download"></i><span>Tải file</span></button>`
    : '';

if (isUpdating && !isAdmin) {
    col2Html = `<span onclick="$('#updatingModal').modal('show'); event.stopPropagation();" style="cursor: pointer; color: #0f4c81; font-weight: 700; text-decoration: none;" title="Đang cập nhật">${lessonIcon}${col2Html || "Đang cập nhật"}</span>`;
} else if (isMinigamePrompt || isLoadMinigame) {
    col2Html = `<span onclick="window.scrollTo({ top: 0, behavior: 'smooth' }); $('#collapseMinigames').collapse('show'); event.stopPropagation();" style="cursor: pointer; color: #ef4444; font-weight: 700; text-decoration: none;" title="Nhấn để về đầu trang và mở khung Minigame"><i class="fa-solid fa-gamepad me-2" style="color: #ef4444; font-size: 16px;"></i>${col2Html}</span>`;
} else if (isLoadWeb) {
    col2Html = `<span onclick="openDirectWeb('${webFileUrl}', '${safeTitle}', '${currentSheetName}', '${stableKey}'); event.stopPropagation();" style="cursor: pointer; color: #0f4c81; font-weight: 700; text-decoration: none;" title="Xem trực tiếp full màn hình">${lessonIcon}${col2Html || "Xem trực tiếp"}</span>`;
} else if (isLoadIframe) {
    col2Html = `<span onclick="setDetailedView('${safeTrackStr}'); setupDocViewerDownload(${canDownloadRow}, '${safeDownloadUrl}', '${safeTitle}'); openDocumentViewer('${iframeFileUrl}', '${safeTitle}', '${currentSheetName}', '${stableKey}'); event.stopPropagation();" style="cursor: pointer; color: #0f4c81; font-weight: 700; text-decoration: none;" title="Xem bằng Iframe">${lessonIcon}${col2Html || "Xem Iframe"}</span>`;
} else if (isLinkOnly) {
    col2Html = `<span onclick="setDetailedView('${safeTrackStr}'); setupDocViewerDownload(${canDownloadRow}, '${safeDownloadUrl}', '${safeTitle}'); openDocumentViewer('${safeUrl}', '${safeTitle}', '${currentSheetName}', '${stableKey}'); event.stopPropagation();" style="cursor: pointer; color: #0f4c81; font-weight: 700; text-decoration: none;" title="Nhấn để xem tài liệu trực tiếp">${lessonIcon}${col2Html || "Xem tài liệu"}</span>`;
} else if (c3.trim() !== '') {
    col2Html = `<span onclick="setDetailedView('${safeTrackStr}'); openLatexContentViewer(${rowIndex}); event.stopPropagation();" style="cursor: pointer; color: #0f4c81; font-weight: 700; text-decoration: none;" title="Nhấn để xem nội dung chi tiết">${lessonIcon}${col2Html || "Xem chi tiết"}</span>`;
} else {
    col2Html = `<span style="color: #0f4c81; font-weight: 700;">${lessonIcon}${col2Html}</span>`;
}

if (posterHtml) {
    dateInfoHtml += posterHtml;
}
let titleRowHtml = `<div class="d-flex align-items-center">${col2Html} ${chevronHtml}</div>`;
let finalCol2 = (dateInfoHtml || posterHtml)
    ? `<div class="d-flex flex-column align-items-start w-100" style="gap:0;margin:0;padding:0;">
         ${titleRowHtml}
         <div class="d-flex flex-wrap align-items-center gap-2 mt-1 w-100" style="margin-left:24px;">${dateInfoHtml}</div>
       </div>`
    : titleRowHtml;

                    // --- KẾT THÚC CỘT 2 ---

                    if (isUpdating) {
                        if (!isAdmin) {
                            col4Html = `<span onclick="$('#updatingModal').modal('show'); event.stopPropagation();" style="cursor: pointer; color: #d97706; font-style: italic; font-weight: 600;"><i class="fa-solid fa-clock-rotate-left me-1"></i>${col4Html}</span>`;
                        } else {
                            col4Html = `<span style="color: #d97706; font-style: italic; font-weight: 600;"><i class="fa-solid fa-clock-rotate-left me-1"></i>${col4Html}</span>`;
                        }
                    } else if (col4Html !== '') {
                        col4Html = `<span style="color: #64748b; font-size: 14px;">${col4Html}</span>`;
                    }

                    // Ghép vào 3 ô TD hiển thị
                  // Khởi tạo các giá trị Tiến độ & Ghi chú từ localStorage
let mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : 'guest';


let progKey = `prog_${mssv}_${currentSheetName}_${stableKey}`;
let progVal = localStorage.getItem(progKey) || 'white';
let bgProgColor = getProgressColor(progVal);

let noteKey = `note_${mssv}_${currentSheetName}_${stableKey}`;
let noteData = JSON.parse(localStorage.getItem(noteKey));
let hasNote = noteData && noteData.content && noteData.content.trim() !== '';

let noteBtnClass = hasNote ? 'btn-primary text-white' : 'btn-outline-secondary';
let noteBtnIcon = hasNote ? '<i class="fa-solid fa-clipboard-check fs-6"></i>' : '<i class="fa-regular fa-clipboard fs-6"></i>';

let tdProg = '';
let tdNote = '';

// Nhận diện hàng Mục tiêu (Cột A, đầu Cột B hoặc Cột E) để ẩn cột Tiến độ đồng bộ với Trang tổng học phần
let isMucTieu = isCourseRowMucTieu(row);

if (isPart || isChapter || isLesson) {
    // 1. Hàng "PHẦN / CHƯƠNG / BÀI": Ẩn hoàn toàn cả Tiến độ và Ghi chú
    tdProg = '<td></td>';
    tdNote = '<td></td>';

} else if (isMucTieu || (isPending && !isAdmin && !isRealAdmin)) {
    // 2. Hàng "MỤC TIÊU" (luôn ẩn) hoặc "PENDING" (ẩn với SV, Admin vẫn hiện ô Tiến độ)
    // 2. Hàng "MỤC TIÊU" hoặc "PENDING": Ẩn Tiến độ, CHỈ HIỆN Ghi chú
    tdProg = '<td></td>';
    tdNote = `<td class="text-center align-middle" style="padding-top: 6px !important; padding-bottom: 6px !important;" onclick="event.stopPropagation();"><button id="btnNote_${stableKey}" class="btn btn-sm ${noteBtnClass} shadow-sm d-inline-flex align-items-center justify-content-center m-0" style="border-radius: 8px; width: 36px; height: 32px; padding: 0;" onclick="openPersonalNoteModal('${currentSheetName}', '${stableKey}')" title="${hasNote ? 'Xem ghi chú' : 'Thêm ghi chú'}">${noteBtnIcon}</button></td>`;

} else {
            // 3. Các hàng Nội dung bình thường: Hiển thị đầy đủ cả Tiến độ và Ghi chú
            tdProg = `<td class="text-center align-middle" style="padding-top: 6px !important; padding-bottom: 6px !important;" onclick="event.stopPropagation();"><select class="form-select form-select-sm fw-bold border-secondary shadow-sm m-0" style="background-color: ${bgProgColor}; color: #334155; border-radius: 8px; font-size: 13px; cursor: pointer; padding-top: 2px; padding-bottom: 2px; height: 32px; min-height: 32px;" onchange="updateProgress(this, '${currentSheetName}', '${stableKey}')"><option value="white" ${progVal === 'white' ? 'selected' : ''}>Chưa học</option><option value="yellow" ${progVal === 'yellow' ? 'selected' : ''}>Còn học</option><option value="green" ${progVal === 'green' ? 'selected' : ''}>Đã xong</option></select></td>`;
                
            tdNote = `<td class="text-center align-middle" style="padding-top: 6px !important; padding-bottom: 6px !important;" onclick="event.stopPropagation();"><button id="btnNote_${stableKey}" class="btn btn-sm ${noteBtnClass} shadow-sm d-inline-flex align-items-center justify-content-center m-0" style="border-radius: 8px; width: 36px; height: 32px; padding: 0;" onclick="openPersonalNoteModal('${currentSheetName}', '${stableKey}')" title="${hasNote ? 'Xem ghi chú' : 'Thêm ghi chú'}">${noteBtnIcon}</button></td>`;
        }

       // ==========================================
        // TÍCH HỢP CỘT TRAO ĐỔI & NHẬN DIỆN CHỦ ĐỀ ĐA CẤP
        // ==========================================
        let cleanSheetName = currentSheetName.replace(/[\u200B-\u200D\uFEFF\u00A0]/g, '').trim();
        let qaTopic = cleanSheetName;
        
        // Khử khoảng trắng vô hình cho Tên bài học / Dòng nội dung
        let rawLessonNameQA = String(row[1] || row[0] || '').replace(/<[^>]*>?/gm, '').replace(/[\u200B-\u200D\uFEFF\u00A0]/g, '').trim();
        if (!rawLessonNameQA) rawLessonNameQA = "Bài học " + sheetRowIndex;

        // 1. Quét tìm Tên Học Phần trong TẤT CẢ các cấp (Ưu tiên: Tên Danh Mục -> Phần -> Chương -> Bài -> Tên Hàng)
        if (typeof SYSTEM_COURSE_DATABASE !== 'undefined') {
            // Chuẩn hóa Database: Xóa tab (\t) và sắp xếp theo độ dài tên môn giảm dần
            let sortedDB = [...SYSTEM_COURSE_DATABASE]
                .map(c => ({...c, cleanName: c.name.replace(/[\u200B-\u200D\uFEFF\u00A0\t]/g, '').trim().toLowerCase()}))
                .sort((a, b) => b.cleanName.length - a.cleanName.length);
            
            // ĐẢM BẢO ƯU TIÊN TỪ BAO QUÁT ĐẾN CHI TIẾT CHUẨN XÁC NHẤT
            let searchCandidates = [
                cleanSheetName.toLowerCase(),       // 1. Tên danh mục (Tab)
                trackingPartName.toLowerCase(),     // 2. Tên Phần
                trackingChapterName.toLowerCase(),  // 3. Tên Chương
                trackingLessonName.toLowerCase(),   // 4. Tên Bài
                rawLessonNameQA.toLowerCase()       // 5. Tên Hàng chi tiết
            ];

            let matchedDeepCourse = null;
            
            // Duyệt từng ứng viên, KIỂM TRA KHỚP 2 CHIỀU
            for (let candidate of searchCandidates) {
                if (!candidate) continue;
                
                matchedDeepCourse = sortedDB.find(c => {
                    // Chiều 1: Ứng viên chứa trọn vẹn Tên môn (VD: "Chương Cấu trúc dữ liệu" chứa "Cấu trúc dữ liệu")
                    if (candidate.includes(c.cleanName)) return true;
                    
                    // Chiều 2: Tên môn chứa một phần của Ứng viên (VD: "Cấu trúc đại số và ứng dụng" chứa "Cấu trúc đại số")
                    // Điều kiện: Ứng viên phải đủ dài (>5 ký tự) và không phải các từ chung chung (Chương 1, Bài 2,...)
                    let isCommonWord = /^(bài|chương|phần|tài liệu|tuần|buổi)\s*\d*$/i.test(candidate);
                    if (!isCommonWord && candidate.length > 5 && c.cleanName.includes(candidate)) {
                        return true;
                    }
                    
                    return false;
                });
                
                if (matchedDeepCourse) {
                    let cleanOriginalName = matchedDeepCourse.name.replace(/[\u200B-\u200D\uFEFF\u00A0\t]/g, '').trim();
                    qaTopic = `${matchedDeepCourse.code}-${cleanOriginalName}`;
                    break; // Đã tìm thấy thì dừng quét, chốt hạ luôn
                }
            }
        }

        // 2. Nếu quét Database không ra (không gán được Mã), dùng quy tắc dự phòng
        if (!qaTopic.match(/^[A-Z]{3,4}\d{3,4}-/i)) { 
            let lowerName = cleanSheetName.toLowerCase();
            // Bắt chuẩn các biến thể có chữ quốc phòng, an ninh
            if (lowerName.includes('quốc phòng') || lowerName.includes('an ninh')) {
                qaTopic = trackingChapterName || trackingLessonName || cleanSheetName;
            } else if (lowerName === 'năm 1' || lowerName.includes('tài liệu')) {
                qaTopic = trackingLessonName || trackingChapterName || trackingPartName || cleanSheetName;
            }
        }

        let tdTraoDoi = '';

        if (isPart || isChapter || isLesson) {
            tdTraoDoi = ''; 
        } else {
            let safeLessonName = rawLessonNameQA.replace(/'/g, "\\'").replace(/"/g, "&quot;").replace(/\n/g, " ").replace(/\r/g, "");
            let safeTopic = qaTopic.replace(/'/g, "\\'").replace(/"/g, "&quot;").replace(/\n/g, " ").replace(/\r/g, "");
            
            // Render giao diện
            // Render giao diện
tdTraoDoi = `<td class="text-center align-middle" style="padding-top: 6px !important; padding-bottom: 6px !important;" onclick="event.stopPropagation();"><button id="btnQA_${stableKey}" class="btn btn-sm btn-outline-info shadow-sm d-inline-flex align-items-center justify-content-center m-0" style="border-radius: 8px; width: 36px; height: 32px; padding: 0;" onclick="openCourseQAModal('${safeTopic}', '${safeLessonName}')" title="Trao đổi, giải đáp bài học này"><i class="fa-solid fa-comments fs-6"></i></button></td>`;
        }

        // Ghép chữ Ghi chú (Cột D) + Nút Tải file (khi Cột E có DOWNLOAD)
        let col4ContentHtml = '';
        if (col4Html && downloadBtnHtml) {
            col4ContentHtml = `<div class="d-flex flex-wrap align-items-center justify-content-center gap-2">${col4Html}${downloadBtnHtml}</div>`;
        } else if (downloadBtnHtml) {
            col4ContentHtml = `<div class="d-flex align-items-center justify-content-center">${downloadBtnHtml}</div>`;
        } else {
            col4ContentHtml = col4Html;
        }

        // Ghép vào các ô TD hiển thị chính
        bodyHtml += `<td style="font-weight: 600;">${iconPrefix}${c1}</td>`;
        bodyHtml += `<td>${finalCol2}</td>`; 
        
        if (isPart || isChapter || isLesson) {
            // Gộp 4 cột (Ghi chú, Tiến độ, Note, Trao đổi) bằng colspan để tô màu nền phủ kín hàng
            bodyHtml += `<td colspan="4" style="border-left: none;">${col4Html}${downloadBtnHtml ? ' ' + downloadBtnHtml : ''}</td>`;
        } else {
            // Khôi phục bù cột cho các hàng nội dung và Mục tiêu để màu nền không bị hụt
            bodyHtml += `<td class="align-middle" onclick="event.stopPropagation();">${col4ContentHtml}</td>`;
            bodyHtml += tdProg || `<td></td>`;
            bodyHtml += tdNote || `<td></td>`;
            bodyHtml += tdTraoDoi || `<td></td>`;
        }
    } // <-- Ngoặc đóng của vòng lặp

                // (Đoạn Render nút Admin giữ nguyên...)

                // Render nút Admin
                if (isAdmin) {
                    let escapedCells = row.map(c => String(c || '').replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, "&quot;").replace(/\n/g, "\\n").replace(/\r/g, ""));
                    while(escapedCells.length < 7) escapedCells.push(''); 
                    
                    // FIX LỖI TẠI ĐÂY: Quét trực tiếp Cột 1 (row[0]) để lấy trạng thái PENDING
                    let isRowPending = isCourseRowPending(row);
                    let approveBtnHtml = isRowPending ? `<button class="btn btn-sm btn-primary py-1 px-2 fw-bold text-white shadow-sm" onclick="approveCoursePost(${sheetRowIndex})"><i class="fa-solid fa-check-circle me-1"></i>Duyệt</button>` : '';
                    
                    bodyHtml += `<td class="admin-action-col d-none" onclick="event.stopPropagation();"><div class="d-flex flex-wrap gap-1">
                        <button class="btn btn-sm btn-outline-secondary py-1 px-2" title="Lên" onclick="moveRowItem(${sheetRowIndex}, 'up')"><i class="fa-solid fa-arrow-up"></i></button>
                        <button class="btn btn-sm btn-outline-secondary py-1 px-2" title="Xuống" onclick="moveRowItem(${sheetRowIndex}, 'down')"><i class="fa-solid fa-arrow-down"></i></button>
                        <button class="btn btn-sm btn-outline-success py-1 px-2" title="Chèn" onclick="openInsertRowModal(${sheetRowIndex})"><i class="fa-solid fa-plus"></i></button>
                        <button class="btn btn-sm btn-outline-warning py-1 px-2" title="Sửa" onclick="openEditRowModal(${sheetRowIndex}, '${escapedCells[0]}', '${escapedCells[1]}', '${escapedCells[2]}', '${escapedCells[3]}', '${escapedCells[4]}', '${escapedCells[5]}', '${escapedCells[6]}')"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-sm btn-outline-danger py-1 px-2" title="Xóa" onclick="deleteRowItem(${sheetRowIndex})"><i class="fa-solid fa-trash"></i></button>
                        ${approveBtnHtml}
                    </div></td>`;
                } 
                bodyHtml += '</tr>';
            });

             
                      

            // Gắn dữ liệu vào DOM
if (hasMinigameCards) {
    $('#minigameCardsContainer').html(minigameCardsHtml);
    $('#minigameWrapper').removeClass('d-none');
    hasExamCards = true; // Kích hoạt cờ vẽ KaTeX
}
if (hasMockExamCards) {
    $('#mockExamCardsContainer').html(mockExamCardsHtml);
    $('#mockExamWrapper').removeClass('d-none');
    hasExamCards = true; // Kích hoạt cờ vẽ KaTeX
}
if (instructorInfos.length > 0) { 
    let listContent = ""; 
    instructorInfos.forEach(info => { 
        let formattedInfo = formatInstructorEmailWithCopy(info);
        listContent += `
            <div class="col-12 col-md-6 mb-2 d-flex align-items-center">
                <i class="fa-solid fa-check text-primary me-2 flex-shrink-0"></i> 
                <span style="font-size: 15px; font-weight: 500; color: var(--text-main);">${formattedInfo}</span>
            </div>`; 
    }); 
    $('#instructorListContainer').html(listContent);
    $('#instructorWrapper').removeClass('d-none'); 
}
            
            $('#sheetTableHead').html(headHtml); 
            $('#sheetTableBody').html(bodyHtml); 
            $('#loadingStatus').addClass('d-none'); 
            $('#tableWrapper').removeClass('d-none'); 
            $('#swipeHint').removeClass('d-none');
applyKaTeX('instructorArea');    // Quét phần thông tin giảng viên (nếu có công thức)
$('#tbMainView').addClass('d-none');
    $('#tbDetailContainer').removeClass('d-none');
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
            applyKaTeX('tableWrapper');      // Quét toàn bộ nội dung trong bảng 7 cột
            if (hasExamCards) applyKaTeX('examCardsContainer');
        },
        error: function() { 
            $('#loadingStatus').html('<span class="text-danger fw-bold">Có lỗi xảy ra khi tải dữ liệu!</span>'); 
        }
    });
}

let dragSourceIndex = -1;

window.handleDragStart = function(e, index) {
    if (!window.isAdminActionsEnabled) {
        e.preventDefault();
        return;
    }
    dragSourceIndex = index;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index);
    
    setTimeout(() => {
        $(e.target).closest('.drag-handle-row').css('opacity', '0.4');
    }, 0);
};

window.handleDragEnter = function(e) {
    if (!window.isAdminActionsEnabled) return;
    e.preventDefault();
    let row = $(e.target).closest('.drag-handle-row');
    if (row.length) row.css('border-top', '3px solid var(--accent-red)');
};

window.handleDragLeave = function(e) {
    let row = $(e.target).closest('.drag-handle-row');
    if (row.length) row.css('border-top', '');
};

window.handleDrop = function(e, targetIndex, sheetName) {
    if (!window.isAdminActionsEnabled) return;
    e.preventDefault();
    e.stopPropagation();
    
    let row = $(e.target).closest('.drag-handle-row');
    if (row.length) row.css('border-top', '');
    $('.drag-handle-row').css('opacity', '1');

    if (dragSourceIndex === -1 || dragSourceIndex === targetIndex) return;
    
    $('#loadingStatus').removeClass('d-none');
    $('#tableWrapper').addClass('d-none');

    postToGAS({
        action: "dragDropSheetRow",
        sheetName: sheetName,
        fromIndex: dragSourceIndex,
        toIndex: targetIndex
    }, function(res) {
        loadDataByHocPhan(sheetName);
    }, function() {
        alert("Lỗi khi kéo thả di chuyển!");
        loadDataByHocPhan(sheetName);
    });
};

// Cứu cánh hiệu ứng khi kéo thả thất bại
document.addEventListener("dragend", function(e) {
    $('.drag-handle-row').css('opacity', '1');
    $('.drag-handle-row').css('border-top', '');
});

// HÀM ĐIỀU KHIỂN THU GỌN / MỞ RỘNG (CHƯƠNG)
window.toggleChapter = function(chapterId, rowElement) {
    let chevronIcon = $(rowElement).find('.fa-chevron-down');
    let isExpanded = $(rowElement).hasClass('expanded');
    
    if (!isExpanded) {
        // Mở rộng Chương
        $(rowElement).addClass('expanded');
        chevronIcon.css('transform', 'rotate(0deg)');
        
        // Hiện các Bài thuộc chương này
        $(`.child-of-chapter-${chapterId}.is-lesson`).removeClass('d-none');
        $(`.child-of-chapter-${chapterId}.direct-chapter-child`).removeClass('d-none');
    } else {
        // Thu gọn Chương
        $(rowElement).removeClass('expanded');
        chevronIcon.css('transform', 'rotate(-90deg)');
        
        // Ẩn tất cả Bài và Nội dung bên trong Chương này
        $(`.child-of-chapter-${chapterId}`).addClass('d-none');
        
        // Trả các thẻ Bài về trạng thái thu gọn
        $(`.child-of-chapter-${chapterId}.is-lesson`).removeClass('expanded');
        $(`.child-of-chapter-${chapterId}.is-lesson .fa-chevron-down`).css('transform', 'rotate(-90deg)');
    }
};

// HÀM ĐIỀU KHIỂN THU GỌN / MỞ RỘNG (BÀI)
window.toggleLesson = function(chapterId, lessonId, rowElement) {
    let chevronIcon = $(rowElement).find('.fa-chevron-down');
    let isExpanded = $(rowElement).hasClass('expanded');
    
    // Chặn sự kiện click để không lan ngược ra ngoài
    if (event) event.stopPropagation();

    if (!isExpanded) {
        // Mở rộng Bài
        $(rowElement).addClass('expanded');
        chevronIcon.css('transform', 'rotate(0deg)');
        
        // Hiển thị nội dung của Bài này
        $(`.child-of-lesson-${chapterId}-${lessonId}`).removeClass('d-none');
    } else {
        // Thu gọn Bài
        $(rowElement).removeClass('expanded');
        chevronIcon.css('transform', 'rotate(-90deg)');
        
        // Ẩn nội dung của Bài này
        $(`.child-of-lesson-${chapterId}-${lessonId}`).addClass('d-none');
    }
};

// Hàm làm mới dữ liệu cho Thông báo và các Danh mục học phần
// Hàm làm mới dữ liệu cho Thông báo và các Danh mục học phần
function refreshCurrentCourseData() {
    if (!currentSheetName) {
        currentSheetName = 'Thông báo';
    }
    
    if (window.boNhoDemHocPhan && window.boNhoDemHocPhan[currentSheetName]) {
        delete window.boNhoDemHocPhan[currentSheetName];
        sessionStorage.setItem('boNhoDemHocPhan_Cache', JSON.stringify(window.boNhoDemHocPhan));
    }
    
    if (typeof fetchLearningDataFromServer === 'function') {
        fetchLearningDataFromServer();
    }
    loadDataByHocPhan(currentSheetName);
}

$(document).ready(function() {
    window.boNhoDemHocPhan = JSON.parse(sessionStorage.getItem('boNhoDemHocPhan_Cache')) || {};

    const originalAjax = $.ajax;
    $.ajax = function(settings) {
        if (settings && settings.url && settings.url.includes("action=getHocPhanData")) {
            let match = settings.url.match(/sheetName=([^&]+)/);
            let sheet = match ? decodeURIComponent(match[1]) : null;
            
            // BỘ LỌC 1: Chỉ nhả dữ liệu ra nếu nó thực sự là một Mảng (Array) hợp lệ
            if (sheet && window.boNhoDemHocPhan[sheet] && Array.isArray(window.boNhoDemHocPhan[sheet]) && typeof isAdmin !== 'undefined' && !isAdmin) {
                setTimeout(() => { if (settings.success) settings.success(window.boNhoDemHocPhan[sheet]); }, 10);
                return { done: function(cb){ cb(window.boNhoDemHocPhan[sheet]); return this; }, fail: function(){ return this; }, always: function(cb){ cb(); return this; } }; 
            }
            
            let oldSuccess = settings.success;
            settings.success = function(data) {
                if (sheet && Array.isArray(data)) {
                    window.boNhoDemHocPhan[sheet] = data;
                    try {
                        sessionStorage.setItem('boNhoDemHocPhan_Cache', JSON.stringify(window.boNhoDemHocPhan));
                    } catch(e) {}
                    
                    // CẬP NHẬT GIAO DIỆN TIẾN ĐỘ % NGAY LẬP TỨC
                    if (!$('#courseHubSection').hasClass('d-none')) {
                        if (typeof renderCourseHubCards === 'function') {
                            setTimeout(() => { renderCourseHubCards(); }, 50);
                        }
                    }
                }
                if (oldSuccess) oldSuccess(data);
            };
        }
        return originalAjax.apply(this, arguments);
    };

    function batDauTaiNgam() {
        if (typeof globalCategories !== 'undefined' && globalCategories.length > 0 && typeof isAdmin !== 'undefined' && !isAdmin) {
            
            let loadIndex = 0; // THÊM BIẾN NÀY: Chỉ tăng khi môn học thực sự cần tải
            
            globalCategories.forEach((sheetName) => {
                let lower = sheetName.toLowerCase();
                if (['thông báo', 'users', 'cauhinhhocky', 'mastertkb'].includes(lower)) return;

                // Chỉ tải nếu chưa có Cache
                if (window.boNhoDemHocPhan[sheetName] && Array.isArray(window.boNhoDemHocPhan[sheetName])) return;

                setTimeout(() => {
                    originalAjax({
                        url: SCRIPT_URL + "?action=getHocPhanData&sheetName=" + encodeURIComponent(sheetName),
                        method: "GET",
                        dataType: "json",
                        success: function(data) {
                            if(Array.isArray(data)) {
                                window.boNhoDemHocPhan[sheetName] = data; 
                                sessionStorage.setItem('boNhoDemHocPhan_Cache', JSON.stringify(window.boNhoDemHocPhan));
                            }
                        }
                    });
                }, loadIndex * 1500); // GIẢM XUỐNG 1.5s VÀ DÙNG loadIndex THAY VÌ index
                
                loadIndex++; // Đếm số lượng request thực tế
            });
        } else {
            setTimeout(batDauTaiNgam, 2000);
        }
    }
    setTimeout(batDauTaiNgam, 3000);
});

// Duyệt bài đăng cho Admin
// Duyệt bài đăng cho Admin (Hỗ trợ PENDING ở cả Cột A và Cột E)
window.approveCoursePost = function(rowIndex) {
    if (!confirm("Bạn có chắc muốn duyệt và hiển thị bài đăng này?")) return;
    let dataRow = window.currentSubjectData[rowIndex - 1];
    if (!dataRow) return;

    let origCol1 = String(dataRow[0] || '').trim();
    let origCol5 = String(dataRow[4] || '').trim();

    let hasPendingColA = origCol1.toLowerCase().includes('pending');
    let hasPendingColE = origCol5.toLowerCase().includes('pending');

    let newCol1 = hasPendingColA ? "NEW" : origCol1;
    let newCol5 = hasPendingColE
        ? origCol5.replace(/\[?\s*pending\s*\]?/gi, '').replace(/[\s,;|/\-]+/g, ' ').trim()
        : origCol5;

    postToGAS({
        action: "editSheetRow",
        sheetName: currentSheetName,
        rowIndex: rowIndex,
        col1: newCol1,
        col2: dataRow[1] || '',
        col3: dataRow[2] || '',
        col4: dataRow[3] || '',
        col5: newCol5,
        col6: dataRow[5] || '',
        col7: dataRow[6] || ''
    }, res => {
        alert("Duyệt bài thành công!");
        refreshCurrentCourseData();
    }, err => {
        alert("Lỗi kết nối máy chủ!");
    });
};

// 1. Mở rộng resetNavActive để quản lý trạng thái ẩn/hiện của #courseHubSection
const originalResetNavForHub = resetNavActive;

resetNavActive = function() {
    originalResetNavForHub();
    $('#btnNavHocPhanHub').removeClass('active');
    $('#courseHubSection').addClass('d-none');
};

// 2. Hàm lấy Icon và Mã học phần thông minh theo tên môn học
function getCourseHubMeta(courseName) {
    let lower = courseName.toLowerCase();
    let icon = 'fa-book-open';
    let code = 'APMA';

    if (lower.includes('hình học vi phân')) { icon = 'fa-bezier-curve'; code = 'MATH1417'; }
    else if (lower.includes('cấu trúc đại số')) { icon = 'fa-cubes'; code = 'APMA1803'; }
    else if (lower.includes('cấu trúc dữ liệu')) { icon = 'fa-diagram-project'; code = 'COMP1016'; }
    else if (lower.includes('hướng đối tượng')) { icon = 'fa-laptop-code'; code = 'COMP1017'; }
    else if (lower.includes('python')) { icon = 'fa-brands fa-python'; code = 'COMP1804'; }
    else if (lower.includes('độ đo và tích phân')) { icon = 'fa-square-root-variable'; code = 'MATH1413'; }
    else if (lower.includes('toán rời rạc')) { icon = 'fa-network-wired'; code = 'APMA1817'; }
    else if (lower.includes('phương trình vi phân')) { icon = 'fa-wave-square'; code = 'MATH1817'; }
    else if (lower.includes('trí tuệ nhân tạo')) { icon = 'fa-brain'; code = 'COMP1314'; }
    else if (lower.includes('hồ chí minh') ) { icon = 'fa-landmark'; code = 'POLI2005'; }
 else if (lower.includes('lịch sử đảng') ) { icon = 'fa-landmark'; code = 'POLI2006'; }

    else if (lower.includes('quốc phòng')) { icon = 'fa-shield-halved'; code = 'MILI'; }
    else if (lower.includes('năm 1')) { icon = 'fa-folder-tree'; code = 'YEAR 1'; }
    else if (lower === 'users') { icon = 'fa-users-gear'; code = 'ADMIN'; }
    else if (lower === 'cauhinhhocky') { icon = 'fa-calendar-check'; code = 'CONFIG'; }
     else if (lower.includes('giải tích hàm nhiều biến')) { icon = 'fa-cubes'; code = 'APMA1805'; }
	else if (lower.includes('không gian tuyến tính')) { icon = 'fa-cubes'; code = 'APMA1802'; }
else if (lower.includes('hình học cao cấp hai chiều và ba chiều')) { icon = 'fa-cubes'; code = 'APMA1807'; }
    return { icon, code };
}

// 3. Hàm mở giao diện Khung các Học phần khi nhấn vào mục "Học phần" trên Sidebar
window.openCourseHubView = function(element) {
    if (currentUser && currentUser.isGuest) {
        alert("Nội dung học phần bị khóa! Vui lòng đăng nhập Sinh viên để truy cập tài liệu môn học.");
        return;
    }

    document.title = "Danh mục Học phần | APMA K51 HCMUE";
    resetNavActive();
    $('#btnNavHocPhanHub').addClass('active');
    $('#courseHubSection').removeClass('d-none');

    if (typeof window.setDetailedView === 'function') {
        window.setDetailedView("Danh mục Học phần");
    }
    updateSystemUrl('view', 'hocphan');

    if (window.innerWidth < 992) {
        sidebar.classList.remove('show');
        overlay.classList.remove('show');
    }

    renderCourseHubCards();
};

// 4. Hàm vẽ các Khung Học Phần (Chia theo từng nhóm Học kỳ) có Tính toán Tiến độ %
window.renderCourseHubCards = function() {
    let container = $('#courseHubCardsContainer');
    if (!container.length) return;

    if (currentUser && currentUser.isGuest) {
        container.html(`
            <div class="text-center p-5 bg-white rounded-4 shadow-sm border">
                <i class="fa-solid fa-lock mb-3" style="font-size: 42px; color: #94a3b8;"></i>
                <h5 class="fw-bold text-dark">Nội dung Học phần bị khóa</h5>
                <p class="text-muted mb-3">Vui lòng đăng nhập tài khoản Sinh viên để xem toàn bộ học phần và tài liệu.</p>
                <button class="btn text-white fw-bold px-4" style="background: #0f4c81; border-radius: 50px;" onclick="window.location.href='login.html'">Đăng nhập ngay</button>
            </div>
        `);
        return;
    }

    const categoryGroups = {
        'Học kỳ 2 - Năm 2': ["Độ đo và tích phân", "Toán rời rạc", "Lập trình Python", "Phương trình vi phân và đạo hàm riêng", "Trí tuệ nhân tạo", "Lịch sử Đảng", "Quốc phòng An ninh"],
        'Học kỳ 1 - Năm 2': ['Hình học vi phân', 'Cấu trúc đại số', 'Cấu trúc dữ liệu', 'Lập trình hướng đối tượng', 'Tư tưởng Hồ Chí Minh'],
        'Tài liệu Năm 1': ['Năm 1', 'Giải tích hàm nhiều biến', 'Không gian tuyến tính', 'Hình học cao cấp hai chiều và ba chiều'],
        'Học phần & Quản trị Khác': []
    };

    let groupItems = {};
    for (const key in categoryGroups) { groupItems[key] = []; }

    let totalValidCourses = 0;

    (globalCategories || []).forEach((name) => {
        let lowerName = name.trim().toLowerCase();
        if (['thông báo', 'deadlines_admin', 'deadlines_status', 'tkb_admin', 'khaosat', 'weblinks_personal', 'registrationhistory', 'userregisteredcourses', 'mastertkb', 'personalfolders', 'datlichhen', 'learningdata', 'groupstudybooking', 'gpa_data', 'exercisequestions', 'sharecode', 'renluyen_data', 'grouplinks', 'exercise_status', , 'chathistory', 'mastertkbassignees', 'privatemessages', 'learningnotes'].includes(lowerName)) {
            return;
        }
        if ((lowerName === 'users' || lowerName === 'cauhinhhocky') && !isAdmin) return;

        totalValidCourses++;
        let matchedGroup = 'Học phần & Quản trị Khác';
        for (const [groupName, subjects] of Object.entries(categoryGroups)) {
            if (subjects.some(sub => sub.toLowerCase() === lowerName)) {
                matchedGroup = groupName;
                break;
            }
        }
        groupItems[matchedGroup].push(name);
    });

    $('#totalCoursesBadge').text(totalValidCourses);

    let fullHtml = '';
    for (const [groupName, courses] of Object.entries(groupItems)) {
        if (courses.length === 0) continue;

        fullHtml += `
        <div class="course-hub-group mb-4">
            <div class="hub-semester-header">
                <i class="fa-solid fa-layer-group"></i>
                <span>${groupName}</span>
                <span class="sem-badge">${courses.length} học phần</span>
            </div>
            <div class="course-hub-grid">`;

        courses.forEach(courseName => {
            let meta = getCourseHubMeta(courseName);
            let safeName = courseName.replace(/'/g, "\\'");
            
            // --- TÍNH TOÁN TIẾN ĐỘ ---
            let progressHtml = '';
            let courseData = (window.boNhoDemHocPhan && window.boNhoDemHocPhan[courseName]) ? window.boNhoDemHocPhan[courseName] : null;
            
            if (courseData && Array.isArray(courseData)) {
                let mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : 'guest';
                let stats = countCourseHubProgress(courseData, courseName, mssv);
                let totalLessons = stats.totalLessons;
                let learnedLessons = stats.learnedLessons;

                let percent = totalLessons > 0 ? Math.round((learnedLessons / totalLessons) * 100) : 0;
                progressHtml = `
                    <div class="mb-3 mt-1">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <span style="font-size: 11px; color: #64748b; font-weight: 600;"><i class="fa-solid fa-bars-progress me-1"></i>Đã học ${learnedLessons}/${totalLessons} bài</span>
                            <span style="font-size: 12px; color: #0f4c81; font-weight: 800;">${percent}%</span>
                        </div>
                        <div class="progress shadow-sm" style="height: 6px; border-radius: 10px; background-color: #e2e8f0; overflow: visible;">
                            <div class="progress-bar position-relative" role="progressbar" style="width: ${percent}%; background: linear-gradient(90deg, #10b981, #0f4c81); border-radius: 10px; transition: width 0.5s ease;">
                                <div style="position: absolute; right: -4px; top: -3px; width: 12px; height: 12px; background: #fff; border: 2px solid #0f4c81; border-radius: 50%;"></div>
                            </div>
                        </div>
                    </div>
                `;
            
            } else {
                progressHtml = `
                    <div class="mb-3 mt-1">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <span style="font-size: 11px; color: #94a3b8; font-weight: 600;"><i class="fa-solid fa-spinner fa-spin me-1"></i>Đang đồng bộ...</span>
                        </div>
                        <div class="progress shadow-sm" style="height: 6px; border-radius: 10px; background-color: #e2e8f0;">
                            <div class="progress-bar progress-bar-striped progress-bar-animated" role="progressbar" style="width: 100%; background-color: #cbd5e1; border-radius: 10px;"></div>
                        </div>
                    </div>
                `;
            }

            fullHtml += `
                <div class="course-hub-card" data-course-name="${courseName.toLowerCase()}" onclick="selectCourseFromHub('${safeName}')">
                    <div class="d-flex flex-column h-100">
                        <div class="hub-card-top">
                            <div class="hub-icon-box">
                                <i class="fa-solid ${meta.icon}"></i>
                            </div>
                            <span class="hub-course-code">${meta.code}</span>
                        </div>
                        <h5 class="hub-course-title flex-grow-1">${courseName}</h5>
                        ${progressHtml}
                        <div class="hub-card-footer">
                            <span>Mở toàn bộ nội dung</span>
                            <i class="fa-solid fa-arrow-right"></i>
                        </div>
                    </div>
                </div>`;
        });

        fullHtml += `
            </div>
        </div>`;
    }

    if (!fullHtml) {
        fullHtml = `<div class="text-center text-muted py-5"><i class="fa-solid fa-spinner fa-spin fs-2 mb-2"></i><br>Đang đồng bộ danh sách học phần...</div>`;
    }

    container.html(fullHtml);
    
    let kw = ($('#txtSearchCourseHub').val() || '').trim();
    if (kw !== '') filterCourseHubCards();
};

// 5. Hàm tìm kiếm nhanh học phần ngay tại màn hình Khung Học Phần
window.filterCourseHubCards = function() {
    let kw = ($('#txtSearchCourseHub').val() || '').toLowerCase().trim();
    $('.course-hub-group').each(function() {
        let hasVisible = false;
        $(this).find('.course-hub-card').each(function() {
            let name = $(this).attr('data-course-name') || '';
            if (name.includes(kw)) {
                $(this).removeClass('d-none');
                hasVisible = true;
            } else {
                $(this).addClass('d-none');
            }
        });
        if (hasVisible) $(this).removeClass('d-none');
        else $(this).addClass('d-none');
    });
};

// 6. Khi nhấn vào 1 Khung Học Phần -> Hiện toàn bộ nội dung học phần đó
window.selectCourseFromHub = function(courseName) {
    loadDataByHocPhan(courseName, null);
    $('#btnNavHocPhanHub').addClass('active');
    $('#btnBackToCourseHub').removeClass('d-none').addClass('d-inline-flex');
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

// 7. Đồng bộ tự động khi loadDataByHocPhan hoặc renderSidebarCategories được gọi
const originalRenderSidebarCategoriesHub = renderSidebarCategories;

renderSidebarCategories = function() {
    originalRenderSidebarCategoriesHub();
    renderCourseHubCards();
};

const originalLoadDataByHocPhanHub = loadDataByHocPhan;

loadDataByHocPhan = function(sheetName, element) {
    originalLoadDataByHocPhanHub(sheetName, element);
    if (sheetName && sheetName.toLowerCase() !== 'thông báo') {
        $('#btnNavHocPhanHub').addClass('active');
        $('#btnBackToCourseHub').removeClass('d-none').addClass('d-inline-flex');
    } else {
        $('#btnBackToCourseHub').addClass('d-none').removeClass('d-inline-flex');
    }
};

// Hàm sao chép nhanh Email Giảng viên trong danh mục học phần
window.copyInstructorEmail = function(email, btnElement) {
    if (!email) return;
    const cleanEmail = email.trim();

    const onCopySuccess = () => {
        if (btnElement) {
            const originalHTML = btnElement.innerHTML;
            btnElement.classList.remove('btn-outline-primary');
            btnElement.classList.add('btn-success', 'text-white');
            btnElement.innerHTML = '<i class="fa-solid fa-check"></i> Đã chép';

            setTimeout(() => {
                btnElement.classList.remove('btn-success', 'text-white');
                btnElement.classList.add('btn-outline-primary');
                btnElement.innerHTML = originalHTML;
            }, 2000);
        }
        // Tận dụng luôn hàm alert Toast có sẵn của hệ thống
        alert(`Đã sao chép email: ${cleanEmail}`);
    };

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(cleanEmail).then(onCopySuccess).catch(() => fallbackCopyText(cleanEmail, onCopySuccess));
    } else {
        fallbackCopyText(cleanEmail, onCopySuccess);
    }
};

function fallbackCopyText(text, callback) {
    const tempInput = document.createElement('input');
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    if (callback) callback();
}

// Hàm tự động bóc tách email trong chuỗi thông tin giảng viên và gắn nút Copy
function formatInstructorEmailWithCopy(rawHtml) {
    if (!rawHtml) return '';
    // Bỏ qua nếu đã có thẻ <a> để tránh trùng lặp
    const emailRegex = /(?<!mailto:|">|\w)([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)(?![^<]*<\/a>)/gi;
    return rawHtml.replace(emailRegex, (email) => {
        return `
            <span class="d-inline-flex align-items-center gap-2 flex-wrap">
                <a href="mailto:${email}" class="text-decoration-none fw-bold" style="color: #0f4c81;" title="Gửi email">${email}</a>
                <button type="button" 
                        class="btn btn-sm btn-outline-primary py-0 px-2 fw-bold shadow-sm" 
                        style="font-size: 12px; border-radius: 6px; transition: all 0.2s;" 
                        onclick="copyInstructorEmail('${email}', this)" 
                        title="Sao chép địa chỉ email">
                    <i class="fa-regular fa-copy"></i> 
                </button>
            </span>
        `;
    });
}

// =========================================================
// SINH VIÊN ĐĂNG / SỬA / XÓA BÀI TRONG HỌC PHẦN (CÓ TẢI FILE & CHỌN VỊ TRÍ)
// =========================================================
window.switchStuCourseTab = function(mode) {
    $('#stuCourseMode').val(mode);
    $('#stuTabLink, #stuTabFile').removeClass('active');

    if (mode === 'file') {
        $('#stuTabFile').addClass('active');
        $('#stuCourseLinkGroup').addClass('d-none');
        $('#stuCourseFileGroup').removeClass('d-none');
    } else {
        $('#stuTabLink').addClass('active');
        $('#stuCourseFileGroup').addClass('d-none');
        $('#stuCourseLinkGroup').removeClass('d-none');
    }
};

window.onStuCourseFileSelected = function(input) {
    let file = input.files && input.files[0];
    if (!file) return;
    if (!$('#stuCourseTitle').val().trim()) {
        $('#stuCourseTitle').val(file.name);
    }
    let sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    $('#stuCourseFileHint').html(`<i class="fa-solid fa-paperclip text-success me-1"></i>Đã chọn: <b>${file.name}</b> (${sizeMB} MB)`);
};

function populateStuCoursePositions() {
    let sel = $('#stuCoursePosition');
    let data = window.currentSubjectData || [];
    let html = `<option value="1">📌 Đầu danh sách học phần</option>`;

   data.forEach((row, idx) => {
        if (idx === 0) return;
        if (isCourseRowPending(row) && !isAdmin) return;
        let c1 = String(row[0] || '').trim();
        let c2 = String(row[1] || '').replace(/<[^>]*>?/gm, '').replace(/\[POSTER:.*?\]/g, '').trim();
        let c1Clean = c1.toLowerCase().replace(/\s+/g, '');

        if (/phần|chủđề|chương|bài/.test(c1Clean)) {
            let sheetRowIdx = idx + 1;
            let prefix = /phần/.test(c1Clean) ? '📂 ' : (/chương|chủđề/.test(c1Clean) ? '── 📁 ' : '──── 📄 ');
            let label = `${prefix}Dưới mục: ${c1} ${c2}`.trim();
            if (label.length > 75) label = label.substring(0, 75) + '...';
            html += `<option value="${sheetRowIdx}">${label}</option>`;
        }
    });

    html += `<option value="bottom">⬇️ Cuối danh sách học phần</option>`;
    sel.html(html);
}

window.openStudentCoursePostModal = function() {
    if (!currentUser || currentUser.isGuest) {
        alert("Vui lòng đăng nhập để đăng bài!");
        return;
    }
    $('#stuCourseEditRowIndex').val('');
    $('#stuCourseModalTitle').html('<i class="fa-solid fa-pen-nib me-2"></i>Đăng bài thảo luận (Chờ duyệt)');
    $('#btnSubmitStuCoursePost').html('<i class="fa-solid fa-paper-plane me-1"></i> Gửi phê duyệt');
    $('#stuCoursePosGroup').removeClass('d-none');

    populateStuCoursePositions();
    $('#stuCourseTitle, #stuCourseLink, #stuCourseNote, #stuCourseFile').val('');
    $('#stuCourseFileHint').text('Hỗ trợ: PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, Ảnh (Tối đa 15MB)');
    switchStuCourseTab('link');

    $('#studentCoursePostModal').modal('show');
    setTimeout(() => $('#stuCourseTitle').focus(), 300);
};

window.openEditStudentCoursePost = function(rowIndex) {
    let row = (window.currentSubjectData || [])[rowIndex];
    if (!row) return;

    let sheetRowIdx = rowIndex + 1;
    let rawTitle = String(row[1] || '').replace(/\[POSTER:.*?\]/g, '').trim();
    let rawUrl = String(row[2] || '').trim();
    let rawNote = String(row[3] || '').replace(/ĐĂNG=(?:\d{2}:\d{2}\s)?\d{2}\/\d{2}\/\d{4}/ig, '').trim();

    $('#stuCourseEditRowIndex').val(sheetRowIdx);
    $('#stuCourseModalTitle').html('<i class="fa-solid fa-pen-to-square me-2"></i>Chỉnh sửa bài chờ duyệt');
    $('#btnSubmitStuCoursePost').html('<i class="fa-solid fa-floppy-disk me-1"></i> Lưu chỉnh sửa');
    $('#stuCoursePosGroup').addClass('d-none'); // Khi sửa giữ nguyên vị trí dòng

    $('#stuCourseTitle').val(rawTitle);
    $('#stuCourseLink').val(rawUrl);
    $('#stuCourseNote').val(rawNote);
    $('#stuCourseFile').val('');
    $('#stuCourseFileHint').text('Chọn tệp mới nếu bạn muốn thay thế tệp/link cũ (Tối đa 15MB)');
    switchStuCourseTab('link');

    $('#studentCoursePostModal').modal('show');
};

window.submitStudentCoursePost = function() {
    if (!currentUser || currentUser.isGuest) return;

    let editRowIdx = $('#stuCourseEditRowIndex').val().trim();
    let mode = $('#stuCourseMode').val();
    let title = $('#stuCourseTitle').val().trim();
    let url = $('#stuCourseLink').val().trim();
    let note = $('#stuCourseNote').val().trim();
    let afterRowIndex = $('#stuCoursePosition').val();

    if (!title) { alert("Vui lòng nhập tiêu đề bài đăng!"); $('#stuCourseTitle').focus(); return; }

    let btn = $('#btnSubmitStuCoursePost');
    let oldHtml = btn.html();

    const sendRequest = function(extraFilePayload) {
        let payload = Object.assign({
            action: editRowIdx ? "editStudentCoursePost" : "submitStudentCoursePost",
            sheetName: currentSheetName,
            rowIndex: editRowIdx,
            afterRowIndex: afterRowIndex,
            mssv: currentUser.mssv,
            authorName: currentUser.name,
            mode: mode,
            title: title,
            url: url,
            note: note
        }, extraFilePayload || {});

        postToGAS(payload, function(res) {
            let data = typeof res === 'string' ? JSON.parse(res) : res;
            alert(data.message || "Thao tác thành công!");
            btn.html(oldHtml).prop('disabled', false);
            if (data.success) {
                $('#studentCoursePostModal').modal('hide');
                refreshCurrentCourseData();
            }
        }, function() {
            alert("Lỗi kết nối máy chủ!");
            btn.html(oldHtml).prop('disabled', false);
        });
    };

    if (mode === 'file') {
        let fileInput = document.getElementById('stuCourseFile');
        let file = fileInput && fileInput.files ? fileInput.files[0] : null;

        if (!file && !editRowIdx) {
            alert("Vui lòng chọn tệp tin cần tải lên!");
            return;
        }
        if (file) {
            if (file.size > 15 * 1024 * 1024) {
                alert("Tệp tin vượt quá 15MB. Vui lòng chọn tệp nhỏ hơn hoặc dán link Google Drive!");
                return;
            }
            btn.html('<i class="fa-solid fa-spinner fa-spin me-1"></i>Đang tải tệp lên...').prop('disabled', true);
            let reader = new FileReader();
            reader.onload = function(e) {
                sendRequest({
                    base64Data: e.target.result,
                    mimeType: file.type || "application/octet-stream",
                    fileName: file.name
                });
            };
            reader.readAsDataURL(file);
            return;
        }
    } else if (url && !url.match(/^https?:\/\//i)) {
        url = 'https://' + url;
    }

    btn.html('<i class="fa-solid fa-spinner fa-spin me-1"></i>Đang gửi...').prop('disabled', true);
    sendRequest({});
};

window.deleteStudentCoursePost = function(sheetRowIdx) {
    if (!confirm("Bạn có chắc chắn muốn xóa bài đăng chờ duyệt này?")) return;

    postToGAS({
        action: "deleteStudentCoursePost",
        sheetName: currentSheetName,
        rowIndex: sheetRowIdx,
        mssv: currentUser.mssv
    }, function(res) {
        let data = typeof res === 'string' ? JSON.parse(res) : res;
        alert(data.message || "Đã xóa!");
        if (data.success) refreshCurrentCourseData();
    }, function() {
        alert("Lỗi kết nối máy chủ!");
    });
};
