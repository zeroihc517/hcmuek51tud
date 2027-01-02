function loginStudent() {
    let mssv = $('#txtUserMSSV').val().trim();
    let pass = $('#txtUserPass').val().trim();

    if (!mssv || !pass) {
        $('#userAuthError').removeClass('d-none').text("Vui lòng nhập đầy đủ thông tin!");
        return;
    }

    let btn = $('#btnLoginStudent');
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i>Đang xử lý...').prop('disabled', true);

    postToGAS({ action: "login", mssv: mssv, password: pass }, function(res) {
        let response = typeof res === 'string' ? JSON.parse(res) : res;
        if (response.success) {
            currentUser = {
                mssv: response.mssv,
                name: response.name,
                chuyenNganh: response.chuyenNganh,
                khoa: response.khoa,
                khoaHoc: response.khoaHoc,
                nhom: response.nhom,
                avatar: response.avatar || ""
            };
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            isAdmin = false;
            localStorage.removeItem('isAdmin');
            localStorage.setItem('lastActiveTime', Date.now().toString());
			markWeakPasswordIfNeeded(pass, response.mssv);
            if (response.isSurveyDone === true) {
                localStorage.setItem('survey_done_' + response.mssv, 'true');
            } else {
                localStorage.removeItem('survey_done_' + response.mssv);
            }

            let isSurveyDone = localStorage.getItem('survey_done_' + response.mssv);
            let isAdminAcc = (response.mssv === "51.01.108.008" || response.mssv === "5101108008");

            if (!isSurveyDone && !isAdminAcc) {
                btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i>Đang chuyển đến bài khảo sát...');
                window.location.href = "TUD_HK1_2627/khaosat01.html";
                return;
            }

            let savedAccounts = JSON.parse(localStorage.getItem('savedAccounts')) || [];
            savedAccounts = savedAccounts.filter(acc => acc.mssv !== response.mssv);
            savedAccounts.unshift({ mssv: response.mssv, name: response.name });
            if (savedAccounts.length > 3) savedAccounts.pop();
            localStorage.setItem('savedAccounts', JSON.stringify(savedAccounts));

            btn.html('<i class="fa-solid fa-cloud-arrow-down fa-bounce me-2"></i>Đang tải toàn bộ dữ liệu hệ thống...');

            pingOnlineStatus();
            renderUserInfo();

            if (typeof updateAvatarDisplay === 'function') {
                updateAvatarDisplay(response.avatar);
            }
            initGlobalApp();
            fetchAndRenderCategories();
            loadWebLinks();

            // Tải ngầm toàn bộ dữ liệu cá nhân qua 1 API gộp duy nhất
            $.ajax({
                url: SCRIPT_URL + "?action=getDashboardData&mssv=" + currentUser.mssv,
                method: "GET",
                dataType: "json",
                success: function(data) {
                    if (data.error) return;

                    if (data.tkb && typeof processTKBData === 'function') processTKBData(data.tkb);

                    if (data.deadlines) {
                        globalDeadlineData = data.deadlines.map(r => ({
                            title: r[1], duration: r[2], tag: r[3], icon: r[4], emoji: r[5],
                            dateStart: r[6] || "", dateEnd: r[7] || "", sheetRowIndex: r[8]
                        }));
                    }

                    if (data.completedDeadlines) {
                        let dataToSave = typeof data.completedDeadlines === 'string'
                            ? data.completedDeadlines
                            : JSON.stringify(data.completedDeadlines);
                        localStorage.setItem('completed_deadlines_' + currentUser.mssv, dataToSave);
                        if (typeof renderDeadlines === 'function') renderDeadlines();
                    }

                    if (data.gpaConfig && data.gpaConfig !== "") {
                        try {
                            gpaConfig = typeof data.gpaConfig === 'string' ? JSON.parse(data.gpaConfig) : data.gpaConfig;
                            localStorage.setItem('gpaConfig', JSON.stringify(gpaConfig));
                        } catch (e) {}
                    }

                    try {
                        myGPADataset = typeof data.gpaUser === 'string' ? JSON.parse(data.gpaUser) : data.gpaUser;
                        if (!Array.isArray(myGPADataset)) myGPADataset = [];
                    } catch (e) {
                        myGPADataset = [];
                    }
                    window.isGpaDataLoaded = true;
                    if (typeof autoSyncTkbToGpa === 'function') autoSyncTkbToGpa();
                },
                error: function(err) {
                    console.error("Lỗi khi tải dữ liệu gộp từ máy chủ:", err);
                }
            });

            let checkLoaded = setInterval(function() {
                let isTableLoaded = $('#loadingStatus').hasClass('d-none');
                let isLinksLoaded = $('#webLinksContainer .pulse-loader').length === 0;
                let isCategoriesLoaded = $('#dynamicCourseList').text() !== 'Đang tải danh sách...';

                if (isTableLoaded && isLinksLoaded && isCategoriesLoaded) {
                    clearInterval(checkLoaded);
                    let authModal = bootstrap.Modal.getInstance(document.getElementById('userAuthModal'));
                    if (authModal) authModal.hide();
					if (isForceChangePasswordActive()) {
    setTimeout(() => openChangePasswordModal(true), 400);
}
                    alert("Xin chào, " + response.name + "! Dữ liệu đã sẵn sàng.");
                    btn.html('Đăng nhập ngay').prop('disabled', false);
                }
            }, 200);

            setTimeout(function() {
                clearInterval(checkLoaded);
                let authModal = bootstrap.Modal.getInstance(document.getElementById('userAuthModal'));
                if (authModal && $('#userAuthModal').is(':visible')) {
                    authModal.hide();
                    btn.html('Đăng nhập ngay').prop('disabled', false);
                }
            }, 8000);
        } else {
            $('#userAuthError').removeClass('d-none').text(response.message);
            btn.html('Đăng nhập ngay').prop('disabled', false);
        }
    }, function() {
        $('#userAuthError').removeClass('d-none').text("Lỗi kết nối!");
        btn.html('Đăng nhập ngay').prop('disabled', false);
    });
}

// =========================================================================
// KIỂM TRA MẬT KHẨU YẾU & ÉP ĐỔI MẬT KHẨU KHI ĐĂNG NHẬP
// =========================================================================
const FORCE_CHANGE_PASS_KEY = 'mustChangePassword';

function getWeakPasswordReason(password, mssv = '') {
    const p = String(password || '').trim();
    const lower = p.toLowerCase();

    if (p.length < 6) {
        return "Mật khẩu quá ngắn (tối thiểu 6 ký tự).";
    }

    // Toàn ký tự giống nhau: 111111, 000000, aaaaaa...
    if (/^(.)\1+$/.test(p)) {
        return "Mật khẩu không được gồm toàn ký tự giống nhau.";
    }

    // Lặp mẫu ngắn: 121212, 123123, abcabc...
    if (/^(.{1,3})\1+$/.test(lower)) {
        return "Mật khẩu có mẫu lặp quá dễ đoán (như 123123, 121212...).";
    }

    // Dãy tăng/giảm liên tiếp trên bàn phím hoặc số: 123456, 12345678, 987654, qwerty...
    const weakSequences = [
        '01234567890',
        '09876543210',
        'abcdefghijklmnopqrstuvwxyz',
        'zyxwvutsrqponmlkjihgfedcba',
        'qwertyuiop',
        'asdfghjkl',
        'zxcvbnm'
    ];
    if (weakSequences.some(seq => seq.includes(lower))) {
        return "Mật khẩu đang là dãy số/chữ liên tiếp quá dễ đoán (như 123456, qwerty...).";
    }

    // Danh sách mật khẩu mặc định / phổ biến
    const commonWeak = [
        '123456a', '12345678a', '123456789a', 'abc123', 'abc1234',
        'qwerty123', 'password', 'password123', 'matkhau', 'matkhau123',
        'sinhvien', 'hcmue', 'apma', 'admin', 'admin123', 'iloveyou'
    ];
    if (commonWeak.includes(lower)) {
        return "Mật khẩu nằm trong danh sách quá phổ biến, dễ bị đoán ra.";
    }

    // Trùng với MSSV (có hoặc không có dấu chấm)
    if (mssv) {
        const cleanMssv = String(mssv).replace(/\./g, '').toLowerCase();
        const cleanPass = lower.replace(/\./g, '');
        if (cleanMssv && (cleanPass === cleanMssv || lower === String(mssv).toLowerCase())) {
            return "Mật khẩu không được trùng với Mã số sinh viên.";
        }
    }

    return null; // Mật khẩu đạt yêu cầu
}

function markWeakPasswordIfNeeded(password, mssv = '') {
    const reason = getWeakPasswordReason(password, mssv);
    if (reason) {
        localStorage.setItem(FORCE_CHANGE_PASS_KEY, reason);
        return true;
    }
    localStorage.removeItem(FORCE_CHANGE_PASS_KEY);
    return false;
}

function isForceChangePasswordActive() {
    return !!localStorage.getItem(FORCE_CHANGE_PASS_KEY);
}

function checkForceChangePasswordOnPortal() {
    if (!isMainPortalPage() || !currentUser) return;
    const reason = localStorage.getItem(FORCE_CHANGE_PASS_KEY);
    if (reason) {
        openChangePasswordModal(true, reason);
    }
}

function logoutStudent() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('lastActiveTime');
    localStorage.removeItem(FORCE_CHANGE_PASS_KEY);
    currentUser = null;
    isAdmin = false;
    window.location.href = "login.html";
}

function openChangePasswordModal(isForced = false, customReason = '') {
    const forceMode = isForced || isForceChangePasswordActive();
    const modalEl = document.getElementById('changePasswordModal');
    if (!modalEl) return;

    $('#txtOldPass').val('');
    $('#txtNewPass').val('');
    $('#txtConfirmPass').val('');
    $('#changePassError').addClass('d-none');
    $('.eye-icon').removeClass('fa-eye-slash').addClass('fa-eye');
    $('#txtOldPass, #txtNewPass, #txtConfirmPass').attr('type', 'password');

    if (forceMode) {
        const reason = customReason || localStorage.getItem(FORCE_CHANGE_PASS_KEY) || "Mật khẩu hiện tại của bạn quá đơn giản.";
        $('#changePassModalTitle').html('<i class="fa-solid fa-shield-exclamation me-2"></i>Bắt buộc đổi mật khẩu');
        $('#forceChangePassReason').text(reason + " Vui lòng đổi sang mật khẩu mới an toàn hơn để tiếp tục sử dụng web.");
        $('#forceChangePassAlert').removeClass('d-none');
        $('#btnCloseChangePassModal').addClass('d-none');
        $('#btnForceLogoutFromPassModal').removeClass('d-none');
    } else {
        $('#changePassModalTitle').html('<i class="fa-solid fa-shield-halved me-2"></i>Đổi mật khẩu');
        $('#forceChangePassAlert').addClass('d-none');
        $('#btnCloseChangePassModal').removeClass('d-none');
        $('#btnForceLogoutFromPassModal').addClass('d-none');
    }

    // Khởi tạo lại instance Bootstrap 5 để áp dụng đúng cấu hình static/keyboard
    const existingInstance = bootstrap.Modal.getInstance(modalEl);
    if (existingInstance) existingInstance.dispose();

    const modalInstance = new bootstrap.Modal(modalEl, {
        backdrop: forceMode ? 'static' : true,
        keyboard: !forceMode
    });
    modalInstance.show();

    setTimeout(() => $('#txtOldPass').focus(), 350);
}

// Chốt chặn tuyệt đối: không cho đóng modal khi đang bị ép đổi mật khẩu
$(document).on('hide.bs.modal', '#changePasswordModal', function(e) {
    if (isForceChangePasswordActive()) {
        e.preventDefault();
    }
});

function submitChangePassword() {
    let oldPass = $('#txtOldPass').val().trim();
    let newPass = $('#txtNewPass').val().trim();
    let confirmPass = $('#txtConfirmPass').val().trim();

    if (!oldPass || !newPass || !confirmPass) {
        $('#changePassError').removeClass('d-none').text("Vui lòng điền đầy đủ các trường!");
        return;
    }
    if (newPass !== confirmPass) {
        $('#changePassError').removeClass('d-none').text("Mật khẩu mới và Nhập lại mật khẩu không khớp!");
        return;
    }
    if (newPass === oldPass) {
        $('#changePassError').removeClass('d-none').text("Mật khẩu mới phải khác mật khẩu cũ!");
        return;
    }

    // Không cho sinh viên đổi từ 123 sang 1234 hay 123456
    const weakReason = getWeakPasswordReason(newPass, currentUser ? currentUser.mssv : '');
    if (weakReason) {
        $('#changePassError').removeClass('d-none').text(weakReason);
        return;
    }

    $('#changePassError').addClass('d-none');
    let btn = $('#btnConfirmChangePass');
    btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý...').prop('disabled', true);

    postToGAS({ action: "changePassword", mssv: currentUser.mssv, oldPassword: oldPass, newPassword: newPass }, function(res) {
        const resText = String(res || '');
        if (resText.toLowerCase().includes("thành công")) {
            // Xóa cờ TRƯỚC khi đóng modal để chốt chặn hide.bs.modal cho phép đóng
            localStorage.removeItem(FORCE_CHANGE_PASS_KEY);

            const modalEl = document.getElementById('changePasswordModal');
            const modalInstance = bootstrap.Modal.getInstance(modalEl);
            if (modalInstance) modalInstance.hide();

            alert(resText);
        } else {
            $('#changePassError').removeClass('d-none').text(resText);
        }
        btn.html('Đổi mật khẩu').prop('disabled', false);
    }, function() {
        alert("Lỗi kết nối đến server!");
        btn.html('Đổi mật khẩu').prop('disabled', false);
    });
}

window.togglePassword = function(inputId, iconEl) {
    let input = document.getElementById(inputId);
    if (input.type === "password") {
        input.type = "text";
        iconEl.classList.remove("fa-eye");
        iconEl.classList.add("fa-eye-slash");
    } else {
        input.type = "password";
        iconEl.classList.remove("fa-eye-slash");
        iconEl.classList.add("fa-eye");
    }
};

function verifyAdmin() {
    let pass = $('#txtAdminPass').val();
    if (pass === "#226244bc#TBC") {
        isAdmin = true;
        $('#adminLoginModal').modal('hide');
        localStorage.setItem('isAdmin', 'true');
        $('#btnAdminLoginToggle').html('<i class="fa-solid fa-unlock text-danger" style="font-size: 16px; width: 20px; text-align: center;"></i> Đăng xuất Admin').css('color', 'var(--accent-red)');
        $('#btnManageCategories').removeClass('d-none');
        $('#adminDatabaseLink').removeClass('d-none');
        $('#btnAdminManageUsers').removeClass('d-none').addClass('d-flex');
        $('#btnAdminMasterTkb').removeClass('d-none').addClass('d-flex');

        fetchAndRenderCategories();
        if (!$('#qaSection').hasClass('d-none')) { loadQAData(); }
        if (!$('#courseSection').hasClass('d-none')) { loadDataByHocPhan(currentSheetName); }
        pingOnlineStatus();
        alert("Xác thực quyền Admin thành công!");
    } else {
        $('#adminLoginError').removeClass('d-none');
    }
}

function openAdminModal() {
    if (isAdmin) {
        isAdmin = false;
        localStorage.removeItem('isAdmin');
        $('#btnAdminLoginToggle').html('<i class="fa-solid fa-user-shield text-secondary" style="font-size: 16px; width: 20px; text-align: center;"></i> Dành cho bản quản trị').css('color', '#e61d4a');
        $('#btnManageCategories').addClass('d-none');

        fetchAndRenderCategories();

        if (!currentUser || (currentUser.mssv !== "51.01.108.008" && currentUser.mssv !== "5101108008")) {
            $('#adminDatabaseLink').addClass('d-none');
        }

        loadDataByHocPhan('Thông báo', document.getElementById('btnNavThongBao'));
        if (!$('#qaSection').hasClass('d-none')) { loadQAData(); }
        pingOnlineStatus();
        alert("Đã đăng xuất quyền Admin!");
    } else {
        if (currentUser && (currentUser.mssv === "51.01.108.008" || currentUser.mssv === "5101108008")) {
            isAdmin = true;
            localStorage.setItem('isAdmin', 'true');

            $('#btnAdminLoginToggle').html('<i class="fa-solid fa-unlock text-danger" style="font-size: 16px; width: 20px; text-align: center;"></i> Đăng xuất Admin').css('color', 'var(--accent-red)');
            $('#btnManageCategories').removeClass('d-none');
            $('#adminDatabaseLink').removeClass('d-none');
            $('#btnAdminManageUsers').removeClass('d-none').addClass('d-flex');
            $('#btnAdminMasterTkb').removeClass('d-none').addClass('d-flex');

            fetchAndRenderCategories();
            if (!$('#qaSection').hasClass('d-none')) { loadQAData(); }
            if (!$('#courseSection').hasClass('d-none')) { loadDataByHocPhan(currentSheetName); }
            pingOnlineStatus();
            alert("Tự động xác thực quyền Admin thành công!");
        } else {
            $('#adminLoginError').addClass('d-none');
            $('#txtAdminPass').val('');
            $('#adminLoginModal').modal('show');
        }
    }
}

function renderSavedAccounts() {
    let savedAccounts = JSON.parse(localStorage.getItem('savedAccounts')) || [];
    let container = $('#savedAccountsContainer');
    if (savedAccounts.length === 0) { container.hide(); return; }
    container.show();
    let html = '<div class="text-muted small mb-2 fw-bold">Tài khoản đã đăng nhập:</div><div class="d-flex flex-column gap-2 mb-3">';
    savedAccounts.forEach(acc => {
        let avatarChar = acc.name.charAt(0).toUpperCase();
        html += `<div class="d-flex align-items-center justify-content-between p-2 border rounded" style="cursor:pointer; background:#f9fafb; transition: all 0.2s;" onmouseover="this.style.background='#eff6ff'" onmouseout="this.style.background='#f9fafb'" onclick="selectSavedAccount('${acc.mssv}')"><div class="d-flex align-items-center gap-3"><div class="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" style="width:35px; height:35px; font-weight:bold; font-size: 16px;">${avatarChar}</div><div style="line-height:1.2;"><div class="fw-bold text-dark" style="font-size:14.5px;">${acc.name}</div><div class="text-muted" style="font-size:12.5px;">${acc.mssv}</div></div></div><button class="btn btn-sm text-danger" onclick="removeSavedAccount('${acc.mssv}', event)" title="Xóa khỏi lịch sử"><i class="fa-solid fa-xmark"></i></button></div>`;
    });
    html += '</div><hr class="text-muted my-3">';
    container.html(html);
}

function selectSavedAccount(mssv) {
    $('#txtUserMSSV').val(mssv);
    $('#txtUserPass').val('').focus();
}

function removeSavedAccount(mssv, event) {
    event.stopPropagation();
    let savedAccounts = JSON.parse(localStorage.getItem('savedAccounts')) || [];
    savedAccounts = savedAccounts.filter(acc => acc.mssv !== mssv);
    localStorage.setItem('savedAccounts', JSON.stringify(savedAccounts));
    renderSavedAccounts();
}

function closeAndOpenEditDeadline(sheetRowIndex) {
    $('#manageTkbListModal').modal('hide');
    setTimeout(() => { openEditDeadlineModal(sheetRowIndex); }, 400);
}

// =========================================================================
// QUẢN LÝ PHIÊN ĐĂNG NHẬP & CHỐT CHỐNG TRẮNG TRANG (CHỈ CHẠY TRÊN PORTAL)
// =========================================================================
const IDLE_TIMEOUT_MS = 10800000; // 4 tiếng
let inactivityTimer;
let lastActiveWriteAt = 0;

function isMainPortalPage() {
    const path = (window.location.pathname || "").toLowerCase();
    if (path.includes("login") || path.includes("webduphong")) return false;
    return path.includes("portal") || document.querySelector(".app-container") !== null;
}

function isGuestSingleNoticeAllowed() {
    const p = new URLSearchParams(window.location.search);
    const hasOnlyTb = !!((p.get('tb') || '').trim() && !p.get('view') && !p.get('course') && !p.get('category'));
    return hasOnlyTb && (!!window.__isGuestSingleNoticeMode || !safeGetCurrentUser());
}

function safeGetCurrentUser() {
    const raw = localStorage.getItem('currentUser');
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw);
        return (parsed && parsed.mssv && !parsed.isGuest) ? parsed : null;
    } catch (e) {
        localStorage.removeItem('currentUser');
        return null;
    }
}

function redirectToLoginSafe() {
    const path = (window.location.pathname || "").toLowerCase();
    if (path.includes("webduphong")) {
        location.reload();
    } else if (isMainPortalPage()) {
        window.location.replace("login.html");
    }
}

// Chốt an toàn: không bao giờ để lộ nền xám trống trên portal
function ensurePortalVisible() {
    if (!isMainPortalPage()) return;

    // Cho phép chế độ Khách xem 1 thông báo cụ thể mà không đá về login
    if (isGuestSingleNoticeAllowed()) {
        const appEl = document.querySelector('.app-container');
        if (appEl && window.getComputedStyle(appEl).display === 'none') {
            $('.app-container').css('display', '');
            $('#globalScreenLoader').fadeOut(200);
        }
        return;
    }

    currentUser = safeGetCurrentUser();
    if (!currentUser) {
        window.location.replace("login.html");
        return;
    }

    const appEl = document.querySelector('.app-container');
    if (appEl && window.getComputedStyle(appEl).display === 'none') {
        $('.app-container, .mobile-header').css('display', '');
        $('#globalScreenLoader').fadeOut(200);

        if (typeof initGlobalApp === 'function' && !window.__portalRecovered) {
            window.__portalRecovered = true;
            try { initGlobalApp(); } catch (e) { console.error("Khôi phục initGlobalApp lỗi:", e); }
            try { if (typeof renderUserInfo === 'function') renderUserInfo(); } catch (e) {}
            try { if (typeof fetchAndRenderCategories === 'function') fetchAndRenderCategories(); } catch (e) {}
        }
    }
}

function checkSessionExpiryOnLoad() {
    if (!isMainPortalPage()) return;

    // Bỏ qua kiểm tra phiên cho Khách đang xem link ?tb=...
    if (isGuestSingleNoticeAllowed()) {
        window.__isGuestSingleNoticeMode = true;
        return;
    }

    currentUser = safeGetCurrentUser();
    if (!currentUser) {
        window.location.replace("login.html");
        return;
    }

    const lastActive = parseInt(localStorage.getItem('lastActiveTime') || '0', 10);
    if (!lastActive || isNaN(lastActive) || (Date.now() - lastActive > IDLE_TIMEOUT_MS)) {
        autoLogoutStudent(true);
        return;
    }
    resetInactivityTimer(true);
}

function autoLogoutStudent(isSilent = false) {
    if (!isMainPortalPage()) return;
    if (isGuestSingleNoticeAllowed()) return;

    if (document.visibilityState !== 'visible') {
        isSilent = true;
    }

    if (localStorage.getItem('currentUser')) {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('lastActiveTime');
        localStorage.removeItem(FORCE_CHANGE_PASS_KEY);
        currentUser = null;
        isAdmin = false;

        if (isSilent) {
            redirectToLoginSafe();
            return;
        }

        try {
            let toastEl = document.getElementById('autoToast');
            let toastBody = document.getElementById('autoToastMessage');
            if (toastEl && toastBody && typeof bootstrap !== 'undefined') {
                toastBody.innerText = "Phiên làm việc đã hết hạn do 3 tiếng không hoạt động. Vui lòng đăng nhập lại!";
                toastEl.classList.remove('bg-success', 'bg-primary');
                toastEl.classList.add('bg-danger');
                new bootstrap.Toast(toastEl, { delay: 3000 }).show();
            } else {
                alert("Phiên làm việc đã hết hạn do 3 tiếng không hoạt động. Vui lòng đăng nhập lại!");
            }
        } catch (e) {}

        setTimeout(redirectToLoginSafe, 1500);
    } else {
        redirectToLoginSafe();
    }
}

function resetInactivityTimer(forceWrite = false) {
    if (!isMainPortalPage() || !currentUser || currentUser.isGuest || window.__isGuestSingleNoticeMode) return;

    const now = Date.now();

    if (!forceWrite) {
        const lastActive = parseInt(localStorage.getItem('lastActiveTime') || '0', 10);
        if (lastActive && (now - lastActive > IDLE_TIMEOUT_MS)) {
            autoLogoutStudent(true);
            return;
        }
    }

    if (forceWrite || (now - lastActiveWriteAt > 30000)) {
        localStorage.setItem('lastActiveTime', now.toString());
        lastActiveWriteAt = now;
    }

    clearTimeout(inactivityTimer);
    inactivityTimer = setTimeout(() => autoLogoutStudent(false), IDLE_TIMEOUT_MS);
}

function initInactivityTracker() {
    if (!isMainPortalPage() || isGuestSingleNoticeAllowed()) return;

    const userEvents = ['mousemove', 'mousedown', 'keypress', 'touchstart', 'scroll', 'wheel'];
    userEvents.forEach(event => {
        document.addEventListener(event, () => resetInactivityTimer(false), { passive: true });
    });

    const recheckOnReturn = () => {
        checkSessionExpiryOnLoad();
        setTimeout(ensurePortalVisible, 300);
    };

    document.addEventListener('visibilitychange', function() {
        if (document.visibilityState === 'visible') recheckOnReturn();
    });

    window.addEventListener('focus', recheckOnReturn);
    window.addEventListener('pageshow', recheckOnReturn);
}

$(document).ready(function() {
    if ($('#globalScreenLoader').length) {
        let checkInitialLoad = setInterval(function() {
            let isTableLoaded = $('#loadingStatus').hasClass('d-none');
            let isCategoriesLoaded = $('#dynamicCourseList').text().indexOf('Đang tải') === -1;

            if (isTableLoaded && isCategoriesLoaded) {
                clearInterval(checkInitialLoad);
            }
        }, 100);

        setTimeout(function() {
            clearInterval(checkInitialLoad);
        }, 8000);
    }

    // Chốt kiểm tra lại ngay sau khi loader 5 giây tắt
    if (isMainPortalPage()) {
        setTimeout(ensurePortalVisible, 5600);
    }
});

function generateThongBaoID(index) {
    let yearPrefix = new Date().getFullYear().toString().slice(-2);
    let numberFormatted = String(index).padStart(4, '0');
    return `TB${yearPrefix}${numberFormatted}`;
}