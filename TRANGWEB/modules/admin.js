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

// 3. Logic Quản lý tính năng Gán Sinh Viên vào MasterTKB
window.openAssignStudentModal = function(courseId) {
    $('#assignCourseId').val(courseId);
    $('#assignStudentList').html('<div class="text-muted"><i class="fa-solid fa-spinner fa-spin"></i> Đang tải dữ liệu sinh viên...</div>');
    $('#assignStudentModal').modal('show');
    
    // Gọi API lấy toàn bộ Users và danh sách đã được tích gán
    $.ajax({
        url: SCRIPT_URL + "?action=getCourseAssignees&courseId=" + encodeURIComponent(courseId),
        method: "GET",
        dataType: "json",
        success: function(res) {
            let users = res.users;
            let assigned = res.assigned;
            let html = '';
            
            users.forEach(u => {
                // Tích ô checked sẵn cho sinh viên đã có trong lớp
                let isChecked = assigned.includes(u.mssv) ? 'checked' : '';
                html += `
                <div class="col-md-6">
                    <div class="form-check p-2 border rounded bg-light">
                        <input class="form-check-input ms-1 cb-assign-student" type="checkbox" value="${u.mssv}" id="cb_${u.mssv}" ${isChecked}>
                        <label class="form-check-label fw-bold ms-2" style="font-size: 14px;" for="cb_${u.mssv}">
                            ${u.mssv} - ${u.name}
                        </label>
                    </div>
                </div>`;
            });
            $('#assignStudentList').html(html);
        },
        error: function() {
            $('#assignStudentList').html('<div class="text-danger">Lỗi kết nối khi tải danh sách!</div>');
        }
    });
};

window.saveAssignedStudents = function() {
    let courseId = $('#assignCourseId').val();
    let selectedMssv = [];
    $('.cb-assign-student:checked').each(function() { selectedMssv.push($(this).val()); });

    $('#assignStudentModal').modal('hide');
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
    }, function() { 
        if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
        alert("Lỗi kết nối máy chủ!"); 
    });
};

// 1. Hiển thị trang MasterTKB và ẩn các phân hệ khác
function loadAdminMasterTkbView() {
    document.title = "Quản lý MasterTKB | Admin";
    resetNavActive();
    
    let dropdownMenu = document.querySelector('#sidebarUserInfo .dropdown-menu');
    if(dropdownMenu) dropdownMenu.classList.remove('show');
    
    $('#adminMasterTkbSection').removeClass('d-none');
    if(window.innerWidth < 992) { sidebar.classList.remove('show'); overlay.classList.remove('show'); }
    
    fetchAdminMasterTkb();
}

// Chèn lệnh ẩn vào hàm reset mặc định
const originalResetNavMaster = resetNavActive;

resetNavActive = function() {
    originalResetNavMaster();
    $('#adminMasterTkbSection').addClass('d-none');
};

// Hiện nút bấm điều hướng khi xác thực Admin thành công[cite: 1]
const originalVerifyAdmin = verifyAdmin;

verifyAdmin = function() {
    originalVerifyAdmin();
    if(isAdmin) {
        $('#btnAdminMasterTkb').removeClass('d-none').addClass('d-flex');
    }
};

// Hiện nút bấm điều hướng khi tải lại trang nếu phiên đăng nhập Admin còn giữ
if (localStorage.getItem('isAdmin') === 'true') {
    $('#btnAdminMasterTkb').removeClass('d-none').addClass('d-flex');
}

let currentEditMasterRowIndex = -1;

let adminMasterGroupedSubjects = {};

let currentAdminMasterSubjectKey = "";

function fetchAdminMasterTkb() {
    $('#adminMasterSubjectsBody').html('<tr><td colspan="4" class="text-center text-muted py-4"><i class="fa-solid fa-spinner fa-spin"></i> Đang tải dữ liệu học phần...</td></tr>');
    $.ajax({
        url: SCRIPT_URL + "?action=getAdminMasterTkb",
        method: "GET",
        dataType: "json",
        success: function(data) {
            window.cachedMasterTkb = data || [];

            let prevNH = $('#adminMasterTkbNamHoc').val();
            let prevHK = $('#adminMasterTkbHocKy').val();

            let namHocs = [...new Set(window.cachedMasterTkb.map(item => item.namHoc).filter(Boolean))].sort().reverse();
            let hocKys = [...new Set(window.cachedMasterTkb.map(item => item.hocKy).filter(Boolean))].sort();

            let nhHtml = '<option value="">-- Tất cả Năm học --</option>';
            namHocs.forEach(nh => nhHtml += `<option value="${nh}">${nh}</option>`);
            $('#adminMasterTkbNamHoc').html(nhHtml).val(prevNH || '');

            let hkHtml = '<option value="">-- Tất cả Học kỳ --</option>';
            hocKys.forEach(hk => hkHtml += `<option value="${hk}">${hk}</option>`);
            $('#adminMasterTkbHocKy').html(hkHtml).val(prevHK || '');

            renderAdminMasterTkbTable();
            if (currentAdminMasterSubjectKey && adminMasterGroupedSubjects[currentAdminMasterSubjectKey] && !$('#adminMasterScreen2').hasClass('d-none')) {
                openAdminMasterSubjectDetail(currentAdminMasterSubjectKey);
            }
        }
    });
}

// MÀN HÌNH 1: GOM NHÓM THEO TÊN HỌC PHẦN GIỐNG BẢNG ĐỒNG BỘ
window.renderAdminMasterTkbTable = function() {
    let data = window.cachedMasterTkb || [];
    let filterNH = $('#adminMasterTkbNamHoc').val();
    let filterHK = $('#adminMasterTkbHocKy').val();
    let kw = ($('#adminMasterSearchInput').val() || '').toLowerCase().trim();

    let filteredData = data.filter(c => {
        let matchNH = filterNH === "" || c.namHoc === filterNH;
        let matchHK = filterHK === "" || c.hocKy === filterHK;
        let matchKw = kw === "" ||
            String(c.mon || "").toLowerCase().includes(kw) ||
            String(c.id || "").toLowerCase().includes(kw) ||
            String(c.gv || "").toLowerCase().includes(kw);
        return matchNH && matchHK && matchKw;
    });

    adminMasterGroupedSubjects = {};
    filteredData.forEach(item => {
        let subjectKey = typeof getBaseSubjectName === 'function' ? getBaseSubjectName(item.mon) : String(item.mon || "KHÁC").trim().toUpperCase();
        if (!adminMasterGroupedSubjects[subjectKey]) {
            adminMasterGroupedSubjects[subjectKey] = {
                displayName: item.mon,
                namHoc: item.namHoc,
                hocKy: item.hocKy,
                classes: {},
                totalSessions: 0
            };
        }
        if (!adminMasterGroupedSubjects[subjectKey].classes[item.id]) {
            adminMasterGroupedSubjects[subjectKey].classes[item.id] = [];
        }
        adminMasterGroupedSubjects[subjectKey].classes[item.id].push(item);
        adminMasterGroupedSubjects[subjectKey].totalSessions++;
    });

    let keys = Object.keys(adminMasterGroupedSubjects);
    if (keys.length === 0) {
        $('#adminMasterSubjectsBody').html('<tr><td colspan="4" class="text-center text-muted py-4">Chưa có học phần nào phù hợp điều kiện lọc.</td></tr>');
        return;
    }

    let html = '';
    keys.forEach(key => {
        let sub = adminMasterGroupedSubjects[key];
        let classCount = Object.keys(sub.classes).length;
        html += `
        <tr style="cursor: pointer;" onclick="openAdminMasterSubjectDetail('${key.replace(/'/g, "\\'")}')">
            <td class="text-start fw-bold text-primary align-middle" style="font-size: 15px; border-left: 4px solid #0f4c81;">
                <i class="fa-solid fa-folder-open text-warning me-2"></i> ${sub.displayName}
                <br><small class="text-muted fw-normal">${sub.namHoc || ''} ${sub.hocKy ? '- ' + sub.hocKy : ''}</small>
            </td>
            <td class="text-center align-middle"><span class="badge bg-secondary" style="font-size: 13px;">${classCount} lớp</span></td>
            <td class="text-center align-middle"><span class="badge bg-info-subtle text-primary border">${sub.totalSessions} buổi</span></td>
            <td class="text-center align-middle">
                <button class="btn btn-sm btn-light border text-primary fw-bold">Quản lý lớp <i class="fa-solid fa-chevron-right ms-1"></i></button>
            </td>
        </tr>`;
    });
    $('#adminMasterSubjectsBody').html(html);
};

window.backToAdminMasterScreen1 = function() {
    $('#adminMasterScreen2').addClass('d-none');
    $('#adminMasterScreen1').removeClass('d-none');
};

// Hàm tìm cấu hình học kỳ linh hoạt (khớp cả "Học kỳ" lẫn "Học kì")
function findMasterSemesterConfig(nh, hk) {
    if (typeof globalConfigHK === 'undefined' || !globalConfigHK.length) return null;
    const norm = s => String(s || '').trim().toLowerCase().replace(/kì/g, 'kỳ');
    return globalConfigHK.find(item => norm(item[0]) === norm(nh) && norm(item[1]) === norm(hk)) || null;
}

// Tạo danh sách checkbox tuần cho 1 buổi học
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

    // Nếu đang ở chế độ Sửa (có dữ liệu ngày cũ) -> tự động tick đúng các tuần cũ
    let hasPreset = presetData && presetData.ngayBatDau && presetData.ngayKetThuc;
    let pStart = hasPreset ? parseDateString(presetData.ngayBatDau) : null;
    let pEnd = hasPreset ? parseDateString(presetData.ngayKetThuc) : null;
    let pExceptions = hasPreset ? String(presetData.ngayNgoaiLe || '').split(',').map(x => x.trim()).filter(Boolean) : [];
    let presetThuList = hasPreset
        ? String(presetData.thu || '2').split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8)
        : [2];
    if (presetThuList.length === 0) presetThuList = [2];

    let html = '';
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
            // Thêm mới: mặc định tick tất cả tuần học bình thường, bỏ qua tuần nghỉ lễ
            isChecked = !isBreak;
        }

        let cbId = `${slotId}_wk_${calWk}`;
        if (isBreak) {
            html += `
            <div class="form-check form-check-inline border bg-white px-2 py-1 rounded m-0" style="border-color: #fca5a5 !important; font-size: 12.5px;">
                <input class="form-check-input ms-week-cb is-break" type="checkbox" value="${m.getTime()}" id="${cbId}" ${isChecked ? 'checked' : ''} onchange="syncMasterSlotDatesFromWeeks('${slotId}')" style="cursor: pointer; border-color: #ef4444;">
                <label class="form-check-label text-danger fw-bold" for="${cbId}" style="cursor: pointer;">Nghỉ lễ (${fmtShort(m)}-${fmtShort(s)})</label>
            </div>`;
        } else {
            html += `
            <div class="form-check form-check-inline border bg-white px-2 py-1 rounded m-0" style="font-size: 12.5px;">
                <input class="form-check-input ms-week-cb is-normal" type="checkbox" value="${m.getTime()}" id="${cbId}" ${isChecked ? 'checked' : ''} onchange="syncMasterSlotDatesFromWeeks('${slotId}')" style="cursor: pointer;">
                <label class="form-check-label text-dark fw-semibold" for="${cbId}" style="cursor: pointer;">T${acadWk} <small class="text-muted">(${fmtShort(m)}-${fmtShort(s)})</small></label>
            </div>`;
            acadWk++;
        }
        calWk++;
    }

    container.html(html);
    if (!hasPreset) {
        syncMasterSlotDatesFromWeeks(slotId);
    }
};

// Tự động tính Ngày BĐ, Ngày KT và Ngày ngoại lệ mỗi khi tick/bỏ tick tuần hoặc đổi Thứ
window.syncMasterSlotDatesFromWeeks = function(slotId) {
    let slotEl = $(`#${slotId}`);
    if (!slotEl.length) return;

    let thuRaw = slotEl.find('.ms-thu').val().trim();
    let thuList = thuRaw.split(',').map(x => parseInt(x.trim(), 10)).filter(x => !isNaN(x) && x >= 2 && x <= 8);
    if (thuList.length === 0) thuList = [2]; // Tạm tính theo Thứ 2 nếu Admin chưa nhập Thứ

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

// Chọn / Bỏ chọn tất cả tuần học bình thường trong 1 buổi
window.toggleAllMasterSlotWeeks = function(slotId) {
    let normalCbs = $(`#${slotId} .ms-week-cb.is-normal`);
    let allChecked = normalCbs.filter(':checked').length === normalCbs.length;
    normalCbs.prop('checked', !allChecked);
    syncMasterSlotDatesFromWeeks(slotId);
};

// Khi Admin đổi Năm học hoặc Học kỳ trên form -> tự cập nhật lại danh sách tuần của tất cả các buổi
$(document).on('change input', '#mNamHoc, #mHocKy', function() {
    $('.master-session-slot').each(function() {
        renderMasterSlotWeeks($(this).attr('id'), null);
    });
});

// TẠO KHUNG 1 BUỔI HỌC (CÓ CHỌN TUẦN TỰ ĐỘNG ĐIỀN NGÀY)
window.addMasterSessionSlot = function(data = null, isSingleEdit = false) {
    let slotId = 'mslot_' + Math.random().toString(36).substr(2, 9);
    let removeBtn = isSingleEdit ? '' : `<button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 fw-bold" onclick="$('#${slotId}').remove()"><i class="fa-solid fa-xmark"></i> Xóa buổi</button>`;

    let html = `
    <div class="p-3 bg-light border rounded master-session-slot" id="${slotId}">
        <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="badge bg-primary">Buổi học</span>
            ${removeBtn}
        </div>
        <div class="row g-2">
            <div class="col-md-2"><label class="form-label small fw-bold mb-1">Thứ (2-8) *</label><input type="text" class="form-control form-control-sm ms-thu" placeholder="VD: 2, 4" value="${data ? (data.thu || '') : ''}" oninput="syncMasterSlotDatesFromWeeks('${slotId}')"></div>
            <div class="col-md-2"><label class="form-label small fw-bold mb-1">Tiết BĐ</label><input type="number" class="form-control form-control-sm ms-tietbd" value="${data ? (data.tietBd || '') : ''}"></div>
            <div class="col-md-2"><label class="form-label small fw-bold mb-1">Số tiết</label><input type="number" class="form-control form-control-sm ms-sotiet" value="${data ? (data.soTiet || 3) : 3}"></div>
            <div class="col-md-3"><label class="form-label small fw-bold mb-1">Giờ học</label><input type="text" class="form-control form-control-sm ms-thoigian" placeholder="13:00-15:30" value="${data ? (data.thoiGian || '') : ''}"></div>
            <div class="col-md-3"><label class="form-label small fw-bold mb-1">Phòng</label><input type="text" class="form-control form-control-sm ms-phong" placeholder="VD: B.112" value="${data ? (data.phong || '') : ''}"></div>
            <div class="col-md-2"><label class="form-label small fw-bold mb-1">Cơ sở / Hình thức</label><input type="text" class="form-control form-control-sm ms-hinhthuc" placeholder="VD: ADV, LVS..." value="${data ? (data.hinhThuc || '') : ''}"></div>
            <div class="col-md-1"><label class="form-label small fw-bold mb-1">Màu</label><input type="color" class="form-control form-control-color form-control-sm w-100 ms-color" value="${data ? (data.color || '#e0f2fe') : '#e0f2fe'}"></div>
            <div class="col-md-3"><label class="form-label small fw-bold mb-1">Ngày BĐ (Tự động)</label><input type="text" class="form-control form-control-sm ms-ngaybd bg-white" placeholder="DD/MM/YYYY" value="${data ? (data.ngayBatDau || '') : ''}"></div>
            <div class="col-md-3"><label class="form-label small fw-bold mb-1">Ngày KT (Tự động)</label><input type="text" class="form-control form-control-sm ms-ngaykt bg-white" placeholder="DD/MM/YYYY" value="${data ? (data.ngayKetThuc || '') : ''}"></div>
            <div class="col-md-3"><label class="form-label small fw-bold mb-1 text-danger">Ngày ngoại lệ (Tự động)</label><input type="text" class="form-control form-control-sm ms-ngoaile bg-white" placeholder="DD/MM/YYYY, ..." value="${data ? (data.ngayNgoaiLe || '') : ''}"></div>
<div class="col-12">
                <label class="form-label small fw-bold mb-1 text-secondary"><i class="fa-regular fa-note-sticky me-1"></i>Ghi chú buổi học (Cột P)</label>
                <input type="text" class="form-control form-control-sm ms-ghichu bg-white" placeholder="VD: Học phòng máy, Lớp chất lượng cao..." value="${data ? (data.ghiChu || '') : ''}">
            </div>
            <!-- KHUNG CHỌN TUẦN -->
            <div class="col-12 mt-2">
                <div class="p-2 bg-white border border-primary-subtle rounded">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="small fw-bold text-primary"><i class="fa-solid fa-calendar-week me-1"></i>Tick chọn tuần học (tự cập nhật Ngày BĐ / KT / Ngoại lệ):</span>
                        <button type="button" class="btn btn-sm btn-outline-primary py-0 px-2 fw-bold" style="font-size: 11.5px;" onclick="toggleAllMasterSlotWeeks('${slotId}')">Chọn / Bỏ chọn tất cả</button>
                    </div>
                    <div class="d-flex flex-wrap gap-2 ms-weeks-container"></div>
                </div>
            </div>
        </div>
    </div>`;
    $('#masterSessionsContainer').append(html);
    renderMasterSlotWeeks(slotId, data);
};

// Tự động cập nhật mã màu của đúng buổi đó khi Admin gõ tên Cơ sở
$(document).on('input', '.ms-hinhthuc', function() {
    let slotEl = $(this).closest('.master-session-slot');
    let text = $(this).val() || '';
    if (typeof detectSmartTkbColor === 'function') {
        let matchedColor = detectSmartTkbColor(text);
        if (matchedColor) {
            slotEl.find('.ms-color').val(matchedColor);
        }
    }
});

window.pendingMasterEdits = [];

function updatePendingMasterUI() {
    let count = window.pendingMasterEdits.length;
    $('#pendingMasterCount').text(count);
    $('#btnOpenPendingMasterModal').toggleClass('d-none', count === 0);
}

window.openAdminMasterSubjectDetail = function(subjectKey) {
    currentAdminMasterSubjectKey = subjectKey;
    let sub = adminMasterGroupedSubjects[subjectKey];
    if (!sub) return;

    $('#adminMasterDetailSubjectName').html(`<i class="fa-solid fa-book-open me-2"></i> ${sub.displayName}`);

    const getLoaiBadge = (loai) => {
        let l = String(loai || '').trim().toUpperCase();
        if (!l) return '<span class="badge bg-light text-muted border">Chưa phân loại</span>';
        if (l.includes('GDQP')) return `<span class="badge bg-success">${l}</span>`;
        if (l.includes('NKH')) return `<span class="badge bg-warning text-dark">${l}</span>`;
        if (l.includes('TC')) return `<span class="badge bg-info text-dark">${l}</span>`;
        return `<span class="badge bg-primary">${l}</span>`;
    };

    let html = '';
    for (let classId in sub.classes) {
        let items = sub.classes[classId];
        let rowSpan = items.length;

        items.forEach((item, idx) => {
            let pendingItem = window.pendingMasterEdits.find(p => p.rowIndex === item.rowIndex);
            let viewData = pendingItem || item;
            let rowBg = pendingItem ? 'background-color: #fffbeb;' : '';
            let pendingBadge = pendingItem ? `<div class="mt-1"><span class="badge bg-warning text-dark"><i class="fa-solid fa-clock me-1"></i>Chờ lưu</span></div>` : '';

            let tietBd = parseInt(viewData.tietBd) || 0;
            let soTiet = parseInt(viewData.soTiet) || 1;
            let thuLabel = parseInt(viewData.thu) === 8 ? 'Chủ nhật' : `Thứ ${viewData.thu}`;
            let tietStr = tietBd > 0 ? `${thuLabel} • Tiết ${tietBd}-${tietBd + soTiet - 1}` : 'VLE';
            let dateStr = (viewData.ngayBatDau && viewData.ngayKetThuc)
                ? `<span class="fw-semibold text-dark">${viewData.ngayBatDau}</span><br><small class="text-muted">đến ${viewData.ngayKetThuc}</small>`
                : (viewData.ngayBatDau || '-');
            let ngoaiLeHtml = viewData.ngayNgoaiLe ? `<div class="mt-1"><small class="text-danger fw-bold"><i class="fa-solid fa-calendar-xmark me-1"></i>Nghỉ: ${viewData.ngayNgoaiLe}</small></div>` : '';
            let ghiChuHtml = viewData.ghiChu ? `<div class="small text-secondary mt-1">${viewData.ghiChu}</div>` : '';

            html += `<tr style="${rowBg}">`;

            if (idx === 0) {
                html += `
                <td rowspan="${rowSpan}" class="text-center align-middle border-end bg-white">
                    <span class="badge bg-light text-primary border border-primary-subtle font-monospace fs-6 px-2 py-1">${classId}</span>
                </td>`;
            }

            html += `
                <td class="text-center align-middle">
                    <span class="fw-bold text-dark">${tietStr}</span>
                    ${viewData.thoiGian ? `<br><small class="text-primary fw-semibold">${viewData.thoiGian}</small>` : ''}
                    ${pendingBadge}
                </td>
                <td class="text-center align-middle">
                    <span class="fw-bold text-dark">${viewData.phong || '-'}</span>
                    ${viewData.hinhThuc ? `<br><small class="text-muted">${viewData.hinhThuc}</small>` : ''}
                </td>
                <td class="text-center align-middle" style="font-size: 13px;">${dateStr}${ngoaiLeHtml}</td>
                <td class="text-center align-middle fw-semibold text-warning-emphasis">${viewData.gv || '-'}</td>
                <td class="text-center align-middle">
                    ${getLoaiBadge(viewData.loaiDK)}
                    ${ghiChuHtml}
                </td>`;

            if (idx === 0) {
                html += `
                <td rowspan="${rowSpan}" class="text-center align-middle border-start border-end bg-white">
                    <button class="btn btn-sm btn-outline-success fw-bold py-1 px-2 shadow-sm" onclick="openAssignStudentModal('${classId}')" title="Chỉ định sinh viên">
                        <i class="fa-solid fa-user-plus"></i>
                    </button>
                </td>`;
            }

            html += `
                <td class="text-center align-middle">
                    <div class="d-flex justify-content-center gap-1">
                        <button class="btn btn-sm btn-warning shadow-sm" onclick="openEditMasterTkbModal(${item.rowIndex})" title="Sửa buổi này"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-sm btn-danger shadow-sm" onclick="deleteMasterTkbRow(${item.rowIndex})" title="Xóa buổi này"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            </tr>`;
        });
    }

    $('#adminMasterClassesBody').html(html);
    $('#adminMasterScreen1').addClass('d-none');
    $('#adminMasterScreen2').removeClass('d-none');
};

function openAddMasterTkbModal(prefillCurrentSubject = false) {
    currentEditMasterRowIndex = -1;
    $('#masterTkbFormModal input:not([type="color"])').val('');
    $('#mId').prop('readonly', false);
    $('#mColor').val('#e0f2fe');
    $('#mEffectiveDateGroup').addClass('d-none');
    $('#btnAddMasterSessionRow').removeClass('d-none');
    $('#btnQueueMasterEdit').addClass('d-none');
$('#mLoaiDK').val('KH-BB');
    if (prefillCurrentSubject && currentAdminMasterSubjectKey && adminMasterGroupedSubjects[currentAdminMasterSubjectKey]) {
        let sub = adminMasterGroupedSubjects[currentAdminMasterSubjectKey];
        $('#mMon').val(sub.displayName || '');
        $('#mNamHoc').val(sub.namHoc || '');
        $('#mHocKy').val(sub.hocKy || '');
    }
// Nếu chưa có Năm học / Học kỳ -> tự lấy từ bộ lọc đang chọn để hiện ngay danh sách tuần
    if (!$('#mNamHoc').val()) $('#mNamHoc').val($('#adminMasterTkbNamHoc').val() || $('#namHocSelect').val() || '');
    if (!$('#mHocKy').val()) $('#mHocKy').val($('#adminMasterTkbHocKy').val() || $('#hocKySelect').val() || '');
    $('#masterSessionsContainer').html('');
    addMasterSessionSlot(null, false);
    $('#masterTkbModalTitle').text('Thêm Học phần MasterTKB (Hỗ trợ nhiều buổi)');
    $('#masterTkbFormModal').modal('show');
}

function openEditMasterTkbModal(rowIndex) {
    // Nếu buổi này đã nằm trong danh sách chờ -> nạp dữ liệu mới nhất trong danh sách chờ
    let pending = window.pendingMasterEdits.find(item => item.rowIndex === rowIndex);
    let c = pending || (window.cachedMasterTkb || []).find(item => item.rowIndex === rowIndex);
    if (!c) return;

    currentEditMasterRowIndex = rowIndex;

    $('#mId').val(c.id).prop('readonly', true);
    $('#mMon').val(c.mon);
    $('#mNamHoc').val(c.namHoc);
    $('#mHocKy').val(c.hocKy);
    $('#mGv').val(c.gv);
    $('#mColor').val(c.color || '#e0f2fe');
$('#mLoaiDK').val(c.loaiDK || 'KH-BB');
    $('#btnAddMasterSessionRow').addClass('d-none');
    $('#btnQueueMasterEdit').removeClass('d-none');
    $('#masterSessionsContainer').html('');
    addMasterSessionSlot(c, true);

    let today = new Date();
    let todayStr = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
    $('#mEffectiveDate').val(c.effectiveDate || todayStr);
    $('#mEffectiveDateGroup').removeClass('d-none');

    $('#masterTkbModalTitle').text('Chỉnh sửa Buổi học MasterTKB');
    $('#masterTkbFormModal').modal('show');
}

// ĐỌC DỮ LIỆU 1 BUỔI ĐANG SỬA TRÊN FORM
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
ghiChu: slot.find('.ms-ghichu').val().trim(),
loaiDK: $('#mLoaiDK').val() || ''
    };
}

// ĐẨY BUỔI VỪA SỬA VÀO DANH SÁCH CHỜ
window.addMasterEditToQueue = function() {
    let payload = collectSingleMasterEditPayload();
    if (!payload) return;

    let existIdx = window.pendingMasterEdits.findIndex(p => p.rowIndex === payload.rowIndex);
    if (existIdx !== -1) {
        window.pendingMasterEdits[existIdx] = payload;
    } else {
        window.pendingMasterEdits.push(payload);
    }

    updatePendingMasterUI();
    $('#masterTkbFormModal').modal('hide');
    if (currentAdminMasterSubjectKey && !$('#adminMasterScreen2').hasClass('d-none')) {
        openAdminMasterSubjectDetail(currentAdminMasterSubjectKey);
    }
    alert(`Đã thêm buổi học lớp ${payload.id} vào danh sách chờ lưu!`);
};

// MỞ & RENDER DANH SÁCH CHỜ LƯU
window.openPendingMasterEditsModal = function() {
    let tbody = $('#pendingMasterEditsBody');
    if (window.pendingMasterEdits.length === 0) {
        tbody.html('<tr><td colspan="6" class="text-muted py-4">Chưa có thay đổi nào trong danh sách chờ.</td></tr>');
    } else {
        let html = '';
        window.pendingMasterEdits.forEach((p, idx) => {
            let tietBd = parseInt(p.tietBd) || 0;
            let soTiet = parseInt(p.soTiet) || 1;
            let tietStr = tietBd > 0 ? `Thứ ${p.thu} (Tiết ${tietBd}-${tietBd + soTiet - 1})` : 'VLE';

            html += `
            <tr>
                <td class="fw-bold text-secondary">${p.id}</td>
                <td class="text-start fw-bold text-primary">${p.mon}</td>
                <td><span class="fw-bold">${tietStr}</span>${p.thoiGian ? `<br><small class="text-muted">${p.thoiGian}</small>` : ''}</td>
                <td><b>${p.phong || '-'}</b> / ${p.hinhThuc || '-'}<br><small class="text-warning-emphasis fw-bold">GV: ${p.gv || '-'}</small></td>
                <td><span class="badge bg-primary-subtle text-primary border">${p.effectiveDate || 'Hôm nay'}</span></td>
                <td>
                    <button class="btn btn-sm btn-outline-warning fw-bold me-1" onclick="$('#pendingMasterEditsModal').modal('hide'); setTimeout(() => openEditMasterTkbModal(${p.rowIndex}), 300);" title="Sửa lại"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn btn-sm btn-outline-danger fw-bold" onclick="removePendingMasterEdit(${idx})" title="Bỏ khỏi hàng chờ"><i class="fa-solid fa-trash"></i></button>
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

// GỬI LƯU TOÀN BỘ DANH SÁCH CHỜ LÊN SERVER (KÈM LOADING TOÀN TRANG)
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
    }, function() {
        if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
        alert("Lỗi kết nối máy chủ khi lưu hàng loạt!");
    });
};

// LƯU NGAY (THÊM MỚI NHIỀU BUỔI HOẶC SỬA 1 BUỔI) — KÈM LOADING TOÀN TRANG
function saveMasterTkbForm() {
    if (currentEditMasterRowIndex !== -1) {
        let payload = collectSingleMasterEditPayload();
        if (!payload) return;
        payload.action = "editMasterTkb";

        $('#masterTkbFormModal').modal('hide');
        if (typeof showSystemSyncFullLoader === 'function') {
            showSystemSyncFullLoader(`Đang cập nhật buổi học lớp ${payload.id} & đồng bộ SV...`, 6);
        }

        postToGAS(payload, function(res) {
            window.pendingMasterEdits = window.pendingMasterEdits.filter(p => p.rowIndex !== payload.rowIndex);
            updatePendingMasterUI();
            if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
            alert(res);
            fetchAdminMasterTkb();
        }, function() {
            if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
            alert("Lỗi kết nối máy chủ!");
        });
    } else {
        let id = $('#mId').val().trim();
        let mon = $('#mMon').val().trim();
        if (!id || !mon) { alert("Vui lòng nhập Mã lớp HP và Tên học phần!"); return; }

        let common = {
            id: id, mon: mon,
            namHoc: $('#mNamHoc').val().trim(),
            hocKy: $('#mHocKy').val().trim(),
            gv: $('#mGv').val().trim(),
           		loaiDK: $('#mLoaiDK').val() || ''
        };

        let sessions = [];
        $('.master-session-slot').each(function() {
            let thuRaw = $(this).find('.ms-thu').val().trim();
            let thuList = thuRaw ? thuRaw.split(',').map(x => x.trim()).filter(Boolean) : [''];
            let baseSlot = Object.assign({
                tietBd: $(this).find('.ms-tietbd').val(),
                soTiet: $(this).find('.ms-sotiet').val(),
                thoiGian: $(this).find('.ms-thoigian').val().trim(),
                phong: $(this).find('.ms-phong').val().trim(),
                hinhThuc: $(this).find('.ms-hinhthuc').val().trim(),
                ngayBatDau: $(this).find('.ms-ngaybd').val().trim(),
                ngayKetThuc: $(this).find('.ms-ngaykt').val().trim(),
                ngayNgoaiLe: $(this).find('.ms-ngoaile').val().trim(),
		ghiChu: $(this).find('.ms-ghichu').val().trim(),
color: $(this).find('.ms-color').val() || '#e0f2fe'
            }, common);
            thuList.forEach(t => sessions.push(Object.assign({ thu: t }, baseSlot)));
        });

        if (sessions.length === 0) { alert("Vui lòng thêm ít nhất 1 buổi học!"); return; }

        $('#masterTkbFormModal').modal('hide');
        if (typeof showSystemSyncFullLoader === 'function') {
            showSystemSyncFullLoader(`Đang thêm ${sessions.length} buổi học vào MasterTKB...`, 6);
        }

        postToGAS({ action: "bulkAddMasterTkb", sessions: sessions }, function(res) {
            if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
            alert(res);
            fetchAdminMasterTkb();
        }, function() {
            if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
            alert("Lỗi kết nối máy chủ!");
        });
    }
}

// XÓA 1 BUỔI HỌC — KÈM LOADING TOÀN TRANG
function deleteMasterTkbRow(rowIndex) {
    if (!confirm("Bạn có chắc chắn muốn xóa buổi học này khỏi hệ thống?")) return;

    if (typeof showSystemSyncFullLoader === 'function') {
        showSystemSyncFullLoader("Đang xóa buổi học khỏi MasterTKB...", 5);
    }

    postToGAS({ action: "deleteMasterTkb", rowIndex: rowIndex }, function(res) {
        window.pendingMasterEdits = window.pendingMasterEdits.filter(p => p.rowIndex !== rowIndex);
        updatePendingMasterUI();
        if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
        alert(res);
        fetchAdminMasterTkb();
    }, function() {
        if (typeof hideSystemSyncFullLoader === 'function') hideSystemSyncFullLoader();
        alert("Lỗi kết nối máy chủ!");
    });
}

window.adminShowHidden = false; // Mặc định ban đầu CHỈ hiện bài công khai (Góc nhìn Sinh viên)

window.toggleAdminShowHidden = function() {
    window.adminShowHidden = !window.adminShowHidden;
    let btn = $('#btnToggleHiddenPosts');

    if (window.adminShowHidden) {
        // Đang BẬT xem tất cả -> Nút sẽ đề nghị chuyển về xem công khai
        $('body').removeClass('hide-hidden-posts');
        btn.html('<i class="fa-solid fa-eye-slash me-1"></i> Ẩn');
        btn.removeClass('btn-secondary text-white').addClass('btn-info text-dark');
    } else {
        // Đang TẮT (Chỉ xem công khai) -> Nút sẽ đề nghị xem tất cả
        $('body').addClass('hide-hidden-posts');
        btn.html('<i class="fa-solid fa-eye me-1"></i> Hiện');
        btn.removeClass('btn-info text-dark').addClass('btn-secondary text-white');
    }

    // Tự động ẩn/hiện tiêu đề khối nếu không còn bài viết nào bên trong
    ['HocThuat', 'RenLuyen'].forEach(type => {
        let visibleCount = $(`#tbItems${type} .tb-list-item:visible`).length;
        if (visibleCount === 0) {
            $(`#tbSection${type}`).addClass('d-none');
        } else {
            $(`#tbSection${type}`).removeClass('d-none');
        }
    });
};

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
    // --- XỬ LÝ LIVE PREVIEW CHO MODAL CHÈN DÒNG (INSERT) ---
    $('#insertCol2').on('input', function() {
        let val = $(this).val().trim();
        $('#insertPreviewTitle').text(val !== '' ? val : '[Tiêu đề sẽ hiển thị ở đây]');
    });
    $('#insertCol4').on('input', function() {
        let val = $(this).val().trim();
        $('#insertPreviewDate').text(val !== '' ? val : 'Vừa xong');
    });

    // --- XỬ LÝ LIVE PREVIEW CHO MODAL SỬA DÒNG (EDIT) ---
    $('#editCol2').on('input', function() {
        let val = $(this).val().trim();
        $('#editPreviewTitle').text(val !== '' ? val : '[Tiêu đề sẽ hiển thị ở đây]');
    });
    $('#editCol4').on('input', function() {
        let val = $(this).val().trim();
        $('#editPreviewDate').text(val !== '' ? val : 'Vừa xong');
    });

    // --- HÀM CẬP NHẬT TINYMCE DÙNG CHUNG ---
    function updateTinyMCEPreview(editorId, previewContentId) {
        let editor = tinymce.get(editorId);
        if (editor) {
            editor.on('input keyup change', function() {
                let contentHTML = editor.getContent();
                if (!contentHTML.trim()) {
                    $('#' + previewContentId).html('<span class="text-muted fst-italic">[Nội dung bài đăng sẽ hiển thị ở đây]</span>');
                    return;
                }
                let processed = contentHTML;
                if (!/(<p>|<table>|<br>|<br\s*\/?>)/i.test(processed)) {
                    processed = processed.replace(/\n/g, '<br>');
                }
                $('#' + previewContentId).html(processed);
                
                if (typeof applyKaTeX === 'function') applyKaTeX(previewContentId);
            });
        }
    }

    // Đợi 2s để TinyMCE load xong rồi móc nối
    setTimeout(function() {
        updateTinyMCEPreview('insertCol3', 'insertPreviewContent');
        updateTinyMCEPreview('editCol3', 'editPreviewContent');
    }, 2000);
    
    // Khi Admin bấm nút Sửa, tự động ép chạy render dữ liệu cũ lên khung xem trước
    $('#editRowModal').on('shown.bs.modal', function () {
        $('#editCol2').trigger('input');
        $('#editCol4').trigger('input');
        let editor = tinymce.get('editCol3');
        if(editor) {
            editor.fire('change'); // Ép nạp dữ liệu cũ vào HTML
        }
    });
});
