// =========================================================================
// TRANGWEB/modules/core.js — LÕI ĐIỀU HƯỚNG, PING ONLINE, ĐỒNG HỒ, ĐẾM NGƯỢC & KHỞI TẠO APP
// =========================================================================

// Hàm chuyển đổi trạng thái Tạm ngưng / Tiếp tục
// Hàm chuyển đổi trạng thái Tạm ngưng / Tiếp tục
window.togglePauseUserCountdown = function() {
    let targetStr = localStorage.getItem('user_countdown_target');
    let pausedStr = localStorage.getItem('user_countdown_paused_remaining');
    
    if (pausedStr) {
        // ĐANG TẠM NGƯNG -> BẤM TIẾP TỤC ĐẾM
        let remaining = parseInt(pausedStr);
        localStorage.setItem('user_countdown_target', (Date.now() + remaining).toString());
        localStorage.removeItem('user_countdown_paused_remaining');
        updateCountdownUI();

        // [TÍNH NĂNG MỚI] Kiểm tra nếu đang mở iframe Tài liệu hoặc Latex thì tự động bung Full màn hình lại
        if ($('#documentViewerModal').is(':visible') || $('#latexViewerModal').is(':visible')) {
            isEnforcedFullscreen = true; // Bật cờ ép buộc toàn màn hình
            allowLessonClose = false;    // Khóa nút đóng bài
            if (typeof enterFullScreen === 'function') enterFullScreen();
        }

    } else if (targetStr) {
        // ĐANG CHẠY -> BẤM TẠM NGƯNG
        let targetTime = parseInt(targetStr);
        let remaining = targetTime - Date.now();
        
        if (remaining > 0) {
            localStorage.setItem('user_countdown_paused_remaining', remaining.toString());
            localStorage.removeItem('user_countdown_target');
            if (userCountdownInterval) clearInterval(userCountdownInterval);
            updatePausedUI(remaining);
            
            // [TÙY CHỌN THÊM] Khi tạm ngưng, cho phép thoát full màn hình để sinh viên nghỉ ngơi
            if (typeof exitFullScreen === 'function') {
                exitFullScreen();
            }
        }
    }
};

// Hàm cập nhật giao diện tĩnh khi đang bị tạm ngưng
function updatePausedUI(remaining) {
    $('.btn-countdown-pause i').removeClass('fa-pause').addClass('fa-play');
    $('.fa-stopwatch').removeClass('fa-spin-slow'); // Dừng xoay đồng hồ

    let distance = remaining;
    let hours = Math.floor(distance / (1000 * 60 * 60));
    let minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    let seconds = Math.floor((distance % (1000 * 60)) / 1000);
    let pad = n => String(n).padStart(2, '0');
    let displayStr = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    
    // Cập nhật text cho cả 3 đồng hồ
    $('#lblCountdownClock, #lblViewerCountdownClock, #lblLatexCountdownClock').text(displayStr);
}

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
    $('#tongHopSection').addClass('d-none'); 
	$('#courseSection').addClass('d-none');
    $('#courseSection').addClass('d-none');
    $('#qaSection').addClass('d-none'); 
    $('#tkbSection').addClass('d-none');
    $('#shareCodeSection').addClass('d-none'); 
$('#personalFolderSection').addClass('d-none');
    $('#gpaSection').addClass('d-none');
    $('#profileSection').addClass('d-none'); // <--- Ẩn trang hồ sơ
$('#customHtmlSection').addClass('d-none');
}

// 1. Biến lưu bộ nhớ đệm (Cache) và chế độ hiển thị
let adminDisplayMode = 0; // 0: Che, 1: MSSV, 2: Tên, 3: Full

let cachedOnlineList = []; // Lưu danh sách user từ server

let cachedOnlineCount = 0;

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

function initGlobalApp() {
    $('.app-container, .mobile-header').css('display', '');
	// CHẾ ĐỘ KHÁCH: CHỈ XEM ĐÚNG 1 BÀI THÔNG BÁO CỤ THỂ (?tb=...)
    if (window.__isGuestSingleNoticeMode || !currentUser || currentUser.isGuest) {
        let urlParamsGuest = new URLSearchParams(window.location.search);
        let hasOnlyTb = !!(
            (urlParamsGuest.get('tb') || '').trim() &&
            !urlParamsGuest.get('view') &&
            !urlParamsGuest.get('course') &&
            !urlParamsGuest.get('category')
        );
        if (!hasOnlyTb) {
            window.location.replace("login.html");
            return;
        }
        $('body').addClass('guest-single-notice-mode');
        $('#sidebarMenu, .mobile-header, .fixed-bottom-footer, #courseSection > header.top-header, #adminAddRowArea').addClass('d-none');
        $('#instructorWrapper, #minigameWrapper, #mockExamWrapper, #groupLinkWrapper, #studentPostWrapper').addClass('d-none');
        return;
    }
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
    checkNewQA(); 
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

$.ajaxSetup({ cache: false });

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
