
       const sidebar = document.getElementById('sidebarMenu');
        const overlay = document.getElementById('sidebarOverlay');
        const btnToggle = document.getElementById('btnToggleMenu');
        function toggleMenu() { sidebar.classList.toggle('show'); overlay.classList.toggle('show'); }
        btnToggle.addEventListener('click', toggleMenu); overlay.addEventListener('click', toggleMenu);

function resetNavActive() {
    $('.btn-course').removeClass('active'); 
    $('#btnNavQA').removeClass('active'); 
    $('#btnNavTKB').removeClass('active');
    $('#btnNavShareCode').removeClass('active');
    $('#btnNavGPA').removeClass('active');
    $('#btnNavDatLich').removeClass('active');
	$('#btnNavKyThi').removeClass('active');
    $('#tongHopSection').addClass('d-none'); 
	$('#courseSection').addClass('d-none');
    $('#courseSection').addClass('d-none');
    $('#qaSection').addClass('d-none'); 
    $('#tkbSection').addClass('d-none');
    $('#shareCodeSection').addClass('d-none'); 
	$('#groupLinksView').addClass('d-none');
$('#personalFolderSection').addClass('d-none');
    $('#gpaSection').addClass('d-none');
    $('#profileSection').addClass('d-none'); // <--- Ẩn trang hồ sơ
	$('#datLichSection').addClass('d-none');
$('#customHtmlSection').addClass('d-none');
}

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
// 1. Biến lưu bộ nhớ đệm (Cache) và chế độ hiển thị
let adminDisplayMode = 0; // 0: Che, 1: MSSV, 2: Tên, 3: Full
let cachedOnlineList = []; // Lưu danh sách user từ server
let cachedOnlineCount = 0;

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
// 3. Hàm kích hoạt chuyển chế độ (CHẠY SIÊU TỐC - KHÔNG GỌI LẠI AJAX)
function toggleAdminNameDisplay() {
    adminDisplayMode = (adminDisplayMode + 1) % 4; // Xoay vòng 0 -> 1 -> 2 -> 3 -> 0
    renderOnlineFooterUI(); // Render lại ngay từ RAM (0ms)
}
// 4. Hàm vẽ giao diện Footer từ dữ liệu trong RAM
function renderOnlineFooterUI() {
    if (!cachedOnlineList || cachedOnlineList.length === 0) return;

    // Hệ thống nhận diện tài khoản Admin (kể cả khi chưa gạt nút bật quản trị)
    let currentIsAdmin = isAdmin || (currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008"));

    let guestCount = 0;
    let studentList = [];
    let processedMssv = new Set();
    
    // Tách riêng Khách và Sinh viên đăng nhập để đếm
    cachedOnlineList.forEach(userStr => {
        let str = String(userStr).trim();
        
        // Nếu là Khách hoặc định dạng không có "|"
        if (str.toLowerCase() === "khách" || !str.includes("|")) {
            guestCount++;
            return;
        }
        
        let parts = str.split("|");
        let userMssv = parts[0]; 
        let userName = parts[1];
        let userIsAdminActive = parts[2] === "1";
        
        if (processedMssv.has(userMssv)) return;
        processedMssv.add(userMssv);

        // --- KIỂM TRA CÓ PHẢI CHÍNH TÀI KHOẢN CỦA BẢN THÂN KHÔNG ---
        let isCurrentUser = false;
        if (currentUser && currentUser.mssv) {
            let myCleanMssv = String(currentUser.mssv).replace(/\./g, "");
            let targetCleanMssv = String(userMssv).replace(/\./g, "");
            if (myCleanMssv === targetCleanMssv) {
                isCurrentUser = true;
            }
        }

        let isAdminAccount = (userMssv === "51.01.108.008" || userMssv === "5101108008");

        // --- Ưu tiên 1: TÀI KHOẢN ADMIN ĐANG TỰ XEM CHÍNH MÌNH ---
        if (isAdminAccount && isCurrentUser) {
            if (userIsAdminActive) {
                // Đã bật chế độ quản trị -> Hiện "Admin (Bạn)" màu vàng có icon
                studentList.push(`<span class="fw-bold" style="color: #facc15;"><i class="fa-solid fa-user-shield me-1"></i>ADMIN (Bạn)</span>`);
            } else {
                // Mặc định gốc (chưa bật) -> Hiện "Tên (Bạn)" (Ví dụ: Bảo Chí (Bạn)) màu xanh lá giống sinh viên
                let shortName = getNaturalShortName(userName);
                studentList.push(`<span class="fw-bold" style="color: #86efac;">${shortName} (Bạn)</span>`);
            }
            return;
        }

        // --- Ưu tiên 2: NGƯỜI KHÁC NHÌN THẤY ADMIN (Chỉ khi Admin bật chế độ quản trị) ---
        if (isAdminAccount && userIsAdminActive) {
            studentList.push(`<span class="fw-bold" style="color: #facc15;"><i class="fa-solid fa-user-shield me-1"></i>ADMIN</span>`);
            return;
        }

        // --- Ưu tiên 3: SINH VIÊN BÌNH THƯỜNG TỰ XEM CHÍNH MÌNH ---
        if (isCurrentUser) {
            studentList.push(`<span class="fw-bold" style="color: #86efac;">${userMssv} (Bạn)</span>`);
            return;
        }

        // --- Ưu tiên 4: XỬ LÝ CÁC NẤC HIỂN THỊ (Dành cho Admin xem sinh viên khác) ---
        // Do currentIsAdmin = true đối với tài khoản Admin, nên mặc định vòng lặp sẽ rớt vào đây
        if (currentIsAdmin) {
            if (adminDisplayMode === 0) {
                // Mặc định của Admin: Hiện Tên rút gọn (Lấy 2 chữ cuối) tự nhiên
                studentList.push(getNaturalShortName(userName));
                return;
            } else if (adminDisplayMode === 1) {
                // Nấc 1: Hiện MSSV đầy đủ
                studentList.push(userMssv);
                return;
            } else if (adminDisplayMode === 2) {
                // Nấc 2: Hiện Họ và Tên đầy đủ
                studentList.push(userName);
                return;
            } else if (adminDisplayMode === 3) {
                // Nấc 3: Hiện Họ Tên (MSSV)
                studentList.push(`${userName} (${userMssv})`);
                return;
            }
        }
        
        // Mặc định: Sinh viên thường xem người khác -> Che MSSV
        studentList.push(maskMSSV(userMssv));
    });
    
    let realTotalOnline = studentList.length + guestCount;
    // Ghép danh sách sinh viên đăng nhập
    let displayList = studentList.join(", ");

    // Nếu có Khách thì đính kèm số lượng vào cuối chuỗi
    if (guestCount > 0) {
        let guestText = `<span style="color: #bae6fd;">Khách: ${guestCount}</span>`;
        if (displayList !== "") {
            displayList += ` <span class="mx-2 text-muted">|</span> ${guestText}`;
        } else {
            displayList = guestText;
        }
    }

    let iconHtml = currentIsAdmin 
        ? `<i class="fa-solid fa-users me-2" onclick="toggleAdminNameDisplay()" style="cursor: pointer;" title="Bấm để xoay vòng chế độ hiển thị danh sách"></i>`
        : `<i class="fa-solid fa-users me-2"></i>`;

    // Đổ dữ liệu ra ngoài giao diện
    $('#footerOnlineStatus').html(`
        ${iconHtml} 
        ${realTotalOnline} người: <strong>${displayList}</strong>
    `);
}
window.userDetailedView = ""; 

// Hàm gán view chi tiết và đẩy lên server ngay lập tức
window.setDetailedView = function(viewString) {
    // --- BẮT ĐẦU FIX TRIỆT ĐỂ LỖI ẢO GIÁC LỊCH SỬ KHI F5 ---
    // Ngăn chặn tiến trình ngầm của TKB tự động "chiếm quyền" lịch sử khi sinh viên đang ở trang khác
    if (viewString && viewString.includes("Thời gian biểu") && $('#tkbSection').length && $('#tkbSection').hasClass('d-none')) {
        return; // Từ chối báo cáo nếu giao diện TKB đang bị ẩn
    }
    // --- KẾT THÚC FIX ---
    
    window.userDetailedView = viewString;
    pingOnlineStatus(); // Gọi hàm ping để cập nhật lên bảng Admin ngay lập tức
};
// 5. Hàm gửi request lấy dữ liệu mới từ Server (chạy ngầm định kỳ)
let activePingRequest = null; // BỔ SUNG: Biến chặn xung đột mạng (Race Condition)

function pingOnlineStatus() {
    let mssvParam = "Khách"; 
    
    // NẾU ĐANG NHẬP VAI SINH VIÊN -> ÉP DÙNG LẠI DANH TÍNH ADMIN THẬT ĐỂ PING
    if (window.isImpersonating && window.realAdminMssv) {
        mssvParam = window.realAdminMssv + "|" + window.realAdminName + "|1";
        $('#gpaNavContainer').removeClass('d-none');
    } else {
        let savedUser = (window.hookedLocalStorage && window.originalGetItem) 
            ? window.originalGetItem.call(localStorage, 'currentUser') 
            : localStorage.getItem('currentUser');
            
        if (savedUser) {
            try {
                let userObj = JSON.parse(savedUser);
                mssvParam = userObj.mssv + "|" + userObj.name + "|" + (isAdmin ? "1" : "0"); 
               // Mọi sinh viên đăng nhập đều thấy khung gpaNavContainer (chứa nút Kết quả)
$('#gpaNavContainer').removeClass('d-none').addClass('d-flex');
$('#btnNavGPA').removeClass('d-none');

// Riêng nút Rèn luyện chỉ hiện cho danh sách MSSV chỉ định
const allowedRenLuyen = ["51.01.108.008"]; // Thêm MSSV của người thứ 2 vào mảng này
if (allowedRenLuyen.includes(userObj.mssv)) {
    $('#btnNavRenLuyen').removeClass('d-none');
} else {
    $('#btnNavRenLuyen').addClass('d-none');
}
            } catch(e) {
                mssvParam = "Khách"; 
                $('#gpaNavContainer').addClass('d-none');
            }
        } else {
            $('#gpaNavContainer').addClass('d-none');
        }
    }

    // --- BẮT ĐẦU: LOGIC LẤY TÊN MỤC ĐANG XEM (FIX TRIỆT ĐỂ LỖI ẢO GIÁC LỊCH HỌC) ---
    let baseView = document.title.split('|')[0].trim();
    let currentView = baseView || "Trang chủ"; 

    if (window.userDetailedView && window.userDetailedView !== "") {
        currentView = window.userDetailedView;
    } 
    // CHỐT CHẶN: Chỉ lấy thông tin Năm/Kỳ/Tuần khi TIÊU ĐỀ TRANG web thực sự là Thời gian biểu
    else if (baseView === "Thời gian biểu") {
        let nh = $('#namHocSelect').val();
        let hk = $('#hocKySelect').val();
        let weekText = $('#weekSelect option:selected').text();
        
        if (nh && hk && weekText && weekText.indexOf('--') === -1) {
            let w = weekText.split('(')[0].trim();
            currentView += ` - ${nh} - ${hk} - ${w}`;
        }
    } 
    else if (typeof currentSheetName !== 'undefined' && currentSheetName !== "") {
        currentView = currentSheetName; 
    }

    let splitTitle = "";
    if ($('#splitIframeWrapper').length && !$('#splitIframeWrapper').hasClass('d-none')) {
        splitTitle = $('#splitIframeTitle').text().trim();
    } else if ($('#splitLatexWrapper').length && !$('#splitLatexWrapper').hasClass('d-none')) {
        splitTitle = $('#splitLatexTitle').text().trim();
    }

    if (splitTitle && splitTitle !== "Bài học mở thêm") {
        currentView += " ++ " + splitTitle;
    }
    // --- KẾT THÚC LOGIC LẤY TÊN MỤC ĐANG XEM ---

    // BỔ SUNG: Hủy request cũ đang treo để bảo vệ dữ liệu chân trang
    if (activePingRequest) {
        activePingRequest.abort();
    }

    activePingRequest = $.ajax({ 
        url: SCRIPT_URL + "?action=pingPresence&uuid=" + sessionUUID + "&mssv=" + encodeURIComponent(mssvParam) + "&lastView=" + encodeURIComponent(currentView), 
        method: "GET", 
        dataType: "json", 
        cache: false,
        

             success: function(res) { 
            // 1. Nếu server đang kẹt khóa (busy), bỏ qua nhịp này để tránh xóa nhầm chân trang
            if (!res || res.busy || !Array.isArray(res.list)) return;

            // Khởi tạo bộ nhớ trạng thái thông báo (tránh báo lặp 2 lần)
            window.notifiedUserStates = window.notifiedUserStates || {};

            if (currentUser && currentUser.mssv === "51.01.108.008") {
                if (typeof cachedOnlineList !== 'undefined' && cachedOnlineList.length > 0) {
                    let oldUsersMap = {};
                    let newUsersMap = {};
                    
                    cachedOnlineList.forEach(u => {
                        if (u !== "Khách" && u.includes("|")) {
                            let parts = u.split("|");
                            oldUsersMap[parts[0].trim()] = parts[1];
                        }
                    });
                    
                    res.list.forEach(u => {
                        if (u !== "Khách" && u.includes("|")) {
                            let parts = u.split("|");
                            newUsersMap[parts[0].trim()] = parts[1];
                        }
                    });
                    
                    let hasJoin = false;
                    let hasLeave = false;
                    let joinMessages = []; 
                    let leaveMessages = [];

                    // 1. Kiểm tra người mới vào
                    for (let mssv in newUsersMap) {
                        if (mssv === "51.01.108.008" || mssv === "5101108008") continue;
                        if (!oldUsersMap[mssv] && window.notifiedUserStates[mssv] !== 'online') {
                            let fullName = newUsersMap[mssv];
                            let shortName = fullName.trim().split(/\s+/).slice(-2).join(' ');
                            joinMessages.push(`${shortName} đã tham gia`);
                            window.notifiedUserStates[mssv] = 'online';
                            hasJoin = true;
                        }
                    }

                    // 2. Kiểm tra người vừa rời đi
                    for (let mssv in oldUsersMap) {
                        if (mssv === "51.01.108.008" || mssv === "5101108008") continue;
                        if (!newUsersMap[mssv] && window.notifiedUserStates[mssv] !== 'offline') {
                            let fullName = oldUsersMap[mssv];
                            let shortName = fullName.trim().split(/\s+/).slice(-2).join(' ');
                            leaveMessages.push(`${shortName} đã rời`);
                            window.notifiedUserStates[mssv] = 'offline';
                            hasLeave = true;
                        }
                    }

                    if (hasJoin) {
                        let joinSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2866/2866-preview.mp3');
                        joinSound.play().catch(e => {});
                        joinMessages.forEach(msg => window.alert(msg)); 
                    } 
                    if (hasLeave) {
                        let leaveSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2868/2868-preview.mp3');
                        leaveSound.play().catch(e => {});
                        leaveMessages.forEach(msg => window.alert(msg));
                    }
                } else {
                    // Lần đầu tải trang: ghi nhận trạng thái online ban đầu để không báo nhầm
                    res.list.forEach(u => {
                        if (u !== "Khách" && u.includes("|")) {
                            let mssv = u.split("|")[0].trim();
                            window.notifiedUserStates[mssv] = 'online';
                        }
                    });
                }
            }

            // Cập nhật dữ liệu mới vào RAM và vẽ lại chân trang
            cachedOnlineList = res.list;
            cachedOnlineCount = res.count;
            renderOnlineFooterUI();
        },
        complete: function() {
            activePingRequest = null; // Giải phóng request sau khi vẽ xong
        }
    });
}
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
        $('#btnAddPersonalLink').removeClass('d-none'); 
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
if (lowerName === 'deadlines_admin' || lowerName === 'deadlines_status' || lowerName === 'tkb_admin' || lowerName === 'khaosat' || lowerName === 'weblinks_personal' || lowerName === 'userregisteredcourses' || lowerName === 'mastertkb' || lowerName === 'datlichhen' || lowerName === 'learningdata' || lowerName === 'groupstudybooking'  || lowerName === 'gpa_data'  || lowerName === 'mastertkbassignees' || lowerName === 'exercisequestions' || lowerName === 'sharecode' || lowerName === 'renLuyen_data' || lowerName === 'grouplinks' || lowerName === 'renluyen_data' || lowerName === 'exercise_status' || lowerName === 'privatemessages' || lowerName === 'chathistory'  || lowerName === 'mastertkbassignees' || lowerName === 'personalfolders' ) return;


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
	
        'Hình học vi phân', 
        'Cấu trúc đại số', 
        'Cấu trúc dữ liệu', 
   
        'Tư tưởng Hồ Chí Minh',
    'Năm 1',
	 'Hình học cao cấp hai chiều và ba chiều',
	
		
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
        $('#btnToggleHiddenPosts').removeClass('d-none'); // HIỆN NÚT CHUYỂN ĐỔI GÓC NHÌN
        
        // 1. HIỂN THỊ LẠI ĐẦY ĐỦ 7 CỘT
        $('#txtCol5, #txtCol6, #txtCol7').parent().show();
        $('#insertCol5, #insertCol6, #insertCol7').parent().show();
        $('#editCol5, #editCol6, #editCol7').parent().show();
        
        // 2. KHÔI PHỤC TÊN NHÃN VÀ THÊM NÚT "HẸN GIỜ" CHO THÔNG BÁO
        $('#txtCol1, #insertCol1, #editCol1').prev('label').html('STT (Cột 1)');
        $('#txtCol2, #insertCol2, #editCol2').prev('label').html('Tiêu đề (Cột 2)');
        $('#txtCol4, #insertCol4, #editCol4').prev('label').html('Ngày đăng (Cột 4)');
        $('#txtCol5, #insertCol5, #editCol5').prev('label').html('Ngày cập nhật (Cột 5)');
        $('#txtCol6, #insertCol6, #editCol6').prev('label').html('Đường link đính kèm (Cột 6)');
        $('#txtCol3, #insertCol3, #editCol3').prev('label').html('Nội dung chi tiết (Cột 3) <button type="button" class="btn btn-sm text-white py-0 px-2 ms-2 rounded-pill shadow-sm fw-bold" style="font-size: 11px; background-color: var(--accent-red);" onclick="insertDeadlineTag(\'c3\', this, event)"><i class="fa-solid fa-clock"></i> Hẹn giờ Đếm ngược</button>');
        $('#txtCol7, #insertCol7, #editCol7').prev('label').html('Ghi chú (Cột 7) <button type="button" class="btn btn-sm text-white py-0 px-2 ms-2 rounded-pill shadow-sm fw-bold" style="font-size: 11px; background-color: #6b7280;" onclick="insertDeadlineTag(\'c7\', this, event)"><i class="fa-solid fa-clock"></i> Hẹn giờ Ẩn bài</button>');

        // 3. SẮP XẾP LẠI VỊ TRÍ CÁC CỘT CHO THÔNG BÁO
        $('#txtCol1').parent().attr('class', 'col-md-2').css('order', '1');
        $('#txtCol4').parent().attr('class', 'col-md-3').css('order', '2');
        $('#txtCol5').parent().attr('class', 'col-md-3').css('order', '3');
        $('#txtCol6').parent().attr('class', 'col-md-4').css('order', '4');
        $('#txtCol7').parent().attr('class', 'col-md-3').css('order', '5');
        $('#txtCol2').parent().attr('class', 'col-md-9').css('order', '6');
        $('#txtCol3').parent().attr('class', 'col-12').css('order', '7');

    } else {
        // ==========================================
        // GIAO DIỆN CHỈNH SỬA DÀNH CHO "HỌC PHẦN"
        // ==========================================
        $('#btnToggleHiddenPosts').addClass('d-none');
        
        // 1. ẨN CÁC CỘT KHÔNG DÙNG ĐẾN (CỘT 5, 6, 7)
        $('#txtCol5, #txtCol6, #txtCol7').parent().hide();
        $('#insertCol5, #insertCol6, #insertCol7').parent().hide();
        $('#editCol5, #editCol6, #editCol7').parent().hide();
        
        // 2. ĐỔI TÊN NHÃN CHO 4 CỘT CÒN LẠI 
        // (Lưu ý: Input số 3 đang chứa TinyMCE nên sẽ đóng vai trò là "Nội dung chi tiết Cột 2")
        $('#txtCol1, #insertCol1, #editCol1').prev('label').text('STT (Cột 1)');
        $('#txtCol3, #insertCol3, #editCol3').prev('label').text('Nội dung chi tiết (Cột 2)'); // Khung TinyMCE
        $('#txtCol2, #insertCol2, #editCol2').prev('label').text('Đường link (Cột 3)');       // Ô text thường
        $('#txtCol4, #insertCol4, #editCol4').prev('label').text('Ghi chú (Cột 4)');
        
        // 3. SẮP XẾP LẠI GIAO DIỆN BẢNG THÊM MỚI BÊN DƯỚI (Dùng Flexbox Order)
        $('#txtCol1').parent().attr('class', 'col-md-2').css('order', '1');
        $('#txtCol3').parent().attr('class', 'col-md-10').css('order', '2'); // Khung nội dung rộng ra
        $('#txtCol2').parent().attr('class', 'col-md-6').css('order', '3');
        $('#txtCol4').parent().attr('class', 'col-md-6').css('order', '4');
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
			   
 let mainHtml = `
<!-- KHUNG CHAT CHUNG ĐẶT TRÊN CÙNG -->
<div id="publicNoticeChatBox" class="notice-shoutbox-card mb-4">
    <div class="notice-shoutbox-marquee">
        <span class="badge bg-danger flex-shrink-0"><i class="fa-solid fa-comments me-1"></i>CHAT CHUNG</span>
        <div class="overflow-hidden flex-grow-1">
            <div class="notice-shoutbox-marquee-track">
                Chào mừng các bạn đến với Phòng Chat chung APMA Khoa Toán - Tin học • Trao đổi lịch sự, hỗ trợ nhau học tập nhé!
            </div>
        </div>
        <button type="button" class="btn btn-sm btn-light py-0 px-2 border flex-shrink-0" onclick="loadNoticePublicChat(true)" title="Làm mới khung chat">
            <i class="fa-solid fa-rotate-right text-primary" style="font-size: 12px;"></i>
        </button>
    </div>

    <div id="noticeChatMessages" class="notice-shoutbox-list">
        <div class="text-center text-muted small py-3">
            <i class="fa-solid fa-spinner fa-spin me-1"></i> Đang tải tin nhắn...
        </div>
    </div>

    <div class="notice-shoutbox-inputbar">
       <input type="text" id="txtNoticeChatInput" class="form-control" maxlength="2000"
       placeholder="Nhập tin nhắn trao đổi chung... (Nhấn Enter để gửi)"
       onkeydown="if(event.key === 'Enter'){ event.preventDefault(); sendNoticePublicChat(); }">
        <button type="button" id="btnSendNoticeChat" class="btn text-white fw-bold px-3 flex-shrink-0"
                style="background-color: #0f4c81; border-radius: 8px; height: 38px;"
                onclick="sendNoticePublicChat()">
            <i class="fa-solid fa-paper-plane me-1"></i> Gửi
        </button>
        <button type="button" class="btn-notice-emoji" id="btnToggleNoticeEmoji"
                onclick="toggleNoticeEmojiPopup(event)" title="Chọn icon / biểu cảm">
            😄
        </button>

        <div id="noticeEmojiPopup" class="notice-emoji-popup d-none">
            <div class="d-flex justify-content-between align-items-center mb-2 pb-1 border-bottom">
                <span class="fw-bold small text-primary"><i class="fa-regular fa-face-smile me-1"></i>Chọn Icon nhanh</span>
                <button type="button" class="btn-close" style="font-size: 10px;" onclick="$('#noticeEmojiPopup').addClass('d-none')"></button>
            </div>
            <div class="notice-emoji-grid" id="noticeEmojiGrid"></div>
        </div>
    </div>
</div>
<div class="tb-list-container shadow-sm mb-4 bg-white">
    <div class="tb-header-blue">
        <div class="d-flex align-items-center"><i class="fa-solid fa-globe me-2"></i> Tin tức - Thông báo mới</div>
        <div class="ms-auto d-flex gap-2 flex-wrap">
            <button class="btn btn-sm text-white fw-bold px-3" style="background: #10b981; border-radius: 6px;" onclick="openStudentAddTbModal()"><i class="fa-solid fa-plus me-1"></i>Đăng bài</button>
            <input type="text" id="tbSearchInput" class="form-control form-control-sm border-0" placeholder="Tìm kiếm thông báo..." style="width: 220px; border-radius: 6px;" onkeyup="searchThongBao()">
            <button class="btn btn-sm text-white fw-bold px-3" style="background: #e61d4a; border-radius: 6px;" onclick="searchThongBao()">Tìm kiếm</button>
        </div>
    </div>
    
    <div class="tb-list-body">
        <div id="tbItemsHeThong" class="mb-4"></div>

        <div class="row g-4">
            <!-- CỘT 1: HỌC THUẬT -->
            <div class="col-md-6 tb-section-block d-flex flex-column" id="tbSectionHocThuat">
                <div class="tb-section-heading ht border-bottom pb-2 mb-2 d-flex justify-content-between align-items-center">
                    <span><i class="fa-solid fa-book-open-reader me-2"></i> Không gian học thuật & Nghiên cứu khoa học</span>
                    <span class="badge bg-primary-subtle text-primary rounded-pill" id="countHocThuatBadge" style="font-size: 12px;">0</span>
                </div>
                <div class="tb-section-items flex-grow-1" id="tbItemsHocThuat"></div>
                <div id="paginationHocThuat" class="mt-auto pt-3 d-flex justify-content-between align-items-center flex-wrap gap-2" style="min-height: 48px;"></div>
            </div>
            
            <!-- CỘT 2: RÈN LUYỆN -->
            <div class="col-md-6 tb-section-block d-flex flex-column" id="tbSectionRenLuyen">
                <div class="tb-section-heading rl border-bottom pb-2 mb-2 d-flex justify-content-between align-items-center">
                    <span><i class="fa-solid fa-person-running me-2"></i> Hoạt động Rèn luyện</span>
                    <span class="badge bg-success-subtle text-success rounded-pill" id="countRenLuyenBadge" style="font-size: 12px;">0</span>
                </div>
                <div class="tb-section-items flex-grow-1" id="tbItemsRenLuyen"></div>
                <div id="paginationRenLuyen" class="mt-auto pt-3 d-flex justify-content-between align-items-center flex-wrap gap-2" style="min-height: 48px;"></div>
            </div>
        </div>
    </div>
</div>`;


    let detailData = [];
    let heThongItemsHtml = '';
    
    // Mảng lưu danh sách HTML từng thẻ thông báo để phân trang
    window.tbListArrays = {
        HocThuat: [],
        RenLuyen: []
    };
    window.tbCurrentPage = {
        HocThuat: 1,
        RenLuyen: 1
    };
    const TB_ITEMS_PER_PAGE = 10;

    // --- TÍNH MÃ ĐỊNH DANH ĐỘC LẬP TỪ DƯỚI LÊN ---
    let yearPrefix = new Date().getFullYear().toString().slice(-2);
    let htCounter = 0, rlCounter = 0, adCounter = 0;
    let tbCodesMap = {};

    for (let i = data.length - 1; i >= 1; i--) {
        let rowC7 = String(data[i][6] || '').toLowerCase();
        let isHeThong = rowC7.includes('hệ thống');
        let isRenLuyen = rowC7.includes('rèn luyện');
        if (isHeThong) { adCounter++; tbCodesMap[i] = `${yearPrefix}AD${String(adCounter).padStart(4, '0')}`; }
        else if (isRenLuyen) { rlCounter++; tbCodesMap[i] = `${yearPrefix}RL${String(rlCounter).padStart(4, '0')}`; }
        else { htCounter++; tbCodesMap[i] = `${yearPrefix}HT${String(htCounter).padStart(4, '0')}`; }
    }

    data.forEach((row, rowIndex) => {
        if (rowIndex === 0) return;
        let c1 = String(row[0] || '').trim();
        let c2 = String(row[1] || '').trim();
        let c3 = String(row[2] || '').trim();
        if (c1 === '' && c2 === '' && c3 === '') return;

        let posterHtml = "";
        c3 = c3.replace(/\[POSTER:(.*?)\|(.*?)\]/g, function(match, pMssv, pName) {
            let shortName = getNaturalShortName(pName);
            let displayMssv = pMssv;
            let isSystemAdminAcc = currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008");
            if (!isSystemAdminAcc && (!currentUser || currentUser.mssv !== pMssv) && pMssv.length > 6) {
                displayMssv = pMssv.substring(0, 2) + '***' + pMssv.substring(pMssv.length - 3);
            }
            posterHtml = `<span class="tb-date-text ms-auto" style="background: #f8fafc; border: 1px solid #cbd5e1; color: #475569;"><i class="fa-solid fa-user-pen me-1"></i>Người đăng: <b class="text-dark">${shortName}</b> (${displayMssv})</span>`;
            return ``;
        });

        let c3_raw = c3;
        let c4_raw = String(row[3] || '').trim();
        let c5 = String(row[4] || '').trim();
        let c6 = String(row[5] || '').trim();
        let c7 = String(row[6] || '').trim();
        let c7_raw = c7;

        let publishDate = null;
        let c4_display = c4_raw;
        let dateMatch = c4_raw.match(/(?:(\d{1,2}):(\d{2}))?\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/);
        if (dateMatch) {
            let hour = dateMatch[1] ? parseInt(dateMatch[1]) : 0;
            let minute = dateMatch[2] ? parseInt(dateMatch[2]) : 0;
            let day = parseInt(dateMatch[3]);
            let month = parseInt(dateMatch[4]) - 1;
            let year = parseInt(dateMatch[5]);
            publishDate = new Date(year, month, day, hour, minute, 0);
            c4_display = `${String(day).padStart(2, '0')}/${String(month + 1).padStart(2, '0')}/${year}`;
        }

        let now = new Date();
        if (publishDate && publishDate > now && (!isAdmin || adminShowHidden)) return;

        let c4 = c4_display;
        let isNew = /^new$/i.test(c1) || c1.toLowerCase().includes('new');
        let isPending = /^pending$/i.test(c1) || c1.toLowerCase().includes('pending');
        let isRealAdmin = currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008");
        if (isPending && !isRealAdmin) return;

        let isHeThong = c7_raw.toLowerCase().includes('hệ thống');
        let isRenLuyen = c7_raw.toLowerCase().includes('rèn luyện');
        let deadlineTime = extractDeadline(c3);

        if (isNew) {
            if (deadlineTime) {
                if (now.getTime() > deadlineTime) isNew = false;
            } else if (publishDate) {
                let diffDays = (now.getTime() - publishDate.getTime()) / (1000 * 60 * 60 * 24);
                if (diffDays > 15) isNew = false;
            }
        }

        let hideTime = extractDeadline(c7_raw);
        let isHidden = (hideTime && now.getTime() > hideTime);
        let isFuturePost = (publishDate && publishDate > now);
        let hiddenClassAttr = (isHidden || isFuturePost) ? 'is-hidden-post' : '';

        let dlStrRegex = /(?:DEADLINE\s*=\s*|Hết hạn(?: lúc\s*)?)\d{1,2}:\d{2}\s*(?:Ngày\s*)?\d{1,2}\/\d{1,2}\/\d{2,4}/ig;
        c3 = c3.replace(dlStrRegex, '').replace(/<[^\/>][^>]*>\s*<\/[^>]+>/g, '').trim();
        c7 = c7_raw.replace(dlStrRegex, '').trim();
        if (isHeThong) c7 = c7.replace(/hệ thống/ig, '').trim();
        else if (isRenLuyen) c7 = c7.replace(/rèn luyện/ig, '').trim();
        c7 = c7.replace(/^[:\-,\s|]+/, '').replace(/[:\-,\s|]+$/, '').trim();

        let assignedTbCode = tbCodesMap[rowIndex] || "";
        detailData[rowIndex] = { c1, c2, c3, c4, c5, c6, c7, isNew, isHidden, tbCode: assignedTbCode, deadlineTime: deadlineTime, posterHtml: posterHtml };

        if (isHidden && !isAdmin) return;

        let dateDisplay = `
        <div class="d-inline-flex gap-2 flex-wrap">
            <span class="tb-date-text"><i class="fa-regular fa-calendar"></i> Ngày đăng: ${c4 || 'Gần đây'}</span>
            ${c5 ? `<span class="tb-date-text text-success"><i class="fa-solid fa-clock-rotate-left"></i> Ngày cập nhật: ${c5}</span>` : ''}
        </div>`;

        let badgeHtml = isNew ? `<div class="tb-badge-new">Mới</div>` : '';
        if (isPending && isRealAdmin) {
            badgeHtml += `<div class="tb-badge-new bg-warning text-dark ms-1 shadow-sm"><i class="fa-solid fa-hourglass-half"></i> Chờ duyệt</div>`;
        }
        let countdownHtml = deadlineTime ? `<div class="tb-countdown tb-countdown-list" data-deadline="${deadlineTime}"><i class="fa-solid fa-spinner fa-spin"></i> Đang tính toán...</div>` : '';

        let adminHtml = '';
        if (isAdmin) {
            let sheetRowIndex = rowIndex + 1;
            const escapeJS = (str) => String(str).replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, "&quot;").replace(/\n/g, "\\n").replace(/\r/g, "");
            let ec1 = escapeJS(c1), ec2 = escapeJS(c2), ec3 = escapeJS(c3_raw), ec4 = escapeJS(c4), ec5 = escapeJS(c5), ec6 = escapeJS(c6), ec7 = escapeJS(c7_raw);
            let approveBtn = isPending ? `<button class="btn btn-sm btn-primary py-0 px-3 fw-bold ms-2" onclick="approveThongBao(${sheetRowIndex}, this)"><i class="fa-solid fa-check-circle me-1"></i>Duyệt bài</button>` : '';
            adminHtml = `
            <div class="mt-2 admin-action-col ${window.isAdminActionsEnabled ? '' : 'd-none'}" onclick="event.stopPropagation();">
                <div class="d-flex flex-wrap gap-1">
                    <button class="btn btn-sm btn-outline-secondary py-0 px-2" title="Lên" onclick="moveRowItem(${sheetRowIndex}, 'up')"><i class="fa-solid fa-arrow-up"></i></button>
                    <button class="btn btn-sm btn-outline-secondary py-0 px-2" title="Xuống" onclick="moveRowItem(${sheetRowIndex}, 'down')"><i class="fa-solid fa-arrow-down"></i></button>
                    <button class="btn btn-sm btn-outline-success py-0 px-2 fw-bold" onclick="openInsertRowModal(${sheetRowIndex})"><i class="fa-solid fa-plus"></i></button>
                    <button class="btn btn-sm btn-outline-warning py-0 px-2 fw-bold" onclick="openEditRowModal(${sheetRowIndex}, '${ec1}', '${ec2}', '${ec3}', '${ec4}', '${ec5}', '${ec6}', '${ec7}')"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn btn-sm btn-outline-danger py-0 px-2 fw-bold" onclick="deleteRowItem(${sheetRowIndex})"><i class="fa-solid fa-trash"></i></button>
                    ${approveBtn}
                </div>
            </div>`;
        }

        let sheetRowIndexDrag = rowIndex + 1;
        let isDragEnabled = window.isAdminActionsEnabled ? 'true' : 'false';
        let dragStyleTb = window.isAdminActionsEnabled ? 'cursor: grab;' : 'cursor: pointer;';
        let dragAttrTb = (isAdmin && window.innerWidth >= 992) ? ` draggable="${isDragEnabled}" ondragstart="handleDragStart(event, ${sheetRowIndexDrag})" ondragover="handleDragOver(event)" ondragenter="handleDragEnter(event)" ondragleave="handleDragLeave(event)" ondrop="handleDrop(event, ${sheetRowIndexDrag}, '${currentSheetName}')" style="${dragStyleTb}"` : 'style="cursor: pointer;"';

if (isHeThong) {
            heThongItemsHtml += `
            <div class="col-12 col-lg-6 ${hiddenClassAttr} drag-handle-row" ${dragAttrTb}>
                <div class="position-relative d-flex align-items-center p-3 shadow-sm h-100" style="background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); border-radius: 12px; border: 1px solid #fde68a; border-left: 5px solid #f59e0b !important; cursor: pointer; transition: all 0.2s ease;" onmouseover="this.style.transform='translateY(-3px)'; this.style.boxShadow='0 10px 15px -3px rgba(245, 158, 11, 0.2)';" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 4px rgba(0,0,0,0.05)';" onclick="viewThongBaoDetail(${rowIndex})">
                    
                    <!-- Icon Hệ thống -->
                    <div class="flex-shrink-0 me-3">
                        <div class="rounded-circle d-flex align-items-center justify-content-center shadow-sm" style="width: 48px; height: 48px; background: linear-gradient(135deg, #fef08a 0%, #fde047 100%); color: #b45309; border: 2px solid #ffffff;">
                            <i class="fa-solid fa-bullhorn fs-5 fa-shake"></i>
                        </div>
                    </div>
                    
                    <!-- Nội dung -->
                    <div class="flex-grow-1 overflow-hidden">
                        <div class="fw-bold mb-1 text-truncate" style="font-size: 15.5px; color: #92400e;">
                            <span class="badge bg-danger me-2 shadow-sm" style="font-size: 11px; letter-spacing: 0.5px; vertical-align: middle;">HỆ THỐNG</span>
                            <span style="vertical-align: middle;" title="${c2.replace(/"/g, '&quot;')}">${c2}</span> ${badgeHtml}
                        </div>
                        <div class="tb-item-dates d-flex align-items-center flex-wrap gap-2 mt-1" style="font-size: 12px; color: #b45309;">
                            ${dateDisplay} 
                            ${countdownHtml ? `<span class="border-start ps-2 border-warning">${countdownHtml}</span>` : ''}
                        </div>
                    </div>
                    
                    <!-- Nút Admin (nếu có) -->
                    ${isAdmin ? `<div class="ms-3 ps-3 border-start border-warning">${adminHtml}</div>` : ''}
                </div>
            </div>`;
        } else {          let itemObj = {
    searchStr: `${assignedTbCode} ${c2} ${c4} ${c5} ${c7}`.toLowerCase(),
    isHiddenPost: (isHidden || isFuturePost),
    html: `
    <div class="tb-list-item ${hiddenClassAttr} drag-handle-row d-flex align-items-center" 
         onclick="viewThongBaoDetail(${rowIndex})" 
         style="height: ${isAdmin && window.isAdminActionsEnabled ? '118px' : '88px'}; padding: 10px 8px; border-bottom: 1px solid #f1f5f9; transition: background 0.15s; ${window.isAdminActionsEnabled ? 'cursor: grab;' : 'cursor: pointer;'}"
         onmouseover="this.style.background='#f8fafc'"
         onmouseout="this.style.background='transparent'"
         ${isAdmin && window.innerWidth >= 992 ? `draggable="${window.isAdminActionsEnabled ? 'true' : 'false'}" ondragstart="handleDragStart(event, ${rowIndex + 1})" ondragover="handleDragOver(event)" ondragenter="handleDragEnter(event)" ondragleave="handleDragLeave(event)" ondrop="handleDrop(event, ${rowIndex + 1}, '${currentSheetName}')"` : ''}>
        
        <div class="tb-icon-wrapper flex-shrink-0">
            <i class="fa-solid fa-bell"></i>
            ${badgeHtml}
        </div>
        
        <div class="tb-item-info flex-grow-1 d-flex flex-column justify-content-center" style="min-width: 0;">
           <div class="tb-item-title" title="${c2.replace(/"/g, '&quot;')}" 
     style="font-size: 15.5px; font-weight: 600; line-height: 1.4; max-height: 2.8em; display: -webkit-box !important; -webkit-line-clamp: 2 !important; -webkit-box-orient: vertical !important; overflow: hidden !important; text-overflow: ellipsis !important; word-break: break-word;">
    ${c2}
</div>
            <div class="tb-item-dates d-flex align-items-center gap-2 mt-1 overflow-hidden" style="font-size: 12.5px; white-space: nowrap;">
                ${dateDisplay}
                ${countdownHtml}
            </div>
            ${adminHtml}
        </div>
    </div>`
};

            if (isRenLuyen) window.tbListArrays.RenLuyen.push(itemObj);
            else window.tbListArrays.HocThuat.push(itemObj);
        }
    });

    window.thongBaoData = detailData;

    // --- HÀM RENDER PHÂN TRANG CHUYÊN NGHIỆP ---
    window.renderThongBaoPage = function(type, page = 1) {
        window.tbCurrentPage[type] = page;
        let keyword = ($('#tbSearchInput').val() || '').toLowerCase().trim();
        let rawList = window.tbListArrays[type] || [];

        // Lọc theo từ khóa tìm kiếm và trạng thái Ẩn/Hiện của Admin
        let filteredList = rawList.filter(item => {
            if (item.isHiddenPost && !window.adminShowHidden) return false;
            if (keyword !== '' && !item.searchStr.includes(keyword)) return false;
            return true;
        });

        let totalItems = filteredList.length;
        $(`#count${type}Badge`).text(`${totalItems} tin`);

        let container = $(`#tbItems${type}`);
        let pagContainer = $(`#pagination${type}`);

        if (totalItems === 0) {
            let emptyMsg = keyword !== '' 
                ? `Không tìm thấy thông báo nào khớp với "${$('#tbSearchInput').val()}".` 
                : (type === 'RenLuyen' ? 'Chưa có hoạt động rèn luyện nào.' : 'Chưa có thông báo học thuật nào.');
            container.html(`<div class="text-muted text-center py-4 bg-light rounded border border-dashed">${emptyMsg}</div>`);
            pagContainer.html('');
            return;
        }

        let totalPages = Math.ceil(totalItems / TB_ITEMS_PER_PAGE);
        if (page < 1) page = 1;
        if (page > totalPages) page = totalPages;
        window.tbCurrentPage[type] = page;

        let startIndex = (page - 1) * TB_ITEMS_PER_PAGE;
        let endIndex = Math.min(startIndex + TB_ITEMS_PER_PAGE, totalItems);
        let pageItems = filteredList.slice(startIndex, endIndex);

        container.html(pageItems.map(i => i.html).join(''));
        applyKaTeX(`tbItems${type}`);

        // Nếu chỉ có 1 trang (<= 10 thông báo), ẩn thanh chuyển trang cho gọn
        if (totalPages <= 1) {
            pagContainer.html(`<small class="text-muted fw-semibold">Hiển thị ${totalItems} / ${totalItems} thông báo</small>`);
            return;
        }

        // Tạo nút số trang thông minh (VD: 1 ... 4 5 6 ... 12)
        let pageBtnsHtml = '';
        let addPageBtn = (p, label = p, isActive = false, isDisabled = false) => {
            let activeStyle = isActive 
                ? 'background-color: #0f4c81; color: #ffffff; border-color: #0f4c81;' 
                : 'background-color: #ffffff; color: #334155; border-color: #cbd5e1;';
            return `<button type="button" class="btn btn-sm fw-bold shadow-sm px-2.5" 
                        style="${activeStyle} border-radius: 6px; min-width: 32px; font-size: 13px; transition: all 0.2s;" 
                        ${isDisabled ? 'disabled' : `onclick="renderThongBaoPage('${type}', ${p}); document.getElementById('tbSection${type}').scrollIntoView({behavior: 'smooth', block: 'nearest'});"`}>
                        ${label}
                    </button>`;
        };

        // Nút Trước
        pageBtnsHtml += addPageBtn(page - 1, '<i class="fa-solid fa-chevron-left"></i>', false, page === 1);

        // Các nút số trang
        let delta = 1;
        let range = [];
        for (let i = Math.max(2, page - delta); i <= Math.min(totalPages - 1, page + delta); i++) {
            range.push(i);
        }
        if (page - delta > 2) range.unshift('...');
        if (page + delta < totalPages - 1) range.push('...');
        range.unshift(1);
        if (totalPages > 1) range.push(totalPages);

        range.forEach(item => {
            if (item === '...') {
                pageBtnsHtml += `<span class="px-1 text-muted fw-bold">...</span>`;
            } else {
                pageBtnsHtml += addPageBtn(item, item, item === page, false);
            }
        });

        // Nút Sau
        pageBtnsHtml += addPageBtn(page + 1, '<i class="fa-solid fa-chevron-right"></i>', false, page === totalPages);

        pagContainer.html(`
            <small class="text-muted fw-semibold">Hiển thị <b>${startIndex + 1}–${endIndex}</b> / <b>${totalItems}</b></small>
            <div class="d-flex align-items-center gap-1">${pageBtnsHtml}</div>
        `);
    };

    // Cập nhật lại hàm tìm kiếm thông báo để tương thích với phân trang
    window.searchThongBao = function() {
        renderThongBaoPage('HocThuat', 1);
        renderThongBaoPage('RenLuyen', 1);
    };

    // Cập nhật lại hàm Ẩn/Hiện của Admin để vẽ lại đúng số trang
    window.toggleAdminShowHidden = function() {
        window.adminShowHidden = !window.adminShowHidden;
        let btn = $('#btnToggleHiddenPosts');

        if (window.adminShowHidden) {
            $('body').removeClass('hide-hidden-posts');
            btn.html('<i class="fa-solid fa-eye-slash me-1"></i> Ẩn');
            btn.removeClass('btn-secondary text-white').addClass('btn-info text-dark');
        } else {
            $('body').addClass('hide-hidden-posts');
            btn.html('<i class="fa-solid fa-eye me-1"></i> Hiện');
            btn.removeClass('btn-info text-dark').addClass('btn-secondary text-white');
        }
        renderThongBaoPage('HocThuat', 1);
        renderThongBaoPage('RenLuyen', 1);
    };

    let detailHtml = `
    <div id="tbDetailContainer" class="d-none">
        <div class="tb-detail-box shadow-sm">
            <div class="tb-header-blue" style="cursor: pointer;" onclick="backToThongBaoList()">
                <i class="fa-solid fa-arrow-left me-2"></i> Trở lại <span class="mx-2">|</span> <i class="fa-solid fa-globe me-2"></i> Tin tức - Thông báo chi tiết
            </div>
            <div class="tb-detail-body" id="tbDetailContent"></div>
        </div>
    </div>`;

                if (!window.tbDetailFunctionsInjected) {
                    window.viewThongBaoDetail = function(index) {
                        let data = window.thongBaoData[index];
                        if(!data) return;
                        if (typeof window.setDetailedView === 'function') {
        window.setDetailedView("Thông báo - " + data.c2); // data.c2 là Tiêu đề
    }
                        // Cập nhật đường dẫn thanh địa chỉ tự động mà KHÔNG làm tải lại trang
                        let currentCode = data.tbCode || "";
                        if (currentCode) {
                            let newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname + '?tb=' + currentCode;
                            window.history.pushState({ path: newUrl }, '', newUrl);
                        }

                        let dateDisplay = `<span class="tb-date-text"><i class="fa-regular fa-calendar text-primary"></i> Ngày đăng: ${data.c4 || 'Gần đây'}</span>`;
                        if (data.c5) dateDisplay += `<span class="tb-date-text"><i class="fa-solid fa-clock-rotate-left text-success"></i> Ngày cập nhật: ${data.c5}</span>`;

                        let linkHtml = data.c6 ? `<div class="mt-4"><a href="${data.c6}" target="_blank" class="btn fw-bold text-white shadow-sm px-4" style="background: #0f4c81; border-radius: 8px;"><i class="fa-solid fa-link me-2"></i>Truy cập liên kết đính kèm</a></div>` : '';
                        let noteHtml = data.c7 ? `<div class="mt-4 p-3 border-start border-4 border-warning rounded text-dark" style="background: #fffbeb;"><strong><i class="fa-solid fa-paperclip me-1"></i> Ghi chú:</strong> ${data.c7}</div>` : '';
                       let detailDeadlineTime = data.deadlineTime;
                        let detailCountdownHtml = '';
                        if (detailDeadlineTime) {
                            detailCountdownHtml = `
                            <div class="tb-countdown" data-deadline="${detailDeadlineTime}" style="font-size: 14px; padding: 6px 14px; border-width: 2px;">
                                <i class="fa-solid fa-spinner fa-spin"></i> Đang tính toán...
                            </div>`;
                        }

                        let processedContent = data.c3;
                        if (!/(<p>|<table>|<br>|<br\s*\/?>)/i.test(processedContent)) {
                            processedContent = processedContent.replace(/\n/g, '<br>');
                        }

                        processedContent = processedContent.replace(/(\[IMG(?:=.*?)?\].*?\[\/IMG\])|(https?:\/\/[^\s<]+)/gi, function(match, isImg, isUrl) {
                            if (isImg) return isImg;
                            if (isUrl) {
                                let cleanUrl = isUrl.replace(/[.,;!?]+$/, ''); 
                                let trailing = isUrl.slice(cleanUrl.length);
                                return `<a href="${cleanUrl}" target="_blank" style="color: #0284c7; text-decoration: underline; font-weight: 600;">${cleanUrl}</a>${trailing}`;
                            }
                            return match;
                        });

                        processedContent = processedContent.replace(/\[IMG=(.*?)\](.*?)\[\/IMG\]/gi, '<div class="text-center my-3"><a href="$2" target="_blank" title="Bấm để xem ảnh gốc"><img src="$2" style="width: $1; max-width: 100%; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); object-fit: contain;"></a></div>');
                        processedContent = processedContent.replace(/\[IMG\](.*?)\[\/IMG\]/gi, '<div class="text-center my-3"><a href="$1" target="_blank" title="Bấm để xem ảnh gốc"><img src="$1" style="max-width: 100%; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);"></a></div>');

                        let fullShareUrl = window.location.href;

                        let hiddenNoticeBadge = data.isHidden ? `<span class="badge bg-secondary ms-2" style="font-size: 12px;"></span>` : '';
// XỬ LÝ NÚT TRỞ LẠI: NẾU LÀ KHÁCH THÌ ẨN LUÔN NÚT TRỞ LẠI VÀ CHỈ HIỂN THỊ TIÊU ĐỀ
    // XỬ LÝ NÚT TÊN THANH HEADER CHO KHÁCH VÀ SINH VIÊN
   // XỬ LÝ NÚT TRỞ LẠI CHO KHÁCH VÀ SINH VIÊN
let backButtonHtml = '';
if (!currentUser || currentUser.isGuest) {
    // Khách: Chỉ hiện thanh tiêu đề + nút Đăng nhập (KHÔNG CÓ nút Trở lại)
    backButtonHtml = `
        <div class="tb-header-blue d-flex justify-content-between align-items-center" style="cursor: default;">
            <span><i class="fa-solid fa-globe me-2"></i> Thông báo hệ thống</span>
            <button class="btn btn-sm btn-light text-primary fw-bold px-3" style="border-radius: 20px;" onclick="window.location.href='login.html'">
                <i class="fa-solid fa-right-to-bracket me-1"></i> Đăng nhập
            </button>
        </div>
    `;
} else {
    // Sinh viên / Admin: Hiển thị nút Trở lại như cũ
    backButtonHtml = `
        <div class="tb-header-blue" style="cursor: pointer;" onclick="backToThongBaoList()">
            <i class="fa-solid fa-arrow-left me-2"></i> Trở lại <span class="mx-2">|</span> <i class="fa-solid fa-globe me-2"></i> Tin tức - Thông báo chi tiết
        </div>
    `;
}
                      // Bổ sung xử lý nháy đơn/nháy kép cho tiêu đề để tránh lỗi JavaScript khi truyền vào onclick

// Thay các ký tự nháy để tránh lỗi chuỗi
let safeTbTitle = data.c2.replace(/'/g, "\\'").replace(/"/g, "&quot;");

let html = `
<div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
    <div class="tb-detail-title-small" style="font-size: 22px; font-weight: bold;">
        [${currentCode}] ${data.c2} ${hiddenNoticeBadge}
    </div>
</div>
<!-- Thêm class w-100 để thanh ngang kéo dài hết màn hình -->
<div class="tb-detail-dates mb-2 d-flex align-items-center flex-wrap gap-3 w-100" style="font-size: 15px; padding-bottom: 8px; border-bottom: none;">
    ${dateDisplay}
    ${detailCountdownHtml}
    ${data.posterHtml || ''} <!-- Nhúng thẻ người đăng vào đây -->
</div>
<div class="tb-detail-main-content" style="font-size: 16px; font-weight: normal; line-height: 1.6; border-top: 2px solid #f3f4f6; padding-top: 16px;">
    ${processedContent}
</div>
${linkHtml}
${noteHtml}

<!-- BẮT ĐẦU: KHUNG BÌNH LUẬN VÀ LỊCH SỬ -->
<div class="mt-5 pt-4 border-top">
    

    <!-- Khung nhập bình luận mới -->
    <div class="bg-light p-3 rounded border border-primary-subtle">
        <textarea id="txtThongBaoComment" class="form-control mb-3 border-primary-subtle" rows="3" placeholder="Nhập câu hỏi hoặc bình luận của bạn về sự kiện/thông báo này..."></textarea>
        <div class="d-flex justify-content-end">
            <button class="btn text-white fw-bold px-4" onclick="submitThongBaoComment('${currentCode}', '${safeTbTitle}')" id="btnSubmitTBComment" style="background: #0f4c81; border:none; border-radius: 8px;">
                <i class="fa-solid fa-paper-plane me-2"></i>Gửi bình luận
            </button>
        </div>
    </div>
<br>
    <h6 class="fw-bold text-primary mb-3"><i class="fa-solid fa-comments me-2"></i>Bình luận & Thắc mắc về thông báo này</h6>
    
    <!-- Lịch sử bình luận -->
    <div id="tbCommentHistory" class="mb-4">
        <div class="text-center text-muted small py-3 bg-white rounded border"><i class="fa-solid fa-spinner fa-spin"></i> Đang tải lịch sử bình luận...</div>
    </div>
</div>
<!-- KẾT THÚC: KHUNG BÌNH LUẬN VÀ LỊCH SỬ -->
`;

$('#tbDetailContent').html(html);
$('#tbMainView').addClass('d-none');
$('#tbDetailContainer').removeClass('d-none');
window.scrollTo({ top: 0, behavior: 'smooth' });
applyKaTeX('tbDetailContent');

// CHÈN DÒNG NÀY VÀO SAU KHI HTML ĐÃ RENDER ĐỂ LẤY LỊCH SỬ BÌNH LUẬN
loadThongBaoComments(currentCode);
                    };

                    // HÀM TRỞ LẠI -> TỰ ĐỘNG XOÁ BỎ THAM SỐ ?tb= TRÊN BIA ĐỊA CHỈ
                  // HÀM TRỞ LẠI -> TỰ ĐỘNG XOÁ BỎ THAM SỐ ?tb= TRÊN BIA ĐỊA CHỈ
                   window.backToThongBaoList = function() {
                        // Bảo mật: Khách bấm lệnh này sẽ báo lỗi ngay
                        if (currentUser && currentUser.isGuest) {
                            alert("Chế độ Khách không thể xem danh sách Thông báo tổng. Vui lòng đăng nhập!");
                            return; 
                        }

                        $('#tbDetailContainer').addClass('d-none');
                        $('#tbMainView').removeClass('d-none').attr('style', ''); // Xóa lệnh ẩn ép buộc để hiện lại bảng
			if (typeof window.setDetailedView === 'function') window.setDetailedView("Thông báo");
                        resetUrlToDefault();
                    };
// 1. Hàm Gửi bình luận
window.submitThongBaoComment = function(tbCode, tbTitle) {
    let mssvValue = currentUser ? currentUser.mssv : "Khách";
    if (mssvValue === "Khách") {
        alert("Vui lòng đăng nhập Sinh viên để có thể bình luận!");
        return;
    }

    let commentText = $('#txtThongBaoComment').val().trim();
    if (!commentText) {
        alert("Vui lòng nhập nội dung bình luận!");
        $('#txtThongBaoComment').focus();
        return;
    }

    // ĐỊNH DẠNG THEO Ý BẠN: Tên thông báo in đậm -> Xuống 2 dòng -> Nội dung sinh viên gõ
    let topic = "Sự kiện";
    let qText = `<strong>Thông báo [${tbCode}]: ${tbTitle}</strong>\n\n${commentText}`;
    
    let finalPayload = `<span class="badge mb-2 shadow-sm" style="background-color: #f1f5f9; color: #475569; font-size: 12.5px; border: 1px solid #e2e8f0;"><i class="fa-solid fa-tag me-1" style="color: #0f4c81;"></i> ${topic}</span>\n\n${qText}`;

    let btn = $('#btnSubmitTBComment');
    let originalHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i> Đang gửi...').prop('disabled', true);

    postToGAS({ action: "submitQuestion", mssv: mssvValue, question: finalPayload }, function(response) {
        alert("Đã gửi bình luận thành công!");
        $('#txtThongBaoComment').val('');
        btn.html(originalHtml).prop('disabled', false);
        
        // Cập nhật lại lịch sử hiển thị
        loadThongBaoComments(tbCode);
        
        // Tải ngầm lại data Q&A để cập nhật thông báo badge nếu cần
        if (typeof loadQAData === 'function') loadQAData();
        if (typeof checkNewQA === 'function') checkNewQA();
    }, function() {
        alert("Lỗi kết nối máy chủ! Vui lòng thử lại sau.");
        btn.html(originalHtml).prop('disabled', false);
    });
};

// Hàm Tải lịch sử bình luận tương ứng với thông báo (Đã mở khóa Avatar toàn hệ thống)
window.loadThongBaoComments = function(tbCode) {
    let container = $('#tbCommentHistory');
    container.html('<div class="text-center text-muted small py-4 bg-white rounded border border-primary-subtle"><i class="fa-solid fa-spinner fa-spin fs-4 mb-2"></i><br>Đang tải bình luận...</div>');
    
    // 1. TẢI TỪ ĐIỂN USERS (CHO TẤT CẢ MỌI NGƯỜI ĐỂ LẤY AVATAR)
    let userMapPromise = new Promise((resolve) => {
        if (!window.allUsersMap) {
            $.ajax({
                url: SCRIPT_URL + "?action=getAllUsers",
                method: "GET",
                dataType: "json",
                success: function(users) {
                    window.allUsersMap = {};
                    users.forEach(u => { 
                        let cleanMssv = u.mssv.replace(/\./g, "");
                        window.allUsersMap[u.mssv] = u; // Lưu nguyên Object để lấy avatar
                        window.allUsersMap[cleanMssv] = u;
                    });
                    resolve();
                },
                error: () => resolve()
            });
        } else {
            resolve();
        }
    });

    userMapPromise.then(() => {
        $.ajax({ 
            url: SCRIPT_URL + "?action=getQAData", 
            method: "GET", 
            dataType: "json", 
            success: function(data) {
                if (!data || data.length === 0) {
                    container.html('<div class="text-center text-muted small py-4 bg-light rounded border border-primary-subtle" style="border-style: dashed !important;"><i class="fa-regular fa-comments fs-3 mb-2 opacity-50"></i><br>Chưa có bình luận nào cho thông báo này.<br>Bạn hãy là người đầu tiên nhé!</div>');
                    return;
                }
                
                let html = '';
                let commentCount = 0;
                
                let activeUser = JSON.parse(localStorage.getItem('currentUser')) || null;
                let isSystemAdmin = activeUser && (activeUser.mssv === "51.01.108.008" || activeUser.mssv === "5101108008");
                
                data.forEach(row => {
                    let rawQuestion = row[2] || '';
                    if (rawQuestion.includes(`[${tbCode}]`)) {
                        commentCount++;
                        let time = row[0] || ''; 
                        let rawMssv = String(row[1] || '').trim().replace(/[-|]/g, ''); 
                        let cleanRawMssv = rawMssv.replace(/\./g, ""); 
                        let displayMssv = maskMSSV(rawMssv); 
                        
                        let authorNameForAvatar = "S";

                        if (isSystemAdmin) {
                            let userObj = window.allUsersMap ? window.allUsersMap[rawMssv] : null;
                            let fullName = userObj ? userObj.name : null;
                            if (fullName) authorNameForAvatar = getNaturalShortName(fullName);
                            displayMssv = fullName ? `${rawMssv} -${authorNameForAvatar}` : rawMssv;
                        } else if (activeUser && activeUser.mssv) {
                            let myCleanMssv = activeUser.mssv.replace(/\./g, "");
                            if (myCleanMssv === cleanRawMssv) {
                                authorNameForAvatar = getNaturalShortName(activeUser.name);
                                displayMssv = `${rawMssv} -${authorNameForAvatar} <span class="badge bg-success ms-1" style="font-size: 10px;">Bạn</span>`;
                            } else if (window.allUsersMap && window.allUsersMap[cleanRawMssv]) {
                                authorNameForAvatar = getNaturalShortName(window.allUsersMap[cleanRawMssv].name);
                            }
                        } else if (window.allUsersMap && window.allUsersMap[cleanRawMssv]) {
                            authorNameForAvatar = getNaturalShortName(window.allUsersMap[cleanRawMssv].name);
                        }

                        let badgeRegex = /(<span class="badge[^>]*>.*?<\/span>)\s*/;
                        rawQuestion = rawQuestion.replace(badgeRegex, ''); 
                        rawQuestion = rawQuestion.replace(/<strong>Thông báo.*?<\/strong>\s*/i, '').trim();
                        let questionFormatted = window.safeFormatTextQA(rawQuestion);
                        
                        let answer = row[3] || ''; 
                        let rowIndex = row[6];
                        
                        // XỬ LÝ AVATAR TỐI ƯU CHO SINH VIÊN CÙNG XEM NHAU
                        let avatarHtml = '';
                        let userAvatar = "";

                        if (activeUser && activeUser.mssv && activeUser.mssv.replace(/\./g, "") === cleanRawMssv) {
                            userAvatar = activeUser.avatar || "";
                        } else if (window.allUsersMap && typeof window.allUsersMap[cleanRawMssv] === 'object' && window.allUsersMap[cleanRawMssv].avatar) {
                            userAvatar = window.allUsersMap[cleanRawMssv].avatar;
                        }

                        if (userAvatar && userAvatar.trim() !== '') {
                            let cleanUrl = userAvatar.trim();
                            if (cleanUrl.includes("drive.google.com/file/d/")) {
                                let matchId = cleanUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
                                if (matchId && matchId[1]) cleanUrl = `https://drive.google.com/thumbnail?id=${matchId[1]}&sz=w100`;
                            } else if (cleanUrl.includes("googleusercontent.com")) {
                                cleanUrl = cleanUrl.replace(/=w\d+|-h\d+|-p|-no|-k/g, '').replace(/=s\d+/g, '') + "=w100-h100-p";
                            } else if (cleanUrl.includes("photos.google.com") || cleanUrl.includes("photos.app.goo.gl")) {
                                cleanUrl = `https://wsrv.nl/?url=${encodeURIComponent(cleanUrl)}&w=100&h=100&fit=cover`;
                            }
                            avatarHtml = `<img src="${cleanUrl}" class="rounded-circle me-2 shadow-sm flex-shrink-0 mt-1" style="width: 32px; height: 32px; object-fit: cover; border: 1.5px solid #0f4c81; user-select: none; -webkit-user-drag: none;">`;
                        } else {
                            let firstChar = authorNameForAvatar.charAt(0).toUpperCase();
                            let bgColors = ['#0f4c81', '#10b981', '#e61d4a', '#f59e0b', '#8b5cf6', '#0ea5e9'];
                            let colorIndex = firstChar.charCodeAt(0) % bgColors.length;
                            let selectedColor = bgColors[colorIndex];
                            avatarHtml = `<div class="text-white rounded-circle d-flex align-items-center justify-content-center me-2 shadow-sm flex-shrink-0 mt-1" style="width: 32px; height: 32px; font-size: 15px; font-weight: bold; background-color: ${selectedColor}; user-select: none;">${firstChar}</div>`;
                        }

                        html += `
                        <div class="mb-4" style="border-left: 3px solid #cbd5e1; padding-left: 15px; margin-left: 5px;">
                            <div class="d-flex align-items-center mb-2">
                                ${avatarHtml}
                                <div>
                                    <div class="fw-bold" style="color: #0f4c81; font-size: 14.5px;">SV: ${displayMssv}</div>
                                    <div class="text-muted" style="font-size: 12px;"><i class="fa-regular fa-clock me-1"></i>${time}</div>
                                </div>
                            </div>
                            
                            <div class="bg-white p-3 rounded shadow-sm border border-primary-subtle" style="font-size: 15px; color: #334155; border-radius: 0 12px 12px 12px; font-weight: normal;">
                                ${questionFormatted}
                            </div>`;
                                        
                        if (answer.trim() !== "") {
                            html += `<div class="mt-2 ms-4 ps-3" style="border-left: 2px dashed #93c5fd;">${parseThread(answer, rowIndex)}</div>`; 
                        } else {
                            html += `<div class="mt-2 ms-4 ps-3 text-muted small fst-italic"><i class="fa-solid fa-reply fa-rotate-180 me-2"></i>Đang chờ Admin phản hồi...</div>`;
                        }
                        
                        html += `
                            <div class="mt-2 ms-4 ps-3">
                                <button class="btn btn-sm btn-outline-primary fw-bold mt-2 shadow-sm" onclick="$('#tb-replyBox-${rowIndex}').toggleClass('d-none')">
                                    <i class="fa-solid fa-comment-dots"></i> Phản hồi tiếp
                                </button>
                                
                                <div id="tb-replyBox-${rowIndex}" class="d-none mt-3 p-3 bg-light rounded border border-primary-subtle shadow-sm">
                                    <!-- Thêm bg-transparent -->
<textarea id="tb-txtReply-${rowIndex}" class="form-control mb-2 bg-transparent border-primary-subtle" rows="2" placeholder="Nhập bình luận hoặc ý kiến phản hồi của bạn..."></textarea>
                                    <div class="d-flex gap-2 justify-content-end">
                                        <button class="btn btn-sm btn-light border fw-bold" onclick="$('#tb-replyBox-${rowIndex}').addClass('d-none')">Hủy</button>
                                        <button class="btn btn-sm text-white fw-bold" onclick="sendThongBaoReplyChain(${rowIndex})" id="tb-btnSendReply-${rowIndex}" style="background: #0f4c81; border:none;">
                                            <i class="fa-solid fa-paper-plane me-1"></i> Gửi phản hồi
                                        </button>
                                    </div>
                                </div>`;
                                
                        if (typeof isAdmin !== 'undefined' && isAdmin) { 
                            html += `
                                <div class="mt-3 p-3 rounded bg-white shadow-sm" style="border: 1px dashed var(--accent-red);">
                                    <h6 class="mb-2" style="color: var(--accent-red); font-size: 14px; font-weight: 700;"><i class="fa-solid fa-user-shield"></i> Trả lời vào chuỗi (Admin)</h6>
                                    <textarea id="tb-txtAdminReply-${rowIndex}" class="form-control mb-2" rows="2" placeholder="Nhập trả lời dành cho sinh viên..."></textarea>
                                    <div class="text-end mt-2">
                                        <button class="btn btn-sm text-white fw-bold" style="background: var(--accent-red);" onclick="sendThongBaoAdminReply(${rowIndex})" id="tb-btnAdminSubmit-${rowIndex}">
                                            <i class="fa-solid fa-reply me-1"></i> Đăng câu trả lời
                                        </button>
                                    </div>
                                </div>`; 
                        }
                        
                        html += `</div></div>`; 
                    }
                });
                
                if (commentCount === 0) {
                    html = '<div class="text-center text-muted small py-4 bg-light rounded border border-primary-subtle" style="border-style: dashed !important;"><i class="fa-regular fa-comments fs-3 mb-2 opacity-50"></i><br>Chưa có bình luận nào cho thông báo này.<br>Bạn hãy là người đầu tiên nhé!</div>';
                }
                container.html(html);
                
                if (window.Prism) Prism.highlightAllUnder(document.getElementById('tbCommentHistory'));
                if (typeof applyKaTeX === 'function') applyKaTeX('tbCommentHistory');
            },
            error: function() {
                container.html('<div class="text-danger small text-center py-3 bg-white rounded border"><i class="fa-solid fa-triangle-exclamation"></i> Lỗi tải lịch sử bình luận!</div>');
            }
        });
    });
};
                    window.copyTBLink = function(url) {
                        navigator.clipboard.writeText(url).then(() => {
                            alert("Đã sao chép liên kết thông báo thành công!");
                        });
                    };

                    window.searchThongBao = function() {
                        let keyword = $('#tbSearchInput').val().toLowerCase().trim();
                        $('.tb-list-item').each(function() {
                            let textContent = $(this).text().toLowerCase();
                            if (textContent.includes(keyword)) {
                                $(this).removeClass('d-none');
                            } else {
                                $(this).addClass('d-none');
                            }
                        });

                        ['HocThuat', 'RenLuyen'].forEach(type => {
                            let visibleCount = $(`#tbItems${type} .tb-list-item:not(.d-none)`).length;
                            if (visibleCount === 0 && keyword !== '') {
                                $(`#tbSection${type}`).addClass('d-none');
                            } else {
                                $(`#tbSection${type}`).removeClass('d-none');
                            }
                        });
                    };

                    window.tbDetailFunctionsInjected = true;
                }

               // Tự động kiểm tra trên URL xem có đang mở link chia sẻ không
                let urlParamsTemp = new URLSearchParams(window.location.search);
                // Nếu là Khách HOẶC đang mở link trực tiếp -> Giấu ngay bảng danh sách
                let hideMainClass = ((currentUser && currentUser.isGuest) || urlParamsTemp.get('tb')) ? 'd-none' : '';

                let customViewHtml = `
                <div class="row g-4 mt-2 mb-4">
                    <div class="col-12 ${hideMainClass}" id="tbMainView" ${hideMainClass ? 'style="display: none !important;"' : ''}>
                        ${mainHtml}
                    </div>
                    <div class="col-12">
                        ${detailHtml}
                    </div>
                </div>
                `;

                if ($('#customViewWrapper').length === 0) {
    $('#tableWrapper').before('<div id="customViewWrapper" class="w-100"></div>');
}
$('#customViewWrapper').html(customViewHtml).removeClass('d-none'); // Nhớ xóa class d-none ở đây

// Bật các khu vực lên và đổ dữ liệu HTML vào
// Bật các khu vực lên và đổ dữ liệu HTML vào (Hiển thị dạng lưới Grid chia cột)
if (heThongItemsHtml === '') {
    $('#tbItemsHeThong').addClass('d-none').html('');
} else {
    $('#tbItemsHeThong').removeClass('d-none').html(`<div class="row g-3">${heThongItemsHtml}</div>`);
}
renderThongBaoPage('HocThuat', 1);
renderThongBaoPage('RenLuyen', 1);
renderDeadlinesOnNoticePage();
initNoticePublicChat();
applyKaTeX('customViewWrapper');
$('#loadingStatus').addClass('d-none');
let urlTb = urlParamsTemp.get('tb');
                    if (urlTb) {
                        let cleanTb = urlTb.trim().toUpperCase();
                        let foundIndex = -1;
                        for (let i = 0; i < detailData.length; i++) {
                            if (detailData[i] && detailData[i].tbCode && detailData[i].tbCode.toUpperCase() === cleanTb) {
                                foundIndex = i;
                                break;
                            }
                        }
                        if (foundIndex !== -1) {
                            setTimeout(() => viewThongBaoDetail(foundIndex), 50);
                        } else {
                            $('#tbMainView').removeClass('d-none').attr('style', '');
                            resetUrlToDefault();
                        }
                    }
                    // =====================================
                    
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
        </div>
    </div>`;

    // Sử dụng class tương ứng dựa vào loại thẻ
    let boxClass = isMinigame ? "card-minigame-box" : "card-mockexam-box";
    let titleClass = isMinigame ? "card-minigame-title" : "card-mockexam-title";

    let cardHtml = `
    <div class="position-relative drag-handle-row d-flex flex-column h-100" ${dragAttrTb}>
        ${adminMinigameBtns}
        <a href="javascript:void(0)" onclick="setDetailedView('${trackStr}'); openDocumentViewer('${linkUrl}', '${safeTitle}', '${currentSheetName}', '${stableKey}')" class="${boxClass} flex-grow-1" title="${titleText}" style="margin-bottom: 0;">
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
// KIỂM TRA TRẠNG THÁI BÀI CHỜ DUYỆT (PENDING)
let isPending = /^pending$/i.test(c1) || c1.toLowerCase().includes('pending');
let isRealAdmin = currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008");
let isMyPending = false;

if (currentUser) {
    let pMatch = c2.match(/\[POSTER:(.*?)\|.*?\]/);
    if (pMatch && pMatch[1] === currentUser.mssv) isMyPending = true;
}

// Ẩn bài pending đối với sinh viên khác
if (isPending && !isRealAdmin && !isMyPending) {
    return; 
}

if (isPending) {
    let myPendingBtns = '';
    if (isMyPending) {
        myPendingBtns = `
        <div class="d-flex gap-1 mt-1" onclick="event.stopPropagation();">
            <button type="button" class="btn btn-sm btn-outline-warning py-0 px-2 fw-bold" title="Sửa bài chờ duyệt" onclick="openEditStudentCoursePost(${rowIndex})"><i class="fa-solid fa-pen" style="font-size: 11px;"></i></button>
            <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 fw-bold" title="Xóa bài chờ duyệt" onclick="deleteStudentCoursePost(${rowIndex + 1})"><i class="fa-solid fa-trash" style="font-size: 11px;"></i></button>
        </div>`;
    }
    c1 = `<span class="badge bg-warning text-dark shadow-sm"><i class="fa-solid fa-hourglass-half"></i> Chờ duyệt</span>${myPendingBtns}`;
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

if (isUpdating && !isAdmin) {
    // Trường hợp đang cập nhật
    col2Html = `<span onclick="$('#updatingModal').modal('show'); event.stopPropagation();" style="cursor: pointer; color: #0f4c81; font-weight: 700; text-decoration: none;" title="Đang cập nhật">${lessonIcon}${col2Html || "Đang cập nhật"}</span>`;
} else if (isMinigamePrompt || isLoadMinigame) {
    // TRƯỜNG HỢP MỚI: Nếu chứa từ khóa "hãy làm đề", "minigame" HOẶC có tag [MINIGAME]
    col2Html = `<span onclick="window.scrollTo({ top: 0, behavior: 'smooth' }); $('#collapseMinigames').collapse('show'); event.stopPropagation();" style="cursor: pointer; color: #ef4444; font-weight: 700; text-decoration: none;" title="Nhấn để về đầu trang và mở khung Minigame"><i class="fa-solid fa-gamepad me-2" style="color: #ef4444; font-size: 16px;"></i>${col2Html}</span>`;
} else if (isLoadWeb) {
    // LOAD_WEB: Chèn trực tiếp và phóng to full màn hình ẩn sidebar
    col2Html = `<span onclick="openDirectWeb('${webFileUrl}', '${safeTitle}', '${currentSheetName}', '${stableKey}'); event.stopPropagation();" style="cursor: pointer; color: #0f4c81; font-weight: 700; text-decoration: none;" title="Xem trực tiếp full màn hình">${lessonIcon}${col2Html || "Xem trực tiếp"}</span>`;
} else if (isLoadIframe) {
    // LOAD_IFRAME: Mở bảng Modal Iframe chuẩn y như ảnh mẫu của bạn
    col2Html = `<span onclick="setDetailedView('${safeTrackStr}'); openDocumentViewer('${iframeFileUrl}', '${safeTitle}', '${currentSheetName}', '${stableKey}'); event.stopPropagation();" style="cursor: pointer; color: #0f4c81; font-weight: 700; text-decoration: none;" title="Xem bằng Iframe">${lessonIcon}${col2Html || "Xem Iframe"}</span>`;
} else if (isLinkOnly) {
    // CỘT 3 CHỈ CHỨA LINK -> Mở File Drive/PDF như cũ
    col2Html = `<span onclick="setDetailedView('${safeTrackStr}'); openDocumentViewer('${safeUrl}', '${safeTitle}', '${currentSheetName}', '${stableKey}'); event.stopPropagation();" style="cursor: pointer; color: #0f4c81; font-weight: 700; text-decoration: none;" title="Nhấn để xem tài liệu trực tiếp">${lessonIcon}${col2Html || "Xem tài liệu"}</span>`;
} else if (c3.trim() !== '') {
    // CỘT 3 CÓ CHỨA NỘI DUNG/LATEX -> Bật Modal Xem Chi Tiết (Thêm ID btnQA_ để đồng bộ với nút Q&A trong sidebar)
    col2Html = `<span onclick="setDetailedView('${safeTrackStr}'); openLatexContentViewer(${rowIndex}); event.stopPropagation();" style="cursor: pointer; color: #0f4c81; font-weight: 700; text-decoration: none;" title="Nhấn để xem nội dung chi tiết">${lessonIcon}${col2Html || "Xem chi tiết"}</span>`;
} else {
    // TRỐNG HOÀN TOÀN -> Chỉ hiện chữ bình thường không click được
    col2Html = `<span style="color: #0f4c81; font-weight: 700;">${lessonIcon}${col2Html}</span>`;
}
// --- KẾT THÚC CỘT 2 ---
                    // Gói Tên bài học và Ngày tháng vào chung 1 khối (Hiển thị dọc)
                    // margin-left: 24px để hàng ngày tháng dịch vào chuẩn tỉ lệ thẳng hàng chữ tiêu đề bài học
if (posterHtml) {
    dateInfoHtml += posterHtml;
}
                   let finalCol2 = (dateInfoHtml || posterHtml)
? `<div class="d-flex flex-column align-items-start w-100" style="gap:0;margin:0;padding:0;">
     <div class="d-flex align-items-center w-100">${col2Html} ${chevronHtml}</div>
     <div class="d-flex flex-wrap align-items-center gap-2 mt-1 w-100" style="margin-left:24px;">${dateInfoHtml}</div>
   </div>`
    : `<div class="d-flex align-items-center" style="margin:0;padding:0;">${col2Html} ${chevronHtml}</div>`;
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

// Nhận diện hàng có chữ "Mục tiêu" ở cột STT
let isMucTieu = firstCellText.includes('mụctiêu');

if (isPart || isChapter || isLesson) {
    // 1. Hàng "PHẦN": Ẩn hoàn toàn cả Tiến độ và Ghi chú
    tdProg = '<td></td>';
    tdNote = '<td></td>';
    
} else if (isMucTieu) {
    // 2. Hàng "CHƯƠNG", "BÀI", "MỤC TIÊU": Ẩn Tiến độ, CHỈ HIỆN Ghi chú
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

        // Ghép vào các ô TD hiển thị chính
        bodyHtml += `<td style="font-weight: 600;">${iconPrefix}${c1}</td>`;
        bodyHtml += `<td>${finalCol2}</td>`; 
        
        if (isPart || isChapter || isLesson) {
            // Gộp 4 cột (Ghi chú, Tiến độ, Note, Trao đổi) bằng colspan để tô màu nền phủ kín hàng
            bodyHtml += `<td colspan="4" style="border-left: none;">${col4Html}</td>`;
        } else {
            // Khôi phục bù cột cho các hàng nội dung và Mục tiêu để màu nền không bị hụt
            bodyHtml += `<td>${col4Html}</td>`;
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
                    let isRowPending = /^pending$/i.test(String(row[0] || '').trim());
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


function initGlobalApp() {
    $('.app-container, .mobile-header').css('display', '');
    setTimeout(pingOnlineStatus, 1000); 
    
    // --- BẮT ĐẦU: PING LIÊN TỤC 30 GIÂY BẤT CHẤP CHUYỂN TAB (WEB WORKER) ---
    const workerCode = `
        setInterval(function() {
            self.postMessage('tick');
        }, 15000);
    `;
    const blob = new Blob([workerCode], { type: 'application/javascript' });
    const pingWorker = new Worker(URL.createObjectURL(blob));
    
    pingWorker.onmessage = function() {
        pingOnlineStatus(); // Luôn gọi cập nhật mỗi 30 giây miễn là web còn mở
    };

    // Cập nhật ngay lập tức khi người dùng vừa quay lại tab web
    document.addEventListener("visibilitychange", function() {
        if (!document.hidden) {
            pingOnlineStatus();
        }
    });
    // --- KẾT THÚC ---
    
    setInterval(function() {
        if (!$('#qaSection').hasClass('d-none')) {
            silentCheckNewQA();
        } else {
            checkNewQA(); 
        }
        
        // Cập nhật huy hiệu cho ShareCode cực mượt
        checkNewDatLichGlobal();
    }, 2000);

    // 2. ĐỒNG BỘ TRẠNG THÁI DEADLINE TỪ SERVER VỀ MÁY KHI KHỞI ĐỘNG
    if (currentUser && currentUser.mssv) {
        $.ajax({ 
            url: SCRIPT_URL + "?action=getCompletedDeadlines&mssv=" + currentUser.mssv, 
            method: "GET", 
            dataType: "json", 
            success: function(res) {
                if (res && !res.error) {
                    let dataToSave = typeof res === 'string' ? res : JSON.stringify(res);
                    localStorage.setItem('completed_deadlines_' + currentUser.mssv, dataToSave);
                    
                    // Cập nhật lại UI lập tức nếu người dùng đang mở sẵn tab Lịch học
                    if (!$('#tkbSection').hasClass('d-none')) {
                        renderDeadlines();
                    }
                }
            }
        });
    }
    // --- KẾT THÚC ĐOẠN CẦN CẬP NHẬT/THÊM MỚI ---

    fetchSemesterConfig(); 
    
    // FIX LỖI: Chỉ tự động nạp trang "Thông báo" NẾU trên URL không có link chuyển hướng
    let urlParamsCheck = new URLSearchParams(window.location.search);
    if (!urlParamsCheck.get('view') && !urlParamsCheck.get('course') && !urlParamsCheck.get('tb')) {
        loadDataByHocPhan('Thông báo', document.getElementById('btnNavThongBao')); 
    }

    loadWebLinks();
// Tải ngầm trước 10 tin nhắn chat chung ngay khi mở web
$.ajax({
    url: SCRIPT_URL + "?action=getChatMessages&_=" + Date.now(),
    method: "GET",
    dataType: "json",
    success: function(data) {
        if (Array.isArray(data)) {
            let latestTen = data.slice(-10);
            try { localStorage.setItem('notice_chat_cache', JSON.stringify(latestTen)); } catch (e) {}
            if ($('#noticeChatMessages').length) renderNoticeChatList(latestTen, true);
        }
    }
});
    checkNewQA(); 
	checkNewDatLichGlobal();
    fetchAndRenderCategories();
    renderUserInfo();
fetchLearningDataFromServer(); // Đồng bộ tiến độ bài học về máy
	if (currentUser && currentUser.mssv) {
        $.ajax({
            url: SCRIPT_URL + "?action=getUserProfile&mssv=" + currentUser.mssv,
            method: "GET",
            dataType: "json",
            success: function(res) {
                if (res && res.success) {
                    // --- BẮT ĐẦU KIỂM TRA ÉP BUỘC KHẢO SÁT ---
                    let isAdminAcc = (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008");
                    
                    if (res.isSurveyDone === false && !isAdminAcc) {
                        // Nếu server báo chưa làm (do Admin xóa), thu hồi quyền và đẩy về trang khảo sát ngay lập tức
                        localStorage.removeItem('survey_done_' + currentUser.mssv);
                        window.location.href = "TUD_HK1_2627/khaosat01.html";
                        return; // Ngắt hàm, không render các giao diện khác nữa
                    } else if (res.isSurveyDone === true) {
                        // Khôi phục cờ nếu lỡ bị mất
                        localStorage.setItem('survey_done_' + currentUser.mssv, 'true');
                    }
                    // --- KẾT THÚC KIỂM TRA ---

                    if (res.name) {
                        currentUser.name = res.name;
                    }
                    // Cập nhật lại bộ nhớ đệm nội bộ với dữ liệu mới nhất
                    currentUser.chuyenNganh = res.chuyenNganh;
                    currentUser.khoa = res.khoa;
                    currentUser.khoaHoc = res.khoaHoc;
                    currentUser.nhom = res.nhom;
                    currentUser.avatar = res.avatar;
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                    
                    // Cập nhật lại giao diện (Ảnh, tên, v.v.)
                    renderUserInfo();
                    if (typeof updateAvatarDisplay === 'function') {
                        updateAvatarDisplay(currentUser.avatar);
                    }
                }
            }
        });
    }
    fetchAndRenderDeadlinesForNotice();
    if (currentUser && currentUser.mssv === "51.01.108.008") {
        $('#adminDatabaseLink').removeClass('d-none');
    } else {
        $('#adminDatabaseLink').addClass('d-none');
    }
}
if (localStorage.getItem('isAdmin') === 'true') {
    // Ràng buộc thêm: Phải đúng MSSV của Admin mới cấp quyền
    if (currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008")) {
        isAdmin = true;
        $('#btnAdminLoginToggle').html('<i class="fa-solid fa-unlock text-danger" style="font-size: 16px; width: 20px; text-align: center;"></i> Đăng xuất Admin').css('color', 'var(--accent-red)');
        $('#btnManageCategories').removeClass('d-none');
        renderSidebarCategories();
        $('#adminDatabaseLink').removeClass('d-none');
    } else {
        // Thu hồi quyền và xóa key giả mạo nếu sinh viên cố tình gõ lệnh F12
        isAdmin = false;
        localStorage.removeItem('isAdmin');
    }
}
$(document).ready(function() {
    // Lấy dữ liệu từ localStorage
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    
    if (currentUser && !currentUser.isGuest) {
        let isSurveyDone = localStorage.getItem('survey_done_' + currentUser.mssv);
        let isAdminAcc = (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008");
        
        if (!isSurveyDone && !isAdminAcc) {
            // TẠO CHỐT CHẶN NGẦM: Tận dụng màn hình Loading gốc của web, không vẽ thêm gì cả
            $.ajax({
                url: SCRIPT_URL + "?action=getUserProfile&mssv=" + currentUser.mssv,
                method: "GET",
                dataType: "json",
                success: function(res) {
                    if (res && res.success && res.isSurveyDone) {
                        // Nếu Google Sheets xác nhận ĐÃ LÀM -> Lưu vào máy
                        localStorage.setItem('survey_done_' + currentUser.mssv, 'true');
                        // CHẠY THẲNG VÀO WEB, KHÔNG RELOAD TRANG NỮA ĐỂ TẠO CẢM GIÁC SIÊU MƯỢT
                        initGlobalApp(); 
                    } else {
                        // Nếu CHƯA LÀM -> Đá sang form khảo sát
                        window.location.href = "TUD_HK1_2627/khaosat01.html";
                    }
                },
                error: function() {
                    window.location.href = "TUD_HK1_2627/khaosat01.html";
                }
            });
            return; // Chặn đứng việc load trang chính để chờ kết quả
        }
    }
    
    if (currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008")) {
        isAdmin = false;
        localStorage.setItem('isAdmin', 'false');
        
        $('#btnAdminLoginToggle').html('<i class="fa-solid fa-unlock text-danger" style="font-size: 16px; width: 20px; text-align: center;"></i> Dành cho bản quản trị').css('color', 'var(--accent-red)');
        $('#btnManageCategories').removeClass('d-none');
        $('#adminDatabaseLink').removeClass('d-none');
        $('#btnAdminManageUsers').removeClass('d-none').addClass('d-flex');
        $('#btnAdminMasterTkb').removeClass('d-none').addClass('d-flex');
    }
    
    if (!currentUser) {
        currentUser = {
            mssv: "Khách",
            name: "Khách",
            isGuest: true
        };

        if (window.location.pathname.includes("webduphong")) {
            let modalEl = document.getElementById('userAuthModal');
            if (modalEl) {
                let authModal = new bootstrap.Modal(modalEl);
                authModal.show();
                if (typeof renderSavedAccounts === 'function') renderSavedAccounts();
            }
        } 
        
        initGlobalApp();
    } else { 
        initGlobalApp(); 
    }
});

renderUserInfo

// ==========================================
// TÍNH NĂNG TÍNH ĐIỂM GPA (BẢN CHUẨN CUỐI CÙNG)
// ==========================================
let myGPADataset = JSON.parse(localStorage.getItem('myGPADataset')) || [];
function loadGPAView() {
	/* if (!isAdmin) {
        // Cập nhật nội dung câu chữ vào Bảng Modal #updatingModal có sẵn trong HTML
       $('#updatingModal .modal-body').html(`
            <div class="mb-3">
                <i class="fa-solid fa-calculator" style="font-size: 50px; color: #0f4c81;"></i>
            </div>
            <h5 class="fw-bold mb-2" style="color: #0f4c81;">Tính năng đang được cập nhật!</h5>
            <p class="text-muted mb-4" style="font-size: 14.5px;">Dữ liệu bảng tính điểm <b>GPA Tích lũy</b> đang trong quá trình đồng bộ và hoàn thiện. Bạn vui lòng quay lại sau nhé!</p>
            <button type="button" class="btn fw-bold px-4 py-2 text-white" style="background-color: #0f4c81; border-radius: 50px; box-shadow: 0 4px 10px rgba(15, 76, 129, 0.2);" data-bs-dismiss="modal">Đã rõ</button>
        `);
        
        // Bật Bảng Cửa Sổ Modal nổi lên chính giữa màn hình
        $('#updatingModal').modal('show');
        
        // Trả URL về mặc định (không thêm ?view=gpa)
        if (typeof resetUrlToDefault === 'function') {
            resetUrlToDefault();
        }

        // Đóng Sidebar nếu đang dùng điện thoại
        if (window.innerWidth < 992 && typeof sidebar !== 'undefined' && sidebar) {
            sidebar.classList.remove('show');
            if (typeof overlay !== 'undefined' && overlay) overlay.classList.remove('show');
        }

        return; // DỪNG HOÀN TOÀN: Sinh viên ở nguyên trang hiện tại, không mở trang GPA
    } */  // (Vô hiệu hóa tính năng Đang cập nhật của Kết quả học tập
    document.title = "Tính điểm GPA | APMA K51 HCMUE";
    resetNavActive(); 
    $('#btnNavGPA').addClass('active'); 
    $('#gpaSection').removeClass('d-none');
    
    updateSystemUrl('view', 'gpa'); // Đổi URL thành ?view=gpa
    if(window.innerWidth < 992) { sidebar.classList.remove('show'); overlay.classList.remove('show'); }    
    if (currentUser) {
        $('#gpaCourseList').html('<div class="text-center text-muted py-5"><i class="fa-solid fa-spinner fa-spin fs-2 mb-2"></i><br>Đang đồng bộ dữ liệu điểm và cấu hình...</div>');
        
        // 1. Gọi lấy cấu hình Song ngành từ Server trước
        $.ajax({
            url: SCRIPT_URL + "?action=getGPAConfig&mssv=" + currentUser.mssv,
            method: "GET", 
            dataType: "json",
            success: function(configRes) {
				
                if (configRes && configRes !== "") {
                    try {
                        let parsedConfig = typeof configRes === 'string' ? JSON.parse(configRes) : configRes;
                        // Chỉ cập nhật nếu có dữ liệu hợp lệ
                        if (parsedConfig && parsedConfig.name1) {
                            gpaConfig = parsedConfig;
                            localStorage.setItem('gpaConfig', JSON.stringify(gpaConfig));
                        }
                    } catch(e) { console.error("Lỗi đọc cấu hình GPA:", e); }
                }
            },
            complete: function() {
              // 2. Sau khi đã cập nhật cấu hình xong, tiến hành tải danh sách môn học
$.ajax({
    url: SCRIPT_URL + "?action=getGPAUser&mssv=" + currentUser.mssv,
    method: "GET", dataType: "json",
    success: function(res) {
        try {
            myGPADataset = typeof res === 'string' ? JSON.parse(res) : res;
            if(!Array.isArray(myGPADataset)) myGPADataset = [];
        } catch(e) { myGPADataset = []; }
        window.isGpaDataLoaded = true; // MỞ KHÓA BẢO VỆ
        renderGPAList(false); 
        autoSyncTkbToGpa(); // GỌI ĐỒNG BỘ
    },
    error: function() {
        myGPADataset = JSON.parse(localStorage.getItem('myGPADataset_' + currentUser.mssv)) || [];
        window.isGpaDataLoaded = true; // MỞ KHÓA BẢO VỆ
        renderGPAList(false);
        autoSyncTkbToGpa(); // GỌI ĐỒNG BỘ
    }
});
            }
        });
    } else {
        myGPADataset = JSON.parse(localStorage.getItem('myGPADataset_guest')) || [];
        renderGPAList(false);
    }
}
const originalResetNav = resetNavActive;
resetNavActive = function() {
	window.userDetailedView = "";
    originalResetNav();
    $('#btnNavGPA').removeClass('active');
    $('#gpaSection').addClass('d-none');
};

function convertGradeToSystem(score10, type) {
    // Bước 1: Khử sai số dấu phẩy động của JS (VD: 5.449999999999999 -> 5.45)
    let cleanScore = Number(Math.round(score10 + 'e3') + 'e-3');
    
    // Bước 2: Làm tròn chuẩn xác đến 1 chữ số thập phân (VD: 5.45 -> 5.5, 5.44 -> 5.4)
    let roundedScore = Number(Math.round(cleanScore + 'e1') + 'e-1');
    
    let scale4 = 0, letter = "F";
    if (roundedScore >= 8.5) { scale4 = 4.0; letter = "A"; }
    else if (roundedScore >= 7.8) { scale4 = 3.5; letter = "B+"; }
    else if (roundedScore >= 7.0) { scale4 = 3.0; letter = "B"; }
    else if (roundedScore >= 6.3) { scale4 = 2.5; letter = "C+"; }
    else if (roundedScore >= 5.5) { scale4 = 2.0; letter = "C"; }
    else if (roundedScore >= 4.8) { scale4 = 1.5; letter = "D+"; }
    else if (roundedScore >= 4.0) { scale4 = 1.0; letter = "D"; }
    else if (roundedScore >= 3.0) { scale4 = 0.0; letter = "F+"; }
    else { scale4 = 0.0; letter = "F"; }

    let t = type || ''; 
    let passed = false;
    
    // Xét điều kiện qua môn
    if (t.startsWith('cn_') || t === 'chuyen_nganh') {
        passed = roundedScore >= 5.5; 
    } else if (t.startsWith('mc_') || t === 'mon_chung') {
        passed = roundedScore >= 4.0; 
    } else if (t.startsWith('gdtc_') || t === 'ngoai_le') {
        passed = roundedScore >= 5.0; 
    } else {
        passed = roundedScore >= 4.0; 
    }

    return { scale4, letter, passed, roundedScore };
}
// 1. HÀM TÍNH TOÁN ĐIỂM SỐ ĐỘC LẬP
function computeStatsForDataset(dataset) {
    let totalAttemptedCredits = 0; 
    let totalAccumulatedCredits = 0; 
    let totalScore4 = 0;
    let totalScore10 = 0;

    dataset.forEach(course => {
        let bestAttempt = 1; 
        let maxScore4 = -1; 
        let maxScore10 = -1; 
        let bestConv = null;

        for(let i = 1; i <= 3; i++) {
            let hasAllScores = true; 
            let currentScore10 = 0;
            let hasAnyColumn = course.columns.length > 0;

            course.columns.forEach(col => {
                let val = parseFloat(col['score' + i]);
                let percentVal = parseFloat(col['percent' + i]);
                if (isNaN(percentVal)) {
                    percentVal = parseFloat(col.percent) || 0;
                }

                if(isNaN(val) || col['score' + i] === '') { 
                    hasAllScores = false; 
                } else {
                    // Nhân 10000 thay vì chia 100 để không sinh ra chuỗi float ảo
                    currentScore10 += (val * 10) * (percentVal * 10) / 10000;
                }
            });

            if(hasAllScores && hasAnyColumn) {
                let conv = convertGradeToSystem(currentScore10, course.type);
                if(conv.scale4 > maxScore4 || (conv.scale4 === maxScore4 && conv.roundedScore > maxScore10)) {
                    maxScore4 = conv.scale4; 
                    maxScore10 = conv.roundedScore; 
                    bestConv = conv; 
                    bestAttempt = i;
                }
            }
        }

        if (maxScore10 >= 0) {
            course.finalScore10 = maxScore10.toFixed(1);
            course.finalScore4 = bestConv.scale4.toFixed(1);
            course.letter = bestConv.letter;
            course.passed = bestConv.passed;
        } else {
            course.finalScore10 = "-";
            course.finalScore4 = "-";
            course.letter = "-";
            course.passed = false;
        }
        
        course.bestAttempt = maxScore10 >= 0 ? bestAttempt : 1;
        let creds = parseInt(course.credits) || 0;

        if (course.type !== 'ngoai_le' && !(course.type || '').startsWith('gdtc_')) {
            if (maxScore10 >= 0) { 
                totalAttemptedCredits += creds; 
                
                // Khử sai số tích lũy bằng cách ép tròn 3 chữ số thập phân sau mỗi lần cộng
                totalScore4 = Number(Math.round((totalScore4 + (maxScore4 * creds)) + 'e3') + 'e-3');
                totalScore10 = Number(Math.round((totalScore10 + (maxScore10 * creds)) + 'e3') + 'e-3');
                
                if (course.passed) {
                    totalAccumulatedCredits += creds;
                }
            }
        }
    });

    // Làm tròn 2 chữ số thập phân chuẩn xác cho điểm tổng (VD: 3.145 -> 3.15)
    let gpa4 = "0.00";
    let gpa10 = "0.00";
    if (totalAttemptedCredits > 0) {
        gpa4 = Number(Math.round((totalScore4 / totalAttemptedCredits) + 'e2') + 'e-2').toFixed(2);
        gpa10 = Number(Math.round((totalScore10 / totalAttemptedCredits) + 'e2') + 'e-2').toFixed(2);
    }

    return { gpa4, gpa10, credits: totalAccumulatedCredits };
}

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
// 2. HÀM HIỂN THỊ CÁC Ô CARD THỐNG KÊ LÊN GIAO DIỆN (ĐÃ FIX SONG NGÀNH VÀ THÊM XẾP LOẠI)
function renderGPAStats() {
    let statsContainer = $('#gpaStatsArea');
    
    // Hàm phụ trợ tính Xếp loại Tốt nghiệp
    function getRank(stats) {
        // Nếu chưa có điểm hoặc chưa có tín chỉ nào thì trả về "-" (Chưa xếp loại)
        if (stats.gpa4 === "0.00" && stats.gpa10 === "0.00" && stats.credits === 0) {
            return "-"; 
        }
        
        let score = parseFloat(stats.gpa4);
        if (isNaN(score)) return "-";
        if (score >= 3.6) return "Xuất sắc";
        if (score >= 3.2) return "Giỏi";
        if (score >= 2.5) return "Khá";
        if (score >= 2.0) return "Trung bình";
        if (score >= 1.0) return "Yếu";
        return "Kém";
    }

    // NẾU BẬT SONG NGÀNH VÀ ĐANG XEM TAB "TẤT CẢ" -> HIỂN THỊ CHIA ĐÔI
    if (gpaConfig.isDoubleMajor && currentMajorFilter === 'all') {
        let ds1 = myGPADataset.filter(c => {
            let m = c.majors || ['1'];
            if (c.type === 'mon_chung' || c.type === 'ngoai_le') m = ['1', '2'];
            return m.includes('1');
        });
        
        let ds2 = myGPADataset.filter(c => {
            let m = c.majors || ['1'];
            if (c.type === 'mon_chung' || c.type === 'ngoai_le') m = ['1', '2'];
            return m.includes('2');
        });

        let s1 = computeStatsForDataset(ds1);
        let s2 = computeStatsForDataset(ds2);

        let n1 = gpaConfig.name1;
        let n2 = gpaConfig.name2;

        // Truyền cả object điểm vào hàm getRank
        let rank1 = getRank(s1);
        let rank2 = getRank(s2);

        let html = `
            <div class="col-md-6 col-lg-3">
                <div class="online-card text-center shadow-sm border px-2 py-3 h-100">
                    <h6 class="text-muted fw-bold mb-3">GPA (Hệ 4.0)</h6>
                    <div class="d-flex justify-content-center align-items-center">
                        <div class="w-50 text-center"><h3 class="text-danger fw-bold m-0">${s1.gpa4}</h3><small class="text-muted d-block text-truncate mt-1" style="font-size: 11px;">${n1}</small></div>
                        <div style="width: 1px; height: 35px; background-color: #e2e8f0; margin: 0 10px;"></div>
                        <div class="w-50 text-center"><h3 class="text-danger fw-bold m-0">${s2.gpa4}</h3><small class="text-muted d-block text-truncate mt-1" style="font-size: 11px;">${n2}</small></div>
                    </div>
                </div>
            </div>
            <div class="col-md-6 col-lg-3">
                <div class="online-card text-center shadow-sm border px-2 py-3 h-100">
                    <h6 class="text-muted fw-bold mb-3">Trung bình (Hệ 10)</h6>
                    <div class="d-flex justify-content-center align-items-center">
                        <div class="w-50 text-center"><h3 class="text-primary fw-bold m-0">${s1.gpa10}</h3><small class="text-muted d-block text-truncate mt-1" style="font-size: 11px;">${n1}</small></div>
                        <div style="width: 1px; height: 35px; background-color: #e2e8f0; margin: 0 10px;"></div>
                        <div class="w-50 text-center"><h3 class="text-primary fw-bold m-0">${s2.gpa10}</h3><small class="text-muted d-block text-truncate mt-1" style="font-size: 11px;">${n2}</small></div>
                    </div>
                </div>
            </div>
            <div class="col-md-6 col-lg-3">
                <div class="online-card text-center shadow-sm border px-2 py-3 h-100">
                    <h6 class="text-muted fw-bold mb-3">Tín chỉ (Đã qua)</h6>
                    <div class="d-flex justify-content-center align-items-center">
                        <div class="w-50 text-center"><h3 class="text-success fw-bold m-0">${s1.credits}</h3><small class="text-muted d-block text-truncate mt-1" style="font-size: 11px;">${n1}</small></div>
                        <div style="width: 1px; height: 35px; background-color: #e2e8f0; margin: 0 10px;"></div>
                        <div class="w-50 text-center"><h3 class="text-success fw-bold m-0">${s2.credits}</h3><small class="text-muted d-block text-truncate mt-1" style="font-size: 11px;">${n2}</small></div>
                    </div>
                </div>
            </div>
            <div class="col-md-6 col-lg-3">
                <div class="online-card text-center shadow-sm border px-2 py-3 h-100">
                    <h6 class="text-muted fw-bold mb-3">Xếp loại Tốt nghiệp</h6>
                    <div class="d-flex justify-content-center align-items-center">
                        <div class="w-50 text-center"><h4 class="text-info fw-bold m-0" style="font-size: 20px;">${rank1}</h4><small class="text-muted d-block text-truncate mt-1" style="font-size: 11px;">${n1}</small></div>
                        <div style="width: 1px; height: 35px; background-color: #e2e8f0; margin: 0 10px;"></div>
                        <div class="w-50 text-center"><h4 class="text-info fw-bold m-0" style="font-size: 20px;">${rank2}</h4><small class="text-muted d-block text-truncate mt-1" style="font-size: 11px;">${n2}</small></div>
                    </div>
                </div>
            </div>
        `;
        statsContainer.html(html);
    } else {
        // HIỂN THỊ 1 GIÁ TRỊ (Khi không bật Song ngành hoặc đang click Lọc xem 1 ngành cụ thể)
        let displayDataset = myGPADataset.filter(c => {
            let cMajors = c.majors || ['1']; 
            if (c.type === 'mon_chung' || c.type === 'ngoai_le') cMajors = ['1', '2'];

            if (currentMajorFilter === 'all') return true;
            if (currentMajorFilter === '1') return cMajors.includes('1');
            if (currentMajorFilter === '2') return cMajors.includes('2');
            return true;
        });
        
        let s = computeStatsForDataset(displayDataset);
        let rank = getRank(s); // Truyền đối tượng s vào
        
        let labelSuffix = "";
        if (gpaConfig.isDoubleMajor && currentMajorFilter === '1') labelSuffix = `<br><span class="badge bg-primary mt-2" style="font-size:10px;">${gpaConfig.name1}</span>`;
        if (gpaConfig.isDoubleMajor && currentMajorFilter === '2') labelSuffix = `<br><span class="badge bg-success mt-2" style="font-size:10px;">${gpaConfig.name2}</span>`;

        let html = `
            <div class="col-md-6 col-lg-3">
                <div class="online-card text-center shadow-sm border h-100 d-flex flex-column justify-content-center">
                    <h6 class="text-muted fw-bold mb-2">GPA (Hệ 4.0)</h6>
                    <h2 class="text-danger fw-bold m-0">${s.gpa4}</h2>
                    ${labelSuffix}
                </div>
            </div>
            <div class="col-md-6 col-lg-3">
                <div class="online-card text-center shadow-sm border h-100 d-flex flex-column justify-content-center">
                    <h6 class="text-muted fw-bold mb-2">Trung bình (Hệ 10)</h6>
                    <h2 class="text-primary fw-bold m-0">${s.gpa10}</h2>
                    ${labelSuffix}
                </div>
            </div>
            <div class="col-md-6 col-lg-3">
                <div class="online-card text-center shadow-sm border h-100 d-flex flex-column justify-content-center">
                    <h6 class="text-muted fw-bold mb-2">Tín chỉ tích lũy (Đã qua)</h6>
                    <h2 class="text-success fw-bold m-0">${s.credits}</h2>
                    ${labelSuffix}
                </div>
            </div>
            <div class="col-md-6 col-lg-3">
                <div class="online-card text-center shadow-sm border h-100 d-flex flex-column justify-content-center">
                    <h6 class="text-muted fw-bold mb-2">Xếp loại Tốt nghiệp</h6>
                    <h2 class="text-info fw-bold m-0">${rank}</h2>
                    ${labelSuffix}
                </div>
            </div>
        `;
        statsContainer.html(html);
    }
}
// Cờ khóa bảo vệ dữ liệu (Ngăn ghi đè khi chưa tải xong)
window.isGpaDataLoaded = false;

// 1. Hàm trích xuất mã gốc (VD: "2611COMP101301" -> "COMP1013")
function extractBaseCourseCode(classId) {
    if (!classId) return null;
    let upperClassId = String(classId).toUpperCase();

    // ƯU TIÊN 1: Quét trực tiếp xem chuỗi nhập vào có chứa mã học phần nào trong kho CSDL không
    if (typeof SYSTEM_COURSE_DATABASE !== 'undefined') {
        for (let course of SYSTEM_COURSE_DATABASE) {
            if (course.code && upperClassId.includes(course.code.toUpperCase())) {
                // Chỉ cần trong chuỗi có chứa mã nguyên vẹn không bị tách rời là lấy luôn
                return course.code.toUpperCase();
            }
        }
    }

    // ƯU TIÊN 2: Dự phòng bằng Regex (Bắt 3-4 chữ cái đi liền 3-4 chữ số ở bất kỳ vị trí nào)
    let match = upperClassId.match(/[A-Z]{3,4}\d{3,4}/);
    return match ? match[0] : null;
}
// 2. Hàm Đồng bộ TKB sang Bảng điểm GPA (CHỈ THÊM MỚI, KHÔNG XÓA)
function autoSyncTkbToGpa() {
    // BẢO VỆ 1: Khóa an toàn - Tránh ghi đè khi GPA chưa tải xong từ Server
    if (typeof globalTkbData === 'undefined' || typeof myGPADataset === 'undefined') return;
    if (!window.isGpaDataLoaded) return; 

    let tkbCourseCounts = {};
    
    // Đếm số lần xuất hiện của các mã học phần trong Lịch học
    globalTkbData.forEach(course => {
        let baseCode = extractBaseCourseCode(course.classId);
        if (baseCode) {
            tkbCourseCounts[baseCode] = (tkbCourseCounts[baseCode] || 0) + 1;
        }
    });

    let isGpaChanged = false;

    // BẢO VỆ 2: CHỈ THÊM MỚI HOẶC CẬP NHẬT CỜ LẦN 2, TUYỆT ĐỐI KHÔNG XÓA DỮ LIỆU CŨ ("Tạo 1 lần")
    for (let code in tkbCourseCounts) {
        let count = tkbCourseCounts[code];
        let existingIndex = myGPADataset.findIndex(c => c.code === code);

        if (existingIndex === -1) {
            // Tình huống 1: Chưa có -> Tạo mới hoàn toàn với 2 cột mặc định
            let courseTemplate = SYSTEM_COURSE_DATABASE.find(c => c.code === code);
            if (courseTemplate) {
                let newCourse = {
                    id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
                    code: courseTemplate.code,
                    name: courseTemplate.name,
                    credits: courseTemplate.credits,
                    type: courseTemplate.type,
		namHoc: courseTemplate.namHoc || "",
hocKy: normalizeGpaHocKy(courseTemplate.hocKy || ""),
                    note: courseTemplate.groupNote || "Đồng bộ từ Lịch học",
                    columns: [
                        { name: "Quá trình", percent1: "", score1: "", percent2: "", score2: "", percent3: "", score3: "" },
                        { name: "Cuối kỳ", percent1: "", score1: "", percent2: "", score2: "", percent3: "", score3: "" }
                    ],
                    majors: ['1'],
                    isAutoRetake: count >= 2 
                };
                myGPADataset.push(newCourse);
                isGpaChanged = true;
            }
        } else {
            // Tình huống 2: Đã có -> Tuyệt đối giữ nguyên Dữ liệu, chỉ cập nhật cờ Học cải thiện (nếu trùng TKB 2 lần)
            let currentRetakeStatus = myGPADataset[existingIndex].isAutoRetake;
            if (count >= 2 && !currentRetakeStatus) {
                myGPADataset[existingIndex].isAutoRetake = true;
                isGpaChanged = true;
            } else if (count < 2 && currentRetakeStatus) {
                myGPADataset[existingIndex].isAutoRetake = false;
                isGpaChanged = true;
            }
        }
    }

    // Nếu có môn mới được thêm vào, tự động lưu lên Server và vẽ lại bảng
    if (isGpaChanged) {
        renderGPAList(true); 
    }
}
// 2. Hàm kiểm tra xem sinh viên đã nhập điểm chưa
// 2. Hàm kiểm tra xem sinh viên đã can thiệp vào dữ liệu chưa (Bản nâng cấp)
function hasUserEnteredData(course) {
    if (!course || !course.columns) return false;
    
    // a. Nếu người dùng thêm hoặc xóa bớt cột -> Chắc chắn đã can thiệp
    if (course.columns.length !== 2) return true;

    // Danh sách các tên cột mặc định hệ thống tự tạo
    const defaultNames = ["Quá trình", "Cuối kỳ", "Cột 1", "Cột 2"];
    let isModified = false;

    course.columns.forEach(col => {
        // b. Kiểm tra Tên cột có bị thay đổi không
        if (col.name && !defaultNames.includes(col.name.trim())) {
            isModified = true;
        }

        // c. Kiểm tra đã nhập Tỷ lệ % chưa
        if (col.percent1 !== undefined && col.percent1.toString().trim() !== "") isModified = true;
        if (col.percent2 !== undefined && col.percent2.toString().trim() !== "") isModified = true;
        if (col.percent3 !== undefined && col.percent3.toString().trim() !== "") isModified = true;
        if (col.percent !== undefined && col.percent.toString().trim() !== "") isModified = true; // Dành cho dữ liệu cũ

        // d. Kiểm tra đã nhập Điểm số chưa
        if (col.score1 !== undefined && col.score1.toString().trim() !== "") isModified = true;
        if (col.score2 !== undefined && col.score2.toString().trim() !== "") isModified = true;
        if (col.score3 !== undefined && col.score3.toString().trim() !== "") isModified = true;
    });

    return isModified;
}


// 3. HÀM RENDER TỔNG THỂ (ĐƯỢC GỌI KHI CẬP NHẬT GIAO DIỆN)
function renderGPAList(syncToServer = true) {
    applyGpaConfigUI();
    
    // Lọc danh sách học phần theo tab Ngành đang xem
    let displayDataset = myGPADataset.filter(c => {
        let cMajors = c.majors || ['1']; 
	if (c.type === 'mon_chung' || c.type === 'ngoai_le') {
        cMajors = ['1', '2'];
    }
        if (currentMajorFilter === 'all') return true;
        if (currentMajorFilter === '1') return cMajors.includes('1');
        if (currentMajorFilter === '2') return cMajors.includes('2');
        return true;
    });

    // Tính toán để gán điểm số vào object cho việc vẽ Bảng
    computeStatsForDataset(displayDataset);
    
    // Vẽ lại 3 khung thẻ điểm số trên cùng
    renderGPAStats();
    
    let storageKey = currentUser ? 'myGPADataset_' + currentUser.mssv : 'myGPADataset_guest';
    localStorage.setItem(storageKey, JSON.stringify(myGPADataset));
    
    if (syncToServer && currentUser) {
        postToGAS({ action: "saveGPAUser", mssv: currentUser.mssv, gpaData: JSON.stringify(myGPADataset) }, function(){}, function(){});
    }
    
    if (displayDataset.length === 0) {
        let msg = currentMajorFilter === 'all' 
            ? "Chưa có học phần nào được thêm." 
            : "Chưa có học phần nào thuộc ngành này.";
        $('#gpaCourseList').html(`<div class="text-center text-muted py-5"><i class="fa-solid fa-box-open fs-2 mb-2"></i><br>${msg}</div>`);
        return;
    }

    // (Phần vẽ bảng chi tiết ở dưới giữ nguyên như cũ của bạn)
const groups = [
        { type: 'cn_bb', title: 'Chuyên ngành - Bắt buộc', icon: 'fa-book-open', color: 'primary' },
        { type: 'cn_tc', title: 'Chuyên ngành - Tự chọn', icon: 'fa-book-open', color: 'info' },
        { type: 'mc_bb', title: 'Môn chung - Bắt buộc', icon: 'fa-layer-group', color: 'success' },
        { type: 'mc_tc', title: 'Môn chung - Tự chọn', icon: 'fa-layer-group', color: 'warning' },
        
        // GỘP CHUNG TOÀN BỘ GDTC & GDQP VÀO NĂM MỘT NHÓM
        { 
            type: 'gdtc_group', 
            title: 'Giáo dục Thể chất & Giáo dục Quốc phòng-côAn ninh', 
            icon: 'fa-person-running', 
            color: 'secondary',
            match: (t) => t.startsWith('gdtc_') || t === 'ngoai_le'
        },
        
        // Các mục cũ hệ thống
        { type: 'chuyen_nganh', title: 'Chuyên ngành (Hệ thống cũ)', icon: 'fa-book-open', color: 'primary' },
        { type: 'mon_chung', title: 'Môn chung (Hệ thống cũ)', icon: 'fa-layer-group', color: 'success' }
    ];

let html = '<div class="table-responsive border-0"><table class="gpa-main-table w-100" style="border-collapse: collapse; background: #fff;">';
    let globalIndex = 1;
    
    groups.forEach(group => {
        // Kiểm tra môn thuộc nhóm (hỗ trợ hàm match gộp GDTC)
        let coursesInGroup = displayDataset.filter(c => {
            if (typeof group.match === 'function') {
                return group.match(c.type || '');
            }
            return c.type === group.type;
        });
        
        if (coursesInGroup.length > 0) {
            html += `
                <thead>
                    <tr>
                        <th colspan="9" class="text-start fs-6 border-bottom-0 pb-2 pt-4" style="background-color: #f8fafc !important; color: var(--bs-${group.color}); font-weight: 800; text-transform: uppercase;">
                            <i class="fa-solid ${group.icon} me-2"></i>${group.title}
                        </th>
                    </tr>
                    <tr style="background: #0f4c81; color: white;">
                        <th class="text-center" style="padding: 16px 10px; width: 50px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.1);">STT</th>
                        <th class="text-center" style="padding: 16px 10px; width: 110px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.1);">Mã HP</th>
                        <th class="text-start" style="padding: 16px 10px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.1);">Tên học phần</th>
                        <th class="text-center" style="padding: 16px 10px; width: 70px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.1);">Tín chỉ</th>
                        <th class="text-center" style="padding: 16px 10px; width: 80px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.1);">Hệ 10</th>
                        <th class="text-center" style="padding: 16px 10px; width: 80px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.1);">Hệ 4.0</th>
                        <th class="text-center" style="padding: 16px 10px; width: 90px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.1);">Điểm chữ</th>
                        <th class="text-center" style="padding: 16px 10px; width: 70px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.1);">Đạt</th>
                        <th class="text-center" style="padding: 16px 10px; width: 130px; font-weight: 600;">Thao tác</th>
                    </tr>
                </thead>
                <tbody>
            `;
            
            coursesInGroup.forEach((c) => {
                let statusIcon = c.finalScore10 === "-" 
                    ? '<i class="fa-solid fa-minus text-muted" title="Chưa đủ điểm"></i>' 
                    : (c.passed ? '<i class="fa-solid fa-circle-check text-success fs-5"></i>' : '<i class="fa-solid fa-circle-xmark text-danger fs-5"></i>');
                let letterColor = c.finalScore10 === "-" 
                    ? "text-muted" 
                    : (c.passed ? "text-dark" : "text-danger");
                
             let subRows = '';
c.columns.forEach((col, i) => {
    let p1 = col.percent1 !== undefined ? col.percent1 : (col.percent || 0);
    let p2 = col.percent2 !== undefined ? col.percent2 : (col.percent || 0);
    let p3 = col.percent3 !== undefined ? col.percent3 : (col.percent || 0);

    subRows += `
    <tr style="border-bottom: 1px solid #e2e8f0; background: #fff; height: 60px;">
        <td class="text-center" style="padding: 16px; border-right: 1px solid #e2e8f0; color: #4b5563; font-size: 15px;">${i + 1}</td>
        <td class="text-start" style="padding: 16px; border-right: 1px solid #e2e8f0; color: #1e293b; font-weight: 600; font-size: 15px;">${col.name}</td>
        
        <!-- Cột 3: Trọng số Lần 1 -->
        <td class="text-center" style="padding: 16px; border-right: 1px solid #e2e8f0; color: #4b5563; font-size: 15px;">${p1 > 0 ? p1 + '%' : '-'}</td>
        
        <!-- Cột 4: Điểm Lần 1 -->
        <td class="text-center" style="padding: 16px; border-right: 1px solid #e2e8f0; font-weight: 600; color: #1e293b; font-size: 15px;">${col.score1 || ''}</td>
        
        <!-- Cột 5: Trọng số Lần 2 -->
        <td class="text-center" style="padding: 16px; border-right: 1px solid #e2e8f0; color: #4b5563; font-size: 15px;">${p2 > 0 ? p2 + '%' : '-'}</td>
        
        <!-- Cột 6: Điểm Lần 2 -->
        <td class="text-center" style="padding: 16px; border-right: 1px solid #e2e8f0; font-weight: 600; color: #166534; font-size: 15px;">${col.score2 || ''}</td>
        
        <!-- Cột 7: Trọng số Lần 3 -->
        <td class="text-center" style="padding: 16px; border-right: 1px solid #e2e8f0; color: #4b5563; font-size: 15px;">${p3 > 0 ? p3 + '%' : '-'}</td>
        
        <!-- Cột 8: Điểm Lần 3 -->
        <td class="text-center" style="padding: 16px; font-weight: 600; color: #d97706; font-size: 15px;">${col.score3 || ''}</td>
    </tr>`;
});

                let courseCode = c.code || '-';
                let titleDetail = c.code ? `${c.code} - ${c.name}` : c.name;

                let badgeHtml = '';
                if (gpaConfig.isDoubleMajor && currentMajorFilter === 'all') {
                    let cMajors = c.majors || ['1'];
                                      if (cMajors.includes('1')) badgeHtml += `<span class="badge bg-primary ms-2 shadow-sm" style="font-size: 10px; opacity: 0.9;">${gpaConfig.name1}</span>`;
                    if (cMajors.includes('2')) badgeHtml += `<span class="badge bg-success ms-2 shadow-sm" style="font-size: 10px; opacity: 0.9;">${gpaConfig.name2}</span>`;
                }

               let electiveBadge = ((c.type || '').endsWith('_tc') && c.note) ? `<br><span class="badge bg-info text-dark mt-2 shadow-sm border border-info" style="font-size: 11px;"><i class="fa-solid fa-tag me-1"></i> Nhóm: ${c.note}</span>` : '';

html += `
    <tr class="main-row" data-bs-toggle="collapse" data-bs-target="#detail-${c.id}" onclick="$(this).find('.btn-expand').toggleClass('open')" style="border-bottom: 1px solid #e5e7eb; cursor: pointer; transition: background 0.2s;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background=''">
        <td class="text-center text-muted fw-bold" style="padding: 18px 10px;">${globalIndex++}</td>
        <td class="text-center fw-bold text-secondary" style="padding: 18px 10px;">${courseCode}</td>
        <td class="text-start fw-bold" style="padding: 18px 10px; color: #334155;">
            ${c.name} ${badgeHtml}
            ${electiveBadge} <!-- Chèn huy hiệu ghi chú vào dưới tên môn -->
        </td>
                        <td class="text-center" style="padding: 18px 10px;">${c.credits}</td>
                        <td class="text-center text-dark fw-bold" style="padding: 18px 10px;">${c.finalScore10}</td>
                        <td class="text-center text-primary fw-bold" style="padding: 18px 10px;">${c.finalScore4}</td>
                        <td class="text-center ${letterColor} fw-bold fs-6" style="padding: 18px 10px;">${c.letter}</td>
                        <td class="text-center" style="padding: 18px 10px;">${statusIcon}</td>
                        <td class="text-center" style="padding: 18px 10px;">
                            <div class="d-flex align-items-center justify-content-center">
                                <button class="btn btn-sm btn-outline-warning py-1 px-2 border-0 shadow-sm" onclick="event.stopPropagation(); editGPACourse('${c.id}')" title="Sửa"><i class="fa-solid fa-pen"></i></button>
                                <button class="btn btn-sm btn-outline-danger py-1 px-2 border-0 shadow-sm ms-1" onclick="event.stopPropagation(); deleteGPACourse('${c.id}')" title="Xóa"><i class="fa-solid fa-trash"></i></button>
                                <button class="btn-expand ms-2" style="background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; transition: 0.3s;"><i class="fa-solid fa-chevron-down text-secondary" style="font-size: 13px;"></i></button>
                            </div>
                        </td>
                    </tr>
                    
                    <tr class="gpa-detail-row">
                        <td colspan="9" class="p-0 border-0">
                            <div class="collapse" id="detail-${c.id}">
                                <div style="padding: 24px 28px 28px 28px; background: #ffffff; border-bottom: 1px solid #e2e8f0;">
                                    <div class="fw-bold mb-3" style="font-size: 15.5px; color: #1e293b; text-align: left;">
                                        Chi tiết học phần: ${titleDetail}
                                    </div>
                                    <div style="border: 1px solid #cbd5e1; border-radius: 12px; overflow: hidden; background: #fff; box-shadow: 0 4px 15px rgba(0,0,0,0.04);">
                                        <table class="w-100" style="border-collapse: collapse; text-align: center; font-size: 14.5px; min-width: 750px;">
                                            <thead>
                                                <tr style="background: #194670; color: #ffffff; height: 62px;">
                                                    <th class="text-center" style="padding: 20px 16px; font-weight: 600; width: 70px; border-right: 1px solid rgba(255,255,255,0.15); font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">STT</th>
                                                    <th class="text-start" style="padding: 20px 16px; font-weight: 600; border-right: 1px solid rgba(255,255,255,0.15); font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Tên thành phần</th>
                                                    <th class="text-center" style="padding: 20px 16px; font-weight: 600; width: 14%; border-right: 1px solid rgba(255,255,255,0.15); font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Trọng số</th>
                                                    <th class="text-center" style="padding: 20px 16px; font-weight: 600; width: 14%; border-right: 1px solid rgba(255,255,255,0.15); font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Điểm lần 1</th>
                                                    <th class="text-center" style="padding: 20px 16px; font-weight: 600; width: 14%; border-right: 1px solid rgba(255,255,255,0.15); font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Trọng số</th>
                                                    <th class="text-center" style="padding: 20px 16px; font-weight: 600; width: 14%; border-right: 1px solid rgba(255,255,255,0.15); font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Điểm lần 2</th>
                                                    <th class="text-center" style="padding: 20px 16px; font-weight: 600; width: 14%; border-right: 1px solid rgba(255,255,255,0.15); font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Trọng số</th>
                                                    <th class="text-center" style="padding: 20px 16px; font-weight: 600; width: 14%; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Điểm lần 3</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                ${subRows}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </td>
                    </tr>
                `;
            });
            html += `</tbody>`;
        }
    });
    
    html += '</table></div>';
    $('#gpaCourseList').html(html);
}
function toggleGPARetakeCols() {
    let isRetake = $('#gpaIsRetake').is(':checked');
    if (isRetake) {
        $('.gpa-col-s2-wrapper, .gpa-col-s3-wrapper').removeClass('d-none');
        $('.gpa-col-s1-wrapper').removeClass('col-md-5').addClass('col-md-3');
    } else {
        $('.gpa-col-s2-wrapper, .gpa-col-s3-wrapper').addClass('d-none');
        $('.gpa-col-s1-wrapper').removeClass('col-md-3').addClass('col-md-5');
    }
}

// Bổ sung thêm p1, p2, p3 vào tham số
function addGPAColumnInput(name = '', p1 = '', p2 = '', p3 = '', s1 = '', s2 = '', s3 = '') {
    let colId = 'col_' + Math.random().toString(36).substr(2, 9);
    let isRetake = $('#gpaIsRetake').is(':checked');
    
    // Điều chỉnh độ rộng Lần 1 khi tắt/mở chế độ học lại
    let s1Class = isRetake ? 'col-md-3' : 'col-md-5'; 
    let retakeClass = isRetake ? '' : 'd-none';

    let html = `
    <div class="col-grade-input row g-2 align-items-center mb-2" id="${colId}">
        <div class="col-md-2">
            <input type="text" class="form-control form-control-sm gpa-col-name fw-bold" placeholder="Tên cột" value="${name}">
        </div>
        
        <!-- Nhóm Lần 1 -->
        <div class="${s1Class} gpa-col-s1-wrapper d-flex gap-1">
            <input type="number" class="form-control form-control-sm gpa-col-p1 text-center" placeholder="% L1" value="${p1}">
            <input type="number" step="0.1" class="form-control form-control-sm gpa-col-s1 fw-bold text-center text-primary" placeholder="Điểm L1" value="${s1}">
        </div>

        <!-- Nhóm Lần 2 -->
        <div class="col-md-3 gpa-col-s2-wrapper ${retakeClass} d-flex gap-1">
            <input type="number" class="form-control form-control-sm gpa-col-p2 text-center" placeholder="% L2" value="${p2}">
            <input type="number" step="0.1" class="form-control form-control-sm gpa-col-s2 fw-bold text-center text-success" placeholder="Điểm L2" value="${s2}">
        </div>

        <!-- Nhóm Lần 3 -->
        <div class="col-md-3 gpa-col-s3-wrapper ${retakeClass} d-flex gap-1">
            <input type="number" class="form-control form-control-sm gpa-col-p3 text-center" placeholder="% L3" value="${p3}">
            <input type="number" step="0.1" class="form-control form-control-sm gpa-col-s3 fw-bold text-center text-warning" placeholder="Điểm L3" value="${s3}">
        </div>

        <div class="col-md-1 text-end">
            <button class="btn btn-sm text-danger p-1" onclick="$('#${colId}').remove()"><i class="fa-solid fa-xmark"></i></button>
        </div>
    </div>`;
    $('#gpaColumnsContainer').append(html);
}
function toggleElectiveNote() {
    let type = $('#gpaCourseType').val() || '';
    // Bất kỳ môn nào có hậu tố _tc (tự chọn) thì mở ô ghi chú
    if (type.endsWith('_tc')) {
        $('#gpaElectiveNoteGroup').removeClass('d-none');
    } else {
        $('#gpaElectiveNoteGroup').addClass('d-none');
    }
}

// 1. Cập nhật hàm mở Modal thêm mới
function openAddCourseGPAModal() {
    $('#gpaEditId').val(''); $('#gpaCourseCode').val(''); $('#gpaCourseName').val('');
    $('#gpaCourseCredits').val(3); $('#gpaCourseType').val('bat_buoc');
    $('#gpaCourseNote').val(''); // Reset ghi chú
    $('#gpaIsRetake').prop('checked', false);
    $('#gpaCourseNamHoc').val('');
$('#gpaCourseHocKy').val('');
    $('#gpaBelongsToMajor1').prop('checked', true).prop('disabled', false);
    $('#gpaBelongsToMajor2').prop('checked', false).prop('disabled', false);

    $('#gpaColumnsContainer').html(''); 
    addGPAColumnInput();
    $('#gpaPercentWarning').addClass('d-none'); 
    
    handleGpaCourseTypeChange();
    toggleElectiveNote(); // Chạy kiểm tra ẩn/hiện
    $('#gpaCourseModal').modal('show');
}

function editGPACourse(id) {
    let course = myGPADataset.find(c => c.id === id); if(!course) return;
    $('#gpaEditId').val(course.id); $('#gpaCourseCode').val(course.code || ''); $('#gpaCourseName').val(course.name);
    $('#gpaCourseCredits').val(course.credits); $('#gpaCourseType').val(course.type);
    $('#gpaCourseNote').val(course.note || ''); // Đổ dữ liệu ghi chú cũ vào form
    let semInfo = getCourseSemesterInfo(course);
$('#gpaCourseNamHoc').val(course.namHoc || (semInfo.namHoc !== 'Khác' ? semInfo.namHoc : ''));
$('#gpaCourseHocKy').val(course.hocKy || (semInfo.hocKy !== 'Khác' ? semInfo.hocKy : ''));
    let courseMajors = course.majors || ['1']; 
    $('#gpaBelongsToMajor1').prop('checked', courseMajors.includes('1')).prop('disabled', false);
    $('#gpaBelongsToMajor2').prop('checked', courseMajors.includes('2')).prop('disabled', false);

   // Tự động bật nếu có nhập điểm Lần 2, Lần 3 HOẶC được đánh dấu là Học cải thiện từ TKB
let hasRetake = course.isAutoRetake || course.columns.some(col => (col.score2 && col.score2 !== '') || (col.score3 && col.score3 !== ''));
$('#gpaIsRetake').prop('checked', hasRetake);
    
    $('#gpaColumnsContainer').html('');
    course.columns.forEach(col => { 
        let p1 = col.percent1 !== undefined ? col.percent1 : (col.percent || '');
        let p2 = col.percent2 !== undefined ? col.percent2 : (col.percent || '');
        let p3 = col.percent3 !== undefined ? col.percent3 : (col.percent || '');
        addGPAColumnInput(col.name, p1, p2, p3, col.score1 || '', col.score2 || '', col.score3 || ''); 
    });
    $('#gpaPercentWarning').addClass('d-none'); 
    
    handleGpaCourseTypeChange();
    toggleElectiveNote(); // Chạy kiểm tra ẩn/hiện
    $('#gpaCourseModal').modal('show');
}
function saveGPACourse() {
    let id = $('#gpaEditId').val() || Date.now().toString();
    let code = $('#gpaCourseCode').val().trim();
    let name = $('#gpaCourseName').val().trim();
    let credits = $('#gpaCourseCredits').val();
    let type = $('#gpaCourseType').val();
    let note = $('#gpaCourseNote').val().trim();
let namHoc = $('#gpaCourseNamHoc').val().trim();
let hocKy = $('#gpaCourseHocKy').val().trim();
    // Lấy danh sách ngành được chọn
    let selectedMajors = [];
    if (gpaConfig.isDoubleMajor) {
        // Chỉ lấy đúng theo trạng thái tick trên giao diện, bất kể loại môn gì
        if ($('#gpaBelongsToMajor1').is(':checked')) selectedMajors.push('1');
        if ($('#gpaBelongsToMajor2').is(':checked')) selectedMajors.push('2');
        if (selectedMajors.length === 0) { alert("Vui lòng chọn ít nhất 1 ngành học cho môn này!"); return; }
    } else {
        selectedMajors = ['1'];
    }

    if(!name || !credits) { alert("Vui lòng nhập Tên môn và Số tín chỉ!"); return; }
    
    
 let columns = [];
    let totalPercent1 = 0;
    let totalPercent2 = 0;
    let totalPercent3 = 0;
    let hasL2 = false;
    let hasL3 = false;

    $('.col-grade-input').each(function() {
        let cName = $(this).find('.gpa-col-name').val().trim();
        
        // Lấy % của từng lần thi dựa theo class mới
        let p1 = parseFloat($(this).find('.gpa-col-p1').val()) || 0;
        let p2 = parseFloat($(this).find('.gpa-col-p2').val()) || 0;
        let p3 = parseFloat($(this).find('.gpa-col-p3').val()) || 0;
        
        let s1 = $(this).find('.gpa-col-s1').val();
        let s2 = $(this).find('.gpa-col-s2').val();
        let s3 = $(this).find('.gpa-col-s3').val();

        if (!cName && p1 === 0 && p2 === 0) return;

        totalPercent1 += p1;
        totalPercent2 += p2;
        totalPercent3 += p3;
        
        // Đánh dấu nếu người dùng có nhập điểm cho L2 hoặc L3
        // Đánh dấu nếu có nhập điểm cho L2 hoặc L3 (Chặn triệt để lỗi undefined)
if (s2 !== undefined && s2 !== '') hasL2 = true;
if (s3 !== undefined && s3 !== '') hasL3 = true;

        columns.push({
            name: cName || "Cột điểm",
            percent1: p1,
            score1: s1,
            percent2: p2,
            score2: s2,
            percent3: p3,
            score3: s3
        });
    });

    // Kiểm tra tổng % cho từng lần thi (chỉ kiểm tra L2, L3 nếu có bật Học cải thiện và có nhập điểm)
    let isRetake = $('#gpaIsRetake').is(':checked');
    let isError = false;

    if (columns.length > 0) {
        if (Math.abs(totalPercent1 - 100) > 0.1) isError = true;
        if (isRetake && hasL2 && Math.abs(totalPercent2 - 100) > 0.1) isError = true;
        if (isRetake && hasL3 && Math.abs(totalPercent3 - 100) > 0.1) isError = true;
    }

    if (isError) {
        $('#gpaPercentWarning').removeClass('d-none');
        return; 
    } else {
        $('#gpaPercentWarning').addClass('d-none');
    }
    
  let courseObj = { id, code, name, credits, type, columns, majors: selectedMajors, note, namHoc, hocKy };
    
    let existingIndex = myGPADataset.findIndex(c => c.id === id);
    if(existingIndex >= 0) { 
        myGPADataset[existingIndex] = courseObj; 
    } else { 
        myGPADataset.push(courseObj); 
    }

    $('#gpaCourseModal').modal('hide'); 
    renderGPAList();
}

function handleGpaCourseTypeChange() {
    if (!gpaConfig.isDoubleMajor) return;
    let type = $('#gpaCourseType').val();
    let isEdit = $('#gpaEditId').val() !== ''; // Kiểm tra xem đang thêm mới hay sửa
    
    // Chỉ tự động tick gợi ý Ngành 2 khi THÊM MỚI môn chung/ngoại lệ
    if (!isEdit && (type === 'mon_chung' || type === 'ngoai_le')) {
        $('#gpaBelongsToMajor1').prop('checked', true);
        $('#gpaBelongsToMajor2').prop('checked', true);
    }
    
    // Đảm bảo luôn MỞ KHÓA để người dùng tự do thay đổi
    $('#gpaBelongsToMajor1').prop('disabled', false);
    $('#gpaBelongsToMajor2').prop('disabled', false);
}

// Lắng nghe sự kiện thay đổi phân loại ngay trên form
$(document).on('change', '#gpaCourseType', function() {
    handleGpaCourseTypeChange();
});

function deleteGPACourse(id) {
    if(confirm("Bạn có chắc muốn xóa học phần này khỏi bảng tính GPA?")) {
        myGPADataset = myGPADataset.filter(c => c.id !== id); renderGPAList();
    }
}

let currentMajorFilter = 'all'; 
let gpaConfig = JSON.parse(localStorage.getItem('gpaConfig')) || { isDoubleMajor: false, name1: "Ngành 1", name2: "Ngành 2" };

function openGpaConfigModal() {
    $('#enableDoubleMajor').prop('checked', gpaConfig.isDoubleMajor);
    $('#configMajor1Name').val(gpaConfig.name1);
    $('#configMajor2Name').val(gpaConfig.name2);
    toggleDoubleMajorConfig();
    $('#gpaConfigModal').modal('show');
}

function toggleDoubleMajorConfig() {
    if ($('#enableDoubleMajor').is(':checked')) {
        $('#doubleMajorConfigArea').removeClass('d-none');
    } else {
        $('#doubleMajorConfigArea').addClass('d-none');
    }
}

function saveGpaConfig() {
    gpaConfig.isDoubleMajor = $('#enableDoubleMajor').is(':checked');
    gpaConfig.name1 = $('#configMajor1Name').val().trim() || "Ngành 1";
    gpaConfig.name2 = $('#configMajor2Name').val().trim() || "Ngành 2";
    localStorage.setItem('gpaConfig', JSON.stringify(gpaConfig));

    if (currentUser) {
        postToGAS({ 
            action: "saveGPAConfig",
            mssv: currentUser.mssv, 
            config: JSON.stringify(gpaConfig) 
        }, function(res) {
            alert("Đã đồng bộ cấu hình Song ngành lên hệ thống!");
        });
    }
    
    $('#gpaConfigModal').modal('hide');
    applyGpaConfigUI();
    renderGPAList();
}
function applyGpaConfigUI() {
    if (gpaConfig.isDoubleMajor) {
        $('#gpaMajorFilters').removeClass('d-none');
        $('#gpaMajorSelectionGroup').show();
        $('#filterMajor1').text(gpaConfig.name1);
        $('#filterMajor2').text(gpaConfig.name2);
        $('#lblMajor1Name').text(gpaConfig.name1);
        $('#lblMajor2Name').text(gpaConfig.name2);
    } else {
        $('#gpaMajorFilters').addClass('d-none');
        $('#gpaMajorSelectionGroup').hide();
        currentMajorFilter = 'all'; // Reset filter nếu tắt song ngành
    }
}

function setGpaMajorFilter(filterType) {
    currentMajorFilter = filterType;
    $('.btn-major-filter').removeClass('active');
    
    // Đổi màu nút dựa trên trạng thái
    if(filterType === 'all') $('#filterMajorAll').addClass('active');
    if(filterType === '1') $('#filterMajor1').addClass('active');
    if(filterType === '2') $('#filterMajor2').addClass('active');
    
    renderGPAList();
}

// ==========================================
// TÍNH NĂNG: ĐẾM NGƯỢC THỜI GIAN THÔNG BÁO
// ==========================================

function extractDeadline(text) {
    if (!text) return null;
    // Tìm kiếm chuỗi "Hết hạn lúc HH:MM Ngày DD/MM/YYYY" (Có thể khuyết giờ)
let match = text.match(/(?:Hết hạn|DEADLINE\s*=\s*)(?:lúc\s*)?(\d{1,2}:\d{2})?\s*(?:Ng(?:à|&agrave;)y\s*)?(\d{1,2}\/\d{1,2}\/(\d{2,4}))/i);
    if (match) {
        let timeStr = match[1] || "23:59"; // Mặc định 23:59 nếu thầy cô không ghi giờ
        let dateStr = match[2];
        let [day, month, year] = dateStr.split('/');
        let [hour, minute] = timeStr.split(':');
        return new Date(year, month - 1, day, hour, minute, 0).getTime();
    }
    return null;
}

// Chạy vòng lặp mỗi 1 giây để cập nhật toàn bộ các đồng hồ đếm ngược trên giao diện
// Chạy vòng lặp mỗi 1 giây để cập nhật toàn bộ các đồng hồ đếm ngược trên giao diện
setInterval(function() {
    let now = new Date().getTime();
    $('.tb-countdown').each(function() {
        let deadline = parseInt($(this).attr('data-deadline'));
        if (!deadline) return;
        
        let distance = deadline - now;
        if (distance < 0) {
            // =====================================
            // ĐÃ QUA DEADLINE
            // =====================================
            if ($(this).hasClass('tb-countdown-list')) {
                // NẾU LÀ ĐỒNG HỒ Ở BÊN NGOÀI DANH SÁCH -> ẨN ĐI
                $(this).hide(); 
            } else {
                // NẾU LÀ ĐỒNG HỒ TRONG CHI TIẾT -> HIỂN THỊ CHỮ ĐÃ HẾT HẠN
                $(this).html('<i class="fa-solid fa-circle-exclamation me-1"></i> Đã hết hạn');
                $(this).removeClass('active-timer').addClass('expired-timer');
                $(this).show(); // Đảm bảo luôn hiển thị
            }
        } else {
            // =====================================
            // CHƯA HẾT HẠN (VẪN CÒN THỜI GIAN)
            // =====================================
            let days = Math.floor(distance / (1000 * 60 * 60 * 24));
            let hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            let minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            let seconds = Math.floor((distance % (1000 * 60)) / 1000);
            
            let timeText = `Còn lại: `;
            if(days > 0) timeText += `${days} ngày `;
            timeText += `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            
            $(this).html(`<i class="fa-solid fa-stopwatch fa-shake me-1"></i> ${timeText}`);
            $(this).addClass('active-timer').removeClass('expired-timer');
            $(this).show(); // Đảm bảo hiển thị nếu trước đó bị ẩn
        }
    });
}, 1000);
function startHorizontalLedClock() {
    function updateClock() {
        const now = new Date();
        
        // 1. Lấy ngày, tháng, năm
        const day = String(now.getDate()).padStart(2, '0');
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const year = now.getFullYear();
        
        // 2. Định dạng 12 giờ (AM/PM)
        let hours = now.getHours();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // Nếu là 0 giờ thì chuyển thành 12
        
        const hoursStr = String(hours).padStart(2, '0');
        const minutesStr = String(now.getMinutes()).padStart(2, '0');
        const secondsStr = String(now.getSeconds()).padStart(2, '0');
        
        // 3. Đổ văn bản trực tiếp vào giao diện
        const elDate = document.getElementById('ledDate');
        const elTimeMain = document.getElementById('ledTimeMain');
        const elSeconds = document.getElementById('ledSeconds');
        const elAmpm = document.getElementById('ledAmpm');
        
        if (elDate) elDate.textContent = `${day}/${month}/${year}`;
        if (elTimeMain) elTimeMain.textContent = `${hoursStr}:${minutesStr}`;
        if (elSeconds) elSeconds.textContent = secondsStr;
        if (elAmpm) elAmpm.textContent = ampm;
    }
    
    updateClock();
    setInterval(updateClock, 1000);
}

// Gọi chạy đồng hồ khi website sẵn sàng
$(document).ready(function() {
    startHorizontalLedClock();
});
function startAllHorizontalLedClocks() {
    function updateClocks() {
        const now = new Date();
        
        // 1. Lấy chuỗi Ngày/Tháng/Năm
        const day = String(now.getDate()).padStart(2, '0');
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const year = now.getFullYear();
        const dateStr = `${day}/${month}/${year}`;
        
        // 2. Chuyển đổi định dạng giờ AM/PM
        let hours = now.getHours();
        const ampmStr = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // 0 giờ đổi sang 12 giờ
        
        const hoursStr = String(hours).padStart(2, '0');
        const minutesStr = String(now.getMinutes()).padStart(2, '0');
        const timeMainStr = `${hoursStr}:${minutesStr}`;
        const secondsStr = String(now.getSeconds()).padStart(2, '0');
        
        // 3. Quét và cập nhật đồng loạt lên tất cả các phân hệ trên màn hình
        $('.clock-led-container').each(function() {
            $(this).find('.led-date').text(dateStr);
            $(this).find('.led-time-main').text(timeMainStr);
            $(this).find('.led-seconds').text(secondsStr);
            $(this).find('.led-ampm').text(ampmStr);
        });
    }
    
    updateClocks();
    setInterval(updateClocks, 1000); // Cập nhật đồng bộ mỗi giây
}

// Gọi thực thi khi ứng dụng tải xong
$(document).ready(function() {
    startAllHorizontalLedClocks();
});

tinymce.init({
    selector: '#txtCol3, #insertCol3, #editCol3, #studentTbContent',
    entity_encoding: 'raw',
    
    // 1. Thêm nhiều plugin nâng cao: hình ảnh, media, xem toàn màn hình, code, tìm kiếm...
    plugins: 'table lists link advlist image media fullscreen code wordcount searchreplace visualblocks preview',
    
    // 2. Mở rộng thanh công cụ (Toolbar) với các nút mới
    toolbar: 'undo redo | blocks fontfamily fontsize lineheight | bold italic underline strikethrough | forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image media | table | removeformat | preview fullscreen code',
    
    toolbar_mode: 'wrap', 
    line_height_formats: '1 1.15 1.2 1.5 1.8 2.0 2.5 3.0',
    
    // 3. BẬT LẠI thanh menu trên cùng
    menubar: true, 
    
    height: 400, // Tăng nhẹ chiều cao để không gian soạn thảo rộng rãi hơn
    branding: false,
    paste_as_text: false,
    paste_remove_styles_if_resembling_styles: true,
    
    setup: function (editor) {
        editor.on('change', function () {
            editor.save(); 
        });
    }
});// 1. Hàm hiển thị View Quản lý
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

$.ajaxSetup({ cache: false });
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
// Khởi tạo âm thanh thông báo ngắn (Thay thế đoạn cũ)
const warningExitSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2866/2866-preview.mp3'); 
// Tuyệt đối không dùng warningExitSound.loop = true;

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
// QUẢN LÝ BẬT / TẮT NHẠC NỀN
let isMusicPlaying = false;

// ID Video YouTube: "Những Ngày Trời Bao La - 1 Hour"
const youtubeVideoId = "wdvrz3LBpOY"; 

// URL Embed tối ưu: autoplay + loop 1 hour
const youtubeMusicUrl = `https://www.youtube.com/embed/${youtubeVideoId}?autoplay=1&loop=1&playlist=${youtubeVideoId}&enablejsapi=1`;

// Các danh mục được phép phát nhạc
const allowedMusicSections = ['Thông báo', 'Lịch học', 'Tổng hợp link'];

function checkAndPlayMusic(sectionName) {
    let currentSection = sectionName || currentSheetName;
    if (allowedMusicSections.includes(currentSection)) {
        if (!isMusicPlaying) startMusic();
    } else {
        stopMusic();
    }
}

function startMusic() {
    let player = document.getElementById('bgMusicPlayer');
    let icon = document.getElementById('musicIcon');
    if (player) {
        if (!player.src || player.src.includes("about:blank")) {
            player.src = youtubeMusicUrl;
        }
        if (icon) icon.classList.remove('music-paused');
        isMusicPlaying = true;
    }
}

function stopMusic() {
    let player = document.getElementById('bgMusicPlayer');
    let icon = document.getElementById('musicIcon');
    if (player) {
        player.src = "about:blank";
        if (icon) icon.classList.add('music-paused');
        isMusicPlaying = false;
    }
}

function toggleBgMusic() {
    if (!isMusicPlaying) {
        startMusic();
    } else {
        stopMusic();
    }
}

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
// HÀM TẢI VÀ RENDER DEADLINE TẠI TRANG THÔNG BÁO (ĐÃ NÂNG CẤP ĐỒNG BỘ TKB)
function fetchAndRenderDeadlinesForNotice() {
    if (!currentUser || !currentUser.mssv) return;

    // Tải song song cả Deadline và TKB để trang Thông báo có đủ dữ liệu quét Kỳ thi
    let reqDeadline = $.ajax({
        url: SCRIPT_URL + "?action=getDeadlinesUser&mssv=" + currentUser.mssv + "&_=" + new Date().getTime(),
        method: "GET",
        dataType: "json",
        cache: false
    });

    let reqTKB = $.ajax({
        url: SCRIPT_URL + "?action=getTKBUser&mssv=" + currentUser.mssv + "&_=" + new Date().getTime(),
        method: "GET",
        dataType: "json",
        cache: false
    });

    // Xử lý khi cả 2 dữ liệu đã được tải về
    $.when(reqDeadline, reqTKB).done(function(resDeadline, resTKB) {
        let dataDL = resDeadline[0] || [];
        let dataTKB = resTKB[0] || [];

        // 1. Phân giải dữ liệu Deadline
        globalDeadlineData = dataDL.map(r => ({
            title: r[1], duration: r[2], tag: r[3], icon: r[4], emoji: r[5],
            dateStart: r[6] || "", dateEnd: r[7] || "", 
            sheetRowIndex: r[8]
        }));

        // 2. Phân giải dữ liệu TKB để nạp vào globalTkbData (không gây nhiễu giao diện Lịch học)
        globalTkbData = dataTKB.map((row) => {
            let lastElement = row.pop(); 
            let actualRowIndex = -1;
            let isSystemFlag = false;

            if (typeof lastElement === 'string' && lastElement.startsWith('SYS_')) {
                isSystemFlag = true;
                actualRowIndex = lastElement; 
            } else {
                actualRowIndex = parseInt(lastElement) || -1;
            }

            let extractedClassId = row[12] || ""; 
            let hinhThucRaw = row[4] || "";
            
            if (!extractedClassId && hinhThucRaw.includes("#")) {
                let match = hinhThucRaw.match(/#([a-zA-Z0-9_]+)/);
                if (match) {
                    extractedClassId = match[1];
                    hinhThucRaw = hinhThucRaw.replace(match[0], '').trim();
                    row[4] = hinhThucRaw; 
                }
            }

            if (isSystemFlag && !extractedClassId) {
                let parts = actualRowIndex.split('_'); 
                if (parts.length >= 2) {
                    extractedClassId = parts[1]; 
                }
            }

            return {
                thu: parseInt(row[0]) || 0, tietBd: parseInt(row[1]) || 0, soTiet: parseInt(row[2]) || 1,
                thoiGian: row[3] || "", hinhThuc: row[4] || "", mon: row[5] || "", phong: row[6] || "",
                gv: row[7] || "", color: row[8] || "#e0f2fe", ngayBatDau: row[9] || "", ngayKetThuc: row[10] || "",
                ngayNgoaiLe: row[11] || "", classId: extractedClassId, sheetRowIndex: actualRowIndex, isSystem: isSystemFlag
            };
        }).filter(c => (c.thu >= 2 && c.thu <= 8 && c.tietBd >= 1) || (c.hinhThuc || '').toUpperCase().includes('VLE'));

        // 3. Render ngay thẻ Deadline và Kỳ thi lên giao diện Thông báo
        renderDeadlinesOnNoticePage();
        
    }).fail(function() {
        console.error("Lỗi khi kết nối tải dữ liệu TKB hoặc Deadline.");
    });
}
function renderDeadlinesOnNoticePage() {
    let completedList = [];
    if (currentUser && currentUser.mssv) {
        // [FIX CHỐNG SẬP TRẮNG MÀN HÌNH] Bảo vệ JSON.parse
        try {
            let savedStr = localStorage.getItem('completed_deadlines_' + currentUser.mssv);
            completedList = savedStr ? JSON.parse(savedStr) : [];
            if (!Array.isArray(completedList)) completedList = [];
        } catch(e) {
            completedList = [];
        }
    }

    let nowTime = new Date().setHours(0, 0, 0, 0);
    const getTimeFast = (dateStr) => { 
        if (!dateStr || dateStr.trim() === "") return null; 
        let parts = dateStr.split('/'); 
        if (parts.length === 3) return new Date(parts[2], parts[1] - 1, parts[0]).getTime(); 
        return null; 
    };

    let deadlineHtml = '';

    // 1. RENDER DEADLINE BÌNH THƯỜNG
    if (typeof globalDeadlineData !== 'undefined' && globalDeadlineData.length > 0) {
        globalDeadlineData.forEach(d => {
            let dlKey = getDlKey(d);
            let isDone = completedList.includes(dlKey);
            if (isDone) return; 

            let startT = getTimeFast(d.dateStart) || 0;
            let endT = getTimeFast(d.dateEnd) || startT;
            let isHappeningNow = (nowTime >= startT && nowTime <= endT);

            if (isHappeningNow) {
                let urlRegex = /(https?:\/\/[^\s]+)/g;
                let cleanTitle = d.title ? d.title.replace(urlRegex, '').trim() : 'Nhiệm vụ';
                let emoji = d.emoji || '📌';

                deadlineHtml += `
                <div class="mini-dl-capsule mb-2" onclick="jumpToTKBFromNotice('${d.dateStart}', 'dl-card-${dlKey}')" title="Nhấn để xem Lịch học tuần này">
                    <div class="d-flex align-items-center justify-content-between gap-2 px-3 py-2">
                       <div class="d-flex align-items-center gap-2 overflow-hidden">
                            <span class="mini-dl-emoji align-self-start mt-1">${emoji}</span>
                            <div class="text-wrap" style="word-break: break-word;">
                                <span class="fw-bold mini-dl-title">${cleanTitle}</span>
                                <small class="mini-dl-time ms-2 d-inline-block mt-1 mb-1"><i class="fa-regular fa-clock me-1"></i>${d.duration || d.dateStart}</small>
                            </div>
                        </div>
                        <button class="btn btn-sm btn-mini-done flex-shrink-0" onclick="quickMarkDone('${dlKey}', event)" title="Đánh dấu đã hoàn thành">
                            <i class="fa-solid fa-check me-1"></i>Xong
                        </button>
                    </div>
                </div>`;
            }
        });
    }

    // 2. TÍCH HỢP QUÉT CÁC KỲ THI TRONG THỜI KHÓA BIỂU
    if (typeof globalTkbData !== 'undefined' && globalTkbData.length > 0) {
        globalTkbData.forEach(c => {
            let isExam = /(Kiểm tra Giữa học phần|Kiểm tra Quá trình|Kiểm tra Kết thúc học phần)/i.test(c.mon);
            
            if (isExam && c.ngayBatDau) {
                let startRange = getTimeFast(c.ngayBatDau);
                let endRange = getTimeFast(c.ngayKetThuc) || startRange;
                let skipDates = (c.ngayNgoaiLe || "").split(',').map(x => x.trim());
                let targetDayOfWeek = c.thu === 8 ? 0 : c.thu - 1;
                
                let curDate = new Date(Math.max(nowTime, startRange));
                let maxFutureDate = new Date(nowTime + 5 * 24 * 60 * 60 * 1000);
                let lastDate = new Date(Math.min(maxFutureDate.getTime(), endRange));
                
                while (curDate <= lastDate) {
                    if (curDate.getDay() === targetDayOfWeek) {
                        let pad = (n) => String(n).padStart(2, '0');
                        let dateStr = pad(curDate.getDate()) + '/' + pad(curDate.getMonth() + 1) + '/' + curDate.getFullYear();
                        
                        if (!skipDates.includes(dateStr)) {
                            let diffDays = Math.round((curDate.getTime() - nowTime) / (1000 * 60 * 60 * 24));
                            let timeText = diffDays === 0 ? "Hôm nay" : `Còn ${diffDays} ngày`;
                            
                            deadlineHtml += `
                           <div class="mini-dl-capsule mb-2" onclick="jumpToTKBFromNotice('${dateStr}', 'tkb-card-${c.sheetRowIndex}')" title="Nhấn để xem chi tiết trên Lịch">
                                <div class="d-flex align-items-center justify-content-between gap-2 px-3 py-2" style="border-left: 4px solid #ef4444; background-color: #fef2f2;">
                                   <div class="d-flex align-items-center gap-2 overflow-hidden">
                                        <span class="mini-dl-emoji align-self-start mt-1">✍️</span>
                                        <div class="text-wrap" style="word-break: break-word;">
                                            <span class="fw-bold mini-dl-title text-danger">${c.mon}</span>
                                            <small class="mini-dl-time ms-2 d-inline-block mt-1 mb-1 text-danger">
                                                <i class="fa-solid fa-clock fa-shake me-1"></i>Sắp diễn ra: ${dateStr} (${timeText})
                                            </small>
                                        </div>
                                    </div>
                                </div>
                            </div>`;
                        }
                    }
                    curDate.setDate(curDate.getDate() + 1);
                }
            }
        });
    }

    if (deadlineHtml !== '') {
        $('#tbItemsHeThong .mini-dl-capsule').remove();
        $('#tbItemsHeThong').removeClass('d-none').prepend(deadlineHtml);
    }
}

window.jumpToTKBFromNotice = function(dateStartStr, targetId) {
    // 1. Chuyển giao diện sang tab Lịch học
    loadTKBView();

    // 2. Tính toán để nhảy tới tuần chứa Deadline/Sự kiện
    if (dateStartStr) {
        let targetDate = parseDateString(dateStartStr);
        if (targetDate && typeof globalConfigHK !== 'undefined') {
            let targetTime = targetDate.getTime();
            let foundWeekTime = null;

            for (let conf of globalConfigHK) {
                let sDate = parseDateString(conf[2]); 
                let numWeeks = parseInt(conf[3]); 
                let breakWeeks = (conf[4] || "").split(',').map(w => parseInt(w.trim())).filter(w => !isNaN(w));
                
                if (sDate && numWeeks) {
                    let startMon = getMondayOfDate(sDate);
                    let acadWk = 1, calWk = 1;
                    while (acadWk <= numWeeks && calWk <= 52) {
                        let m = new Date(startMon); m.setDate(m.getDate() + ((calWk - 1) * 7));
                        let nextM = new Date(m); nextM.setDate(nextM.getDate() + 7);
                        
                        if (targetTime >= m.getTime() && targetTime < nextM.getTime()) {
                            $('#namHocSelect').val(conf[0]); onNamHocChange(); 
                            $('#hocKySelect').val(conf[1]); onHocKyChange(); 
                            $('#weekSelect').val(m.getTime().toString()); onWeekChange();
                            foundWeekTime = true; break;
                        }
                        if (!breakWeeks.includes(calWk)) acadWk++;
                        calWk++;
                    }
                    if (foundWeekTime) break;
                }
            }
        }
    }
    
   // 3. TỎA SÁNG VÀ CUỘN MƯỢT (Dùng jQuery hỗ trợ đa chiều)
    if (targetId) {
        let retryCount = 0;
        let checkExistInterval = setInterval(() => {
            let targetElement = $('#' + targetId);
            
            if (targetElement.length > 0) {
                clearInterval(checkExistInterval); // Tìm thấy thì hủy vòng lặp
                
                // 3.1 Cuộn dọc toàn trang (Trừ hao 120px thanh Header)
                $('html, body').animate({
                    scrollTop: targetElement.offset().top - 120
                }, 600);

                // 3.2 Cuộn ngang bảng TKB (Dành riêng cho màn hình điện thoại)
                let tableBox = $('.table-box');
                if (tableBox.length > 0 && targetId.includes('tkb-card')) {
                    let scrollLeftPos = targetElement.offset().left - tableBox.offset().left + tableBox.scrollLeft() - 30;
                    tableBox.animate({ scrollLeft: scrollLeftPos }, 600);
                }

                // 3.3 Hiệu ứng tỏa sáng Đỏ Hồng rực rỡ
                let originalBg = targetElement.css('background-color');
                let originalBoxShadow = targetElement.css('box-shadow');
                let originalBorder = targetElement.css('border');

                targetElement.css({
                    'transition': 'all 0.5s ease',
                    'background-color': '#ffe4e6', 
                    'border': '3px solid #e61d4a',
                    'box-shadow': '0 0 20px rgba(230, 29, 74, 0.8), inset 0 0 15px rgba(230, 29, 74, 0.3)',
                    'z-index': '99'
                });

                // 3.4 Trả về bình thường sau 3.5 giây
                setTimeout(() => {
                    targetElement.css({
                        'background-color': originalBg,
                        'border': originalBorder,
                        'box-shadow': originalBoxShadow,
                        'z-index': '1'
                    });
                }, 3500);
            }
            retryCount++;
            // Dừng vòng lặp sau khoảng 4 giây (200ms * 20) nếu mạng quá chậm hoặc không có dữ liệu
            if (retryCount > 20) clearInterval(checkExistInterval); 
        }, 200);
    }
};
// HÀM TẠO KHÓA CỐ ĐỊNH ĐỂ CHỐNG LỖI NHẢY DỮ LIỆU KHI XÓA DÒNG
function getDlKey(item) {
    // Nếu là dữ liệu hệ thống (có chữ SYS_) thì bản thân nó đã cố định
    if (item.isSystem || String(item.sheetRowIndex).startsWith('SYS_')) {
        return String(item.sheetRowIndex);
    }
    // Lấy tiêu đề và ngày (hỗ trợ cả format của TKB và Deadline)
    let rawTitle = item.title || item.mon || ""; 
    let rawDate = item.dateStart || item.ngayBatDau || "";
    let rawStr = rawTitle + "_" + rawDate;
    
    // Xóa bỏ mọi ký tự đặc biệt, chỉ giữ lại chữ và số
    let key = rawStr.replace(/[^a-zA-Z0-9]/g, '');
    return key ? "DL_" + key : String(item.sheetRowIndex);
}
// HÀM ĐÁNH DẤU XONG NHANH NGAY TẠI TRANG THÔNG BÁO
function quickMarkDone(sheetRowIndex, event) {
    event.stopPropagation();
    
    // 1. Lưu trạng thái hoàn thành vào hệ thống
    toggleDeadlineComplete(sheetRowIndex, event);
    
    // 2. Tìm đúng thẻ capsule chứa nút bấm này và làm hiệu ứng ẩn liền lập tức
    let capsule = $(event.target).closest('.mini-dl-capsule');
    if (capsule.length) {
        capsule.fadeOut(300, function() {
            $(this).remove(); // Xóa khỏi DOM sau khi ẩn
            
            // Nếu không còn deadline nào thì ẩn luôn khung chứa hệ thống (nếu trống)
            if ($('#tbItemsHeThong .mini-dl-capsule').length === 0 && $('#tbItemsHeThong').children(':visible').length === 0) {
                $('#tbItemsHeThong').addClass('d-none');
            }
        });
    } else {
        renderDeadlinesOnNoticePage();
		
    }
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
// 2. HÀM MỞ MODAL SỬA VÀ ĐỔ DỮ LIỆU CŨ VÀO FORM
function openEditPersonalLink(rowIndex, title, desc, url, icon) {
    $('#editPWebLinkRowIndex').val(rowIndex);
    $('#editPWebLinkTitle').val(title);
    $('#editPWebLinkDesc').val(desc);
    $('#editPWebLinkUrl').val(url);
    $('#editPWebLinkIcon').val(icon || 'fa-solid fa-link');
    
    $('#editWebLinkModal').modal('show');
}

// 3. HÀM LƯU DỮ LIỆU SỬA VỀ GOOGLE APPS SCRIPT
function saveEditPersonalWebLink() {
    if (!currentUser) return;

    let rowIndex = $('#editPWebLinkRowIndex').val();
    let title = $('#editPWebLinkTitle').val().trim();
    let url = $('#editPWebLinkUrl').val().trim();
    let desc = $('#editPWebLinkDesc').val().trim();
    let icon = $('#editPWebLinkIcon').val() || 'fa-solid fa-link';

    if (!title || !url) {
        alert("Vui lòng nhập đầy đủ Tên liên kết và Đường dẫn URL!");
        return;
    }

    if (!url.match(/^https?:\/\//i)) {
        url = 'https://' + url;
    }

    let btn = $('#btnSaveEditWebLink');
    let originalHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i> Đang lưu...').prop('disabled', true);

    postToGAS({
        action: "editPersonalWebLink",
        rowIndex: rowIndex,
        mssv: currentUser.mssv,
        title: title,
        desc: desc,
        url: url,
        icon: icon
    }, function(res) {
        alert(res);
        $('#editWebLinkModal').modal('hide');
        btn.html(originalHtml).prop('disabled', false);
        loadWebLinks(); // Tải lại giao diện ngay
    }, function() {
        alert("Lỗi kết nối máy chủ! Không thể cập nhật liên kết.");
        btn.html(originalHtml).prop('disabled', false);
    });
}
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
// --- CHIẾN DỊCH TẢI NGẦM TOÀN BỘ DANH MỤC (PRE-FETCHING) ---
$(document).ready(function() {
    window.boNhoDemHocPhan = {};

    // 1. CHẶN KẾT NỐI MẠNG: Ép web dùng dữ liệu tải sẵn nếu có
    const originalAjax = $.ajax;
    $.ajax = function(settings) {
        if (settings.url && settings.url.includes("action=getHocPhanData")) {
            let match = settings.url.match(/sheetName=([^&]+)/);
            let sheet = match ? decodeURIComponent(match[1]) : null;
            
            // Nếu sinh viên click và dữ liệu đã có sẵn trong kho -> Hiện ngay lập tức
            if (sheet && window.boNhoDemHocPhan[sheet] && typeof isAdmin !== 'undefined' && !isAdmin) {
                // Nhả dữ liệu ra lập tức với độ trễ 10ms để giao diện không bị giật
                setTimeout(() => { if (settings.success) settings.success(window.boNhoDemHocPhan[sheet]); }, 10);
                return; // Cắt đứt kết nối mạng, không chờ Google nữa
            }
            
            let oldSuccess = settings.success;
            settings.success = function(data) {
                // BỘ LỌC 2: Chỉ lưu vào bộ nhớ nếu Google trả về đúng danh sách (Không lưu rác/lỗi)
                if (sheet && Array.isArray(data)) {
                    window.boNhoDemHocPhan[sheet] = data;
                    try {
                        sessionStorage.setItem('boNhoDemHocPhan_Cache', JSON.stringify(window.boNhoDemHocPhan));
                    } catch(e) {}
                    
                    // --- BỔ SUNG: CẬP NHẬT GIAO DIỆN TIẾN ĐỘ % NGAY LẬP TỨC ---
                    if (!$('#courseHubSection').hasClass('d-none')) {
                        if (typeof renderCourseHubCards === 'function') {
                            // Gây trễ 50ms để DOM không bị khựng khi vẽ liên tục
                            setTimeout(() => { renderCourseHubCards(); }, 50);
                        }
                    }
                    // -----------------------------------------------------------
                }
                if (oldSuccess) oldSuccess(data);
            };
        }
        return originalAjax.apply(this, arguments);
    };

    // 2. TỰ ĐỘNG KÉO NGẦM TẤT CẢ DỮ LIỆU VỀ MÁY
    function batDauTaiNgam() {
        // Chỉ chạy cho Sinh viên (Admin luôn cần dữ liệu thực tế) và danh mục đã load xong
        if (typeof globalCategories !== 'undefined' && globalCategories.length > 0 && typeof isAdmin !== 'undefined' && !isAdmin) {
            globalCategories.forEach((sheetName, index) => {
                let lower = sheetName.toLowerCase();
                // Bỏ qua các sheet không phải môn học
                if (lower === 'thông báo' || lower === 'users' || lower === 'cauhinhhocky' || lower === 'mastertkb') return;

                // Xếp hàng tải ngầm từng môn, cách nhau 0.8 giây để không làm quá tải máy chủ Google
                setTimeout(() => {
                    if (!window.boNhoDemHocPhan[sheetName]) {
                        originalAjax({
                            url: SCRIPT_URL + "?action=getHocPhanData&sheetName=" + encodeURIComponent(sheetName),
                            method: "GET",
                            dataType: "json",
                            success: function(data) {
                                window.boNhoDemHocPhan[sheetName] = data; // Tải xong giấu vào kho
                            }
                        });
                    }
                }, index * 2000); 
            });
        } else {
            // Nếu danh sách môn chưa tải xong, đợi 2 giây rồi thử lại
            setTimeout(batDauTaiNgam, 2000);
        }
    }

    // Khởi động chiến dịch tải ngầm sau khi trang hiện lên 3 giây (để máy tập trung load mượt giao diện chính trước)
    setTimeout(batDauTaiNgam, 3000);
});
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
// 1. CƠ SỞ DỮ LIỆU CÁC MÔN HỌC MẪU (ĐÃ PHÂN CHIA NĂM HỌC VÀ HỌC KỲ)
const SYSTEM_COURSE_DATABASE = [
    { code: 'APMA1801', name: 'Đại số tuyến tính', credits: 2, type: 'cn_bb', namHoc: '2025-2026', hocKy: 'Học kì 1' },
    { code: 'APMA1804', name: 'Giải tích hàm một biến', credits: 3, type: 'cn_bb', namHoc: '2025-2026', hocKy: 'Học kì 1' },
    { code: 'APMA1806', name: 'Giải tích vector', credits: 2, type: 'cn_bb', namHoc: '2025-2026', hocKy: 'Học kì 1' },
    { code: 'COMP1010', name: 'Lập trình cơ bản', credits: 3, type: 'cn_bb', namHoc: '2025-2026', hocKy: 'Học kì 1' },
    { code: 'POLI1903', name: 'Pháp luật đại cương', credits: 2, type: 'mc_bb', namHoc: '2025-2026', hocKy: 'Học kì 1' },
    { code: 'POLI2001', name: 'Triết học Mác – Lênin', credits: 3, type: 'mc_bb', namHoc: '2025-2026', hocKy: 'Học kì 1' },
    { code: 'PSYC1001', name: 'Tâm lý học đại cương', credits: 2, type: 'mc_bb', namHoc: '2025-2026', hocKy: 'Học kì 1' },
    { code: 'PHYL2401', name: 'Giáo dục thể chất 1 (Thể dục - Điền kinh)', credits: 1, type: 'gdtc_bb', namHoc: '2025-2026', hocKy: 'Học kì 1' },
    { code: 'APMA1802', name: 'Không gian tuyến tính', credits: 2, type: 'cn_bb', namHoc: '2025-2026', hocKy: 'Học kì 2' },
    { code: 'APMA1805', name: '	Giải tích hàm nhiều biến', credits: 3, type: 'cn_bb', namHoc: '2025-2026', hocKy: 'Học kì 2' },
    { code: 'APMA1807', name: 'Hình học cao cấp hai chiều và ba chiều', credits: 2, type: 'cn_bb', namHoc: '2025-2026', hocKy: 'Học kì 2' },
    { code: 'COMP1013', name: 'Lập trình nâng cao', credits: 3, type: 'cn_bb', namHoc: '2025-2026', hocKy: 'Học kì 2' },
    { code: 'POLI2002', name: '	Kinh tế chính trị học Mác - Lênin', credits: 2, type: 'mc_bb', namHoc: '2025-2026', hocKy: 'Học kì 2' },
    { code: 'POLI2003', name: 'Chủ nghĩa xã hội khoa học', credits: 2, type: 'mc_bb', namHoc: '2025-2026', hocKy: 'Học kì 2' },
    { code: 'EDUC2801', name: 'Phương pháp học tập hiệu quả', credits: 2, type: 'mc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2' },
    { code: 'PSYC1493', name: 'Kỹ năng thích ứng và giải quyết vấn đề', credits: 2, type: 'mc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2' },
    { code: 'PHYL2402', name: 'Giáo dục Thể chất 2 - Bóng chuyền cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'PHYL2403', name: 'Giáo dục Thể chất 2 - Cầu lông cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'PHYL2404', name: 'Giáo dục Thể chất 2 - Đá cầu cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'PHYL2405', name: 'Giáo dục Thể chất 2 - Aerobic cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'PHYL2406', name: 'Giáo dục Thể chất 2 - Bơi lội cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'PHYL2407', name: 'Giáo dục Thể chất 2 - Bóng rổ cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'PHYL2408', name: 'Giáo dục Thể chất 2 - Bóng đá cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'PHYL2409', name: 'Giáo dục Thể chất 2 - Teakwondo cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'PHYL2410', name: 'Giáo dục Thể chất 2 - Khiêu vũ thể thao cơ bản', credits: 1, type: 'gdtc_tc', namHoc: '2025-2026', hocKy: 'Học kì 2', groupNote: 'Giáo dục Thể chất 2' },
    { code: 'APMA1803', name: 'Cấu trúc đại số và ứng dụng', credits: 2, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 1' },
    { code: 'COMP1016', name: 'Cấu trúc dữ liệu', credits: 3, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 1' },
    { code: 'COMP1017', name: 'Lập trình hướng đối tượng', credits: 3, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 1' },
    { code: 'MATH1417', name: 'Hình học vi phân', credits: 3, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 1' },
    { code: 'POLI2005', name: 'Tư tưởng Hồ Chí Minh', credits: 2, type: 'mc_bb', namHoc: '2026-2027', hocKy: 'Học kì 1' },
    { code: 'PSYC2801', name: 'Kỹ năng làm việc nhóm và tư duy sáng tạo', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1' },
    { code: 'EDUC1410', name: 'Giáo dục vì sự phát triển bền vững', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1' },
    { code: 'DOMS2801', name: 'Kỹ thuật chế biến món ăn đãi tiệc', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2802', name: 'Kỹ thuật làm bánh Âu', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2803', name: 'Kỹ thuật làm hoa giấy nhún', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2804', name: 'Kỹ thuật làm hoa giấy nhún 2', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2805', name: 'Kỹ thuật cắt may trang phục nữ thường ngày', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2806', name: 'Kỹ thuật cắt may đầm nữ căn bản', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2807', name: 'Kỹ thuật trang điểm ứng dụng', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2808', name: 'Kỹ thuật cắt tỉa rau củ trang trí món ăn', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2809', name: 'Kỹ thuật làm hoa từ vải voan', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'DOMS2810', name: 'Kỹ thuật pha chế thức uống không cồn', credits: 2, type: 'mc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục đời sống' },
    { code: 'PHYL2411', name: 'Giáo dục Thể chất 3 - Bóng chuyền nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'PHYL2412', name: 'Giáo dục Thể chất 3 - Cầu lông nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'PHYL2413', name: 'Giáo dục Thể chất 3 - Aerobic nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'PHYL2414', name: 'Giáo dục Thể chất 3 - Bóng rổ nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'PHYL2415', name: 'Giáo dục Thể chất 3 - Bơi lội nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'PHYL2416', name: 'Giáo dục Thể chất 3 - Đá cầu nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'PHYL2417', name: 'Giáo dục Thể chất 3 - Bóng đá nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'PHYL2418', name: 'Giáo dục Thể chất 3 - Teakwondo nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'PHYL2419', name: 'Giáo dục Thể chất 3 - Khiêu vũ thể thao nâng cao', credits: 1, type: 'gdtc_tc', namHoc: '2026-2027', hocKy: 'Học kì 1', groupNote: 'Giáo dục Thể chất 3' },
    { code: 'APMA1817', name: 'Toán rời rạc', credits: 2, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'COMP1314', name: 'Trí tuệ nhân tạo', credits: 3, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'COMP1804', name: 'Lập trình Python', credits: 3, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'MATH1413', name: 'Độ đo và tích phân', credits: 3, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'MATH1817', name: 'Phương trình vi phân và đạo hàm riêng', credits: 3, type: 'cn_bb', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'POLI2004', name: 'Lịch sử Đảng cộng sản Việt Nam', credits: 3, type: 'mc_bb', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'MILI2701', name: 'Đường lối quốc phòng và an ninh của Đảng Cộng sản Việt Nam', credits: 3, type: 'ngoai_le', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'MILI2702', name: 'Công tác quốc phòng và an ninh', credits: 2, type: 'ngoai_le', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'MILI2703', name: 'Quân sự chung', credits: 2, type: 'ngoai_le', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'MILI2704', name: 'Kỹ thuật chiến đấu bộ binh và chiến thuật', credits: 4, type: 'ngoai_le', namHoc: '2026-2027', hocKy: 'Học kì 2' },
    { code: 'APMA1818', name: 'Lý thuyết đồ thị', credits: 3, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 1' },
    { code: 'COMP1018', name: 'Cơ sở dữ liệu', credits: 3, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 1' },
    { code: 'COMP1712', name: 'Học máy', credits: 3, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 1' },
    { code: 'MATH1408', name: 'Lý thuyết tối ưu tuyến tính', credits: 3, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 1' },
    { code: 'MATH1703', name: 'Xác suất thống kê', credits: 2, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 1' },
    { code: 'MATH1816', name: 'Giải tích hàm', credits: 2, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 1' },
    { code: 'APMA1810', name: 'Mô hình thống kê', credits: 2, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 2' },
    { code: 'APMA1811', name: 'Thực hành nghề nghiệp', credits: 2, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 2' },
    { code: 'COMP1015', name: 'Nhập môn mạng máy tính', credits: 3, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 2' },
    { code: 'COMP1829', name: 'Quản lý công việc hiệu quả theo Agile', credits: 2, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 2' },
    { code: 'MATH1421', name: 'Đại cương về phương pháp tính', credits: 2, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 2' },
    { code: 'MATH1804', name: 'Lý thuyết tối ưu phi tuyến', credits: 2, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 2' },
    { code: 'PSYC2804', name: 'Phương pháp nghiên cứu khoa học', credits: 2, type: 'chuyen_nganh', namHoc: '2027-2028', hocKy: 'Học kì 2' },
    { code: 'APMA1812', name: 'Thực hành nghề nghiệp 1', credits: 2, type: 'chuyen_nganh', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'COMP1313', name: 'Điện toán đám mây', credits: 3, type: 'chuyen_nganh', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'MATH1825', name: 'Nhập môn phân tích dữ liệu tôpô', credits: 2, type: 'chuyen_nganh', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'PSYC2803', name: '	Khởi nghiệp', credits: 2, type: 'mon_chung', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'APMA1808', name: 'Lý thuyết tối ưu đa mục tiêu', credits: 2, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'APMA1809', name: 'Lý thuyết hồi quy và ứng dụng', credits: 2, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'MATH1707', name: 'Xác suất thống kê nâng cao', credits: 2, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'COMP1315', name: 'Khai thác dữ liệu và ứng dụng', credits: 3, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'COMP1504', name: 'Thị giác máy tính và ứng dụng', credits: 3, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'COMP1715', name: 'Xử lý ngôn ngữ tự nhiên', credits: 3, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 1' },
    { code: 'APMA1813', name: 'Thực tập nghề nghiệp 2', credits: 6, type: 'chuyen_nganh', namHoc: '2028-2029', hocKy: 'Học kì 2' },
    { code: 'APMA1814', name: 'Khóa luận tốt nghiệp', credits: 6, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 2' },
    { code: 'APMA1815', name: 'Hồ sơ tốt nghiệp', credits: 3, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 2' },
    { code: 'APMA1816', name: 'Sản phẩm nghiên cứu', credits: 3, type: 'cn_tc', namHoc: '2028-2029', hocKy: 'Học kì 2' },
];

let currentFilteredSysCourses = [];

// 2. XÂY DỰNG BỘ LỌC NĂM HỌC / HỌC KỲ CHO MODAL GPA
function buildGpaSystemFilters() {
    let nHocs = [...new Set(SYSTEM_COURSE_DATABASE.map(item => item.namHoc).filter(Boolean))].sort().reverse();
    let hKys = [...new Set(SYSTEM_COURSE_DATABASE.map(item => item.hocKy).filter(Boolean))].sort();
    
    let nhHtml = '<option value="">-- Tất cả năm học --</option>'; 
    nHocs.forEach(nh => nhHtml += `<option value="${nh}">${nh}</option>`); 
    $('#gpaSysNamHocFilter').html(nhHtml);
    
    let hkHtml = '<option value="">-- Tất cả học kỳ --</option>'; 
    hKys.forEach(hk => hkHtml += `<option value="${hk}">${hk}</option>`); 
    $('#gpaSysHocKyFilter').html(hkHtml);
}

// 3. MỞ MODAL BẢNG TRA CỨU & RESET TRẠNG THÁI CHECKBOX
function openGpaSystemSelectModal() {
    buildGpaSystemFilters();
    $('#txtSearchGpaSysCourse').val('');
    $('#selectGpaSysCategory').val('all');
    $('#gpaSysNamHocFilter').val('');
    $('#gpaSysHocKyFilter').val('');
    $('#cbGpaSysSelectAll').prop('checked', false);
    
    currentFilteredSysCourses = [...SYSTEM_COURSE_DATABASE];
    renderGpaSystemCoursesTable(currentFilteredSysCourses);
    updateGpaSelectedCount();
    $('#gpaSystemSelectModal').modal('show');
}

// RENDER BẢNG MÔN HỌC GOM NHÓM THEO HỌC KỲ VÀ PHÂN LOẠI (BẮT BUỘC/TỰ CHỌN)
// RENDER BẢNG MÔN HỌC GOM NHÓM THEO HỌC KỲ VÀ PHÂN LOẠI (BẮT BUỘC/TỰ CHỌN)
function renderGpaSystemCoursesTable(dataset) {
    let tbody = $('#gpaSystemCoursesTableBody');
    if (!dataset || dataset.length === 0) {
        tbody.html('<tr><td colspan="5" class="text-center text-muted py-5"><i class="fa-solid fa-box-open fs-3 mb-2"></i><br>Không tìm thấy môn học phù hợp với điều kiện lọc!</td></tr>');
        return;
    }

    let groupedData = {};
    dataset.forEach((course) => {
        let groupKey = `${course.namHoc} - ${course.hocKy}`; 
        
        if (!groupedData[groupKey]) {
            groupedData[groupKey] = { bat_buoc: [], tu_chon: [], khac: [] };
        }

        let t = course.type || '';
        if (t.endsWith('_tc') || t === 'tu_chon') {
            groupedData[groupKey].tu_chon.push(course);
        } else if (t.endsWith('_bb') || t === 'bat_buoc' || t === 'chuyen_nganh' || t === 'mon_chung' || t === 'ngoai_le') {
            groupedData[groupKey].bat_buoc.push(course);
        } else {
            groupedData[groupKey].khac.push(course);
        }
    });

    let html = '';
    
    for (let groupKey in groupedData) {
        let safeGroupId = groupKey.replace(/[^a-zA-Z0-9]/g, '_');

        // --- DÒNG CẤP 1: HỌC KỲ ---
        html += `
        <tr style="background-color: #aebfd1; border-bottom: 1px solid #154c79;">
            <td colspan="5" class="py-2 px-3">
                <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <span class="fw-bold text-dark" style="font-size: 15px;">${groupKey}</span>
                    <button type="button" class="btn btn-sm fw-bold px-3 py-1 shadow-sm" style="font-size: 12px; border-radius: 50px; background-color: rgba(255,255,255,0.6); color: #154c79; border: 1px solid #154c79;" onclick="toggleSelectSemesterGroup('${safeGroupId}')">
                        <i class="fa-solid fa-check-double me-1"></i> Chọn tất cả
                    </button>
                </div>
            </td>
        </tr>`;

        // Hàm vẽ từng nhóm Bắt buộc / Tự chọn
        const renderSubGroup = (coursesArr, titleText, bgColor) => {
            if (!coursesArr || coursesArr.length === 0) return; 

            // --- DÒNG CẤP 2: BẮT BUỘC / TỰ CHỌN ---
            html += `
            <tr style="background-color: ${bgColor}; border-bottom: 1px solid #154c79;">
                <td colspan="5" class="py-2 px-3 fw-bold text-dark" style="font-size: 14.5px;">${titleText}</td>
            </tr>`;

            coursesArr.forEach((course) => {
                let typeBadge = '';
                let t = course.type || '';
                
                if (t.startsWith('cn_') || t === 'chuyen_nganh') typeBadge = '<span class="badge bg-primary">Chuyên ngành</span>';
                else if (t.startsWith('mc_') || t === 'mon_chung') typeBadge = '<span class="badge bg-success">Môn chung</span>';
                else if (t.startsWith('gdtc_') || t === 'ngoai_le') typeBadge = '<span class="badge bg-secondary">GDTC & GDQP</span>';
                else typeBadge = '<span class="badge bg-dark">Khác</span>';

                // Kiểm tra xem môn đã được thêm vào GPA hay chưa
                let isAlreadyAdded = myGPADataset.some(c => c.code === course.code || c.name.toLowerCase() === course.name.toLowerCase());
                
                // Hiển thị ô Checkbox hoặc Dấu tít xanh ở CỘT ĐẦU TIÊN
                let firstColHtml = '';
                if (isAlreadyAdded) {
                    firstColHtml = `<i class="fa-solid fa-circle-check text-success fs-5" title="Môn này đã có trong bảng điểm GPA"></i>`;
                } else {
                    firstColHtml = `<input type="checkbox" class="form-check-input cb-gpa-sys-item" value="${course.code}" onchange="updateGpaSelectedCount()" onclick="event.stopPropagation();">`;
                }

                let rowStyle = isAlreadyAdded ? 'background-color: #f1f5f9; opacity: 0.65;' : 'cursor: pointer;';
                let groupBadge = course.groupNote ? `<br><small class="text-info fw-bold" style="font-size: 11.5px;"><i class="fa-solid fa-layer-group me-1"></i>Nhóm: ${course.groupNote}</small>` : '';

                html += `
                <tr class="semester-row-${safeGroupId}" style="${rowStyle}" onclick="toggleGpaSysRowCheckbox(this, event, ${isAlreadyAdded})">
                    <!-- CỘT ĐẦU TIÊN: HIỂN THỊ CHECKBOX HOẶC DẤU TÍT XANH -->
                    <td class="text-center align-middle" style="width: 60px;">
                        ${firstColHtml}
                    </td>
                    <td class="text-center font-monospace fw-bold text-secondary align-middle" style="width: 15%;">${course.code}</td>
                    <td class="fw-bold text-dark align-middle">
                        ${course.name}
                        ${groupBadge}
                    </td>
                    <td class="text-center fw-bold text-primary align-middle" style="width: 12%;">${course.credits}</td>
                    <td class="text-center align-middle" style="width: 20%;">${typeBadge}</td>
                </tr>`;
            });
        };

        renderSubGroup(groupedData[groupKey].bat_buoc, 'Bắt buộc', '#fca5a5');
        renderSubGroup(groupedData[groupKey].tu_chon, 'Tự chọn', '#fca5a5');
        renderSubGroup(groupedData[groupKey].khac, 'Các môn khác', '#e2e8f0');
    }

    tbody.html(html);
}
// 5. CÁC HÀM TƯƠNG TÁC CHECKBOX & LỌC DỮ LIỆU
function toggleGpaSysRowCheckbox(rowElem, event, isAlreadyAdded) {
    if (isAlreadyAdded) return;
    let cb = $(rowElem).find('.cb-gpa-sys-item');
    if (cb.length && !cb.is(':disabled')) {
        cb.prop('checked', !cb.is(':checked'));
        updateGpaSelectedCount();
    }
}

// Chỉ chọn tất cả các môn ĐANG HIỂN THỊ trên bảng
function toggleSelectAllGpaSysCourses(masterCb) {
    let isChecked = $(masterCb).is(':checked');
    
    // Chỉ chọn các ô checkbox thuộc các dòng hiện đang hiển thị trên bảng (không bị ẩn bởi bộ lọc)
    $('#gpaSystemCoursesTableBody tr:not([style*="display: none"]) .cb-gpa-sys-item:not(:disabled)').prop('checked', isChecked);
    
    updateGpaSelectedCount();
}

// Chọn nhanh tất cả các môn trong một học kỳ cụ thể
function toggleSelectSemesterGroup(safeGroupId) {
    let rows = $(`.semester-row-${safeGroupId}`);
    let checkboxes = rows.find('.cb-gpa-sys-item:not(:disabled)');
    
    let allChecked = true;
    checkboxes.each(function() {
        if (!$(this).is(':checked')) {
            allChecked = false;
            return false;
        }
    });

    checkboxes.prop('checked', !allChecked);
    updateGpaSelectedCount();
}

function updateGpaSelectedCount() {
    let count = $('.cb-gpa-sys-item:checked').length;
    $('#gpaSelectedCountText').text(`Đã chọn: ${count} môn`);
}

function filterGpaSystemCourses() {
    let filterNH = $('#gpaSysNamHocFilter').val();
    let filterHK = $('#gpaSysHocKyFilter').val();
    let selectedType = $('#selectGpaSysCategory').val();
    let keyword = $('#txtSearchGpaSysCourse').val().toLowerCase().trim();

    currentFilteredSysCourses = SYSTEM_COURSE_DATABASE.filter(c => {
        let matchNH = filterNH === "" || c.namHoc === filterNH;
        let matchHK = filterHK === "" || c.hocKy === filterHK;
        let matchType = selectedType === 'all' || c.type === selectedType;
        let matchKeyword = keyword === '' || c.code.toLowerCase().includes(keyword) || c.name.toLowerCase().includes(keyword);
        
        return matchNH && matchHK && matchType && matchKeyword;
    });

    $('#cbGpaSysSelectAll').prop('checked', false);
    renderGpaSystemCoursesTable(currentFilteredSysCourses);
    updateGpaSelectedCount();
}

// 7. THÊM NHIỀU MÔN VÀO GPA CÙNG LÚC
function addSelectedGpaCoursesToDataset() {
    let selectedCodes = [];
    $('.cb-gpa-sys-item:checked').each(function() {
        selectedCodes.push($(this).val());
    });

    if (selectedCodes.length === 0) {
        alert("Vui lòng tích chọn ít nhất 1 môn học!");
        return;
    }

    let addedCount = 0;
    selectedCodes.forEach(code => {
        let courseTemplate = SYSTEM_COURSE_DATABASE.find(c => c.code === code);
        if (courseTemplate) {
            let newCourse = {
                id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
                code: courseTemplate.code,
                name: courseTemplate.name,
                credits: courseTemplate.credits,
                type: courseTemplate.type,
		namHoc: courseTemplate.namHoc || "",
hocKy: normalizeGpaHocKy(courseTemplate.hocKy || ""),
                note: courseTemplate.groupNote || "", // TỰ ĐỘNG GÁN GHI CHÚ NHÓM
                columns: [
                    { name: "Cột 1", percent1: "", score1: "", percent2: "", score2: "", percent3: "", score3: "" },
                    { name: "Cột 2", percent1: "", score1: "", percent2: "", score2: "", percent3: "", score3: "" }
                ],
                majors: ['1']
            };

            myGPADataset.push(newCourse);
            addedCount++;
        }
    });

    $('#gpaSystemSelectModal').modal('hide');
    renderGPAList(true);
    alert(`Đã thêm thành công ${addedCount} môn học vào Bảng tính GPA của bạn!`);
}
// --- BỘ CÔNG CỤ HỖ TRỢ ADMIN TẠO DEADLINE (CÓ NHẬP TAY + CHỌN LỊCH) ---
window.insertDeadlineTag = function(targetCol, btnEl, event) {
    if (event) event.preventDefault();
    
    // Xóa popup cũ nếu nhấn lại nút
    let existingPicker = $(btnEl).next('.quick-dl-picker');
    if (existingPicker.length) {
        existingPicker.remove();
        return;
    }
    
    $('.quick-dl-picker').remove(); // Đóng các popup ở ô khác (nếu có)
    
    // Render khung Popup thông minh (Có 2 tùy chọn nhập)
    let pickerHtml = `
        <div class="quick-dl-picker mt-2 p-3 border rounded bg-white shadow-lg" style="position: absolute; z-index: 9999; border: 2px solid var(--primary-color) !important; width: 300px;">
            <label class="small fw-bold text-muted mb-1"><i class="fa-solid fa-keyboard me-1"></i> Nhập thủ công:</label>
            <input type="text" class="form-control form-control-sm mb-3 manual-dl" placeholder="VD: 23:59 01/01/2026">
            
            <label class="small fw-bold text-muted mb-1"><i class="fa-regular fa-calendar-days me-1"></i> Hoặc chọn từ lịch:</label>
            <input type="datetime-local" class="form-control form-control-sm mb-3 picker-dl" style="cursor: pointer;">
            
            <div class="d-flex justify-content-end gap-2">
                <button type="button" class="btn btn-sm btn-light border fw-bold" onclick="$(this).closest('.quick-dl-picker').remove()">Hủy</button>
                <button type="button" class="btn btn-sm text-white fw-bold" style="background: var(--primary-color);" onclick="applyQuickDeadline('${targetCol}', this, event)">Chèn ngay</button>
            </div>
        </div>
    `;
    $(btnEl).after(pickerHtml);
};

window.applyQuickDeadline = function(targetCol, applyBtn, event) {
    if (event) event.preventDefault();
    let pickerDiv = $(applyBtn).closest('.quick-dl-picker');
    
    let manualVal = pickerDiv.find('.manual-dl').val().trim();
    let dtVal = pickerDiv.find('.picker-dl').val();
    
    let str = "";
    
    // Ưu tiên lấy ô Nhập tay nếu có dữ liệu, không thì lấy ô Chọn lịch
    if (manualVal) {
        str = `DEADLINE = ${manualVal}`;
    } else if (dtVal) {
        let d = new Date(dtVal);
        let pad = n => String(n).padStart(2, '0');
        str = `DEADLINE = ${pad(d.getHours())}:${pad(d.getMinutes())} ${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()}`;
    } else {
        alert("Vui lòng nhập tay hoặc chọn ngày giờ từ lịch!");
        return;
    }
    
    // Tìm ô Input/Textarea gốc nằm dưới cái Label
    let actualInput = pickerDiv.closest('label').nextAll('textarea, input').first();
    let inputId = actualInput.attr('id');
    
    if (targetCol === 'c3') {
        // Cột Nội dung (Xử lý chèn vào khung soạn thảo nâng cao TinyMCE)
        if (tinymce.get(inputId)) {
            let currentContent = tinymce.get(inputId).getContent();
            tinymce.get(inputId).setContent(currentContent + `<p><strong>${str}</strong></p>`);
        } else {
            let currentVal = actualInput.val();
            actualInput.val(currentVal + (currentVal ? "\n" : "") + str);
        }
    } else {
        // Cột Ghi chú (Ô input bình thường)
        let currentVal = actualInput.val();
        actualInput.val(currentVal + (currentVal ? " | " : "") + str);
    }
    
    pickerDiv.remove(); // Chèn xong tự động tắt popup
};
window.copyTBLink = function(url) {
    navigator.clipboard.writeText(url).then(() => {
        alert("Đã sao chép đường link thông báo thành công!");
    });
};
$(document).ready(function() {
    setTimeout(checkUrlAndOpenThongBao, 1000);
});

function generateThongBaoID(rowIndex, totalRows, isRenLuyen) {
    let yearPrefix = new Date().getFullYear().toString().slice(-2); // Lấy "26" cho năm 2026
    let typePrefix = isRenLuyen ? "RL" : "HT"; // Rèn luyện = RL, Học thuật/Hệ thống = HT
    
    // Tính số thứ tự đếm từ dưới lên: Hàng dưới cùng (rowIndex lớn nhất) sẽ mang số 1
    let orderNumber = totalRows - rowIndex; 
    let numberFormatted = String(orderNumber).padStart(4, '0');
    
    return `${yearPrefix}${typePrefix}${numberFormatted}`; // VD: 26HT0001, 26RL0001
}
// Hàm trả đường dẫn URL trên thanh địa chỉ về trạng thái mặc định (xoá ?tb=...)
function resetUrlToDefault() {
    let cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
    window.history.pushState({ path: cleanUrl }, '', cleanUrl);
}
// Bắt sự kiện click vào các nút trên menu Sidebar và các nút chuyển hướng
$(document).on('click', '.btn-course, .dropdown-item', function() {
    // Trì hoãn 300 mili-giây để giao diện web kịp cập nhật xong class 'active' cho nút mới
    setTimeout(function() {
        pingOnlineStatus(); // Gọi hàm gửi tín hiệu lên máy chủ ngay lập tức
    }, 300);
});
// =========================================================================
// TÍNH NĂNG: ĐỒNG HỒ ĐẾM NGƯỢC ĐỒNG BỘ (FOOTER + IFRAME TÀI LIỆU + IFRAME LATEX)
// =========================================================================

let userCountdownInterval = null;

// 1. Kích hoạt bộ đếm ngược
function startUserCountdown() {
    let hrs = parseInt($('#txtCountHours').val()) || 0;
    let mins = parseInt($('#txtCountMinutes').val()) || 0;
    let secs = parseInt($('#txtCountSeconds').val()) || 0;
    let totalSeconds = (hrs * 3600) + (mins * 60) + secs;

    if (totalSeconds <= 0) {
        alert("Vui lòng chọn thời gian hẹn giờ (Giờ, Phút hoặc Giây lớn hơn 0)!");
        $('#txtCountMinutes').focus();
        return;
    }

    let targetTime = Date.now() + (totalSeconds * 1000);
    localStorage.setItem('user_countdown_target', targetTime.toString());
    localStorage.removeItem('user_countdown_triggered');
    updateCountdownUI();
}

// 2. Hủy bộ đếm ngược
function cancelUserCountdown() {
    localStorage.removeItem('user_countdown_target');
    localStorage.removeItem('user_countdown_triggered');
    localStorage.removeItem('user_countdown_paused_remaining'); // THÊM DÒNG NÀY

    if (userCountdownInterval) clearInterval(userCountdownInterval);
    
    // Ẩn Form ở Footer
    $('#countdownSetupArea').removeClass('d-none');
    $('#countdownDisplayArea').addClass('d-none');
    $('#txtCountHours, #txtCountMinutes, #txtCountSeconds').val('');
    
    // Ép ẩn đồng hồ trên 2 thanh IFRAME
    $('#viewerCountdownClock, #latexCountdownClock').removeClass('d-flex align-items-center').addClass('d-none');
}

// 3. Cập nhật giao diện đếm ngược mỗi giây
function updateCountdownUI() {
    let targetStr = localStorage.getItem('user_countdown_target');
    let pausedStr = localStorage.getItem('user_countdown_paused_remaining');

    if (!targetStr && !pausedStr) {
        $('#countdownSetupArea').removeClass('d-none');
        $('#countdownDisplayArea').addClass('d-none');
        $('#viewerCountdownClock, #latexCountdownClock').removeClass('d-flex align-items-center').addClass('d-none');
        if (userCountdownInterval) clearInterval(userCountdownInterval);
        return;
    }

    // Ép hiển thị đồng hồ trên Footer và 2 thanh IFRAME
    $('#countdownSetupArea').addClass('d-none');
    $('#countdownDisplayArea').removeClass('d-none');
    $('#viewerCountdownClock, #latexCountdownClock').removeClass('d-none').addClass('d-flex align-items-center');

    // Nếu đang trong trạng thái tạm ngưng thì gọi UI Tĩnh
    if (pausedStr) {
        updatePausedUI(parseInt(pausedStr));
        return;
    }

    // Nếu đang chạy
    $('.btn-countdown-pause i').removeClass('fa-play').addClass('fa-pause');
    $('.fa-stopwatch').addClass('fa-spin-slow');

    let targetTime = parseInt(targetStr);
    if (userCountdownInterval) clearInterval(userCountdownInterval);

    function tick() {
        let now = Date.now();
        let distance = targetTime - now;

        if (distance <= 0) {
            clearInterval(userCountdownInterval);
            $('#lblCountdownClock, #lblViewerCountdownClock, #lblLatexCountdownClock').text("00:00:00");
            
            if (!localStorage.getItem('user_countdown_triggered')) {
                localStorage.setItem('user_countdown_triggered', 'true');
                triggerTimeUpAlert();
            }
            setTimeout(() => { cancelUserCountdown(); }, 3000);
        } else {
            let hours = Math.floor(distance / (1000 * 60 * 60));
            let minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            let seconds = Math.floor((distance % (1000 * 60)) / 1000);
            let pad = n => String(n).padStart(2, '0');
            let displayStr = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

            $('#lblCountdownClock, #lblViewerCountdownClock, #lblLatexCountdownClock').text(displayStr);
        }
    }
    tick();
    userCountdownInterval = setInterval(tick, 1000);
}

// 4. Lắng nghe đồng bộ Tab
window.addEventListener('storage', function(e) {
    if (e.key === 'user_countdown_target' || e.key === 'user_countdown_paused_remaining') {
        updateCountdownUI();
    }
    if (e.key === 'user_countdown_triggered' && e.newValue === 'true') {
        triggerTimeUpAlert();
    }
});

$(document).ready(function() { updateCountdownUI(); });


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

window.datLichCache = [];

window.currentDatLichMode = 'all'; // Biến theo dõi đang mở chế độ nào

window.loadDatLichHenView = function(mode = 'kythi') {
    window.currentDatLichMode = (mode === 'cuochop') ? 'cuochop' : 'kythi';
    let isMeeting = (window.currentDatLichMode === 'cuochop');

    resetNavActive();
    $('#datLichSection').removeClass('d-none').toggleClass('meeting-mode', isMeeting);
    $('#btnNavShareCode').addClass('active');

    // Reset tab lọc về Tất cả khi chuyển qua lại
    window.currentExamStatusFilter = 'all';
    $('.exam-tab-btn').removeClass('active');
    $('.exam-tab-btn[data-status="all"]').addClass('active');
    $('#txtSearchExam').val('');

    if (isMeeting) {
        document.title = "Phòng họp & Thảo luận | APMA K51 HCMUE";
        $('#datLichPageTitle').html('<i class="fa-solid fa-video" style="color: #6366f1;"></i> Phòng họp & Thảo luận');
        $('#btnOpenFormDatLich')
            .css('background-color', '#6366f1')
            .html('<i class="fa-solid fa-video me-1"></i> Tạo cuộc họp mới');
        $('#formDatLichArea').css('border-top', '4px solid #6366f1');
        $('#btnSearchDatLich').css('background', '#6366f1');

        // Đổi nhãn 3 tab trạng thái cho Cuộc họp
        $('#icoTabLive').removeClass('text-danger').addClass('text-success');
        $('#lblTabLive').text('Đang họp');
        $('#cntExamLive').removeClass('bg-danger').addClass('bg-success');
        $('#lblTabUpcoming').text('Sắp họp');
        $('#icoTabEnded').removeClass('text-success').addClass('text-secondary');
        $('#lblTabEnded').text('Đã kết thúc');
        $('#cntExamEnded').removeClass('bg-success').addClass('bg-secondary');
        $('#txtSearchExam').attr('placeholder', 'Tìm tên cuộc họp...');

        if (typeof window.setDetailedView === 'function') window.setDetailedView("Tiện ích - Cuộc họp");
        updateSystemUrl('view', 'cuochop');
    } else {
        document.title = "Phòng thi & Kiểm tra | APMA K51 HCMUE";
        $('#datLichPageTitle').html('<i class="fa-solid fa-file-signature text-danger"></i> Phòng thi & Kiểm tra');
        $('#btnOpenFormDatLich')
            .css('background-color', '#e61d4a')
            .html('<i class="fa-solid fa-plus me-1"></i> Tạo kỳ thi mới');
        $('#formDatLichArea').css('border-top', '4px solid #e61d4a');
        $('#btnSearchDatLich').css('background', '#0f4c81');

        // Trả nhãn 3 tab trạng thái về Kỳ thi
        $('#icoTabLive').removeClass('text-success').addClass('text-danger');
        $('#lblTabLive').text('Đang diễn ra');
        $('#cntExamLive').removeClass('bg-success').addClass('bg-danger');
        $('#lblTabUpcoming').text('Sắp tới');
        $('#icoTabEnded').removeClass('text-secondary').addClass('text-success');
        $('#lblTabEnded').text('Luyện lại');
        $('#cntExamEnded').removeClass('bg-secondary').addClass('bg-success');
        $('#txtSearchExam').attr('placeholder', 'Tìm tên kỳ thi...');

        if (typeof window.setDetailedView === 'function') window.setDetailedView("Tiện ích - Kỳ thi");
        updateSystemUrl('view', 'kythi');
    }

    if (window.innerWidth < 992) { sidebar.classList.remove('show'); overlay.classList.remove('show'); }

    closeFormDatLich();
    loadDatLichData();
};
window.toggleExamCourseOther = function() {
    if ($('#selExamCourseForm').val() === 'KHAC') {
        $('#txtDatLichNoiDungKhac').removeClass('d-none').focus();
    } else {
        $('#txtDatLichNoiDungKhac').addClass('d-none').val('');
    }
};
// Nhận diện nền tảng họp từ URL
function detectMeetingPlatform(url) {
    let u = (url || "").toLowerCase();
    if (u.includes('meet.google.com')) return { name: 'Google Meet', icon: 'fa-solid fa-video', color: '#059669' };
    if (u.includes('zoom.us')) return { name: 'Zoom', icon: 'fa-solid fa-video', color: '#2563eb' };
    if (u.includes('teams.microsoft.com') || u.includes('teams.live.com')) return { name: 'MS Teams', icon: 'fa-solid fa-people-group', color: '#4f46e5' };
    if (u.includes('discord.gg') || u.includes('discord.com')) return { name: 'Discord', icon: 'fa-brands fa-discord', color: '#5865f2' };
    if (u.includes('zalo.me')) return { name: 'Zalo Call', icon: 'fa-solid fa-comment-dots', color: '#0068ff' };
    return { name: 'Phòng trực tuyến', icon: 'fa-solid fa-globe', color: '#6366f1' };
}

window.copyMeetingUrl = function(url, btnEl) {
    navigator.clipboard.writeText(url).then(() => {
        let oldHtml = $(btnEl).html();
        $(btnEl).html('<i class="fa-solid fa-check text-success"></i>');
        setTimeout(() => $(btnEl).html(oldHtml), 1800);
    });
};

function buildExamCourseOptionsHtml(includeAll, includeOther) {
    let isMeeting = (window.currentDatLichMode === 'cuochop');
    let html = includeAll
        ? `<option value="">${isMeeting ? '-- Tất cả chủ đề / học phần --' : '-- Tất cả học phần --'}</option>`
        : '';

    if (isMeeting && !includeAll) {
        html += `<optgroup label="🤝 Chủ đề họp chung">
            <option value="Họp nhóm chung">Họp nhóm chung</option>
            <option value="Ôn thi / Giải đề">Ôn thi / Giải đề</option>
            <option value="Thảo luận Đồ án / Tiểu luận">Thảo luận Đồ án / Tiểu luận</option>
            <option value="Sinh hoạt lớp / Ban cán sự">Sinh hoạt lớp / Ban cán sự</option>
        </optgroup>`;
    }

    if (typeof SYSTEM_COURSE_DATABASE !== 'undefined') {
        let grouped = {};
        let seenNames = new Set();

        SYSTEM_COURSE_DATABASE.forEach(c => {
            let cleanName = (c.name || '').replace(/\t/g, '').trim();
            if (!cleanName || seenNames.has(cleanName)) return;
            seenNames.add(cleanName);

            let groupKey = `${c.namHoc || 'Khác'} - ${c.hocKy || ''}`.trim();
            if (!grouped[groupKey]) grouped[groupKey] = [];
            grouped[groupKey].push({ code: c.code, name: cleanName });
        });

        for (let groupKey in grouped) {
            html += `<optgroup label="🎓 ${groupKey}">`;
            grouped[groupKey].forEach(c => {
                html += `<option value="${c.name}">${c.code} - ${c.name}</option>`;
            });
            html += `</optgroup>`;
        }
    }

    if (includeOther) {
        html += `<optgroup label="📌 Khác"><option value="KHAC">-- Nhập chủ đề / học phần khác --</option></optgroup>`;
    }
    return html;
}

function populateExamCourseFilter() {
    let select = $('#filterExamCourse');
    if (!select.length) return;
    select.html(buildExamCourseOptionsHtml(true, false));
}

function populateExamCourseFormSelect() {
    let sel = $('#selExamCourseForm');
    if (!sel.length) return;
    sel.html(buildExamCourseOptionsHtml(false, true));
}

window.currentExamStatusFilter = 'all';

function loadDatLichData() {
    let isMeeting = (window.currentDatLichMode === 'cuochop');
    populateExamCourseFilter();
    $('#examCardsGrid').html(`
        <div class="col-12 text-center py-5 text-muted">
            <i class="fa-solid fa-spinner fa-spin fs-2 mb-2" style="color: ${isMeeting ? '#6366f1' : '#0f4c81'};"></i><br>
            Đang tải danh sách ${isMeeting ? 'cuộc họp' : 'kỳ thi'}...
        </div>
    `);

    $.ajax({
        url: SCRIPT_URL + "?action=getDatLichHenData",
        method: "GET",
        dataType: "json",
        success: function(data) {
            window.datLichCache = data || [];
            renderDatLichTable();
        },
        error: function() {
            $('#examCardsGrid').html(`
                <div class="col-12 text-center text-danger py-5">
                    <i class="fa-solid fa-triangle-exclamation fs-3 mb-2"></i><br>
                    Không thể tải dữ liệu!
                </div>
            `);
        }
    });
}

window.filterExamStatus = function(status, btnEl) {
    window.currentExamStatusFilter = status;
    $('.exam-tab-btn').removeClass('active');
    if (btnEl) $(btnEl).addClass('active');
    renderExamCards();
};

// Ẩn/hiện ô nhập Thời gian bắt đầu khi chọn trạng thái "Sắp họp" / "Sắp diễn ra"
window.toggleDatLichTimeInput = function() {
    let statusVal = $('#selExamStatusForm').val();
    let isMeeting = (window.currentDatLichMode === 'cuochop');

    if (statusVal === 'upcoming') {
        $('#datLichStartTimeGroup').removeClass('d-none');
        $('#lblDatLichStartTime').html(isMeeting
            ? 'Thời gian bắt đầu họp <span class="text-danger">*</span>'
            : 'Thời gian mở đề (Tùy chọn)');

        // Chia lại 2 hàng cân đối: Hàng 1 (6 + 6), Hàng 2 (4 + 4 + 4)
        $('#datLichTenGroup').attr('class', 'col-md-6');
        $('#datLichCourseGroup').attr('class', 'col-md-6');
        $('#datLichStatusGroup').attr('class', 'col-md-4');
        $('#datLichStartTimeGroup').attr('class', 'col-md-4');
        $('#datLichUrlGroup').attr('class', 'col-md-4');

        // Gợi ý sẵn thời điểm gần nhất (tròn 30 phút tiếp theo) nếu ô đang trống
        if (!$('#txtDatLichStartTime').val()) {
            let d = new Date(Date.now() + 30 * 60 * 1000);
            d.setSeconds(0, 0);
            let pad = n => String(n).padStart(2, '0');
            $('#txtDatLichStartTime').val(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`);
        }
    } else {
        $('#datLichStartTimeGroup').addClass('d-none');
        // Trả lại 1 hàng gọn như ban đầu: 4 + 3 + 2 + 3 = 12
        $('#datLichTenGroup').attr('class', 'col-md-4');
        $('#datLichCourseGroup').attr('class', 'col-md-3');
        $('#datLichStatusGroup').attr('class', 'col-md-2');
        $('#datLichUrlGroup').attr('class', 'col-md-3');
    }
};

// Bóc tách thông tin hẹn giờ từ tiêu đề: [Sắp họp|HH:mm DD/MM/YYYY]
function parseScheduledStartInfo(title) {
    let raw = String(title || "").trim();
    let match = raw.match(/^\[(Sắp họp|Sắp diễn ra)(?:\|(\d{1,2}):(\d{2})\s+(\d{1,2})\/(\d{1,2})\/(\d{4}))?\]\s*/i);
    if (!match) {
        return { hasUpcomingTag: false, scheduledDate: null, formattedTime: "", inputVal: "" };
    }
    if (match[2] && match[4]) {
        let hh = parseInt(match[2], 10);
        let min = parseInt(match[3], 10);
        let dd = parseInt(match[4], 10);
        let mm = parseInt(match[5], 10);
        let yyyy = parseInt(match[6], 10);
        let d = new Date(yyyy, mm - 1, dd, hh, min, 0);
        let pad = n => String(n).padStart(2, '0');
        return {
            hasUpcomingTag: true,
            scheduledDate: d,
            formattedTime: `${pad(hh)}:${pad(min)} - ${pad(dd)}/${pad(mm)}/${yyyy}`,
            inputVal: `${yyyy}-${pad(mm)}-${pad(dd)}T${pad(hh)}:${pad(min)}`
        };
    }
    return { hasUpcomingTag: true, scheduledDate: null, formattedTime: "", inputVal: "" };
}

function detectExamStatus(item) {
    let t = (item.title || "").toLowerCase();
    if (t.includes("đã kết thúc") || t.includes("luyện lại") || t.includes("ôn tập")) return 'ended';

    let sched = parseScheduledStartInfo(item.title);
    if (sched.hasUpcomingTag) {
        // Tới thời điểm hẹn -> tự động chuyển sang "live" (Đang họp / Đang diễn ra)
        if (sched.scheduledDate && Date.now() >= sched.scheduledDate.getTime()) {
            return 'live';
        }
        return 'upcoming';
    }

    if (t.includes("sắp diễn ra") || t.includes("sắp họp") || t.includes("sắp mở") || t.includes("chưa mở")) return 'upcoming';
    return 'live';
}

function renderDatLichTable() {
    renderExamCards();
}

// Bộ đếm ngược real-time cho các thẻ "Sắp họp" / "Sắp diễn ra"
if (!window.datLichAutoSwitchInterval) {
    window.datLichAutoSwitchInterval = setInterval(function() {
        if ($('#datLichSection').hasClass('d-none')) return;

        let now = Date.now();
        let needRerender = false;

        $('.meeting-countdown-pill').each(function() {
            let startTs = parseInt($(this).attr('data-start-ts'), 10);
            if (!startTs) return;

            let diff = startTs - now;
            if (diff <= 0) {
                needRerender = true;
            } else {
                let days = Math.floor(diff / 86400000);
                let hrs = Math.floor((diff % 86400000) / 3600000);
                let mins = Math.floor((diff % 3600000) / 60000);
                let secs = Math.floor((diff % 60000) / 1000);
                let pad = n => String(n).padStart(2, '0');
                let text = days > 0
                    ? `Bắt đầu sau: ${days} ngày ${pad(hrs)}:${pad(mins)}:${pad(secs)}`
                    : `Bắt đầu sau: ${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
                $(this).html(`<i class="fa-solid fa-hourglass-half fa-spin-slow"></i> ${text}`);
            }
        });

        if (needRerender) {
            renderExamCards();
            if (typeof checkNewDatLichGlobal === 'function') checkNewDatLichGlobal();
        }
    }, 1000);
}

window.renderExamCards = function() {
    let grid = $('#examCardsGrid');
    let allData = window.datLichCache || [];
    let isMeetingMode = (window.currentDatLichMode === 'cuochop');

    let modeEntries = allData
        .map((item, idx) => ({ item, originalIndex: idx }))
        .filter(({ item }) => {
            let nd = (item.noiDung || "").trim();
            let itemIsMeeting = nd.startsWith('Cuộc họp');
            return isMeetingMode ? itemIsMeeting : !itemIsMeeting;
        });

    let cntAll = modeEntries.length, cntLive = 0, cntUpcoming = 0, cntEnded = 0;
    modeEntries.forEach(({ item }) => {
        let st = detectExamStatus(item);
        if (st === 'live') cntLive++;
        else if (st === 'upcoming') cntUpcoming++;
        else cntEnded++;
    });
    $('#cntExamAll').text(cntAll);
    $('#cntExamLive').text(cntLive);
    $('#cntExamUpcoming').text(cntUpcoming);
    $('#cntExamEnded').text(cntEnded);

    let statusFilter = window.currentExamStatusFilter || 'all';
    let courseFilter = ($('#filterExamCourse').val() || '').toLowerCase().trim();
    let keyword = ($('#txtSearchExam').val() || '').toLowerCase().trim();

    let filtered = modeEntries.filter(({ item }) => {
        let st = detectExamStatus(item);
        let noiDung = (item.noiDung || "").toLowerCase();
        let title = (item.title || "").toLowerCase();
        let author = (item.authorName || "").toLowerCase();

        let matchStatus = (statusFilter === 'all' || st === statusFilter);
        let matchCourse = (courseFilter === '' || noiDung.includes(courseFilter) || title.includes(courseFilter));
        let matchKeyword = (keyword === '' || title.includes(keyword) || noiDung.includes(keyword) || author.includes(keyword));
        return matchStatus && matchCourse && matchKeyword;
    });

    if (filtered.length === 0) {
        grid.html(`
            <div class="col-12 text-center py-5 text-muted bg-white rounded-4 border">
                <i class="fa-solid ${isMeetingMode ? 'fa-video-slash' : 'fa-folder-open'} fs-1 mb-2 opacity-50"></i><br>
                Chưa có ${isMeetingMode ? 'cuộc họp' : 'kỳ thi'} nào phù hợp.
            </div>
        `);
        return;
    }

    let html = '';
    filtered.forEach(({ item, originalIndex }) => {
        let st = detectExamStatus(item);
        let sched = parseScheduledStartInfo(item.title);
        let cleanTitle = (item.title || "").replace(/^\[(Sắp diễn ra|Sắp họp|Luyện lại|Đã kết thúc)(?:\|[^\]]+)?\]\s*/i, '').trim();

        let noiDung = item.noiDung || (isMeetingMode ? "Cuộc họp" : "Kỳ thi");
        let safeTitle = cleanTitle.replace(/'/g, "\\'").replace(/"/g, "&quot;");
        let safeNoiDung = noiDung.replace(/'/g, "\\'").replace(/"/g, "&quot;");
        let shortAuthor = getNaturalShortName(item.authorName);

        let isOwnerOrAdmin = isAdmin || (currentUser && currentUser.mssv && (currentUser.mssv === item.mssv || currentUser.mssv === "51.01.108.008"));
        let ownerBtns = isOwnerOrAdmin ? `
            <button class="btn btn-sm btn-outline-warning rounded-circle" style="width:32px; height:32px;" title="Sửa" onclick="editDatLichPost(${originalIndex})"><i class="fa-solid fa-pen"></i></button>
            <button class="btn btn-sm btn-outline-danger rounded-circle" style="width:32px; height:32px;" title="Xóa" onclick="deleteDatLichPost('${item.rowIndex}')"><i class="fa-solid fa-trash"></i></button>
        ` : '';

        if (isMeetingMode) {
            let topicLabel = noiDung.startsWith('Cuộc họp - ') ? noiDung.substring(11) : noiDung;
            let platform = detectMeetingPlatform(item.url);
            let joinAction = `if(typeof setDetailedView === 'function') setDetailedView('Cuộc họp - ${safeTitle}'); window.open('${item.url}', '_blank');`;

            let statusBadge = '', actionMainBtn = '';
            if (st === 'live') {
                statusBadge = `<span class="meeting-badge-live"><i class="fa-solid fa-circle fa-beat me-1" style="font-size: 8px;"></i> ĐANG HỌP</span>`;
                actionMainBtn = `<button class="btn btn-sm text-white fw-bold px-3 rounded-pill shadow-sm" style="background: linear-gradient(135deg, #4f46e5, #6366f1);" onclick="${joinAction}"><i class="fa-solid fa-video me-1"></i> Tham gia ngay</button>`;
            } else if (st === 'upcoming') {
                statusBadge = `<span class="badge rounded-pill bg-warning text-dark px-3 py-1"><i class="fa-regular fa-clock me-1"></i> SẮP HỌP</span>`;
                actionMainBtn = `<button class="btn btn-sm btn-outline-primary fw-bold px-3 rounded-pill" onclick="${joinAction}"><i class="fa-solid fa-door-open me-1"></i> Phòng chờ</button>`;
            } else {
                statusBadge = `<span class="badge rounded-pill bg-secondary-subtle text-secondary border px-3 py-1"><i class="fa-solid fa-flag-checkered me-1"></i> ĐÃ KẾT THÚC</span>`;
                actionMainBtn = `<button class="btn btn-sm btn-outline-secondary fw-bold px-3 rounded-pill" onclick="${joinAction}"><i class="fa-solid fa-file-lines me-1"></i> Xem lại</button>`;
            }

            let timeInfoHtml = sched.scheduledDate
                ? `<div class="exam-meta-item">
                        <i class="fa-regular fa-calendar-check" style="color: #6366f1;"></i>
                        <span>Bắt đầu: <strong>${sched.formattedTime}</strong></span>
                   </div>
                   ${st === 'upcoming'
                        ? `<div class="meeting-countdown-pill" data-start-ts="${sched.scheduledDate.getTime()}"><i class="fa-solid fa-hourglass-half"></i> Đang tính...</div>`
                        : `<div class="exam-meta-item"><i class="fa-solid fa-circle-check text-success"></i><span>Trạng thái: <strong class="text-success">Đã đến giờ họp</strong></span></div>`
                   }`
                : `<div class="exam-meta-item">
                        <i class="fa-solid fa-clock-rotate-left" style="color: #6366f1;"></i>
                        <span>Cập nhật: <strong>${item.updateTime || 'Gần đây'}</strong></span>
                   </div>`;

            html += `
            <div class="col-12 col-md-6 col-lg-4">
                <div class="meeting-card-modern status-${st} h-100 d-flex flex-column">
                    <div class="d-flex justify-content-between align-items-center mb-2 gap-2">
                        ${statusBadge}
                        <span class="meeting-platform-pill">
                            <i class="${platform.icon}" style="color: ${platform.color};"></i> ${platform.name}
                        </span>
                    </div>

                    <div class="meeting-topic-tag mb-1">
                        <i class="fa-solid fa-users me-1"></i> ${topicLabel}
                    </div>
                    <h5 class="exam-card-title mb-3">${cleanTitle}</h5>

                    <div class="meeting-meta-grid mb-3">
                        ${timeInfoHtml}
                        <div class="exam-meta-item">
                            <i class="fa-solid fa-arrow-up-right-from-square" style="color: #059669;"></i>
                            <span>Hình thức: <strong>Họp trực tuyến (${platform.name})</strong></span>
                        </div>
                    </div>

                    <div class="mt-auto pt-3 border-top d-flex justify-content-between align-items-center gap-2">
                        <small class="text-muted fw-semibold">
                            <i class="fa-solid fa-user-tie me-1"></i> Chủ trì: ${shortAuthor}
                        </small>
                        <div class="d-flex gap-1 align-items-center">
                            <button class="btn btn-sm btn-light border rounded-circle" style="width:32px; height:32px;" title="Sao chép link họp" onclick="copyMeetingUrl('${item.url}', this)">
                                <i class="fa-regular fa-copy text-secondary"></i>
                            </button>
                            ${ownerBtns}
                            ${actionMainBtn}
                        </div>
                    </div>
                </div>
            </div>`;
        } else {
            let isKyThi = noiDung.startsWith('Kỳ thi');
            let courseLabel = noiDung.startsWith('Kỳ thi - ') ? noiDung.substring(9) : noiDung;
            let openClickAction = isKyThi
                ? `if(typeof setDetailedView === 'function') setDetailedView('${safeNoiDung} - ${safeTitle}'); openDocumentViewer('${item.url}', '${safeTitle}');`
                : `if(typeof setDetailedView === 'function') setDetailedView('TEMP - ${safeNoiDung} - ${safeTitle}'); window.open('${item.url}', '_blank');`;

            let statusBadge = '', actionMainBtn = '';
            if (st === 'live') {
                statusBadge = `<span class="exam-badge-live"><i class="fa-solid fa-circle fa-beat me-1" style="font-size: 8px;"></i> ĐANG DIỄN RA</span>`;
                actionMainBtn = `<button class="btn btn-sm text-white fw-bold px-3 rounded-pill shadow-sm" style="background: linear-gradient(135deg, #e61d4a, #be123c);" onclick="${openClickAction}"><i class="fa-solid fa-play me-1"></i> ${isKyThi ? 'Vào thi ngay' : 'Mở ngay'}</button>`;
            } else if (st === 'upcoming') {
                statusBadge = `<span class="badge rounded-pill bg-warning text-dark px-3 py-1"><i class="fa-solid fa-hourglass-half me-1"></i> SẮP DIỄN RA</span>`;
                actionMainBtn = `<button class="btn btn-sm btn-secondary fw-bold px-3 rounded-pill" disabled><i class="fa-solid fa-lock me-1"></i> Chưa mở</button>`;
            } else {
                statusBadge = `<span class="badge rounded-pill bg-success-subtle text-success border border-success-subtle px-3 py-1"><i class="fa-solid fa-rotate-left me-1"></i> LUYỆN LẠI</span>`;
                actionMainBtn = `<button class="btn btn-sm text-white fw-bold px-3 rounded-pill shadow-sm" style="background: #0f4c81;" onclick="${openClickAction}"><i class="fa-solid fa-book-open me-1"></i> Xem lại</button>`;
            }

            let examTimeHtml = sched.scheduledDate
                ? `<div class="exam-meta-item">
                        <i class="fa-regular fa-calendar-check text-primary"></i>
                        <span>Mở đề lúc: <strong>${sched.formattedTime}</strong></span>
                   </div>
                   ${st === 'upcoming' ? `<div class="meeting-countdown-pill" data-start-ts="${sched.scheduledDate.getTime()}"><i class="fa-solid fa-hourglass-half"></i> Đang tính...</div>` : ''}`
                : `<div class="exam-meta-item">
                        <i class="fa-solid fa-clock-rotate-left text-primary"></i>
                        <span>Cập nhật: <strong>${item.updateTime || 'Gần đây'}</strong></span>
                   </div>`;

            html += `
            <div class="col-12 col-md-6 col-lg-4">
                <div class="exam-card-modern status-${st} h-100 d-flex flex-column">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        ${statusBadge}
                        <span class="badge rounded-pill" style="background: #e0f2fe; color: #0f4c81; font-size: 11.5px;">
                            <i class="fa-solid fa-file-pen me-1"></i> ${isKyThi ? 'Phòng thi' : 'Liên kết'}
                        </span>
                    </div>

                    <div class="exam-course-tag mb-1">
                        <i class="fa-solid fa-book-open me-1"></i> ${courseLabel}
                    </div>
                    <h5 class="exam-card-title mb-3">${cleanTitle}</h5>

                    <div class="exam-meta-grid mb-3">
                        ${examTimeHtml}
                        <div class="exam-meta-item">
                            <i class="fa-solid fa-desktop text-danger"></i>
                            <span>Hình thức: <strong>${isKyThi ? 'Làm trực tiếp (Iframe)' : 'Mở liên kết ngoài'}</strong></span>
                        </div>
                    </div>

                    <div class="mt-auto pt-3 border-top d-flex justify-content-between align-items-center gap-2">
                        <small class="text-muted fw-semibold">
                            <i class="fa-solid fa-user-pen me-1"></i> ${shortAuthor}
                        </small>
                        <div class="d-flex gap-1 align-items-center">
                            ${ownerBtns}
                            ${actionMainBtn}
                        </div>
                    </div>
                </div>
            </div>`;
        }
    });

    grid.html(html);
};

window.searchDatLich = function() {
    renderExamCards();
};

function configureDatLichFormUI(isEdit) {
    let isMeeting = (window.currentDatLichMode === 'cuochop');
    if (isMeeting) {
        $('#formDatLichTitle')
            .removeClass('text-danger')
            .css('color', '#4f46e5')
            .html(isEdit
                ? '<i class="fa-solid fa-pen-to-square me-2"></i>Chỉnh sửa cuộc họp'
                : '<i class="fa-solid fa-video me-2"></i>Tạo cuộc họp mới');
        $('#lblDatLichTen').html('Tiêu đề cuộc họp <span class="text-danger">*</span>');
        $('#txtDatLichTen').attr('placeholder', 'VD: Họp phân công Đồ án OOP...');
        $('#lblDatLichCourse').html('Chủ đề / Học phần <span class="text-danger">*</span>');
        $('#lblDatLichUrl').html('Link phòng họp (Meet / Zoom / Teams) <span class="text-danger">*</span>');
        $('#selExamStatusForm').html(`
            <option value="live">🟢 Đang họp</option>
            <option value="upcoming">📅 Sắp họp (Hẹn giờ tự mở)</option>
            <option value="ended">📁 Đã kết thúc</option>
        `);
        $('#btnSaveDatLich').css('background-color', '#6366f1').html('<i class="fa-solid fa-floppy-disk me-1"></i> Lưu cuộc họp');
    } else {
        $('#formDatLichTitle')
            .addClass('text-danger')
            .css('color', '')
            .html(isEdit
                ? '<i class="fa-solid fa-pen-to-square me-2"></i>Chỉnh sửa kỳ thi'
                : '<i class="fa-solid fa-file-circle-plus me-2"></i>Tạo kỳ thi mới');
        $('#lblDatLichTen').html('Tên kỳ thi / Đề thi <span class="text-danger">*</span>');
        $('#txtDatLichTen').attr('placeholder', 'VD: Thi thử Giữa kỳ - Đề số 01...');
        $('#lblDatLichCourse').html('Học phần <span class="text-danger">*</span>');
        $('#lblDatLichUrl').html('Đường dẫn đề thi (URL) <span class="text-danger">*</span>');
        $('#selExamStatusForm').html(`
            <option value="live">🔴 Đang diễn ra</option>
            <option value="upcoming">⏳ Sắp diễn ra (Hẹn giờ tự mở)</option>
            <option value="ended">📦 Luyện lại</option>
        `);
        $('#btnSaveDatLich').css('background-color', '#0f4c81').html('<i class="fa-solid fa-floppy-disk me-1"></i> Lưu kỳ thi');
    }
}

function openFormDatLich() {
    let isMeeting = (window.currentDatLichMode === 'cuochop');
    if (!currentUser || currentUser.isGuest) {
        alert(`Vui lòng đăng nhập để tạo ${isMeeting ? 'cuộc họp' : 'kỳ thi'}!`);
        return;
    }
    populateExamCourseFormSelect();
    configureDatLichFormUI(false);

    $('#datLichRowIndex, #txtDatLichTen, #txtDatLichUrl, #txtDatLichNoiDungKhac, #txtDatLichStartTime').val('');
    $('#selExamStatusForm').val('live');
    $('#txtDatLichNoiDungKhac').addClass('d-none');
    toggleDatLichTimeInput();

    $('#formDatLichArea').removeClass('d-none');
    $('html, body').animate({ scrollTop: $('#formDatLichArea').offset().top - 80 }, 300);
}

function closeFormDatLich() {
    $('#formDatLichArea').addClass('d-none');
    $('#datLichRowIndex, #txtDatLichTen, #txtDatLichUrl, #txtDatLichNoiDungKhac, #txtDatLichStartTime').val('');
}

function editDatLichPost(index) {
    let item = window.datLichCache[index];
    if (!item) return;

    populateExamCourseFormSelect();
    configureDatLichFormUI(true);

    $('#datLichRowIndex').val(item.rowIndex);
    $('#txtDatLichUrl').val(item.url);

    let rawTitle = item.title || "";
    let sched = parseScheduledStartInfo(rawTitle);
    let statusVal = detectExamStatus(item);
    let cleanTitle = rawTitle.replace(/^\[(Sắp diễn ra|Sắp họp|Luyện lại|Đã kết thúc)(?:\|[^\]]+)?\]\s*/i, '').trim();

    $('#txtDatLichTen').val(cleanTitle);
    $('#selExamStatusForm').val(statusVal);
    $('#txtDatLichStartTime').val(sched.inputVal || '');
    toggleDatLichTimeInput();

    let nd = item.noiDung || "";
    let tenHP = nd.startsWith('Cuộc họp - ')
        ? nd.substring(11).trim()
        : (nd.startsWith('Kỳ thi - ') ? nd.substring(9).trim() : nd.trim());

    let hasOption = $(`#selExamCourseForm option[value="${tenHP.replace(/"/g, '\\"')}"]`).length > 0;
    if (hasOption) {
        $('#selExamCourseForm').val(tenHP);
        $('#txtDatLichNoiDungKhac').addClass('d-none').val('');
    } else {
        $('#selExamCourseForm').val('KHAC');
        $('#txtDatLichNoiDungKhac').removeClass('d-none').val(tenHP);
    }

    $('#formDatLichArea').removeClass('d-none');
    $('html, body').animate({ scrollTop: $('#formDatLichArea').offset().top - 80 }, 300);
}

function saveDatLichPost() {
    let isMeeting = (window.currentDatLichMode === 'cuochop');
    let rowIndex = $('#datLichRowIndex').val().trim();
    let rawTitle = $('#txtDatLichTen').val().trim();
    let url = $('#txtDatLichUrl').val().trim();
    let statusVal = $('#selExamStatusForm').val();
    let startTimeVal = $('#txtDatLichStartTime').val();

    let selectedCourse = $('#selExamCourseForm').val();
    let tenHP = (selectedCourse === 'KHAC') ? $('#txtDatLichNoiDungKhac').val().trim() : selectedCourse;

    if (!rawTitle || !url || !tenHP) {
        alert(`Vui lòng nhập đầy đủ tiêu đề, ${isMeeting ? 'chủ đề' : 'học phần'} và đường dẫn!`);
        return;
    }
    if (isMeeting && statusVal === 'upcoming' && !startTimeVal) {
        alert("Vui lòng chọn thời gian bắt đầu cuộc họp!");
        $('#txtDatLichStartTime').focus();
        return;
    }
    if (!url.match(/^https?:\/\//i)) url = 'https://' + url;

    let formattedStart = "";
    if (statusVal === 'upcoming' && startTimeVal) {
        let [datePart, timePart] = startTimeVal.split('T');
        let [yyyy, mm, dd] = datePart.split('-');
        formattedStart = `${timePart} ${dd}/${mm}/${yyyy}`;
    }

    let finalTitle = rawTitle;
    if (isMeeting) {
        if (statusVal === 'upcoming') {
            finalTitle = formattedStart ? `[Sắp họp|${formattedStart}] ${rawTitle}` : `[Sắp họp] ${rawTitle}`;
        } else if (statusVal === 'ended') {
            finalTitle = `[Đã kết thúc] ${rawTitle}`;
        }
    } else {
        if (statusVal === 'upcoming') {
            finalTitle = formattedStart ? `[Sắp diễn ra|${formattedStart}] ${rawTitle}` : `[Sắp diễn ra] ${rawTitle}`;
        } else if (statusVal === 'ended') {
            finalTitle = `[Luyện lại] ${rawTitle}`;
        }
    }

    let noiDung = (isMeeting ? "Cuộc họp - " : "Kỳ thi - ") + tenHP;

    let btn = $('#btnSaveDatLich');
    let originalText = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-1"></i> Đang lưu...').prop('disabled', true);

    let isEdit = rowIndex !== "";
    let payload = {
        action: isEdit ? "editDatLichHen" : "addDatLichHen",
        rowIndex: rowIndex, mssv: currentUser.mssv, authorName: currentUser.name,
        title: finalTitle, url: url, noiDung: noiDung
    };

    postToGAS(payload, function(res) {
        alert(res);
        btn.html(originalText).prop('disabled', false);
        closeFormDatLich();
        loadDatLichData();
    }, function() {
        alert("Lỗi kết nối máy chủ!");
        btn.html(originalText).prop('disabled', false);
    });
}

function deleteDatLichPost(rowIndex) {
    let label = (window.currentDatLichMode === 'cuochop') ? "cuộc họp" : "kỳ thi";
    if (!confirm(`Bạn có chắc chắn muốn xóa ${label} này không?`)) return;

    postToGAS({
        action: "deleteDatLichHen",
        rowIndex: rowIndex,
        mssv: currentUser.mssv
    }, function(res) {
        alert(res);
        loadDatLichData();
    }, function() {
        alert("Lỗi kết nối khi gửi yêu cầu xóa!");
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
window.searchDatLich = function() {
    let keyword = $('#txtSearchDatLich').val().toLowerCase().trim();
    let selectedFilter = $('#filterDatLichNoiDung').val();

    let visibleCount = 0;
    $('#emptyDatLichRow').remove(); 

    $('#datLichTableBody tr').each(function() {
        if ($(this).find('td').length === 1 && $(this).find('td').attr('colspan')) {
            $(this).addClass('d-none');
            return; 
        }

        let rowText = $(this).text().toLowerCase();
        let rowNoiDung = $(this).find('td:nth-child(2)').text().trim(); 

        let matchKeyword = keyword === "" || rowText.includes(keyword);
        let matchFilter = false;
        
        if (selectedFilter === "") {
            matchFilter = true;
        } else if (selectedFilter === "Khác") {
            let defaultOptions = ["Kỳ thi", "Đặt lịch hẹn", "Chia sẻ Minh Chứng Rèn luyện", "Chia sẻ Hoạt động Rèn luyện"];
            matchFilter = !defaultOptions.some(opt => rowNoiDung.includes(opt));
        } else if (selectedFilter === "Kỳ thi") {
            matchFilter = rowNoiDung.startsWith('Kỳ thi');
        } else {
            matchFilter = rowNoiDung.includes(selectedFilter);
        }

        if (matchKeyword && matchFilter) {
            $(this).removeClass('d-none');
            visibleCount++;
        } else {
            $(this).addClass('d-none');
        }
    });

    if (visibleCount === 0) {
        $('#datLichTableBody').append(`<tr id="emptyDatLichRow"><td colspan="4" class="text-center py-5 text-muted"><i class="fa-regular fa-calendar-xmark fs-2 mb-2"></i><br>Hiện tại chưa có bài đăng nào.</td></tr>`);
    }
};
// --- BỘ XỬ LÝ XEM VÀ CHỈNH SỬA TIÊU ĐỀ + NỘI DUNG LATEX TRỰC TIẾP FULLSCREEN ---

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
// =======================================================
// TÍNH NĂNG CHÈN NHANH MẪU GIAO DIỆN (BẢNG BÀI TẬP, TIÊU ĐỀ, BẢNG DỮ LIỆU)
// Tương thích với Khung Sửa Nội dung LaTeX (latexEditTextarea)
// =======================================================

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
        if (typeof window.setDetailedView === 'function') {
            if (!$('#datLichSection').hasClass('d-none')) {
                // Nếu đóng khi đang ở trang Kỳ thi / TEMP
                if (window.currentDatLichMode === 'kythi') {
                    window.setDetailedView("Kỳ thi");
                } else {
                    window.setDetailedView("Tiện ích - TEMP");
                }
            } else if (!$('#shareCodeSection').hasClass('d-none')) {
                // Nếu đóng khi đang ở trang Thảo luận ShareCode
                if (!$('#shareContentView').hasClass('d-none')) {
                    window.setDetailedView("Tiện ích - Không gian Code - " + currentShareCategory);
                } else {
                    window.setDetailedView("Tiện ích");
                }
            } else if (typeof currentSheetName !== 'undefined') {
                // Mặc định trả về tên môn học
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

window.loadSidebarCodeSnippets = function(isLatex = false) {
    let sidebarId = isLatex ? '#latexSidebar' : '#iframeSidebar';
    let searchInputId = isLatex ? '#txtLatexSearchCode' : '#txtSidebarSearchCode';
    let listId = isLatex ? '#latexCodeList' : '#sidebarCodeList';

    let searchInput = $(searchInputId);
    let searchBtn = searchInput.next('button');
    let container = $(listId);

    // 1. TRẠNG THÁI ĐANG TẢI
    searchInput.val('').prop('disabled', true).attr('placeholder', 'Đang tải toàn bộ dữ liệu code...');
    searchBtn.prop('disabled', true).html('<i class="fa-solid fa-spinner fa-spin"></i>');
    
    container.html(`
        <div class="text-muted small text-center py-4">
            <i class="fa-solid fa-spinner fa-spin fs-3 mb-2 d-block text-secondary"></i>
            Hệ thống đang đồng bộ kho Code tham khảo...<br>Vui lòng chờ trong giây lát.
        </div>
    `);

    window.allSidebarSnippets = window.allSidebarSnippets || [];

    // 2. HÀM XỬ LÝ DỮ LIỆU TẤT CẢ CÁC MÔN
    const processSnippetsData = (data) => {
        let activeUserObj = JSON.parse(localStorage.getItem('currentUser')) || null;
        let myCleanMssv = activeUserObj ? activeUserObj.mssv.replace(/\./g, "") : "";

        let myCodes = [];
        let otherCodes = [];

        if (data && data.length > 0) {
            data.forEach(row => {
                let contentRaw = row[2] || '';
                
                // MỞ KHÓA: Lấy toàn bộ các bài bắt đầu bằng [SHARECODE| không phân biệt môn học
                if (contentRaw.startsWith('[SHARECODE|')) {
                    // CÁCH MỚI: Tách chuỗi an toàn tuyệt đối không dùng Regex phức tạp
                    let firstLineEnd = contentRaw.indexOf(']');
                    let courseTag = "Khác";
                    let maBai = "Mã code";
                    
                    if (firstLineEnd !== -1) {
                        let tagStr = contentRaw.substring(1, firstLineEnd); // Cắt lấy: SHARECODE|Tên môn|Mã bài
                        let parts = tagStr.split('|');
                        if (parts[1]) courseTag = parts[1].trim();
                        if (parts[2]) maBai = parts[2].trim();
                    }
                    
                    let cleanContent = contentRaw.replace(/^\[SHARECODE\Vert{}.*?\]\s*/, '').trim();
                    let theoryPart = "", codePart = "", langMatch = "cpp";

                    let codeMatch = cleanContent.match(/```(cpp|python|c\+\+|c)?([\s\S]*?)```/i);
                    if (codeMatch) {
                        let rawLang = (codeMatch[1] || "cpp").toLowerCase();
                        langMatch = (rawLang === 'python' || rawLang === 'py') ? 'python' : 'cpp';
                        codePart = codeMatch[2].trim();
                        theoryPart = cleanContent.replace(codeMatch[0], '').trim();
                    } else {
                        theoryPart = cleanContent; 
                    }
                    
                    theoryPart = theoryPart.replace(/<div class="mb-3"><strong>Lời giải lý thuyết:<\/strong><br>/g, '').replace(/<\/div>$/g, '').replace(/<p><\/p>/g, '').trim();
                    
                    let rawAuthor = String(row[1] || '').trim().replace(/[-|]/g, '');
                    let authorCleanMssv = rawAuthor.replace(/\./g, "");
                    let authorName = maskMSSV(rawAuthor); 
                    let isMyCode = (myCleanMssv !== "" && authorCleanMssv === myCleanMssv);
                    if (isMyCode) authorName = "Bạn";

                    if (codePart || theoryPart) {
                        let codeObj = {
                            maBai: maBai, theory: theoryPart, code: codePart, lang: langMatch,
                            author: authorName, course: courseTag, isMine: isMyCode, answer: row[3] || '', rowIndex: row[6] 
                        };
                        if (isMyCode) myCodes.push(codeObj);
                        else otherCodes.push(codeObj);
                    }
                }
            });
        }
        window.allSidebarSnippets = myCodes.concat(otherCodes);
        
        // --- HOÀN TẤT: Mở khóa ô nhập liệu ---
        searchInput.prop('disabled', false).attr('placeholder', 'Tra cứu mã bài tất cả môn...');
        searchBtn.prop('disabled', false).html('<i class="fa-solid fa-magnifying-glass"></i>');
        container.html(`
            <div class="text-muted small text-center py-4">
                <i class="fa-solid fa-magnifying-glass fs-3 mb-2 d-block text-secondary" style="opacity: 0.5;"></i>
                Kho dữ liệu chung đã sẵn sàng.<br>Nhập mã bài để tra cứu toàn hệ thống...
            </div>
        `);
    };

    // 3. CHẠY FETCH DỮ LIỆU
    if (window.cachedShareCodeData) {
        setTimeout(() => processSnippetsData(window.cachedShareCodeData), 300);
    } else {
        $.ajax({
            url: SCRIPT_URL + "?action=getShareCodeData",
            method: "GET",
            dataType: "json",
            success: function(data) {
                window.cachedShareCodeData = data; 
                processSnippetsData(data);
            },
            error: function() {
                searchInput.prop('disabled', true).attr('placeholder', 'Lỗi tải dữ liệu!');
                searchBtn.prop('disabled', true).html('<i class="fa-solid fa-triangle-exclamation"></i>');
                container.html('<div class="text-danger small text-center py-4"><i class="fa-solid fa-triangle-exclamation fs-3 mb-2 d-block"></i> Lỗi kết nối máy chủ! Không thể tải code.</div>');
            }
        });
    }
};

window.searchSidebarCode = function(isLatex = false) {
    let searchInputId = isLatex ? '#txtLatexSearchCode' : '#txtSidebarSearchCode';
    let listId = isLatex ? '#latexCodeList' : '#sidebarCodeList';

    let maBaiSearch = $(searchInputId).val().trim();
    let container = $(listId);

    if (!maBaiSearch) {
        container.html(`<div class="text-muted small text-center py-4"><i class="fa-solid fa-magnifying-glass fs-3 mb-2 d-block text-secondary" style="opacity: 0.5;"></i>Nhập từ khóa để tra cứu mã bài...</div>`);
        return;
    }

    let cleanSearch = maBaiSearch.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

    // Tìm kiếm trong toàn bộ dữ liệu ở RAM (Quét Tên bài, Tên Sinh viên, và Tên môn học)
    window.sidebarCodeCache = window.allSidebarSnippets.filter(item => {
        let safeMaBai = (item.maBai || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        let safeAuthor = (item.author || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        let safeCourse = (item.course || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        
        return safeMaBai.includes(cleanSearch) || safeAuthor.includes(cleanSearch) || safeCourse.includes(cleanSearch);
    });

    let html = '';
    if (window.sidebarCodeCache.length > 0) {
        window.sidebarCodeCache.forEach((item, idx) => {
            let badgeHtml = item.isMine ? `<span class="badge bg-success shadow-sm ms-1" style="font-size: 10px;"><i class="fa-solid fa-user-check me-1"></i>Của bạn</span>` : ``;
            let borderLeftColor = item.isMine ? '#22c55e' : '#0ea5e9'; 

            html += `
            <div class="d-flex justify-content-between align-items-center p-2 mb-2 bg-white shadow-sm" style="border: 1px solid #cbd5e1; border-left: 3px solid ${borderLeftColor}; border-radius: 6px; cursor: pointer; transition: 0.2s;" onmouseover="this.style.background='#f1f5f9';" onmouseout="this.style.background='#ffffff';" onclick="openSidebarCodeViewer(${idx})">
                <div class="text-truncate" style="max-width: 80%;">
                    <strong style="font-size: 13px; color: #1e293b;">${item.maBai || "Mã code"} ${badgeHtml}</strong><br>
                    <small class="text-muted" style="font-size: 11px;"><i class="fa-solid fa-book me-1"></i>${item.course} <span class="mx-1 text-black-50">|</span> <i class="fa-solid fa-user me-1"></i>${item.author}</small>
                </div>
                <i class="fa-solid fa-up-right-from-square text-primary" style="font-size: 12px;"></i>
            </div>`;
        });
    } else {
        html = `<div class="text-muted small text-center py-4"><i class="fa-regular fa-folder-open fs-3 mb-2 d-block"></i>Không tìm thấy dữ liệu cho "${maBaiSearch}".</div>`;
    }
    container.html(html);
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

// HÀM MỞ BẢNG ĐĂNG THÔNG BÁO CHO SINH VIÊN & ADMIN
window.openStudentAddTbModal = function() {
    if (!currentUser || currentUser.isGuest) {
        alert("Vui lòng đăng nhập để có thể đăng thông báo!");
        return;
    }
    
    let isSystemAdmin = currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008");
    let categorySelect = $('#stuTbCategory');
    
    // Đổi giao diện hiển thị tùy theo quyền của tài khoản
    if (isSystemAdmin) {
        $('#studentAddThongBaoModal .modal-title').html('<i class="fa-solid fa-pen-nib me-2"></i>Đăng Thông Báo Mới');
        $('#studentAddThongBaoModal .alert-success').html('<i class="fa-solid fa-circle-check me-1"></i> Bài viết của Admin sẽ được hiển thị công khai ngay lập tức trên hệ thống.');
        $('#btnSubmitStuTb').html('<i class="fa-solid fa-paper-plane me-1"></i> Đăng công khai');
        
        // --- THÊM PHÂN LOẠI "HỆ THỐNG" ĐỘC QUYỀN CHO ADMIN ---
        categorySelect.html(`
            <option value="Hệ thống">Thông báo Hệ thống</option>
            <option value="Học thuật">Học thuật & NCKH</option>
            <option value="Rèn luyện">Hoạt động Rèn luyện</option>
        `);
        categorySelect.val('Hệ thống'); // Mặc định chọn Hệ thống cho Admin
    } else {
        $('#studentAddThongBaoModal .modal-title').html('<i class="fa-solid fa-pen-nib me-2"></i>Đăng Thông Báo Mới (Chờ duyệt)');
        $('#studentAddThongBaoModal .alert-success').html('<i class="fa-solid fa-circle-info me-1"></i> Bài viết của bạn sẽ được hiển thị cho tất cả sinh viên sau khi Ban quản trị phê duyệt.');
        $('#btnSubmitStuTb').html('<i class="fa-solid fa-paper-plane me-1"></i> Gửi phê duyệt');
        
        // --- ẨN "HỆ THỐNG" ĐỐI VỚI SINH VIÊN THƯỜNG ---
        categorySelect.html(`
            <option value="Học thuật">Học thuật & NCKH</option>
            <option value="Rèn luyện">Hoạt động Rèn luyện</option>
        `);
        categorySelect.val('Học thuật'); // Mặc định chọn Học thuật cho Sinh viên
    }
    
    // Reset Form
    $('#stuTbTitle, #stuTbLink, #stuTbDeadline').val('');
    
    if (tinymce.get('studentTbContent')) {
        tinymce.get('studentTbContent').setContent('');
    } else {
        $('#studentTbContent').val('');
    }
    $('#studentAddThongBaoModal').modal('show');
};

// HÀM XỬ LÝ ĐẨY BÀI VIẾT LÊN SERVER
window.submitStudentThongBao = function() {
    let title = $('#stuTbTitle').val().trim();
    let category = $('#stuTbCategory').val();
    let link = $('#stuTbLink').val().trim();
    let deadline = $('#stuTbDeadline').val();
    let content = tinymce.get('studentTbContent') ? tinymce.get('studentTbContent').getContent().trim() : $('#studentTbContent').val().trim();
    
    if (!title || !content) {
        alert("Vui lòng nhập đầy đủ tiêu đề và nội dung chi tiết!");
        return;
    }
    
    let pad = (n) => String(n).padStart(2, '0');
    
    // Tạo chuỗi đếm ngược Deadline chèn vào Nội dung Cột 3
    let deadlineStr = "";
    if (deadline) {
        let d = new Date(deadline);
        deadlineStr = `<br><p><strong>DEADLINE=${pad(d.getHours())}:${pad(d.getMinutes())} ${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()}</strong></p>`;
    }
    
    // Ghép Nội dung + Deadline đếm ngược + Thẻ nhận diện Tác giả (Để hệ thống tự dịch)
    let signedContent = content + deadlineStr + ` [POSTER:${currentUser.mssv}|${currentUser.name}]`;

    // Admin đăng bài sẽ gán cờ "NEW" (Công khai luôn), Sinh viên gán "PENDING"
    let isSystemAdmin = currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008");
    let c1 = isSystemAdmin ? "NEW" : "PENDING"; 
    
    let c2 = title;
    let c3 = signedContent; 
    
    // Ngày giờ đăng
    let now = new Date();
    let c4 = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    let c5 = ""; 
    let c6 = link;
    let c7 = category; 

    let btn = $('#btnSubmitStuTb');
    let originalBtnHtml = btn.html(); 
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i> Đang xử lý...').prop('disabled', true);
    
    postToGAS({
        action: "insertSheetRowAfter",
        sheetName: "Thông báo",
        rowIndex: 1, 
        col1: c1, col2: c2, col3: c3, col4: c4, col5: c5, col6: c6, col7: c7
    }, function(res) {
        if (isSystemAdmin) {
            alert("Đã đăng thông báo thành công và được công khai trên hệ thống!");
        } else {
            alert("Đã gửi thông báo thành công! Vui lòng chờ Admin phê duyệt để hiển thị công khai.");
        }
        
        $('#studentAddThongBaoModal').modal('hide');
        btn.html(originalBtnHtml).prop('disabled', false);
        
        // --- SỬA Ở ĐÂY: XÓA CACHE VÀ LOAD LẠI ĐÚNG GIAO DIỆN ---
        // 1. Xóa cache của trang Thông báo để ép tải dữ liệu mới từ Server
        if (window.boNhoDemHocPhan && window.boNhoDemHocPhan["Thông báo"]) {
            delete window.boNhoDemHocPhan["Thông báo"];
            sessionStorage.setItem('boNhoDemHocPhan_Cache', JSON.stringify(window.boNhoDemHocPhan));
        }
        
        // 2. Chuyển giao diện về trang Thông báo (Kèm ID của nút bấm để Sidebar sáng màu)
        loadDataByHocPhan("Thông báo", document.getElementById('btnNavThongBao'));
        
    }, function() {
        alert("Lỗi kết nối máy chủ! Vui lòng thử lại.");
        btn.html(originalBtnHtml).prop('disabled', false);
    });
};

// ==========================================
// HÀM DUYỆT BÀI NHANH DÀNH CHO ADMIN
// ==========================================
window.approveThongBao = function(sheetRowIndex, btnEle) {
    if (!confirm("Bạn có chắc chắn muốn duyệt và công khai bài viết này cho tất cả sinh viên?")) return;
    
    let btn = $(btnEle);
    let originalHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang duyệt...').prop('disabled', true);
    
    // Truy xuất dữ liệu gốc của hàng để không bị mất khi gửi API
    let dataRow = window.currentSubjectData[sheetRowIndex - 1];
    if (!dataRow) {
        alert("Lỗi dữ liệu, không thể duyệt!");
        btn.html(originalHtml).prop('disabled', false);
        return;
    }
    
    // Gọi API sửa dòng để đổi Cột 1 (PENDING) thành NEW
    postToGAS({ 
        action: "editSheetRow", 
        sheetName: "Thông báo", 
        rowIndex: sheetRowIndex, 
        col1: "NEW", // Đánh dấu là bài MỚI sau khi duyệt
        col2: dataRow[1] || '', 
        col3: dataRow[2] || '', 
        col4: dataRow[3] || '', 
        col5: dataRow[4] || '', 
        col6: dataRow[5] || '', 
        col7: dataRow[6] || '' 
    }, res => { 
        alert("Đã duyệt bài thành công! Bài viết hiện đã được hiển thị công khai."); 
        loadDataByHocPhan("Thông báo"); 
    }, err => {
        alert("Lỗi kết nối máy chủ! Vui lòng thử lại.");
        btn.html(originalHtml).prop('disabled', false);
    });
};

$(document).ready(function() {
    // 1. Lắng nghe Tiêu đề thông báo
    $('#stuTbTitle').on('input', function() {
        let titleVal = $(this).val().trim();
        $('#previewTitle').text(titleVal !== '' ? titleVal : '[Tiêu đề sẽ hiển thị ở đây]');
    });

    // 2. Lắng nghe Nội dung TinyMCE
    setTimeout(function() {
        let editor = tinymce.get('studentTbContent'); // Bắt đúng ID của Modal Sinh viên đăng thông báo
        if (editor) {
            editor.on('input keyup change', function() {
                let contentHTML = editor.getContent();
                
                if (!contentHTML.trim()) {
                    $('#previewContent').html('[Nội dung bài đăng sẽ hiển thị ở đây]');
                    return;
                }
                
                let processedContent = contentHTML;
                if (!/(<p>|<table>|<br>|<br\s*\/?>)/i.test(processedContent)) {
                    processedContent = processedContent.replace(/\n/g, '<br>');
                }

                $('#previewContent').html(processedContent);
                
                if (typeof applyKaTeX === 'function') {
                    applyKaTeX('previewContent');
                }
            });
        }
    }, 2000); 
});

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

// Mở form đăng bài cho Sinh viên
window.openStudentCoursePostModal = function() {
    if (!currentUser || currentUser.isGuest) {
        alert("Vui lòng đăng nhập để đăng bài thảo luận!");
        return;
    }
    $('#stuCourseTitle, #stuCourseContent, #stuCourseLink, #stuCourseNote').val('');
    $('#studentCoursePostModal').modal('show');
};

window.submitStudentCoursePost = function() {
    let title = $('#stuCourseTitle').val().trim();
    let link = $('#stuCourseLink').val().trim();
    let note = $('#stuCourseNote').val().trim();
    
    if (!title || !link) { 
        alert("Vui lòng nhập đầy đủ Tiêu đề bài đăng và Link đính kèm!"); 
        return; 
    }
    
    let c1 = "PENDING";
    // Không còn nội dung chi tiết, chỉ gán tiêu đề
    let c2 = `<p><strong>${title}</strong></p> [POSTER:${currentUser.mssv}|${currentUser.name}]`; 
    let c3 = link;
    
    let now = new Date();
    let pad = (n) => String(n).padStart(2, '0');
    let dateStr = `${pad(now.getHours())}:${pad(now.getMinutes())} ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    let c4 = (note ? note + " | " : "") + "ĐĂNG=" + dateStr;

    let btn = $('#btnSubmitStuCoursePost');
    let originalText = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-1"></i> Đang gửi...').prop('disabled', true);
    
    postToGAS({
        action: "insertSheetRowAfter",
        sheetName: currentSheetName,
        rowIndex: currentSheetTotalRows, // <-- Đẩy bài viết xuống đáy bảng
        col1: c1, col2: c2, col3: c3, col4: c4, col5: "", col6: "", col7: ""
    }, function(res) {
        alert("Đã gửi bài đăng! Vui lòng chờ Admin phê duyệt để hiển thị công khai.");
        $('#studentCoursePostModal').modal('hide');
        btn.html(originalText).prop('disabled', false);
        refreshCurrentCourseData();
    }, function() {
        alert("Lỗi kết nối máy chủ!");
        btn.html(originalText).prop('disabled', false);
    });
};
// Duyệt bài đăng cho Admin
window.approveCoursePost = function(rowIndex) {
    if (!confirm("Bạn có chắc muốn duyệt và hiển thị bài đăng này?")) return;
    let dataRow = window.currentSubjectData[rowIndex - 1];
    if (!dataRow) return;
    
    postToGAS({
        action: "editSheetRow",
        sheetName: currentSheetName,
        rowIndex: rowIndex,
        col1: "NEW", // Xóa trạng thái PENDING
        col2: dataRow[1] || '',
        col3: dataRow[2] || '',
        col4: dataRow[3] || '',
        col5: dataRow[4] || '',
        col6: dataRow[5] || '',
        col7: dataRow[6] || ''
    }, res => {
        alert("Duyệt bài thành công!");
        refreshCurrentCourseData();
    }, err => { 
        alert("Lỗi kết nối máy chủ!"); 
    });
};

// =========================================================================
// HỆ THỐNG KHUNG DANH MỤC HỌC PHẦN (COURSE HUB VIEW)
// =========================================================================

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
        if (['thông báo', 'deadlines_admin', 'deadlines_status', 'tkb_admin', 'khaosat', 'weblinks_personal', 'registrationhistory', 'userregisteredcourses', 'mastertkb', 'personalfolders', 'datlichhen', 'learningdata', 'groupstudybooking', 'gpa_data', 'exercisequestions', 'sharecode', 'renluyen_data', 'grouplinks', 'exercise_status', , 'chathistory', 'mastertkbassignees', 'privatemessages'].includes(lowerName)) {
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
                let totalLessons = 0;
                let learnedLessons = 0;
                let mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : 'guest';
                
                courseData.forEach((row, rowIndex) => {
                    if (rowIndex === 0) return;
                    if (!row || row.length === 0 || row.filter(cell => String(cell).trim() !== "").length === 0) return;
                    
                    let firstCellTextRaw = String(row[0]).trim(); 
                    let firstCellText = firstCellTextRaw.toLowerCase().replace(/\s+/g, '');
                    
                    let isPart = /phần/.test(firstCellText);
                    let isChapter = /chủđề|chương/.test(firstCellText);
                    let isLesson = /bài/.test(firstCellText);
                    let isMucTieu = firstCellText.includes('mụctiêu');
                    
                    // Chỉ tính các hàng chứa bài học thật sự
                    if (!isPart && !isChapter && !isLesson && !isMucTieu) {
                        totalLessons++;
                        
                        let rawLessonName = String(row[1] || row[0] || '').replace(/<[^>]*>?/gm, '').replace(/[^a-zA-Z0-9_]/g, '');
                        let stableKey = rawLessonName ? rawLessonName : (rowIndex + 1);
                        
                        let progVal = localStorage.getItem(`prog_${mssv}_${courseName}_${stableKey}`) || 'white';
                        // Tính gộp "Còn học" (yellow) và "Đã học" (green) đều là đã học
                        if (progVal === 'yellow' || progVal === 'green') {
                            learnedLessons++;
                        }
                    }
                });
                
                let percent = totalLessons > 0 ? Math.round((learnedLessons / totalLessons) * 100) : 0;
                progressHtml = `
                    <div class="mb-3 mt-1">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <span style="font-size: 11px; color: #64748b; font-weight: 600;"><i class="fa-solid fa-bars-progress me-1"></i>Đã học ${learnedLessons}/${totalLessons}</span>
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

// =========================================================
// KHUNG CHAT CHUNG TRANG THÔNG BÁO (TỐI ĐA 10 TIN MỚI NHẤT)
// =========================================================
window.noticeChatPollInterval = null;
window.lastNoticeChatHash = "";

const NOTICE_CHAT_EMOJIS = [
    // Cảm xúc vui
    '😀','😁','😂','🤣','😊','🥰','😍','😎',
    '🤩','🤔','🤨','😮','😱','😭','😤','🤬',
    '😴','🤯','🥳','🥺','🤡','👻','💀','🫡',
    // Cử chỉ & Phản hồi
    '👍','👎','👏','🙏','🤝','💪','✌️','👌',
    '❤️','🔥','✨','🎉','💯','✅','❌','⚠️',
    // Học tập & Toán - Tin
    '📚','📝','💻','🧮','📐','📊','🧠','🎓',
    '⏰','📅','📌','📢','🚀','☕','🧋','🍳'
];

window.initNoticePublicChat = function() {
// Hiện ngay lập tức từ bộ nhớ đệm (không phải đợi load)
    try {
        let cached = JSON.parse(localStorage.getItem('notice_chat_cache') || '[]');
        if (Array.isArray(cached) && cached.length > 0) {
            renderNoticeChatList(cached, true);
        }
    } catch (e) {}
    // 1. Đổ danh sách Icon vào popup
    let gridEl = $('#noticeEmojiGrid');
    if (gridEl.length && gridEl.children().length === 0) {
        let emojiHtml = NOTICE_CHAT_EMOJIS.map(em =>
            `<span class="notice-emoji-item" onclick="insertNoticeChatEmoji('${em}')">${em}</span>`
        ).join('');
        gridEl.html(emojiHtml);
    }

    // 2. Khóa ô nhập nếu là Khách
    if (!currentUser || currentUser.isGuest) {
        $('#txtNoticeChatInput').prop('disabled', true).attr('placeholder', 'Vui lòng đăng nhập sinh viên để tham gia chat chung...');
        $('#btnSendNoticeChat, #btnToggleNoticeEmoji').prop('disabled', true);
    }

    // 3. Đảm bảo có từ điển Avatar (window.allUsersMap) rồi mới tải tin nhắn
    let loadAvatarMap = new Promise((resolve) => {
        if (window.allUsersMap) {
            resolve();
        } else {
            $.ajax({
                url: SCRIPT_URL + "?action=getAllUsers",
                method: "GET",
                dataType: "json",
                success: function(users) {
                    window.allUsersMap = {};
                    (users || []).forEach(u => {
                        let cleanMssv = String(u.mssv).replace(/\./g, "").trim();
                        window.allUsersMap[u.mssv] = u;
                        window.allUsersMap[cleanMssv] = u;
                    });
                    resolve();
                },
                error: () => resolve()
            });
        }
    });

    loadAvatarMap.then(() => {
        loadNoticePublicChat(true);
    });

    // 4. Tự động cập nhật mỗi 12 giây (chỉ chạy khi khung chat đang hiển thị trên màn hình)
    if (window.noticeChatPollInterval) clearInterval(window.noticeChatPollInterval);
    window.noticeChatPollInterval = setInterval(() => {
        if (!document.hidden && $('#publicNoticeChatBox').length && $('#publicNoticeChatBox').is(':visible') && !$('#shareCategoryView').hasClass('d-none')) {
            loadNoticePublicChat(false);
        }
    }, 3000);
};

window.toggleNoticeEmojiPopup = function(e) {
    if (e) e.stopPropagation();
    $('#noticeEmojiPopup').toggleClass('d-none');
};

window.insertNoticeChatEmoji = function(emoji) {
    let input = document.getElementById('txtNoticeChatInput');
    if (!input || input.disabled) return;
    let start = input.selectionStart || input.value.length;
    let end = input.selectionEnd || input.value.length;
    input.value = input.value.substring(0, start) + emoji + input.value.substring(end);
    input.selectionStart = input.selectionEnd = start + emoji.length;
    input.focus();
};

// Đóng popup emoji khi bấm ra ngoài
$(document).on('click', function(e) {
    if (!$(e.target).closest('#noticeEmojiPopup, #btnToggleNoticeEmoji').length) {
        $('#noticeEmojiPopup').addClass('d-none');
    }
});

// Hàm chống XSS cho nội dung tin nhắn
function escapeNoticeChatHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

 // Hàm rút gọn thời gian từ "dd/MM/yyyy HH:mm:ss" sang "[HH:mm:ss dd/MM]" giống mẫu
function formatNoticeChatTime(rawTime) {
    let str = String(rawTime || '').trim();
    let m = str.match(/(\d{1,2})\/(\d{1,2})\/\d{4}\s+(\d{1,2}:\d{2}:\d{2})/);
    if (m) return `[${m[3]} ${m[1]}/${m[2]}]`;
    return str ? `[${str}]` : '';
}

window.loadNoticePublicChat = function(forceScroll) {
    $.ajax({
        url: SCRIPT_URL + "?action=getChatMessages&_=" + Date.now(),
        method: "GET",
        dataType: "json",
        success: function(data) {
            if (!Array.isArray(data)) return;

            let latestTen = data.slice(-10);
try { localStorage.setItem('notice_chat_cache', JSON.stringify(latestTen)); } catch (e) {}
            let newHash = JSON.stringify(latestTen);
            if (!forceScroll && newHash === window.lastNoticeChatHash) return;
            window.lastNoticeChatHash = newHash;

            let box = $('#noticeChatMessages');
            if (latestTen.length === 0) {
                box.html('<div class="text-center text-muted small py-4"><i class="fa-regular fa-comments fs-4 d-block mb-1 opacity-50"></i>Chưa có tin nhắn nào. Hãy gửi lời chào đầu tiên nhé!</div>');
                return;
            }

            let activeMssvClean = (currentUser && currentUser.mssv) ? String(currentUser.mssv).replace(/\./g, "").trim() : "";
            let isSysAdmin = (activeMssvClean === "5101108008");
            const avatarColors = ['#0f4c81', '#10b981', '#e61d4a', '#f59e0b', '#8b5cf6', '#0ea5e9'];

            let html = '';
            latestTen.forEach(item => {
                let rawMssv = String(item.mssv || '').trim();
                let cleanMssv = rawMssv.replace(/\./g, "").trim();
                let isAuthorAdmin = (cleanMssv === "5101108008");
                let isMine = (activeMssvClean !== "" && activeMssvClean === cleanMssv);

                let shortName = item.name ? getNaturalShortName(item.name) : rawMssv;
                let displayAuthor = isAuthorAdmin
                    ? `${shortName} <span class="badge bg-danger ms-1" style="font-size: 9.5px;">Admin</span>`
                    : `${escapeNoticeChatHtml(shortName)}${isMine ? ' <span class="text-success small">(Bạn)</span>' : ''}`;

                let userObj = window.allUsersMap ? (window.allUsersMap[rawMssv] || window.allUsersMap[cleanMssv]) : null;
                let avatarUrl = (userObj && userObj.avatar) ? String(userObj.avatar).trim() : (isMine && currentUser.avatar ? currentUser.avatar : '');
                let avatarHtml = '';

                if (avatarUrl) {
                    if (avatarUrl.includes("drive.google.com/file/d/")) {
                        let mId = avatarUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
                        if (mId && mId[1]) avatarUrl = `https://drive.google.com/thumbnail?id=${mId[1]}&sz=w100`;
                    }
                    avatarHtml = `<img src="${avatarUrl}" class="notice-chat-avatar" alt="avt">`;
                } else {
                    let firstChar = (shortName || 'S').charAt(0).toUpperCase();
                    let bg = avatarColors[firstChar.charCodeAt(0) % avatarColors.length];
                    avatarHtml = `<span class="notice-chat-avatar" style="background-color: ${bg}; border: none;">${firstChar}</span>`;
                }

                let editBtn = (isMine && item.rowIndex)
                    ? `<button type="button" class="notice-chat-edit-btn" onclick="startEditNoticeChat(${item.rowIndex}, this)" data-msg="${escapeNoticeChatHtml(item.message)}" title="Chỉnh sửa tin nhắn"><i class="fa-solid fa-pen"></i></button>`
                    : '';

                let delBtn = ((isMine || isSysAdmin) && item.rowIndex)
                    ? `<button type="button" class="notice-chat-del-btn" onclick="deleteNoticePublicChat(${item.rowIndex})" title="Xóa tin nhắn"><i class="fa-solid fa-trash-can"></i></button>`
                    : '';

                let actionBtns = (editBtn || delBtn) ? `<div class="notice-chat-actions">${editBtn}${delBtn}</div>` : '';

                html += `
                <div class="notice-chat-row">
                    <span class="notice-chat-time">${formatNoticeChatTime(item.time)}</span>
                    ${avatarHtml}
                    <div class="notice-chat-content-wrap">
                        <span class="notice-chat-author ${isAuthorAdmin ? 'is-admin' : ''}">${displayAuthor}:</span>
                      <span class="notice-chat-msg">${formatNoticeChatMessage(item.message)}</span>
                    </div>
                    ${actionBtns}
                </div>`;
            });

            box.html(html);
            if (typeof applyKaTeX === 'function') applyKaTeX('noticeChatMessages');
            box.scrollTop(box[0].scrollHeight);
        }
    });
};

window.editingNoticeChatRowIndex = null;

window.startEditNoticeChat = function(rowIndex, btnEl) {
    let rawMsg = $(btnEl).attr('data-msg') || '';
    // Giải mã HTML entity về text gốc
    let decodedMsg = $('<textarea/>').html(rawMsg).text();

    window.editingNoticeChatRowIndex = rowIndex;
    $('#txtNoticeChatInput').val(decodedMsg).focus();
    $('#btnSendNoticeChat')
        .html('<i class="fa-solid fa-check me-1"></i> Lưu sửa')
        .css('background-color', '#f59e0b');

    // Hiện nút Hủy sửa nếu chưa có
    if ($('#btnCancelEditNoticeChat').length === 0) {
        $('#btnSendNoticeChat').after(`
            <button type="button" id="btnCancelEditNoticeChat" class="btn btn-light border fw-bold px-2 flex-shrink-0"
                    style="border-radius: 8px; height: 38px;" onclick="cancelEditNoticeChat()" title="Hủy chỉnh sửa">
                <i class="fa-solid fa-xmark text-danger"></i>
            </button>
        `);
    }
};

window.cancelEditNoticeChat = function() {
    window.editingNoticeChatRowIndex = null;
    $('#txtNoticeChatInput').val('');
    $('#btnSendNoticeChat')
        .html('<i class="fa-solid fa-paper-plane me-1"></i> Gửi')
        .css('background-color', '#0f4c81');
    $('#btnCancelEditNoticeChat').remove();
};
window.sendNoticePublicChat = function() {
    if (!currentUser || currentUser.isGuest) {
        alert("Vui lòng đăng nhập để gửi tin nhắn!");
        return;
    }

    let input = $('#txtNoticeChatInput');
    let msg = input.val().trim();
    if (!msg) return;
// Nếu đang ở chế độ CHỈNH SỬA tin nhắn
    if (window.editingNoticeChatRowIndex !== null) {
        let targetRow = window.editingNoticeChatRowIndex;
        cancelEditNoticeChat();
        $('#noticeEmojiPopup').addClass('d-none');

        postToGAS({
            action: "editChatMessage",
            rowIndex: targetRow,
            mssv: currentUser.mssv,
            newMessage: msg
        }, function() {
            loadNoticePublicChat(true);
        }, function() {
            alert("Lỗi kết nối máy chủ, không thể cập nhật tin nhắn!");
        });
        return;
    }
    let btn = $('#btnSendNoticeChat');
    let oldHtml = btn.html();
    btn.prop('disabled', true).html('<i class="fa-solid fa-spinner fa-spin"></i>');
    input.prop('disabled', true);
    $('#noticeEmojiPopup').addClass('d-none');

    postToGAS({
        action: "sendChat",
        mssv: currentUser.mssv,
        name: currentUser.name || currentUser.mssv,
        message: msg
    }, function() {
        input.val('').prop('disabled', false).focus();
        btn.prop('disabled', false).html(oldHtml);
        loadNoticePublicChat(true);
    }, function() {
        alert("Lỗi kết nối máy chủ, không thể gửi tin nhắn!");
        input.prop('disabled', false);
        btn.prop('disabled', false).html(oldHtml);
    });
};

window.deleteNoticePublicChat = function(rowIndex) {
    if (!confirm("Bạn muốn xóa tin nhắn này?")) return;
    postToGAS({
        action: "deleteChatMessage",
        rowIndex: rowIndex,
        mssv: currentUser.mssv
    }, function(res) {
        loadNoticePublicChat(true);
    }, function() {
        alert("Lỗi kết nối máy chủ!");
    });
};

// Tự động hiện ô nhập khi chọn "-- Học phần / Chủ đề khác --"
$(document).on('change', '#selExamCourseForm', function() {
    if ($(this).val() === 'KHAC') {
        $('#txtDatLichNoiDungKhac')
            .removeClass('d-none')
            .attr('placeholder', 'Nhập tên học phần / chủ đề khác...')
            .focus();
    } else {
        $('#txtDatLichNoiDungKhac').addClass('d-none').val('');
    }
});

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
function formatNoticeChatMessage(rawText) {
    if (!rawText) return "";
    let text = String(rawText).trim();

    // 1. Nếu tin nhắn có chứa thẻ HTML/Script -> chạy trong iframe
    if (/<[a-z][\s\S]*>/i.test(text)) {
        let iframeDoc = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  body { margin: 0; padding: 2px 0; font-family: 'Inter', sans-serif; font-size: 14px; color: #1e293b; background: transparent; white-space: nowrap; overflow: hidden; }
</style>
</head>
<body>${text}</body>
</html>`;
        let safeSrcdoc = iframeDoc.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
        return `<iframe sandbox="allow-scripts" scrolling="no" srcdoc="${safeSrcdoc}" style="display: inline-block; vertical-align: middle; width: 420px; max-width: 100%; height: 28px; border: none; background: transparent; overflow: hidden;"></iframe>`;
    }

    // 2. Nếu là tin nhắn thường -> escape HTML rồi tự động biến URL thành link bấm được
    let safeText = $('<div>').text(text).html();
    return safeText.replace(/(https?:\/\/[^\s<]+)/gi, function(url) {
        let cleanUrl = url.replace(/[.,;!?]+$/, '');
        let trailing = url.slice(cleanUrl.length);
        return `<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer" style="color: #0284c7; text-decoration: underline; font-weight: 600;">${cleanUrl}</a>${trailing}`;
    });
}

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
// =========================================================================
// TÍNH NĂNG: XUẤT EXCEL KẾT QUẢ HỌC TẬP (3 CHẾ ĐỘ: HỌC KỲ / NĂM HỌC / TẤT CẢ)
// =========================================================================

function normalizeGpaHocKy(rawHk) {
    if (!rawHk) return "";
    return String(rawHk).trim().replace(/Học kì/gi, "Học kỳ");
}

function getCourseSemesterInfo(course) {
    let nh = (course.namHoc || "").trim();
    let hk = normalizeGpaHocKy(course.hocKy || "");

    if ((!nh || !hk) && typeof SYSTEM_COURSE_DATABASE !== 'undefined') {
        let codeUpper = String(course.code || "").trim().toUpperCase();
        let nameLower = String(course.name || "").trim().toLowerCase();
        let found = SYSTEM_COURSE_DATABASE.find(db =>
            (codeUpper && db.code && db.code.toUpperCase() === codeUpper) ||
            (nameLower && db.name && db.name.trim().toLowerCase() === nameLower)
        );
        if (found) {
            if (!nh) nh = (found.namHoc || "").trim();
            if (!hk) hk = normalizeGpaHocKy(found.hocKy || "");
        }
    }
    return { namHoc: nh || "Khác", hocKy: hk || "Khác" };
}

function getGpaRankLabel(gpa4Str, credits) {
    if (gpa4Str === "0.00" && credits === 0) return "Chưa xếp loại";
    let score = parseFloat(gpa4Str);
    if (isNaN(score)) return "Chưa xếp loại";
    if (score >= 3.6) return "Xuất sắc";
    if (score >= 3.2) return "Giỏi";
    if (score >= 2.5) return "Khá";
    if (score >= 2.0) return "Trung bình";
    if (score >= 1.0) return "Yếu";
    return "Kém";
}

function getGpaTypeLabel(type) {
    const map = {
        'cn_bb': 'Chuyên ngành (BB)',
        'cn_tc': 'Chuyên ngành (TC)',
        'mc_bb': 'Môn chung (BB)',
        'mc_tc': 'Môn chung (TC)',
        'gdtc_bb': 'GDTC/GDQP (BB)',
        'gdtc_tc': 'GDTC/GDQP (TC)',
        'chuyen_nganh': 'Chuyên ngành',
        'mon_chung': 'Môn chung',
        'ngoai_le': 'GDTC / GDQP'
    };
    return map[type] || 'Khác';
}

// Lọc trùng môn học nhiều lần -> chỉ giữ lại kết quả cao nhất, ẩn các bản thấp hơn
function deduplicateHighestGpaCourses(courses) {
    // Tính điểm từng bản ghi trước (computeStatsForDataset đã tự lấy kết quả cao nhất trong các cột điểm của môn)
    let cloned = courses.map(c => Object.assign({}, c));
    computeStatsForDataset(cloned);

    let bestMap = new Map();
    cloned.forEach(c => {
        let key = (c.code && c.code.trim() !== "")
            ? c.code.trim().toUpperCase()
            : String(c.name || "").trim().toLowerCase();

        if (!bestMap.has(key)) {
            bestMap.set(key, c);
        } else {
            let prev = bestMap.get(key);
            let prev4 = prev.finalScore4 === "-" ? -1 : parseFloat(prev.finalScore4);
            let cur4 = c.finalScore4 === "-" ? -1 : parseFloat(c.finalScore4);
            let prev10 = prev.finalScore10 === "-" ? -1 : parseFloat(prev.finalScore10);
            let cur10 = c.finalScore10 === "-" ? -1 : parseFloat(c.finalScore10);

            if (cur4 > prev4 || (cur4 === prev4 && cur10 > prev10)) {
                bestMap.set(key, c);
            }
        }
    });

    return Array.from(bestMap.values());
}

window.onChangeExportGpaMode = function() {
    let mode = $('input[name="expGpaMode"]:checked').val() || 'semester';

    if (mode === 'semester') {
        $('#expGpaFilterRow').removeClass('d-none');
        $('#expGpaNamHocWrap').removeClass('d-none').attr('class', 'col-md-6');
        $('#expGpaHocKyWrap').removeClass('d-none');
        $('#expGpaAllHint').addClass('d-none');
    } else if (mode === 'year') {
        $('#expGpaFilterRow').removeClass('d-none');
        $('#expGpaNamHocWrap').removeClass('d-none').attr('class', 'col-12');
        $('#expGpaHocKyWrap').addClass('d-none');
        $('#expGpaAllHint').addClass('d-none');
    } else {
        $('#expGpaFilterRow').addClass('d-none');
        $('#expGpaAllHint').removeClass('d-none');
    }

    updateExportGpaPreview();
};

function getFilteredGpaCoursesForExport() {
    let mode = $('input[name="expGpaMode"]:checked').val() || 'semester';
    let selNH = $('#expGpaNamHoc').val() || '';
    let selHK = $('#expGpaHocKy').val() || '';
    let selMajor = (gpaConfig && gpaConfig.isDoubleMajor) ? ($('#expGpaMajor').val() || 'all') : 'all';

    let list = (myGPADataset || []).map(c => Object.assign({}, c, getCourseSemesterInfo(c))).filter(c => {
        if (selMajor !== 'all') {
            let cMajors = c.majors || ['1'];
            if (c.type === 'mon_chung' || c.type === 'ngoai_le') cMajors = ['1', '2'];
            if (!cMajors.includes(selMajor)) return false;
        }
        if (mode === 'semester') {
            return c.namHoc === selNH && c.hocKy === selHK;
        }
        if (mode === 'year') {
            return c.namHoc === selNH;
        }
        return true; // mode === 'all'
    });

    // Chế độ Toàn khóa: ẩn các lần học thấp hơn, chỉ giữ kết quả cao nhất của mỗi môn
    if (mode === 'all') {
        return deduplicateHighestGpaCourses(list);
    }

    computeStatsForDataset(list);
    return list;
}

window.openExportGpaExcelModal = function() {
    if (!myGPADataset || myGPADataset.length === 0) {
        alert("Chưa có học phần nào trong bảng điểm GPA để xuất Excel!");
        return;
    }

    let yearSet = new Set();
    let hasOtherYear = false;
    myGPADataset.forEach(c => {
        let info = getCourseSemesterInfo(c);
        if (info.namHoc === "Khác") hasOtherYear = true;
        else yearSet.add(info.namHoc);
    });

    let sortedYears = Array.from(yearSet).sort();
    let nhHtml = '';
    sortedYears.forEach(y => { nhHtml += `<option value="${y}">${y}</option>`; });
    if (hasOtherYear) nhHtml += `<option value="Khác">Chưa phân năm học</option>`;
    if (!nhHtml) nhHtml = `<option value="Khác">Chưa phân năm học</option>`;
    $('#expGpaNamHoc').html(nhHtml);

    // Mặc định chọn năm học mới nhất có trong bảng điểm
    if (sortedYears.length > 0) {
        $('#expGpaNamHoc').val(sortedYears[sortedYears.length - 1]);
    }

    if (gpaConfig && gpaConfig.isDoubleMajor) {
        $('#expGpaMajorGroup').removeClass('d-none');
        $('#expGpaMajor').html(`
            <option value="all">Tất cả các ngành</option>
            <option value="1">${gpaConfig.name1 || 'Ngành 1'}</option>
            <option value="2">${gpaConfig.name2 || 'Ngành 2'}</option>
        `).val(currentMajorFilter || 'all');
    } else {
        $('#expGpaMajorGroup').addClass('d-none');
    }

    $('#expGpaModeSem').prop('checked', true);
    onChangeExportGpaMode();
    $('#exportGpaExcelModal').modal('show');
};

window.updateExportGpaPreview = function() {
    let list = getFilteredGpaCoursesForExport();
    let stats = computeStatsForDataset(list);
    $('#expGpaPreviewCount').text(`${list.length} môn (${stats.credits} TC đạt)`);
    $('#expGpaPreviewScore').text(`${stats.gpa4} / ${stats.gpa10} (${getGpaRankLabel(stats.gpa4, stats.credits)})`);
};
// Hàm phụ: Lấy mảng Điểm thành phần của lần thi cao nhất (không hiện Lần 1/2/3)
function getBestComponentList(course) {
    if (!course.columns || course.columns.length === 0) {
        return [{ name: '-', percent: null, score: null }];
    }
    let attempt = course.bestAttempt || 1;
    return course.columns.map(col => {
        let rawName = (col.name || 'Thành phần').trim();
        // Bỏ chữ "Điểm " lặp thừa ở đầu cho bảng gọn mắt (VD: "Điểm quá trình" -> "Quá trình")
        let cleanName = rawName.replace(/^Điểm\s+/i, '');
        cleanName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);

        let p = col['percent' + attempt];
        if (p === undefined || p === '') p = (col.percent1 !== undefined && col.percent1 !== '') ? col.percent1 : col.percent;
        let s = col['score' + attempt];
        if (s === undefined || s === '') s = col.score1;

        let pNum = (p !== undefined && p !== '' && !isNaN(Number(p)) && Number(p) > 0) ? Number(p) / 100 : null;
        let sNum = (s !== undefined && s !== '' && !isNaN(Number(s))) ? Number(s) : null;
        return { name: cleanName, percent: pNum, score: sNum };
    });
}

window.confirmExportGpaToExcel = async function() {
    let mode = $('input[name="expGpaMode"]:checked').val() || 'semester';
    let selNH = $('#expGpaNamHoc').val() || '';
    let selHK = $('#expGpaHocKy').val() || '';
    let selMajor = (gpaConfig && gpaConfig.isDoubleMajor) ? ($('#expGpaMajor').val() || 'all') : 'all';

    let exportCourses = getFilteredGpaCoursesForExport();
    if (exportCourses.length === 0) {
        alert("Không có học phần nào trong phạm vi bạn vừa chọn!");
        return;
    }

    let btn = $('#btnConfirmExportGpaExcel');
    let originHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i>Đang tạo file...').prop('disabled', true);

    try {
        if (typeof ExcelJS === 'undefined') {
            await $.getScript("https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.3.0/exceljs.min.js");
            await $.getScript("https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js");
        }

        let overallStats = computeStatsForDataset(exportCourses);
        let overallRank = getGpaRankLabel(overallStats.gpa4, overallStats.credits);

        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'APMA K51 HCMUE';
        workbook.created = new Date();

        const mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : "..........";
        const tenSV = (currentUser && currentUser.name) ? currentUser.name : "..........";
        const khoa = (currentUser && currentUser.khoa) ? currentUser.khoa : "Toán - Tin học";
        let nganh = (currentUser && currentUser.chuyenNganh) ? currentUser.chuyenNganh : "Toán ứng dụng";
        if (gpaConfig && gpaConfig.isDoubleMajor) {
            if (selMajor === '1') nganh = gpaConfig.name1;
            else if (selMajor === '2') nganh = gpaConfig.name2;
        }

        let now = new Date();
        let pad = n => String(n).padStart(2, '0');
        let exportDateStr = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;

        // Theo Học kỳ / Theo Năm -> 13 cột (A-M) tách 3 cột con cho Điểm thành phần
        // Tất cả -> 10 cột (A-J) gọn gàng
        const showComponents = (mode === 'semester' || mode === 'year');
        const totalCols = showComponents ? 13 : 10;
        const lastColLetter = showComponents ? 'M' : 'J';
        const headerFreezeRow = showComponents ? 14 : 13;

        let scopeSubtitle = "BẢNG ĐIỂM TÍCH LŨY TOÀN KHÓA";
        let sheetName = "ToanKhoa";
        let fileSuffix = "ToanKhoa";

        if (mode === 'semester') {
            scopeSubtitle = `${selHK.toUpperCase()} - NĂM HỌC ${selNH.toUpperCase()}`;
            let hkShort = selHK.replace(/Học kỳ\s*/i, 'HK').replace(/\s+/g, '');
            sheetName = `${hkShort}_${selNH}`.replace(/[*?:\\/\[\]]/g, '').substring(0, 31);
            fileSuffix = `${selNH}_${hkShort}`;
        } else if (mode === 'year') {
            scopeSubtitle = `NĂM HỌC ${selNH.toUpperCase()} (CẢ NĂM)`;
            sheetName = `NamHoc_${selNH}`.replace(/[*?:\\/\[\]]/g, '').substring(0, 31);
            fileSuffix = `NamHoc_${selNH}`;
        }

        const borderColor = 'FFCBD5E1';
        const thinBorder = {
            top: { style: 'thin', color: { argb: borderColor } },
            left: { style: 'thin', color: { argb: borderColor } },
            bottom: { style: 'thin', color: { argb: borderColor } },
            right: { style: 'thin', color: { argb: borderColor } }
        };

        const ws = workbook.addWorksheet(sheetName, {
            views: [{ showGridLines: false, state: 'frozen', ySplit: headerFreezeRow }],
            pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
        });

        ws.columns = showComponents
            ? [
                { key: 'stt', width: 5.5 },
                { key: 'code', width: 12.5 },
                { key: 'name', width: 32 },
                { key: 'credits', width: 7.5 },
                { key: 'type', width: 17 },
                { key: 'compName', width: 23 },
                { key: 'compPct', width: 9.5 },
                { key: 'compScore', width: 8.5 },
                { key: 'score10', width: 8.5 },
                { key: 'score4', width: 8.5 },
                { key: 'letter', width: 9 },
                { key: 'status', width: 12 },
                { key: 'note', width: 18 }
            ]
            : [
                { key: 'stt', width: 6 },
                { key: 'code', width: 14 },
                { key: 'name', width: 40 },
                { key: 'credits', width: 9 },
                { key: 'type', width: 20 },
                { key: 'score10', width: 11 },
                { key: 'score4', width: 11 },
                { key: 'letter', width: 11 },
                { key: 'status', width: 14 },
                { key: 'note', width: 24 }
            ];

        // Quốc hiệu & Tên trường (Hàng 1-2)
        ws.mergeCells('A1:D1');
        ws.getCell('A1').value = 'TRƯỜNG ĐẠI HỌC SƯ PHẠM TP. HỒ CHÍ MINH';
        ws.getCell('A1').font = { name: 'Times New Roman', size: 11, bold: true, color: { argb: 'FF0F4C81' } };
        ws.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' };

        ws.mergeCells('A2:D2');
        ws.getCell('A2').value = `KHOA ${khoa.toUpperCase()}`;
        ws.getCell('A2').font = { name: 'Times New Roman', size: 11, bold: true, underline: true, color: { argb: 'FF334155' } };
        ws.getCell('A2').alignment = { horizontal: 'center', vertical: 'middle' };

        ws.mergeCells(`G1:${lastColLetter}1`);
        ws.getCell('G1').value = 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM';
        ws.getCell('G1').font = { name: 'Times New Roman', size: 11, bold: true, color: { argb: 'FF1E293B' } };
        ws.getCell('G1').alignment = { horizontal: 'center', vertical: 'middle' };

        ws.mergeCells(`G2:${lastColLetter}2`);
        ws.getCell('G2').value = 'Độc lập - Tự do - Hạnh phúc';
        ws.getCell('G2').font = { name: 'Times New Roman', size: 11, bold: true, underline: true, color: { argb: 'FF1E293B' } };
        ws.getCell('G2').alignment = { horizontal: 'center', vertical: 'middle' };
        ws.getRow(1).height = 20;
        ws.getRow(2).height = 20;

        // Tiêu đề chính (Hàng 4-5)
        ws.mergeCells(`A4:${lastColLetter}4`);
        ws.getCell('A4').value = 'BẢNG KẾT QUẢ HỌC TẬP SINH VIÊN';
        ws.getCell('A4').font = { name: 'Times New Roman', size: 18, bold: true, color: { argb: 'FF0F4C81' } };
        ws.getCell('A4').alignment = { horizontal: 'center', vertical: 'middle' };
        ws.getRow(4).height = 30;

        ws.mergeCells(`A5:${lastColLetter}5`);
        ws.getCell('A5').value = scopeSubtitle;
        ws.getCell('A5').font = { name: 'Times New Roman', size: 12.5, italic: true, bold: true, color: { argb: 'FFDC2626' } };
        ws.getCell('A5').alignment = { horizontal: 'center', vertical: 'middle' };
        ws.getRow(5).height = 22;

        // Thông tin sinh viên (Hàng 7-8)
        ws.mergeCells('A7:E7'); ws.getCell('A7').value = `Họ và tên: ${tenSV}`;
        ws.mergeCells(`F7:${lastColLetter}7`); ws.getCell('F7').value = `Mã số sinh viên: ${mssv}`;
        ws.mergeCells('A8:E8'); ws.getCell('A8').value = `Chuyên ngành: ${nganh}`;
        ws.mergeCells(`F8:${lastColLetter}8`); ws.getCell('F8').value = `Ngày xuất: ${exportDateStr}`;

        [7, 8].forEach(r => {
            ws.getRow(r).height = 24;
            for (let c = 1; c <= totalCols; c++) {
                let cell = ws.getCell(r, c);
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
                cell.font = { name: 'Times New Roman', size: 11.5, bold: true, color: { argb: 'FF1E293B' } };
                cell.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
                cell.border = thinBorder;
            }
        });

        // Khối 4 ô KPI Tổng quan (Hàng 10-11)
        const kpiBlocks = showComponents
            ? [
                { rangeLbl: 'A10:C10', rangeVal: 'A11:C11', lbl: 'GPA (HỆ 4.0)', val: Number(overallStats.gpa4), numFmt: '0.00', bg: 'FFFFF1F2', fg: 'FFBE123C' },
                { rangeLbl: 'D10:F10', rangeVal: 'D11:F11', lbl: 'TRUNG BÌNH (HỆ 10)', val: Number(overallStats.gpa10), numFmt: '0.00', bg: 'FFEFF6FF', fg: 'FF0F4C81' },
                { rangeLbl: 'G10:I10', rangeVal: 'G11:I11', lbl: 'TÍN CHỈ ĐẠT', val: overallStats.credits, numFmt: '#,##0', bg: 'FFECFDF5', fg: 'FF047857' },
                { rangeLbl: 'J10:M10', rangeVal: 'J11:M11', lbl: 'XẾP LOẠI HỌC LỰC', val: overallRank.toUpperCase(), numFmt: '@', bg: 'FFFEFCE8', fg: 'FFB45309' }
            ]
            : [
                { rangeLbl: 'A10:B10', rangeVal: 'A11:B11', lbl: 'GPA (HỆ 4.0)', val: Number(overallStats.gpa4), numFmt: '0.00', bg: 'FFFFF1F2', fg: 'FFBE123C' },
                { rangeLbl: 'C10:D10', rangeVal: 'C11:D11', lbl: 'TRUNG BÌNH (HỆ 10)', val: Number(overallStats.gpa10), numFmt: '0.00', bg: 'FFEFF6FF', fg: 'FF0F4C81' },
                { rangeLbl: 'E10:G10', rangeVal: 'E11:G11', lbl: 'TÍN CHỈ ĐẠT', val: overallStats.credits, numFmt: '#,##0', bg: 'FFECFDF5', fg: 'FF047857' },
                { rangeLbl: 'H10:J10', rangeVal: 'H11:J11', lbl: 'XẾP LOẠI HỌC LỰC', val: overallRank.toUpperCase(), numFmt: '@', bg: 'FFFEFCE8', fg: 'FFB45309' }
            ];

        ws.getRow(10).height = 22;
        ws.getRow(11).height = 30;
        kpiBlocks.forEach(k => {
            ws.mergeCells(k.rangeLbl);
            ws.mergeCells(k.rangeVal);
            let cLbl = ws.getCell(k.rangeLbl.split(':')[0]);
            let cVal = ws.getCell(k.rangeVal.split(':')[0]);
            cLbl.value = k.lbl;
            cLbl.font = { name: 'Arial', size: 9.5, bold: true, color: { argb: 'FF475569' } };
            cLbl.alignment = { horizontal: 'center', vertical: 'middle' };

            cVal.value = k.val;
            cVal.numFmt = k.numFmt;
            cVal.font = { name: 'Arial', size: 15, bold: true, color: { argb: k.fg } };
            cVal.alignment = { horizontal: 'center', vertical: 'middle' };

            const applyStyle = (rangeStr) => {
                let [s, e] = rangeStr.split(':');
                let sCol = ws.getCell(s).col, eCol = ws.getCell(e).col, rNum = ws.getCell(s).row;
                for (let col = sCol; col <= eCol; col++) {
                    let cell = ws.getCell(rNum, col);
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: k.bg } };
                    cell.border = thinBorder;
                }
            };
            applyStyle(k.rangeLbl);
            applyStyle(k.rangeVal);
        });

        // Header bảng chính
        if (showComponents) {
            // Header 2 tầng chuyên nghiệp (Hàng 13-14)
            ws.getRow(13).height = 24;
            ws.getRow(14).height = 24;

            const topCols = [
                { col: 1, label: 'STT' }, { col: 2, label: 'Mã HP' }, { col: 3, label: 'Tên học phần' },
                { col: 4, label: 'Số TC' }, { col: 5, label: 'Phân loại' },
                { col: 9, label: 'Hệ 10' }, { col: 10, label: 'Hệ 4.0' }, { col: 11, label: 'Điểm chữ' },
                { col: 12, label: 'Kết quả' }, { col: 13, label: 'Ghi chú' }
            ];
            topCols.forEach(item => {
                ws.mergeCells(13, item.col, 14, item.col);
                ws.getCell(13, item.col).value = item.label;
            });

            ws.mergeCells(13, 6, 13, 8);
            ws.getCell(13, 6).value = 'ĐIỂM THÀNH PHẦN';
            ws.getCell(14, 6).value = 'Thành phần';
            ws.getCell(14, 7).value = 'Trọng số';
            ws.getCell(14, 8).value = 'Điểm';

            for (let r = 13; r <= 14; r++) {
                for (let c = 1; c <= totalCols; c++) {
                    let cell = ws.getCell(r, c);
                    let isSubHeader = (r === 14 && c >= 6 && c <= 8);
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isSubHeader ? 'FF1E5A8A' : 'FF0F4C81' } };
                    cell.font = { name: 'Arial', size: isSubHeader ? 9.5 : 10, bold: true, color: { argb: 'FFFFFFFF' } };
                    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
                    cell.border = thinBorder;
                }
            }
        } else {
            const headerRow = ws.getRow(13);
            headerRow.height = 34;
            headerRow.values = ['STT', 'Mã HP', 'Tên học phần', 'Số TC', 'Phân loại', 'Hệ 10', 'Hệ 4.0', 'Điểm chữ', 'Kết quả', 'Ghi chú'];
            headerRow.eachCell(cell => {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F4C81' } };
                cell.font = { name: 'Arial', size: 10.5, bold: true, color: { argb: 'FFFFFFFF' } };
                cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
                cell.border = thinBorder;
            });
        }

        let currentRow = showComponents ? 15 : 14;
        let globalStt = 1;
        let totalAllCredits = 0;

        const appendCourseRow = (c, idx) => {
            let creds = parseInt(c.credits) || 0;
            totalAllCredits += creds;

            let isNonGpa = (c.type === 'ngoai_le' || (c.type || '').startsWith('gdtc_'));
            let hasScore = (c.finalScore10 !== "-");
            let statusText = !hasScore ? "Chưa có điểm" : (c.passed ? "Đạt" : "Chưa đạt");

            let noteParts = [];
            if (isNonGpa) noteParts.push("Không tính GPA");
            if (c.note && c.note !== "Đồng bộ từ Lịch học") noteParts.push(c.note);
            let noteText = noteParts.join(' | ');
            let zebraBg = (idx % 2 === 1) ? 'FFF8FAFC' : 'FFFFFFFF';

            if (!showComponents) {
                let row = ws.getRow(currentRow);
                row.height = 25;
                row.values = [
                    globalStt++, c.code || '-', c.name || '', creds, getGpaTypeLabel(c.type),
                    hasScore ? Number(c.finalScore10) : '-',
                    hasScore ? Number(c.finalScore4) : '-',
                    c.letter || '-', statusText, noteText
                ];

                row.eachCell((cell, colNum) => {
                    cell.font = { name: 'Arial', size: 10.5, color: { argb: 'FF1E293B' } };
                    cell.border = thinBorder;
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebraBg } };
                    cell.alignment = { vertical: 'middle', horizontal: (colNum === 3 || colNum === 10) ? 'left' : 'center', wrapText: true };

                    if (colNum === 2) cell.font = { name: 'Consolas', size: 10, bold: true, color: { argb: 'FF475569' } };
                    if (colNum === 3) cell.font = { name: 'Arial', size: 10.5, bold: true, color: { argb: 'FF0F172A' } };
                    if (colNum === 6 && hasScore) { cell.numFmt = '0.0'; cell.font = { name: 'Arial', size: 10.5, bold: true }; }
                    if (colNum === 7 && hasScore) { cell.numFmt = '0.0'; cell.font = { name: 'Arial', size: 10.5, bold: true, color: { argb: 'FF0F4C81' } }; }
                    if (colNum === 8) cell.font = { name: 'Arial', size: 10.5, bold: true, color: { argb: hasScore ? (c.passed ? 'FF0F4C81' : 'FFDC2626') : 'FF94A3B8' } };
                    if (colNum === 9) {
                        if (!hasScore) cell.font = { name: 'Arial', size: 10, italic: true, color: { argb: 'FF64748B' } };
                        else if (c.passed) { cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } }; cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF166534' } }; }
                        else { cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } }; cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFB91C1C' } }; }
                    }
                    if (colNum === 10) cell.font = { name: 'Arial', size: 9.5, italic: true, color: { argb: 'FF64748B' } };
                });
                currentRow++;
                return;
            }

            // CHẾ ĐỘ CÓ 3 CỘT ĐIỂM THÀNH PHẦN (MỖI THÀNH PHẦN 1 DÒNG, GỘP DỌC CÁC CỘT MÔN HỌC)
            let comps = getBestComponentList(c);
            let startRow = currentRow;
            let endRow = currentRow + comps.length - 1;
            let sttVal = globalStt++;

            comps.forEach((comp, cIdx) => {
                let r = ws.getRow(currentRow);
                r.height = 22;

                // Điền thông tin môn học ở dòng đầu tiên của môn
                if (cIdx === 0) {
                    r.getCell(1).value = sttVal;
                    r.getCell(2).value = c.code || '-';
                    r.getCell(3).value = c.name || '';
                    r.getCell(4).value = creds;
                    r.getCell(5).value = getGpaTypeLabel(c.type);
                    r.getCell(9).value = hasScore ? Number(c.finalScore10) : '-';
                    r.getCell(10).value = hasScore ? Number(c.finalScore4) : '-';
                    r.getCell(11).value = c.letter || '-';
                    r.getCell(12).value = statusText;
                    r.getCell(13).value = noteText;
                }

                // Điền 3 cột Điểm thành phần (6: Tên, 7: Trọng số %, 8: Điểm)
                r.getCell(6).value = comp.name;
                r.getCell(7).value = comp.percent !== null ? comp.percent : '-';
                r.getCell(8).value = comp.score !== null ? comp.score : '-';

                for (let colNum = 1; colNum <= 13; colNum++) {
                    let cell = r.getCell(colNum);
                    let isInnerRow = (cIdx > 0);
                    let isLastSubRow = (cIdx === comps.length - 1);

                    // Kẻ viền mảnh nét đứt giữa các thành phần cùng 1 môn, viền liền giữa các môn
                    cell.border = {
                        top: (colNum >= 6 && colNum <= 8 && isInnerRow)
                            ? { style: 'dotted', color: { argb: 'FFE2E8F0' } }
                            : { style: 'thin', color: { argb: borderColor } },
                        bottom: (colNum >= 6 && colNum <= 8 && !isLastSubRow)
                            ? { style: 'dotted', color: { argb: 'FFE2E8F0' } }
                            : { style: 'thin', color: { argb: borderColor } },
                        left: { style: 'thin', color: { argb: borderColor } },
                        right: { style: 'thin', color: { argb: borderColor } }
                    };

                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebraBg } };
                    cell.font = { name: 'Arial', size: 10, color: { argb: 'FF1E293B' } };
                    cell.alignment = {
                        vertical: 'middle',
                        horizontal: (colNum === 3 || colNum === 6 || colNum === 13) ? 'left' : 'center',
                        wrapText: true
                    };

                    if (colNum === 2) cell.font = { name: 'Consolas', size: 10, bold: true, color: { argb: 'FF475569' } };
                    if (colNum === 3) cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF0F172A' } };
                    if (colNum === 6) cell.font = { name: 'Arial', size: 9.5, color: { argb: 'FF334155' } };
                    if (colNum === 7) {
                        if (comp.percent !== null) cell.numFmt = '0%';
                        cell.font = { name: 'Arial', size: 9.5, color: { argb: 'FF64748B' } };
                    }
                    if (colNum === 8) {
                        if (comp.score !== null) {
                            cell.numFmt = '0.0';
                            cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF0F4C81' } };
                        } else {
                            cell.font = { name: 'Arial', size: 9.5, color: { argb: 'FF94A3B8' } };
                        }
                    }
                    if (colNum === 9 && hasScore) { cell.numFmt = '0.0'; cell.font = { name: 'Arial', size: 10.5, bold: true }; }
                    if (colNum === 10 && hasScore) { cell.numFmt = '0.0'; cell.font = { name: 'Arial', size: 10.5, bold: true, color: { argb: 'FF0F4C81' } }; }
                    if (colNum === 11) cell.font = { name: 'Arial', size: 10.5, bold: true, color: { argb: hasScore ? (c.passed ? 'FF0F4C81' : 'FFDC2626') : 'FF94A3B8' } };
                    if (colNum === 12) {
                        if (!hasScore) cell.font = { name: 'Arial', size: 9.5, italic: true, color: { argb: 'FF64748B' } };
                        else if (c.passed) { cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } }; cell.font = { name: 'Arial', size: 9.5, bold: true, color: { argb: 'FF166534' } }; }
                        else { cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } }; cell.font = { name: 'Arial', size: 9.5, bold: true, color: { argb: 'FFB91C1C' } }; }
                    }
                    if (colNum === 13) cell.font = { name: 'Arial', size: 9.5, italic: true, color: { argb: 'FF64748B' } };
                }
                currentRow++;
            });

            // Gộp dọc các cột ngoài (trừ 3 cột Điểm thành phần 6, 7, 8)
            if (endRow > startRow) {
                [1, 2, 3, 4, 5, 9, 10, 11, 12, 13].forEach(colIdx => {
                    ws.mergeCells(startRow, colIdx, endRow, colIdx);
                });
            }
        };

        // Đổ dữ liệu theo chế độ
        if (mode === 'year') {
            let hkGroups = {};
            exportCourses.forEach(c => {
                let hkKey = c.hocKy || "Khác";
                if (!hkGroups[hkKey]) hkGroups[hkKey] = [];
                hkGroups[hkKey].push(c);
            });

            let hkOrder = ['Học kỳ 1', 'Học kỳ 2', 'Học kỳ hè'];
            let sortedHks = Object.keys(hkGroups).sort((a, b) => {
                let iA = hkOrder.indexOf(a), iB = hkOrder.indexOf(b);
                if (iA === -1) iA = 99;
                if (iB === -1) iB = 99;
                return iA - iB;
            });

            sortedHks.forEach(hkKey => {
                let listInHk = hkGroups[hkKey];
                let hkStats = computeStatsForDataset(listInHk);

                ws.mergeCells(currentRow, 1, currentRow, totalCols);
                ws.getCell(currentRow, 1).value = `${hkKey.toUpperCase()} - NĂM HỌC ${selNH}  (${listInHk.length} học phần)`;
                ws.getCell(currentRow, 1).font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FF0F4C81' } };
                ws.getCell(currentRow, 1).alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
                ws.getRow(currentRow).height = 26;
                for (let c = 1; c <= totalCols; c++) {
                    ws.getCell(currentRow, c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0F2FE' } };
                    ws.getCell(currentRow, c).border = thinBorder;
                }
                currentRow++;

                listInHk.forEach((c, idx) => appendCourseRow(c, idx));

                ws.mergeCells(currentRow, 1, currentRow, 3);
                ws.getCell(currentRow, 1).value = `Tổng kết ${hkKey}:`;
                ws.getCell(currentRow, 4).value = hkStats.credits;
                ws.mergeCells(currentRow, 5, currentRow, totalCols);
                ws.getCell(currentRow, 5).value = `GPA Hệ 4.0: ${hkStats.gpa4}   |   TB Hệ 10: ${hkStats.gpa10}   |   Xếp loại kỳ: ${getGpaRankLabel(hkStats.gpa4, hkStats.credits)}`;
                ws.getRow(currentRow).height = 24;
                for (let c = 1; c <= totalCols; c++) {
                    let cell = ws.getCell(currentRow, c);
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
                    cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF334155' } };
                    cell.border = thinBorder;
                    cell.alignment = { vertical: 'middle', horizontal: c === 1 ? 'right' : (c === 4 ? 'center' : 'left'), indent: c === 5 ? 1 : 0 };
                }
                currentRow++;
            });
        } else {
            exportCourses.forEach((c, idx) => appendCourseRow(c, idx));
        }

        // Dòng Tổng kết cuối bảng
        let totalLabel = mode === 'semester'
            ? `TỔNG KẾT ${selHK.toUpperCase()}`
            : (mode === 'year' ? `TỔNG KẾT NĂM HỌC ${selNH}` : 'TỔNG KẾT TOÀN KHÓA');

        ws.mergeCells(currentRow, 1, currentRow, 3);
        ws.getCell(currentRow, 1).value = totalLabel;
        ws.getCell(currentRow, 4).value = totalAllCredits;
        ws.mergeCells(currentRow, 5, currentRow, totalCols);
        ws.getCell(currentRow, 5).value = `Tín chỉ đạt: ${overallStats.credits} TC   •   GPA Hệ 4.0: ${overallStats.gpa4}   •   Hệ 10: ${overallStats.gpa10}   •   Xếp loại: ${overallRank}`;
        ws.getRow(currentRow).height = 30;

        for (let c = 1; c <= totalCols; c++) {
            let cell = ws.getCell(currentRow, c);
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F4C81' } };
            cell.font = { name: 'Arial', size: 10.5, bold: true, color: { argb: 'FFFFFFFF' } };
            cell.border = thinBorder;
            cell.alignment = { vertical: 'middle', horizontal: c === 1 ? 'right' : (c === 4 ? 'center' : 'left'), indent: c === 5 ? 1 : 0 };
        }
        currentRow += 2;

        // Ghi chú thang điểm ở chân trang
        ws.mergeCells(currentRow, 1, currentRow, totalCols);
        ws.getCell(currentRow, 1).value = 'Ghi chú: Thang điểm quy đổi: A (8.5–10 | 4.0), B+ (7.8–8.4 | 3.5), B (7.0–7.7 | 3.0), C+ (6.3–6.9 | 2.5), C (5.5–6.2 | 2.0), D+ (4.8–5.4 | 1.5), D (4.0–4.7 | 1.0), F (<4.0 | 0.0). Các học phần GDTC & GDQP không tính vào điểm trung bình tích lũy.';
        ws.getCell(currentRow, 1).font = { name: 'Times New Roman', size: 10, italic: true, color: { argb: 'FF64748B' } };
        ws.getCell(currentRow, 1).alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
        ws.getRow(currentRow).height = 28;

        let cleanMssv = String(mssv).replace(/[^a-zA-Z0-9]/g, '');
        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `KetQuaHocTap_${cleanMssv}_${fileSuffix}.xlsx`);

        $('#exportGpaExcelModal').modal('hide');
        alert("Đã xuất file Excel Kết quả học tập thành công!");
    } catch (err) {
        console.error("Lỗi xuất Excel GPA:", err);
        alert("Có lỗi xảy ra khi xuất file Excel. Vui lòng thử lại!");
    } finally {
        btn.html(originHtml).prop('disabled', false);
    }
};