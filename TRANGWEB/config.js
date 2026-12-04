 const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzJo8Gu7fCnJM-vz5IegXN_nahoPemarR1KJyHNd-ggIVWqtRT2_JpfGsXkowNqq_kX/exec'; 

     let isAdmin = false;
        let currentSheetName = "";
        let currentSheetTotalRows = 0;
        window.qaThreadParts = {};
        let globalCategories = []; 
        let globalTkbData = [];
        let globalDeadlineData = []; 
        
       let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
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


  function submitRowData() {
    let col1 = $('#txtCol1').val().trim(); 
    let c2_val = $('#txtCol2').val().trim();
    let c3_val = tinymce.get('txtCol3').getContent().trim();
    
    let col2 = currentSheetName.toLowerCase() === 'thông báo' ? c2_val : c3_val;
    let col3 = currentSheetName.toLowerCase() === 'thông báo' ? c3_val : c2_val;
    
    // --- CODE MỚI: TỰ ĐỘNG TẠO NGÀY ĐĂNG NẾU ĐỂ TRỐNG ---
    let col4 = $('#txtCol4').val().trim(); 
    if (currentSheetName.toLowerCase() === 'thông báo' && col4 === '') {
        let now = new Date();
        let pad = (n) => String(n).padStart(2, '0');
        col4 = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    }
    // ----------------------------------------------------
    
    let col5 = $('#txtCol5').val().trim(); let col6 = $('#txtCol6').val().trim(); let col7 = $('#txtCol7').val().trim();
    tinymce.get('txtCol3').setContent('');
    if (!col1 && !col2) { alert("Vui lòng nhập nội dung!"); return; }
    
    let btn = $('#btnSubmitRow'); btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i> Đang xử lý...').prop('disabled', true);
    postToGAS({ action: "insertSheetRowAfter", sheetName: currentSheetName, rowIndex: 1, col1: col1, col2: col2, col3: col3, col4: col4, col5: col5, col6: col6, col7: col7 }, function(response) {
        alert(response); $('#txtCol1, #txtCol2, #txtCol4, #txtCol5, #txtCol6, #txtCol7').val(''); btn.html('<i class="fa-solid fa-arrow-up-from-bracket me-2"></i> Chèn lên đầu bảng').prop('disabled', false); loadDataByHocPhan(currentSheetName);
    }, function() { alert("Lỗi kết nối!"); btn.html('<i class="fa-solid fa-arrow-up-from-bracket me-2"></i> Chèn lên đầu bảng').prop('disabled', false); });
}

function submitRowBottomData() {
    let col1 = $('#txtCol1').val().trim(); 
    let c2_val = $('#txtCol2').val().trim();
    let c3_val = tinymce.get('txtCol3').getContent().trim();
    
    let col2 = currentSheetName.toLowerCase() === 'thông báo' ? c2_val : c3_val;
    let col3 = currentSheetName.toLowerCase() === 'thông báo' ? c3_val : c2_val;
    
    // --- CODE MỚI: TỰ ĐỘNG TẠO NGÀY ĐĂNG NẾU ĐỂ TRỐNG ---
    let col4 = $('#txtCol4').val().trim(); 
    if (currentSheetName.toLowerCase() === 'thông báo' && col4 === '') {
        let now = new Date();
        let pad = (n) => String(n).padStart(2, '0');
        col4 = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    }
    // ----------------------------------------------------
    
    let col5 = $('#txtCol5').val().trim(); let col6 = $('#txtCol6').val().trim(); let col7 = $('#txtCol7').val().trim();
    tinymce.get('txtCol3').setContent('');
    if (!col1 && !col2) { alert("Vui lòng nhập nội dung!"); return; }
    
    let btn = $('#btnSubmitRowBottom'); btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i> Đang xử lý...').prop('disabled', true);
    postToGAS({ action: "insertSheetRowAfter", sheetName: currentSheetName, rowIndex: currentSheetTotalRows, col1: col1, col2: col2, col3: col3, col4: col4, col5: col5, col6: col6, col7: col7 }, function(response) {
        alert(response); $('#txtCol1, #txtCol2, #txtCol4, #txtCol5, #txtCol6, #txtCol7').val(''); btn.html('<i class="fa-solid fa-arrow-down-to-bracket me-2"></i> Chèn xuống cuối bảng').prop('disabled', false); loadDataByHocPhan(currentSheetName);
    }, function() { alert("Lỗi kết nối!"); btn.html('<i class="fa-solid fa-arrow-down-to-bracket me-2"></i> Chèn xuống cuối bảng').prop('disabled', false); });
}

let insertRowIndexVar = -1;
function openInsertRowModal(sheetRowIndex) { 
    insertRowIndexVar = sheetRowIndex; 
    $('#insertCol1, #insertCol2, #insertCol4, #insertCol5, #insertCol6, #insertCol7').val(''); 
    if (tinymce.get('insertCol3')) tinymce.get('insertCol3').setContent(''); else $('#insertCol3').val('');
    
    if (currentSheetName.toLowerCase() !== 'thông báo') {
        $('#insertCol3').parent().css('order', '2');
        $('#insertCol2').parent().css('order', '3');
    } else {
        $('#insertCol2').parent().css('order', '2');
        $('#insertCol3').parent().css('order', '3');
    }
    $('#insertRowModal').modal('show'); 
}

function saveInsertRow() {
    let c1 = $('#insertCol1').val().trim(); 
    let c2_input = $('#insertCol2').val().trim();
    let c3_input = tinymce.get('insertCol3') ? tinymce.get('insertCol3').getContent().trim() : $('#insertCol3').val().trim();
    
    let c2 = currentSheetName.toLowerCase() === 'thông báo' ? c2_input : c3_input;
    let c3 = currentSheetName.toLowerCase() === 'thông báo' ? c3_input : c2_input;
    
    // --- CODE MỚI: TỰ ĐỘNG TẠO NGÀY ĐĂNG NẾU ĐỂ TRỐNG ---
    let c4 = $('#insertCol4').val().trim(); 
    if (currentSheetName.toLowerCase() === 'thông báo' && c4 === '') {
        let now = new Date();
        let pad = (n) => String(n).padStart(2, '0');
        c4 = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    }
    // ----------------------------------------------------
    
    let c5 = $('#insertCol5').val().trim(); let c6 = $('#insertCol6').val().trim(); let c7 = $('#insertCol7').val().trim();
    if (!c1 && !c2) { alert("Vui lòng nhập nội dung!"); return; }
    
    let btn = $('#btnSaveInsertRow'); btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý...').prop('disabled', true);
    postToGAS({ action: "insertSheetRowAfter", sheetName: currentSheetName, rowIndex: insertRowIndexVar, col1: c1, col2: c2, col3: c3, col4: c4, col5: c5, col6: c6, col7: c7 }, res => { 
        alert(res); 
        btn.html('Chèn nội dung').prop('disabled', false); 
        $('#insertRowModal').modal('hide'); 
        loadDataByHocPhan(currentSheetName); 
    });
}
let editRowIndexVar = -1;
function openEditRowModal(sheetRowIndex, c1, c2, c3, c4, c5, c6, c7) { 
    editRowIndexVar = sheetRowIndex; 
    $('#editCol1').val(c1); 
    
    if (currentSheetName.toLowerCase() === 'thông báo') {
        $('#editCol2').val(c2); 
        if (tinymce.get('editCol3')) tinymce.get('editCol3').setContent(c3); else $('#editCol3').val(c3);
        $('#editCol2').parent().css('order', '2');
        $('#editCol3').parent().css('order', '3');
    } else {
        // Đảo ngược vị trí hiển thị Modal Edit
        $('#editCol2').val(c3); 
        if (tinymce.get('editCol3')) tinymce.get('editCol3').setContent(c2); else $('#editCol3').val(c2);
        $('#editCol3').parent().css('order', '2');
        $('#editCol2').parent().css('order', '3');
    }
    
    $('#editCol4').val(c4); $('#editCol5').val(c5); $('#editCol6').val(c6); $('#editCol7').val(c7); 
    $('#editRowModal').modal('show'); 
}

function saveEditRow() {
    let c1 = $('#editCol1').val(); 
    let c2_input = $('#editCol2').val(); 
    let c3_input = tinymce.get('editCol3') ? tinymce.get('editCol3').getContent().trim() : $('#editCol3').val().trim();
    
    let c2 = currentSheetName.toLowerCase() === 'thông báo' ? c2_input : c3_input;
    let c3 = currentSheetName.toLowerCase() === 'thông báo' ? c3_input : c2_input;
    
    let c4 = $('#editCol4').val(); 
    
    // --- CODE MỚI: TỰ ĐỘNG TẠO NGÀY CẬP NHẬT ---
    let c5 = $('#editCol5').val(); 
    if (currentSheetName.toLowerCase() === 'thông báo') {
        let now = new Date();
        let pad = (n) => String(n).padStart(2, '0');
        // Định dạng HH:MM DD/MM/YYYY
        c5 = `${pad(now.getHours())}:${pad(now.getMinutes())} ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    }
    // -------------------------------------------
    
    let c6 = $('#editCol6').val(); let c7 = $('#editCol7').val();
    
    let btn = $('#btnSaveEditRow'); btn.html('<i class="fa-solid fa-spinner fa-spin"></i>').prop('disabled', true);
    postToGAS({ action: "editSheetRow", sheetName: currentSheetName, rowIndex: editRowIndexVar, col1: c1, col2: c2, col3: c3, col4: c4, col5: c5, col6: c6, col7: c7 }, res => { 
        alert(res); 
        btn.html('Lưu thay đổi').prop('disabled', false); 
        $('#editRowModal').modal('hide'); 
        loadDataByHocPhan(currentSheetName); 
    });
}

        function deleteRowItem(sheetRowIndex) { if(!confirm("Bạn có chắc chắn muốn xóa dữ liệu này? Hành động này không thể hoàn tác.")) return; postToGAS({ action: "deleteSheetRow", sheetName: currentSheetName, rowIndex: sheetRowIndex }, res => { alert(res); loadDataByHocPhan(currentSheetName); }); }
        function moveRowItem(sheetRowIndex, direction) { postToGAS({ action: "moveSheetRow", sheetName: currentSheetName, rowIndex: sheetRowIndex, direction: direction }, function(res) { if(res.includes("Lỗi") || res.includes("Đã ở")) alert(res); else loadDataByHocPhan(currentSheetName); }, function() { alert("Lỗi khi di chuyển!"); }); }
        
       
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
function renderUserInfo() {
    let sidebarUserInfo = $('#sidebarUserInfo');
    
    // Nếu là Sinh viên/Admin thực sự đã đăng nhập
    if (currentUser && !currentUser.isGuest) {
        
        // 1. Kiểm tra xem tài khoản này có phải là Admin hay không
        let isUserAdmin = isAdmin || (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008");

        // 2. TỰ ĐỘNG LẤY TÊN TỪ SHEET (Không nhập thủ công)
        // - Admin: Lấy tên gốc đầy đủ (currentUser.name)
        // - Sinh viên: Cắt lấy 2 chữ cuối (getNaturalShortName)
        let displayName = getNaturalShortName(currentUser.name);

        // 3. Đổ tên ra thanh Sidebar
        $('#sidebarUserName').text(displayName);
        
        // 4. Các vị trí khác trên trang (Hồ sơ, Popover) luôn hiện tên đầy đủ từ Sheet
        $('#sidebarUserMSSV').text(currentUser.mssv);
        $('#popoverUserTitle').text(currentUser.name + " - " + currentUser.mssv);
        $('#pageProfileName').text(currentUser.name);
        $('#pageProfileMSSV').text('MSSV: ' + currentUser.mssv);

        updateAvatarDisplay(currentUser.avatar);
        
        // ... (Phần code bên dưới giữ nguyên) ...
        $('#profChuyenNganh').val(currentUser.chuyenNganh || '');
        $('#profKhoa').val(currentUser.khoa || '');
        $('#profKhoaHoc').val(currentUser.khoaHoc || '');
        $('#profNhom').val(currentUser.nhom || '');

        if (isUserAdmin) {
            $('#btnAdminLoginToggle').removeClass('d-none').addClass('d-flex');
            $('#btnAdminManageUsers').removeClass('d-none').addClass('d-flex');
            $('#btnAdminMasterTkb').removeClass('d-none').addClass('d-flex');
            $('#pageProfileRole').removeClass('bg-secondary').addClass('bg-danger').text('Quản trị viên (Admin)');
        } else {
            $('#btnAdminLoginToggle').addClass('d-none').removeClass('d-flex');
            $('#btnAdminManageUsers').addClass('d-none').removeClass('d-flex');
            $('#btnAdminMasterTkb').addClass('d-none').removeClass('d-flex');
            $('#pageProfileRole').removeClass('bg-danger').addClass('bg-secondary').text('Sinh viên');
        }

        sidebarUserInfo.removeClass('d-none');
        $('#btnNavTongHop, #btnNavTKB, #btnNavShareCode').removeClass('d-none');
    } else {
        // ... (Phần xử lý tài khoản Khách phía dưới giữ nguyên) 
        // Trạng thái Khách: Hiển thị nút "Đăng nhập" trên Sidebar
        sidebarUserInfo.removeClass('d-none');
        $('#sidebarUserName').text("Khách");
        $('#sidebarUserMSSV').text("Chưa đăng nhập");
        $('#popoverUserTitle').text("Tài khoản Khách");
        
        // Cập nhật lại menu sổ xuống thành nút Đăng nhập
        $('#sidebarUserInfo .dropdown-menu').html(`
            <div class="text-center mb-3 mt-1">
                <span class="fw-bold text-muted" style="font-size: 14px;">Bạn đang ở chế độ Khách</span>
            </div>
            <button class="btn w-100 fw-bold text-white" onclick="window.location.href='login.html'" style="background-color: #0f4c81; border-radius: 25px; font-size: 14px; padding: 8px 0;">
                <i class="fa-solid fa-right-to-bracket me-2"></i>Đăng nhập Sinh viên
            </button>
        `);
	// Thay vì chỉ ẩn 4 nút, ta ẨN SẠCH sẽ các nút chức năng luôn!
$('#btnNavTongHop, #btnNavTKB, #gpaNavContainer, #btnNavShareCode, #btnNavThongBao').addClass('d-none');
$('button[onclick="refreshCurrentCourseData()"]').addClass('d-none');
    }
}
function saveUserProfile() {
    if (!currentUser) return;
    
    // Lấy dữ liệu người dùng gõ vào ô
    let cNganh = $('#profChuyenNganh').val().trim();
    let cKhoa = $('#profKhoa').val().trim();
    let cKhoaHoc = $('#profKhoaHoc').val().trim();
    let cNhom = $('#profNhom').val().trim();
    
    let btn = $('#btnSaveProfile'); 
    let originalHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i>Đang lưu...').prop('disabled', true);
    
    // Đóng gói và Gửi dữ liệu về GAS
    postToGAS({ 
        action: "updateUserProfile", 
        mssv: currentUser.mssv, 
        chuyenNganh: cNganh, 
        khoa: cKhoa, 
        khoaHoc: cKhoaHoc, 
        nhom: cNhom 
    }, function(res) { 
        alert(res); 
        
        // Cập nhật lại bộ nhớ trình duyệt ngay lập tức
        currentUser.chuyenNganh = cNganh;
        currentUser.khoa = cKhoa;
        currentUser.khoaHoc = cKhoaHoc;
        currentUser.nhom = cNhom;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        btn.html(originalHtml).prop('disabled', false); 
    }, function() { 
        alert("Lỗi kết nối máy chủ! Không thể lưu hồ sơ."); 
        btn.html(originalHtml).prop('disabled', false); 
    });
}
// --- BẮT ĐẦU ĐOẠN CODE CẦN DÁN VÀO CUỐI FILE config.js ---

// 1. Đoạn này giúp sửa lỗi không bấm được vào menu xổ xuống khi dùng TinyMCE trong bảng nhỏ (Modal)
$(document).on('focusin', function(e) {
    if ($(e.target).closest(".tox-tinymce, .tox-tinymce-aux, .moxman-window, .tam-assetmanager-root").length) {
        e.stopImmediatePropagation();
    }
});

// 2. Đoạn cài đặt khung soạn thảo
$(document).ready(function() {
    tinymce.init({
        selector: '#txtCol3, #insertCol3, #editCol3', 
	entity_encoding: 'raw',
        plugins: 'table lists link advlist', 
        
        // NHÌN DÒNG NÀY NHÉ: Em đã thêm chữ "lineheight" vào cạnh chữ fontsize
        toolbar: 'undo redo | blocks fontfamily fontsize lineheight | bold italic underline | forecolor backcolor | alignleft aligncenter alignright alignjustify | table | bullist numlist | link',
        toolbar_mode: 'wrap', 
        // NHÌN DÒNG NÀY NHÉ: Đây là chỗ khai báo các mức khoảng cách dòng cho menu
        line_height_formats: '1 1.15 1.2 1.5 1.8 2.0 2.5 3.0',
        
        menubar: false,
        height: 350,
        branding: false,
        setup: function (editor) {
            editor.on('change', function () {
                editor.save(); 
            });
        }
    });
});

// HÀM MỞ TÀI LIỆU TRỰC TIẾP TRÊN WEB
window.openDocumentViewer = function(url, title) {
    // Tự động nhảy tab mới và dừng lệnh ngay nếu là link Upcoder
    if (url.includes('test.upcoder.xyz') || url.includes('upcoder.xyz')) {
        window.open(url, '_blank');
        return; 
    }

    let urlLower = (url || "").toLowerCase();
    let titleLower = (title || "").toLowerCase();
    
    // ======================================================
    // 2. ÉP MỞ TAB MỚI CHO GOOGLE DOC, WORD TRÊN CẢ ĐIỆN THOẠI & MÁY TÍNH
    // ======================================================
    // Nâng cấp nhận diện link Word, Google Docs (kể cả link Office live)
    let isDocOrWord = urlLower.includes('docs.google.com/document') || 
                      urlLower.includes('docs.google.com/word') ||
                      urlLower.includes('word-edit.officeapps.live.com') ||
                      /\.docx?(?:[?#]|$)/.test(urlLower) || 
                      /\.docx?/.test(titleLower) ||
                      titleLower.includes('word') || 
                      titleLower.includes('doc');
    
    // Nếu là file Word hoặc Google Docs thì mở tab mới luôn, không dùng iframe trên cả mobile lẫn máy tính
    if (isDocOrWord) {
        // Cách tối ưu để mở tab mới trên mọi thiết bị, tránh bị chặn Popup
        let a = document.createElement('a');
        a.href = url;
        a.target = '_blank';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return; // Chốt chặn cuối cùng, tuyệt đối không cho code chạy tiếp xuống Iframe bên dưới
    }

    // ======================================================
    // CODE RENDER IFRAME (DÀNH CHO PDF, VIDEO, GOOGLE DRIVE PREVIEW)
    // ======================================================
    let embedUrl = url;
    
    // Tự động chuyển link Google Drive sang chế độ preview để xem trực tiếp
    if (url.includes('drive.google.com/file/d/')) {
        embedUrl = url.replace(/\/view.*$/, '/preview');
    }
    else if (url.includes('youtube.com') || url.includes('youtu.be')) {
        let videoId = "";
        
        if (url.includes('youtu.be/')) {
            videoId = url.split('youtu.be/')[1].split('?')[0].split('&')[0];
        } else if (url.includes('youtube.com/shorts/')) {
            videoId = url.split('youtube.com/shorts/')[1].split('?')[0].split('&')[0];
        } else if (url.includes('youtube.com/watch')) {
            try {
                let urlObj = new URL(url);
                videoId = urlObj.searchParams.get('v');
            } catch(e) {
                let match = url.match(/v=([^&]+)/);
                if (match) videoId = match[1];
            }
        }
        
        if (videoId) {
            // Thêm origin để xác thực tên miền tránh lỗi cấu hình Player 153
            let currentOrigin = window.location.origin !== "null" ? window.location.origin : "";
            embedUrl = `https://www.youtube.com/embed/${videoId}?enablejsapi=1${currentOrigin ? '&origin=' + encodeURIComponent(currentOrigin) : ''}`;
        }
    }
    
   let cleanTitle = $('<div>').html(title).text();
    $('#docViewerTitle').html(`<i class="fa-solid fa-file-lines me-2"></i> ${cleanTitle || 'Xem tài liệu'}`);
    
    if (currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008")) {
        $('#btnOpenInNewTab').removeClass('d-none').off('click').on('click', function() { window.open(url, '_blank'); });
    } else {
        $('#btnOpenInNewTab').addClass('d-none');
    }
        // --- KẾT THÚC ---
        
        // --- GẮN DỮ LIỆU ĐỊNH DANH VÀO SIDEBAR ---
    
    
    // Bật trạng thái Loading
    $('#docLoading').show();
    $('#docViewerIframe').attr('src', embedUrl);
    $('#documentViewerModal').modal('show');
}

// Dọn dẹp iframe khi đóng để tránh rò rỉ bộ nhớ
$(document).ready(function() {
    $('#documentViewerModal').on('hidden.bs.modal', function () {
        $('#docViewerIframe').attr('src', '');
        
        // ĐÃ XÓA: Lệnh setDetailedView ở đây đã được xóa đi
        // để nhường cho hàm hidden.bs.modal tổng (ở bên dưới) xử lý,
        // nhằm chặn triệt để lỗi báo cáo đúp (Double-Ping) sinh ra rác lịch sử.
    });
});
$(document).ready(function() {
    checkSessionExpiryOnLoad();  // Kiểm tra phiên đăng nhập ngay khi mở trang[cite: 1]
    initInactivityTracker();     // Lắng nghe thao tác để tính thời gian chờ 1 tiếng[cite: 1]
});
// 1. Hàm chuyển đổi ngày giờ sang chuẩn Việt Nam (UTC+7) định dạng YYYY-MM-DD HH:MM:SS
// 1. Hàm chuyển đổi ngày giờ sang chuẩn Việt Nam định dạng DD/MM/YYYY HH:MM:SS
function formatVNDateTime(dateStr) {
    if (!dateStr || dateStr === "Chưa từng truy cập") return "Chưa từng truy cập";
    let d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr; // Trả về chuỗi gốc nếu không parse được

    // Tính toán bù trừ múi giờ để luôn ra đúng giờ Việt Nam (UTC+7)
    let utc = d.getTime() + (d.getTimezoneOffset() * 60000);
    let vnTime = new Date(utc + (3600000 * 7));

    let pad = (n) => String(n).padStart(2, '0');
    // Đảo ngược vị trí để ra chuẩn Ngày/Tháng/Năm
    return `${pad(vnTime.getDate())}/${pad(vnTime.getMonth() + 1)}/${vnTime.getFullYear()} ${pad(vnTime.getHours())}:${pad(vnTime.getMinutes())}:${pad(vnTime.getSeconds())}`;
}

function fetchUserAccessHistory() {
    let tbody = $('#accessHistoryTableBody');
    tbody.html('<tr><td colspan="10" class="text-center text-muted py-5"><i class="fa-solid fa-spinner fa-spin fs-3 mb-2"></i><br>Đang tải lịch sử truy cập...</td></tr>');

    $.ajax({
        url: SCRIPT_URL + "?action=getAllUsersAccessHistory",
        method: "GET",
        dataType: "json",
        success: function(users) {
            if (!users || users.length === 0) {
                tbody.html('<tr><td colspan="10" class="text-center text-muted py-4">Chưa có dữ liệu thành viên.</td></tr>');
                return;
            }

            users.sort((a, b) => new Date(b.lastActive) - new Date(a.lastActive));

            let html = '';
            users.forEach((u, index) => {
                let statusBadge = '<span class="fw-bold text-muted" style="font-size: 14.5px;"><i class="fa-solid fa-circle me-1" style="font-size: 10px;"></i> Ngoại tuyến</span>';
                
                if (u.lastActive && u.lastActive !== "Chưa từng truy cập") {
                    let lastTime = new Date(u.lastActive).getTime();
                    let nowTime = new Date().getTime();
                    let diffMinutes = (nowTime - lastTime) / (1000 * 60);

                    if (diffMinutes <= 5) {
                        statusBadge = '<span class="fw-bold text-success" style="font-size: 14.5px;"><i class="fa-solid fa-circle fa-beat me-1" style="font-size: 10px;"></i> Đang hoạt động</span>';
                    } else if (diffMinutes <= 60) {
                        statusBadge = `<span class="fw-bold" style="color: #d97706; font-size: 14.5px;"><i class="fa-solid fa-clock me-1"></i> ${Math.floor(diffMinutes)} phút trước</span>`;
                    }
                }

                // Hàm định dạng UI cho các Mục xem
               const formatSection = (sectionName) => {
                    let formatted = sectionName;
                    if (sectionName !== "Không rõ" && sectionName !== "Chưa có" && sectionName !== "") {
                        // Đã xóa thẻ <br> và đổi ms-2 thành mx-1 để icon cách đều 2 bên
                        formatted = sectionName.replace(/\s-\s/g, ' <i class="fa-solid fa-arrow-turn-up fa-rotate-90 text-secondary mx-1" style="font-size: 12px;"></i> ');
                        return `<div class="fw-bold text-start d-inline-block" style="color: #0284c7; font-size: 14.5px; line-height: 1.5; word-wrap: break-word;">${formatted}</div>`;
                    }
                    return `<span class="fw-bold text-muted" style="font-size: 14.5px;">${sectionName}</span>`;
                };

                let currentSectionText = formatSection(u.lastView || "Không rõ");
                let prevSection1Text = formatSection(u.prevView1 || "Chưa có");
                let prevSection2Text = formatSection(u.prevView2 || "Chưa có");
                let prevSection3Text = formatSection(u.prevView3 || "Chưa có");

                html += `
                <tr style="height: 65px;">
                    <td class="fw-bold text-muted" style="font-size: 15px;">${index + 1}</td>
                    <td class="fw-bold text-primary" style="font-size: 15px;">${u.mssv}</td>
                    <td class="text-start fw-bold text-dark" style="font-size: 15px;">${u.name}</td>
                    
                    <!-- Lần đầu -->
                    <td class="font-monospace text-muted fw-bold" style="font-size: 13.5px;">${formatVNDateTime(u.firstAccess)}</td>
                    
                    <!-- 3 Mục phía trước -->
                    <td>${prevSection3Text}</td>
                    <td>${prevSection2Text}</td>
                    <td>${prevSection1Text}</td>
                    
                    <!-- Mục đang xem -->
                    <td>${currentSectionText}</td>
                    
                    <td class="font-monospace text-muted fw-bold" style="font-size: 13.5px;">${formatVNDateTime(u.lastActive)}</td>
                    <td>${statusBadge}</td>
                </tr>`;
            });

            tbody.html(html);
        },
        error: function() {
            tbody.html('<tr><td colspan="10" class="text-center text-danger py-4"><i class="fa-solid fa-triangle-exclamation me-1"></i> Không thể tải dữ liệu!</td></tr>');
        }
    });
}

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

