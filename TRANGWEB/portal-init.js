// =========================================================================
// TRANGWEB/portal-init.js — SCRIPT KHỞI CHẠY & ĐỊNH TUYẾN DÙNG CHUNG
// Gồm: Kiểm tra phiên 3 tiếng, Router URL, Loader 5 giây, Accordion & Code Auth
// =========================================================================

// 1. KIỂM TRA PHIÊN ĐĂNG NHẬP (IDLE TIMEOUT 3 TIẾNG)
(function () {
    const IDLE_TIMEOUT_MS = 10800000; // 3 tiếng
    const params = new URLSearchParams(window.location.search);
    const tbParam = (params.get('tb') || '').trim();
    const hasOtherRoute = !!(params.get('view') || params.get('course') || params.get('category'));
    const isGuestTbRoute = !!tbParam && !hasOtherRoute;

    let isValidSession = false;
    try {
        const raw = localStorage.getItem('currentUser');
        const user = raw ? JSON.parse(raw) : null;
        const lastActive = parseInt(localStorage.getItem('lastActiveTime') || '0', 10);

        if (user && user.mssv && !user.isGuest && lastActive && !isNaN(lastActive) && (Date.now() - lastActive <= IDLE_TIMEOUT_MS)) {
            isValidSession = true;
        }
    } catch (e) {
        isValidSession = false;
    }

    if (!isValidSession) {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('lastActiveTime');

        if (isGuestTbRoute) {
            // Cho phép chế độ Khách đi qua đối với link 1 bài thông báo cụ thể
            window.__isGuestSingleNoticeMode = true;
        } else {
            // Chặn tất cả trang khác, kể cả trang Thông báo tổng
            window.location.replace("login.html");
        }
    }
})();

// 2. HÀM ĐỔI URL LINH HOẠT & BỘ ĐỊNH TUYẾN URL ROUTER
function updateSystemUrl(paramKey, paramValue) {
    let cleanPath = window.location.pathname;
    let newUrl = cleanPath;

    if (paramKey && paramValue) {
        let cleanValue = paramValue
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/gi, "d")
            .replace(/[^a-zA-Z0-9]/g, "");
        newUrl += `?${paramKey}=${cleanValue}`;
    }

    window.history.pushState({ path: newUrl }, '', newUrl);
}

function resetUrlToDefault() {
    let cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
    window.history.pushState({ path: cleanUrl }, '', cleanUrl);
}

function waitForCategories() {
    return new Promise((resolve) => {
        if (typeof globalCategories !== 'undefined' && globalCategories.length > 0) {
            resolve(globalCategories);
        } else {
            $(document).ajaxSuccess(function (event, xhr, settings) {
                if (settings.url && settings.url.includes("action=getHocPhanList")) {
                    setTimeout(() => resolve(globalCategories), 10);
                }
            });
        }
    });
}

function waitForThongBaoData() {
    return new Promise((resolve) => {
        const checkData = () => {
            if (window.thongBaoData && Object.keys(window.thongBaoData).length > 0) {
                resolve(window.thongBaoData);
            } else {
                requestAnimationFrame(checkData);
            }
        };
        checkData();
    });
}

async function initSystemUrlRouter() {
    let urlParams = new URLSearchParams(window.location.search);
    let viewParam = urlParams.get('view');
    let courseParam = urlParams.get('course');
    let categoryParam = urlParams.get('category');
    let tbParam = urlParams.get('tb');

    // KIỂM TRA QUYỀN KHÁCH NGAY TỪ ĐẦU
    let isGuestUser = !!(window.__isGuestSingleNoticeMode || (typeof currentUser !== 'undefined' && currentUser && currentUser.isGuest));
    if (isGuestUser) {
        if (!tbParam || viewParam || courseParam || categoryParam) {
            window.location.replace('login.html');
            return;
        }
    }

    // 1. Mở bài viết Thông báo chi tiết
    if (tbParam) {
        $('#btnNavThongBao').addClass('active');
        loadDataByHocPhan('Thông báo', null);

        let tbData = await waitForThongBaoData();
        let isFound = false;
        let cleanTbParam = tbParam.trim().toUpperCase();

        for (let key in tbData) {
            if (tbData[key] && tbData[key].tbCode && tbData[key].tbCode.toUpperCase() === cleanTbParam) {
                setTimeout(() => {
                    if ($('#tbDetailContainer').hasClass('d-none')) {
                        viewThongBaoDetail(key);
                    }
                }, 50);
                isFound = true;
                break;
            }
        }

        if (!isFound) {
            if (isGuestUser) {
                alert("Liên kết thông báo không tồn tại hoặc bạn không có quyền xem!");
                window.location.replace('login.html');
            } else {
                alert("Liên kết thông báo không tồn tại hoặc đã bị xóa!");
                resetUrlToDefault();
                $('#tbMainView').removeClass('d-none');
                $('#tbMainView').attr('style', '');
            }
        }
        return;
    }

    // 2. Mở các phân hệ Trang cá nhân
    if (viewParam) {
        if (viewParam === 'weblinks') loadTongHopView();
        else if (viewParam === 'tkb') loadTKBView();
        else if (viewParam === 'gpa') loadGPAView();
        else if (viewParam === 'profile') loadProfileView();
        else if (viewParam === 'qa') openQASection();
        else if (viewParam === 'renluyen') loadRenLuyenView();
        else if (viewParam === 'myfolders') loadPersonalFolderView();
        else if (viewParam === 'grouplinks') {
            if (typeof openGroupLinksSection === 'function') openGroupLinksSection();
        }
        else if (viewParam === 'coursehub' || viewParam === 'hocphan' || viewParam === 'courses') {
            await waitForCategories();
            if (typeof openCourseHubView === 'function') {
                openCourseHubView(document.getElementById('btnNavHocPhanHub'));
            }
        }
        else if (viewParam === 'sharecode' || viewParam === 'tienich') {
            openShareCodeSection();
            if (categoryParam) {
                let targetCat = categoryParam.toLowerCase();
                if (targetCat.includes('python')) openShareCategory('Lập trình Python', 'python');
                else if (targetCat.includes('huongdoituong')) openShareCategory('Lập trình hướng đối tượng', 'cpp');
                else if (targetCat.includes('cautrucdulieu')) openShareCategory('Cấu trúc dữ liệu', 'cpp');
                else if (targetCat.includes('nangcao')) openShareCategory('Lập trình nâng cao', 'cpp');
            }
        }
        return;
    }

    // 3. Mở trang Học phần môn học
    if (courseParam) {
        try {
            let categories = await waitForCategories();
            let matchedCourse = categories.find(name =>
                name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").replace(/[^a-zA-Z0-9]/g, "").toLowerCase() === courseParam.toLowerCase()
            );

            if (matchedCourse) {
                loadDataByHocPhan(matchedCourse);
            }
        } catch (error) {
            console.error("Lỗi khi định tuyến học phần:", error);
        }
    }
}

window.addEventListener('popstate', function () {
    let urlParams = new URLSearchParams(window.location.search);
    let isGuestUser = !!(window.__isGuestSingleNoticeMode || (typeof currentUser !== 'undefined' && currentUser && currentUser.isGuest));
    if (isGuestUser) {
        if (!urlParams.get('tb') || urlParams.get('view') || urlParams.get('course') || urlParams.get('category')) {
            window.location.replace('login.html');
            return;
        }
    }
    if (!urlParams.get('tb') && $('#tbDetailContainer').length && !$('#tbDetailContainer').hasClass('d-none')) {
        $('#tbDetailContainer').addClass('d-none');
        $('#tbMainView').removeClass('d-none');
    } else {
        initSystemUrlRouter();
    }
});
$(document).ready(function () {
    initSystemUrlRouter();
});

// 3. OVERLAY LOADING ĐẾM NGƯỢC 5 GIÂY
document.addEventListener("DOMContentLoaded", function () {
    let timeLeft = 5;
    const countdownEl = document.getElementById('countdownNumber');
    const loaderEl = document.getElementById('globalScreenLoader');

    if (loaderEl) {
        loaderEl.style.setProperty('display', 'flex', 'important');
        loaderEl.style.setProperty('opacity', '1', 'important');
    }

    const timer = setInterval(() => {
        timeLeft--;

        if (countdownEl) {
            countdownEl.innerText = timeLeft;
        }

        if (loaderEl && timeLeft > 0) {
            loaderEl.style.setProperty('display', 'flex', 'important');
        }

        if (timeLeft <= 0) {
            clearInterval(timer);
            if (loaderEl) {
                loaderEl.style.setProperty('opacity', '0', 'important');
                setTimeout(() => {
                    loaderEl.style.setProperty('display', 'none', 'important');
                    if (typeof checkForceChangePasswordOnPortal === 'function') {
                        checkForceChangePasswordOnPortal();
                    }
                }, 300);
            } else if (typeof checkForceChangePasswordOnPortal === 'function') {
                checkForceChangePasswordOnPortal();
            }
        }
    }, 1000);
});

// 4. ACCORDION TỰ ĐỘNG DÀI RA (GIẢNG VIÊN / MINIGAME / ĐỀ THI THỬ)
document.addEventListener('DOMContentLoaded', function () {
    const setupAccordion = (collapseId, wrapperId) => {
        let collapseEl = document.getElementById(collapseId);
        let wrapperEl = document.getElementById(wrapperId);
        if (collapseEl && wrapperEl) {
            collapseEl.addEventListener('show.bs.collapse', () => wrapperEl.style.width = '100%');
            collapseEl.addEventListener('hide.bs.collapse', () => wrapperEl.style.width = '320px');
        }
    };
    setupAccordion('collapseMinigames', 'minigameWrapper');
    setupAccordion('collapseMockExams', 'mockExamWrapper');
    setupAccordion('collapseInstructor', 'instructorWrapper');
});

// 5. BẢO MẬT KHÔNG GIAN CODE (IFRAME)
window.openKhongGianCodeIframe = function () {
    let activeUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    let isAdminAcc = activeUser && (activeUser.mssv === "51.01.108.008" || activeUser.mssv === "5101108008");

    if (isAdminAcc) {
        openDirectWeb('TUD_HK1_2627/khonggiancode.html', 'Không gian Code');
        return;
    }

    $('#txtCodeSpacePass').val('').removeClass('is-invalid');
    $('#codeSpaceAuthError').addClass('d-none');
    $('#codeSpaceAuthModal').modal('show');
    setTimeout(() => $('#txtCodeSpacePass').focus(), 400);
};

window.verifyKhongGianCodePass = function () {
    let pass = $('#txtCodeSpacePass').val().trim();
    if (pass !== "HANHPHUC") {
        $('#codeSpaceAuthError').removeClass('d-none');
        $('#txtCodeSpacePass').addClass('is-invalid');
        setTimeout(() => $('#txtCodeSpacePass').removeClass('is-invalid'), 1000);
        return;
    }
    $('#codeSpaceAuthModal').modal('hide');
    openDirectWeb('TUD_HK1_2627/khonggiancode.html', 'Không gian Code');
};
