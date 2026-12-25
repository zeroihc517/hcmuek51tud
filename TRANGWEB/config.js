// =========================================================================
// TRANGWEB/config.js — CẤU HÌNH HỆ THỐNG, BIẾN TOÀN CỤC & TIỆN ÍCH CHUNG
// =========================================================================

 const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyEZvjVHG3tfcVctKHPILavsN7EiVz4TT43Dy51lYwYXLnhPAoJk4oJrA82T3ecGnOD/exec';

     let isAdmin = false;

        let currentSheetName = "";

        let currentSheetTotalRows = 0;

        window.qaThreadParts = {};

        let globalCategories = [];

        let globalTkbData = [];

        let globalDeadlineData = [];

       let currentUser = null;
try {
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
} catch (e) {
    localStorage.removeItem('currentUser');
}

        let pendingEventAction = {}; // Lưu trữ hành động cho Lịch (Edit/Delete Scope)

        function generateUUID() {
            return 'xxxx-xxxx-4xxx-yxxx'.replace(/[xy]/g, function(c) {
                var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
                return v.toString(16);
            });
        }

        let sessionUUID = localStorage.getItem('user_uuid');

        if (!sessionUUID) { sessionUUID = generateUUID(); localStorage.setItem('user_uuid', sessionUUID); }

        function maskName(name) {
            if (!name || name.toLowerCase() === "khách") return name;
            let parts = name.trim().split(/\s+/);
            if (parts.length === 1) return parts[0].substring(0, 1) + "***";
            if (parts.length === 2) return parts[0].substring(0, 1) + "*** " + parts[1];
            return parts[0] + " *** " + parts[parts.length - 1];
        }

        function postToGAS(payload, onSuccess, onError) {
            $.ajax({ url: SCRIPT_URL, method: "POST", data: JSON.stringify(payload), contentType: "text/plain;charset=utf-8", success: onSuccess, error: onError });
        }

        function clearCacheAndReload() { fetchAndRenderCategories(); }

// 2. Hàm che chuỗi bắt buộc (Bất kể Admin hay Sinh viên)
// 2. Hàm che chuỗi bắt buộc (Trừ Admin và Chính chủ tài khoản)
function maskMSSV(mssv) { 
    let str = String(mssv).trim(); 
    if (!str) return "";

    let activeUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    
    // NẾU LÀ ADMIN HOẶC LÀ CHÍNH TÀI KHOẢN CỦA BẢN THÂN -> KHÔNG CHE
    if (activeUser) {
        // Chuẩn hóa chuỗi (xóa dấu chấm) để so sánh chính xác nhất
        let myCleanMssv = activeUser.mssv.replace(/\./g, "");
        let targetCleanMssv = str.replace(/\./g, "");
        
        if (myCleanMssv === targetCleanMssv ) {
            return str; // Trả về MSSV gốc đầy đủ
        }
    }

    // Nếu người xem là sinh viên thường -> Tiến hành che MSSV
        if (str.length <= 6) return str; 
        return str.substring(0, 2) + '***' + str.substring(str.length - 3);
}

        function addExamPrefix(prefix) {
            let inputEle = $('#pTkbMon'); let currentVal = inputEle.val().trim();
            currentVal = currentVal.replace(/^(Kiểm tra Quá trình|Kiểm tra Giữa học phần|Kiểm tra Kết thúc học phần)\s*[-:]?\s*/i, '');
            if (currentVal === "") { inputEle.val(prefix + " - "); } else { inputEle.val(`${prefix} - ${currentVal}`); }
            inputEle.focus(); 
        }

        let currentWeekOffset = 0;

        function parseDateString(dateStr) { if (!dateStr || dateStr.trim() === "") return null; let parts = dateStr.split('/'); if (parts.length === 3) return new Date(parts[2], parts[1] - 1, parts[0]); return null; }

        function getDateOfSpecificWeekday(thu) { let today = new Date(); today.setHours(0, 0, 0, 0); today.setDate(today.getDate() + (currentWeekOffset * 7)); let currentDay = today.getDay(); let mappedCurrentDay = currentDay === 0 ? 8 : currentDay + 1; let diff = thu - mappedCurrentDay; let targetDate = new Date(today); targetDate.setDate(today.getDate() + diff); return targetDate; }

        function formatDateDDMMYYYY(dateObj) { return `${String(dateObj.getDate()).padStart(2, '0')}/${String(dateObj.getMonth() + 1).padStart(2, '0')}/${dateObj.getFullYear()}`; }

        function formatShort(dateObj) { return `${String(dateObj.getDate()).padStart(2, '0')}/${String(dateObj.getMonth() + 1).padStart(2, '0')}`; }

        // =========================================================
// XỬ LÝ MENU CHUỘT PHẢI TÙY CHỈNH (MỞ ĐÚNG MỤC TRONG TAB MỚI)
// =========================================================
let lastRightClickedInput = null;

let savedSelectionText = "";

let rightClickedTargetUrl = "";

// Hàm hỗ trợ chuẩn hóa chuỗi tạo tham số URL (giống hàm updateSystemUrl)
function makeCleanParam(str) {
    return String(str || '').normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/gi, "d")
        .replace(/[^a-zA-Z0-9]/g, "");
}

// Hàm thông minh phân tích phần tử được chuột phải để lấy đúng URL đích
function resolveContextTargetUrl(target) {
    const baseUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;

    // 0. CHẶN MỞ TAB MỚI CHO CÁC BÀI HỌC / TÀI LIỆU BÊN TRONG DANH MỤC HỌC PHẦN
    if (target.closest('#tableWrapper, #minigameWrapper, #mockExamWrapper')) {
        return null; // Trả về null để vô hiệu hóa nút "Mở tab mới"
    }

    // 1. Nếu là thẻ <a> có href hợp lệ (ngoài vùng bài học)
    const anchorEl = target.closest('a');
    if (anchorEl && anchorEl.href && !anchorEl.href.startsWith('javascript:')) {
        return anchorEl.href;
    }

    // 2. Nếu chuột phải vào Thẻ Học phần trong Course Hub (VD: Cấu trúc dữ liệu)
    const hubCard = target.closest('.course-hub-card');
    if (hubCard) {
        const titleEl = hubCard.querySelector('.hub-course-title');
        if (titleEl && titleEl.innerText.trim()) {
            return `${baseUrl}?course=${makeCleanParam(titleEl.innerText.trim())}`;
        }
    }

    // 3. Nếu chuột phải vào các nút Menu trên thanh điều hướng (Navbar)
    const navBtn = target.closest('.btn-nav-item, .btn-course');
    if (navBtn) {
        const id = navBtn.id;
        if (id === 'btnNavThongBao') return baseUrl;
        if (id === 'btnNavTKB') return `${baseUrl}?view=tkb`;
        if (id === 'btnNavGPA') return `${baseUrl}?view=gpa`;
        if (id === 'btnNavRenLuyen') return `${baseUrl}?view=renluyen`;
        if (id === 'btnNavShareCode') return `${baseUrl}?view=thaoluan`;
        if (id === 'btnNavHocPhanHub') return `${baseUrl}?view=hocphan`;
    }

    // 4. Nếu chuột phải vào một mục Thông báo trong danh sách
    const tbItem = target.closest('.tb-list-item, .border-animation');
    if (tbItem && window.thongBaoData) {
        const onclickAttr = tbItem.getAttribute('onclick') || tbItem.querySelector('[onclick]')?.getAttribute('onclick') || "";
        const match = onclickAttr.match(/viewThongBaoDetail\((\d+)\)/);
        if (match && window.thongBaoData[match[1]] && window.thongBaoData[match[1]].tbCode) {
            return `${baseUrl}?tb=${window.thongBaoData[match[1]].tbCode}`;
        }
    }

    // 5. Nếu chuột phải vào các thẻ trong mục Thảo luận (Tổng hợp link, Hỏi đáp, Nhóm, TEMP...)
    const modernCard = target.closest('.link-card-modern');
    if (modernCard) {
        const onclickAttr = modernCard.getAttribute('onclick') || "";
        if (onclickAttr.includes('loadTongHopView')) return `${baseUrl}?view=weblinks`;
        if (onclickAttr.includes('openQASection')) return `${baseUrl}?view=qa`;
        if (onclickAttr.includes('openGroupLinksSection')) return `${baseUrl}?view=grouplinks`;
       if (onclickAttr.includes("loadDatLichHenView('cuochop')")) return `${baseUrl}?view=cuochop`;
if (onclickAttr.includes('loadDatLichHenView')) return `${baseUrl}?view=kythi`;
        const catMatch = onclickAttr.match(/openShareCategory\(['"]([^'"]+)['"]/);
        if (catMatch) return `${baseUrl}?view=sharecode&category=${makeCleanParam(catMatch[1])}`;
    }

    // 6. Nếu chuột phải vào nút "Hồ sơ của tôi" trong menu tài khoản
    const profileBtn = target.closest('[onclick*="loadProfileView"]');
    if (profileBtn) {
        return `${baseUrl}?view=profile`;
    }

    // Mặc định nếu bấm ở vùng trống: trả về URL trang hiện tại
    return window.location.href;
}

document.addEventListener('contextmenu', function(e) {
    e.preventDefault();

    const menu = document.getElementById('customContextMenu');
    if (!menu) return;

    // 1. Lưu vùng văn bản đang bôi đen
    const selection = window.getSelection();
    savedSelectionText = selection ? selection.toString() : "";

    // 2. Kiểm tra ô nhập liệu
    const target = e.target;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        lastRightClickedInput = target;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
            savedSelectionText = target.value.substring(target.selectionStart, target.selectionEnd);
        }
    } else {
        lastRightClickedInput = null;
    }

    // 3. Phân tích và lấy đường dẫn đích chính xác của phần tử đang chuột phải
    rightClickedTargetUrl = resolveContextTargetUrl(target);

    // Bật/tắt nút Sao chép, Dán và Mở tab mới
    const btnCopy = document.getElementById('ctxCopy');
    const btnPaste = document.getElementById('ctxPaste');
    const btnNewTab = document.getElementById('ctxNewTab');

    if (savedSelectionText.trim() !== "") {
        btnCopy.classList.remove('disabled');
    } else {
        btnCopy.classList.add('disabled');
    }

    if (lastRightClickedInput) {
        btnPaste.classList.remove('disabled');
    } else {
        btnPaste.classList.add('disabled');
    }

    // Khóa nút Mở tab mới nếu đang chuột phải vào bài học trong học phần
    if (rightClickedTargetUrl === null) {
        btnNewTab.classList.add('disabled');
    } else {
        btnNewTab.classList.remove('disabled');
    }

    // 4. Hiển thị menu đúng tọa độ chuột
    menu.classList.remove('d-none');
    const menuWidth = menu.offsetWidth;
    const menuHeight = menu.offsetHeight;
    const winWidth = window.innerWidth;
    const winHeight = window.innerHeight;

    let posX = e.clientX;
    let posY = e.clientY;

    if (posX + menuWidth > winWidth) posX = winWidth - menuWidth - 10;
    if (posY + menuHeight > winHeight) posY = winHeight - menuHeight - 10;

    menu.style.left = posX + 'px';
    menu.style.top = posY + 'px';
});

// Ẩn menu khi click ra ngoài hoặc cuộn trang
document.addEventListener('click', function(e) {
    const menu = document.getElementById('customContextMenu');
    if (menu && !menu.contains(e.target)) {
        menu.classList.add('d-none');
    }
});

window.addEventListener('scroll', function() {
    const menu = document.getElementById('customContextMenu');
    if (menu) menu.classList.add('d-none');
}, true);

// Sự kiện click cho 4 nút
$(document).ready(function() {
    $('#ctxCopy').on('click', function() {
        $('#customContextMenu').addClass('d-none');
        if (savedSelectionText) {
            navigator.clipboard.writeText(savedSelectionText).then(() => {
                alert("Đã sao chép văn bản!");
            }).catch(() => {
                document.execCommand('copy');
            });
        }
    });

    $('#ctxPaste').on('click', async function() {
        $('#customContextMenu').addClass('d-none');
        if (!lastRightClickedInput) return;

        try {
            const text = await navigator.clipboard.readText();
            lastRightClickedInput.focus();

            if (lastRightClickedInput.tagName === 'INPUT' || lastRightClickedInput.tagName === 'TEXTAREA') {
                const start = lastRightClickedInput.selectionStart;
                const end = lastRightClickedInput.selectionEnd;
                const val = lastRightClickedInput.value;
                lastRightClickedInput.value = val.slice(0, start) + text + val.slice(end);
                lastRightClickedInput.selectionStart = lastRightClickedInput.selectionEnd = start + text.length;
                $(lastRightClickedInput).trigger('input');
            } else if (lastRightClickedInput.isContentEditable) {
                document.execCommand('insertText', false, text);
            }
        } catch (err) {
            alert("Trình duyệt chặn quyền đọc Clipboard tự động, vui lòng dùng tổ hợp phím Ctrl + V!");
        }
    });

    $('#ctxReload').on('click', function() {
        $('#customContextMenu').addClass('d-none');
        location.reload();
    });

    $('#ctxNewTab').on('click', function() {
        $('#customContextMenu').addClass('d-none');
        window.open(rightClickedTargetUrl || window.location.href, '_blank');
    });
});

        document.addEventListener('keydown', function(e) {
            if (e.key === 'F12' || e.keyCode === 123) { e.preventDefault(); return false; }
            if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.keyCode === 73)) { e.preventDefault(); return false; }
            if (e.ctrlKey && e.shiftKey && (e.key === 'J' || e.key === 'j' || e.keyCode === 74)) { e.preventDefault(); return false; }
            if (e.ctrlKey && e.shiftKey && (e.key === 'C' || e.key === 'c' || e.keyCode === 67)) { e.preventDefault(); return false; }
            if (e.ctrlKey && (e.key === 'U' || e.key === 'u' || e.keyCode === 85)) { e.preventDefault(); return false; }
            if (e.ctrlKey && (e.key === 'S' || e.key === 's' || e.keyCode === 83)) { e.preventDefault(); return false; }
        });

       window.alert = function(message) {
    let originalToast = document.getElementById('autoToast'); 
    let toastContainer = originalToast.closest('.toast-container');
    
    if (toastContainer) {
        toastContainer.style.setProperty('z-index', '99999', 'important');
    }
    
    // Nhân bản toast gốc để tạo các thông báo độc lập xếp chồng lên nhau
    let newToast = originalToast.cloneNode(true);
    newToast.removeAttribute('id'); // Xóa ID để tránh xung đột
    
    let toastBody = newToast.querySelector('.toast-body');
    toastBody.innerText = message;
    
    // Đổi màu thông báo
    if (message.toLowerCase().includes('lỗi') || message.toLowerCase().includes('không') || message.toLowerCase().includes('rời')) { 
        newToast.classList.remove('bg-success', 'bg-primary'); 
        newToast.classList.add('bg-danger'); 
    } else { 
        newToast.classList.remove('bg-danger', 'bg-primary'); 
        newToast.classList.add('bg-success'); 
    }
    
    // Bơm thẻ mới vào container để xếp dải từ trên xuống
    toastContainer.appendChild(newToast);
    
    let toast = new bootstrap.Toast(newToast, { delay: 2500 }); 
    toast.show();

    // Tự động dọn rác DOM sau khi toast biến mất
    newToast.addEventListener('hidden.bs.toast', function () {
        newToast.remove();
    });
};

function getNaturalShortName(fullName) {
    if (!fullName || typeof fullName !== 'string') return '';
    let parts = fullName.trim().split(/\s+/);
    if (parts.length <= 2) {
        return parts.join(' ');
    }
    return parts.slice(-2).join(' ');
}

// 1. Đoạn này giúp sửa lỗi không bấm được vào menu xổ xuống khi dùng TinyMCE trong bảng nhỏ (Modal)
$(document).on('focusin', function(e) {
    if ($(e.target).closest(".tox-tinymce, .tox-tinymce-aux, .moxman-window, .tam-assetmanager-root").length) {
        e.stopImmediatePropagation();
    }
});

$(document).ready(function() {
    checkSessionExpiryOnLoad();  // Kiểm tra phiên đăng nhập ngay khi mở trang[cite: 1]
    initInactivityTracker();     // Lắng nghe thao tác để tính thời gian chờ 1 tiếng[cite: 1]
});
// Đồng hồ LED nội bộ (chạy ổn định, không phụ thuộc API ngoài)
(function initSafeLedClock() {
    function renderLedClock() {
        const dateEl = document.getElementById('ledDate');
        const mainEl = document.getElementById('ledTimeMain');
        const secEl = document.getElementById('ledSeconds');
        const ampmEl = document.getElementById('ledAmpm');
        if (!dateEl || !mainEl || !secEl || !ampmEl) return;

        const now = new Date();
        const pad = (n) => String(n).padStart(2, '0');

        let hours = now.getHours();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12;

        dateEl.textContent = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
        mainEl.textContent = `${pad(hours)}:${pad(now.getMinutes())}`;
        secEl.textContent = pad(now.getSeconds());
        ampmEl.textContent = ampm;
    }

    function startClock() {
        if (window._apmaSafeLedClockTimer) clearInterval(window._apmaSafeLedClockTimer);
        renderLedClock();
        window._apmaSafeLedClockTimer = setInterval(renderLedClock, 1000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startClock);
    } else {
        startClock();
    }
})();
