// =========================================================================
// TRANGWEB/modules/profile.js — HỒ SƠ CÁ NHÂN & ẢNH ĐẠI DIỆN
// =========================================================================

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

function loadProfileView() {
    document.title = "Hồ sơ cá nhân | APMA K51 HCMUE";
    resetNavActive(); 
    $('#profileSection').removeClass('d-none');
    
    updateSystemUrl('view', 'profile'); // Đổi URL thành ?view=profile
    
    // --- BỔ SUNG: Ép hệ thống ghi nhận Lịch sử truy cập ---
    if (typeof window.setDetailedView === 'function') {
        window.setDetailedView("Hồ sơ cá nhân");
    } else {
        window.userDetailedView = "Hồ sơ cá nhân";
    }
    // -------------------------------------------------------
    
    // Đóng Menu Popover/Dropdown
    let dropdownMenu = document.querySelector('#sidebarUserInfo .dropdown-menu');
    if (dropdownMenu) dropdownMenu.classList.remove('show');
    
    // Đóng Sidebar trên điện thoại
    if (window.innerWidth < 992) { 
        if (typeof sidebar !== 'undefined') sidebar.classList.remove('show'); 
        if (typeof overlay !== 'undefined') overlay.classList.remove('show'); 
    }
}

// Hàm hiển thị Avatar ở Sidebar & Trang Hồ Sơ
function updateAvatarDisplay(avatarUrl) {
    if (avatarUrl && avatarUrl.trim() !== '') {
        let cleanUrl = avatarUrl.trim();
        
        // Tự động xử lý đường dẫn Google Drive thành Thumbnail
        if (cleanUrl.includes("drive.google.com/file/d/")) {
            let matchId = cleanUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
            if (matchId && matchId[1]) {
                cleanUrl = `https://drive.google.com/thumbnail?id=${matchId[1]}&sz=w400`;
            }
        }
	// 2. Xử lý link Google Photos thô (lh3.googleusercontent.com)
        else if (cleanUrl.includes("googleusercontent.com")) {
            cleanUrl = cleanUrl.replace(/=w\d+|-h\d+|-p|-no|-k/g, '').replace(/=s\d+/g, '');
            cleanUrl = cleanUrl + "=w400-h400-p";
        }

        // 3. TỰ ĐỘNG BẮT LINK CHIA SẺ GOOGLE PHOTOS (photos.google.com / photos.app.goo.gl)
        else if (cleanUrl.includes("photos.google.com") || cleanUrl.includes("photos.app.goo.gl")) {
            // Dùng Image Proxy wsrv.nl để bóc tách lấy ảnh thô trực tiếp từ trang chia sẻ
            cleanUrl = `https://wsrv.nl/?url=${encodeURIComponent(cleanUrl)}&w=400&h=400&fit=cover`;
        }
        // Cập nhật Sidebar
        $('#sidebarAvatarIcon').addClass('d-none');
        $('#sidebarAvatarImg').attr('src', cleanUrl).removeClass('d-none');

        // Cập nhật Profile Page
        $('#profileAvatarIcon').addClass('d-none');
        $('#profileAvatarImg').attr('src', cleanUrl).removeClass('d-none');
    } else {
        // Nếu chưa có ảnh, trả về Icon mặc định
        $('#sidebarAvatarIcon').removeClass('d-none');
        $('#sidebarAvatarImg').addClass('d-none');

        $('#profileAvatarIcon').removeClass('d-none');
        $('#profileAvatarImg').addClass('d-none');
    }
}

// Mở Modal đổi Avatar
function openChangeAvatarModal() {
    $('#txtAvatarUrl').val(currentUser ? (currentUser.avatar || '') : '');
    $('#changeAvatarModal').modal('show');
}

// Lưu Avatar về Google Apps Script & LocalStorage
function saveAvatar() {
    if (!currentUser) return;
    
    let fileInput = document.getElementById('fileAvatarInput');
    let file = fileInput ? fileInput.files[0] : null;
    let urlInput = $('#txtAvatarUrl').val().trim();
    let btn = $('#btnSaveAvatar');
    let originalHtml = btn.html();

    if (file) {
        btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i>Đang nén & tải ảnh...').prop('disabled', true);

        let reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = function(e) {
            let img = new Image();
            img.src = e.target.result;
            
            img.onload = function() {
                // Tạo Canvas nén độ phân giải ảnh về tối đa 600x600px
                let canvas = document.createElement("canvas");
                let MAX_SIZE = 600;
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > MAX_SIZE) {
                        height *= MAX_SIZE / width;
                        width = MAX_SIZE;
                    }
                } else {
                    if (height > MAX_SIZE) {
                        width *= MAX_SIZE / height;
                        height = MAX_SIZE;
                    }
                }
                
                canvas.width = width;
                canvas.height = height;
                let ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, width, height);

                // Nén chất lượng ảnh xuống 70%
                let compressedDataUrl = canvas.toDataURL("image/jpeg", 0.7);
                let rawBase64 = compressedDataUrl.split(',')[1];
                
                postToGAS({
                    action: "uploadAvatarFile",
                    mssv: currentUser.mssv,
                    base64Data: rawBase64,
                    mimeType: "image/jpeg",
                    fileName: "avatar_" + currentUser.mssv + ".jpg"
                }, function(res) {
                    let response = typeof res === 'string' ? JSON.parse(res) : res;
                    if (response.success) {
                        alert("Đã cập nhật ảnh đại diện thành công!");
                        currentUser.avatar = response.avatarUrl;
                        localStorage.setItem('currentUser', JSON.stringify(currentUser));
                        
                        updateAvatarDisplay(response.avatarUrl);
                        $('#changeAvatarModal').modal('hide');
                        $('#fileAvatarInput').val(''); 
                    } else {
                        alert("Lỗi từ máy chủ: " + response.message);
                    }
                    btn.html(originalHtml).prop('disabled', false);
                }, function() {
                    alert("Lỗi kết nối máy chủ khi upload ảnh!");
                    btn.html(originalHtml).prop('disabled', false);
                });
            };
        };
    } else if (urlInput !== "") {
        btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i>Đang lưu...').prop('disabled', true);

        postToGAS({
            action: "updateUserProfile",
            mssv: currentUser.mssv,
            chuyenNganh: $('#profChuyenNganh').val() || currentUser.chuyenNganh || '',
            khoa: $('#profKhoa').val() || currentUser.khoa || '',
            khoaHoc: $('#profKhoaHoc').val() || currentUser.khoaHoc || '',
            nhom: $('#profNhom').val() || currentUser.nhom || '',
            avatar: urlInput
        }, function(res) {
            alert("Đã cập nhật ảnh đại diện!");
            currentUser.avatar = urlInput;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            updateAvatarDisplay(urlInput);
            $('#changeAvatarModal').modal('hide');
            btn.html(originalHtml).prop('disabled', false);
        }, function() {
            alert("Lỗi kết nối máy chủ!");
            btn.html(originalHtml).prop('disabled', false);
        });
    } else {
        alert("Vui lòng chọn 1 tệp ảnh từ máy HOẶC dán đường dẫn URL!");
    }
}
