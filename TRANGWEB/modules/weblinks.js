// =========================================================================
// TRANGWEB/modules/weblinks.js — TỔNG HỢP LIÊN KẾT HỆ THỐNG & CÁ NHÂN
// =========================================================================

function loadTongHopView() {
    document.title = "Tổng hợp Link | APMA K51 HCMUE";
    resetNavActive(); 
    $('#btnNavTongHop').addClass('active'); 
    $('#tongHopSection').removeClass('d-none');
    
    // THÊM DÒNG NÀY ĐỂ GHI NHẬN LỊCH SỬ TRUY CẬP:
    if (typeof window.setDetailedView === 'function') {
        window.setDetailedView("Tiện ích - Tổng hợp Link");
    }

    updateSystemUrl('view', 'weblinks'); // Đổi URL thành ?view=weblinks
    if(window.innerWidth < 992) { sidebar.classList.remove('show'); overlay.classList.remove('show'); }
}

// Ghi đè hàm tải dữ liệu Link
function loadWebLinks() { 
    $('#webLinksContainer').html(`
        <div class="col-12 w-100">
            <div class="pulse-loader py-5">
                <div class="spinner-modern"></div>
                <span class="text-muted fw-bold" style="font-size: 15px;">Đang tải danh sách liên kết...</span>
            </div>
        </div>
    `);
    $('#personalLinksContainer').html('');
    $('#titleGlobalLinks, #titlePersonalLinks').hide();

    let mssvParam = currentUser ? currentUser.mssv : "";
    if (currentUser) {
        $('#btnAddPersonalLink').removeClass('d-none'); // Bật nút "Thêm Link Của Tôi" nếu đã đăng nhập
    } else {
        $('#btnAddPersonalLink').addClass('d-none');
    }

    $.ajax({ 
        url: SCRIPT_URL + "?action=getWebLinks&mssv=" + encodeURIComponent(mssvParam), 
        method: "GET", 
        dataType: "json", 
        success: function(data) { 
            renderWebLinks(data); 
        },
        error: function() {
            $('#webLinksContainer').html('<div class="col-12 text-center text-danger py-5"><i class="fa-solid fa-triangle-exclamation fs-2 mb-3"></i><br><span class="fw-bold">Lỗi kết nối máy chủ!</span></div>');
        }
    }); 
}

window.personalLinksCache = [];

// Tách tên miền gọn gàng để hiện dưới chân thẻ
function getCleanDomain(url) {
    if (!url || url === '#') return 'Liên kết';
    try {
        return new URL(url).hostname.replace(/^www\./, '');
    } catch (e) {
        return 'Mở liên kết';
    }
}

// Bộ màu điểm nhấn hài hòa cho các thẻ hệ thống
const TH_CARD_PALETTE = [
    { accent: '#0f4c81', soft: '#e8f1f8' }, // Navy chủ đạo
    { accent: '#0284c7', soft: '#e0f2fe' }, // Xanh dương
    { accent: '#059669', soft: '#d1fae5' }, // Xanh ngọc
    { accent: '#7c3aed', soft: '#ede9fe' }, // Tím
    { accent: '#d97706', soft: '#fef3c7' }  // Hổ phách
];

function renderWebLinks(data) {
    let globalData = data?.global || (Array.isArray(data) ? data : []);
    let personalData = data?.personal || [];
    window.personalLinksCache = personalData;

    let isSystemAdmin = currentUser && (
        String(currentUser.mssv).trim() === "51.01.108.008" ||
        String(currentUser.mssv).trim() === "5101108008"
    );

    if (!globalData.length && !personalData.length && !isSystemAdmin) {
        $('#webLinksContainer').html('<div class="col-12 text-center text-muted py-5"><i class="fa-solid fa-link-slash fs-1 mb-3"></i><br>Chưa có đường link nào.</div>');
        return;
    }

    // 1. LINK HỆ THỐNG
    $('#titleGlobalLinks').css('display', 'flex');
    let globalHtml = '';
    let globalCount = 0;

    if (isSystemAdmin) {
        globalCount += 2;
        globalHtml += `
        <div class="col th-link-col">
            <a href="https://docs.google.com/spreadsheets/d/13bQ6y0fn8n9Ah4OKQeQ9xOVJxXXnXRLjaIxTQPx-eGo/edit?usp=sharing" target="_blank" class="th-link-card is-admin-card">
                <div class="th-icon-wrap"><i class="fa-solid fa-database"></i></div>
                <div class="th-card-content">
                    <div class="th-card-title-row">
                        <h5 class="th-card-title">Cơ sở dữ liệu</h5>
                        <span class="th-admin-pill">ADMIN</span>
                    </div>
                    <p class="th-card-desc">Quản lý hệ thống toàn diện</p>
                </div>
            </a>
        </div>
        <div class="col th-link-col">
            <a href="https://discord.com/channels/1516957936650555623/1544962594089992215" target="_blank" class="th-link-card is-admin-card">
                <div class="th-icon-wrap"><i class="fa-brands fa-discord"></i></div>
                <div class="th-card-content">
                    <div class="th-card-title-row">
                        <h5 class="th-card-title">Discord</h5>
                        <span class="th-admin-pill">ADMIN</span>
                    </div>
                    <p class="th-card-desc">Không gian làm việc quản trị</p>
                </div>
            </a>
        </div>`;
    }

    if (globalData && globalData.length > 0) {
        globalData.forEach(row => {
            let title = row.title || row[0] || 'Liên kết';
            let desc = row.desc || row[1] || '';
            let url = row.url || row[2] || '#';
            let iconClass = row.icon || row[3] || 'fa-solid fa-link';
            let descHtml = desc ? `<p class="th-card-desc">${desc}</p>` : '';
            globalCount++;

            globalHtml += `
            <div class="col th-link-col">
                <a href="${url}" target="_blank" class="th-link-card">
                    <div class="th-icon-wrap"><i class="${iconClass}"></i></div>
                    <div class="th-card-content">
                        <div class="th-card-title-row">
                            <h5 class="th-card-title">${title}</h5>
                            <i class="fa-solid fa-arrow-up-right-from-square th-open-arrow"></i>
                        </div>
                        ${descHtml}
                    </div>
                </a>
            </div>`;
        });
    }

    $('#countGlobalLinks').text(`${globalCount} liên kết`);
    $('#webLinksContainer').html(globalHtml);

    // 2. LINK CÁ NHÂN
    if (currentUser && !currentUser.isGuest) {
        $('#titlePersonalLinks').css('display', 'flex');
        $('#countPersonalLinks').text(`${personalData.length} liên kết`);
        let personalHtml = '';

        if (personalData && personalData.length > 0) {
            personalData.forEach((row, index) => {
                let title = row.title || 'Liên kết';
                let desc = row.desc || '';
                let descHtml = desc ? `<p class="th-card-desc">${desc}</p>` : '';
                let url = row.url || '#';
                let iconClass = row.icon || 'fa-solid fa-link';

                personalHtml += `
                <div class="col th-link-col">
                    <a href="${url}" target="_blank" class="th-link-card">
                        <div class="th-icon-wrap"><i class="${iconClass}"></i></div>
                        <div class="th-card-content">
                            <div class="th-card-title-row">
                                <h5 class="th-card-title">${title}</h5>
                                <i class="fa-solid fa-arrow-up-right-from-square th-open-arrow"></i>
                            </div>
                            ${descHtml}
                            <div class="th-card-actions" onclick="event.preventDefault(); event.stopPropagation();">
                                <button type="button" class="th-act-btn btn-edit" onclick="openEditPersonalLinkByIndex(${index}, event)" title="Chỉnh sửa">
                                    <i class="fa-solid fa-pen"></i>
                                </button>
                                <button type="button" class="th-act-btn btn-del" onclick="deletePersonalLink('${row.rowIndex}', event)" title="Xóa">
                                    <i class="fa-solid fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    </a>
                </div>`;
            });
        } else {
            personalHtml = `<div class="col-12 text-center text-muted small py-4 bg-white rounded-3 border w-100"><i class="fa-solid fa-inbox me-2"></i>Bạn chưa thêm liên kết cá nhân nào.</div>`;
        }
        $('#personalLinksContainer').html(personalHtml);
    } else {
        $('#titlePersonalLinks').hide();
        $('#personalLinksContainer').html('');
    }

    if ($('#txtSearchWebLinks').val()) filterWebLinks();
}

// Hàm lọc nhanh link theo từ khóa
window.filterWebLinks = function() {
    let kw = ($('#txtSearchWebLinks').val() || '').toLowerCase().trim();
    $('#webLinksContainer .th-link-col, #personalLinksContainer .th-link-col').each(function() {
        let text = $(this).text().toLowerCase();
        $(this).toggleClass('d-none', kw !== '' && !text.includes(kw));
    });
};

// 3. MỞ MODAL THÊM LINK
window.openAddWebLinkModal = function() {
    $('#pWebLinkTitle, #pWebLinkUrl, #pWebLinkDesc').val('');
    if ($('#pWebLinkIcon').length) $('#pWebLinkIcon').val('fa-solid fa-link');
    $('#addWebLinkModal').modal('show');
};

// 4. LƯU LINK THÊM MỚI
window.savePersonalWebLink = function() {
    if (!currentUser) { alert("Vui lòng đăng nhập!"); return; }

    let title = $('#pWebLinkTitle').val().trim();
    let url = $('#pWebLinkUrl').val().trim();
    let desc = $('#pWebLinkDesc').val().trim();
    let icon = $('#pWebLinkIcon').val() || 'fa-solid fa-link';

    if (!title || !url) { alert("Vui lòng nhập Tên và URL!"); return; }
    if (!url.match(/^https?:\/\//i)) url = 'https://' + url;

    let btn = $('#btnSaveWebLink');
    let originalHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i> Đang lưu...').prop('disabled', true);

    postToGAS({
        action: "addPersonalWebLink",
        mssv: currentUser.mssv,
        title: title, desc: desc, url: url, icon: icon
    }, function(res) {
        alert(res);
        $('#addWebLinkModal').modal('hide');
        btn.html(originalHtml).prop('disabled', false);
        loadWebLinks();
    }, function() {
        alert("Lỗi máy chủ!");
        btn.html(originalHtml).prop('disabled', false);
    });
};

// 5. MỞ MODAL SỬA LINK
window.openEditPersonalLink = function(rowIndex, title, desc, url, icon, event) {
    if (event) event.stopPropagation(); // Chặn chuyển trang
    $('#editPWebLinkRowIndex').val(rowIndex);
    $('#editPWebLinkTitle').val(title);
    $('#editPWebLinkDesc').val(desc);
    $('#editPWebLinkUrl').val(url);
    $('#editPWebLinkIcon').val(icon || 'fa-solid fa-link');
    
    $('#editWebLinkModal').modal('show');
};

// 6. LƯU THÔNG TIN SỬA LINK
window.saveEditPersonalWebLink = function() {
    if (!currentUser) return;

    let rowIndex = $('#editPWebLinkRowIndex').val();
    let title = $('#editPWebLinkTitle').val().trim();
    let url = $('#editPWebLinkUrl').val().trim();
    let desc = $('#editPWebLinkDesc').val().trim();
    let icon = $('#editPWebLinkIcon').val() || 'fa-solid fa-link';

    if (!title || !url) { alert("Vui lòng nhập Tên và URL!"); return; }
    if (!url.match(/^https?:\/\//i)) url = 'https://' + url;

    let btn = $('#btnSaveEditWebLink');
    let originalHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i> Đang lưu...').prop('disabled', true);

    postToGAS({
        action: "editPersonalWebLink",
        rowIndex: rowIndex,
        mssv: currentUser.mssv,
        title: title, desc: desc, url: url, icon: icon
    }, function(res) {
        alert(res);
        $('#editWebLinkModal').modal('hide');
        btn.html(originalHtml).prop('disabled', false);
        loadWebLinks();
    }, function() {
        alert("Lỗi kết nối máy chủ!");
        btn.html(originalHtml).prop('disabled', false);
    });
};

// 7. XÓA LINK CÁ NHÂN
window.deletePersonalLink = function(rowIndex, event) {
    if (event) event.stopPropagation(); // Chặn chuyển trang
    if (!currentUser) return;
    if (!confirm("Bạn có chắc chắn muốn xóa liên kết này?")) return;
    
    postToGAS({
        action: "deletePersonalWebLink",
        rowIndex: rowIndex,
        mssv: currentUser.mssv
    }, function(res) {
        alert(res);
        loadWebLinks();
    }, function() {
        alert("Lỗi kết nối khi gửi yêu cầu xóa!");
    });
};

window.openEditPersonalLinkByIndex = function(index, event) {
    if (event) {
        event.stopPropagation();
        event.preventDefault();
    }
    
    let item = window.personalLinksCache[index];
    if (!item) return;

    $('#editPWebLinkRowIndex').val(item.rowIndex);
    $('#editPWebLinkTitle').val(item.title || '');
    $('#editPWebLinkDesc').val(item.desc || '');
    $('#editPWebLinkUrl').val(item.url || '');
    $('#editPWebLinkIcon').val(item.icon || 'fa-solid fa-link');
    
    $('#editWebLinkModal').modal('show');
};
