// =========================================================================
// TRANGWEB/modules/kythi_cuochop.js — PHÒNG THI THỬ & CUỘC HỌP TRỰC TUYẾN
// =========================================================================

window.isQAUnanswered = false;

window.isShareCodeNew = false;

window.isDatLichNew = false;

window.isKyThiNew = false;

window.isCuocHopNew = false;

window.isDatLichRecentForNav = false; // Biến riêng cho nút Tiện ích (chỉ bật trong 24h)

function updateSidebarThaoLuanBadge() {
    // Nút Tiện ích trên Navbar: chỉ hiện "Mới" khi có Q&A chưa trả lời hoặc Kỳ thi/Cuộc họp mới trong 24h
    if (window.isQAUnanswered || window.isDatLichRecentForNav) {
        $('#shareCodeSidebarBadge').removeClass('d-none');
    } else {
        $('#shareCodeSidebarBadge').addClass('d-none');
    }

    // Các thẻ bên trong Tiện ích vẫn hiện bình thường
    if (window.isQAUnanswered) $('#qaInsideBadge').removeClass('d-none');
    else $('#qaInsideBadge').addClass('d-none');

    if (window.isKyThiNew || window.isDatLichNew) $('#datLichInsideBadge').removeClass('d-none');
    else $('#datLichInsideBadge').addClass('d-none');

    if (window.isCuocHopNew) $('#cuocHopInsideBadge').removeClass('d-none');
    else $('#cuocHopInsideBadge').addClass('d-none');
}

function checkNewDatLichGlobal() {
    $.ajax({
        url: SCRIPT_URL + "?action=getDatLichHenData",
        method: "GET",
        dataType: "json",
        success: function(data) {
            if (!data || data.length === 0) {
                window.isKyThiNew = false;
                window.isCuocHopNew = false;
                window.isDatLichNew = false;
                window.isDatLichRecentForNav = false;
                updateSidebarThaoLuanBadge();
                return;
            }

            let nowTime = Date.now();
            let oneDayMs = 24 * 60 * 60 * 1000;
            let hasNewKyThi = false;
            let hasNewCuocHop = false;
            let hasRecentForNav = false;

            data.forEach(item => {
                let time = item.updateTime || '';
                let noiDung = (item.noiDung || '').trim();
                let rawTitle = (item.title || "").trim();
                let titleLower = rawTitle.toLowerCase();

                if (titleLower.includes("đã kết thúc") || titleLower.includes("luyện lại")) return;

                let schedMatch = rawTitle.match(/^\[(Sắp họp|Sắp diễn ra)(?:\|(\d{1,2}):(\d{2})\s+(\d{1,2})\/(\d{1,2})\/(\d{4}))?\]/i);
                let isLiveNow = false;
                let isWithinOneDay = false;

                if (schedMatch) {
                    if (schedMatch[2] && schedMatch[4]) {
                        let startTs = new Date(
                            parseInt(schedMatch[6], 10),
                            parseInt(schedMatch[5], 10) - 1,
                            parseInt(schedMatch[4], 10),
                            parseInt(schedMatch[2], 10),
                            parseInt(schedMatch[3], 10),
                            0
                        ).getTime();
                        if (nowTime >= startTs) {
                            isLiveNow = true;
                            if (nowTime - startTs <= oneDayMs) isWithinOneDay = true;
                        }
                    }
                } else {
                    let postDate = null;
                    let match2 = time.match(/(\d{1,2}):(\d{2})\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/);
                    let match1 = time.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
                    if (match2) {
                        postDate = new Date(parseInt(match2[5]), parseInt(match2[4]) - 1, parseInt(match2[3]), parseInt(match2[1]), parseInt(match2[2]), 0);
                    } else if (match1) {
                        postDate = new Date(parseInt(match1[3]), parseInt(match1[2]) - 1, parseInt(match1[1]), match1[4] ? parseInt(match1[4]) : 0, match1[5] ? parseInt(match1[5]) : 0, 0);
                    }

                    // Thẻ bên trong: vẫn hiện LIVE miễn là chưa kết thúc / luyện lại
                    isLiveNow = true;

                    // Nút Tiện ích bên ngoài: chỉ bật nếu đăng trong vòng 24 giờ
                    if (postDate && (nowTime - postDate.getTime() <= oneDayMs)) {
                        isWithinOneDay = true;
                    }
                }

                if (isLiveNow) {
                    if (noiDung.startsWith('Cuộc họp')) hasNewCuocHop = true;
                    else hasNewKyThi = true;

                    if (isWithinOneDay) hasRecentForNav = true;
                }
            });

            window.isKyThiNew = hasNewKyThi;
            window.isCuocHopNew = hasNewCuocHop;
            window.isDatLichNew = false;
            window.isDatLichRecentForNav = hasRecentForNav;
            updateSidebarThaoLuanBadge();
        }
    });
}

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
