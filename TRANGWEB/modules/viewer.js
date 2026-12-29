// =========================================================================
// TRANGWEB/modules/viewer.js — TRÌNH XEM TÀI LIỆU IFRAME, LATEX VIEWER & RÀNG BUỘC TOÀN MÀN HÌNH
// =========================================================================

// Dọn dẹp iframe khi đóng để tránh rò rỉ bộ nhớ
$(document).ready(function() {
    $('#documentViewerModal').on('hidden.bs.modal', function () {
        $('#docViewerIframe').attr('src', '');
        
        // ĐÃ XÓA: Lệnh setDetailedView ở đây đã được xóa đi
        // để nhường cho hàm hidden.bs.modal tổng (ở bên dưới) xử lý,
        // nhằm chặn triệt để lỗi báo cáo đúp (Double-Ping) sinh ra rác lịch sử.
    });
});

let isEnforcedFullscreen = false;

let pendingUrlToOpen = "";

let allowLessonClose = false; // Biến cờ cho phép đóng bài học

// 1. Bảng 1: Cảnh báo khi bấm mở link ngoài (ChatGPT, Gemini...)
const linkWarningModalHtml = `
<div class="modal fade" id="linkWarningModal" data-bs-backdrop="static" data-bs-keyboard="false" tabindex="-1" style="z-index: 10600;">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 20px; overflow: hidden;">
            <div class="modal-header text-white" style="background-color: #f59e0b;">
                <h6 class="modal-title fw-bold text-uppercase"><i class="fa-solid fa-triangle-exclamation fa-fade me-2"></i>Cảnh Báo Chuyển Tab</h6>
            </div>
            <div class="modal-body p-4 text-center">
                <div class="mb-3">
                    <div class="mx-auto d-flex align-items-center justify-content-center rounded-circle" style="width: 70px; height: 70px; background-color: #fef3c7; color: #f59e0b; font-size: 32px;">
                        <i class="fa-solid fa-up-right-from-square"></i>
                    </div>
                </div>
                <h5 class="fw-bold mb-2 text-warning-emphasis" style="font-size: 18px;">Bạn sắp mở một liên kết ngoài!</h5>
                <p class="text-secondary mb-3" style="font-size: 15px; line-height: 1.6;">
                    Việc mở ChatGPT, Gemini hoặc liên kết khác sẽ chuyển bạn sang Tab mới. Bạn có chắc chắn muốn mở không?
                </p>
            </div>
            <div class="modal-footer border-0 d-flex justify-content-center gap-2 pb-4 bg-light">
                <button type="button" class="btn btn-light fw-bold px-4 py-2" style="border-radius: 50px; border: 1.5px solid #cbd5e1;" data-bs-dismiss="modal">Hủy, ở lại học</button>
                <button type="button" class="btn text-white fw-bold px-4 py-2" id="btnConfirmOpenLink" style="background-color: #f59e0b; border-radius: 50px; box-shadow: 0 4px 12px rgba(245, 158, 11, 0.25);">
                    <i class="fa-solid fa-check me-1"></i> Đồng ý mở
                </button>
            </div>
        </div>
    </div>
</div>`;

// 2. Bảng 2: Cảnh báo khi bấm nút X đóng bài học
const closeWarningModalHtml = `
<div class="modal fade" id="closeWarningModal" data-bs-backdrop="static" data-bs-keyboard="false" tabindex="-1" style="z-index: 10600;">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 20px; overflow: hidden;">
            <div class="modal-header text-white" style="background-color: #f59e0b;">
                <h6 class="modal-title fw-bold text-uppercase"><i class="fa-solid fa-triangle-exclamation fa-fade me-2"></i>Cảnh Báo Đóng Bài Học</h6>
            </div>
            <div class="modal-body p-4 text-center">
                <div class="mb-3">
                    <div class="mx-auto d-flex align-items-center justify-content-center rounded-circle" style="width: 70px; height: 70px; background-color: #fef3c7; color: #f59e0b; font-size: 32px;">
                        <i class="fa-solid fa-circle-xmark"></i>
                    </div>
                </div>
                <h5 class="fw-bold mb-2 text-warning-emphasis" style="font-size: 18px;">Bạn muốn kết thúc bài học?</h5>
                <p class="text-secondary mb-3" style="font-size: 15px; line-height: 1.6;">
                    Đồng hồ hẹn giờ vẫn đang chạy. Việc đóng tài liệu này sẽ làm gián đoạn quá trình học tập. Bạn có chắc chắn muốn đóng không?
                </p>
            </div>
            <div class="modal-footer border-0 d-flex justify-content-center gap-2 pb-4 bg-light">
                <button type="button" class="btn btn-light fw-bold px-4 py-2" style="border-radius: 50px; border: 1.5px solid #cbd5e1;" data-bs-dismiss="modal">Hủy, ở lại học</button>
                <button type="button" class="btn text-white fw-bold px-4 py-2" id="btnConfirmCloseLesson" style="background-color: #f59e0b; border-radius: 50px; box-shadow: 0 4px 12px rgba(245, 158, 11, 0.25);">
                    <i class="fa-solid fa-check me-1"></i> Đồng ý đóng
                </button>
            </div>
        </div>
    </div>
</div>`;

// 3. Bảng 3: Bắt quả tang khi lén sang tab khác và quay về
const returnStudyModalHtml = `
<div class="modal fade" id="returnStudyModal" data-bs-backdrop="static" data-bs-keyboard="false" tabindex="-1" style="z-index: 10605;">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 20px; overflow: hidden;">
            <div class="modal-header text-white" style="background-color: #e61d4a;">
                <h6 class="modal-title fw-bold text-uppercase"><i class="fa-solid fa-bell fa-shake me-2"></i>Hệ thống ghi nhận</h6>
            </div>
            <div class="modal-body p-4 text-center">
                <div class="mb-3">
                    <div class="mx-auto d-flex align-items-center justify-content-center rounded-circle" style="width: 70px; height: 70px; background-color: #fff1f2; color: #e61d4a; font-size: 32px;">
                        <i class="fa-solid fa-person-walking-arrow-right"></i>
                    </div>
                </div>
                <h5 class="fw-bold mb-2 text-danger" style="font-size: 18px;">Bạn vừa rời khỏi bài học!</h5>
                <p class="text-secondary mb-3" style="font-size: 15px; line-height: 1.6;">
                    Hệ thống nhận thấy bạn đã bấm sang mục khác. Vui lòng nhấn xác nhận để bung toàn màn hình và tiếp tục học tập.
                </p>
            </div>
           <div class="modal-footer border-0 d-flex justify-content-center gap-2 pb-4 bg-light flex-wrap">
   <button type="button" class="btn btn-light fw-bold px-4 py-2" style="border-radius: 50px; border: 1.5px solid #cbd5e1;" id="btnCancelStudy">Kết thúc bài </button>
    <!-- Lựa chọn mới: Thoát tạm thời -->
    <button type="button" class="btn btn-warning fw-bold px-4 py-2 text-dark" id="btnTempExitFullscreen" style="border-radius: 50px; box-shadow: 0 4px 12px rgba(245, 158, 11, 0.25);">
        <i class="fa-solid fa-compress me-1"></i> Thoát tạm thời
    </button>

    <button type="button" class="btn text-white fw-bold px-4 py-2" id="btnResumeStudy" style="background-color: #0f4c81; border-radius: 50px; box-shadow: 0 4px 12px rgba(15, 76, 129, 0.25);">
        <i class="fa-solid fa-expand me-1"></i> Tiếp tục học
    </button>
</div>
        </div>
    </div>
</div>`;

$('body').append(linkWarningModalHtml).append(closeWarningModalHtml).append(returnStudyModalHtml);

// 4. Hàm tiện ích Toàn Màn Hình
function isTimerActive() {
    let targetStr = localStorage.getItem('user_countdown_target');
    return targetStr && parseInt(targetStr) > Date.now();
}

function enterFullScreen() {
    let elem = document.documentElement;
    if (elem.requestFullscreen) { elem.requestFullscreen().catch(e => {}); } 
    else if (elem.webkitRequestFullscreen) { elem.webkitRequestFullscreen().catch(e => {}); }
}

function exitFullScreen() {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) { document.exitFullscreen().catch(e => {}); } 
        else if (document.webkitExitFullscreen) { document.webkitExitFullscreen().catch(e => {}); }
    }
}

$(document).ready(function() {
    // --- NÚT ĐỒNG Ý MỞ LINK CHATGPT/GEMINI ---
    $('#btnConfirmOpenLink').on('click', function() {
        $('#linkWarningModal').modal('hide');
        if (pendingUrlToOpen) {
            window.open(pendingUrlToOpen, '_blank');
            pendingUrlToOpen = "";
        }
    });

    // --- NÚT ĐỒNG Ý ĐÓNG BÀI HỌC (KHI BẤM NÚT X) ---
    $('#btnConfirmCloseLesson').on('click', function() {
        $('#closeWarningModal').modal('hide');
        allowLessonClose = true; // Mở khóa cho phép đóng Iframe
        $('#documentViewerModal').modal('hide'); // Đóng iframe bài học thành công
    });

    // --- NÚT QUAY LẠI HỌC (BUNG FULL MÀN HÌNH SAU KHI LÉN CHUYỂN TAB) ---
    $('#btnResumeStudy').on('click', function() {
        $('#returnStudyModal').modal('hide');
        enterFullScreen();
    });

    // --- NÚT KẾT THÚC BÀI HỌC (KHI BỊ BẮT QUẢ TANG MẤT TẬP TRUNG) ---
    $('#btnCancelStudy').on('click', function() {
        $('#returnStudyModal').modal('hide');
        isEnforcedFullscreen = false;
        exitFullScreen();
        
        allowLessonClose = true; // Cho phép đóng iframe
        $('#documentViewerModal').modal('hide'); 
    });
// --- NÚT THOÁT TẠM THỜI (VẪN HỌC Ở CHẾ ĐỘ CỬA SỔ) ---
    $('#btnTempExitFullscreen').on('click', function() {
        // Chỉ đóng bảng cảnh báo, không kích hoạt lại Fullscreen
        $('#returnStudyModal').modal('hide');
        
        // Tắt âm thanh cảnh báo (nếu có đang phát lỡ dở)
        if (typeof warningExitSound !== 'undefined') {
            warningExitSound.pause();
            warningExitSound.currentTime = 0;
        }

        // LƯU Ý BÍ QUYẾT: KHÔNG gán isEnforcedFullscreen = false
        // Nhờ vậy hệ thống vẫn giám sát, nếu sinh viên ấn chuyển sang Tab khác 
        // rồi quay lại Web, hệ thống vẫn sẽ hiện lại bảng cảnh báo này!
    });
    // ========================================================
    // ĐÁNH CHẶN NÚT ĐÓNG IFRAME (NÚT X HOẶC CLICK RA NGOÀI)
    // ========================================================
    $('#documentViewerModal').on('hide.bs.modal', function (e) {
        // Nếu hẹn giờ đang chạy và Cờ cho phép đóng chưa mở -> Chặn lệnh đóng!
        if (isEnforcedFullscreen && isTimerActive() && !allowLessonClose) {
            e.preventDefault(); // Lệnh này chặn Iframe không bị đóng
            $('#closeWarningModal').modal('show'); // Đẩy bảng cảnh báo Vàng lên
        }
    });

    // Khi iframe đã đóng thực sự thành công
    $('#documentViewerModal').on('hidden.bs.modal', function () {
        isEnforcedFullscreen = false;
        allowLessonClose = false; // Khóa lại cho lần sau
        exitFullScreen();
    });

    // 6. ĐÁNH CHẶN CLICK VÀO LINK CHATGPT, GEMINI
   $('#documentViewerModal').on('click', 'a[target="_blank"], button#btnOpenInNewTab', function(e) {
        if (isEnforcedFullscreen && isTimerActive()) {
            e.preventDefault(); // Chặn tức thì
            
            let url = $(this).attr('href');
            if ($(this).attr('id') === 'btnOpenInNewTab') {
                url = $('#docViewerIframe').attr('src');
            }
            
            if (url && url !== '#') {
                pendingUrlToOpen = url;
                $('#linkWarningModal').modal('show'); 
            }
        }
    });
    
    // 7. ĐÁNH CHẶN CLICK CHUYỂN MENU BÊN TRONG WEB
$(document).on('click', 'a, button, .btn-course', function(e) {
        if (isEnforcedFullscreen && isTimerActive()) {
            // FIX LỖI: Bổ sung "#sidebarCodeViewerModal" vào danh sách "Vùng an toàn" để không bị cảnh báo
            if ($(this).closest('#documentViewerModal, #linkWarningModal, #closeWarningModal, #returnStudyModal, #sidebarCodeViewerModal').length > 0) return; 

            e.preventDefault();
            e.stopImmediatePropagation();
            $('#returnStudyModal').modal('show'); // Hiện bảng bắt quay lại
            return false;
        }
    });
});

// 8. XỬ LÝ KHI SINH VIÊN LÉN SANG TAB TRÌNH DUYỆT KHÁC
document.addEventListener("visibilitychange", function() {
    if (!isEnforcedFullscreen || !isTimerActive()) return;

    if (document.hidden) {
        // Rời tab -> Trình duyệt tự tắt Full màn hình, ta cắm cờ
        exitFullScreen();
        localStorage.setItem('tab_switched_during_study', 'true');
        
        // Phát một tiếng "Bíp" duy nhất để nhắc nhở
        if (typeof warningExitSound !== 'undefined') {
            warningExitSound.currentTime = 0; // Trả nhạc về đầu
            warningExitSound.play().catch(err => console.log("Lỗi phát âm thanh:", err));
        }

    } else {
        // Quay lại tab -> Hiện bảng bắt nhấn nút để bung toàn màn hình
        if (localStorage.getItem('tab_switched_during_study') === 'true') {
            localStorage.removeItem('tab_switched_during_study');
            
            // Đảm bảo chắc chắn tắt mọi âm thanh đang phát lỡ dở
            if (typeof warningExitSound !== 'undefined') {
                warningExitSound.pause();
                warningExitSound.currentTime = 0;
            }

            setTimeout(() => {
                $('#returnStudyModal').modal('show');
            }, 300);
        }
    }
});

// 9. GỠ BỎ MỌI RÀNG BUỘC KHI TẮT HẸN GIỜ BẰNG TAY HOẶC HẾT GIỜ
if (typeof window.cancelUserCountdown !== 'undefined') {
    const originalCancelUserCountdown = window.cancelUserCountdown;
    window.cancelUserCountdown = function() {
        originalCancelUserCountdown();
        
        isEnforcedFullscreen = false;
        allowLessonClose = true; // Mở khóa
        
        exitFullScreen();
        $('#returnStudyModal').modal('hide');
        $('#linkWarningModal').modal('hide');
        $('#closeWarningModal').modal('hide');
    };
}

// Khai báo biến âm thanh (link âm thanh chuông báo chuẩn, nhẹ nhàng)
let alarmSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');

alarmSound.loop = true; // Cho phép chuông reo liên tục đến khi sinh viên tắt

function triggerTimeUpAlert() {
    let timerModalElement = document.getElementById('timerExpiredModal');
    if (timerModalElement) {
        let timerModal = new bootstrap.Modal(timerModalElement);
        timerModal.show();
        
        // Bật chuông báo thức khi hiện bảng (có catch lỗi nếu trình duyệt chặn tự động phát âm)
        alarmSound.play().catch(function(e) {
            console.log("Trình duyệt chặn tự động phát âm thanh. Hãy tương tác với trang web trước.");
        });
    }
}

// Hàm được gọi khi nhấn nút "Đã rõ" để tắt nhạc báo thức
function stopAlarmSound() {
    alarmSound.pause();
    alarmSound.currentTime = 0; // Đưa bản nhạc về lại thời gian đầu
}

window.toggleIframeSidebar = function() {
    let sidebar = $('#iframeSidebar');
    if (sidebar.hasClass('d-none')) {
        sidebar.removeClass('d-none').addClass('d-flex');
        
        // Khởi tạo TinyMCE tối giản
        if (!tinymce.get('sidebarNoteEditor')) {
            tinymce.init({
                selector: '#sidebarNoteEditor',
                height: 400, // <--- SỬA '100%' THÀNH 400 CỐ ĐỊNH Ở ĐÂY
                menubar: false,
                statusbar: false, 
                plugins: 'lists link textcolor colorpicker',
                toolbar: 'bold italic underline | forecolor backcolor | bullist numlist',
                branding: false,
                setup: function (editor) {
                    editor.on('change', function () {
                        editor.save();
                    });
                }
            });
        }
        
        if (typeof loadSidebarCodeSnippets === 'function') loadSidebarCodeSnippets();
        
    } else {
        sidebar.removeClass('d-flex').addClass('d-none');
    }
};

// Hàm mở file HTML trực tiếp thay vì Modal
window.openCustomHtml = function(fileUrl, title) {
    // 1. Giấu bảng bài học đi
    $('#courseSection').addClass('d-none');
    
    // 2. Hiện khung chứa HTML
    $('#customHtmlSection').removeClass('d-none');
    $('#customHtmlTitle').html(`<i class="fa-solid fa-file-code me-2"></i> ${title}`);
    
    // 3. Xử lý đường dẫn tiếng Việt an toàn cho GitHub
    let safeFileUrl = fileUrl.trim().split('/').map(part => encodeURIComponent(part)).join('/');
    
    // 4. Tạo Iframe (chiều cao động theo khung hình) và gắn sự kiện tải xong
    $('#customHtmlContent').html(`
        <iframe id="iframeCustomDoc" 
                src="${safeFileUrl}" 
                style="width: 100%; height: 75vh; border: none; border-radius: 8px;" 
                allowfullscreen>
        </iframe>
    `);
    
    // 5. Cấp cứu dữ liệu Đăng nhập (Truyền tài khoản từ web mẹ xuống web con)
    let iframeEl = document.getElementById('iframeCustomDoc');
    iframeEl.onload = function() {
        try {
            // Khi iframe tải xong, truyền biến currentUser (nếu có) xuống cho iframe
            if (typeof currentUser !== 'undefined' && currentUser) {
                // Set localStorage dùng chung cùng tên miền (phòng hờ)
                iframeEl.contentWindow.localStorage.setItem('currentUser', JSON.stringify(currentUser));
                
                // Cố gắng gọi hàm refresh hoặc login tự động bên trong iframe (nếu có)
                if (typeof iframeEl.contentWindow.autoLoginFromParent === 'function') {
                    iframeEl.contentWindow.autoLoginFromParent(currentUser);
                }
            }
        } catch(e) {
            console.log("Cảnh báo: Iframe chặn giao tiếp DOM chéo (do khác domain hoặc chạy local).", e);
        }
    };
};

window.lastActiveSectionBeforeDirectWeb = null;

window.openDirectWeb = function(safeFileUrl, title, sheetName, stableKey) {
    // 1. Nếu đồng hồ đếm ngược đang chạy thì chuyển sang dùng Modal Iframe
    if (typeof isTimerActive === 'function' && isTimerActive()) {
        if (window.innerWidth < 992) { 
            $('#sidebarMenu').removeClass('show'); 
            $('#sidebarOverlay').removeClass('show'); 
        }
        if (typeof openDocumentViewer === 'function') {
            openDocumentViewer(safeFileUrl, title, sheetName, stableKey); 
            return; 
        }
    }

   // 2. Tự động lưu tiến độ Đang học lên cả trình duyệt và Google Sheets
    if (sheetName && stableKey) {
        autoMarkLessonInProgress(sheetName, stableKey);
    }

    // 3. Ghi nhớ section nào đang mở (Tiện ích, Học phần, Thông báo...) trước khi ẩn
    const sectionIds = [
        '#shareCodeSection', '#courseSection', '#courseHubSection', 
        '#tongHopSection', '#qaSection', '#tkbSection', 
        '#gpaSection', '#renLuyenSection', '#profileSection', '#datLichSection'
    ];
    window.lastActiveSectionBeforeDirectWeb = sectionIds.find(id => $(id).length && !$(id).hasClass('d-none')) || '#shareCodeSection';

    // 4. GHI NHẬN LỊCH SỬ TRUY CẬP (BỔ SUNG MỚI)
    if (typeof window.setDetailedView === 'function') {
        if (window.lastActiveSectionBeforeDirectWeb === '#shareCodeSection') {
            window.setDetailedView(`Tiện ích - ${title}`);
        } else if (typeof currentSheetName !== 'undefined' && currentSheetName !== "") {
            window.setDetailedView(`${currentSheetName} - ${title}`);
        } else {
            window.setDetailedView(title);
        }
    }

    // 5. Ẩn thanh điều hướng và section hiện tại
    $('#sidebarMenu').addClass('d-none');
    $(window.lastActiveSectionBeforeDirectWeb).addClass('d-none');
    
    let fullScreenContainer = $('#customHtmlSection');
    
    // 5. Bung toàn màn hình cho khung chứa trang web nhúng
    fullScreenContainer.removeClass('d-none').css({
        'position': 'fixed',
        'top': '0',
        'left': '0',
        'width': '100vw',
        'height': '100vh',
        'z-index': '9999',
        'background': '#ffffff',
        'padding': '0',
        'margin': '0',
        'display': 'flex',
        'flex-direction': 'column' 
    });
    
    let headerEl = fullScreenContainer.find('header.top-header');
    headerEl.removeClass('d-none mb-4').css({
        'display': 'flex',
        'align-items': 'center',
        'justify-content': 'flex-start',
        'gap': '15px',
        'padding': '0 20px',
        'background-color': '#0f4c81', 
        'color': '#ffffff',
        'height': '46px',        
        'flex-shrink': '0',      
        'width': '100%',
        'border': 'none',        
        'border-radius': '0',
        'box-shadow': '0 2px 5px rgba(0,0,0,0.1)',
        'margin': '0'
    }).html(`
        <button type="button" onclick="backToCourseTable()" class="btn btn-light fw-bold shadow-sm d-flex align-items-center gap-2" style="border-radius: 50px; padding: 4px 14px; font-size: 13px; border: none; background: #ffffff; color: #0f4c81; cursor: pointer;">
            <i class="fa-solid fa-arrow-left"></i> Trở lại
        </button>
        <h6 class="m-0 fw-bold text-white text-truncate" style="font-size: 14px; letter-spacing: 0.5px;">
            <i class="fa-solid fa-globe me-2"></i>${title}
        </h6>
    `);

    $('#customHtmlContent').removeClass('bg-white rounded border shadow-sm p-3 p-md-4').css({
        'flex-grow': '1',        
        'width': '100%',
        'max-width': 'none',
        'padding': '0',
        'margin': '0',
        'border': 'none',
        'border-radius': '0',
        'box-shadow': 'none',
        'background': '#ffffff',
        'box-sizing': 'border-box'
    }).html(`
        <iframe src="${safeFileUrl}" 
                style="width: 100%; height: 100%; border: none; display: block; margin: 0; padding: 0; background: #ffffff;" 
                allowfullscreen>
        </iframe>
    `);

    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.backToCourseTable = function() {
    let fullScreenContainer = $('#customHtmlSection');
    fullScreenContainer.addClass('d-none').attr('style', '');
    fullScreenContainer.find('header.top-header').attr('style', '').html('').addClass('mb-4');
    $('#customHtmlContent').attr('style', '').addClass('bg-white rounded border shadow-sm p-3 p-md-4').html('');
    
    // Khôi phục lại thanh điều hướng và đúng section đã mở trước đó (VD: #shareCodeSection)
    $('#sidebarMenu').removeClass('d-none');
    let targetSection = window.lastActiveSectionBeforeDirectWeb || '#shareCodeSection';
    $(targetSection).removeClass('d-none');

    // KHÔI PHỤC LẠI LỊCH SỬ TRUY CẬP KHI BẤM TRỞ LẠI (BỔ SUNG MỚI)
    if (typeof window.setDetailedView === 'function') {
        if (targetSection === '#shareCodeSection') {
            window.setDetailedView("Tiện ích");
        } else if (typeof currentSheetName !== 'undefined' && currentSheetName !== "") {
            window.setDetailedView(currentSheetName);
        }
    }
};

// ĐẶT ĐOẠN CODE NÀY Ở DƯỚI CÙNG CỦA FILE main.js
window.openDocumentViewer = function(url, title, sheetName, stableKey) {
    let currentProgVal = 'white';
    if (sheetName && stableKey) {
        currentProgVal = autoMarkLessonInProgress(sheetName, stableKey);
    }
if (url.includes('test.upcoder.xyz') || url.includes('upcoder.xyz')) {
        window.open(url, '_blank');
        return; 
    }

    let urlLower = (url || "").toLowerCase();
    let titleLower = (title || "").toLowerCase();
    let isMobileView = window.innerWidth < 992;
    
    // NHẬN DIỆN FILE WORD / DOCS
    let isDocOrWord = urlLower.includes('docs.google.com/document') || 
                      urlLower.includes('docs.google.com/word') ||
                      urlLower.includes('word-edit.officeapps.live.com') ||
                      /\.docx?(?:[?#]|$)/.test(urlLower) || 
                      /\.docx?/.test(titleLower) ||
                      titleLower.includes('word') || 
                      titleLower.includes('doc');
    
    // 1. NẾU LÀ ĐIỆN THOẠI VÀ LÀ FILE WORD -> TỰ ĐỘNG MỞ TAB MỚI
    if (isDocOrWord && isMobileView) {
        let a = document.createElement('a');
        a.href = url; a.target = '_blank';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        return; 
    }

    // =====================================
    // 2. XỬ LÝ IFRAME CHO MÁY TÍNH VÀ CÁC FILE KHÁC TRÊN ĐIỆN THOẠI
    // =====================================
    let embedUrl = url;
    if (url.includes('drive.google.com/file/d/')) {
        embedUrl = url.replace(/\/view.*$/, '/preview');
    } else if (url.includes('youtube.com') || url.includes('youtu.be')) {
        let videoId = "";
        if (url.includes('youtu.be/')) videoId = url.split('youtu.be/')[1].split('?')[0].split('&')[0];
        else if (url.includes('youtube.com/shorts/')) videoId = url.split('youtube.com/shorts/')[1].split('?')[0].split('&')[0];
        else if (url.includes('youtube.com/watch')) {
            try { let urlObj = new URL(url); videoId = urlObj.searchParams.get('v'); }
            catch(e) { let match = url.match(/v=([^&]+)/); if (match) videoId = match[1]; }
        }
        if (videoId) {
            let currentOrigin = window.location.origin !== "null" ? window.location.origin : "";
            embedUrl = `https://www.youtube.com/embed/${videoId}?enablejsapi=1${currentOrigin ? '&origin=' + encodeURIComponent(currentOrigin) : ''}`;
        }
    }
    
    let cleanTitle = $('<div>').html(title).text();
    $('#docViewerTitle').html(`<i class="fa-solid fa-file-lines me-2"></i> ${cleanTitle || 'Xem tài liệu'}`);
    
    // LẤY MSSV KIỂM TRA ADMIN
    let actualMssv = "";
    if (typeof window.isImpersonating !== 'undefined' && window.isImpersonating && window.realAdminMssv) {
        actualMssv = String(window.realAdminMssv).replace(/\./g, "");
    } else if (typeof currentUser !== 'undefined' && currentUser && currentUser.mssv) {
        actualMssv = String(currentUser.mssv).replace(/\./g, "");
    }
    let isSpecificAdmin = (actualMssv === "5101108008");
    
    let btnNewTab = $('#btnOpenInNewTab');
   
    // QUẢN LÝ NÚT MỞ TAB MỚI: CHỈ HIỆN CHO ADMIN
    if (isSpecificAdmin) {
        let btnText = isMobileView ? '<i class="fa-solid fa-arrow-up-right-from-square"></i>' : '<i class="fa-solid fa-arrow-up-right-from-square"></i> Mở tab mới';
        btnNewTab.removeClass('d-none')
                 .attr('style', 'display: inline-flex !important; border-radius: 6px; border-color: rgba(255,255,255,0.4); margin-left: 6px;')
                 .html(btnText)
                 .off('click.openTab')
                 .on('click.openTab', function() { window.open(url, '_blank'); });
    } else {
        btnNewTab.addClass('d-none')
                 .attr('style', 'display: none !important;')
                 .off('click.openTab');
    }
    
    // GẮN DỮ LIỆU SIDEBAR VÀ TỰ ĐỘNG CHUYỂN SANG ĐANG HỌC
    if (sheetName && stableKey) {
        $('#iframeSidebar').attr('data-sheet', sheetName).attr('data-key', stableKey);
        let mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : 'guest';

        $('#sidebarProgressSelect').val(currentProgVal).css('background-color', getProgressColor(currentProgVal));
        
        let noteData = JSON.parse(localStorage.getItem(`note_${mssv}_${sheetName}_${stableKey}`));
        let content = noteData && noteData.content ? noteData.content : '';
        if (tinymce.get('sidebarNoteEditor')) tinymce.get('sidebarNoteEditor').setContent(content);
        else $('#sidebarNoteEditor').val(content);
    } else {
        $('#iframeSidebar').removeAttr('data-sheet').removeAttr('data-key');
    }

    
    $('#docLoading').show();
    $('#docViewerIframe').attr('src', embedUrl);
    $('#documentViewerModal').modal('show');
    
    if (typeof isTimerActive === 'function' && isTimerActive()) {
        setTimeout(() => {
            isEnforcedFullscreen = true;
            allowLessonClose = false; 
        }, 150);
        if (typeof enterFullScreen === 'function') enterFullScreen();
    }
};

// Khởi tạo âm thanh thông báo ngắn (Thay thế đoạn cũ)
const warningExitSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2866/2866-preview.mp3');

// Chặn phím F11 khi đang có hẹn giờ và ép toàn màn hình
document.addEventListener('keydown', function(e) {
    if (e.key === 'F11') {
        if (isEnforcedFullscreen && isTimerActive()) {
            e.preventDefault(); // Chặn thoát toàn màn hình mặc định
            
            // Phát chuông cảnh báo
            warningExitSound.play().catch(err => console.log("Trình duyệt chặn phát âm thanh:", err));
            
            // Hiện bảng cảnh báo màu vàng
            $('#closeWarningModal').modal('show'); 
        }
    }
});

document.addEventListener('fullscreenchange', function(e) {
    // Nếu màn hình không còn ở chế độ fullscreen, mà hẹn giờ vẫn chạy và chưa ấn Đồng ý thoát
    if (!document.fullscreenElement && isEnforcedFullscreen && isTimerActive() && !allowLessonClose) {
        // Phát chuông
        warningExitSound.play().catch(err => console.log("Trình duyệt chặn phát âm thanh:", err));
        
        // Hiện bảng ép quay lại học tập (đã có sẵn trong hệ thống của bạn)
        $('#returnStudyModal').modal('show'); 
    }
});

window.addEventListener('beforeunload', function (e) {
    if (isTimerActive()) {
        // Hủy thao tác đóng tab và hiển thị cảnh báo
        e.preventDefault();
        e.returnValue = 'Đồng hồ hẹn giờ đang chạy. Bạn có chắc chắn muốn rời khỏi trang và gián đoạn quá trình học?';
        return e.returnValue;
    }
});

$(document).ready(function() {
$('#latexViewerModal').on('hide.bs.modal', function (e) {
        if (isEnforcedFullscreen && isTimerActive() && !allowLessonClose) {
            e.preventDefault(); // Chặn Iframe không bị đóng
            $('#closeWarningModal').modal('show'); // Chỉ hiện bảng VÀNG cảnh báo đóng
        }
    });

    $('#latexViewerModal').on('hidden.bs.modal', function () {
        isEnforcedFullscreen = false;
        allowLessonClose = false; 
        exitFullScreen();
    });

    // ========================================================
    // 2. ĐÁNH CHẶN CLICK VÀO LINK CHATGPT, GEMINI TRONG BẢNG LATEX
    // ========================================================
    $('#latexViewerModal').on('click', 'a[target="_blank"]', function(e) {
        if (isEnforcedFullscreen && isTimerActive()) {
            e.preventDefault(); // Chặn mở tab ngay lập tức
            
            let url = $(this).attr('href');
            if (url && url !== '#') {
                pendingUrlToOpen = url;
                $('#linkWarningModal').modal('show'); // Chỉ hiện bảng VÀNG cảnh báo link
            }
        }
    });

    // ========================================================
    // 3. ĐÁNH CHẶN CLICK CHUYỂN MENU NHƯNG TRỪ NÚT CÔNG CỤ (Sửa lại danh sách)
    // ========================================================
    $(document).off('click', 'a, button, .btn-course');
    $(document).on('click', 'a, button, .btn-course', function(e) {
        if (isEnforcedFullscreen && isTimerActive()) {
            // Bổ sung các Modal an toàn để không bị cảnh báo (Bao gồm Latex và các thẻ phụ khác)
            if ($(this).closest('#documentViewerModal, #latexViewerModal, #linkWarningModal, #closeWarningModal, #returnStudyModal, #sidebarCodeViewerModal, #courseQAModal, #splitLessonSelectModal').length > 0) return; 

            // Cho phép các nút có ID bắt đầu bằng btnQA_ được hoạt động
            if ($(this).attr('id') && $(this).attr('id').startsWith('btnQA_')) return;

            e.preventDefault();
            e.stopImmediatePropagation();
            $('#returnStudyModal').modal('show'); // Hiện bảng bắt quay lại
            return false;
        }
    });
});

window.currentLatexRowIndex = -1;

// 1. HÀM MỞ BẢNG XEM CHI TIẾT
window.openLatexContentViewer = function(rowIndex) {
    if (!window.currentSubjectData || !window.currentSubjectData[rowIndex]) return;
    
    window.currentLatexRowIndex = rowIndex;
    let row = window.currentSubjectData[rowIndex];
    let title = String(row[1] || 'Chi tiết nội dung').trim();
    let contentRaw = String(row[2] || '').trim();

    let contentDisplay = contentRaw;
    if (!/(<p>|<table>|<br>|<br\s*\/?>|<div>)/i.test(contentDisplay)) {
        contentDisplay = contentDisplay.replace(/\n/g, '<br>');
    }

    $('#latexViewMode').removeClass('d-none').html(contentDisplay);
    $('#latexEditMode').removeClass('d-flex').addClass('d-none');
    $('#latexViewerTitle').html(`<i class="fa-solid fa-file-signature me-2"></i> ${title}`);
    $('#latexEditTitleInput').val(title); 
    $('#latexEditTextarea').val(contentRaw); 
    
    if (typeof isAdmin !== 'undefined' && isAdmin) {
        $('#btnEditLatexModal').removeClass('d-none').html('<i class="fa-solid fa-pen me-1"></i> Sửa Nội Dung').removeClass('btn-secondary').addClass('btn-warning');
    } else {
        $('#btnEditLatexModal').addClass('d-none');
    }

    // Nạp Định Danh để Sidebar có thể lưu Tiến Độ và Note
    let rawLessonName = String(row[1] || row[0] || '').replace(/<[^>]*>?/gm, '').replace(/[^a-zA-Z0-9_]/g, '');
    let stableKey = rawLessonName ? rawLessonName : (rowIndex + 1);

    $('#latexSidebar').attr('data-sheet', currentSheetName).attr('data-key', stableKey);
    let mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : 'guest';
    
    // Khôi phục Tiến độ và Tự động chuyển sang Đang học (yellow) nếu chưa học
    // Khôi phục Tiến độ và Tự động chuyển sang Đang học (yellow) + lưu lên Sheet
    let progVal = autoMarkLessonInProgress(currentSheetName, stableKey);
    $('#latexProgressSelect').val(progVal).css('background-color', getProgressColor(progVal));
        
        // BẢO VỆ: Chỉ tự động chuyển sang "Đang học" nếu trạng thái thực sự là "Chưa học"
               
        $('#latexProgressSelect').val(progVal).css('background-color', getProgressColor(progVal));
    
    // Khôi phục Ghi chú
    let noteData = JSON.parse(localStorage.getItem(`note_${mssv}_${currentSheetName}_${stableKey}`));
    let content = noteData && noteData.content ? noteData.content : '';
    if (tinymce.get('latexNoteEditor')) {
        tinymce.get('latexNoteEditor').setContent(content);
    } else {
        $('#latexNoteEditor').val(content);
    }

    $('#latexViewerModal').modal('show');
    setTimeout(() => { applyKaTeX('latexViewMode'); }, 100);

    // Kích hoạt chống mất tập trung nếu đang hẹn giờ
    if (typeof isTimerActive === 'function' && isTimerActive()) {
        isEnforcedFullscreen = true;
        allowLessonClose = false; 
        if (typeof enterFullScreen === 'function') enterFullScreen();
    }
};

// 2. HÀM BẬT/TẮT CHẾ ĐỘ SỬA
window.toggleLatexEditMode = function() {
    let viewMode = $('#latexViewMode');
    let editMode = $('#latexEditMode');
    let btnEdit = $('#btnEditLatexModal');
    
    if (viewMode.hasClass('d-none')) {
        // Đang từ Sửa -> Quay về Xem
        viewMode.removeClass('d-none');
        editMode.removeClass('d-flex').addClass('d-none');
        btnEdit.html('<i class="fa-solid fa-pen me-1"></i> Sửa Nội Dung').removeClass('btn-secondary text-white').addClass('btn-warning text-dark');
    } else {
        // Đang từ Xem -> Chuyển sang Sửa
        viewMode.addClass('d-none');
        editMode.removeClass('d-none').addClass('d-flex');
        btnEdit.html('<i class="fa-solid fa-eye me-1"></i> Trở về Xem trước').removeClass('btn-warning text-dark').addClass('btn-secondary text-white');
        
        // KÍCH HOẠT RENDER XEM TRƯỚC NGAY LẬP TỨC CHO NỘI DUNG CŨ
        $('#latexEditTextarea').trigger('input');
    }
};

// 3. HÀM LƯU DỮ LIỆU ĐÃ SỬA VỀ GOOGLE SHEETS
window.saveLatexContent = function() {
    if (window.currentLatexRowIndex === -1) return;
    
    let rowIndex = window.currentLatexRowIndex;
    let rowData = window.currentSubjectData[rowIndex];
    let sheetRowIndexVar = rowIndex + 1; 

    // Lấy giá trị mới từ ô nhập
    let newTitle = $('#latexEditTitleInput').val().trim();
    let newContent = $('#latexEditTextarea').val().trim();
    
    if (!newTitle) {
        alert("Tiêu đề bài học không được để trống!");
        $('#latexEditTitleInput').focus();
        return;
    }

    let c1 = String(rowData[0] || '');
    let c2 = newTitle;   
    let c3 = newContent; 
    
    // --- XỬ LÝ CỘT 4 (GHI CHÚ): GIỮ NGÀY ĐĂNG VÀ CẬP NHẬT NGÀY UPDATE ---
    let c4 = String(rowData[3] || ''); 
    
    let now = new Date();
    let pad = (n) => String(n).padStart(2, '0');
    let dateOnlyStr = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    let dateTimeStr = `${pad(now.getHours())}:${pad(now.getMinutes())} ${dateOnlyStr}`;
    
    // Xóa chuỗi UPDATE cũ (nếu có) để thay bằng chuỗi mới
    c4 = c4.replace(/UPDATE=(?:\d{2}:\d{2}\s)?\d{2}\/\d{2}\/\d{4}/ig, '').trim();
    
    // Nối chuỗi UPDATE mới vào sau
    if (c4 !== '') {
        c4 = c4 + ` UPDATE=${dateTimeStr}`;
    } else {
        c4 = `UPDATE=${dateTimeStr}`;
    }
    
    // Phục hồi nguyên vẹn các cột dư còn lại
    let c5 = String(rowData[4] || '');
    let c6 = String(rowData[5] || '');
    let c7 = String(rowData[6] || '');

    let btnSave = $('#btnSaveLatexModal');
    let oldText = btnSave.html();
    btnSave.html('<i class="fa-solid fa-spinner fa-spin me-1"></i> Đang lưu...').prop('disabled', true);

    postToGAS({
        action: "editSheetRow",
        sheetName: currentSheetName,
        rowIndex: sheetRowIndexVar,
        col1: c1, col2: c2, col3: c3, col4: c4, col5: c5, col6: c6, col7: c7
    }, function(res) {
        alert("Lưu thay đổi thành công!");
        btnSave.html(oldText).prop('disabled', false);
        
        // 1. Cập nhật dữ liệu ngay vào RAM nội bộ
        window.currentSubjectData[rowIndex][1] = c2;
        window.currentSubjectData[rowIndex][2] = c3;
        window.currentSubjectData[rowIndex][3] = c4;
        
        // 2. Cập nhật giao diện Modal
        $('#latexViewerTitle').html(`<i class="fa-solid fa-file-signature me-2"></i> ${c2}`);
        
        let contentDisplay = c3;
        if (!/(<p>|<table>|<br>|<br\s*\/?>|<div>)/i.test(contentDisplay)) {
            contentDisplay = contentDisplay.replace(/\n/g, '<br>');
        }
        $('#latexViewMode').html(contentDisplay);
        applyKaTeX('latexViewMode');
        
        toggleLatexEditMode(); // Trở về chế độ xem
        
        // 3. Tải lại bảng bên dưới để giao diện bên ngoài nhận luôn ngày Update
        loadDataByHocPhan(currentSheetName);
        
    }, function() {
        alert("Lỗi kết nối máy chủ! Vui lòng thử lại.");
        btnSave.html(oldText).prop('disabled', false);
    });
};

// --- SỰ KIỆN: RENDER XEM TRƯỚC THỜI GIAN THỰC TRONG QUÁ TRÌNH GÕ ---
$(document).on('input', '#latexEditTextarea', function() {
    let rawContent = $(this).val();
    
    if (!rawContent.trim()) {
        $('#latexEditPreviewArea').html('<span class="text-muted">Nhập nội dung để xem trước...</span>');
        return;
    }

    let htmlContent = rawContent;
    
    // 1. Tự động làm sạch các dấu nháy và dấu gạch chéo dư thừa
    htmlContent = htmlContent.replace(/\\"/g, '"').replace(/\\'/g, "'");

    // 2. Chuyển đổi THẺ HÌNH ẢNH TRƯỚC (Bao trọn các dạng có và không có kích thước)
    // Dạng [IMG=50%]url[/IMG] hoặc [IMG=200px]url[/IMG]
    htmlContent = htmlContent.replace(/\[IMG=(.*?)\](.*?)\[\/IMG\]/gi, function(match, size, url) {
        return `<div class="text-center my-3"><a href="${url.trim()}" target="_blank"><img src="${url.trim()}" style="width: ${size}; max-width: 100%; border-radius: 8px;"></a></div>`;
    });
    
    // Dạng cơ bản [IMG]url[/IMG]
    htmlContent = htmlContent.replace(/\[IMG\](.*?)\[\/IMG\]/gi, function(match, url) {
        return `<div class="text-center my-3"><a href="${url.trim()}" target="_blank"><img src="${url.trim()}" style="max-width: 100%; border-radius: 8px;"></a></div>`;
    });

    // 3. Xuống dòng tự động nếu văn bản thuần (Không chứa thẻ HTML cấu trúc khối)
    if (!/(<p>|<table>|<br>|<br\s*\/?>|<div>)/i.test(htmlContent)) {
        htmlContent = htmlContent.replace(/\n/g, '<br>');
    }
    
    // 4. Đổ Text vào khung Preview
    $('#latexEditPreviewArea').html(htmlContent);

    // 5. Gọi bộ thư viện KaTeX để vẽ công thức Toán
    if (window.renderMathInElement) {
        renderMathInElement(document.getElementById('latexEditPreviewArea'), {
            delimiters: [
                {left: '$$', right: '$$', display: true},
                {left: '$', right: '$', display: false},
                {left: '\\(', right: '\\)', display: false},
                {left: '\\[', right: '\\]', display: true}
            ],
            throwOnError: false,
            output: "html"
        });
    }
});

// --- FIX TRIỆT ĐỂ LỖI KHÓA Ô NHẬP LINK TINYMCE TRONG BOOTSTRAP 5 MODAL ---
document.addEventListener('focusin', function(e) {
    if (e.target.closest(".tox-tinymce, .tox-tinymce-aux, .moxman-window, .tam-assetmanager-root, #adminTableModal, #adminImageModal") !== null) {
        e.stopImmediatePropagation();
    }
}, true); // <-- Tham số 'true' (Capture) bắt sự kiện trước khi Bootstrap nhận được

// Hàm thực hiện chèn nội dung vào đúng vị trí con trỏ
function doInsertAdminContent(contentToInsert) {
    let textarea = document.getElementById('latexEditTextarea');
    let startPos = textarea.selectionStart;
    let endPos = textarea.selectionEnd;
    let textBefore = textarea.value.substring(0, startPos);
    let textAfter = textarea.value.substring(endPos, textarea.value.length);
    
    textarea.value = textBefore + contentToInsert + textAfter;
    textarea.selectionStart = textarea.selectionEnd = startPos + contentToInsert.length;
    
    // Ép render lại khung Xem trước (Preview) ngay lập tức
    $('#latexEditTextarea').trigger('input');
    textarea.focus();
}

function insertAdminTemplate(type) {
    if (type === 'question') {
        let content = '<div style="border-left: 5px solid #0f4c81; background-color: #f8f9fa; padding: 20px; border-radius: 6px; margin-bottom: 20px; box-shadow: 0 2px 5px rgba(0,0,0,0.02);"><div style="background-color: #0f4c81; color: #ffffff; display: inline-block; padding: 6px 20px; border-radius: 20px; font-weight: bold; font-size: 0.95em; margin-bottom: 15px; letter-spacing: 0.5px;">Bài tập 1</div><div style="font-size: 1.05em; color: #334155; line-height: 1.7;">Trên mặt phẳng tọa độ, hãy chứng tỏ các đường bậc hai không suy biến quen thuộc là Elip, Parabol... (Gõ công thức LaTeX bình thường)</div></div>\n';
        doInsertAdminContent(content);
    } else if (type === 'title') {
        let content = '<div style="border: 2px solid #0f4c81; background-color: #f0f4f8; border-radius: 12px; padding: 12px 25px; text-align: center; color: #0f4c81; font-weight: bold; font-size: 1.2em; margin-bottom: 20px; box-shadow: 3px 3px 0px rgba(15, 76, 129, 0.15); display: flex; justify-content: center; align-items: center;">Bài 3: Tiếp tuyến, tính trơn và tính chính quy</div>\n';
        doInsertAdminContent(content);
    } else if (type === 'table') {
        showAdminTableModal();
    } else if (type === 'image') {
        // GỌI KHUNG POPUP CHÈN ẢNH CHUYÊN NGHIỆP
        showAdminImageModal();
    }
}

function showAdminImageModal() {
    if (document.getElementById('adminImageModal')) {
        document.getElementById('adminImageModal').remove();
    }

    let modalHtml = `
    <div id="adminImageModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.6); z-index: 1060; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(2px);">
        <div style="background: #ffffff; padding: 25px; border-radius: 12px; width: 450px; box-shadow: 0 10px 25px rgba(0,0,0,0.2); transform: scale(1); animation: popIn 0.2s ease-out;">
            <h5 class="fw-bold mb-3" style="color: #0f4c81;">
                <i class="fa-solid fa-image me-2"></i>Chèn Ảnh Tự Động
            </h5>
            <div class="mb-3">
                <label class="fw-bold small text-muted mb-1">Đường dẫn ảnh (URL / Google Drive):</label>
                <input type="text" id="imgAdminUrl" class="form-control fw-bold" placeholder="https://...">
            </div>
            <div class="mb-4">
                <label class="fw-bold small text-muted mb-1">Kích thước hiển thị (%):</label>
                <select id="imgAdminSize" class="form-select fw-bold">
                    <option value="100%">100% (Mặc định)</option>
                    <option value="90%">90%</option>
                    <option value="80%">80%</option>
                    <option value="70%">70%</option>
                    <option value="60%">60%</option>
                    <option value="50%">50%</option>
                    <option value="40%">40%</option>
                    <option value="30%">30%</option>
                    <option value="20%">20%</option>
                </select>
            </div>
            <div class="d-flex justify-content-end gap-2">
                <button type="button" class="btn btn-light fw-bold px-4" onclick="document.getElementById('adminImageModal').remove()">Hủy</button>
                <button type="button" class="btn text-white fw-bold px-4" style="background-color: #0f4c81;" onclick="generateAdminImageFromModal()">Chèn Ảnh</button>
            </div>
        </div>
        <style>
            @keyframes popIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        </style>
    </div>`;

    $('body').append(modalHtml);
    // Tự động focus vào ô nhập link
    setTimeout(() => document.getElementById('imgAdminUrl').focus(), 100);
}

function generateAdminImageFromModal() {
    let imgUrl = $('#imgAdminUrl').val().trim();
    let imgSize = $('#imgAdminSize').val();
    
    if (!imgUrl) {
        alert("Vui lòng nhập đường dẫn ảnh!");
        $('#imgAdminUrl').focus();
        return;
    }

    // TỰ ĐỘNG BÓC TÁCH & CHUYỂN ĐỔI LINK GOOGLE DRIVE
    let cleanUrl = imgUrl;
    let driveMatch = cleanUrl.match(/\/d\/([a-zA-Z0-9_-]+)/) || cleanUrl.match(/id=([a-zA-Z0-9_-]+)/);
    if (driveMatch && driveMatch[1]) {
        let fileId = driveMatch[1];
        cleanUrl = `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`;
    }

    let formattedImg = '';
    // Nếu chọn 100% thì gán thẻ thường [IMG], nếu chọn kích thước khác thì gán [IMG=size]
    if (imgSize === '100%') {
        formattedImg = `[IMG]${cleanUrl}[/IMG]\n`;
    } else {
        formattedImg = `[IMG=${imgSize}]${cleanUrl}[/IMG]\n`;
    }

    // Tắt Popup và tiến hành chèn vào vị trí con trỏ
    document.getElementById('adminImageModal').remove();
    doInsertAdminContent(formattedImg);
}

// Hàm tạo và hiển thị Cửa sổ Popup (Modal) nhập Hàng/Cột (Có z-index: 1060 để đè lên Modal Sửa bài)
function showAdminTableModal() {
    if (document.getElementById('adminTableModal')) {
        document.getElementById('adminTableModal').remove();
    }

    let modalHtml = `
    <div id="adminTableModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.6); z-index: 1060; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(2px);">
        <div style="background: #ffffff; padding: 25px; border-radius: 12px; width: 380px; box-shadow: 0 10px 25px rgba(0,0,0,0.2); transform: scale(1); animation: popIn 0.2s ease-out;">
            <h5 class="fw-bold mb-3" style="color: #0f4c81;">
                <i class="fa-solid fa-table me-2"></i>Tạo Bảng Nhanh
            </h5>
            <div class="row g-3 mb-4">
                <div class="col-6">
                    <label class="fw-bold small text-muted mb-1">Số Cột:</label>
                    <input type="number" id="tbAdminCols" class="form-control fw-bold" value="4" min="1">
                </div>
                <div class="col-6">
                    <label class="fw-bold small text-muted mb-1">Số Hàng:</label>
                    <input type="number" id="tbAdminRows" class="form-control fw-bold" value="3" min="1">
                </div>
            </div>
            <div class="d-flex justify-content-end gap-2">
                <button type="button" class="btn btn-light fw-bold px-4" onclick="document.getElementById('adminTableModal').remove()">Hủy</button>
                <button type="button" class="btn text-white fw-bold px-4" style="background-color: #0f4c81;" onclick="generateAdminTableFromModal()">Chèn Bảng</button>
            </div>
        </div>
        <style>
            @keyframes popIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        </style>
    </div>`;

    $('body').append(modalHtml);
    setTimeout(() => document.getElementById('tbAdminCols').focus(), 100);
}

// Hàm sinh code bảng sau khi bấm "Chèn Bảng" từ Popup
function generateAdminTableFromModal() {
    let numCols = parseInt($('#tbAdminCols').val()) || 3;
    let numRows = parseInt($('#tbAdminRows').val()) || 2;
    
    document.getElementById('adminTableModal').remove();

    let tableHtml = '<div style="overflow-x: auto; margin-bottom: 20px; border-radius: 6px; border: 1px solid #cbd5e1; box-shadow: 0 1px 3px rgba(0,0,0,0.05);"><table style="width: 100%; border-collapse: collapse; background-color: #ffffff; font-size: 0.95em; margin: 0;"><thead style="background-color: #f0f4f8; border-bottom: 2px solid #0f4c81;"><tr>';
    
    for (let c = 1; c <= numCols; c++) {
        let borderRight = (c === numCols) ? '' : ' border-right: 1px solid #e2e8f0;';
        tableHtml += `<th style="padding: 12px 15px; color: #0f4c81; font-weight: 600; text-align: left;${borderRight}">Tiêu đề ${c}</th>`;
    }
    tableHtml += '</tr></thead><tbody>';

    for (let r = 1; r <= numRows; r++) {
        let bg = (r % 2 === 0) ? ' background-color: #f8fafc;' : '';
        let borderBottom = (r === numRows) ? '' : ' border-bottom: 1px solid #e2e8f0;';
        tableHtml += `<tr style="${bg}${borderBottom}">`;
        
        for (let c = 1; c <= numCols; c++) {
            let borderRight = (c === numCols) ? '' : ' border-right: 1px solid #e2e8f0;';
            tableHtml += `<td style="padding: 10px 15px; color: #334155;${borderRight}">Nội dung ${r}-${c}</td>`;
        }
        tableHtml += '</tr>';
    }
    tableHtml += '</tbody></table></div>\n';

    doInsertAdminContent(tableHtml);
}

$(document).ready(function() {
    $('#btnConfirmCloseLesson').off('click').on('click', function() {
        $('#closeWarningModal').modal('hide');
        allowLessonClose = true; 
        $('#documentViewerModal').modal('hide'); 
        $('#latexViewerModal').modal('hide'); // Bổ sung đóng LaTeX Viewer
    });

    $('#btnCancelStudy').off('click').on('click', function() {
        $('#returnStudyModal').modal('hide');
        isEnforcedFullscreen = false;
        exitFullScreen();
        allowLessonClose = true; 
        $('#documentViewerModal').modal('hide'); 
        $('#latexViewerModal').modal('hide'); // Bổ sung đóng LaTeX Viewer
    });

    // Ràng buộc khi bấm nút X hoặc Click ra ngoài
    $('#documentViewerModal, #latexViewerModal').on('hide.bs.modal', function (e) {
        if (isEnforcedFullscreen && isTimerActive() && !allowLessonClose) {
            e.preventDefault(); 
            $('#closeWarningModal').modal('show'); 
        }
    });

  $('#documentViewerModal, #latexViewerModal').on('hidden.bs.modal', function () {
        isEnforcedFullscreen = false;
        allowLessonClose = false; 
        exitFullScreen();
        
        $('#iframeSidebar, #latexSidebar').removeClass('d-flex').addClass('d-none');


        // KHÔI PHỤC ĐÚNG TRẠNG THÁI LỊCH SỬ KHI ĐÓNG BẢNG TÀI LIỆU / ĐỀ THI
        // KHÔI PHỤC ĐÚNG TRẠNG THÁI LỊCH SỬ KHI ĐÓNG BẢNG TÀI LIỆU / LATEX
        if (typeof window.setDetailedView === 'function') {
            if ($('#shareCodeSection').length && !$('#shareCodeSection').hasClass('d-none')) {
                window.setDetailedView("Tiện ích");
            } else if ($('#personalFolderSection').length && !$('#personalFolderSection').hasClass('d-none')) {
                window.setDetailedView("Kho của tôi");
            } else if ($('#tongHopSection').length && !$('#tongHopSection').hasClass('d-none')) {
                window.setDetailedView("Tổng hợp Link");
            } else if ($('#qaSection').length && !$('#qaSection').hasClass('d-none')) {
                window.setDetailedView("Giải đáp thắc mắc");
            } else if ($('#tkbSection').length && !$('#tkbSection').hasClass('d-none')) {
                window.setDetailedView("Thời gian biểu");
            } else if ($('#courseSection').length && !$('#courseSection').hasClass('d-none') && typeof currentSheetName !== 'undefined' && currentSheetName) {
                window.setDetailedView(currentSheetName);
            }
        }
    });
});

window.toggleLatexSidebar = function() {
    let sidebar = $('#latexSidebar');
    if (sidebar.hasClass('d-none')) {
        sidebar.removeClass('d-none').addClass('d-flex');
        
        // Khởi tạo TinyMCE tối giản
        if (!tinymce.get('latexNoteEditor')) {
            tinymce.init({
                selector: '#latexNoteEditor',
                height: 400, // <--- SỬA '100%' THÀNH 400 CỐ ĐỊNH Ở ĐÂY
                menubar: false,
                statusbar: false,
                plugins: 'lists link textcolor colorpicker',
                toolbar: 'bold italic underline | forecolor backcolor | bullist numlist',
                branding: false,
                setup: function (editor) {
                    editor.on('change', function () { editor.save(); });
                }
            });
        }
        
        if (typeof loadSidebarCodeSnippets === 'function') loadSidebarCodeSnippets(true);
        
    } else {
        sidebar.removeClass('d-flex').addClass('d-none');
    }
};

window.updateSidebarProgress = function(selectEl, isLatex = false) {
    let sidebarId = isLatex ? '#latexSidebar' : '#iframeSidebar';
    let sheetName = $(sidebarId).attr('data-sheet') || currentSheetName;
    let stableKey = $(sidebarId).attr('data-key');
    
    if (!sheetName || !stableKey) { alert("Lỗi: Không xác định được bài học!"); return; }
    
    let val = $(selectEl).val();
    $(selectEl).css('background-color', getProgressColor(val));
    
   let mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : 'guest';
    let progKey = `prog_${mssv}_${sheetName}_${stableKey}`;
    localStorage.setItem(progKey, val);
    
    let outerSelect = $(`select[onchange*="'${stableKey}'"]`);
    if (outerSelect.length) {
        outerSelect.val(val).css('background-color', getProgressColor(val));
    }
    
  if (typeof saveSingleProgressToServer === 'function') {
    saveSingleProgressToServer(sheetName, progKey, val, false);
}
};

window.saveSidebarNote = function(isLatex = false) {
    let sidebarId = isLatex ? '#latexSidebar' : '#iframeSidebar';
    let editorId = isLatex ? 'latexNoteEditor' : 'sidebarNoteEditor';
    let statusId = isLatex ? '#latexNoteStatus' : '#sidebarNoteStatus';

    let sheetName = $(sidebarId).attr('data-sheet') || currentSheetName;
    let stableKey = $(sidebarId).attr('data-key');
    
    if (!sheetName || !stableKey) { alert("Lỗi bài học để lưu ghi chú!"); return; }
    
    let content = "";
    if (tinymce.get(editorId)) {
        content = tinymce.get(editorId).getContent().trim();
    } else {
        content = $(`#${editorId}`).val().trim();
    }
    
    let mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : 'guest';
    let now = new Date();
    let pad = (n) => String(n).padStart(2, '0');
    let timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())} ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    
    let btnNote = $(`#btnNote_${stableKey}`); 
    
    if (content && content !== "<p></p>" && content !== "") {
        let noteData = { content: content, updatedAt: timeStr };
        localStorage.setItem(`note_${mssv}_${sheetName}_${stableKey}`, JSON.stringify(noteData));
        
        $(statusId).html(`<i class="fa-solid fa-check me-1"></i>Đã lưu`).removeClass('text-danger').addClass('text-success');
        if(btnNote.length) {
            btnNote.removeClass('btn-outline-secondary bg-white').addClass('btn-primary text-white').html('<i class="fa-solid fa-clipboard-check fs-6"></i>').attr('title', 'Xem ghi chú');
        }
    } else {
        localStorage.removeItem(`note_${mssv}_${sheetName}_${stableKey}`);
        $(statusId).html(`<i class="fa-solid fa-trash me-1"></i>Đã xóa`).removeClass('text-success').addClass('text-danger');
        if(btnNote.length) {
            btnNote.removeClass('btn-primary text-white').addClass('btn-outline-secondary bg-white').html('<i class="fa-regular fa-clipboard fs-6"></i>').attr('title', 'Thêm ghi chú');
        }
    }
    
    setTimeout(() => $(statusId).html(''), 3000);
  if (typeof syncLearningDataToServer === 'function') syncLearningDataToServer(sheetName);
};

document.addEventListener('fullscreenchange', function() {
    // Nếu mất trạng thái Fullscreen mà không phải do ấn nút Thoát tạm thời
    if (isEnforcedFullscreen && isTimerActive() && !document.fullscreenElement) {
        // Tạm dừng nhạc nếu có và bật ngay bảng ĐỎ
        if (typeof warningExitSound !== 'undefined') {
            warningExitSound.pause();
            warningExitSound.currentTime = 0;
        }
        $('#returnStudyModal').modal('show');
    }
});
