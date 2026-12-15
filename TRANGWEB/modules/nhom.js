// =========================================================================
// TRANGWEB/modules/nhom.js — CHIA SẺ NHÓM HỌC TẬP
// =========================================================================

window.groupLinksData = [];

// 1. Mở màn hình danh sách nhóm
// 1. Mở màn hình danh sách nhóm
window.openGroupLinksSection = function() {
    document.title = "Nhóm học tập | APMA K51 HCMUE";
    
    resetNavActive(); // Reset các menu
    $('#btnNavShareCode').addClass('active'); // Giữ thanh sáng ở menu Thảo luận
    $('#shareCodeSection').removeClass('d-none'); // Hiện section Thảo luận chính
    
    $('#shareCategoryView').addClass('d-none'); // Ẩn màn hình chọn thẻ
    $('#shareContentView').addClass('d-none'); // Ẩn khung code (nếu có)
    $('#groupLinksView').removeClass('d-none'); // Hiện khu vực Nhóm học tập
    
    updateSystemUrl('view', 'grouplinks'); // Thay đổi URL thành ?view=grouplinks

    if (window.innerWidth < 992) { 
        sidebar.classList.remove('show'); 
        overlay.classList.remove('show'); 
    }

    if (typeof window.setDetailedView === 'function') window.setDetailedView("Tiện ích - Nhóm học tập");

    cancelEditGroupLink();
    loadGroupLinks();
};

// 2. Tải và lọc danh sách các nhóm
window.loadGroupLinks = function() {
    $('#groupLinksListArea').html('');
    $('#groupLinksLoading').removeClass('d-none');
    
    $.ajax({
        url: SCRIPT_URL + "?action=getGroupLinks",
        method: "GET",
        dataType: "json",
        success: function(data) {
            $('#groupLinksLoading').addClass('d-none');
            
            let html = '';
            window.groupLinksData = data; 
            
            if (data && data.length > 0) {
                data.forEach((row, index) => {
                    let time = row[0]; let mssv = row[1]; let author = row[2];
                    let title = row[3]; let platform = row[4]; let desc = row[5];
                    let url = row[6]; let assigned = row[7]; let rowIndex = row[8];
                    
                    // LỌC QUYỀN HIỂN THỊ (ADMIN CHỈ ĐỊNH)
                    let allowedToSee = true;
                    if (assigned && assigned.trim() !== "") {
                        let allowedMssvs = assigned.split(',').map(s => s.trim());
                        
                        // Admin hoặc chính người tạo ra luôn thấy
                        if (isAdmin || (currentUser && currentUser.mssv === mssv)) {
                            allowedToSee = true;
                        } 
                        // Nếu là sinh viên, phải có MSSV trong danh sách mới thấy
                        else if (currentUser && allowedMssvs.includes(currentUser.mssv)) {
                            allowedToSee = true;
                        } else {
                            allowedToSee = false; // Chặn không cho xem
                        }
                    }
                    
                    if (!allowedToSee) return; // Bỏ qua không vẽ ra giao diện
                    
                    // Cấp quyền sửa xóa cho Admin hoặc Chính chủ
                    let isOwnerOrAdmin = isAdmin || (currentUser && (currentUser.mssv === mssv || currentUser.mssv === "51.01.108.008"));
                    
                    let iconHtml = ''; let badgeBg = 'bg-light text-dark';

if (platform === 'Zalo') {
    // FontAwesome không có logo Zalo, dùng icon chat kết hợp màu xanh chuẩn của Zalo
    iconHtml = '<i class="fa-solid fa-comment-dots" style="color: #0068FF;"></i>';
}
else if (platform === 'Facebook') {
    // Sử dụng màu xanh chuẩn của Facebook
    iconHtml = '<i class="fa-brands fa-facebook" style="color: #1877F2;"></i>';
}
else if (platform === 'Discord') {
    // Màu của Discord bạn làm đã rất chuẩn, mình giữ nguyên
    iconHtml = '<i class="fa-brands fa-discord" style="color: #5865F2;"></i>';
}
else if (platform === 'Messenger') {
    iconHtml = '<i class="fa-solid fa-paper-plane" style="color: #0068FF;"></i>';
}
else if (platform === 'MS TEAMS') {
    // Icon "people-group" nhìn giống logo Teams hơn "users", kết hợp màu tím chuẩn của Teams
    iconHtml = '<i class="fa-solid fa-people-group" style="color: #6264A7;"></i>';
}
else {
    // Default: dùng icon quả địa cầu hoặc mạng lưới (network) với màu trung tính sẽ hợp lý hơn
    iconHtml = '<i class="fa-solid fa-globe text-secondary"></i>';
}
                    
                    let actionBtns = '';
                    if (isOwnerOrAdmin) {
                        actionBtns = `
                            <button class="btn btn-sm btn-outline-warning py-0 px-2 fw-bold me-1" title="Sửa" onclick="editGroupLinkDirect(${index})"><i class="fa-solid fa-pen"></i></button>
                            <button class="btn btn-sm btn-outline-danger py-0 px-2 fw-bold" title="Xóa" onclick="deleteGroupLinkDirect('${rowIndex}')"><i class="fa-solid fa-trash"></i></button>
                        `;
                    }
                    
                    // Thêm huy hiệu thông báo nhóm kín dành cho Admin nhìn thấy
                    // Thêm huy hiệu thông báo nhóm kín. Đặt điều kiện hiển thị Tooltip (title)
let hoverTitle = isAdmin ? `Chỉ định: ${assigned}` : `Chỉ những sinh viên được chỉ định mới có thể xem nhóm này`;
let privateBadge = (assigned && assigned.trim() !== "") ? `<br><span class="badge bg-danger mt-1" title="${hoverTitle}"><i class="fa-solid fa-lock"></i> Nhóm chỉ định</span>` : '';

                    html += `
                    <div class="col-md-6 col-lg-3">
                        <div class="card-sharecode-box shadow-sm" style="border-left: 4px solid #10b981; align-items: flex-start; min-height: 160px; cursor: default; justify-content: start; border-radius: 12px; padding: 18px;">
                            <div class="d-flex justify-content-between align-items-center w-100 mb-2">
                                <span class="badge ${badgeBg} border shadow-sm fs-6">${iconHtml} ${platform}</span>
                                <div class="d-flex gap-1">${actionBtns}</div>
                            </div>
                            <h6 class="fw-bold mb-1 mt-2" style="color: #1e293b; font-size: 16px;">${title} ${privateBadge}</h6>
                            <div class="text-muted small mb-2" style="font-size: 12px;">
                                <i class="fa-regular fa-clock me-1"></i>${time} <span class="mx-1">|</span> Đăng bởi: <span class="fw-bold text-secondary">${getNaturalShortName(author)}</span>
                            </div>
                            <p class="small text-secondary mb-3" style="line-height: 1.4;">${desc}</p>
                            <a href="${url}" target="_blank" class="btn btn-sm w-100 fw-bold text-white mt-auto shadow-sm" style="background: #10b981; border-radius: 8px;">Tham gia nhóm <i class="fa-solid fa-arrow-right ms-1"></i></a>
                        </div>
                    </div>`;
                });
            }

            if (html === '') {
                $('#groupLinksListArea').html('<div class="col-12 text-center text-muted p-5 bg-white rounded border shadow-sm"><i class="fa-solid fa-users-slash fs-1 mb-3"></i><br>Không có nhóm học tập nào được phép hiển thị cho bạn.</div>');
            } else {
                $('#groupLinksListArea').html(html);
            }
        }
    });
};

// 3. Đăng tải nhóm mới
window.saveGroupLink = function() {
    if (!currentUser || currentUser.isGuest) {
        alert("Vui lòng đăng nhập để chia sẻ nhóm học tập!");
        return;
    }
    
    let rowIndex = $('#glRowIndex').val();
    let title = $('#glTitle').val().trim();
    let platform = $('#glPlatform').val();
    let url = $('#glUrl').val().trim();
    let desc = $('#glDesc').val().trim();
    let assigned = $('#glAssigned').val().trim();
    
    if (!title || !url) {
        alert("Vui lòng nhập đầy đủ Môn học/Chủ đề nhóm và Link tham gia!");
        return;
    }
    if (!url.match(/^https?:\/\//i)) url = 'https://' + url;
    
    let isEdit = rowIndex !== "";
    let payload = {
        action: isEdit ? "editGroupLink" : "addGroupLink",
        mssv: currentUser.mssv,
        author: currentUser.name,
        title: title,
        platform: platform,
        desc: desc,
        url: url,
        assigned: assigned
    };
    if (isEdit) payload.rowIndex = rowIndex;
    
    let btn = $('#btnSaveGroupLink');
    let originText = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...').prop('disabled', true);
    
    postToGAS(payload, function(res) {
        alert(res);
        btn.html(originText).prop('disabled', false);
        cancelEditGroupLink();
        loadGroupLinks();
    }, function() {
        alert("Lỗi kết nối máy chủ!");
        btn.html(originText).prop('disabled', false);
    });
};

// Biến lưu trữ dữ liệu Tag Input
window.allUsersDataForSearch = [];

window.selectedGroupAssignees = [];

// 1. Hàm hiển thị form tạo nhóm (Đã gộp lấy danh sách sinh viên)
window.toggleGroupLinkForm = function() {
    if (!currentUser || currentUser.isGuest) {
        alert("Vui lòng đăng nhập để chia sẻ nhóm học tập!");
        return;
    }
    
    // Tải danh sách sinh viên một lần duy nhất nếu chưa có
    if (window.allUsersDataForSearch.length === 0) {
        $.ajax({
            url: SCRIPT_URL + "?action=getAllUsers",
            method: "GET",
            dataType: "json",
            success: function(users) {
                window.allUsersDataForSearch = users;
            }
        });
    }
    
    // Mở bảng lên và cuộn màn hình nhẹ xuống
    $('#groupLinkFormContainer').removeClass('d-none');
    $('html, body').animate({ scrollTop: $('#groupLinkFormContainer').offset().top - 100 }, 300);
};

// 2. Bắt sự kiện gõ phím để lọc và hiển thị danh sách gợi ý
// 2. Bắt sự kiện gõ phím để lọc và hiển thị danh sách gợi ý
function maskMSSVForGroupAssign(mssv) {
    let str = String(mssv).trim();
    // Kiểm tra xem có phải là Admin (dựa vào biến toàn cục isAdmin hoặc tài khoản chỉ định)
    let isUserAdmin = isAdmin || (currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008"));
    
    if (isUserAdmin) return str; // Nếu là Admin -> Hiện FULL
    
    // Nếu là Sinh viên bình thường -> Che
    if (str.length <= 6) return str;
    return str.substring(0, 2) + '***' + str.substring(str.length - 3); 
}

// 2. Bắt sự kiện gõ phím để lọc và hiển thị danh sách gợi ý
$(document).on('input', '#glAssignedSearch', function() {
    let keyword = $(this).val().toLowerCase().trim();
    let dropdown = $('#glAssignedDropdown');
    
    if (keyword.length === 0) {
        dropdown.hide();
        return;
    }

    // Lọc sinh viên khớp từ khóa VÀ chưa được chọn
    let matches = window.allUsersDataForSearch.filter(u => 
        (u.mssv.toLowerCase().includes(keyword) || u.name.toLowerCase().includes(keyword)) &&
        !window.selectedGroupAssignees.includes(u.mssv)
    );

    if (matches.length > 0) {
        let html = '';
        matches.slice(0, 10).forEach(u => {
            // SỬ DỤNG HÀM CHE DÀNH RIÊNG CHO FORM CHỈ ĐỊNH NHÓM
            let displayMssv = maskMSSVForGroupAssign(u.mssv);
            html += `<li><a class="dropdown-item py-2" href="javascript:void(0)" onclick="addAssignee('${u.mssv}', '${u.name}')"><strong class="text-primary">${displayMssv}</strong> - ${u.name}</a></li>`;
        });
        dropdown.html(html).show();
    } else {
        dropdown.html('<li><span class="dropdown-item text-muted py-2">Không tìm thấy sinh viên...</span></li>').show();
    }
});

// Ẩn bảng gợi ý khi click chuột ra ngoài
$(document).on('click', function(e) {
    if (!$(e.target).closest('#adminGroupAssignArea').length) {
        $('#glAssignedDropdown').hide();
    }
});

// 3. Hàm thêm/xóa/vẽ thẻ (Tags)
window.addAssignee = function(mssv, name) {
    if (!window.selectedGroupAssignees.includes(mssv)) {
        window.selectedGroupAssignees.push(mssv);
        renderAssigneeTags();
    }
    $('#glAssignedSearch').val('').focus();
    $('#glAssignedDropdown').hide();
};

window.removeAssignee = function(mssv) {
    window.selectedGroupAssignees = window.selectedGroupAssignees.filter(id => id !== mssv);
    renderAssigneeTags();
};

// 5. Hàm vẽ lại các thẻ Tag (Badge) và cập nhật dữ liệu ẩn
window.renderAssigneeTags = function() {
    let html = '';
    window.selectedGroupAssignees.forEach(mssv => {
        let user = window.allUsersDataForSearch.find(u => u.mssv === mssv);
        
        // SỬ DỤNG HÀM CHE DÀNH RIÊNG CHO FORM CHỈ ĐỊNH NHÓM
        let displayMssv = maskMSSVForGroupAssign(mssv);
        let displayName = user ? `${displayMssv} - ${getNaturalShortName(user.name)}` : displayMssv;
        
        html += `
        <span class="badge bg-primary d-flex align-items-center gap-2 shadow-sm" style="font-size: 13px; padding: 6px 10px; border-radius: 6px;">
            ${displayName}
            <i class="fa-solid fa-xmark" style="cursor: pointer; opacity: 0.8;" onclick="removeAssignee('${mssv}')" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.8'"></i>
        </span>`;
    });
    
    $('#glAssignedTags').html(html);
    $('#glAssigned').val(window.selectedGroupAssignees.join(',')); 
};

// 4. Đổ dữ liệu cũ vào Form khi ấn Sửa (Đã gộp Logic cũ và mới)
window.editGroupLinkDirect = function(index) {
    let item = window.groupLinksData[index];
    if (!item) return;
    
    // --- Logic gốc đổ dữ liệu ---
    $('#glRowIndex').val(item[8]);
    $('#glTitle').val(item[3]);
    $('#glPlatform').val(item[4]);
    $('#glDesc').val(item[5]);
    $('#glUrl').val(item[6]);
    $('#glAssigned').val(item[7] || ""); 
    
    $('#groupLinkFormTitle').html('<i class="fa-solid fa-pen-to-square me-2 text-warning"></i>Đang chỉnh sửa nhóm');
    $('#btnSaveGroupLink').html('<i class="fa-solid fa-floppy-disk me-2"></i> Lưu thay đổi');
    $('#btnCancelEditGroupLink').removeClass('d-none');
    
    $('#groupLinkFormContainer').removeClass('d-none');
    $('html, body').animate({ scrollTop: $('#groupLinkFormContainer').offset().top - 100 }, 300);

    // --- Logic mới xử lý vẽ thẻ Tags ---
    let assignedStr = item[7] || "";
    window.selectedGroupAssignees = assignedStr ? assignedStr.split(',').map(s => s.trim()).filter(s => s) : [];
    renderAssigneeTags();
    
    // Tải danh sách người dùng nếu chưa có để hiển thị tên đẹp hơn
    if (window.allUsersDataForSearch.length === 0) {
        $.ajax({
            url: SCRIPT_URL + "?action=getAllUsers",
            method: "GET",
            dataType: "json",
            success: function(users) {
                window.allUsersDataForSearch = users;
                renderAssigneeTags(); // Vẽ lại để cập nhật tên
            }
        });
    }
};

// 5. Reset Form về trạng thái Đăng Nhóm Mới
window.cancelEditGroupLink = function() {
    // --- Logic gốc ---
    $('#glRowIndex, #glTitle, #glDesc, #glUrl, #glAssigned').val('');
    $('#glPlatform').val('Zalo');
    
    $('#groupLinkFormTitle').html('<i class="fa-solid fa-plus-circle me-2"></i>Tạo / Chia sẻ nhóm mới');
    $('#btnSaveGroupLink').html('<i class="fa-solid fa-share-nodes me-2"></i> Đăng chia sẻ nhóm');
    $('#btnCancelEditGroupLink').addClass('d-none');
    
    $('#groupLinkFormContainer').addClass('d-none');

    // --- Logic mới ---
    window.selectedGroupAssignees = [];
    renderAssigneeTags();
    $('#glAssignedSearch').val('');
};

// 6. Xóa vĩnh viễn nhóm
window.deleteGroupLinkDirect = function(rowIndex) {
    if (!confirm("Bạn có chắc chắn muốn xóa nhóm học tập này khỏi hệ thống?")) return;
    
    postToGAS({
        action: "deleteGroupLink",
        rowIndex: rowIndex,
        mssv: currentUser.mssv
    }, function(res) {
        alert(res);
        loadGroupLinks();
    }, function() {
        alert("Lỗi kết nối máy chủ!");
    });
};
