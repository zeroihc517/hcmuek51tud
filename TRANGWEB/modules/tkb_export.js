// =========================================================================
// TRANGWEB/modules/tkb_export.js — XUẤT LỊCH GOOGLE CALENDAR (.ICS), EXCEL & ẢNH 4K
// =========================================================================

// 1. Hàm lọc và vẽ danh sách Checkbox môn học dựa theo thời gian được chọn
window.renderSyncCourseList = function() {
    let option = $('input[name="exportDataOption"]:checked').val();
    let fromDateStr = $('#expFromDate').val();
    let toDateStr = $('#expToDate').val();

    if (!fromDateStr || !toDateStr) return;

    let fromDate = new Date(fromDateStr + "T00:00:00");
    let toDate = new Date(toDateStr + "T23:59:59");

    let html = '';
    let uniqueCourses = new Set();

    const parseDateFast = (dateStr) => {
        if (!dateStr || dateStr.trim() === "") return null;
        let parts = dateStr.split('/');
        if (parts.length === 3) return new Date(parts[2], parts[1] - 1, parts[0]);
        return null;
    };

    if ((option === 'both' || option === 'tkb') && typeof globalTkbData !== 'undefined') {
        globalTkbData.forEach(c => {
	let loaiLichFilter = $('input[name="exportLoaiLich"]:checked').val() || 'all';
if (!matchTkbTypeFilter(c, loaiLichFilter)) return;
            if ((c.hinhThuc || '').toUpperCase().includes('VLE')) return;

            let startRange = parseDateFast(c.ngayBatDau) || fromDate;
            let endRange = parseDateFast(c.ngayKetThuc) || toDate;

            if (startRange <= toDate && endRange >= fromDate && !uniqueCourses.has(c.mon)) {
                uniqueCourses.add(c.mon);
                html += `<div class="form-check mb-1"><input class="form-check-input sync-item-cb" type="checkbox" value="${c.mon}" id="cb_sync_tkb_${uniqueCourses.size}" checked><label class="form-check-label fw-bold text-dark" for="cb_sync_tkb_${uniqueCourses.size}">${c.mon}</label></div>`;
            }
        });
    }

    if ((option === 'both' || option === 'deadline') && typeof globalDeadlineData !== 'undefined') {
        globalDeadlineData.forEach(d => {
            let title = d.title ? d.title.replace(/(https?:\/\/[^\s]+)/g, '').trim() : 'Nhiệm vụ';
            let startRange = parseDateFast(d.dateStart);
            let endRange = parseDateFast(d.dateEnd) || startRange;

            let isOverlap = true;
            if (startRange && endRange) {
                isOverlap = (startRange <= toDate && endRange >= fromDate);
            }

            if (isOverlap && !uniqueCourses.has(title)) {
                uniqueCourses.add(title);
                html += `<div class="form-check mb-1"><input class="form-check-input sync-item-cb" type="checkbox" value="${title}" id="cb_sync_dl_${uniqueCourses.size}" checked><label class="form-check-label fw-bold text-danger" for="cb_sync_dl_${uniqueCourses.size}">[DL] ${title}</label></div>`;
            }
        });
    }

    if (html === '') html = '<div class="text-muted small text-center p-2">Không có môn học/sự kiện nào trong khoảng thời gian này.</div>';
    $('#syncCourseList').html(html);
    $('#btnToggleSelectAllSync').text("Bỏ chọn tất cả");
};

// 2. Mở Modal & Đăng ký sự kiện onChange
window.openExportCalendarModal = function() {
	if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView("Xuất Google Lịch");
    if (!currentUser) { alert("Vui lòng đăng nhập để sử dụng tính năng xuất lịch!"); return; }

    let now = new Date();
    let defaultStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let defaultEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 104); // Mặc định dự phòng

    // --- BẮT ĐẦU: LẤY THỜI GIAN THEO HỌC KỲ ĐANG ĐƯỢC CHỌN ---
    let selectedNH = $('#namHocSelect').val(); 
    let selectedHK = $('#hocKySelect').val();
    
    if (selectedNH && selectedHK && typeof globalConfigHK !== 'undefined') {
        let config = globalConfigHK.find(item => item[0] === selectedNH && item[1] === selectedHK);
        if (config) {
            let sDate = parseDateString(config[2]); // Lấy ngày bắt đầu từ cấu hình
            let numAcademicWeeks = parseInt(config[3]); // Số tuần học
            
            if (sDate && numAcademicWeeks) {
                // Tính tổng thời gian = (Số tuần học + Số tuần nghỉ lễ) * 7 ngày
                let breakWeeksCount = (config[4] || "").split(',').filter(w => w.trim() !== "").length;
                let totalDays = (numAcademicWeeks + breakWeeksCount) * 7;
                
                let eDate = new Date(sDate);
                eDate.setDate(eDate.getDate() + totalDays); // Tính ngày kết thúc

                if (now < sDate) {
                    // 1. Chưa tới kỳ: Lấy trọn vẹn từ ngày bắt đầu -> ngày kết thúc
                    defaultStart = new Date(sDate);
                    defaultEnd = new Date(eDate-1);
                } else if (now >= sDate && now <= eDate) {
                    // 2. Đang trong kỳ: Lấy từ hôm nay -> ngày kết thúc
                    defaultStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                    defaultEnd = new Date(eDate);
                } else {
                    // 3. Đã qua kỳ (Xem quá khứ): Lấy trọn vẹn từ ngày bắt đầu -> ngày kết thúc
                    defaultStart = new Date(sDate);
                    defaultEnd = new Date(eDate);
                }
            }
        }
    }
    // --- KẾT THÚC XỬ LÝ LẤY THỜI GIAN ---

    const formatISODate = (d) => { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

    $('#expFromDate').val(formatISODate(defaultStart));
    $('#expToDate').val(formatISODate(defaultEnd));

    $('#expFromDate, #expToDate').off('change').on('change', window.renderSyncCourseList);
    $('input[name="exportDataOption"]').off('change').on('change', window.renderSyncCourseList);
$(`input[name="exportLoaiLich"][value="${window.currentTkbTypeFilter || 'all'}"]`).prop('checked', true);
$('input[name="exportLoaiLich"]').off('change').on('change', window.renderSyncCourseList);
    window.renderSyncCourseList();
let isRootAdmin = (currentUser && String(currentUser.mssv).trim() === "51.01.108.008");
    
    let directSyncButtonHtml = '';
    if (isRootAdmin) {
        // Chỉ hiện nút này nếu là admin 51.01.108.008
        directSyncButtonHtml = `
            <button type="button" class="btn text-white fw-bold px-4 flex-grow-1" style="background-color: #16a34a; border-radius: 50px;" id="btnDirectSync" onclick="processDirectCalendarSync()">
                <i class="fa-brands fa-google me-2"></i> Sao chép trực tiếp qua Google
            </button>
        `;
    }
	$('#cbReplaceOldSyncWrap').remove();
    if (isRootAdmin) {
        $('#exportCalendarModal .modal-footer').before(`
            <div id="cbReplaceOldSyncWrap" class="form-check form-switch mt-2 mb-2 px-3 py-2 rounded border bg-light" style="padding-left: 2.8rem !important;">
                <input class="form-check-input" type="checkbox" id="cbReplaceOldSync" checked style="cursor: pointer;">
                <label class="form-check-label fw-bold text-success small" for="cbReplaceOldSync" style="cursor: pointer;">
                    Tự động xóa lịch cũ đã đồng bộ (trong khoảng ngày này) trước khi chép mới
                </label>
            </div>
        `);
    }
    // Tự động render lại phần chân Modal (.modal-footer) cho phù hợp với phân quyền
    let modalFooterHtml = `
        <button type="button" class="btn btn-light fw-bold px-4" data-bs-dismiss="modal" style="border-radius: 50px;">Hủy</button>
        ${directSyncButtonHtml}
        <button type="button" class="btn text-white fw-bold px-4 flex-grow-1" style="background-color: #0f4c81; border-radius: 50px;" onclick="processExportCalendar()">
            <i class="fa-solid fa-file-export me-2"></i> Tải File (.ics)
        </button>
    `;
    
    // Gắn vào phần footer của modal xuất lịch trong DOM
    $('#exportCalendarModal .modal-footer').html(modalFooterHtml);
    $('#exportCalendarModal').modal('show');
};

window.toggleSelectAllSyncItems = function() {
    let allChecked = $('.sync-item-cb:checked').length === $('.sync-item-cb').length;
    $('.sync-item-cb').prop('checked', !allChecked);
    $('#btnToggleSelectAllSync').text(allChecked ? "Chọn tất cả" : "Bỏ chọn tất cả");
};

function getSyncConfig() {
    let option = $('input[name="exportDataOption"]:checked').val();
    let fromDateStr = $('#expFromDate').val();
    let toDateStr = $('#expToDate').val();
    let selectedItems = [];
    $('.sync-item-cb:checked').each(function() { selectedItems.push($(this).val()); });
    return { option, fromDateStr, toDateStr, selectedItems };
}

// =========================================================================
// BẢNG ÁNH XẠ CƠ SỞ -> LINK BẢN ĐỒ & MÀU GOOGLE CALENDAR (EVENT COLOR ID)
// =========================================================================
// Google Calendar EventColor ID:
//   ""   = Màu mặc định của lịch (ADV)
//   "2"  = Sage / Xanh xám (LVS)
//   "4"  = Flamingo / Hồng hạc (LLQ)
//   "5"  = Banana / Chuối (CV.LTR, NTD.PHU THO)
//   "11" = Tomato / Đỏ tươi (PH.Long An)
const EXPORT_TIET_TIME_MAP = {
    1:  { start: "06:30", end: "07:20" }, 2:  { start: "07:20", end: "08:10" },
    3:  { start: "08:10", end: "09:00" }, 4:  { start: "09:10", end: "10:00" },
    5:  { start: "10:00", end: "10:50" }, 6:  { start: "10:50", end: "11:40" },
    7:  { start: "12:30", end: "13:20" }, 8:  { start: "13:20", end: "14:10" },
    9:  { start: "14:10", end: "15:00" }, 10: { start: "15:10", end: "16:00" },
    11: { start: "16:00", end: "16:50" }, 12: { start: "16:50", end: "17:40" },
    13: { start: "17:40", end: "18:30" }, 14: { start: "18:30", end: "19:20" },
    15: { start: "19:20", end: "20:10" }, 16: { start: "20:20", end: "21:10" }
};

function getCalendarCampusMeta(rawHinhThuc, rawPhong) {
    let htStr = String(rawHinhThuc || "");
    let phongStr = String(rawPhong || "");

    // Trích xuất link tùy chỉnh nếu có trong Cột Hình thức hoặc Phòng
    let linkInHT = typeof checkAndExtractUrl === "function" ? checkAndExtractUrl(htStr) : null;
    let linkInPhong = typeof checkAndExtractUrl === "function" ? checkAndExtractUrl(phongStr) : null;
    let customLink = (linkInHT || linkInPhong || "").trim();

    let cleanCoSo = (linkInHT ? htStr.replace(linkInHT, "") : htStr)
        .replace(/#[^\s]+/g, "")
        .trim();

    let cleanPhong = (linkInPhong ? phongStr.replace(linkInPhong, "") : phongStr).trim();
    if (cleanPhong === "-") cleanPhong = "";

    let upper = cleanCoSo.toUpperCase();
    let autoLink = "";
    let colorId = "";   // Rỗng = giữ màu mặc định của Google Lịch
    let icsColor = "";
    let isMainCampus = false;

    if (upper.includes("AN DƯƠNG VƯƠNG") || upper.includes("AN DUONG VUONG") || /\bADV\b/.test(upper)) {
        autoLink = "https://maps.app.goo.gl/Q8dRKtTZcqGeuEmy5";
        colorId = ""; // ADV luôn dùng màu mặc định của lịch
        icsColor = "";
        isMainCampus = true;
    } else if (upper.includes("LÊ VĂN SỸ") || upper.includes("LE VAN SY") || /\bLVS\b/.test(upper)) {
        autoLink = "https://maps.app.goo.gl/7zCgiMmscdPFfCFv5";
        colorId = "2"; // Xanh xám (Sage)
        icsColor = "mediumseagreen";
        isMainCampus = false;
    } else if (upper.includes("LẠC LONG QUÂN") || upper.includes("LAC LONG QUAN") || /\bLLQ\b/.test(upper)) {
        autoLink = "https://maps.app.goo.gl/oV1mXHYDuW44cGbN6";
        colorId = "4"; // Hồng hạc (Flamingo)
        icsColor = "salmon";
        isMainCampus = false;
    } else if (
        upper.includes("LÊ THỊ RIÊNG") || upper.includes("LE THI RIENG") ||
        upper.includes("CV.LTR") || upper.includes("CV,LTR") || /\bCVLTR\b/.test(upper)
    ) {
        autoLink = "https://maps.app.goo.gl/K7GzwaEcJwSb9dwGA";
        colorId = "5"; // Màu chuối (Banana)
        icsColor = "gold";
        isMainCampus = false;
    } else if (
        upper.includes("PHÚ THỌ") || upper.includes("PHU THO") ||
        upper.includes("NTD.PHU THO") || upper.includes("NTD,PHU THO")
    ) {
        autoLink = "https://maps.app.goo.gl/GUJQhfFCiGL9ss4f9";
        colorId = "5"; // Màu chuối (Banana)
        icsColor = "gold";
        isMainCampus = false;
    } else if (
        upper.includes("PHÂN HIỆU LONG AN") || upper.includes("PHAN HIEU LONG AN") ||
        upper.includes("PH.LONG AN") || upper.includes("PH LONG AN") ||
        upper.includes("LONG AN") || /\bPHLA\b/.test(upper)
    ) {
        autoLink = "https://maps.app.goo.gl/KNwjk6CUQZM44CZ16";
        colorId = "11"; // Đỏ tươi (Tomato)
        icsColor = "tomato";
        isMainCampus = true;
    } else if (
        /ONLINE|TRỰC TUYẾN|TRUC TUYEN|HỌP|MEET|ZOOM|TEAMS/.test((cleanCoSo + " " + cleanPhong + " " + customLink).toUpperCase())
    ) {
        colorId = "9"; // Việt quất (Blueberry)
        icsColor = "royalblue";
        isMainCampus = true; // Học online không cần di chuyển -> nhắc trước 30 phút
    }

    // Ưu tiên link riêng trong dữ liệu -> sau đó link cơ sở quen thuộc -> không có thì bỏ trống
    let finalLocation = customLink || autoLink || "";

    return {
        cleanCoSo,
        cleanPhong,
        location: finalLocation,
        colorId,
        icsColor,
        isMainCampus
    };
}

// =========================================================================
// HÀM TÍNH TOÁN THỜI GIAN NHẮC NHỞ THÔNG MINH THEO TỪNG NGÀY THỰC TẾ
// =========================================================================
window.applySmartReminders = function(events) {
    let days = {};

    // 1. Gom các buổi học diễn ra trong CÙNG 1 NGÀY THỰC TẾ
    events.forEach(evt => {
        if (evt.type === "ALLDAY") {
            evt.remindersAbsolute = [new Date(evt.startDate.getTime() + 5.5 * 3600000)];
            evt.reminders = [-330];
            return;
        }
        let dateKey = `${evt.start.getFullYear()}-${String(evt.start.getMonth() + 1).padStart(2, "0")}-${String(evt.start.getDate()).padStart(2, "0")}`;
        if (!days[dateKey]) days[dateKey] = [];
        days[dateKey].push(evt);
    });

    // 2. Tính lại thời gian nhắc hẹn cho mọi môn trong từng ngày
    for (let key in days) {
        let dayEvts = days[key];
        dayEvts.sort((a, b) => a.start.getTime() - b.start.getTime());

        let mornings = dayEvts.filter(e => e.start.getHours() < 12);
        let afternoons = dayEvts.filter(e => e.start.getHours() >= 12 && e.start.getHours() < 17);
        let evenings = dayEvts.filter(e => e.start.getHours() >= 17);

        let aftCa1 = afternoons.filter(e => e.start.getHours() < 15);
        let aftCa2 = afternoons.filter(e => e.start.getHours() >= 15);

        // --- LUẬT BUỔI SÁNG ---
        if (mornings.length >= 2) {
            // Từ 2 môn sáng trở lên -> tất cả nhắc lúc 19:00 tối hôm trước
            let prevDay7PM = new Date(mornings[0].start);
            prevDay7PM.setDate(prevDay7PM.getDate() - 1);
            prevDay7PM.setHours(19, 0, 0, 0);
            mornings.forEach(e => {
                e.remindersAbsolute = [new Date(prevDay7PM)];
            });
        } else if (mornings.length === 1) {
            let e = mornings[0];
            let offset = e.isMainCampus ? 30 : 60;
            e.remindersAbsolute = [new Date(e.start.getTime() - offset * 60000)];
        }

        // --- LUẬT BUỔI CHIỀU ---
        let aftSharedReminder = null;
        if (afternoons.length >= 1) {
            let mon1 = afternoons[0];
            if (mon1.isMainCampus) {
                aftSharedReminder = new Date(mon1.start.getTime() - 30 * 60000);
            } else {
                aftSharedReminder = new Date(mon1.start.getTime() - 60 * 60000);
                if (mornings.length > 0) {
                    let lastMorning = mornings[mornings.length - 1];
                    let endsLate = lastMorning.end.getHours() > 11 ||
                                   (lastMorning.end.getHours() === 11 && lastMorning.end.getMinutes() >= 30);
                    if (endsLate) {
                        let at1150 = new Date(mon1.start);
                        at1150.setHours(11, 50, 0, 0);
                        // Chỉ đẩy sang 11:50 nếu mốc trừ 60 phút bị rơi vào lúc đang học sáng
                        if (aftSharedReminder.getTime() < at1150.getTime()) {
                            aftSharedReminder = at1150;
                        }
                    }
                }
            }
            afternoons.forEach(e => {
                e.remindersAbsolute = [new Date(aftSharedReminder)];
            });
        }

        // --- LUẬT BUỔI TỐI ---
        evenings.forEach(e => {
            e.remindersAbsolute = [];
            let fiveMinsBefore = new Date(e.start.getTime() - 5 * 60000);

            if (aftCa2.length > 0) {
                // Có học chiều ca 2 (dù có ca 1 hay không) -> nhắc theo mốc chiều + trước 5 phút
                if (aftSharedReminder) {
                    e.remindersAbsolute.push(new Date(aftSharedReminder));
                }
                e.remindersAbsolute.push(fiveMinsBefore);
            } else {
                // Chỉ học chiều ca 1 hoặc không học chiều -> nhắc trước 30 phút
                e.remindersAbsolute.push(new Date(e.start.getTime() - 30 * 60000));
            }
        });
    }

    // 3. Quy đổi sang danh sách số phút (loại trùng & sắp xếp chuẩn)
    events.forEach(evt => {
        if (evt.type !== "ALLDAY") {
            let minsList = (evt.remindersAbsolute || [])
                .map(d => Math.round((evt.start.getTime() - d.getTime()) / 60000))
                .filter(m => m >= 0 && m <= 40320);
            evt.reminders = [...new Set(minsList)].sort((a, b) => b - a);
        }
    });
};

// =========================================================================
// HÀM DÙNG CHUNG: TÁCH TỪNG NGÀY -> TÍNH NHẮC THÔNG MINH -> GOM LẠI CHUỖI LẶP
// =========================================================================
function buildExportCalendarEvents(config) {
    let fromDate = new Date(config.fromDateStr + "T00:00:00");
    let toDate = new Date(config.toDateStr + "T23:59:59");
    let loaiLichFilter = $('input[name="exportLoaiLich"]:checked').val() || "all";

    let timedOccurrences = [];
    let alldayEvents = [];

    // --- 1. TÁCH TỪNG BUỔI HỌC THỰC TẾ TRONG KHOẢNG NGÀY ---
    if ((config.option === "both" || config.option === "tkb") && typeof globalTkbData !== "undefined") {
        globalTkbData.forEach((c, cIdx) => {
            if (!matchTkbTypeFilter(c, loaiLichFilter)) return;
            if (!config.selectedItems.includes(c.mon)) return;
            if ((c.hinhThuc || "").toUpperCase().includes("VLE")) return;

            let startRange = parseDateString(c.ngayBatDau) || fromDate;
            let endRange = parseDateString(c.ngayKetThuc) || toDate;
            let curDate = new Date(Math.max(fromDate.getTime(), startRange.getTime()));
            let lastDate = new Date(Math.min(toDate.getTime(), endRange.getTime()));
            curDate.setHours(0, 0, 0, 0);
            lastDate.setHours(23, 59, 59, 999);
            if (curDate > lastDate) return;

            let targetDayOfWeek = c.thu === 8 ? 0 : c.thu - 1;
            let skipDateSet = new Set(
                String(c.ngayNgoaiLe || "")
                    .split(",")
                    .map(d => {
                        let parsed = parseDateString(d.trim());
                        return parsed ? formatDateDDMMYYYY(parsed) : d.trim();
                    })
                    .filter(Boolean)
            );

            // Tính giờ bắt đầu & kết thúc
            let sH = 7, sM = 0, eH = 9, eM = 30;
            if (c.thoiGian && c.thoiGian.includes("-")) {
                let isPM = /PM/i.test(c.thoiGian);
                let cleanTime = c.thoiGian.replace(/PM|AM/gi, "").replace(/[hgG]/g, ":").replace(/\s+/g, "");
                let times = cleanTime.split("-");
                const parseTimeStr = (tStr) => {
                    let parts = tStr.split(":");
                    return [parseInt(parts[0], 10) || 0, parseInt(parts[1], 10) || 0];
                };
                [sH, sM] = parseTimeStr(times[0]);
                [eH, eM] = parseTimeStr(times[1]);
                if (isPM || (sH >= 1 && sH <= 5)) sH += 12;
                if (isPM || (eH >= 1 && eH <= 5) || eH < sH) eH += 12;
            } else if (c.tietBd) {
                let tStart = parseInt(c.tietBd, 10);
                let tEnd = tStart + (parseInt(c.soTiet, 10) || 1) - 1;
                if (EXPORT_TIET_TIME_MAP[tStart] && EXPORT_TIET_TIME_MAP[tEnd]) {
                    [sH, sM] = EXPORT_TIET_TIME_MAP[tStart].start.split(":").map(Number);
                    [eH, eM] = EXPORT_TIET_TIME_MAP[tEnd].end.split(":").map(Number);
                } else {
                    let startMinsTotal = 390 + (tStart - 1) * 50;
                    let endMinsTotal = startMinsTotal + (parseInt(c.soTiet, 10) || 1) * 50;
                    sH = Math.floor(startMinsTotal / 60); sM = startMinsTotal % 60;
                    eH = Math.floor(endMinsTotal / 60); eM = endMinsTotal % 60;
                }
            }

            // Chuẩn hóa Tên lịch, Link địa điểm, Ghi chú & Màu cơ sở
            let meta = getCalendarCampusMeta(c.hinhThuc, c.phong);

            let classId = String(c.classId || "").trim();
            if (classId.includes("Lịch") || classId.toLowerCase().includes("cá nhân")) classId = "";
            if (!classId && String(c.hinhThuc || "").includes("#")) {
                let m = String(c.hinhThuc).match(/#([^\s]+)/);
                if (m) classId = m[1].trim();
            }

            // Tên lịch: "Tên học phần - Phòng - Cơ sở"
            let titleParts = [String(c.mon || "").trim()];
            if (meta.cleanPhong) titleParts.push(meta.cleanPhong);
            if (meta.cleanCoSo) titleParts.push(meta.cleanCoSo);
            let eventTitle = titleParts.filter(Boolean).join(" - ");

            // Ghi chú: Giảng viên & Mã lớp học phần
            let descLines = [
                `Giảng viên: ${(c.gv || "").trim() || "Chưa cập nhật"}`,
                `Mã lớp học phần: ${classId || "Không có"}`
            ];
            let eventDesc = descLines.join("\n");

            let seriesKey = `tkb_${cIdx}`;
            while (curDate <= lastDate) {
                if (curDate.getDay() === targetDayOfWeek && !skipDateSet.has(formatDateDDMMYYYY(curDate))) {
                    let dDay = new Date(curDate);
                    dDay.setHours(0, 0, 0, 0);

                    let startDT = new Date(dDay); startDT.setHours(sH, sM, 0, 0);
                    let endDT = new Date(dDay); endDT.setHours(eH, eM, 0, 0);

                    timedOccurrences.push({
                        seriesKey: seriesKey,
                        itemKey: String(c.mon || "").trim(),
                        type: "TIMED",
                        title: eventTitle,
                        start: startDT,
                        end: endDT,
                        dayOnly: dDay,
                        location: meta.location,
                        description: eventDesc,
                        colorId: meta.colorId,
                        icsColor: meta.icsColor,
                        isMainCampus: meta.isMainCampus
                    });
                }
                curDate.setDate(curDate.getDate() + 1);
            }
        });
    }

    // --- 2. TÍNH THÔNG BÁO THÔNG MINH CHO TỪNG NGÀY THỰC TẾ ---
    window.applySmartReminders(timedOccurrences);

    // --- 3. GOM NGƯỢC CÁC TUẦN LIÊN TIẾP CÓ CÙNG MỐC NHẮC HẸN ---
    // Nếu tuần sau có môn mới bắt đầu làm đổi giờ nhắc của môn trước -> tự động tách thành chuỗi mới
    let groupedBySeries = {};
    timedOccurrences.forEach(occ => {
        if (!groupedBySeries[occ.seriesKey]) groupedBySeries[occ.seriesKey] = [];
        groupedBySeries[occ.seriesKey].push(occ);
    });

    let finalEvents = [];
    for (let sKey in groupedBySeries) {
        let list = groupedBySeries[sKey].sort((a, b) => a.start.getTime() - b.start.getTime());
        let chunks = [];
        let currentChunk = [list[0]];

        for (let i = 1; i < list.length; i++) {
            let prev = currentChunk[currentChunk.length - 1];
            let curr = list[i];
            let diffDays = Math.round((curr.dayOnly.getTime() - prev.dayOnly.getTime()) / (1000 * 60 * 60 * 24));
            let sameReminders = (prev.reminders || []).join(",") === (curr.reminders || []).join(",");

            if (diffDays === 7 && sameReminders) {
                currentChunk.push(curr);
            } else {
                chunks.push(currentChunk);
                currentChunk = [curr];
            }
        }
        chunks.push(currentChunk);

       chunks.forEach(chunk => {
            let first = chunk[0];
            let last = chunk[chunk.length - 1];
            finalEvents.push({
                type: chunk.length > 1 ? "RECURRING" : "TIMED",
                category: "tkb",
                itemKey: first.itemKey,
                title: first.title,
                start: first.start,
                end: first.end,
                seriesStartMs: first.start.getTime(),
                seriesEndMs: last.end.getTime(),
                count: chunk.length,
                location: first.location,
                description: first.description,
                colorId: first.colorId,
                icsColor: first.icsColor,
                reminders: first.reminders,
                remindersAbsolute: first.remindersAbsolute
            });
        });
    }

    // --- 4. XỬ LÝ DEADLINE ---
    if ((config.option === "both" || config.option === "deadline") && typeof globalDeadlineData !== "undefined") {
        globalDeadlineData.forEach(d => {
            let rawTitle = d.title || "";
            let extLinkTitle = typeof checkAndExtractUrl === "function" ? checkAndExtractUrl(rawTitle) : null;
            let extLinkTag = typeof checkAndExtractUrl === "function" ? checkAndExtractUrl(d.tag || "") : null;
            let title = rawTitle ? rawTitle.replace(/(https?:\/\/[^\s]+)/g, "").trim() : "Nhiệm vụ";
            if (!config.selectedItems.includes(title)) return;

            let startDateObj = parseDateString(d.dateStart);
            let endDateObj = parseDateString(d.dateEnd) || startDateObj;

            if (startDateObj && endDateObj >= fromDate && startDateObj <= toDate) {
               alldayEvents.push({
                    type: "ALLDAY",
                    category: "deadline",
                    itemKey: title,
                    title: title,
                    startDate: startDateObj,
                    endDate: endDateObj,
                    seriesStartMs: startDateObj.getTime(),
                    seriesEndMs: endDateObj.getTime(),
                    location: (extLinkTitle || extLinkTag || "").trim(),
                    description: `Hạn chót: ${d.duration || d.dateStart}\nHình thức: ${(d.tag || "").replace(/(https?:\/\/[^\s]+)/g, "").trim()}`,
                    colorId: "11",
                    icsColor: "tomato",
                    reminders: [-330]
                });
            }
        });
    }

    return finalEvents.concat(alldayEvents);
}

// 3. ĐỒNG BỘ TRỰC TIẾP QUA GOOGLE CALENDAR (APPS SCRIPT)
window.processDirectCalendarSync = function() {
    let config = getSyncConfig();
    if (!config.fromDateStr || !config.toDateStr) { alert("Vui lòng chọn ngày bắt đầu và kết thúc!"); return; }
    if (config.selectedItems.length === 0) { alert("Vui lòng chọn ít nhất 1 học phần/deadline để đồng bộ!"); return; }

    let fromDate = new Date(config.fromDateStr + "T00:00:00");
    let toDate = new Date(config.toDateStr + "T23:59:59");
    if (fromDate > toDate) { alert("Ngày bắt đầu không được lớn hơn ngày kết thúc!"); return; }

    let events = buildExportCalendarEvents(config);
    if (events.length === 0) { alert("Không tìm thấy sự kiện nào trong khoảng thời gian đã chọn!"); return; }

    let totalCheckboxCount = $(".sync-item-cb").length;
    let checkedCheckboxCount = $(".sync-item-cb:checked").length;

    let syncMeta = {
        replaceOld: $("#cbReplaceOldSync").length ? $("#cbReplaceOldSync").is(":checked") : true,
        fromDate: fromDate.toISOString(),
        toDate: toDate.toISOString(),
        fromDateStr: config.fromDateStr,
        toDateStr: config.toDateStr,
        option: config.option,
        selectedItems: config.selectedItems,
        clearAllSyncedInRange: totalCheckboxCount > 0 && checkedCheckboxCount === totalCheckboxCount
    };

    let btn = $("#btnDirectSync");
    let originalHtml = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i>Đang đồng bộ...').prop("disabled", true);

    postToGAS({ action: "syncToGoogleCalendar", events: events, syncMeta: syncMeta }, function(res) {
        alert(res);
        $("#exportCalendarModal").modal("hide");
        btn.html(originalHtml).prop("disabled", false);
    }, function() {
        alert("Lỗi kết nối máy chủ! Không thể đồng bộ lịch.");
        btn.html(originalHtml).prop("disabled", false);
    });
};
// 4. XUẤT FILE .ICS
window.processExportCalendar = function() {
    let config = getSyncConfig();
    if (!config.fromDateStr || !config.toDateStr) { alert("Vui lòng chọn ngày bắt đầu và kết thúc!"); return; }
    if (config.selectedItems.length === 0) { alert("Vui lòng chọn ít nhất 1 học phần/deadline!"); return; }

    let fromDate = new Date(config.fromDateStr + "T00:00:00");
    let toDate = new Date(config.toDateStr + "T23:59:59");
    if (fromDate > toDate) { alert("Ngày bắt đầu không được lớn hơn ngày kết thúc!"); return; }

    let events = buildExportCalendarEvents(config);
    if (events.length === 0) { alert("Không tìm thấy dữ liệu để xuất!"); return; }

    let icsContent = buildICSContent(events);

    let blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8;" });
    let link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute("download", `Lich_Hoc_Deadline_${currentUser.mssv}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    $("#exportCalendarModal").modal("hide");
};

// 5. XÂY DỰNG FILE .ICS CHUẨN RFC 5545
window.buildICSContent = function(events) {
    let pad = (n) => String(n).padStart(2, "0");
    const formatLocalICS = (date) => {
        return date.getFullYear() + pad(date.getMonth() + 1) + pad(date.getDate()) + "T" +
               pad(date.getHours()) + pad(date.getMinutes()) + pad(date.getSeconds());
    };
    const formatDateOnlyICS = (date) => {
        return date.getFullYear() + pad(date.getMonth() + 1) + pad(date.getDate());
    };
    const escapeICSText = (str) => {
        return String(str || "")
            .replace(/\\/g, "\\\\")
            .replace(/\r?\n/g, "\\n")
            .replace(/;/g, "\\;")
            .replace(/,/g, "\\,");
    };
    const formatTriggerFromMinutes = (mins) => {
        if (!mins || mins <= 0) return "-PT0M";
        let hours = Math.floor(mins / 60);
        let remMins = mins % 60;
        let out = "-PT";
        if (hours > 0) out += `${hours}H`;
        if (remMins > 0) out += `${remMins}M`;
        return out;
    };

    let icsLines = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//HocNhomKhoaToan//VN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
        "X-WR-TIMEZONE:Asia/Ho_Chi_Minh", "BEGIN:VTIMEZONE", "TZID:Asia/Ho_Chi_Minh", "BEGIN:STANDARD",
        "TZOFFSETFROM:+0700", "TZOFFSETTO:+0700", "TZNAME:+07", "DTSTART:19700101T000000", "END:STANDARD", "END:VTIMEZONE"
    ];

    events.forEach((evt, idx) => {
        icsLines.push("BEGIN:VEVENT");
        icsLines.push(`UID:evt-${Date.now()}-${idx}@hocnhomtoan.edu.vn`);
        icsLines.push(`DTSTAMP:${formatLocalICS(new Date())}`);
        icsLines.push(`SUMMARY:${escapeICSText(evt.title)}`);
        if (evt.location) icsLines.push(`LOCATION:${escapeICSText(evt.location)}`);
        if (evt.description) icsLines.push(`DESCRIPTION:${escapeICSText(evt.description)}`);
        if (evt.icsColor) icsLines.push(`COLOR:${evt.icsColor}`);

        if (evt.type === "ALLDAY") {
            let dtStartStr = formatDateOnlyICS(evt.startDate);
            let nextDayAfterEnd = new Date(evt.endDate);
            nextDayAfterEnd.setDate(nextDayAfterEnd.getDate() + 1);
            let dtEndStr = formatDateOnlyICS(nextDayAfterEnd);
            icsLines.push(`DTSTART;VALUE=DATE:${dtStartStr}`);
            icsLines.push(`DTEND;VALUE=DATE:${dtEndStr}`);

            icsLines.push("BEGIN:VALARM");
            icsLines.push("ACTION:DISPLAY");
            icsLines.push(`DESCRIPTION:${escapeICSText("Nhắc nhở Deadline: " + evt.title)}`);
            icsLines.push("TRIGGER;RELATED=START:PT5H30M"); // 05:30 sáng ngày bắt đầu
            icsLines.push("END:VALARM");
        } else {
            icsLines.push(`DTSTART;TZID=Asia/Ho_Chi_Minh:${formatLocalICS(evt.start)}`);
            icsLines.push(`DTEND;TZID=Asia/Ho_Chi_Minh:${formatLocalICS(evt.end)}`);
            if (evt.type === "RECURRING" && evt.count > 1) {
                icsLines.push(`RRULE:FREQ=WEEKLY;COUNT=${evt.count}`);
            }

            if (evt.reminders && evt.reminders.length > 0) {
                evt.reminders.forEach((mins) => {
                    icsLines.push("BEGIN:VALARM");
                    icsLines.push("ACTION:DISPLAY");
                    icsLines.push(`DESCRIPTION:${escapeICSText("Nhắc nhở lịch học: " + evt.title)}`);
                    icsLines.push(`TRIGGER:${formatTriggerFromMinutes(mins)}`);
                    icsLines.push("END:VALARM");
                });
            }
        }
        icsLines.push("END:VEVENT");
    });

    icsLines.push("END:VCALENDAR");
    return icsLines.join("\r\n");
};
window.exportHocNhomTKBToImage = function(event) {
	if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView("Xuất ảnh");
    const tableBox = document.querySelector('.table-box');
    const weekSelect = document.getElementById('weekSelect');
    const namHocSelect = document.getElementById('namHocSelect');
    const hocKySelect = document.getElementById('hocKySelect');
    
    let weekText = "Tuan_Hoc_Nhom";
    let dateRangeText = "";
    
    // Lấy tên Năm học và Học kỳ hiện tại (kiểm tra chặt chẽ index và value rỗng)
    let namHocText = "...";
    if (namHocSelect && namHocSelect.selectedIndex !== -1 && namHocSelect.value !== "") {
        namHocText = namHocSelect.options[namHocSelect.selectedIndex].text;
    }

    let hocKyText = "...";
    if (hocKySelect && hocKySelect.selectedIndex !== -1 && hocKySelect.value !== "") {
        hocKyText = hocKySelect.options[hocKySelect.selectedIndex].text;
    }

    if (weekSelect && weekSelect.selectedIndex !== -1 && weekSelect.value !== "") {
        let rawText = weekSelect.options[weekSelect.selectedIndex].text;
        weekText = rawText.split('(')[0].trim().replace(/\s+/g, '_'); 
        
        // Trích xuất ngày từ chuỗi "Tuần X (DD/MM/YYYY - DD/MM/YYYY)"
        let match = rawText.match(/\((.*?)\)/);
        if (match) {
            dateRangeText = match[1];
        }
    }

    const btn = event.currentTarget || event.target;
    const originalText = btn.innerHTML;
    // Bật trạng thái "Đang xuất..."
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-1"></i>Đang xuất...';
    btn.disabled = true;

    // SỬ DỤNG SETTIMEOUT ĐỂ ÉP TRÌNH DUYỆT RENDER CHỮ TRƯỚC KHI CHỤP ẢNH
    setTimeout(() => {
        // 1. Tạo phần tử tiêu đề tạm thời
        const headerDiv = document.createElement('div');
        headerDiv.id = 'temp-export-header';
        headerDiv.style.textAlign = 'center';
        headerDiv.style.marginBottom = '25px'; // Tăng lề dưới cho thoáng
        headerDiv.style.fontFamily = "'Inter', sans-serif";

        // Dòng 1: Chữ to (28px), in đậm, màu xanh chủ đạo của trang (#0f4c81)
       let typeSuffix = window.currentTkbTypeFilter === 'truong' ? ' (LỊCH HỌC TRONG TRƯỜNG)'
               : (window.currentTkbTypeFilter === 'canhan' ? ' (LỊCH CÁ NHÂN)' : '');
let titleHtml = `<div style="font-size: 28px; font-weight: 900; margin-bottom: 8px; text-transform: uppercase; color: #0f4c81;">THỜI KHÓA BIỂU${typeSuffix} - ${hocKyText} - NĂM HỌC: ${namHocText}</div>`;
        
        // Dòng 2: Chữ màu đỏ (#dc2626), to (20px) nhưng nhỏ hơn dòng 1
        if (dateRangeText) {
            let dates = dateRangeText.split('-');
            if(dates.length === 2) {
                titleHtml += `<div style="font-size: 20px; font-weight: 700; color: #dc2626;">(Áp dụng từ ngày ${dates[0].trim()} đến ngày ${dates[1].trim()})</div>`;
            } else {
                titleHtml += `<div style="font-size: 20px; font-weight: 700; color: #dc2626;">(Áp dụng: ${dateRangeText})</div>`;
            }
        }
        
        headerDiv.innerHTML = titleHtml;
        
        // Chèn tiêu đề vào đầu khung table-box
        tableBox.insertBefore(headerDiv, tableBox.firstChild);

        // 2. Ép mỏng viền cực đại (0.15px) cho độ phân giải 4K/8K
        const tempStyle = document.createElement('style');
        tempStyle.innerHTML = `
            .sched td { border-width: 0.15px !important; }
            .sched th { border-right-width: 0.15px !important; }
        `;
        document.head.appendChild(tempStyle);

        // Lấy lại các style gốc
        const originalOverflow = tableBox.style.overflowX;
        const originalPadding = tableBox.style.padding;
        const originalBg = tableBox.style.backgroundColor;
        
        tableBox.style.overflowX = 'visible';
        tableBox.style.padding = '30px 20px'; // Thêm padding xung quanh khung chụp ảnh
        tableBox.style.backgroundColor = '#ffffff'; // Nền trắng nguyên khối

        // 3. TIẾN HÀNH CHỤP VỚI SCALE 6 (SIÊU NÉT 4K)
        html2canvas(tableBox, {
            scale: 6, // Hệ số phóng to 6 lần
            backgroundColor: "#ffffff",
            useCORS: true,
            logging: false
        }).then(canvas => {
            // 4. Dọn dẹp DOM (Xóa tiêu đề và khôi phục CSS)
            tableBox.removeChild(headerDiv);
            document.head.removeChild(tempStyle);
            tableBox.style.overflowX = originalOverflow;
            tableBox.style.padding = originalPadding;
            tableBox.style.backgroundColor = originalBg;
            
            const link = document.createElement('a');
            link.download = `TKB_APMA_${weekText}_4K.png`; 
            link.href = canvas.toDataURL('image/png', 1.0);
            link.click();
            
            btn.innerHTML = originalText;
            btn.disabled = false;
        }).catch(err => {
            console.error("Lỗi xuất ảnh:", err);
            alert("Có lỗi xảy ra khi xuất ảnh. Vui lòng tải lại trang và thử lại!");
            
            // Dọn dẹp nếu có lỗi
            if (document.getElementById('temp-export-header')) tableBox.removeChild(headerDiv);
            if (document.head.contains(tempStyle)) document.head.removeChild(tempStyle);
            tableBox.style.overflowX = originalOverflow;
            tableBox.style.padding = originalPadding;
            tableBox.style.backgroundColor = originalBg;
            btn.innerHTML = originalText;
            btn.disabled = false;
        });
    }, 100); 
};

let tokenClient;

let studentAccessToken = null;

// Khởi tạo OAuth 2.0 Client khi trang load xong
window.onload = function () {
  tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com', // Thay Client ID của bạn vào đây
    scope: 'https://www.googleapis.com/auth/calendar.events', // Quyền thao tác lịch
    callback: (tokenResponse) => {
      if (tokenResponse && tokenResponse.access_token) {
        studentAccessToken = tokenResponse.access_token;
        // Gọi hàm đồng bộ lịch của bạn với token của sinh viên
        syncToStudentCalendar(studentAccessToken); 
      }
    },
  });
};

// Hàm kích hoạt khi sinh viên bấm nút Đồng bộ
function handleSyncCalendarClick() {
  if (!studentAccessToken) {
    // Sẽ bật popup yêu cầu sinh viên đăng nhập và cấp quyền Google Calendar
    tokenClient.requestAccessToken();
  } else {
    syncToStudentCalendar(studentAccessToken);
  }
}

// Gửi token xuống Backend hoặc dùng trực tiếp fetch API để thêm lịch
function syncToStudentCalendar(token) {
  // Logic gọi API đến https://www.googleapis.com/calendar/v3/calendars/primary/events
  // Đính kèm header: Authorization: 'Bearer ' + token
  console.log("Đã lấy được token của SV, đang tiến hành đồng bộ...");
}

// 1. Mở Modal hỏi người dùng muốn xuất những tuần nào
window.exportHocNhomTKBToExcel = function(event) {
    if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView("Xuất Excel");

    const namHoc = $('#namHocSelect').val() || "";
    const hocKy = $('#hocKySelect').val() || "";
    const currentWeekVal = $('#weekSelect').val() || "";

    $('#exportExcelSemesterLabel').html(
        `<i class="fa-solid fa-calendar-week me-1"></i> ${hocKy ? hocKy + ' - ' : ''}${namHoc ? 'Năm học ' + namHoc : 'Tuần hiện tại'}`
    );

    let weekHtml = '';
    const weekOptions = $('#weekSelect option').filter(function() {
        return $(this).val() !== '';
    });

    if (weekOptions.length > 0) {
        weekOptions.each(function(idx) {
            const val = $(this).val();
            const text = $(this).text().trim();
            const isBreak = $(this).data('is-break') === true || $(this).attr('data-is-break') === 'true';
            const isCurrent = (val === currentWeekVal);
            const parts = text.split('(');
            const weekLabel = parts[0].trim();
            const rangeLabel = parts[1] ? '(' + parts[1] : '';

            if (isBreak) {
                weekHtml += `
                <div class="form-check border bg-white p-2 rounded shadow-sm d-flex align-items-center" style="width: calc(33.33% - 6px); min-width: 220px; border-color: #fca5a5 !important;">
                    <input class="form-check-input ms-1 excel-week-cb is-break" type="checkbox"
                           value="${val}" data-label="${weekLabel}" data-range="${rangeLabel.replace(/[()]/g, '')}" data-is-break="true"
                           id="excel_wk_${idx}" ${isCurrent ? 'checked' : ''} onchange="updateExportExcelCount()" style="cursor: pointer; border-color: #ef4444;">
                    <label class="form-check-label ms-2 fw-bold text-danger w-100" for="excel_wk_${idx}" style="font-size: 13px; cursor: pointer;">
                        ${weekLabel} ${isCurrent ? '<span class="badge bg-danger ms-1" style="font-size:10px;">Đang xem</span>' : ''}
                        <br><small class="fw-normal">${rangeLabel}</small>
                    </label>
                </div>`;
            } else {
                weekHtml += `
                <div class="form-check border bg-white p-2 rounded shadow-sm d-flex align-items-center" style="width: calc(33.33% - 6px); min-width: 220px;">
                    <input class="form-check-input ms-1 excel-week-cb is-normal border-secondary" type="checkbox"
                           value="${val}" data-label="${weekLabel}" data-range="${rangeLabel.replace(/[()]/g, '')}" data-is-break="false"
                           id="excel_wk_${idx}" ${isCurrent ? 'checked' : ''} onchange="updateExportExcelCount()" style="cursor: pointer;">
                    <label class="form-check-label ms-2 fw-bold text-dark w-100" for="excel_wk_${idx}" style="font-size: 13px; cursor: pointer;">
                        ${weekLabel} ${isCurrent ? '<span class="badge bg-primary ms-1" style="font-size:10px;">Đang xem</span>' : ''}
                        <br><small class="text-muted fw-normal">${rangeLabel}</small>
                    </label>
                </div>`;
            }
        });
    } else {
        // Dự phòng nếu chưa chọn học kỳ -> Lấy tuần hiện tại
        let start = new Date(currentSelectedMonday);
        let end = new Date(start);
        end.setDate(end.getDate() + 6);
        let rangeStr = `${formatDateDDMMYYYY(start)} - ${formatDateDDMMYYYY(end)}`;
        weekHtml = `
        <div class="form-check border bg-white p-2 rounded shadow-sm d-flex align-items-center w-100">
            <input class="form-check-input ms-1 excel-week-cb is-normal border-secondary" type="checkbox"
                   value="${start.getTime()}" data-label="Tuần hiện tại" data-range="${rangeStr}" data-is-break="false"
                   id="excel_wk_0" checked onchange="updateExportExcelCount()" style="cursor: pointer;">
            <label class="form-check-label ms-2 fw-bold text-dark w-100" for="excel_wk_0" style="font-size: 13.5px; cursor: pointer;">
                Tuần hiện tại <small class="text-muted fw-normal">(${rangeStr})</small>
            </label>
        </div>`;
    }

    $('#exportExcelWeeksContainer').html(weekHtml);
    updateExportExcelCount();
	$(`input[name="excelLoaiLich"][value="${window.currentTkbTypeFilter || 'all'}"]`).prop('checked', true);
    $('#exportExcelModal').modal('show');
};

window.selectExcelWeeksMode = function(mode) {
    if (mode === 'current') {
        const currentVal = $('#weekSelect').val();
        $('.excel-week-cb').prop('checked', false);
        $(`.excel-week-cb[value="${currentVal}"]`).prop('checked', true);
    } else if (mode === 'all') {
        $('.excel-week-cb.is-normal').prop('checked', true);
        $('.excel-week-cb.is-break').prop('checked', false);
    } else {
        $('.excel-week-cb').prop('checked', false);
    }
    updateExportExcelCount();
};

window.updateExportExcelCount = function() {
    const count = $('.excel-week-cb:checked').length;
    $('#exportExcelSelectedCount').text(`Đã chọn: ${count} tuần`);
};

// 2. Thực thi xuất file Excel: Có Sheet Tổng Hợp (Mục lục bấm nhảy nhanh) + Tự động giãn chiều cao ô
window.confirmExportHocNhomTKBToExcel = async function() {
    const selectedWeeks = [];
    $('.excel-week-cb:checked').each(function() {
        selectedWeeks.push({
            mondayMs: parseInt($(this).val(), 10),
            label: $(this).attr('data-label') || 'TKB',
            rangeStr: $(this).attr('data-range') || '',
            isBreak: $(this).attr('data-is-break') === 'true'
        });
    });

    if (selectedWeeks.length === 0) {
        alert("Vui lòng chọn ít nhất 1 tuần để xuất Excel!");
        return;
    }

    const includeDeadline = $('#cbExportExcelDeadline').is(':checked');
    const btn = $('#btnConfirmExportExcel');
    const originalText = btn.html();
    btn.html('<i class="fa-solid fa-spinner fa-spin me-2"></i>Đang tạo file...').prop('disabled', true);

    try {
        if (typeof ExcelJS === 'undefined') {
            await $.getScript("https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.3.0/exceljs.min.js");
            await $.getScript("https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js");
        }

        const workbook = new ExcelJS.Workbook();
        const namHoc = $('#namHocSelect').val() || ".......";
        const hocKy = $('#hocKySelect').val() || ".......";
        const mssv = (currentUser && currentUser.mssv) ? currentUser.mssv : "..........";
        const tenSV = (currentUser && currentUser.name) ? currentUser.name : "..........";
        const nganh = (currentUser && currentUser.chuyenNganh) ? currentUser.chuyenNganh : "..............";

     const usedSheetNames = new Set(['TongHop', 'DEADLINE']);
        const makeSafeSheetName = (rawName) => {
            let clean = String(rawName || 'TKB').replace(/[*?:\\/\[\]]/g, '').trim().substring(0, 28);
            if (!clean) clean = 'TKB';
            let finalName = clean;
            let suffix = 2;
            while (usedSheetNames.has(finalName)) {
                finalName = `${clean.substring(0, 25)}_${suffix++}`;
            }
            usedSheetNames.add(finalName);
            return finalName;
        };

        // Hàm ước lượng chiều cao cần thiết cho 1 ô richText (tránh bị cắt chữ ở ô 1 tiết)
        const calcRequiredCellHeight = (richTextArr, charsPerLine = 22) => {
            const fullText = (richTextArr || []).map(item => item.text || '').join('');
            const lines = fullText.split('\n');
            let totalVisualLines = 0;
            lines.forEach(line => {
                const len = line.trim().length;
                if (len === 0) {
                    totalVisualLines += 0.5;
                } else {
                    totalVisualLines += Math.ceil(len / charsPerLine);
                }
            });
            return Math.max(45, Math.ceil(totalVisualLines * 19 + 16));
        };

        const ensureRowSpanHeight = (worksheet, startRow, endRow, richTextArr) => {
            const requiredHeight = calcRequiredCellHeight(richTextArr, 22);
            let currentTotal = 0;
            for (let r = startRow; r <= endRow; r++) {
                currentTotal += (worksheet.getRow(r).height || 45);
            }
            if (requiredHeight > currentTotal) {
                const extraPerRow = Math.ceil((requiredHeight - currentTotal) / (endRow - startRow + 1));
                for (let r = startRow; r <= endRow; r++) {
                    const rowObj = worksheet.getRow(r);
                    rowObj.height = (rowObj.height || 45) + extraPerRow;
                }
            }
        };

        // =====================================================================
        // SHEET 0: TỔNG HỢP (MỤC LỤC NHẤN NHẢY NHANH QUA CÁC TUẦN)
        // =====================================================================
        const wsSummary = workbook.addWorksheet('TongHop', {
            views: [{ showGridLines: false }]
        });
        wsSummary.columns = [
            { key: 'stt', width: 8 },
            { key: 'week', width: 24 },
            { key: 'range', width: 30 },
            { key: 'sessions', width: 18 },
            { key: 'link', width: 24 }
        ];

        wsSummary.mergeCells('A1:E1');
        const sumTitle1 = wsSummary.getCell('A1');
        sumTitle1.value = `TỔNG HỢP THỜI KHÓA BIỂU\n${hocKy.toUpperCase()} - NĂM HỌC ${namHoc.toUpperCase()}`;
        sumTitle1.font = { size: 18, bold: true, name: 'Times New Roman', color: { argb: 'FF0F4C81' } };
        sumTitle1.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        wsSummary.getRow(1).height = 55;

        wsSummary.mergeCells('A2:E2');
        const sumTitle2 = wsSummary.getCell('A2');
        sumTitle2.value = `MSSV: ${mssv}    |    Sinh viên: ${tenSV}    |    Ngành: ${nganh}`;
        sumTitle2.font = { size: 13, italic: true, name: 'Times New Roman', color: { argb: 'FF334155' } };
        sumTitle2.alignment = { horizontal: 'center', vertical: 'middle' };
        wsSummary.getRow(2).height = 28;

        const sumHeader = wsSummary.getRow(3);
        sumHeader.height = 34;
        sumHeader.values = { stt: 'STT', week: 'Tuần học', range: 'Thời gian', sessions: 'Số buổi học', link: 'Truy cập nhanh' };
        sumHeader.eachCell((cell) => {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F4C81' } };
            cell.font = { color: { argb: 'FFFFFFFF' }, bold: true, size: 12, name: 'Arial' };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
            cell.border = { top: { style: 'thin', color: { argb: 'FFCBD5E1' } }, left: { style: 'thin', color: { argb: 'FFCBD5E1' } }, bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } }, right: { style: 'thin', color: { argb: 'FFCBD5E1' } } };
        });

        const summaryEntries = [];

        // =====================================================================
        // TẠO SHEET THỜI KHÓA BIỂU CHO TỪNG TUẦN ĐÃ CHỌN
        // =====================================================================
        selectedWeeks.forEach((wk) => {
            const weekMonday = new Date(wk.mondayMs);
            weekMonday.setHours(0, 0, 0, 0);

            let dateRangeStr = wk.rangeStr;
            if (!dateRangeStr) {
                let endSun = new Date(weekMonday);
                endSun.setDate(endSun.getDate() + 6);
                dateRangeStr = `${formatDateDDMMYYYY(weekMonday)} - ${formatDateDDMMYYYY(endSun)}`;
            }
            const splitDates = dateRangeStr.split(' - ');

            const sheetName = makeSafeSheetName(wk.label);
            const worksheet = workbook.addWorksheet(sheetName, {
                views: [{ showGridLines: false }]
            });

            // 9 cột: Buổi (A) -> Tiết (B) -> Thứ 2..CN (C..I)
            worksheet.columns = [
                { key: 'buoi', width: 15 },
                { key: 'tiet', width: 9 },
                { key: 't2', width: 28 },
                { key: 't3', width: 28 },
                { key: 't4', width: 28 },
                { key: 't5', width: 28 },
                { key: 't6', width: 28 },
                { key: 't7', width: 28 },
                { key: 'cn', width: 28 }
            ];

            // Tiêu đề TKB
            worksheet.mergeCells('A1:I1');
            const titleRow1 = worksheet.getCell('A1');
            titleRow1.value = `THỜI GIAN BIỂU ${wk.label.toUpperCase()} - ${hocKy.toUpperCase()} - NĂM HỌC ${namHoc.toUpperCase()}\n(Từ ngày ${splitDates[0]} đến ngày ${splitDates[1] || dateRangeStr})`;
            titleRow1.font = { size: 20, bold: true, name: 'Times New Roman', color: { argb: 'FF0F4C81' } };
            titleRow1.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
            worksheet.getRow(1).height = 65;

            // Thông tin SV + Nút quay lại Sheet Tổng hợp ở ô I2
            worksheet.mergeCells('A2:H2');
            const titleRow2 = worksheet.getCell('A2');
            titleRow2.value = `Mã số sinh viên: ${mssv}    |    Sinh viên: ${tenSV}    |    Ngành: ${nganh}`;
            titleRow2.font = { size: 14, italic: true, name: 'Times New Roman', color: { argb: 'FF334155' } };
            titleRow2.alignment = { horizontal: 'center', vertical: 'middle' };

            const backCell = worksheet.getCell('I2');
            backCell.value = { text: '⬅ Về Tổng hợp', hyperlink: "#'TongHop'!A1" };
            backCell.font = { size: 12, bold: true, underline: true, name: 'Arial', color: { argb: 'FF0F4C81' } };
            backCell.alignment = { horizontal: 'center', vertical: 'middle' };
            backCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0F2FE' } };
            worksheet.getRow(2).height = 30;

            // Header cột (Hàng 3)
            const headerRow = worksheet.getRow(3);
            headerRow.height = 44;
            headerRow.getCell(1).value = "Buổi";
            headerRow.getCell(2).value = "Tiết";
            for (let thu = 2; thu <= 8; thu++) {
                let d = new Date(weekMonday);
                d.setDate(d.getDate() + (thu - 2));
                let dayLabel = thu === 8 ? "Chủ nhật" : `Thứ ${thu}`;
                headerRow.getCell(thu + 1).value = `${dayLabel}\n(${formatShort(d)})`;
            }
            headerRow.eachCell((cell) => {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F4C81' } };
                cell.font = { color: { argb: 'FFFFFFFF' }, bold: true, size: 13, name: 'Arial' };
                cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
                cell.border = { top: { style: 'thin', color: { argb: 'FFCBD5E1' } }, left: { style: 'thin', color: { argb: 'FFCBD5E1' } }, bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } }, right: { style: 'thin', color: { argb: 'FFCBD5E1' } } };
            });

            // 16 Tiết học (Cột B: Hàng 4 -> 19)
            for (let i = 1; i <= 16; i++) {
                let row = worksheet.getRow(i + 3);
                row.height = 45;
                let cellTiet = row.getCell(2);
                cellTiet.value = i;
                cellTiet.alignment = { horizontal: 'center', vertical: 'middle' };
                cellTiet.font = { bold: true, color: { argb: 'FF475569' }, size: 13, name: 'Arial' };
                cellTiet.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
            }

            // Kẻ viền lưới ô (Cột A -> I, Hàng 4 -> 19)
            for (let r = 4; r <= 19; r++) {
                for (let c = 1; c <= 9; c++) {
                    worksheet.getCell(r, c).border = { top: { style: 'thin', color: { argb: 'FFCBD5E1' } }, left: { style: 'thin', color: { argb: 'FFCBD5E1' } }, bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } }, right: { style: 'thin', color: { argb: 'FFCBD5E1' } } };
                }
            }

            // Gộp và định dạng Cột Buổi (Cột A): 1-6 Sáng, 7-12 Chiều, 13-16 Tối
            const sessions = [
                { range: 'A4:A9',   cell: 'A4',  label: 'Buổi sáng',  bg: 'FFFEF9C3', fg: 'FF854D0E' },
                { range: 'A10:A15', cell: 'A10', label: 'Buổi chiều', bg: 'FFE0F2FE', fg: 'FF0369A1' },
                { range: 'A16:A19', cell: 'A16', label: 'Buổi tối',   bg: 'FFEDE9FE', fg: 'FF5B21B6' }
            ];
            sessions.forEach((s) => {
                worksheet.mergeCells(s.range);
                const c = worksheet.getCell(s.cell);
                c.value = s.label;
                c.font = { bold: true, size: 13, name: 'Arial', color: { argb: s.fg } };
                c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: s.bg } };
                c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
            });

            // Lọc lịch học của đúng tuần này
            const filteredData = globalTkbData.filter(c => {
		const excelLoaiLich = $('input[name="excelLoaiLich"]:checked').val() || 'all';
if (!matchTkbTypeFilter(c, excelLoaiLich)) return false;
                if ((c.hinhThuc || '').toUpperCase().includes('VLE')) return false;
                if (c.thu < 2 || c.thu > 8 || c.tietBd < 1) return false;
                let classDateInThisWeek = new Date(weekMonday);
                classDateInThisWeek.setDate(classDateInThisWeek.getDate() + (c.thu - 2));
                let isRecurring = true;
                if (c.ngayBatDau && c.ngayKetThuc) {
                    let s = parseDateString(c.ngayBatDau);
                    let e = parseDateString(c.ngayKetThuc);
                    if (s && e) {
                        let diffDays = (e - s) / (1000 * 60 * 60 * 24);
                        if (diffDays <= 7) isRecurring = false;
                    }
                }
                if (wk.isBreak && isRecurring) return false;
                if (c.ngayBatDau && c.ngayKetThuc) {
                    let startDate = parseDateString(c.ngayBatDau);
                    let endDate = parseDateString(c.ngayKetThuc);
                    if (startDate && endDate) {
                        if (classDateInThisWeek < startDate || classDateInThisWeek > endDate) return false;
                    }
                }
                if (c.ngayNgoaiLe && c.ngayNgoaiLe.trim() !== "") {
                    let skipDates = c.ngayNgoaiLe.split(',').map(d => d.trim());
                    let formattedClassDate = formatDateDDMMYYYY(classDateInThisWeek);
                    if (skipDates.includes(formattedClassDate)) return false;
                }
                return true;
            });

            // Ghi nhận thông tin để đổ vào Sheet Tổng hợp
            summaryEntries.push({
                label: wk.label,
                rangeStr: dateRangeStr,
                count: filteredData.length,
                sheetName: sheetName,
                isBreak: wk.isBreak
            });

            // Điền môn học vào lưới + Tự động mở rộng chiều cao hàng nếu nội dung dài
            let cellOccupancy = {};
            let mergeRanges = [];

            filteredData.sort((a, b) => a.tietBd - b.tietBd).forEach(c => {
                let startRow = c.tietBd + 3;
                let endRow = startRow + (parseInt(c.soTiet) || 1) - 1;
                if (endRow > 19) endRow = 19;
                let col = c.thu + 1;

                let rawHinhThuc = c.hinhThuc || "";
                let extLink = checkAndExtractUrl(rawHinhThuc);
                let displayHinhThuc = extLink ? rawHinhThuc.replace(extLink, '').trim() : rawHinhThuc.trim();

                let richTextContent = [];
                let timeStr = c.thoiGian ? c.thoiGian : `[Tiết ${c.tietBd}-${c.tietBd + parseInt(c.soTiet || 1) - 1}]`;
                richTextContent.push({ text: timeStr + '\n', font: { color: { argb: 'FFDC2626' }, bold: true, name: 'Arial', size: 12 } });

                if (displayHinhThuc) {
                    richTextContent.push({ text: displayHinhThuc + '\n', font: { color: { argb: 'FF0284C7' }, bold: true, name: 'Arial', size: 12 } });
                }
                richTextContent.push({ text: c.mon + '\n', font: { color: { argb: 'FF1E293B' }, bold: true, name: 'Arial', size: 12 } });

                if (c.phong && c.phong.trim() !== "" && c.phong.trim() !== "-") {
                    richTextContent.push({ text: `Phòng: ${c.phong}\n`, font: { color: { argb: 'FF334155' }, italic: true, name: 'Arial', size: 11 } });
                }
                if (c.gv && c.gv.trim() !== "" && c.gv.trim() !== "-") {
                    richTextContent.push({ text: `GV: ${c.gv}`, font: { color: { argb: 'FF334155' }, name: 'Arial', size: 11 } });
                }

                let targetCell = worksheet.getCell(startRow, col);
                let isOccupied = false;
                for (let r = startRow; r <= endRow; r++) {
                    if (cellOccupancy[`${r}_${col}`]) isOccupied = true;
                }

                if (isOccupied) {
                    let oldRichText = (targetCell.value && targetCell.value.richText) ? [...targetCell.value.richText] : [];
                    oldRichText.push({ text: '\n--- TRÙNG LỊCH ---\n', font: { color: { argb: 'FFFF0000' }, bold: true, name: 'Arial', size: 12 } });
                    const combinedRichText = oldRichText.concat(richTextContent);
                    targetCell.value = { richText: combinedRichText };
                    ensureRowSpanHeight(worksheet, startRow, endRow, combinedRichText);
                } else {
                    for (let r = startRow; r <= endRow; r++) cellOccupancy[`${r}_${col}`] = true;

                  let argbColor = 'FFFFFFFF';
                    let autoColor = c.color || '#e0f2fe';

                    if (autoColor && autoColor.startsWith('#')) {
                        argbColor = 'FF' + autoColor.substring(1).toUpperCase();
                    }

                    if (startRow !== endRow) mergeRanges.push([startRow, col, endRow, col]);

                    targetCell.value = { richText: richTextContent };
                    targetCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argbColor } };

                    // Tự động giãn chiều cao hàng cho ô 1 tiết (hoặc ô nhiều tiết bị tràn chữ)
                    ensureRowSpanHeight(worksheet, startRow, endRow, richTextContent);
                }

                targetCell.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' };
            });

            mergeRanges.forEach(range => {
                try { worksheet.mergeCells(range[0], range[1], range[2], range[3]); } catch (e) {}
            });
        });

        // =====================================================================
        // ĐỔ DỮ LIỆU & LINK NHẢY NHANH VÀO SHEET TỔNG HỢP
        // =====================================================================
        summaryEntries.forEach((entry, idx) => {
            const row = wsSummary.addRow({
                stt: idx + 1,
                week: entry.label,
                range: entry.rangeStr,
                sessions: entry.isBreak && entry.count === 0 ? 'Nghỉ lễ' : `${entry.count} buổi`,
                link: { text: 'Xem lịch tuần →', hyperlink: `#'${entry.sheetName}'!A1` }
            });
            row.height = 30;
            row.eachCell((cell, colNum) => {
                cell.alignment = { horizontal: 'center', vertical: 'middle' };
                cell.border = { top: { style: 'thin', color: { argb: 'FFCBD5E1' } }, left: { style: 'thin', color: { argb: 'FFCBD5E1' } }, bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } }, right: { style: 'thin', color: { argb: 'FFCBD5E1' } } };
                if (idx % 2 !== 0) {
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
                }
                if (colNum === 2) cell.font = { bold: true, size: 12, name: 'Arial', color: { argb: entry.isBreak ? 'FFDC2626' : 'FF0F4C81' } };
                else if (colNum === 5) cell.font = { bold: true, underline: true, size: 12, name: 'Arial', color: { argb: 'FF0284C7' } };
                else cell.font = { size: 12, name: 'Arial', color: { argb: 'FF334155' } };
            });
        });
        // =====================================================================
        // SHEET DEADLINE (NẾU NGƯỜI DÙNG TICK CHỌN)
        // =====================================================================
        if (includeDeadline) {
            // Thêm 1 dòng link nhanh sang DEADLINE ở cuối Sheet Tổng hợp
            const dlSumRow = wsSummary.addRow({
                stt: '📌',
                week: 'DEADLINE HỌC KỲ',
                range: `${hocKy} (${namHoc})`,
                sessions: 'Tổng hợp',
                link: { text: 'Mở bảng Deadline →', hyperlink: "#'DEADLINE'!A1" }
            });
            dlSumRow.height = 32;
            dlSumRow.eachCell((cell, colNum) => {
                cell.alignment = { horizontal: 'center', vertical: 'middle' };
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF1F2' } };
                cell.border = { top: { style: 'thin', color: { argb: 'FFFECDD3' } }, left: { style: 'thin', color: { argb: 'FFFECDD3' } }, bottom: { style: 'thin', color: { argb: 'FFFECDD3' } }, right: { style: 'thin', color: { argb: 'FFFECDD3' } } };
                if (colNum === 5) cell.font = { bold: true, underline: true, size: 12, name: 'Arial', color: { argb: 'FFE61D4A' } };
                else cell.font = { bold: true, size: 12, name: 'Arial', color: { argb: 'FFBE123C' } };
            });

            const wsDeadline = workbook.addWorksheet('DEADLINE', {
                views: [{ showGridLines: false }]
            });

            wsDeadline.columns = [
                { key: 'stt', width: 8 },
                { key: 'title', width: 45 },
                { key: 'time', width: 35 },
                { key: 'tag', width: 25 },
                { key: 'link', width: 30 },
                { key: 'status', width: 20 }
            ];

            wsDeadline.mergeCells('A1:F1');
            let dlTitle1 = wsDeadline.getCell('A1');
            dlTitle1.value = `TỔNG HỢP DEADLINE & SỰ KIỆN\nNĂM HỌC ${namHoc.toUpperCase()} - ${hocKy.toUpperCase()}`;
            dlTitle1.font = { size: 18, bold: true, name: 'Times New Roman', color: { argb: 'FFDC2626' } };
            dlTitle1.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
            wsDeadline.getRow(1).height = 55;

            wsDeadline.mergeCells('A2:E2');
            let dlTitle2 = wsDeadline.getCell('A2');
            dlTitle2.value = `Mã số sinh viên: ${mssv}    |    Sinh viên: ${tenSV}    |    Ngành: ${nganh}`;
            dlTitle2.font = { size: 13, italic: true, name: 'Times New Roman', color: { argb: 'FF334155' } };
            dlTitle2.alignment = { horizontal: 'center', vertical: 'middle' };

            const dlBackCell = wsDeadline.getCell('F2');
            dlBackCell.value = { text: '⬅ Về Tổng hợp', hyperlink: "#'TongHop'!A1" };
            dlBackCell.font = { size: 12, bold: true, underline: true, name: 'Arial', color: { argb: 'FF0F4C81' } };
            dlBackCell.alignment = { horizontal: 'center', vertical: 'middle' };
            dlBackCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0F2FE' } };
            wsDeadline.getRow(2).height = 30;

            let dlHeader = wsDeadline.getRow(3);
            dlHeader.height = 35;
            dlHeader.values = { stt: 'STT', title: 'Tên công việc / Bài tập', time: 'Thời gian diễn ra', tag: 'Hình thức / Phân loại', link: 'Liên kết đính kèm', status: 'Trạng thái' };
            dlHeader.eachCell((cell) => {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE61D4A' } };
                cell.font = { color: { argb: 'FFFFFFFF' }, bold: true, size: 13, name: 'Arial' };
                cell.alignment = { horizontal: 'center', vertical: 'middle' };
                cell.border = { top: { style: 'thin', color: { argb: 'FFCBD5E1' } }, left: { style: 'thin', color: { argb: 'FFCBD5E1' } }, bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } }, right: { style: 'thin', color: { argb: 'FFCBD5E1' } } };
            });

            let semesterStartTime = null;
            let semesterEndTime = null;
            if (typeof globalConfigHK !== 'undefined') {
                let config = globalConfigHK.find(item => item[0] === $('#namHocSelect').val() && item[1] === $('#hocKySelect').val());
                if (config) {
                    let sDate = parseDateString(config[2]);
                    let numAcademicWeeks = parseInt(config[3]);
                    let breakWeeksCount = (config[4] || "").split(',').filter(w => w.trim() !== "").length;
                    if (sDate && numAcademicWeeks) {
                        let startMon = getMondayOfDate(sDate);
                        semesterStartTime = startMon.getTime();
                        let endSun = new Date(startMon);
                        endSun.setDate(endSun.getDate() + ((numAcademicWeeks + breakWeeksCount) * 7) - 1);
                        endSun.setHours(23, 59, 59, 999);
                        semesterEndTime = endSun.getTime();
                    }
                }
            }

            let virtualDeadlines = [];
            if (typeof globalTkbData !== 'undefined') {
                globalTkbData.forEach(c => {
	                    if ((c.hinhThuc || '').toUpperCase().includes('VLE')) {
                        let durationStr = (c.ngayBatDau && c.ngayKetThuc && c.ngayBatDau !== c.ngayKetThuc) ? `Từ ${c.ngayBatDau} đến ${c.ngayKetThuc}` : (c.ngayBatDau || "Chưa rõ");
                        virtualDeadlines.push({ title: c.mon, duration: durationStr, tag: c.hinhThuc, emoji: "🌐", dateStart: c.ngayBatDau || "", dateEnd: c.ngayKetThuc || "", sheetRowIndex: c.sheetRowIndex, isSystem: c.isSystem, isVirtualVLE: true });
                    }
                });
            }
            let combinedDeadlineData = [...(globalDeadlineData || []), ...virtualDeadlines];

            let filteredDeadlines = combinedDeadlineData.filter(d => {
                if (d.isVirtualVLE && (!d.dateStart || !d.dateEnd)) return true;
                let sDate = parseDateString(d.dateStart);
                let eDate = parseDateString(d.dateEnd);
                let sTime = sDate ? sDate.getTime() : null;
                let eTime = eDate ? eDate.getTime() : null;

                if (!sTime && !eTime) return true;
                if (semesterStartTime && semesterEndTime) {
                    if (sTime && eTime) return sTime <= semesterEndTime && eTime >= semesterStartTime;
                    if (sTime) return sTime <= semesterEndTime;
                    if (eTime) return eTime >= semesterStartTime;
                }
                return true;
            });

            let completedList = getCompletedDeadlines();
            let currentMaxRow = 4;

            if (filteredDeadlines.length === 0) {
                let emptyRow = wsDeadline.addRow({ title: 'Không có deadline hoặc sự kiện nào trong học kỳ này.' });
                wsDeadline.mergeCells('B4:F4');
                emptyRow.getCell(2).alignment = { horizontal: 'center', vertical: 'middle' };
                emptyRow.getCell(2).font = { italic: true, color: { argb: 'FF94A3B8' } };
                emptyRow.height = 40;
            } else {
                filteredDeadlines.sort((a, b) => {
                    let isDoneA = completedList.includes(getDlKey(a)) ? 1 : 0;
                    let isDoneB = completedList.includes(getDlKey(b)) ? 1 : 0;
                    if (isDoneA !== isDoneB) return isDoneA - isDoneB;
                    let timeA = parseDateString(a.dateStart) ? parseDateString(a.dateStart).getTime() : 0;
                    let timeB = parseDateString(b.dateStart) ? parseDateString(b.dateStart).getTime() : 0;
                    return timeA - timeB;
                }).forEach((d, idx) => {
                    let isDone = completedList.includes(getDlKey(d));
                    let statusText = isDone ? "Đã xong" : "Chưa làm";

                    let cleanTitle = d.title || "";
                    let extLinkTitle = checkAndExtractUrl(cleanTitle);
                    if (extLinkTitle) cleanTitle = cleanTitle.replace(extLinkTitle, '').trim();
                    cleanTitle = cleanTitle.replace(/^([a-zA-Z0-9_\.]+)\s*-\s*/, '').trim();
                    let fullTitle = `${d.emoji || '📌'} ${cleanTitle}`;

                    let rawTag = d.tag || "";
                    let extLinkTag = checkAndExtractUrl(rawTag);
                    let cleanTag = rawTag;
                    if (extLinkTag) cleanTag = cleanTag.replace(extLinkTag, '').trim();
                    if (cleanTag === "") cleanTag = "Nhiệm vụ";

                    let finalLink = extLinkTitle || extLinkTag || "";
                    let linkObj = finalLink ? { text: 'Mở liên kết', hyperlink: finalLink } : '-';

                    let row = wsDeadline.addRow({
                        stt: idx + 1,
                        title: fullTitle,
                        time: d.duration || d.dateStart || '-',
                        tag: cleanTag,
                        link: linkObj,
                        status: statusText
                    });
                    row.height = 35;
                    currentMaxRow++;

                    row.eachCell((cell, colNum) => {
                        cell.alignment = { vertical: 'middle', horizontal: colNum === 2 ? 'left' : 'center', wrapText: true };
                        cell.border = { top: { style: 'thin', color: { argb: 'FFCBD5E1' } }, left: { style: 'thin', color: { argb: 'FFCBD5E1' } }, bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } }, right: { style: 'thin', color: { argb: 'FFCBD5E1' } } };

                        if (colNum === 2) cell.font = { bold: true, size: 12, color: { argb: 'FF1E293B' } };
                        if (colNum === 3) cell.font = { bold: true, size: 12, color: { argb: 'FFDC2626' } };
                        if (colNum === 4) cell.font = { size: 12, color: { argb: 'FF475569' } };
                        if (colNum === 5) cell.font = { size: 12, color: { argb: finalLink ? 'FF0284C7' : 'FF94A3B8' }, underline: !!finalLink };
                        if (colNum === 6) {
                            cell.font = { bold: true, size: 12, color: { argb: 'FFE61D4A' } };
                            cell.dataValidation = {
                                type: 'list',
                                allowBlank: false,
                                formulae: ['"Đã xong,Chưa làm"']
                            };
                        }
                        if (idx % 2 !== 0) {
                            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
                        }
                    });
                });

                let rowLimit = currentMaxRow - 1;
                wsDeadline.addConditionalFormatting({
                    ref: `A4:F${rowLimit}`,
                    rules: [{
                        type: 'expression',
                        formulae: ['$F4="Đã xong"'],
                        style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFF1F5F9' } } }
                    }]
                });
                wsDeadline.addConditionalFormatting({
                    ref: `B4:B${rowLimit}`,
                    rules: [{
                        type: 'expression',
                        formulae: ['$F4="Đã xong"'],
                        style: { font: { strike: true, color: { argb: 'FF94A3B8' } } }
                    }]
                });
                wsDeadline.addConditionalFormatting({
                    ref: `F4:F${rowLimit}`,
                    rules: [
                        { type: 'cellIs', operator: 'equal', formulae: ['"Đã xong"'], style: { font: { color: { argb: 'FF16A34A' }, bold: true } } },
                        { type: 'cellIs', operator: 'equal', formulae: ['"Chưa làm"'], style: { font: { color: { argb: 'FFE61D4A' }, bold: true } } }
                    ]
                });
            }
        }

        // Đặt tên file xuất
        let fileNameSuffix = selectedWeeks.length === 1
            ? (selectedWeeks[0].rangeStr || selectedWeeks[0].label).replace(/\//g, '').replace(/\s*-\s*/g, '_').replace(/\s+/g, '_')
            : `${namHoc}_${selectedWeeks.length}Tuan`.replace(/\s+/g, '_');

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `TKB_APMA_${fileNameSuffix}.xlsx`);

        $('#exportExcelModal').modal('hide');
        btn.html(originalText).prop('disabled', false);

    } catch (error) {
        console.error("Lỗi xuất Excel: ", error);
        alert("Có lỗi xảy ra khi xuất Excel. Vui lòng kiểm tra lại kết nối mạng!");
        btn.html(originalText).prop('disabled', false);
    }
};
