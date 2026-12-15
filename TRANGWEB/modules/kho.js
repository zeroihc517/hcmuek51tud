// =========================================================================
// TRANGWEB/modules/kho.js — KHO THƯ MỤC & TÀI LIỆU CÁ NHÂN
// =========================================================================

// =========================================================
// KHO THƯ MỤC & LINK CÁ NHÂN (NHIỀU LỚP - RIÊNG TƯ)
// =========================================================
window.personalFoldersData = [];

window.currentPfParentId = "root";

window.loadPersonalFolderView = function() {
    if (!currentUser || currentUser.isGuest) {
        alert("Vui lòng đăng nhập để sử dụng Kho lưu trữ cá nhân!");
        return;
    }
    document.title = "Kho của tôi | APMA K51 HCMUE";
    resetNavActive();
    $('#btnNavShareCode').addClass('active');
    $('#personalFolderSection').removeClass('d-none');
    $('#txtSearchPersonalFolder').val('');
    window.currentPfParentId = "root";

    if (typeof window.setDetailedView === 'function') window.setDetailedView("Tiện ích - Kho của tôi");
    updateSystemUrl('view', 'myfolders');
    if (window.innerWidth < 992) { sidebar.classList.remove('show'); overlay.classList.remove('show'); }

    fetchPersonalFolders();
};

window.fetchPersonalFolders = function() {
    if (!currentUser || currentUser.isGuest) return;
    $('#pfItemsContainer').html(`
        <div class="col-12 text-center py-5 text-muted">
            <i class="fa-solid fa-spinner fa-spin fs-2 mb-2 text-primary"></i><br>Đang tải kho lưu trữ của bạn...
        </div>
    `);

    $.ajax({
        url: SCRIPT_URL + "?action=getPersonalFolders&mssv=" + encodeURIComponent(currentUser.mssv) + "&_=" + Date.now(),
        method: "GET",
        dataType: "json",
        success: function(data) {
            window.personalFoldersData = Array.isArray(data) ? data : [];
            renderPersonalFolderView();
        },
        error: function() {
            $('#pfItemsContainer').html('<div class="col-12 text-center text-danger py-5">Lỗi kết nối máy chủ!</div>');
        }
    });
};

window.enterPersonalFolder = function(folderId) {
    window.currentPfParentId = folderId || "root";
    $('#txtSearchPersonalFolder').val('');
    renderPersonalFolderView();
};

window.onPersonalFolderFileSelected = function(input) {
    let file = input.files && input.files[0];
    if (!file) return;
    // Tự điền tên tệp vào ô Tên hiển thị nếu đang để trống
    if (!$('#pfInputTitle').val().trim()) {
        $('#pfInputTitle').val(file.name);
    }
    let sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    $('#pfFileHint').html(`<i class="fa-solid fa-paperclip text-success me-1"></i>Đã chọn: <b>${file.name}</b> (${sizeMB} MB)`);
};

function getPfFileStyle(iconClass) {
    if (!iconClass) return { color: '#0f4c81', bg: '#e8f1f8', label: 'Tệp tin' };
    if (iconClass.includes('pdf')) return { color: '#dc2626', bg: '#fee2e2', label: 'PDF' };
    if (iconClass.includes('word')) return { color: '#2563eb', bg: '#dbeafe', label: 'Word' };
    if (iconClass.includes('excel')) return { color: '#16a34a', bg: '#dcfce7', label: 'Excel' };
    if (iconClass.includes('powerpoint')) return { color: '#ea580c', bg: '#ffedd5', label: 'PowerPoint' };
    if (iconClass.includes('image')) return { color: '#9333ea', bg: '#f3e8ff', label: 'Hình ảnh' };
    return { color: '#0f4c81', bg: '#e8f1f8', label: 'Tệp tin' };
}

window.renderPersonalFolderView = function() {
    let allItems = window.personalFoldersData || [];
    let keyword = ($('#txtSearchPersonalFolder').val() || '').toLowerCase().trim();

    // 1. Vẽ thanh Breadcrumb
    let path = [];
    let currId = window.currentPfParentId;
    let safety = 0;
    while (currId && currId !== "root" && safety < 30) {
        let folderObj = allItems.find(x => x.id === currId && x.type === 'folder');
        if (!folderObj) break;
        path.unshift(folderObj);
        currId = folderObj.parentId;
        safety++;
    }

    let bcHtml = `<li class="breadcrumb-item">
        <a href="javascript:void(0)" class="text-decoration-none" style="color: #0f4c81;" onclick="enterPersonalFolder('root')">
            <i class="fa-solid fa-house me-1"></i>Thư mục gốc
        </a>
    </li>`;

    path.forEach((f, idx) => {
        if (idx === path.length - 1) {
            bcHtml += `<li class="breadcrumb-item active text-dark">${f.title}</li>`;
        } else {
            bcHtml += `<li class="breadcrumb-item">
                <a href="javascript:void(0)" class="text-decoration-none" style="color: #0f4c81;" onclick="enterPersonalFolder('${f.id}')">${f.title}</a>
            </li>`;
        }
    });
    $('#pfBreadcrumb').html(bcHtml);

    // 2. Lọc mục hiển thị
    let visibleItems = keyword !== ''
        ? allItems.filter(item =>
            (item.title || '').toLowerCase().includes(keyword) ||
            (item.desc || '').toLowerCase().includes(keyword) ||
            (item.url || '').toLowerCase().includes(keyword)
        )
        : allItems.filter(item => (item.parentId || 'root') === window.currentPfParentId);

    // Sắp xếp: Thư mục -> Tệp tin -> Liên kết
    const typeOrder = { folder: 0, file: 1, link: 2 };
    visibleItems.sort((a, b) => {
        let oa = typeOrder[a.type] ?? 2;
        let ob = typeOrder[b.type] ?? 2;
        if (oa !== ob) return oa - ob;
        return (a.title || '').localeCompare(b.title || '');
    });

    $('#pfItemCount').text(`${visibleItems.length} mục`);

    if (visibleItems.length === 0) {
        $('#pfItemsContainer').html(`
            <div class="col-12 text-center py-5 bg-white rounded-4 border text-muted">
                <i class="fa-regular fa-folder-open fs-1 mb-2 opacity-50"></i><br>
                ${keyword ? 'Không tìm thấy kết quả phù hợp.' : 'Thư mục này đang trống. Hãy tạo thư mục, thêm liên kết hoặc tải tệp tin lên!'}
            </div>
        `);
        return;
    }

    // 3. Render thẻ Thư mục / Tệp tin / Liên kết
    let html = '';
    visibleItems.forEach(item => {
        if (item.type === 'folder') {
            let color = item.icon || '#f59e0b';
            let childCount = allItems.filter(x => x.parentId === item.id).length;
            html += `
            <div class="col-6 col-md-4 col-lg-3">
                <div class="bg-white p-3 rounded-4 border shadow-sm h-100 d-flex flex-column position-relative"
                     style="cursor: pointer; border-left: 4px solid ${color} !important; transition: transform 0.15s;"
                     onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'"
                     onclick="enterPersonalFolder('${item.id}')">
                    <div class="d-flex align-items-start justify-content-between gap-2 mb-2">
                        <i class="fa-solid fa-folder fs-2" style="color: ${color};"></i>
                        <div class="d-flex gap-1" onclick="event.stopPropagation();">
                            <button class="btn btn-sm btn-light border py-0 px-2" title="Sửa" onclick="openEditPersonalFolderModal('${item.id}')"><i class="fa-solid fa-pen text-warning" style="font-size: 11px;"></i></button>
                            <button class="btn btn-sm btn-light border py-0 px-2" title="Xóa" onclick="deletePersonalFolderItem('${item.id}', 'folder')"><i class="fa-solid fa-trash text-danger" style="font-size: 11px;"></i></button>
                        </div>
                    </div>
                    <h6 class="fw-bold text-dark mb-1 text-truncate" title="${item.title}">${item.title}</h6>
                    ${item.desc ? `<p class="text-muted small mb-2 text-truncate">${item.desc}</p>` : ''}
                    <div class="mt-auto pt-2 border-top d-flex justify-content-between align-items-center">
                        <small class="text-muted fw-semibold" style="font-size: 11.5px;">${childCount} mục bên trong</small>
                        <i class="fa-solid fa-chevron-right text-muted" style="font-size: 11px;"></i>
                    </div>
                </div>
            </div>`;
        } else if (item.type === 'file') {
            let iconClass = item.icon || 'fa-solid fa-file';
            let st = getPfFileStyle(iconClass);
            html += `
            <div class="col-6 col-md-4 col-lg-3">
                <div class="bg-white p-3 rounded-4 border shadow-sm h-100 d-flex flex-column position-relative"
                     style="cursor: pointer; border-left: 4px solid ${st.color} !important; transition: transform 0.15s;"
                     onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'"
                     onclick="window.open('${item.url}', '_blank')">
                    <div class="d-flex align-items-start justify-content-between gap-2 mb-2">
                        <div class="rounded-3 d-flex align-items-center justify-content-center" style="width: 38px; height: 38px; background: ${st.bg}; color: ${st.color};">
                            <i class="${iconClass} fs-5"></i>
                        </div>
                        <div class="d-flex gap-1" onclick="event.stopPropagation();">
                            <button class="btn btn-sm btn-light border py-0 px-2" title="Sửa" onclick="openEditPersonalFolderModal('${item.id}')"><i class="fa-solid fa-pen text-warning" style="font-size: 11px;"></i></button>
                            <button class="btn btn-sm btn-light border py-0 px-2" title="Xóa" onclick="deletePersonalFolderItem('${item.id}', 'file')"><i class="fa-solid fa-trash text-danger" style="font-size: 11px;"></i></button>
                        </div>
                    </div>
                    <h6 class="fw-bold text-dark mb-1 text-truncate" title="${item.title}">${item.title}</h6>
                    ${item.desc ? `<p class="text-muted small mb-2 text-truncate">${item.desc}</p>` : ''}
                    <div class="mt-auto pt-2 border-top d-flex justify-content-between align-items-center">
                        <small class="fw-bold text-truncate" style="font-size: 11px; color: ${st.color};">${st.label} • ${item.updatedAt || ''}</small>
                        <i class="fa-solid fa-arrow-up-right-from-square" style="font-size: 11px; color: ${st.color};"></i>
                    </div>
                </div>
            </div>`;
        } else {
            let iconClass = item.icon || 'fa-solid fa-link';
            html += `
            <div class="col-6 col-md-4 col-lg-3">
                <div class="bg-white p-3 rounded-4 border shadow-sm h-100 d-flex flex-column position-relative"
                     style="cursor: pointer; border-left: 4px solid #0f4c81 !important; transition: transform 0.15s;"
                     onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'"
                     onclick="window.open('${item.url}', '_blank')">
                    <div class="d-flex align-items-start justify-content-between gap-2 mb-2">
                        <div class="rounded-3 d-flex align-items-center justify-content-center" style="width: 38px; height: 38px; background: #e8f1f8; color: #0f4c81;">
                            <i class="${iconClass} fs-5"></i>
                        </div>
                        <div class="d-flex gap-1" onclick="event.stopPropagation();">
                            <button class="btn btn-sm btn-light border py-0 px-2" title="Sửa" onclick="openEditPersonalFolderModal('${item.id}')"><i class="fa-solid fa-pen text-warning" style="font-size: 11px;"></i></button>
                            <button class="btn btn-sm btn-light border py-0 px-2" title="Xóa" onclick="deletePersonalFolderItem('${item.id}', 'link')"><i class="fa-solid fa-trash text-danger" style="font-size: 11px;"></i></button>
                        </div>
                    </div>
                    <h6 class="fw-bold text-primary mb-1 text-truncate" title="${item.title}">${item.title}</h6>
                    ${item.desc ? `<p class="text-muted small mb-2 text-truncate">${item.desc}</p>` : ''}
                    <div class="mt-auto pt-2 border-top d-flex justify-content-between align-items-center">
                        <small class="text-muted text-truncate" style="font-size: 11px; max-width: 85%;">${item.url}</small>
                        <i class="fa-solid fa-arrow-up-right-from-square text-primary" style="font-size: 11px;"></i>
                    </div>
                </div>
            </div>`;
        }
    });

    $('#pfItemsContainer').html(html);
};

window.switchPfResourceTab = function(tabType) {
    $('#pfItemType').val(tabType);
    $('#pfTabLink, #pfTabFile').removeClass('active');

    if (tabType === 'file') {
        $('#pfTabFile').addClass('active');
        $('#pfLblTitle').html('Tên hiển thị tệp tin <span class="text-danger">*</span>');
        $('#pfUrlGroup, #pfLinkIconGroup').addClass('d-none');
        $('#pfFileGroup').removeClass('d-none');
        $('#btnSavePfItem').html('<i class="fa-solid fa-cloud-arrow-up me-1"></i> Tải lên');
    } else {
        $('#pfTabLink').addClass('active');
        $('#pfLblTitle').html('Tên liên kết <span class="text-danger">*</span>');
        $('#pfFileGroup').addClass('d-none');
        $('#pfUrlGroup, #pfLinkIconGroup').removeClass('d-none');
        $('#btnSavePfItem').html('<i class="fa-solid fa-floppy-disk me-1"></i> Lưu lại');
    }
};

window.openPersonalFolderModal = function(type) {
    $('#pfEditId').val('');
    $('#pfInputTitle, #pfInputUrl, #pfInputDesc, #pfInputFile').val('');
    $('#pfFileHint').text('Hỗ trợ: PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, JPG/PNG/WEBP (Tối đa 15MB)');

    $('#pfUrlGroup, #pfFileGroup, #pfFolderColorGroup, #pfLinkIconGroup, #pfResourceTabs').addClass('d-none');

    if (type === 'folder') {
        $('#pfItemType').val('folder');
        $('#pfModalTitle').html('<i class="fa-solid fa-folder-plus me-2"></i>Tạo Thư Mục Mới');
        $('#pfLblTitle').html('Tên thư mục <span class="text-danger">*</span>');
        $('#pfFolderColorGroup').removeClass('d-none');
        $('#pfInputColor').val('#f59e0b');
        $('#btnSavePfItem').html('<i class="fa-solid fa-floppy-disk me-1"></i> Tạo thư mục');
    } else {
        $('#pfModalTitle').html('<i class="fa-solid fa-plus me-2"></i>Thêm Tài Liệu Mới');
        $('#pfResourceTabs').removeClass('d-none');
        $('#pfInputIcon').val('fa-solid fa-link');
        switchPfResourceTab(type === 'file' ? 'file' : 'link');
    }

    $('#pfItemModal').modal('show');
    setTimeout(() => $('#pfInputTitle').focus(), 300);
};

window.openEditPersonalFolderModal = function(id) {
    let item = window.personalFoldersData.find(x => x.id === id);
    if (!item) return;

    openPersonalFolderModal(item.type);
    $('#pfResourceTabs').addClass('d-none'); // Ẩn tab chuyển đổi khi đang sửa
    $('#pfEditId').val(item.id);
    $('#pfInputTitle').val(item.title);
    $('#pfInputDesc').val(item.desc);
    $('#btnSavePfItem').html('<i class="fa-solid fa-floppy-disk me-1"></i> Lưu thay đổi');

    if (item.type === 'folder') {
        $('#pfModalTitle').html('<i class="fa-solid fa-pen-to-square me-2"></i>Chỉnh Sửa Thư Mục');
        $('#pfInputColor').val(item.icon || '#f59e0b');
    } else if (item.type === 'file') {
        $('#pfModalTitle').html('<i class="fa-solid fa-pen-to-square me-2"></i>Đổi Tên / Ghi Chú Tệp Tin');
        $('#pfFileGroup').addClass('d-none');
        $('#pfInputUrl').val(item.url);
        $('#pfInputIcon').val(item.icon || 'fa-solid fa-file');
    } else {
        $('#pfModalTitle').html('<i class="fa-solid fa-pen-to-square me-2"></i>Chỉnh Sửa Liên Kết');
        $('#pfInputUrl').val(item.url);
        $('#pfInputIcon').val(item.icon || 'fa-solid fa-link');
    }
};

window.savePersonalFolderItem = function() {
    if (!currentUser || currentUser.isGuest) return;
    let id = $('#pfEditId').val().trim();
    let type = $('#pfItemType').val();
    let title = $('#pfInputTitle').val().trim();
    let desc = $('#pfInputDesc').val().trim();

    let btn = $('#btnSavePfItem');
    let oldText = btn.html();

    // TRƯỜNG HỢP TẢI TỆP TIN MỚI LÊN DRIVE
    if (type === 'file' && !id) {
        let fileInput = document.getElementById('pfInputFile');
        let file = fileInput && fileInput.files ? fileInput.files[0] : null;
        if (!file) { alert("Vui lòng chọn tệp tin cần tải lên!"); return; }
        if (file.size > 15 * 1024 * 1024) {
            alert("Tệp tin vượt quá giới hạn 15MB. Vui lòng chọn tệp nhỏ hơn hoặc lưu dưới dạng link Google Drive!");
            return;
        }
        if (!title) title = file.name;

        btn.html('<i class="fa-solid fa-spinner fa-spin me-1"></i>Đang tải lên Drive...').prop('disabled', true);

        let reader = new FileReader();
        reader.onload = function(e) {
            let base64Data = e.target.result;
            postToGAS({
                action: "uploadPersonalFolderFile",
                mssv: currentUser.mssv,
                parentId: window.currentPfParentId,
                title: title,
                desc: desc,
                base64Data: base64Data,
                mimeType: file.type || "application/octet-stream",
                fileName: file.name
            }, function(res) {
                let data = typeof res === 'string' ? JSON.parse(res) : res;
                alert(data.message || "Đã tải tệp lên!");
                btn.html(oldText).prop('disabled', false);
                if (data.success) {
                    $('#pfItemModal').modal('hide');
                    fetchPersonalFolders();
                }
            }, function() {
                alert("Lỗi kết nối máy chủ khi tải tệp!");
                btn.html(oldText).prop('disabled', false);
            });
        };
        reader.readAsDataURL(file);
        return;
    }

    // TRƯỜNG HỢP THƯ MỤC, LIÊN KẾT HOẶC SỬA TÊN TỆP TIN
    let url = $('#pfInputUrl').val().trim();
    let icon = (type === 'folder') ? $('#pfInputColor').val() : $('#pfInputIcon').val();

    if (!title) { alert("Vui lòng nhập tên!"); $('#pfInputTitle').focus(); return; }
    if (type === 'link') {
        if (!url) { alert("Vui lòng nhập đường dẫn URL!"); $('#pfInputUrl').focus(); return; }
        if (!url.match(/^https?:\/\//i)) url = 'https://' + url;
    }

    btn.html('<i class="fa-solid fa-spinner fa-spin me-1"></i>Đang lưu...').prop('disabled', true);

    let payload = id
        ? { action: "editPersonalFolderItem", id: id, mssv: currentUser.mssv, title: title, url: url, desc: desc, icon: icon }
        : { action: "addPersonalFolderItem", mssv: currentUser.mssv, parentId: window.currentPfParentId, type: type, title: title, url: url, desc: desc, icon: icon };

    postToGAS(payload, function(res) {
        let data = typeof res === 'string' ? JSON.parse(res) : res;
        alert(data.message || "Đã lưu!");
        btn.html(oldText).prop('disabled', false);
        $('#pfItemModal').modal('hide');
        fetchPersonalFolders();
    }, function() {
        alert("Lỗi kết nối máy chủ!");
        btn.html(oldText).prop('disabled', false);
    });
};

window.deletePersonalFolderItem = function(id, type) {
    let msg = type === 'folder'
        ? "Xóa thư mục này sẽ xóa luôn toàn bộ thư mục con, tệp tin và liên kết bên trong. Bạn chắc chắn chứ?"
        : (type === 'file' ? "Bạn có chắc chắn muốn xóa tệp tin này (sẽ xóa cả trên Drive)?" : "Bạn có chắc chắn muốn xóa liên kết này?");
    if (!confirm(msg)) return;

    postToGAS({ action: "deletePersonalFolderItem", id: id, mssv: currentUser.mssv }, function(res) {
        let data = typeof res === 'string' ? JSON.parse(res) : res;
        alert(data.message || "Đã xóa!");
        fetchPersonalFolders();
    }, function() {
        alert("Lỗi kết nối khi xóa!");
    });
};
