// =========================================================================
// TRANGWEB/modules/admin.js — QUẢN TRỊ HỆ THỐNG: THÀNH VIÊN, LỊCH SỬ TRUY CẬP & MASTER TKB
// =========================================================================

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

window.syncAdminRowFormsLayout = function(sheetName) {
    let isThongBao = String(sheetName || currentSheetName || '').trim().toLowerCase() === 'thông báo';

    const applyModalLayout = (prefix) => {
        let p1 = $(`#${prefix}Col1`).parent();
        let p2 = $(`#${prefix}Col2`).parent();
        let p3 = $(`#${prefix}Col3`).parent();
        let p4 = $(`#${prefix}Col4`).parent();
        let p5 = $(`#${prefix}Col5`).parent();
        let p6 = $(`#${prefix}Col6`).parent();
        let p7 = $(`#${prefix}Col7`).parent();

        if (isThongBao) {
            p5.show(); p6.show(); p7.show();

            $(`#${prefix}Col1`).prev('label').html('Cột A — STT / Trạng thái');
            $(`#${prefix}Col2`).prev('label').html('Cột B — Tiêu đề');
            $(`#${prefix}Col3`).prev('label').html('Cột C — Nội dung chi tiết <button type="button" class="btn btn-sm text-white py-0 px-2 ms-2 rounded-pill shadow-sm fw-bold" style="font-size: 11px; background-color: var(--accent-red);" onclick="insertDeadlineTag(\'c3\', this, event)"><i class="fa-solid fa-clock"></i> Hẹn giờ Đếm ngược</button>');
            $(`#${prefix}Col4`).prev('label').html('Cột D — Ngày đăng');
            $(`#${prefix}Col5`).prev('label').html('Cột E — Ngày cập nhật');
            $(`#${prefix}Col6`).prev('label').html('Cột F — Đường link đính kèm');
            $(`#${prefix}Col7`).prev('label').html('Cột G — Ghi chú <button type="button" class="btn btn-sm text-white py-0 px-2 ms-2 rounded-pill shadow-sm fw-bold" style="font-size: 11px; background-color: #6b7280;" onclick="insertDeadlineTag(\'c7\', this, event)"><i class="fa-solid fa-clock"></i> Hẹn giờ Ẩn bài</button>');

            p1.attr('class', 'col-md-4').css('order', '1');
            p2.attr('class', 'col-md-8').css('order', '2');
            p3.attr('class', 'col-12').css('order', '3');
            p4.attr('class', 'col-md-6').css('order', '4');
            p5.attr('class', 'col-md-6').css('order', '5');
            p6.attr('class', 'col-md-6').css('order', '6');
            p7.attr('class', 'col-md-6').css('order', '7');
        } else {
            p5.show(); p6.hide(); p7.hide();

            // Sắp xếp đúng thứ tự Sheet Học phần: Cột A -> B -> C -> D -> E
            $(`#${prefix}Col1`).prev('label').text('Cột A — STT / Phần / Chương / Bài');
            $(`#${prefix}Col3`).prev('label').text('Cột B — Tên bài học / Nội dung hiển thị');
            $(`#${prefix}Col2`).prev('label').text('Cột C — Đường link tài liệu (hoặc [LOAD_WEB]/[LOAD_IFRAME])');
            $(`#${prefix}Col4`).prev('label').text('Cột D — Ghi chú (ĐĂNG=..., UPDATE=..., Ảnh)');
            $(`#${prefix}Col5`).prev('label').text('Cột E — Tải file (Gõ DOWNLOAD)');

            p1.attr('class', 'col-12').css('order', '1');
            p3.attr('class', 'col-12').css('order', '2');
            p2.attr('class', 'col-12').css('order', '3');
            p4.attr('class', 'col-md-7').css('order', '4');
            p5.attr('class', 'col-md-5').css('order', '5');
        }
    };

    applyModalLayout('insert');
    applyModalLayout('edit');

    // Đồng bộ luôn cho Bảng Thêm nhanh trên đầu trang (#adminAddFormContent)
    if (isThongBao) {
        $('#txtCol5, #txtCol6, #txtCol7').parent().show();
        $('#txtCol1').prev('label').html('Cột A — STT / Trạng thái');
        $('#txtCol2').prev('label').html('Cột B — Tiêu đề');
        $('#txtCol3').prev('label').html('Cột C — Nội dung chi tiết <button type="button" class="btn btn-sm text-white py-0 px-2 ms-2 rounded-pill shadow-sm fw-bold" style="font-size: 11px; background-color: var(--accent-red);" onclick="insertDeadlineTag(\'c3\', this, event)"><i class="fa-solid fa-clock"></i> Hẹn giờ Đếm ngược</button>');
        $('#txtCol4').prev('label').html('Cột D — Ngày đăng');
        $('#txtCol5').prev('label').html('Cột E — Ngày cập nhật');
        $('#txtCol6').prev('label').html('Cột F — Đường link đính kèm');
        $('#txtCol7').prev('label').html('Cột G — Ghi chú <button type="button" class="btn btn-sm text-white py-0 px-2 ms-2 rounded-pill shadow-sm fw-bold" style="font-size: 11px; background-color: #6b7280;" onclick="insertDeadlineTag(\'c7\', this, event)"><i class="fa-solid fa-clock"></i> Hẹn giờ Ẩn bài</button>');

        $('#txtCol1').parent().attr('class', 'col-md-2').css('order', '1');
        $('#txtCol2').parent().attr('class', 'col-md-10').css('order', '2');
        $('#txtCol3').parent().attr('class', 'col-12').css('order', '3');
        $('#txtCol4').parent().attr('class', 'col-md-3').css('order', '4');
        $('#txtCol5').parent().attr('class', 'col-md-3').css('order', '5');
        $('#txtCol6').parent().attr('class', 'col-md-3').css('order', '6');
        $('#txtCol7').parent().attr('class', 'col-md-3').css('order', '7');
    } else {
        $('#txtCol5').parent().show();
        $('#txtCol6, #txtCol7').parent().hide();
        $('#txtCol1').prev('label').text('Cột A — STT / Phần / Chương / Bài');
        $('#txtCol3').prev('label').text('Cột B — Tên bài học / Nội dung hiển thị');
        $('#txtCol2').prev('label').text('Cột C — Đường link tài liệu');
        $('#txtCol4').prev('label').text('Cột D — Ghi chú');
        $('#txtCol5').prev('label').text('Cột E — Tải file (Gõ DOWNLOAD)');

        $('#txtCol1').parent().attr('class', 'col-md-3').css('order', '1');
        $('#txtCol3').parent().attr('class', 'col-md-9').css('order', '2');
        $('#txtCol2').parent().attr('class', 'col-md-5').css('order', '3');
        $('#txtCol4').parent().attr('class', 'col-md-4').css('order', '4');
        $('#txtCol5').parent().attr('class', 'col-md-3').css('order', '5');
    }
};

function updateRowModalPreview(prefix) {
    let isThongBao = String(currentSheetName || '').trim().toLowerCase() === 'thông báo';
    let c1 = $(`#${prefix}Col1`).val().trim();
    let c2 = $(`#${prefix}Col2`).val().trim();
    let c4 = $(`#${prefix}Col4`).val().trim();
    let c5 = $(`#${prefix}Col5`).val().trim();

    if (isThongBao) {
        $(`#${prefix}PreviewTitle`).text(c2 !== '' ? c2 : '[Tiêu đề sẽ hiển thị ở đây]');
        $(`#${prefix}PreviewDate`).text(c4 !== '' ? c4 : 'Vừa xong');
    } else {
        let cleanC1 = c1.replace(/<[^>]*>?/gm, '').trim();
        $(`#${prefix}PreviewTitle`).text(cleanC1 !== '' ? cleanC1 : (currentSheetName || '[STT / Mục học phần]'));
        let metaParts = [];
        if (c4) metaParts.push(`Ghi chú: ${c4}`);
        if (/\bdownload\b/i.test(c5)) metaParts.push('Cho phép Tải file');
        if (c2) metaParts.push(`Link: ${c2}`);
        $(`#${prefix}PreviewDate`).text(metaParts.length ? metaParts.join(' | ') : 'Chưa có ghi chú / link');
    }

    let editor = tinymce.get(`${prefix}Col3`);
    let contentHTML = editor ? editor.getContent() : $(`#${prefix}Col3`).val();
    if (!contentHTML || !contentHTML.trim()) {
        $(`#${prefix}PreviewContent`).html('<span class="text-muted fst-italic">[Nội dung bài đăng sẽ hiển thị ở đây]</span>');
    } else {
        let processed = contentHTML;
        if (!/(<p>|<table>|<br>|<br\s*\/?>)/i.test(processed)) {
            processed = processed.replace(/\n/g, '<br>');
        }
        $(`#${prefix}PreviewContent`).html(processed);
        if (typeof applyKaTeX === 'function') applyKaTeX(`${prefix}PreviewContent`);
    }
}

function openInsertRowModal(sheetRowIndex) {
    insertRowIndexVar = sheetRowIndex;
    $('#insertCol1, #insertCol2, #insertCol4, #insertCol5, #insertCol6, #insertCol7').val('');
    if (tinymce.get('insertCol3')) tinymce.get('insertCol3').setContent(''); else $('#insertCol3').val('');

    syncAdminRowFormsLayout(currentSheetName);
    updateRowModalPreview('insert');
    $('#insertRowModal').modal('show');
}

function saveInsertRow() {
    let c1 = $('#insertCol1').val().trim();
    let c2_input = $('#insertCol2').val().trim();
    let c3_input = tinymce.get('insertCol3') ? tinymce.get('insertCol3').getContent().trim() : $('#insertCol3').val().trim();

    let c2 = currentSheetName.toLowerCase() === 'thông báo' ? c2_input : c3_input;
    let c3 = currentSheetName.toLowerCase() === 'thông báo' ? c3_input : c2_input;

    let c4 = $('#insertCol4').val().trim();
    if (currentSheetName.toLowerCase() === 'thông báo' && c4 === '') {
        let now = new Date();
        let pad = (n) => String(n).padStart(2, '0');
        c4 = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    }

    let c5 = $('#insertCol5').val().trim(); let c6 = $('#insertCol6').val().trim(); let c7 = $('#insertCol7').val().trim();
    if (!c1 && !c2) { alert("Vui lòng nhập nội dung!"); return; }

    let btn = $('#btnSaveInsertRow'); btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý...').prop('disabled', true);
    postToGAS({ action: "insertSheetRowAfter", sheetName: currentSheetName, rowIndex: insertRowIndexVar, col1: c1, col2: c2, col3: c3, col4: c4, col5: c5, col6: c6, col7: c7 }, res => {
        alert(res);
        btn.html('<i class="fa-solid fa-check me-1"></i> Chèn nội dung').prop('disabled', false);
        $('#insertRowModal').modal('hide');
        loadDataByHocPhan(currentSheetName);
    });
}

let editRowIndexVar = -1;

function openEditRowModal(sheetRowIndex, c1, c2, c3, c4, c5, c6, c7) {
    editRowIndexVar = sheetRowIndex;
    syncAdminRowFormsLayout(currentSheetName);

    $('#editCol1').val(c1);
    if (currentSheetName.toLowerCase() === 'thông báo') {
        $('#editCol2').val(c2);
        if (tinymce.get('editCol3')) tinymce.get('editCol3').setContent(c3); else $('#editCol3').val(c3);
    } else {
        $('#editCol2').val(c3);
        if (tinymce.get('editCol3')) tinymce.get('editCol3').setContent(c2); else $('#editCol3').val(c2);
    }

    $('#editCol4').val(c4);
    $('#editCol5').val(c5);
    $('#editCol6').val(c6);
    $('#editCol7').val(c7);

    updateRowModalPreview('edit');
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

function loadAdminUserManageView() {
    document.title = "Quản lý Thành viên | Admin";
    
    // Gọi hàm reset gốc để ẩn các trang khác
    resetNavActive();
    
    // Đóng dropdown popover nếu đang mở
    let dropdownMenu = document.querySelector('#sidebarUserInfo .dropdown-menu');
    if(dropdownMenu) dropdownMenu.classList.remove('show');
    
    // Hiển thị section Quản lý
    $('#adminUserManageSection').removeClass('d-none');
    
    // Đóng sidebar trên mobile
    if(window.innerWidth < 992) { sidebar.classList.remove('show'); overlay.classList.remove('show'); }
}

// 2. Chèn logic ẩn Admin Section vào hàm resetNavActive hiện có
const originalResetNavForAdmin = resetNavActive;

resetNavActive = function() {
    originalResetNavForAdmin(); // Gọi lại hàm cũ
    $('#adminUserManageSection').addClass('d-none'); // Ẩn giao diện quản lý
};

// 3. Hàm gọi dữ liệu của sinh viên từ Backend
function adminFetchUserData() {
    let targetMSSV = $('#adminSearchMSSV').val().trim();
    if (!targetMSSV) { alert("Vui lòng nhập MSSV!"); $('#adminSearchMSSV').focus(); return; }
    
    let area = $('#adminUserDetailArea');
    area.removeClass('d-none').html('<div class="text-center py-5 text-muted"><i class="fa-solid fa-spinner fa-spin fs-2 mb-2"></i><br>Đang lấy dữ liệu hệ thống của ' + targetMSSV + '...</div>');
    
    /* 
       GHI CHÚ BACKEND:
       Bạn cần tạo endpoint `adminGetUserData` trong Google Apps Script.
       Nó cần trả về JSON gồm: { tkb: [...], deadlines: [...], registeredCourses: [...] }
    */
    
    $.ajax({
        url: SCRIPT_URL + "?action=adminGetUserData&targetMssv=" + targetMSSV + "&adminMssv=" + currentUser.mssv,
        method: "GET",
        dataType: "json",
        success: function(data) {
			
            renderAdminUserDetail(targetMSSV, data);
        },
        error: function() {
            // MOCK DATA: Hiển thị giao diện giả lập nếu server chưa có hàm này
            area.html(`
                <div class="alert alert-warning fw-bold">
                    <i class="fa-solid fa-triangle-exclamation"></i> Không thể kết nối hoặc Backend chưa tích hợp hàm <code>adminGetUserData</code>.
                    Dưới đây là giao diện mẫu (Mock UI):
                </div>
                ${generateAdminTablesMockHTML(targetMSSV)}
            `);
        }
    });
}

// 4. Hàm Render HTML Bảng điều khiển can thiệp
function generateAdminTablesMockHTML(mssv) {
    return `
        <h5 class="text-danger border-bottom border-danger-subtle pb-2 mb-4">
            <i class="fa-solid fa-user-graduate me-2"></i>Hồ sơ dữ liệu: <span class="fw-bold">${mssv}</span>
        </h5>
        
        <!-- BẢNG 1: THỜI KHÓA BIỂU -->
        <div class="d-flex justify-content-between align-items-center mb-2 mt-4">
            <h6 class="fw-bold text-primary m-0"><i class="fa-solid fa-calendar-days me-2"></i>Thời khóa biểu cá nhân</h6>
            <button class="btn btn-sm btn-outline-primary fw-bold"><i class="fa-solid fa-plus"></i> Thêm lịch</button>
        </div>
        <div class="table-responsive bg-white rounded border shadow-sm mb-4">
            <table class="table table-bordered table-hover m-0 align-middle text-center">
                <thead style="background: #0f4c81; color: white;">
                    <tr><th>Môn học</th><th>Thứ & Tiết</th><th>Phòng</th><th>Thao tác (Admin)</th></tr>
                </thead>
                <tbody>
                    <tr>
                        <td class="text-start fw-bold text-primary">Toán rời rạc</td>
                        <td>Thứ 3 (1-3)</td>
                        <td>B.112</td>
                        <td>
                            <button class="btn btn-sm btn-warning py-1 px-2"><i class="fa-solid fa-pen"></i></button>
                            <button class="btn btn-sm btn-danger py-1 px-2"><i class="fa-solid fa-trash"></i></button>
                        </td>
                    </tr>
                    <!-- Data dòng chảy vào đây -->
                </tbody>
            </table>
        </div>

        <!-- BẢNG 2: DEADLINES -->
        <div class="d-flex justify-content-between align-items-center mb-2 mt-4">
            <h6 class="fw-bold text-danger m-0"><i class="fa-solid fa-thumbtack me-2"></i>Deadlines & Sự kiện</h6>
            <button class="btn btn-sm btn-outline-danger fw-bold"><i class="fa-solid fa-plus"></i> Thêm DL</button>
        </div>
        <div class="table-responsive bg-white rounded border shadow-sm mb-4">
            <table class="table table-bordered table-hover m-0 align-middle text-center">
                <thead class="bg-danger text-white">
                    <tr><th>Tiêu đề</th><th>Thời gian</th><th>Thao tác (Admin)</th></tr>
                </thead>
                <tbody>
                    <tr><td colspan="3" class="text-muted py-3">Chưa có dữ liệu...</td></tr>
                </tbody>
            </table>
        </div>
    `;
}

// 5. Hàm Render thực tế khi có Data từ Backend (Hoàn thiện chức năng can thiệp Thêm/Sửa/Xóa)
function renderAdminUserDetail(mssv, data) {
    let area = $('#adminUserDetailArea');

    if (!data || data.error) {
        area.html(
            '<div class="alert alert-danger fw-bold shadow-sm">' +
                '<i class="fa-solid fa-triangle-exclamation me-2"></i> Lỗi: ' + (data.error || 'Không thể lấy dữ liệu từ máy chủ.') +
            '</div>'
        );
        return;
    }
// ========================================================
    // BƯỚC 1: Đồng bộ dữ liệu của Sinh viên vào biến toàn cục 
    // để các Form Sửa gốc của hệ thống có thể hiển thị đúng dữ liệu
    // ========================================================
    if (data.tkb) {
        // Đã xóa chữ "window." ở đây
        globalTkbData = data.tkb.map(function(row) {
            return {
                thu: parseInt(row[0]) || 0, tietBd: parseInt(row[1]) || 0, soTiet: parseInt(row[2]) || 1,
                thoiGian: row[3] || "", hinhThuc: row[4] || "", mon: row[5] || "", phong: row[6] || "",
                gv: row[7] || "", color: row[8] || "#e0f2fe", ngayBatDau: row[9] || "", ngayKetThuc: row[10] || "",
                ngayNgoaiLe: row[11] || "", sheetRowIndex: row[12], isSystem: String(row[12]).startsWith('SYS_')
            };
        });
    }

    if (data.deadlines) {
        // Đã xóa chữ "window." ở đây
        globalDeadlineData = data.deadlines.map(function(row) {
            return {
                title: row[1], duration: row[2], tag: row[3], icon: row[4], emoji: row[5],
                dateStart: row[6] || "", dateEnd: row[7] || "", 
                sheetRowIndex: row[8], isSystem: String(row[8]).startsWith('SYS_')
            };
        });
    }
    
    // ========================================================
    // BƯỚC 2: CÁC HÀM XỬ LÝ SỰ KIỆN CHO ADMIN 
    // (Mượn danh MSSV của sinh viên để gửi lệnh lưu/xóa)
    // ========================================================
    window.adminOriginalMssv = currentUser.mssv; // Lưu lại MSSV gốc của Admin để dự phòng

    window.adminAddTkb = function(targetMssv) {
        currentUser.mssv = targetMssv; 
        openAddTkbModal(false);
        $('#tkbPersonalModal').one('hidden.bs.modal', function() {
            currentUser.mssv = window.adminOriginalMssv; // Trả lại MSSV cũ
            adminFetchUserData(); // Tải lại bảng dữ liệu mới
        });
    };

    window.adminEditTkb = function(rowIndex, targetMssv) {
        currentUser.mssv = targetMssv;
        openEditTkbModal(rowIndex);
        $('#tkbPersonalModal').one('hidden.bs.modal', function() {
            currentUser.mssv = window.adminOriginalMssv;
            adminFetchUserData();
        });
    };

    window.adminDeleteTkb = function(rowIndex, targetMssv) {
        if(!confirm("Bạn có chắc muốn xóa lịch học này của sinh viên " + targetMssv + "?")) return;
        postToGAS({ action: "deleteTKBUser", rowIndex: rowIndex, mssv: targetMssv, deleteScope: "all", targetDate: "" }, function(res) {
            alert(res); adminFetchUserData();
        }, function() { alert("Lỗi kết nối khi xóa lịch học."); });
    };

    window.adminAddDeadline = function(targetMssv) {
        currentUser.mssv = targetMssv;
        openAddDeadlineModal();
        $('#deadlinePersonalModal').one('hidden.bs.modal', function() {
            currentUser.mssv = window.adminOriginalMssv;
            adminFetchUserData();
        });
    };

    window.adminEditDeadline = function(rowIndex, targetMssv) {
        currentUser.mssv = targetMssv;
        openEditDeadlineModal(rowIndex);
        $('#deadlinePersonalModal').one('hidden.bs.modal', function() {
            currentUser.mssv = window.adminOriginalMssv;
            adminFetchUserData();
        });
    };

    window.adminDeleteDeadline = function(rowIndex, targetMssv) {
        if(!confirm("Bạn có chắc muốn xóa deadline này của sinh viên " + targetMssv + "?")) return;
        postToGAS({ action: "deleteDeadlineUser", rowIndex: rowIndex, mssv: targetMssv }, function(res) {
            alert(res); adminFetchUserData();
        }, function() { alert("Lỗi kết nối khi xóa deadline."); });
    };

    // ========================================================
    // BƯỚC 3: TẠO GIAO DIỆN HIỂN THỊ
    // ========================================================
    let html = '';
    html += '<h5 class="text-danger border-bottom border-danger-subtle pb-2 mb-4">';
    html += '    <i class="fa-solid fa-user-graduate me-2"></i>Hồ sơ dữ liệu: <span class="fw-bold">' + mssv + '</span>';
    html += '</h5>';
    
html += '<!-- BẢNG 1: THỜI KHÓA BIỂU -->';
    html += '<div class="d-flex justify-content-between align-items-center mb-2 mt-4">';
    html += '    <h6 class="fw-bold text-primary m-0"><i class="fa-solid fa-calendar-days me-2"></i>Thời khóa biểu cá nhân</h6>';
    html += '    <button class="btn btn-sm btn-outline-primary fw-bold" onclick="adminAddTkb(\'' + mssv + '\')"><i class="fa-solid fa-plus"></i> Thêm lịch</button>';
    html += '</div>';
// (BẮT ĐẦU CHÈN HTML BỘ LỌC)
    html += '<div class="row g-3 mb-3 mt-1">';
    html += '    <div class="col-md-6">';
    html += '        <select class="form-select border-primary-subtle fw-bold" id="adminUserTkbNamHoc" onchange="filterAdminUserTkb()">';
    html += '            <option value="">-- Tất cả Năm học --</option>';
    html += '        </select>';
    html += '    </div>';
    html += '    <div class="col-md-6">';
    html += '        <select class="form-select border-primary-subtle fw-bold" id="adminUserTkbHocKy" onchange="filterAdminUserTkb()">';
    html += '            <option value="">-- Tất cả Học kỳ --</option>';
    html += '        </select>';
    html += '    </div>';
    html += '</div>';
    // (KẾT THÚC CHÈN HTML)

    html += '<div class="table-responsive bg-white rounded border shadow-sm mb-4">';
    html += '    <table id="adminUserTkbTable" class="table table-bordered table-hover m-0 align-middle text-center">';
    html += '<div class="table-responsive bg-white rounded border shadow-sm mb-4">';
    html += '    <table class="table table-bordered table-hover m-0 align-middle text-center">';
    html += '        <thead style="background: #0f4c81; color: white;">';
    html += '            <tr>';
    html += '                <th style="width: 30%;">Môn học</th>';
    html += '                <th style="width: 25%;">Thứ & Tiết</th>';
    html += '                <th style="width: 25%;">Phòng / Hình thức</th>';
    html += '                <th style="width: 20%;">Thao tác</th>';
    html += '            </tr>';
    html += '        </thead>';
    html += '        <tbody>';

   if (data.tkb && data.tkb.length > 0) {
        data.tkb.forEach(function(row) {
            let monHoc = row[5] || "Không rõ";
            let thu = row[0] ? (row[0] == 8 ? "Chủ nhật" : "Thứ " + row[0]) : "-";
            let tietBd = parseInt(row[1]);
            let soTiet = parseInt(row[2] || 1);
            let tietHienThi = !isNaN(tietBd) ? ("(Tiết " + tietBd + " - " + (tietBd + soTiet - 1) + ")") : "";
            let phongHienThi = row[6] ? row[6] : (row[4] || "-");
            let sheetRowIndex = row[12] || ""; 
            let isSystem = String(sheetRowIndex).startsWith('SYS_');
            
            let ngayBatDau = row[9] || "";
            let ngayKetThuc = row[10] || "";

            // Gắn data-start và data-end vào từng tr
            html += `<tr class="user-tkb-row" data-start="${ngayBatDau}" data-end="${ngayKetThuc}">`;
            html += '    <td class="text-start fw-bold text-primary">' + monHoc + '</td>';
            html += '    <td>' + thu + ' <br><small class="text-muted">' + tietHienThi + '</small></td>';
            html += '    <td class="fw-bold">' + phongHienThi + '</td>';
            html += '    <td>';
            
            // Ẩn nút sửa/xóa đối với các học phần hệ thống
            if (isSystem) {
                html += '        <span class="badge bg-secondary" style="font-size: 11px;"><i class="fa-solid fa-lock"></i> Hệ thống (Khóa)</span>';
            } else {
                html += '        <button class="btn btn-sm btn-warning py-1 px-2" title="Sửa" onclick="adminEditTkb(\'' + sheetRowIndex + '\', \'' + mssv + '\')"><i class="fa-solid fa-pen"></i> Sửa</button>';
               // Thay phần xóa Deadline của Admin thành:
html += '        <button class="btn btn-sm btn-danger py-1 px-2 ms-1" title="Xóa" onclick="adminDeleteDeadline(\'' + sheetRowIndex + '\', \'' + mssv + '\')"><i class="fa-solid fa-trash"></i> Xóa</button>';
            }
            
            html += '    </td>';
            html += '</tr>';
        });
    } else {
        html += '<tr><td colspan="4" class="text-muted py-4"><i class="fa-regular fa-folder-open fs-3 mb-2"></i><br>Sinh viên chưa có lịch học nào.</td></tr>';
    }

    html += '        </tbody>';
    html += '    </table>';
    html += '</div>';

    html += '<!-- BẢNG 2: DEADLINES -->';
    html += '<div class="d-flex justify-content-between align-items-center mb-2 mt-4">';
    html += '    <h6 class="fw-bold text-danger m-0"><i class="fa-solid fa-thumbtack me-2"></i>Deadlines & Sự kiện</h6>';
    html += '    <button class="btn btn-sm btn-outline-danger fw-bold" onclick="adminAddDeadline(\'' + mssv + '\')"><i class="fa-solid fa-plus"></i> Thêm DL</button>';
    html += '</div>';
    html += '<div class="table-responsive bg-white rounded border shadow-sm mb-4">';
    html += '    <table class="table table-bordered table-hover m-0 align-middle text-center">';
    html += '        <thead class="bg-danger text-white">';
    html += '            <tr>';
    html += '                <th style="width: 35%;">Tiêu đề</th>';
    html += '                <th style="width: 25%;">Thời gian</th>';
    html += '                <th style="width: 20%;">Phân loại</th>';
    html += '                <th style="width: 20%;">Thao tác</th>';
    html += '            </tr>';
    html += '        </thead>';
    html += '        <tbody>';

    if (data.deadlines && data.deadlines.length > 0) {
        data.deadlines.forEach(function(row) {
            let tieuDe = row[1] || "Không rõ";
            let thoiGian = row[2] || "-";
            let tag = row[3] || "-";
            let sheetRowIndex = row[8] || ""; 
            let isSystem = String(sheetRowIndex).startsWith('SYS_');

            html += '<tr>';
            html += '    <td class="text-start fw-bold">' + tieuDe + '</td>';
            html += '    <td><span class="text-danger fw-bold">' + thoiGian + '</span></td>';
            html += '    <td><span class="badge bg-secondary">' + tag + '</span></td>';
            html += '    <td>';
            
            // Ẩn nút sửa/xóa đối với các Deadline hệ thống đồng bộ
            if (isSystem) {
                html += '        <span class="badge bg-secondary" style="font-size: 11px;"><i class="fa-solid fa-lock"></i> Hệ thống (Khóa)</span>';
            } else {
                html += '        <button class="btn btn-sm btn-warning py-1 px-2" title="Sửa" onclick="adminEditTkb(\'' + sheetRowIndex + '\', \'' + mssv + '\')"><i class="fa-solid fa-pen"></i></button>';
    html += '        <button class="btn btn-sm btn-danger py-1 px-2 ms-1" title="Xóa" onclick="adminDeleteTkb(\'' + sheetRowIndex + '\', \'' + mssv + '\')"><i class="fa-solid fa-trash"></i></button>';
            }
            
            html += '    </td>';
            html += '</tr>';
        });
    } else {
        html += '<tr><td colspan="4" class="text-muted py-4"><i class="fa-solid fa-mug-hot fs-3 mb-2"></i><br>Không có deadline nào được ghi nhận.</td></tr>';
    }

    html += '        </tbody>';
    html += '    </table>';
    html += '</div>';

    area.html(html);
}

// 1. Tải danh sách sinh viên vào Dropdown khi mở trang Quản lý
const originalLoadAdminManage = loadAdminUserManageView;

loadAdminUserManageView = function() {
    originalLoadAdminManage(); // Gọi lại UI
    
    // Tải danh sách sinh viên vào dropdown
    $.ajax({
        url: SCRIPT_URL + "?action=getAllUsers",
        method: "GET",
        dataType: "json",
        success: function(users) {
            let options = '<option value="">-- Chọn sinh viên để tra cứu --</option>';
            users.forEach(u => options += `<option value="${u.mssv}">${u.mssv} - ${u.name}</option>`);
            $('#adminSearchMSSV').html(options);
        }
    });
};

// 2. Render Dữ liệu Hồ Sơ (Profile) & Sửa lỗi nút Sửa[cite: 2]
const originalRenderAdminUserDetail = renderAdminUserDetail;

renderAdminUserDetail = function(mssv, data) {
    if (!data || data.error) {
        $('#adminUserDetailArea').html(`<div class="alert alert-danger shadow-sm"><i class="fa-solid fa-triangle-exclamation"></i> Lỗi: ${data.error}</div>`);
        return;
    }
    
    // TIÊM HTML HỒ SƠ LÊN TRÊN CÙNG
    let profileHtml = '';
    if (data.profile && data.profile.name) {
        profileHtml = `
        <div class="mb-4 bg-light p-3 rounded border border-danger-subtle shadow-sm">
            <h6 class="fw-bold text-danger mb-3"><i class="fa-solid fa-address-card"></i> Hồ sơ sinh viên</h6>
            <div class="row g-3" style="font-size: 14.5px;">
                <div class="col-md-6"><b>Họ và tên:</b> <span class="text-primary">${data.profile.name}</span></div>
                <div class="col-md-6"><b>Mã số sinh viên:</b> <span class="text-primary">${mssv}</span></div>
                <div class="col-md-6"><b>Khoa:</b> <span class="text-primary">${data.profile.khoa}</span></div>
                <div class="col-md-6"><b>Chuyên ngành:</b> <span class="text-primary">${data.profile.chuyenNganh}</span></div>
                <div class="col-md-6"><b>Email/Khóa học:</b> <span class="text-primary">${data.profile.email}</span></div>
                <div class="col-md-6"><b>Song ngành:</b> <span class="text-primary">${data.profile.songNganh}</span></div>
            </div>
        </div>`;
    }

    // Chạy render cũ (để tạo bảng TKB và Deadlines)
    originalRenderAdminUserDetail(mssv, data);

    // CHÈN PROFILE VÀ FIX LỖI NÚT SỬA DEADLINE
    let finalHtml = $('#adminUserDetailArea').html();
    finalHtml = profileHtml + finalHtml;
    
    // FIX BUG: Trong bảng Deadlines cũ, nó đang gọi adminEditTkb thay vì adminEditDeadline[cite: 2].
    // Ta replace để sửa nhanh gọn mà không cần viết lại toàn bộ vòng lặp render
    finalHtml = finalHtml.replace(/adminEditTkb\('SYS_/g, 'adminEditDeadline(\'SYS_'); // Fix nhầm hàm ở Deadlines
    
    $('#adminUserDetailArea').html(finalHtml);
    
    // Fix cụ thể onclick của các thẻ Deadline thủ công (không phải SYS)
    $('#adminUserDetailArea .bg-danger').closest('table').find('tbody tr').each(function() {
        let btnSua = $(this).find('button.btn-warning');
        let currentOnclick = btnSua.attr('onclick');
        if (currentOnclick && currentOnclick.includes('adminEditTkb')) {
            btnSua.attr('onclick', currentOnclick.replace('adminEditTkb', 'adminEditDeadline'));
        }
    });
};

(function() {
    let oldRenderDetail = renderAdminUserDetail;
    window.renderAdminUserDetail = function(mssv, data) {
        // 1. Gọi hàm render cũ để vẽ xong HTML ra màn hình
        oldRenderDetail(mssv, data);

        // 2. Chờ DOM vẽ xong HTML mới chèn các Option Năm học / Học kỳ vào
        setTimeout(() => {
            if (typeof globalConfigHK !== 'undefined' && globalConfigHK.length > 0) {
                let nHocs = [...new Set(globalConfigHK.map(item => item[0]))];
                let hKys = [...new Set(globalConfigHK.map(item => item[1]))];
                
                let nhHtml = '<option value="">-- Tất cả Năm học --</option>'; 
                nHocs.forEach(nh => nhHtml += `<option value="${nh}">${nh}</option>`); 
                $('#adminUserTkbNamHoc').html(nhHtml);
                
                let hkHtml = '<option value="">-- Tất cả Học kỳ --</option>'; 
                hKys.forEach(hk => hkHtml += `<option value="${hk}">${hk}</option>`); 
                $('#adminUserTkbHocKy').html(hkHtml);
            }
        }, 100);
    };
})();

// Hàm thực thi ẩn/hiện các dòng TKB của Sinh viên dựa trên Học kỳ được chọn
window.filterAdminUserTkb = function() {
    let selectedNH = $('#adminUserTkbNamHoc').val();
    let selectedHK = $('#adminUserTkbHocKy').val();
    let startMonTime = null;
    let endSunTime = null;

    // Quy chiếu tìm Ngày Bắt đầu - Kết thúc của Học kỳ Admin đang lọc
    if (selectedNH && selectedHK && typeof globalConfigHK !== 'undefined') {
        let config = globalConfigHK.find(item => item[0] === selectedNH && item[1] === selectedHK);
        if (config) {
            let sDate = parseDateString(config[2]);
            let numWeeks = parseInt(config[3]);
            let breakWeeks = (config[4] || "").split(',').map(w => parseInt(w.trim())).filter(w => !isNaN(w));
            
            if (sDate && numWeeks) {
                let startMon = getMondayOfDate(sDate);
                startMonTime = startMon.getTime();
                let acadWk = 1, calWk = 1;
                while (acadWk <= numWeeks && calWk <= 52) {
                    if (!breakWeeks.includes(calWk)) acadWk++;
                    calWk++;
                }
                let endSun = new Date(startMon);
                endSun.setDate(endSun.getDate() + ((calWk - 1) * 7) - 1);
                endSun.setHours(23, 59, 59, 999);
                endSunTime = endSun.getTime();
            }
        }
    }

    const getTimeFast = (dateStr) => { let d = parseDateString(dateStr); return d ? d.getTime() : null; };

    // Duyệt qua và ẩn/hiện các hàng trong Bảng 1: Thời khóa biểu cá nhân
    $('.user-tkb-row').each(function() {
        let ngayBd = $(this).attr('data-start');
        let ngayKt = $(this).attr('data-end');

        // Nếu Admin chọn "-- Tất cả --", hiện toàn bộ
        if (!selectedNH && !selectedHK) {
            $(this).removeClass('d-none');
            return;
        }

        // Nếu môn học không có thông tin ngày bắt đầu/kết thúc, giữ nguyên không ẩn
        if (!ngayBd && !ngayKt) {
            $(this).removeClass('d-none');
            return;
        }

        let cStartTime = getTimeFast(ngayBd);
        let cEndTime = getTimeFast(ngayKt);
        let isVisible = true;

        if (startMonTime && endSunTime) {
            if (cStartTime && cEndTime) isVisible = (cStartTime <= endSunTime && cEndTime >= startMonTime);
            else if (cStartTime) isVisible = (cStartTime <= endSunTime);
            else if (cEndTime) isVisible = (cEndTime >= startMonTime);
        }

        if (isVisible) { $(this).removeClass('d-none'); } 
        else { $(this).addClass('d-none'); }
    });
};

// =========================================================================
// TÍNH NĂNG ADMIN: CHUYỂN ĐỔI TOÀN BỘ WEBSITE SANG GÓC NHÌN SINH VIÊN (V5)
// =========================================================================
window.adminFetchUserData = function() {
    let targetMSSV = $('#adminSearchMSSV').val().trim();
    if (!targetMSSV) { alert("Vui lòng nhập MSSV!"); $('#adminSearchMSSV').focus(); return; }
    
    let area = $('#adminUserDetailArea');
    area.removeClass('d-none').html('<div class="text-center py-5 text-muted"><i class="fa-solid fa-spinner fa-spin fs-2 mb-2"></i><br>Đang lấy dữ liệu hệ thống của ' + targetMSSV + '...</div>');
    
    // 1. Lưu lại MSSV và TÊN thực sự của Admin
    if (!window.realAdminMssv) {
        window.realAdminMssv = currentUser.mssv;
        window.realAdminName = currentUser.name;
    }

    // 2. KÍCH HOẠT CHẾ ĐỘ NHẬP VAI
    currentUser.mssv = targetMSSV;
    window.isImpersonating = true;
    window.impersonatedMSSV = targetMSSV;
    window.impersonatedName = ""; 
    
    // 3. ẢO HÓA LOCALSTORAGE (Đã xóa bỏ đoạn code đánh chặn Ping thừa thãi)
    if (!window.hookedLocalStorage) {
        window.hookedLocalStorage = true;
        window.originalGetItem = localStorage.getItem; // LƯU BẢN GỐC ĐỂ DÙNG CHO PING
        const originalSetItem = localStorage.setItem;

        localStorage.getItem = function(key) {
            let val = window.originalGetItem.call(localStorage, key);
            if (key === 'currentUser' && window.isImpersonating && val) {
                try {
                    let userObj = JSON.parse(val);
                    userObj.mssv = window.impersonatedMSSV; 
                    if (window.impersonatedName) userObj.name = window.impersonatedName;
                    return JSON.stringify(userObj);
                } catch(e) {}
            }
            return val;
        };

        localStorage.setItem = function(key, value) {
            if (key === 'currentUser' && window.isImpersonating) return; 
            originalSetItem.call(localStorage, key, value);
        };
    }

    // Cập nhật giao diện Sidebar
    $('#sidebarUserName').text(getNaturalShortName(window.realAdminName)); 
    $('#sidebarUserMSSV').html(`<span class="badge bg-warning text-dark mt-1"><i class="fa-solid fa-eye me-1"></i>Đang xem: ${targetMSSV}</span>`);
    
    if ($('#btnExitImpersonate').length === 0) {
        $('#sidebarUserInfo .dropdown-menu').prepend(`
            <button id="btnExitImpersonate" class="dropdown-item py-2 mb-1 d-flex align-items-center gap-3 fw-bold" style="color: #e61d4a; border-radius: 8px; font-size: 14px; background: #fee2e2;" onclick="location.reload()">
                <i class="fa-solid fa-right-from-bracket text-danger" style="font-size: 16px; width: 20px; text-align: center;"></i> Thoát Góc nhìn Sinh viên
            </button>
        `);
    }

    $.ajax({
        url: SCRIPT_URL + "?action=adminGetUserData&targetMssv=" + targetMSSV + "&adminMssv=" + window.realAdminMssv,
        method: "GET",
        dataType: "json",
        success: function(data) {
            if (data.profile && data.profile.name) {
                window.impersonatedName = data.profile.name;
                currentUser.name = data.profile.name; 
            }

            renderAdminUserDetail(targetMSSV, data);
            
            fetchLearningDataFromServer(); 
            loadWebLinks();
            
            if (typeof loadShareCodeData === 'function') loadShareCodeData();
            if (typeof loadQAData === 'function') loadQAData();
            if (typeof loadGroupLinks === 'function') loadGroupLinks();
            
            if (data.tkb) processTKBData(data.tkb);
            if (data.deadlines) {
                globalDeadlineData = data.deadlines.map(function(row) {
                    return {
                        title: row[1], duration: row[2], tag: row[3], icon: row[4], emoji: row[5],
                        dateStart: row[6] || "", dateEnd: row[7] || "", 
                        sheetRowIndex: row[8], isSystem: String(row[8]).startsWith('SYS_')
                    };
                });
                renderDeadlines();
            }

            $.ajax({ url: SCRIPT_URL + "?action=getCompletedDeadlines&mssv=" + targetMSSV, method: "GET", dataType: "json", success: function(res) { if (res && !res.error) localStorage.setItem('completed_deadlines_' + targetMSSV, typeof res === 'string' ? res : JSON.stringify(res)); } });

            $.ajax({ 
                url: SCRIPT_URL + "?action=getGPAConfig&mssv=" + targetMSSV, method: "GET", dataType: "json", 
                success: function(configRes) { if (configRes) { try { gpaConfig = typeof configRes === 'string' ? JSON.parse(configRes) : configRes; localStorage.setItem('gpaConfig', JSON.stringify(gpaConfig)); } catch(e){} } },
                complete: function() {
                    $.ajax({ url: SCRIPT_URL + "?action=getGPAUser&mssv=" + targetMSSV, method: "GET", dataType: "json", success: function(res) { try { myGPADataset = typeof res === 'string' ? JSON.parse(res) : res; if(!Array.isArray(myGPADataset)) myGPADataset = []; } catch(e){ myGPADataset = []; } window.isGpaDataLoaded = true; autoSyncTkbToGpa(); } });
                }
            });

            alert(`✅ Đã tải dữ liệu của sinh viên: ${window.impersonatedName} (${targetMSSV}).`);
        },
        error: function() {
            area.html('<div class="alert alert-danger fw-bold shadow-sm"><i class="fa-solid fa-triangle-exclamation"></i> Không thể kết nối đến máy chủ.</div>');
        }
    });
};

// =========================================================================
// TÍCH HỢP QUẢN LÝ MASTERTKB & CHỈ ĐỊNH SINH VIÊN VÀO BẢNG ĐỒNG BỘ (#systemTkbModal)
// =========================================================================

// Fix xếp lớp modal con (Chỉ định SV / Hàng chờ lưu) trên nền #systemTkbModal
$(document).on('show.bs.modal shown.bs.modal', '#assignStudentModal, #pendingMasterEditsModal', function() {
    $(this).css('z-index', 1085);
    setTimeout(() => {
        $('.modal-backdrop').last().css('z-index', 1080);
    }, 20);
});
$(document).on('hidden.bs.modal', '#assignStudentModal, #pendingMasterEditsModal', function() {
    if ($('#systemTkbModal').hasClass('show')) {
        $('body').addClass('modal-open');
    }
});

// Tự tạo #assignStudentModal nếu portal1.html lỡ bị xóa mất hoặc thiếu
function ensureAssignStudentModal() {
    if ($('#assignStudentModal').length > 0) {
        $('#assignStudentModal').css('z-index', 1085);
        return;
    }
    $('body').append(`
        <div class="modal fade" id="assignStudentModal" tabindex="-1" aria-hidden="true" style="z-index: 1085;">
            <div class="modal-dialog modal-dialog-centered modal-lg">
                <div class="modal-content border-0 shadow-lg" style="border-radius: 16px; overflow: hidden;">
                    <div class="modal-header text-white" style="background-color: #0d4c73;">
                        <h6 class="modal-title m-0 fw-bold">
                            <i class="fa-solid fa-users me-2"></i>Chỉ định Sinh viên lớp <span id="assignCourseTitleBadge" class="badge bg-warning text-dark ms-1"></span>
                        </h6>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body p-4">
                        <input type="hidden" id="assignCourseId" value="">
                        <p class="text-muted small mb-3">
                            Tích chọn các sinh viên tham gia lớp học phần này. Hệ thống sẽ tự động sao chép (hoặc gỡ bỏ khi bỏ tích) khỏi TKB cá nhân của sinh viên.
                        </p>
                        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                            <div class="input-group input-group-sm" style="max-width: 320px;">
                                <span class="input-group-text bg-light"><i class="fa-solid fa-magnifying-glass text-muted"></i></span>
                                <input type="text" id="assignStudentSearch" class="form-control fw-semibold" placeholder="Tìm MSSV hoặc họ tên..." oninput="filterAssignStudentList()">
                            </div>
                            <div class="d-flex align-items-center gap-2">
                                <span class="badge bg-primary-subtle text-primary border" id="assignSelectedCount">Đã chọn: 0</span>
                                <button type="button" class="btn btn-sm btn-outline-primary fw-bold" onclick="toggleAllAssignStudents(true)">Chọn tất cả</button>
                                <button type="button" class="btn btn-sm btn-outline-secondary fw-bold" onclick="toggleAllAssignStudents(false)">Bỏ chọn</button>
                            </div>
                        </div>
                        <div class="row g-2" id="assignStudentList" style="max-height: 380px; overflow-y: auto;"></div>
                    </div>
                    <div class="modal-footer border-0 bg-light">
                        <button type="button" class="btn btn-light border fw-bold px-3" data-bs-dismiss="modal">Đóng</button>
                        <button type="button" class="btn text-white px-4 fw-bold" style="background-color: #0d4c73;" onclick="saveAssignedStudents()">
                            <i class="fa-solid fa-floppy-disk me-1"></i> Lưu chỉ định
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `);
}

// 1. Chỉ định sinh viên (có tìm kiếm & chọn nhanh)
window.openAssignStudentModal = function(courseId) {
    ensureAssignStudentModal();

    $('#assignCourseId').val(courseId);
    $('#assignCourseTitleBadge').text(courseId);
    $('#assignStudentSearch').val('');
    $('#assignSelectedCount').text('Đang tải...');
    $('#assignStudentList').html('<div class="col-12 text-center text-muted py-4"><i class="fa-solid fa-spinner fa-spin me-2"></i>Đang tải danh sách sinh viên...</div>');

    const modalEl = document.getElementById('assignStudentModal');
    if (window.bootstrap && bootstrap.Modal) {
        bootstrap.Modal.getOrCreateInstance(modalEl, { focus: false }).show();
    } else {
        $('#assignStudentModal').modal('show');
    }

    $.ajax({
        url: SCRIPT_URL + "?action=getCourseAssignees&courseId=" + encodeURIComponent(courseId),
        method: "GET",
        dataType: "json",
        success: function(res) {
            let users = res.users || [];
            let assignedSet = new Set((res.assigned || []).map(x => String(x).trim()));
            let html = '';

            users.forEach((u, idx) => {
                let mssvStr = String(u.mssv || '').trim();
                let isChecked = assignedSet.has(mssvStr) ? 'checked' : '';
                let searchText = `${mssvStr} ${u.name || ''}`.toLowerCase().replace(/"/g, '&quot;');
                html += `
                <div class="col-md-6 assign-student-item" data-search="${searchText}">
                    <label class="form-check p-2 px-3 border rounded-3 bg-light d-flex align-items-center gap-2 m-0" style="cursor: pointer;">
                        <input class="form-check-input m-0 cb-assign-student" type="checkbox" value="${mssvStr}" id="cb_assign_${idx}" ${isChecked} onchange="updateAssignSelectedCount()">
                        <span class="fw-bold text-dark" style="font-size: 13.5px;">
                            <span class="text-primary">${mssvStr}</span> - ${u.name || ''}
                        </span>
                    </label>
                </div>`;
            });
            $('#assignStudentList').html(html || '<div class="col-12 text-center text-muted py-3">Chưa có sinh viên nào.</div>');
            updateAssignSelectedCount();
        },
        error: function() {
            $('#assignStudentList').html('<div class="col-12 text-danger text-center py-3">Lỗi kết nối khi tải danh sách!</div>');
        }
    });
};

window.updateAssignSelectedCount = function() {
    let count = $('.cb-assign-student:checked').length;
    $('#assignSelectedCount').text(`Đã chọn: ${count}`);
};

window.filterAssignStudentList = function() {
    let kw = ($('#assignStudentSearch').val() || '').trim().toLowerCase();
    $('.assign-student-item').each(function() {
        let text = $(this).attr('data-search') || '';
        $(this).toggleClass('d-none', kw !== '' && !text.includes(kw));
    });
};

window.toggleAllAssignStudents = function(checkAll) {
    $('.assign-student-item:not(.d-none) .cb-assign-student').prop('checked', checkAll);
    updateAssignSelectedCount();
};

window.saveAssignedStudents = function() {
    let courseId = $('#assignCourseId').val();
    let selectedMssv = [];
    $('.cb-assign-student:checked').each(function() { selectedMssv.push($(this).val()); });

    const modalEl = document.getElementById('assignStudentModal');
    if (modalEl && window.bootstrap && bootstrap.Modal) {
        bootstrap.Modal.getOrCreateInstance(modalEl).hide();
    } else {
        $('#assignStudentModal').modal('hide');
    }

    if (typeof showSystemSyncFullLoader === 'function') {
        showSystemSyncFullLoader(`Đang cập nhật chỉ định lớp ${courseId}...`, 6);
    }

    postToGAS({
        action: "assignStudentsToCourse",
        courseId: courseId,
        assignedMssvList: selectedMssv.join(',')
    }, function(res) {
        if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
        alert(res);
        if (typeof reloadSystemTkbDataSilent === 'function') reloadSystemTkbDataSilent();
    }, function() {
        if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
        alert("Lỗi kết nối máy chủ!");
    });
};

// 2. Mở MasterTKB từ Menu Dropdown Admin -> nhảy thẳng vào Tab MasterTKB trong #systemTkbModal
function loadAdminMasterTkbView() {
    let dropdownMenu = document.querySelector('#sidebarUserInfo .dropdown-menu');
    if (dropdownMenu) dropdownMenu.classList.remove('show');
    if (window.innerWidth < 992 && typeof sidebar !== 'undefined') {
        sidebar.classList.remove('show');
        if (typeof overlay !== 'undefined') overlay.classList.remove('show');
    }
    if (typeof openSystemTkbModal === 'function') {
        openSystemTkbModal('master_tkb');
    }
}

// Hiện nút Admin MasterTKB khi xác thực quyền Admin thành công
const originalVerifyAdmin = verifyAdmin;
verifyAdmin = function() {
    originalVerifyAdmin();
    if (isAdmin) {
        $('#btnAdminMasterTkb').removeClass('d-none').addClass('d-flex');
        $('#lblRegModeMaster').removeClass('d-none');
    }
};

if (localStorage.getItem('isAdmin') === 'true') {
    $('#btnAdminMasterTkb').removeClass('d-none').addClass('d-flex');
}

// 3. Biến trạng thái & Helpers MasterTKB
let currentEditMasterRowIndex = -1;
let adminMasterGroupedSubjects = {};
let currentAdminMasterSubjectKey = "";
window.adminMasterCatFilter = 'all';
window.pendingMasterEdits = [];

const MASTER_TIME_MAP = {
    1:  { start: "06:30", end: "07:20" }, 2:  { start: "07:20", end: "08:10" },
    3:  { start: "08:10", end: "09:00" }, 4:  { start: "09:10", end: "10:00" },
    5:  { start: "10:00", end: "10:50" }, 6:  { start: "10:50", end: "11:40" },
    7:  { start: "12:30", end: "13:20" }, 8:  { start: "13:20", end: "14:10" },
    9:  { start: "14:10", end: "15:00" }, 10: { start: "15:10", end: "16:00" },
    11: { start: "16:00", end: "16:50" }, 12: { start: "16:50", end: "17:40" },
    13: { start: "17:40", end: "18:30" }, 14: { start: "18:30", end: "19:20" },
    15: { start: "19:20", end: "20:10" }, 16: { start: "20:20", end: "21:10" }
};

function escapeMasterAttr(str) {
    return String(str || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

function updatePendingMasterUI() {
    let count = window.pendingMasterEdits.length;
    $('#pendingMasterCount').text(count);
    $('#btnOpenPendingMasterModal').toggleClass('d-none', count === 0);
}

window.resetAdminMasterViewState = function() {
    closeAdminMasterForm();
    $('#adminMasterScreen2').addClass('d-none');
    $('#adminMasterScreen1').removeClass('d-none');
    currentAdminMasterSubjectKey = "";
};

window.closeAdminMasterForm = function() {
    $('#adminMasterInlineForm').addClass('d-none').removeClass('is-editing');
    $('#btnToggleAdminMasterForm').html('<i class="fa-solid fa-plus"></i> Thêm Học phần mới');
    currentEditMasterRowIndex = -1;

    if (currentAdminMasterSubjectKey && adminMasterGroupedSubjects[currentAdminMasterSubjectKey]) {
        $('#adminMasterScreen1').addClass('d-none');
        $('#adminMasterScreen2').removeClass('d-none');
    } else {
        $('#adminMasterScreen2').addClass('d-none');
        $('#adminMasterScreen1').removeClass('d-none');
    }
};

function populateMasterDatalists() {
    if (typeof globalConfigHK === 'undefined' || !globalConfigHK.length) return;
    let nhs = [...new Set(globalConfigHK.map(x => x[0]).filter(Boolean))];
    let hks = [...new Set(globalConfigHK.map(x => x[1]).filter(Boolean))];
    $('#admMasterNamHocDatalist').html(nhs.map(x => `<option value="${x}">`).join(''));
    $('#admMasterHocKyDatalist').html(hks.map(x => `<option value="${x}">`).join(''));
}

function getFilteredAdminMasterRows() {
    let data = window.cachedMasterTkb || [];
    let filterNH = $('#sysNamHocFilter').val() || '';
    let filterHK = $('#sysHocKyFilter').val() || '';
    let kw = ($('#sysSearchCourseInput').val() || '').toLowerCase().trim();
    let cat = window.adminMasterCatFilter || 'all';

    return data.filter(c => {
        let matchNH = filterNH === '' || c.namHoc === filterNH;
        let matchHK = filterHK === '' || c.hocKy === filterHK;
        let matchKw = kw === '' ||
            String(c.mon || '').toLowerCase().includes(kw) ||
            String(c.id || '').toLowerCase().includes(kw) ||
            String(c.gv || '').toLowerCase().includes(kw) ||
            String(c.phong || '').toLowerCase().includes(kw);

        let loai = String(c.loaiDK || '').trim().toUpperCase();
        let matchCat = true;
        if (cat === 'KH-BB') matchCat = (loai === '' || loai.includes('KH-BB') || (loai.includes('KH') && !loai.includes('NKH') && !loai.includes('TC')));
        else if (cat === 'KH-TC') matchCat = (loai.includes('KH-TC') || (!loai.includes('NKH') && loai.includes('TC')));
        else if (cat === 'NKH') matchCat = loai.includes('NKH');
        else if (cat === 'GDQP') matchCat = loai.includes('GDQP') || String(c.id || '').toUpperCase().includes('MILI');

        return matchNH && matchHK && matchKw && matchCat;
    });
}

window.updateAdminMasterBadgeCount = function() {
    let data = window.cachedMasterTkb || [];
    let filterNH = $('#sysNamHocFilter').val() || '';
    let filterHK = $('#sysHocKyFilter').val() || '';
    let setSub = new Set();
    data.forEach(c => {
        if ((filterNH === '' || c.namHoc === filterNH) && (filterHK === '' || c.hocKy === filterHK)) {
            let k = typeof getBaseSubjectName === 'function' ? getBaseSubjectName(c.mon) : String(c.mon || 'KHÁC').trim().toUpperCase();
            setSub.add(k);
        }
    });
    $('#badgeCountMaster').text(setSub.size);
};

window.setAdminMasterCatFilter = function(cat, btnEl) {
    window.adminMasterCatFilter = cat;
    $('#admMasterCatFilterBar .adm-cat-chip').removeClass('active');
    if (btnEl) $(btnEl).addClass('active');
    renderAdminMasterTkbTable();
};

// 4. Tải dữ liệu MasterTKB từ Google Sheet
function fetchAdminMasterTkb() {
    $('#adminMasterSubjectsBody').html('<tr><td colspan="7" class="text-center text-muted py-4"><i class="fa-solid fa-spinner fa-spin me-2"></i>Đang tải dữ liệu MasterTKB...</td></tr>');
    $.ajax({
        url: SCRIPT_URL + "?action=getAdminMasterTkb&_=" + new Date().getTime(),
        method: "GET",
        dataType: "json",
        cache: false,
        success: function(data) {
            window.cachedMasterTkb = data || [];
            populateMasterDatalists();
            updateAdminMasterBadgeCount();
            renderAdminMasterTkbTable();

            if (currentAdminMasterSubjectKey && adminMasterGroupedSubjects[currentAdminMasterSubjectKey] && !$('#adminMasterScreen2').hasClass('d-none')) {
                openAdminMasterSubjectDetail(currentAdminMasterSubjectKey);
            }
        },
        error: function() {
            $('#adminMasterSubjectsBody').html('<tr><td colspan="7" class="text-center text-danger py-4 fw-bold"><i class="fa-solid fa-triangle-exclamation me-1"></i>Lỗi tải dữ liệu MasterTKB!</td></tr>');
        }
    });
}

// 5. MÀN HÌNH 1: DANH SÁCH HỌC PHẦN
window.renderAdminMasterTkbTable = function() {
    let filteredData = getFilteredAdminMasterRows();
    adminMasterGroupedSubjects = {};

    let totalClassIds = new Set();
    filteredData.forEach(item => {
        let subjectKey = typeof getBaseSubjectName === 'function'
            ? getBaseSubjectName(item.mon)
            : String(item.mon || 'KHÁC').trim().toUpperCase();

        if (!adminMasterGroupedSubjects[subjectKey]) {
            let meta = typeof getCourseCodeAndCredits === 'function'
                ? getCourseCodeAndCredits(item.id, item.mon)
                : { code: item.id, credits: 0 };

            adminMasterGroupedSubjects[subjectKey] = {
                displayName: item.mon,
                code: meta.code,
                namHoc: item.namHoc,
                hocKy: item.hocKy,
                loaiSet: new Set(),
                classes: {},
                totalSessions: 0
            };
        }
        if (item.loaiDK) adminMasterGroupedSubjects[subjectKey].loaiSet.add(String(item.loaiDK).trim().toUpperCase());
        if (!adminMasterGroupedSubjects[subjectKey].classes[item.id]) {
            adminMasterGroupedSubjects[subjectKey].classes[item.id] = [];
        }
        adminMasterGroupedSubjects[subjectKey].classes[item.id].push(item);
        adminMasterGroupedSubjects[subjectKey].totalSessions++;
        totalClassIds.add(item.id);
    });

    let keys = Object.keys(adminMasterGroupedSubjects);
    $('#admMasterStatSubjects').text(keys.length);
    $('#admMasterStatClasses').text(totalClassIds.size);
    $('#admMasterStatSessions').text(filteredData.length);
    updateAdminMasterBadgeCount();

    if (keys.length === 0) {
        $('#adminMasterSubjectsBody').html('<tr><td colspan="7" class="text-center text-muted py-5"><i class="fa-regular fa-folder-open fs-3 mb-2 d-block"></i>Chưa có học phần nào phù hợp bộ lọc.</td></tr>');
        return;
    }

    const renderLoaiBadges = (loaiSet) => {
        if (!loaiSet || loaiSet.size === 0) return '<span class="badge bg-light text-muted border">Mặc định</span>';
        return Array.from(loaiSet).map(l => {
            if (l.includes('GDQP')) return `<span class="badge bg-success me-1">${l}</span>`;
            if (l.includes('NKH')) return `<span class="badge bg-warning text-dark me-1">${l}</span>`;
            if (l.includes('TC')) return `<span class="badge bg-info text-dark me-1">${l}</span>`;
            return `<span class="badge bg-primary me-1">${l}</span>`;
        }).join('');
    };

    let html = '';
    keys.forEach((key, idx) => {
        let sub = adminMasterGroupedSubjects[key];
        let classCount = Object.keys(sub.classes).length;
        let hasPendingInSub = Object.values(sub.classes).flat().some(it =>
            window.pendingMasterEdits.some(p => p.rowIndex === it.rowIndex)
        );
        let pendingTag = hasPendingInSub
            ? `<span class="badge bg-warning text-dark ms-2"><i class="fa-solid fa-clock me-1"></i>Có mục chờ lưu</span>`
            : '';

        let safeKey = escapeMasterAttr(key);
        html += `
        <tr style="cursor: pointer;" onclick="openAdminMasterSubjectDetail('${safeKey}')">
            <td class="text-center fw-bold">${idx + 1}</td>
            <td class="text-start fw-semibold font-monospace">${sub.code || '-'}</td>
            <td class="text-start">
                <span class="fw-bold text-dark">${sub.displayName}</span>${pendingTag}
                <div class="small text-muted">${[sub.namHoc, sub.hocKy].filter(Boolean).join(' • ')}</div>
            </td>
            <td class="text-center">${renderLoaiBadges(sub.loaiSet)}</td>
            <td class="text-center fw-bold text-primary">${classCount}</td>
            <td class="text-center fw-semibold">${sub.totalSessions}</td>
            <td class="text-center">
                <button type="button" class="btn-portal-navy" style="padding: 4px 14px; font-size: 13px;">
                    Quản lý <i class="fa-solid fa-chevron-right ms-1"></i>
                </button>
            </td>
        </tr>`;
    });

    $('#adminMasterSubjectsBody').html(html);
};

window.backToAdminMasterScreen1 = function() {
    currentAdminMasterSubjectKey = "";
    $('#adminMasterInlineForm').addClass('d-none');
    $('#adminMasterScreen2').addClass('d-none');
    $('#adminMasterScreen1').removeClass('d-none');
    renderAdminMasterTkbTable();
};

// 6. MÀN HÌNH 2: CHI TIẾT CÁC LỚP & BUỔI HỌC
window.openAdminMasterSubjectDetail = function(subjectKey) {
    currentAdminMasterSubjectKey = subjectKey;
    let sub = adminMasterGroupedSubjects[subjectKey];
    if (!sub) return;

    let classCount = Object.keys(sub.classes).length;
    $('#adminMasterDetailSubjectName').html(`<i class="fa-solid fa-book-open me-2 text-primary"></i>${sub.code ? sub.code + ' - ' : ''}${sub.displayName}`);
    $('#adminMasterDetailMeta').text(`${[sub.namHoc, sub.hocKy].filter(Boolean).join(' • ')} — ${classCount} lớp mở • ${sub.totalSessions} buổi học`);

    const getLoaiBadge = (loai) => {
        let l = String(loai || '').trim().toUpperCase();
        if (!l) return '<span class="badge bg-light text-muted border">KH-BB</span>';
        if (l.includes('GDQP')) return `<span class="badge bg-success">${l}</span>`;
        if (l.includes('NKH')) return `<span class="badge bg-warning text-dark">${l}</span>`;
        if (l.includes('TC')) return `<span class="badge bg-info text-dark">${l}</span>`;
        return `<span class="badge bg-primary">${l}</span>`;
    };

    const thuMap = { 2: 'Thứ Hai', 3: 'Thứ Ba', 4: 'Thứ Tư', 5: 'Thứ Năm', 6: 'Thứ Sáu', 7: 'Thứ Bảy', 8: 'Chủ Nhật' };

    let html = '';
    for (let classId in sub.classes) {
        let items = sub.classes[classId];
        let rowSpan = items.length;

        items.forEach((item, idx) => {
            let pendingItem = window.pendingMasterEdits.find(p => p.rowIndex === item.rowIndex);
            let v = pendingItem || item;
            let rowBg = pendingItem ? 'background-color: #fffbeb;' : '';
            let pendingBadge = pendingItem
                ? `<span class="badge bg-warning text-dark ms-1"><i class="fa-solid fa-clock me-1"></i>Chờ lưu</span>`
                : '';

            let tietBd = parseInt(v.tietBd, 10) || 0;
            let soTiet = parseInt(v.soTiet, 10) || 1;
            let isVle = tietBd <= 0 || String(v.hinhThuc || '').toUpperCase().includes('VLE') || String(v.phong || '').toUpperCase().includes('VLE');
            let isOnline = !isVle && (String(v.hinhThuc || '') + ' ' + String(v.phong || '')).toLowerCase().match(/online|meet|zoom|teams/);

            let thuNum = parseInt(v.thu, 10);
            let thuLabel = thuMap[thuNum] || (v.thu ? `Thứ ${v.thu}` : 'VLE');
            let timeTitle = isVle
                ? `<i class="fa-solid fa-laptop me-1"></i>VLE`
                : `<i class="fa-solid ${isOnline ? 'fa-video' : 'fa-clock'} me-1"></i>${thuLabel}, Tiết ${tietBd}-${tietBd + soTiet - 1}${v.thoiGian ? ' (' + v.thoiGian + ')' : ''}`;

            let dateBadge = (v.ngayBatDau && v.ngayKetThuc)
                ? (v.ngayBatDau === v.ngayKetThuc ? v.ngayBatDau : `${v.ngayBatDau} → ${v.ngayKetThuc}`)
                : (v.ngayBatDau || '');

            let ngoaiLeHtml = v.ngayNgoaiLe
                ? `<div class="w-100 text-danger fw-semibold" style="font-size: 12px;"><i class="fa-regular fa-calendar-xmark me-1"></i>Nghỉ: ${v.ngayNgoaiLe}</div>`
                : '';

            let isPersonalSync = String(v.ghiChu || '').toLowerCase().includes('[cn]') || String(v.ghiChu || '').toLowerCase().includes('lịch cá nhân');
            let cleanNote = String(v.ghiChu || '').replace(/\[(cn|lịch cá nhân|lich ca nhan)\]/ig, '').trim();
            let cnBadge = isPersonalSync
                ? `<span class="badge bg-success-subtle text-success border border-success-subtle ms-1" title="Khi đồng bộ sẽ lưu vào Lịch cá nhân">Lịch cá nhân</span>`
                : '';

            let schedItemClass = isVle ? 'is-vle' : (isOnline ? 'is-online' : '');
            let schedHtml = `
                <div class="portal-sched-item ${schedItemClass}">
                    <div class="portal-sched-main">
                        <span class="portal-sched-time">${timeTitle}</span>
                        ${pendingBadge}
                    </div>
                    ${dateBadge ? `<span class="portal-sched-date"><i class="fa-regular fa-calendar"></i>${dateBadge}</span>` : ''}
                    ${ngoaiLeHtml}
                </div>`;

            let safeClassId = escapeMasterAttr(classId);

            html += `<tr style="${rowBg}">`;

            if (idx === 0) {
                html += `
                <td rowspan="${rowSpan}" class="text-center align-middle bg-white">
                    <span class="adm-class-code-pill">${classId}</span>
                </td>`;
            }

            html += `
                <td class="portal-schedule-cell">${schedHtml}</td>
                <td class="text-center align-middle">
                    <div class="fw-bold text-dark"><span class="adm-color-dot" style="background: ${v.color || '#e0f2fe'};"></span>${v.phong || '-'}</div>
                    ${v.hinhThuc ? `<div class="small text-muted mt-1">${v.hinhThuc}</div>` : ''}
                </td>
                <td class="text-start align-middle fw-semibold">${v.gv || '-'}</td>
                <td class="text-center align-middle">
                    <div>${getLoaiBadge(v.loaiDK)}${cnBadge}</div>
                    ${cleanNote ? `<div class="small text-secondary mt-1">${cleanNote}</div>` : ''}
                </td>`;

            if (idx === 0) {
                html += `
                <td rowspan="${rowSpan}" class="text-center align-middle bg-white">
                    <button type="button" class="btn-portal-pill" onclick="openAssignStudentModal('${safeClassId}')" title="Chỉ định sinh viên theo học lớp này">
                        <i class="fa-solid fa-user-plus text-success"></i> Chỉ định
                    </button>
                </td>`;
            }

            html += `
                <td class="text-center align-middle">
                    <div class="d-flex justify-content-center gap-1">
                        <button type="button" class="btn btn-sm btn-warning fw-bold shadow-sm" onclick="openEditMasterTkbModal(${item.rowIndex})" title="Sửa buổi này"><i class="fa-solid fa-pen"></i></button>
                        <button type="button" class="btn btn-sm btn-danger fw-bold shadow-sm" onclick="deleteMasterTkbRow(${item.rowIndex})" title="Xóa buổi này"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            </tr>`;
        });
    }

    $('#adminMasterClassesBody').html(html);
    $('#adminMasterInlineForm').addClass('d-none');
    $('#adminMasterScreen1').addClass('d-none');
    $('#adminMasterScreen2').removeClass('d-none');
    $('#systemTkbModal .modal-body').animate({ scrollTop: 0 }, 180);
};

// 7. Chọn tuần & Tự động tính ngày cho từng buổi học MasterTKB
function findMasterSemesterConfig(nh, hk) {
    if (typeof globalConfigHK === 'undefined' || !globalConfigHK.length) return null;
    const norm = s => String(s || '').trim().toLowerCase().replace(/kì/g, 'kỳ');
    return globalConfigHK.find(item => norm(item[0]) === norm(nh) && norm(item[1]) === norm(hk)) || null;
}

window.renderMasterSlotWeeks = function(slotId, presetData = null) {
    let slotEl = $(`#${slotId}`);
    if (!slotEl.length) return;

    let nh = $('#mNamHoc').val().trim();
    let hk = $('#mHocKy').val().trim();
    let config = findMasterSemesterConfig(nh, hk);
    let container = slotEl.find('.ms-weeks-container');

    if (!config) {
        container.html('<div class="text-muted small fst-italic"><i class="fa-solid fa-circle-info me-1"></i>Nhập đúng <b>Năm học</b> và <b>Học kỳ</b> ở trên để hiện danh sách chọn tuần.</div>');
        return;
    }

    let sDateConf = parseDateString(config[2]);
    let numAcademicWeeks = parseInt(config[3], 10);
    let breakWeeks = (config[4] || "").split(',').map(w => parseInt(w.trim(), 10)).filter(w => !isNaN(w));
    if (!sDateConf || !numAcademicWeeks) return;

    let startMon = getMondayOfDate(sDateConf);
    let acadWk = 1, calWk = 1;
    let fmtShort = d => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;

    let hasPreset = presetData && presetData.ngayBatDau && presetData.ngayKetThuc;
    let pStart = hasPreset ? parseDateString(presetData.ngayBatDau) : null;
    let pEnd = hasPreset ? parseDateString(presetData.ngayKetThuc) : null;
    let pExceptions = hasPreset ? String(presetData.ngayNgoaiLe || '').split(',').map(x => x.trim()).filter(Boolean) : [];
    let presetThuList = hasPreset
        ? String(presetData.thu || '2').split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8)
        : [2];
    if (presetThuList.length === 0) presetThuList = [2];

    let html = '<div class="utkb-week-grid">';
    while (acadWk <= numAcademicWeeks && calWk <= 52) {
        let m = new Date(startMon); m.setDate(m.getDate() + ((calWk - 1) * 7));
        let s = new Date(m); s.setDate(s.getDate() + 6);
        let isBreak = breakWeeks.includes(calWk);

        let isChecked = false;
        if (hasPreset && pStart && pEnd) {
            isChecked = presetThuList.some(thu => {
                let d = new Date(m);
                d.setDate(d.getDate() + (thu - 2));
                return d >= pStart && d <= pEnd && !pExceptions.includes(formatDateDDMMYYYY(d));
            });
        } else {
            isChecked = !isBreak;
        }

        let labelText = isBreak ? 'Nghỉ lễ' : `Tuần ${acadWk}`;
        html += `
        <label class="utkb-week-chip ${isBreak ? 'is-break' : 'is-normal'} ${isChecked ? 'is-checked' : ''}">
            <input type="checkbox" class="ms-week-cb ${isBreak ? 'is-break' : 'is-normal'}" value="${m.getTime()}" ${isChecked ? 'checked' : ''} onchange="onToggleMasterWeekChip(this, '${slotId}')">
            <span>${labelText}</span>
            <small>${fmtShort(m)}-${fmtShort(s)}</small>
        </label>`;

        if (!isBreak) acadWk++;
        calWk++;
    }
    html += '</div>';

    container.html(html);
    if (!hasPreset) {
        syncMasterSlotDatesFromWeeks(slotId);
    }
};

window.onToggleMasterWeekChip = function(cbEl, slotId) {
    $(cbEl).closest('.utkb-week-chip').toggleClass('is-checked', $(cbEl).is(':checked'));
    syncMasterSlotDatesFromWeeks(slotId);
};

window.syncMasterSlotDatesFromWeeks = function(slotId) {
    let slotEl = $(`#${slotId}`);
    if (!slotEl.length) return;

    let thuRaw = slotEl.find('.ms-thu').val().trim();
    let thuList = thuRaw.split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8);
    if (thuList.length === 0) thuList = [2];

    let checkedWeekMs = [];
    slotEl.find('.ms-week-cb:checked').each(function() {
        checkedWeekMs.push(parseInt($(this).val(), 10));
    });

    if (checkedWeekMs.length === 0) {
        slotEl.find('.ms-ngaybd, .ms-ngaykt, .ms-ngoaile').val('');
        return;
    }

    checkedWeekMs.sort((a, b) => a - b);
    let selectedDates = [];
    checkedWeekMs.forEach(weekStartMs => {
        thuList.forEach(thu => {
            let d = new Date(weekStartMs);
            d.setDate(d.getDate() + (thu - 2));
            selectedDates.push(d);
        });
    });

    selectedDates.sort((a, b) => a.getTime() - b.getTime());
    let firstDate = selectedDates[0];
    let lastDate = selectedDates[selectedDates.length - 1];

    let selectedStrSet = new Set(selectedDates.map(d => formatDateDDMMYYYY(d)));
    let exceptions = [];

    let curWeek = new Date(checkedWeekMs[0]);
    let endWeek = new Date(checkedWeekMs[checkedWeekMs.length - 1]);
    while (curWeek <= endWeek) {
        thuList.forEach(thu => {
            let d = new Date(curWeek);
            d.setDate(d.getDate() + (thu - 2));
            if (d >= firstDate && d <= lastDate) {
                let dStr = formatDateDDMMYYYY(d);
                if (!selectedStrSet.has(dStr) && !exceptions.includes(dStr)) {
                    exceptions.push(dStr);
                }
            }
        });
        curWeek.setDate(curWeek.getDate() + 7);
    }

    slotEl.find('.ms-ngaybd').val(formatDateDDMMYYYY(firstDate));
    slotEl.find('.ms-ngaykt').val(formatDateDDMMYYYY(lastDate));
    slotEl.find('.ms-ngoaile').val(exceptions.join(', '));
};

window.toggleAllMasterSlotWeeks = function(slotId) {
    let normalCbs = $(`#${slotId} .ms-week-cb.is-normal`);
    let allChecked = normalCbs.filter(':checked').length === normalCbs.length;
    normalCbs.prop('checked', !allChecked).each(function() {
        $(this).closest('.utkb-week-chip').toggleClass('is-checked', !allChecked);
    });
    syncMasterSlotDatesFromWeeks(slotId);
};

$(document).on('change input', '#mNamHoc, #mHocKy', function() {
    $('.master-session-slot').each(function() {
        renderMasterSlotWeeks($(this).attr('id'), null);
    });
});

window.pickMasterSlotColor = function(slotId, hex) {
    let slot = $('#' + slotId);
    slot.find('.ms-color').val(hex);
    slot.find('.ms-color-btn').css('box-shadow', 'none');
    slot.find(`.ms-color-btn[data-color="${hex.toLowerCase()}"]`).css('box-shadow', '0 0 0 2px #0f4c81');
};

window.autoFillMasterSlotTime = function(slotId) {
    let slot = $('#' + slotId);
    let tietBd = parseInt(slot.find('.ms-tietbd').val(), 10);
    let soTiet = parseInt(slot.find('.ms-sotiet').val(), 10);
    if (!isNaN(tietBd) && !isNaN(soTiet) && tietBd >= 1 && soTiet >= 1) {
        let tietKt = tietBd + soTiet - 1;
        if (MASTER_TIME_MAP[tietBd] && MASTER_TIME_MAP[tietKt]) {
            slot.find('.ms-thoigian').val(`${MASTER_TIME_MAP[tietBd].start}-${MASTER_TIME_MAP[tietKt].end}`);
            return true;
        }
    }
    alert("Vui lòng nhập Tiết BĐ và Số tiết hợp lệ trước!");
    return false;
};

window.autoFillAllMasterSlotTimes = function() {
    let count = 0;
    $('.master-session-slot').each(function() {
        let tietBd = parseInt($(this).find('.ms-tietbd').val(), 10);
        let soTiet = parseInt($(this).find('.ms-sotiet').val(), 10);
        if (!isNaN(tietBd) && !isNaN(soTiet) && tietBd >= 1 && soTiet >= 1) {
            let tietKt = tietBd + soTiet - 1;
            if (MASTER_TIME_MAP[tietBd] && MASTER_TIME_MAP[tietKt]) {
                $(this).find('.ms-thoigian').val(`${MASTER_TIME_MAP[tietBd].start}-${MASTER_TIME_MAP[tietKt].end}`);
                count++;
            }
        }
    });
    if (count > 0) alert(`Đã tự điền giờ cho ${count} buổi học!`);
    else alert("Vui lòng nhập Tiết BĐ và Số tiết hợp lệ trước!");
};

window.applyMasterSlotVlePreset = function(slotId) {
    let slot = $('#' + slotId);
    slot.find('.ms-thu, .ms-tietbd').val('');
    slot.find('.ms-sotiet').val(1);
    slot.find('.ms-thoigian, .ms-phong, .ms-hinhthuc').val('VLE');
    pickMasterSlotColor(slotId, '#fef9c3');
};

function renumberMasterSlots() {
    let slots = $('#masterSessionsContainer .master-session-slot');
    slots.each(function(idx) {
        $(this).find('.ms-slot-idx').text(`Buổi #${idx + 1}`);
    });
    $('#masterSessionCountText').text(`Tổng: ${slots.length} buổi học`);
}

window.duplicateMasterSessionSlot = function(slotId) {
    let slot = $('#' + slotId);
    let rawNote = slot.find('.ms-ghichu').val().trim();
    if (slot.find('.ms-is-cn').is(':checked')) rawNote = `[CN] ${rawNote}`.trim();

    addMasterSessionSlot({
        thu: slot.find('.ms-thu').val().trim(),
        tietBd: slot.find('.ms-tietbd').val(),
        soTiet: slot.find('.ms-sotiet').val(),
        thoiGian: slot.find('.ms-thoigian').val().trim(),
        phong: slot.find('.ms-phong').val().trim(),
        hinhThuc: slot.find('.ms-hinhthuc').val().trim(),
        color: slot.find('.ms-color').val(),
        ngayBatDau: slot.find('.ms-ngaybd').val().trim(),
        ngayKetThuc: slot.find('.ms-ngaykt').val().trim(),
        ngayNgoaiLe: slot.find('.ms-ngoaile').val().trim(),
        ghiChu: rawNote
    }, false);
};

// 8. TẠO THẺ BUỔI HỌC TRONG FORM INLINE
window.addMasterSessionSlot = function(data = null, isSingleEdit = false) {
    let slotId = 'mslot_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    let colorVal = (data && data.color ? data.color : '#e0f2fe').toLowerCase();

    let rawNote = data ? String(data.ghiChu || '') : '';
    let isCnChecked = rawNote.toLowerCase().includes('[cn]') || rawNote.toLowerCase().includes('lịch cá nhân');
    let cleanNoteVal = rawNote.replace(/\[(cn|lịch cá nhân|lich ca nhan)\]/ig, '').trim();

    const presetColors = [
        { hex: '#e0f2fe', title: 'An Dương Vương (ADV)' },
        { hex: '#e6f9ef', title: 'Lê Văn Sỹ (LVS)' },
        { hex: '#fff3e0', title: 'Lạc Long Quân (LLQ)' },
        { hex: '#fff5fb', title: 'Phân hiệu Long An (PHLA)' },
        { hex: '#fef9c3', title: 'Phú Thọ / CVLTR / VLE' },
        { hex: '#f3e8ff', title: 'Học Online' }
    ];
    let presetBtns = presetColors.map(p => {
        let ring = colorVal === p.hex ? 'box-shadow: 0 0 0 2px #0f4c81;' : '';
        return `<button type="button" class="btn btn-sm p-0 border ms-color-btn" data-color="${p.hex}" title="${p.title}" style="width: 20px; height: 20px; border-radius: 50%; background: ${p.hex}; ${ring}" onclick="pickMasterSlotColor('${slotId}', '${p.hex}')"></button>`;
    }).join('');

    let headerBtns = isSingleEdit
        ? `<button type="button" class="btn-portal-pill" style="padding: 2px 10px; font-size: 12px;" onclick="applyMasterSlotVlePreset('${slotId}')"><i class="fa-solid fa-laptop text-warning"></i> Đặt làm VLE</button>`
        : `
            <button type="button" class="btn-portal-pill" style="padding: 2px 10px; font-size: 12px;" onclick="applyMasterSlotVlePreset('${slotId}')"><i class="fa-solid fa-laptop text-warning"></i> VLE</button>
            <button type="button" class="btn-portal-pill" style="padding: 2px 10px; font-size: 12px;" onclick="duplicateMasterSessionSlot('${slotId}')"><i class="fa-regular fa-copy text-primary"></i> Nhân bản</button>
            <button type="button" class="btn-portal-pill btn-cancel" style="padding: 2px 10px; font-size: 12px;" onclick="if($('#masterSessionsContainer .master-session-slot').length>1){$('#${slotId}').remove(); renumberMasterSlots();}"><i class="fa-solid fa-trash text-danger"></i> Xóa</button>`;

    let html = `
    <div class="utkb-session-card master-session-slot" id="${slotId}">
        <div class="utkb-session-header">
            <div class="utkb-session-title">
                <i class="fa-regular fa-calendar-check"></i>
                <span class="ms-slot-idx">Buổi #1</span>
            </div>
            <div class="d-flex flex-wrap align-items-center gap-1">
                ${headerBtns}
            </div>
        </div>

        <div class="utkb-session-body">
            <div class="row g-2 align-items-end">
                <div class="col-6 col-md-2">
                    <label class="gs-portal-label">Thứ (2-8) *</label>
                    <input type="text" class="form-control form-control-sm fw-bold ms-thu" placeholder="VD: 2, 4" value="${escapeMasterAttr(data ? data.thu : '')}" oninput="syncMasterSlotDatesFromWeeks('${slotId}')">
                </div>
                <div class="col-6 col-md-1">
                    <label class="gs-portal-label">Tiết BĐ</label>
                    <input type="number" class="form-control form-control-sm fw-bold ms-tietbd" value="${data ? (data.tietBd || '') : ''}">
                </div>
                <div class="col-6 col-md-1">
                    <label class="gs-portal-label">Số tiết</label>
                    <input type="number" class="form-control form-control-sm fw-bold ms-sotiet" value="${data ? (data.soTiet || 3) : 3}">
                </div>
                <div class="col-6 col-md-3">
                    <label class="gs-portal-label">Giờ học</label>
                    <div class="input-group input-group-sm">
                        <input type="text" class="form-control ms-thoigian" placeholder="13:00-15:30" value="${escapeMasterAttr(data ? data.thoiGian : '')}">
                        <button type="button" class="btn btn-outline-primary" onclick="autoFillMasterSlotTime('${slotId}')" title="Tự điền giờ theo tiết">
                            <i class="fa-solid fa-wand-magic-sparkles"></i>
                        </button>
                    </div>
                </div>
                <div class="col-md-2">
                    <label class="gs-portal-label">Phòng</label>
                    <input type="text" class="form-control form-control-sm ms-phong" placeholder="VD: B.112" value="${escapeMasterAttr(data ? data.phong : '')}">
                </div>
                <div class="col-md-3">
                    <label class="gs-portal-label">Cơ sở / Hình thức</label>
                    <input type="text" class="form-control form-control-sm ms-hinhthuc" placeholder="VD: ADV, LVS, Online..." value="${escapeMasterAttr(data ? data.hinhThuc : '')}">
                </div>
            </div>

            <div class="row g-2 align-items-end mt-1">
                <div class="col-md-4">
                    <label class="gs-portal-label">Màu đổ TKB</label>
                    <div class="d-flex align-items-center gap-2">
                        <input type="color" class="form-control form-control-color form-control-sm p-1 ms-color" style="width: 42px; height: 31px;" value="${colorVal}">
                        <div class="d-flex flex-wrap gap-1">${presetBtns}</div>
                    </div>
                </div>
                <div class="col-md-5">
                    <label class="gs-portal-label">Ghi chú buổi học (Cột P)</label>
                    <input type="text" class="form-control form-control-sm ms-ghichu" placeholder="VD: Học phòng máy, Lớp chất lượng cao..." value="${escapeMasterAttr(cleanNoteVal)}">
                </div>
                <div class="col-md-3">
                    <label class="form-check form-switch m-0 p-2 px-3 border rounded-3 bg-light d-flex align-items-center justify-content-between" style="cursor: pointer;">
                        <span class="small fw-bold text-success"><i class="fa-solid fa-user-tag me-1"></i>Lịch cá nhân [CN]</span>
                        <input type="checkbox" class="form-check-input m-0 ms-is-cn" ${isCnChecked ? 'checked' : ''} style="cursor: pointer;">
                    </label>
                </div>
            </div>

            <div class="row g-2 mt-1">
                <div class="col-md-4">
                    <label class="form-label small fw-bold mb-1 text-muted">Ngày BĐ (Tự động)</label>
                    <input type="text" class="form-control form-control-sm ms-ngaybd bg-white" placeholder="DD/MM/YYYY" value="${escapeMasterAttr(data ? data.ngayBatDau : '')}">
                </div>
                <div class="col-md-4">
                    <label class="form-label small fw-bold mb-1 text-muted">Ngày KT (Tự động)</label>
                    <input type="text" class="form-control form-control-sm ms-ngaykt bg-white" placeholder="DD/MM/YYYY" value="${escapeMasterAttr(data ? data.ngayKetThuc : '')}">
                </div>
                <div class="col-md-4">
                    <label class="form-label small fw-bold mb-1 text-danger">Ngày ngoại lệ / Nghỉ (Tự động)</label>
                    <input type="text" class="form-control form-control-sm ms-ngoaile bg-white" placeholder="DD/MM/YYYY, ..." value="${escapeMasterAttr(data ? data.ngayNgoaiLe : '')}">
                </div>
            </div>

            <!-- KHUNG CHỌN TUẦN -->
            <div class="utkb-slot-scope-box">
                <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                    <span class="small fw-bold text-primary"><i class="fa-solid fa-calendar-week me-1"></i>Tick chọn tuần học (tự cập nhật Ngày BĐ / KT / Ngoại lệ):</span>
                    <button type="button" class="btn btn-sm btn-outline-primary py-0 px-2 fw-bold" style="font-size: 11.5px; border-radius: 50px;" onclick="toggleAllMasterSlotWeeks('${slotId}')">Chọn / Bỏ chọn tất cả</button>
                </div>
                <div class="ms-weeks-container"></div>
            </div>
        </div>
    </div>`;

    $('#masterSessionsContainer').append(html);
    renderMasterSlotWeeks(slotId, data);
    renumberMasterSlots();
};

$(document).on('input', '.ms-hinhthuc', function() {
    let slotEl = $(this).closest('.master-session-slot');
    let text = $(this).val() || '';
    if (typeof detectSmartTkbColor === 'function') {
        let matchedColor = detectSmartTkbColor(text);
        if (matchedColor) pickMasterSlotColor(slotEl.attr('id'), matchedColor);
    }
});

// 9. MỞ FORM THÊM / SỬA INLINE
function openAddMasterTkbModal(prefillCurrentSubject = false) {
    if (!$('#adminMasterInlineForm').hasClass('d-none') && currentEditMasterRowIndex === -1 && !prefillCurrentSubject) {
        closeAdminMasterForm();
        return;
    }

    currentEditMasterRowIndex = -1;
    $('#adminMasterInlineForm input:not([type="color"]):not([type="checkbox"])').val('');
    $('#mId').prop('readonly', false);
    $('#mLoaiDK').val('KH-BB');
    $('#mEffectiveDateGroup').addClass('d-none');
    $('#btnAddMasterSessionRow').removeClass('d-none');
    $('#btnQueueMasterEdit').addClass('d-none');

    if (prefillCurrentSubject && currentAdminMasterSubjectKey && adminMasterGroupedSubjects[currentAdminMasterSubjectKey]) {
        let sub = adminMasterGroupedSubjects[currentAdminMasterSubjectKey];
        $('#mMon').val(sub.displayName || '');
        $('#mNamHoc').val(sub.namHoc || '');
        $('#mHocKy').val(sub.hocKy || '');
        let firstLoai = Array.from(sub.loaiSet || [])[0];
        if (firstLoai) $('#mLoaiDK').val(firstLoai);
    }

    if (!$('#mNamHoc').val()) $('#mNamHoc').val($('#sysNamHocFilter').val() || $('#namHocSelect').val() || '');
    if (!$('#mHocKy').val()) $('#mHocKy').val($('#sysHocKyFilter').val() || $('#hocKySelect').val() || '');

    populateMasterDatalists();
    $('#masterSessionsContainer').empty();
    addMasterSessionSlot(null, false);

    $('#masterTkbModalTitle').text(prefillCurrentSubject ? `Thêm lớp / buổi cho: ${$('#mMon').val()}` : 'Thêm Học phần mới vào MasterTKB');
    $('#adminMasterInlineForm').removeClass('d-none is-editing');
    $('#adminMasterScreen1, #adminMasterScreen2').addClass('d-none');
    $('#btnToggleAdminMasterForm').html('<i class="fa-solid fa-arrow-left"></i> Quay lại danh sách');
    $('#systemTkbModal .modal-body').animate({ scrollTop: 80 }, 200);
}

function openEditMasterTkbModal(rowIndex) {
    let pending = window.pendingMasterEdits.find(item => item.rowIndex === rowIndex);
    let c = pending || (window.cachedMasterTkb || []).find(item => item.rowIndex === rowIndex);
    if (!c) return;

    currentEditMasterRowIndex = rowIndex;
    $('#mId').val(c.id).prop('readonly', true);
    $('#mMon').val(c.mon);
    $('#mNamHoc').val(c.namHoc);
    $('#mHocKy').val(c.hocKy);
    $('#mGv').val(c.gv);
    $('#mLoaiDK').val(c.loaiDK || 'KH-BB');

    $('#btnAddMasterSessionRow').addClass('d-none');
    $('#btnQueueMasterEdit').removeClass('d-none');

    populateMasterDatalists();
    $('#masterSessionsContainer').empty();
    addMasterSessionSlot(c, true);

    let today = new Date();
    let todayStr = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
    $('#mEffectiveDate').val(c.effectiveDate || todayStr);
    $('#mEffectiveDateGroup').removeClass('d-none');

    $('#masterTkbModalTitle').text(`Chỉnh sửa buổi học: ${c.id} - ${c.mon}`);
    $('#adminMasterInlineForm').removeClass('d-none').addClass('is-editing');
    $('#adminMasterScreen1, #adminMasterScreen2').addClass('d-none');
    $('#btnToggleAdminMasterForm').html('<i class="fa-solid fa-arrow-left"></i> Quay lại danh sách');
    $('#systemTkbModal .modal-body').animate({ scrollTop: 80 }, 200);
}

function readSlotGhiChuWithCn(slot) {
    let note = slot.find('.ms-ghichu').val().trim();
    let isCn = slot.find('.ms-is-cn').is(':checked');
    note = note.replace(/\[(cn|lịch cá nhân|lich ca nhan)\]/ig, '').trim();
    return isCn ? (note ? `[CN] ${note}` : '[CN]') : note;
}

function collectSingleMasterEditPayload() {
    let id = $('#mId').val().trim();
    let mon = $('#mMon').val().trim();
    if (!id || !mon) { alert("Vui lòng nhập Mã lớp HP và Tên học phần!"); return null; }

    let slot = $('.master-session-slot').first();
    return {
        rowIndex: currentEditMasterRowIndex,
        id: id,
        mon: mon,
        namHoc: $('#mNamHoc').val().trim(),
        hocKy: $('#mHocKy').val().trim(),
        gv: $('#mGv').val().trim(),
        color: slot.find('.ms-color').val() || '#e0f2fe',
        thu: slot.find('.ms-thu').val().trim(),
        tietBd: slot.find('.ms-tietbd').val(),
        soTiet: slot.find('.ms-sotiet').val(),
        thoiGian: slot.find('.ms-thoigian').val().trim(),
        phong: slot.find('.ms-phong').val().trim(),
        hinhThuc: slot.find('.ms-hinhthuc').val().trim(),
        ngayBatDau: slot.find('.ms-ngaybd').val().trim(),
        ngayKetThuc: slot.find('.ms-ngaykt').val().trim(),
        ngayNgoaiLe: slot.find('.ms-ngoaile').val().trim(),
        effectiveDate: $('#mEffectiveDate').val().trim(),
        ghiChu: readSlotGhiChuWithCn(slot),
        loaiDK: $('#mLoaiDK').val() || ''
    };
}

// 10. DANH SÁCH CHỜ LƯU (QUEUE)
window.addMasterEditToQueue = function() {
    let payload = collectSingleMasterEditPayload();
    if (!payload) return;

    let existIdx = window.pendingMasterEdits.findIndex(p => p.rowIndex === payload.rowIndex);
    if (existIdx !== -1) window.pendingMasterEdits[existIdx] = payload;
    else window.pendingMasterEdits.push(payload);

    updatePendingMasterUI();
    closeAdminMasterForm();
    if (currentAdminMasterSubjectKey) openAdminMasterSubjectDetail(currentAdminMasterSubjectKey);
    alert(`Đã thêm buổi học lớp ${payload.id} vào danh sách chờ lưu!`);
};

window.openPendingMasterEditsModal = function() {
    let tbody = $('#pendingMasterEditsBody');
    if (window.pendingMasterEdits.length === 0) {
        tbody.html('<tr><td colspan="6" class="text-muted py-4">Chưa có thay đổi nào trong danh sách chờ.</td></tr>');
    } else {
        let html = '';
        window.pendingMasterEdits.forEach((p, idx) => {
            let tietBd = parseInt(p.tietBd, 10) || 0;
            let soTiet = parseInt(p.soTiet, 10) || 1;
            let tietStr = tietBd > 0 ? `Thứ ${p.thu} (Tiết ${tietBd}-${tietBd + soTiet - 1})` : 'VLE';

            html += `
            <tr>
                <td class="fw-bold text-secondary font-monospace">${p.id}</td>
                <td class="text-start fw-bold text-primary">${p.mon}</td>
                <td><span class="fw-bold">${tietStr}</span>${p.thoiGian ? `<br><small class="text-muted">${p.thoiGian}</small>` : ''}</td>
                <td><b>${p.phong || '-'}</b> / ${p.hinhThuc || '-'}<br><small class="text-warning-emphasis fw-bold">GV: ${p.gv || '-'}</small></td>
                <td><span class="badge bg-primary-subtle text-primary border">${p.effectiveDate || 'Hôm nay'}</span></td>
                <td>
                    <button type="button" class="btn btn-sm btn-outline-warning fw-bold me-1" onclick="$('#pendingMasterEditsModal').modal('hide'); setTimeout(() => openEditMasterTkbModal(${p.rowIndex}), 250);" title="Sửa lại"><i class="fa-solid fa-pen"></i></button>
                    <button type="button" class="btn btn-sm btn-outline-danger fw-bold" onclick="removePendingMasterEdit(${idx})" title="Bỏ khỏi hàng chờ"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>`;
        });
        tbody.html(html);
    }
    $('#pendingMasterEditsModal').modal('show');
};

window.removePendingMasterEdit = function(idx) {
    window.pendingMasterEdits.splice(idx, 1);
    updatePendingMasterUI();
    openPendingMasterEditsModal();
    if (currentAdminMasterSubjectKey && !$('#adminMasterScreen2').hasClass('d-none')) {
        openAdminMasterSubjectDetail(currentAdminMasterSubjectKey);
    }
};

window.clearPendingMasterEdits = function() {
    if (window.pendingMasterEdits.length === 0) return;
    if (!confirm("Xóa toàn bộ các thay đổi đang nằm trong danh sách chờ?")) return;
    window.pendingMasterEdits = [];
    updatePendingMasterUI();
    $('#pendingMasterEditsModal').modal('hide');
    if (currentAdminMasterSubjectKey && !$('#adminMasterScreen2').hasClass('d-none')) {
        openAdminMasterSubjectDetail(currentAdminMasterSubjectKey);
    }
};

window.submitPendingMasterEdits = function() {
    if (window.pendingMasterEdits.length === 0) { alert("Danh sách chờ đang trống!"); return; }

    let total = window.pendingMasterEdits.length;
    $('#pendingMasterEditsModal').modal('hide');
    if (typeof showSystemSyncFullLoader === 'function') {
        showSystemSyncFullLoader(`Đang cập nhật ${total} buổi học & đồng bộ TKB sinh viên...`, 8);
    }

    postToGAS({ action: "bulkEditMasterTkbQueue", updates: window.pendingMasterEdits }, function(res) {
        window.pendingMasterEdits = [];
        updatePendingMasterUI();
        if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
        alert(res);
        fetchAdminMasterTkb();
        if (typeof reloadSystemTkbDataSilent === 'function') reloadSystemTkbDataSilent();
    }, function() {
        if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
        alert("Lỗi kết nối máy chủ khi lưu hàng loạt!");
    });
};

// 11. LƯU NGAY (THÊM NHIỀU BUỔI / SỬA 1 BUỔI) & XÓA BUỔI
function saveMasterTkbForm() {
    if (currentEditMasterRowIndex !== -1) {
        let payload = collectSingleMasterEditPayload();
        if (!payload) return;
        payload.action = "editMasterTkb";

        if (typeof showSystemSyncFullLoader === 'function') {
            showSystemSyncFullLoader(`Đang cập nhật buổi học lớp ${payload.id} & đồng bộ SV...`, 6);
        }

        postToGAS(payload, function(res) {
            window.pendingMasterEdits = window.pendingMasterEdits.filter(p => p.rowIndex !== payload.rowIndex);
            updatePendingMasterUI();
            closeAdminMasterForm();
            if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
            alert(res);
            fetchAdminMasterTkb();
            if (typeof reloadSystemTkbDataSilent === 'function') reloadSystemTkbDataSilent();
        }, function() {
            if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
            alert("Lỗi kết nối máy chủ!");
        });
    } else {
        let id = $('#mId').val().trim();
        let mon = $('#mMon').val().trim();
        if (!id || !mon) { alert("Vui lòng nhập Mã lớp HP và Tên học phần!"); return; }

        let common = {
            id: id,
            mon: mon,
            namHoc: $('#mNamHoc').val().trim(),
            hocKy: $('#mHocKy').val().trim(),
            gv: $('#mGv').val().trim(),
            loaiDK: $('#mLoaiDK').val() || ''
        };

        let sessions = [];
        $('.master-session-slot').each(function() {
            let slot = $(this);
            let thuRaw = slot.find('.ms-thu').val().trim();
            let thuList = thuRaw ? thuRaw.split(',').map(x => x.trim()).filter(Boolean) : [''];
            let baseSlot = Object.assign({
                tietBd: slot.find('.ms-tietbd').val(),
                soTiet: slot.find('.ms-sotiet').val(),
                thoiGian: slot.find('.ms-thoigian').val().trim(),
                phong: slot.find('.ms-phong').val().trim(),
                hinhThuc: slot.find('.ms-hinhthuc').val().trim(),
                ngayBatDau: slot.find('.ms-ngaybd').val().trim(),
                ngayKetThuc: slot.find('.ms-ngaykt').val().trim(),
                ngayNgoaiLe: slot.find('.ms-ngoaile').val().trim(),
                ghiChu: readSlotGhiChuWithCn(slot),
                color: slot.find('.ms-color').val() || '#e0f2fe'
            }, common);
            thuList.forEach(t => sessions.push(Object.assign({ thu: t }, baseSlot)));
        });

        if (sessions.length === 0) { alert("Vui lòng thêm ít nhất 1 buổi học!"); return; }

        if (typeof showSystemSyncFullLoader === 'function') {
            showSystemSyncFullLoader(`Đang thêm ${sessions.length} buổi học vào MasterTKB...`, 6);
        }

        postToGAS({ action: "bulkAddMasterTkb", sessions: sessions }, function(res) {
            closeAdminMasterForm();
            if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
            alert(res);
            fetchAdminMasterTkb();
            if (typeof reloadSystemTkbDataSilent === 'function') reloadSystemTkbDataSilent();
        }, function() {
            if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
            alert("Lỗi kết nối máy chủ!");
        });
    }
}

function deleteMasterTkbRow(rowIndex) {
    if (!confirm("Bạn có chắc chắn muốn xóa buổi học này khỏi hệ thống (và tự động xóa khỏi TKB sinh viên)?")) return;

    if (typeof showSystemSyncFullLoader === 'function') {
        showSystemSyncFullLoader("Đang xóa buổi học khỏi MasterTKB...", 5);
    }

    postToGAS({ action: "deleteMasterTkb", rowIndex: rowIndex }, function(res) {
        window.pendingMasterEdits = window.pendingMasterEdits.filter(p => p.rowIndex !== rowIndex);
        updatePendingMasterUI();
        if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
        alert(res);
        fetchAdminMasterTkb();
        if (typeof reloadSystemTkbDataSilent === 'function') reloadSystemTkbDataSilent();
    }, function() {
        if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
        alert("Lỗi kết nối máy chủ!");
    });
}
// Thêm đoạn này vào dưới cùng của tệp Source 8
window.isAdminActionsEnabled = false;

window.toggleAdminActions = function() {
    window.isAdminActionsEnabled = !window.isAdminActionsEnabled;
    if (window.isAdminActionsEnabled) {
        $('.admin-action-col').removeClass('d-none');
        $('.drag-handle-row').attr('draggable', 'true').css('cursor', 'grab');
    } else {
        $('.admin-action-col').addClass('d-none');
        $('.drag-handle-row').attr('draggable', 'false').css('cursor', 'pointer');
    }
};

$(document).ready(function() {
    $('#insertCol1, #insertCol2, #insertCol4, #insertCol5').on('input', function() {
        updateRowModalPreview('insert');
    });
    $('#editCol1, #editCol2, #editCol4, #editCol5').on('input', function() {
        updateRowModalPreview('edit');
    });

    function bindTinyMCEPreview(prefix) {
        let editor = tinymce.get(`${prefix}Col3`);
        if (editor) {
            editor.on('input keyup change', function() {
                updateRowModalPreview(prefix);
            });
        }
    }

    setTimeout(function() {
        bindTinyMCEPreview('insert');
        bindTinyMCEPreview('edit');
    }, 2000);

    $('#insertRowModal').on('shown.bs.modal', function () {
        updateRowModalPreview('insert');
    });
    $('#editRowModal').on('shown.bs.modal', function () {
        updateRowModalPreview('edit');
    });
});