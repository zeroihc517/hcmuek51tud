// =========================================================================
// TRANGWEB/modules/tkb_dongbo.js — ĐỒNG BỘ HỌC PHẦN HỆ THỐNG (MASTER TKB)
// GIAO DIỆN CHUẨN CỔNG ĐĂNG KÝ + DANH SÁCH ĐÃ ĐỒNG BỘ BÊN DƯỚI
// =========================================================================

let globalSystemCourses = [];
let userRegisteredCourseIds = [];
let groupedSystemCourses = {};      // Các môn thuộc tab Radio đang xem
let allSemesterSubjects = {};       // Toàn bộ môn trong Năm học/Học kỳ (phục vụ C.Nhóm từ bảng dưới)
let allSemesterMergedClasses = {};  // Toàn bộ lớp đã gom ca trong Năm học/Học kỳ
let currentSysSubjectKey = "";
let currentSysRegMode = "theo_ke_hoach";
let bypassOverlapCheck = false;
let currentSelectedSysClassId = "";
function escapeJsQuote(str) {
    return String(str || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}
function detectMasterLoaiLich(course) {
    let text = (String(course.ghiChu || "") + " " + String(course.loaiDK || "")).toLowerCase();
    if (text.includes("[cn]") || text.includes("lịch cá nhân") || text.includes("lich ca nhan")) {
        return "Lịch cá nhân";
    }
    return "Lịch học trong trường";
}
// 1. Phân loại học phần vào 1 trong 3 tab: 'gdqp_an' | 'ngoai_ke_hoach' | 'theo_ke_hoach'
function getCourseRegCategory(course) {
    let loai = String(course.loaiDK || "").trim().toLowerCase();
    let ghiChu = String(course.ghiChu || "").trim().toLowerCase();
    let maHP = String(course.id || "").trim().toUpperCase();
    let tenMon = String(course.mon || "").trim().toLowerCase();

    if (
        loai.includes("gdqp") || loai.includes("quốc phòng") || loai.includes("quoc phong") ||
        ghiChu.includes("[gdqp]") ||
        maHP.includes("MILI") ||
        tenMon.includes("quốc phòng") || tenMon.includes("quân sự") || tenMon.includes("chiến đấu bộ binh")
    ) {
        return "gdqp_an";
    }

    if (
        loai.includes("nkh") || loai.includes("ngoài") || loai.includes("ngoai") ||
        ghiChu.includes("[nkh]") || ghiChu.includes("ngoài kế hoạch")
    ) {
        return "ngoai_ke_hoach";
    }

    return "theo_ke_hoach";
}

// 2. Kiểm tra môn học là Tự chọn hay Bắt buộc
function isSubjectElective(classes) {
    for (let c of classes) {
        let loai = String(c.loaiDK || "").trim().toLowerCase();
        let ghiChu = String(c.ghiChu || "").trim().toLowerCase();
        if (loai.includes("tc") || loai.includes("tự chọn") || loai.includes("tu chon") || ghiChu.includes("[tc]")) {
            return true;
        }
        if (loai.includes("bb") || loai.includes("bắt buộc") || loai.includes("bat buoc")) {
            return false;
        }
    }

    if (typeof SYSTEM_COURSE_DATABASE !== 'undefined' && classes.length > 0) {
        let sampleId = String(classes[0].id || "").toUpperCase();
        let sampleName = getBaseSubjectName(classes[0].mon);
        let found = SYSTEM_COURSE_DATABASE.find(db =>
            (db.code && sampleId.includes(db.code.toUpperCase())) ||
            (db.name && getBaseSubjectName(db.name) === sampleName)
        );
        if (found && String(found.type || "").endsWith("_tc")) {
            return true;
        }
    }
    return false;
}

// 3. Tách Mã học phần (VD: 2621MATH141301 -> MATH1413) & tra Số tín chỉ (STC)
function getCourseCodeAndCredits(classId, monName) {
    let rawId = String(classId || "").trim().toUpperCase();
    let match = rawId.match(/([A-Z]{2,6}\d{3,4})/);
    let code = match ? match[1] : rawId;
    let credits = 0;

    if (typeof SYSTEM_COURSE_DATABASE !== 'undefined') {
        let baseName = getBaseSubjectName(monName);
        let found = SYSTEM_COURSE_DATABASE.find(db =>
            (db.code && rawId.includes(db.code.toUpperCase())) ||
            (db.name && getBaseSubjectName(db.name) === baseName)
        );
        if (found) {
            if (found.code) code = found.code.toUpperCase();
            if (found.credits) credits = parseInt(found.credits, 10) || 0;
        }
    }
    return { code, credits };
}

// 4. Xác định Loại lớp (Lý thuyết / Thực hành / VLE)
function detectClassTypeLabel(c) {
    let monLower = String(c.mon || "").toLowerCase();
    let noteLower = String(c.ghiChu || "").toLowerCase();
    if (monLower.includes("thực hành") || noteLower.includes("thực hành") || monLower.includes("(th)")) {
        return "Thực hành";
    }
    if (c.totalPeriods === 0 && (c.hinhThuc || "").toUpperCase().includes("VLE")) {
        return "VLE";
    }
    return "Lý thuyết";
}

// 5. Gom các dòng ca học trong MasterTKB thành từng Lớp học phần hoàn chỉnh
function buildMergedClassesMap(coursesList) {
    let mergedClasses = {};
    const thuNameMap = {
        2: "Thứ Hai", 3: "Thứ Ba", 4: "Thứ Tư",
        5: "Thứ Năm", 6: "Thứ Sáu", 7: "Thứ Bảy", 8: "Chủ Nhật"
    };

    coursesList.forEach(course => {
        let rawHt = course.hinhThuc || "";
        let extractedUrl = checkAndExtractUrl(rawHt);
        let cleanHt = extractedUrl ? rawHt.replace(extractedUrl, '').trim() : rawHt.trim();
        let cleanGhiChu = String(course.ghiChu || "")
    .replace(/\[(nkh|gdqp|tc|cn|lịch cá nhân|lich ca nhan)\]/ig, "")
    .trim();

        let rowExceptions = String(course.ngayNgoaiLe || "")
            .split(',')
            .map(d => d.trim())
            .filter(Boolean);

        if (!mergedClasses[course.id]) {
            let meta = getCourseCodeAndCredits(course.id, course.mon);
            mergedClasses[course.id] = {
                id: course.id,
                courseCode: meta.code,
                credits: meta.credits,
                mon: course.mon,
                gv: course.gv,
                phongList: [],
                thoiGianList: [],
                rawSchedules: [],
                detailedSlots: [],
                hinhThucList: [],
                thoiGianPhongList: [],
                richScheduleList: [], // <--- Dành riêng cho Màn hình 2
                hinhThuc: "",
                ngayBatDau: course.ngayBatDau,
                ngayKetThuc: course.ngayKetThuc,
                ngayNgoaiLeList: [...rowExceptions],
                ngayNgoaiLe: "",
                ghiChuList: cleanGhiChu ? [cleanGhiChu] : [],
                ghiChu: cleanGhiChu,
                loaiDK: course.loaiDK || "",
                category: getCourseRegCategory(course),
                totalPeriods: 0
            };
            if (cleanHt) mergedClasses[course.id].hinhThucList.push(cleanHt);
        } else {
            let currentStart = parseDateString(mergedClasses[course.id].ngayBatDau);
            let currentEnd = parseDateString(mergedClasses[course.id].ngayKetThuc);
            let newStart = parseDateString(course.ngayBatDau);
            let newEnd = parseDateString(course.ngayKetThuc);
            if (newStart && (!currentStart || newStart < currentStart)) mergedClasses[course.id].ngayBatDau = course.ngayBatDau;
            if (newEnd && (!currentEnd || newEnd > currentEnd)) mergedClasses[course.id].ngayKetThuc = course.ngayKetThuc;
            if (cleanHt && !mergedClasses[course.id].hinhThucList.includes(cleanHt)) {
                mergedClasses[course.id].hinhThucList.push(cleanHt);
            }
            rowExceptions.forEach(d => {
                if (!mergedClasses[course.id].ngayNgoaiLeList.includes(d)) {
                    mergedClasses[course.id].ngayNgoaiLeList.push(d);
                }
            });
            if (cleanGhiChu && !mergedClasses[course.id].ghiChuList.includes(cleanGhiChu)) {
                mergedClasses[course.id].ghiChuList.push(cleanGhiChu);
            }
        }

        let isVle = (!course.thu || !course.tietBd || isNaN(course.tietBd));
        let timeStr = isVle
            ? "VLE"
            : `Thứ ${course.thu} (Tiết ${course.tietBd}-${parseInt(course.tietBd, 10) + parseInt(course.soTiet || 1, 10) - 1})`;

        let dateRangeStr = "";
        if (course.ngayBatDau && course.ngayKetThuc) {
            dateRangeStr = (course.ngayBatDau === course.ngayKetThuc)
                ? `(${course.ngayBatDau})`
                : `(${course.ngayBatDau} -> ${course.ngayKetThuc})`;
        } else if (course.ngayBatDau) {
            dateRangeStr = `(${course.ngayBatDau})`;
        }

        // 1. Định dạng lịch giữ nguyên cho bảng "Những học phần đã đồng bộ" bên dưới
        let timeRoomStr = "";
        if (isVle) {
            let vleParts = ["VLE", course.phong, cleanHt]
                .map(x => String(x || "").trim())
                .filter((x, idx, arr) => x && arr.indexOf(x) === idx);
            timeRoomStr = dateRangeStr
                ? `${vleParts.join(', ')}<br>${dateRangeStr}`
                : `${vleParts.join(', ')}`;
        } else {
            let thuNum = parseInt(course.thu, 10);
            let thuStr = thuNameMap[thuNum] || `Thứ ${course.thu}`;
            let tietEnd = parseInt(course.tietBd, 10) + parseInt(course.soTiet || 1, 10) - 1;
            let tietStr = `Tiết(${course.tietBd} - ${tietEnd})`;
            let phongStr = String(course.phong || "").trim();
            let mainLine = [thuStr, tietStr, phongStr, cleanHt].filter(Boolean).join(', ');
            timeRoomStr = dateRangeStr
                ? `${mainLine}<br>${dateRangeStr}`
                : `${mainLine}`;
        }

        // 2. Định dạng thẻ lịch rõ nét, tách dòng riêng cho Màn hình 2 (Chọn lớp)
        let cleanDateBadge = "";
        if (course.ngayBatDau && course.ngayKetThuc) {
            cleanDateBadge = (course.ngayBatDau === course.ngayKetThuc)
                ? course.ngayBatDau
                : `${course.ngayBatDau} → ${course.ngayKetThuc}`;
        } else if (course.ngayBatDau) {
            cleanDateBadge = course.ngayBatDau;
        }

        let richItemHtml = "";
        if (isVle) {
            let vleLoc = [course.phong, cleanHt]
                .map(x => String(x || "").trim())
                .filter((x, idx, arr) => x && x.toUpperCase() !== "VLE" && arr.indexOf(x) === idx)
                .join(', ');
            richItemHtml = `
                <div class="portal-sched-item is-vle">
                    <div class="portal-sched-main">
                        <span class="portal-sched-time"><i class="fa-solid fa-laptop me-1"></i>VLE</span>
                        ${vleLoc ? `<span class="portal-sched-loc">• ${vleLoc}</span>` : ''}
                    </div>
                    ${cleanDateBadge ? `<span class="portal-sched-date"><i class="fa-regular fa-calendar"></i>${cleanDateBadge}</span>` : ''}
                </div>`;
        } else {
            let thuNum = parseInt(course.thu, 10);
            let thuStr = thuNameMap[thuNum] || `Thứ ${course.thu}`;
            let tietEnd = parseInt(course.tietBd, 10) + parseInt(course.soTiet || 1, 10) - 1;
            let phongStr = String(course.phong || "").trim();
            let locParts = [phongStr, cleanHt].filter(Boolean).join(' - ');

            let isOnline = cleanHt.toLowerCase().includes('online') ||
                           phongStr.toUpperCase().includes('TEAMS') ||
                           phongStr.toUpperCase().includes('ZOOM') ||
                           phongStr.toUpperCase().includes('MEET');
            let itemClass = isOnline ? 'is-online' : '';
            let iconHtml = isOnline
                ? '<i class="fa-solid fa-video me-1"></i>'
                : '<i class="fa-regular fa-clock me-1"></i>';

            richItemHtml = `
                <div class="portal-sched-item ${itemClass}">
                    <div class="portal-sched-main">
                        <span class="portal-sched-time">${iconHtml}${thuStr}, Tiết ${course.tietBd} - ${tietEnd}</span>
                        ${locParts ? `<span class="portal-sched-loc">| ${locParts}</span>` : ''}
                    </div>
                    ${cleanDateBadge ? `<span class="portal-sched-date"><i class="fa-regular fa-calendar"></i>${cleanDateBadge}</span>` : ''}
                </div>`;
        }

        // Cộng dồn số tiết học trực tiếp (trừ VLE & trừ ngày ngoại lệ)
        if (!isVle && !cleanHt.toUpperCase().includes('VLE')) {
            let sDate = parseDateString(course.ngayBatDau);
            let eDate = parseDateString(course.ngayKetThuc) || sDate;
            let thuNum = parseInt(course.thu, 10);
            let soTiet = parseInt(course.soTiet || 1, 10);

            mergedClasses[course.id].detailedSlots.push({
                thu: thuNum,
                tietBd: parseInt(course.tietBd, 10),
                soTiet: soTiet,
                ngayBatDau: course.ngayBatDau || "",
                ngayKetThuc: course.ngayKetThuc || "",
                hinhThuc: cleanHt
            });

            if (sDate && eDate && thuNum >= 2 && thuNum <= 8) {
                let targetDay = (thuNum === 8) ? 0 : (thuNum - 1);
                let cur = new Date(sDate);
                let sessionCount = 0;
                while (cur <= eDate) {
                    if (cur.getDay() === targetDay) {
                        let dStr = formatDateDDMMYYYY(cur);
                        if (!rowExceptions.includes(dStr)) sessionCount++;
                    }
                    cur.setDate(cur.getDate() + 1);
                }
                mergedClasses[course.id].totalPeriods += (sessionCount * soTiet);
            }
        }

        if (!mergedClasses[course.id].thoiGianList.includes(timeStr)) {
            mergedClasses[course.id].thoiGianList.push(timeStr);
            mergedClasses[course.id].rawSchedules.push({ thu: course.thu, tietBd: course.tietBd, soTiet: course.soTiet });
        }
        if (!mergedClasses[course.id].phongList.includes(course.phong)) {
            mergedClasses[course.id].phongList.push(course.phong);
        }
        if (!mergedClasses[course.id].thoiGianPhongList.includes(timeRoomStr)) {
            mergedClasses[course.id].thoiGianPhongList.push(timeRoomStr);
        }
        if (!mergedClasses[course.id].richScheduleList.includes(richItemHtml)) {
            mergedClasses[course.id].richScheduleList.push(richItemHtml);
        }
    });

    for (let id in mergedClasses) {
        let classObj = mergedClasses[id];
        let htList = classObj.hinhThucList;
        let hasNonVle = htList.some(ht => !ht.toUpperCase().includes('VLE'));
        if (hasNonVle) htList = htList.filter(ht => !ht.toUpperCase().includes('VLE'));
        classObj.hinhThuc = htList.join(', ');

        classObj.ngayNgoaiLeList.sort((a, b) => {
            let dA = parseDateString(a), dB = parseDateString(b);
            return (dA ? dA.getTime() : 0) - (dB ? dB.getTime() : 0);
        });
        classObj.ngayNgoaiLe = classObj.ngayNgoaiLeList.join(', ');
        classObj.ghiChu = classObj.ghiChuList.join(' | ');
        classObj.loaiText = detectClassTypeLabel(classObj);
    }

    return mergedClasses;
}
// 6. Kiểm tra trạng thái đăng ký của 1 lớp (synced | copied | none)
function getClassRegistrationState(c, claimedRows = []) {
    let cleanClassId = String(c.id || "").trim();
    let cleanClassIdUpper = cleanClassId.toUpperCase();

    if (userRegisteredCourseIds.some(id => String(id).trim().toUpperCase() === cleanClassIdUpper)) {
        return { isSynced: true, isCopied: false, copiedRowIndices: [] };
    }

    let copiedRowIndices = [];
    let hasMatchedById = false;

    // Bước 1: Ưu tiên khớp chính xác theo Mã LHP (classId hoặc #MãLớp còn trong hinhThuc)
    (globalTkbData || []).forEach(tkb => {
        if (tkb.isSystem) return;

        let rawClassId = String(tkb.classId || "").trim();
        if (rawClassId.includes('Lịch') || rawClassId.toLowerCase().includes('cá nhân')) {
            rawClassId = "";
        }
        if (!rawClassId && tkb.hinhThuc && String(tkb.hinhThuc).includes('#')) {
            let m = String(tkb.hinhThuc).match(/#([^\s]+)/);
            if (m) rawClassId = m[1].trim();
        }

        if (rawClassId && rawClassId.toUpperCase() === cleanClassIdUpper) {
            hasMatchedById = true;
            if (!copiedRowIndices.includes(tkb.sheetRowIndex) && !claimedRows.includes(tkb.sheetRowIndex)) {
                copiedRowIndices.push(tkb.sheetRowIndex);
                claimedRows.push(tkb.sheetRowIndex);
            }
        }
    });

    // Bước 2: Dự phòng cho các học phần sao chép cũ chưa có #MãLớp
    if (!hasMatchedById) {
        let cStart = parseDateString(c.ngayBatDau);
        let cEnd = parseDateString(c.ngayKetThuc) || cStart;
        let cBaseName = getBaseSubjectName(c.mon);
        let isClassVle = (c.hinhThuc || '').toUpperCase().includes('VLE') ||
                         (c.phongList || []).some(p => String(p || '').toUpperCase().includes('VLE'));
        let cGv = String(c.gv || "").replace(/-/g, '').trim().toLowerCase();

        (globalTkbData || []).forEach(tkb => {
            if (tkb.isSystem) return;

            // Bỏ qua nếu dòng TKB này đã gắn rõ mã của 1 lớp khác
            let rawClassId = String(tkb.classId || "").trim();
            if (rawClassId && !rawClassId.includes('Lịch') && !rawClassId.toLowerCase().includes('cá nhân')) {
                return;
            }

            if (getBaseSubjectName(tkb.mon) !== cBaseName) return;

            let isTkbVle = (tkb.hinhThuc || '').toUpperCase().includes('VLE') ||
                           (tkb.phong || '').toUpperCase().includes('VLE');

            let matchTime = (isClassVle && isTkbVle) || (c.rawSchedules || []).some(sch =>
                parseInt(tkb.thu, 10) === parseInt(sch.thu, 10) &&
                parseInt(tkb.tietBd, 10) === parseInt(sch.tietBd, 10) &&
                parseInt(tkb.soTiet || 1, 10) === parseInt(sch.soTiet || 1, 10)
            );
            if (!matchTime) return;

            let matchDate = true;
            let tStart = parseDateString(tkb.ngayBatDau);
            let tEnd = parseDateString(tkb.ngayKetThuc) || tStart;
            if (tStart && tEnd && cStart && cEnd) {
                // Khớp theo giao khoảng thời gian để hỗ trợ lớp ngắt nhiều giai đoạn
                matchDate = (tStart <= cEnd && tEnd >= cStart);
            }
            if (!matchDate) return;

            let tkbGv = String(tkb.gv || "").replace(/-/g, '').trim().toLowerCase();
            if (cGv !== "" && tkbGv !== "" && cGv !== tkbGv) return;

            if (!copiedRowIndices.includes(tkb.sheetRowIndex) && !claimedRows.includes(tkb.sheetRowIndex)) {
                copiedRowIndices.push(tkb.sheetRowIndex);
                claimedRows.push(tkb.sheetRowIndex);
            }
        });
    }

    return {
        isSynced: false,
        isCopied: copiedRowIndices.length > 0,
        copiedRowIndices: copiedRowIndices
    };
}
// 7. Chuyển đổi qua lại giữa các nút Radio
window.onChangeSysRegMode = function(mode) {
    let isAdminActive = (typeof isAdmin !== 'undefined' && isAdmin);
    if (mode === 'master_tkb' && !isAdminActive) mode = 'theo_ke_hoach';

    currentSysRegMode = mode;
    if (typeof resetGsScreenState === 'function') resetGsScreenState();
    if (mode !== 'master_tkb' && typeof resetAdminMasterViewState === 'function') {
        resetAdminMasterViewState();
    }

    $('#lblRegModeKH').toggleClass('active', mode === 'theo_ke_hoach');
    $('#lblRegModeNKH').toggleClass('active', mode === 'ngoai_ke_hoach');
    $('#lblRegModeGDQP').toggleClass('active', mode === 'gdqp_an');
    $('#lblRegModeDLH').toggleClass('active', mode === 'dat_lich_hen');
    $('#lblRegModeMaster').toggleClass('active', mode === 'master_tkb');

    if (mode === 'theo_ke_hoach') {
        $('#sysRegSectionTitle').text('Đăng ký theo kế hoạch');
    } else if (mode === 'ngoai_ke_hoach') {
        $('#sysRegSectionTitle').text('Đăng ký ngoài kế hoạch');
    } else if (mode === 'gdqp_an') {
        $('#sysRegSectionTitle').text('Giáo dục Quốc phòng - An ninh (GDQP-AN)');
    } else if (mode === 'dat_lich_hen') {
        $('#sysRegSectionTitle').text('Đặt lịch hẹn / Học nhóm');
    } else if (mode === 'master_tkb') {
        $('#sysRegSectionTitle').text('Quản lý dữ liệu MasterTKB (Quản trị viên)');
    }

    renderSystemCoursesList();
};

function buildSystemFilters() {
    let nHocs = [...new Set(globalConfigHK.map(item => item[0]))];
    let hKys = [...new Set(globalConfigHK.map(item => item[1]))];

    let nhHtml = '<option value="">-- Tất cả năm học --</option>';
    nHocs.forEach(nh => nhHtml += `<option value="${nh}">${nh}</option>`);
    $('#sysNamHocFilter').html(nhHtml);

    let hkHtml = '<option value="">-- Tất cả học kỳ --</option>';
    hKys.forEach(hk => hkHtml += `<option value="${hk}">${hk}</option>`);
    $('#sysHocKyFilter').html(hkHtml);
}

function openSystemTkbModal(initialMode = 'theo_ke_hoach') {
    if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView("Đồng bộ học phần");

    let isAdminActive = (typeof isAdmin !== 'undefined' && isAdmin);
    $('#lblRegModeMaster').toggleClass('d-none', !isAdminActive);

    if (initialMode === 'master_tkb' && !isAdminActive) {
        initialMode = 'theo_ke_hoach';
    }

    $('#sysScreen2').addClass('d-none');
    $('#sysScreen1').removeClass('d-none');
    $('#sysSearchCourseInput').val('');
    if (typeof resetGsScreenState === 'function') resetGsScreenState();
    if (typeof resetAdminMasterViewState === 'function') resetAdminMasterViewState();

    currentSysRegMode = initialMode || 'theo_ke_hoach';
    $('input[name="sysRegMode"][value="' + currentSysRegMode + '"]').prop('checked', true);
    $('#lblRegModeKH').toggleClass('active', currentSysRegMode === 'theo_ke_hoach');
    $('#lblRegModeNKH').toggleClass('active', currentSysRegMode === 'ngoai_ke_hoach');
    $('#lblRegModeGDQP').toggleClass('active', currentSysRegMode === 'gdqp_an');
    $('#lblRegModeDLH').toggleClass('active', currentSysRegMode === 'dat_lich_hen');
    $('#lblRegModeMaster').toggleClass('active', currentSysRegMode === 'master_tkb');

    const titleMap = {
        'theo_ke_hoach': 'Đăng ký theo kế hoạch',
        'ngoai_ke_hoach': 'Đăng ký ngoài kế hoạch',
        'gdqp_an': 'Giáo dục Quốc phòng - An ninh (GDQP-AN)',
        'dat_lich_hen': 'Đặt lịch hẹn / Học nhóm',
        'master_tkb': 'Quản lý dữ liệu MasterTKB (Quản trị viên)'
    };
    $('#sysRegSectionTitle').text(titleMap[currentSysRegMode] || 'Đăng ký theo kế hoạch');

    $('#sysCoursesTableWrap').toggleClass('d-none', currentSysRegMode === 'dat_lich_hen' || currentSysRegMode === 'master_tkb');
    $('#sysGroupStudyArea').toggleClass('d-none', currentSysRegMode !== 'dat_lich_hen');
    $('#sysAdminMasterArea').toggleClass('d-none', currentSysRegMode !== 'master_tkb');
    $('#sysRegisteredSection').toggleClass('d-none', currentSysRegMode === 'master_tkb');

    $('#systemTkbModal').modal('show');
    $('#systemSubjectsContainer').html('<tr><td colspan="6" class="text-center text-muted py-4"><i class="fa-solid fa-spinner fa-spin fs-4 mb-2"></i><br>Đang tải danh sách học phần...</td></tr>');
    $('#sysRegisteredTableBody').html('<tr><td colspan="9" class="text-center text-muted py-3"><i class="fa-solid fa-spinner fa-spin me-2"></i>Đang kiểm tra các học phần đã đồng bộ...</td></tr>');

    if (typeof loadGroupStudyList === 'function') {
        if (!window.allUsersDataForSearch || window.allUsersDataForSearch.length === 0) {
            $.ajax({
                url: SCRIPT_URL + "?action=getAllUsers",
                method: "GET",
                dataType: "json",
                success: function(users) { window.allUsersDataForSearch = users || []; }
            });
        }
        loadGroupStudyList(true);
    }

    let reqSystem = $.ajax({
        url: SCRIPT_URL + "?action=getSystemTKBList&mssv=" + currentUser.mssv + "&_=" + new Date().getTime(),
        method: "GET",
        dataType: "json",
        cache: false
    });

    let reqUserTkb = $.ajax({
        url: SCRIPT_URL + "?action=getTKBUser&mssv=" + currentUser.mssv + "&_=" + new Date().getTime(),
        method: "GET",
        dataType: "json",
        cache: false
    });

    $.when(reqSystem, reqUserTkb).done(function(sysRes, tkbRes) {
        let data = sysRes[0] || {};
        let tkbRaw = tkbRes[0];

        if (Array.isArray(tkbRaw) && typeof processTKBData === 'function') {
            processTKBData(tkbRaw);
        } else if (typeof sanitizeGlobalTkbData === 'function') {
            sanitizeGlobalTkbData();
        }

        globalSystemCourses = data.allCourses || [];
        userRegisteredCourseIds = (data.registeredIds || []).map(id => String(id).trim());

        buildSystemFilters();

        let currentMainNH = $('#namHocSelect').val();
        let currentMainHK = $('#hocKySelect').val();
        if (currentMainNH) $('#sysNamHocFilter').val(currentMainNH);
        if (currentMainHK) $('#sysHocKyFilter').val(currentMainHK);

        if (isAdminActive && typeof fetchAdminMasterTkb === 'function') {
            fetchAdminMasterTkb();
        }
        renderSystemCoursesList();
    }).fail(function() {
        $('#systemSubjectsContainer').html('<tr><td colspan="6"><div class="alert alert-danger m-0 text-center">Lỗi khi tải dữ liệu hệ thống! Vui lòng thử lại sau.</div></td></tr>');
        $('#sysRegisteredTableBody').html('<tr><td colspan="9" class="text-center text-danger py-3">Không thể tải dữ liệu đã đồng bộ.</td></tr>');
    });
}

// Tải ngầm lại dữ liệu Đồng bộ + TKB sau khi Admin sửa MasterTKB
window.reloadSystemTkbDataSilent = function() {
    if (!currentUser) return;
    $.when(
        $.ajax({ url: SCRIPT_URL + "?action=getSystemTKBList&mssv=" + currentUser.mssv + "&_=" + new Date().getTime(), method: "GET", dataType: "json", cache: false }),
        $.ajax({ url: SCRIPT_URL + "?action=getTKBUser&mssv=" + currentUser.mssv + "&_=" + new Date().getTime(), method: "GET", dataType: "json", cache: false })
    ).done(function(sysRes, tkbRes) {
        let data = sysRes[0] || {};
        let tkbRaw = tkbRes[0];
        if (Array.isArray(tkbRaw) && typeof processTKBData === 'function') processTKBData(tkbRaw);
        globalSystemCourses = data.allCourses || [];
        userRegisteredCourseIds = (data.registeredIds || []).map(id => String(id).trim());
        renderRegisteredCoursesTable();
    });
};// 8. Render Màn hình 1 (Danh sách học phần giống ảnh 1) + Bảng Đã đồng bộ bên dưới (giống ảnh 3)
function renderSystemCoursesList() {
    let container = $('#systemSubjectsContainer');
    let filterNH = $('#sysNamHocFilter').val();
    let filterHK = $('#sysHocKyFilter').val();
    let keyword = ($('#sysSearchCourseInput').val() || "").trim().toLowerCase();

    let semesterFiltered = globalSystemCourses.filter(c => {
        let matchNH = filterNH === "" || c.namHoc === filterNH;
        let matchHK = filterHK === "" || c.hocKy === filterHK;
        return matchNH && matchHK;
    });

    // Luôn gom toàn bộ môn của học kỳ hiện tại (phục vụ bảng Đã đồng bộ & nút C.Nhóm)
    allSemesterMergedClasses = buildMergedClassesMap(semesterFiltered);
    allSemesterSubjects = {};
    for (let id in allSemesterMergedClasses) {
        let c = allSemesterMergedClasses[id];
        let subjectKey = getBaseSubjectName(c.mon);
        if (!allSemesterSubjects[subjectKey]) {
            allSemesterSubjects[subjectKey] = {
                key: subjectKey,
                code: c.courseCode,
                credits: c.credits,
                displayName: c.mon,
                classes: []
            };
        }
        allSemesterSubjects[subjectKey].classes.push(c);
    }

    // Tự động ẩn/hiện tab GDQP-AN
    let hasGDQPInSemester = semesterFiltered.some(c => getCourseRegCategory(c) === 'gdqp_an');
    if (hasGDQPInSemester) {
        $('#lblRegModeGDQP').removeClass('d-none');
    } else {
        $('#lblRegModeGDQP').addClass('d-none');
        if (currentSysRegMode === 'gdqp_an') {
            currentSysRegMode = 'theo_ke_hoach';
            $('#regModeKeHoach').prop('checked', true);
            $('#lblRegModeKH').addClass('active');
            $('#lblRegModeNKH, #lblRegModeGDQP').removeClass('active');
            $('#sysRegSectionTitle').text('Đăng ký theo kế hoạch');
        }
    }

    // Cập nhật bảng "Những học phần đã đồng bộ" bên dưới
    renderRegisteredCoursesTable();

    // Lọc theo từ khóa tìm kiếm cho bảng trên
    let baseFiltered = semesterFiltered.filter(c => {
        return keyword === "" ||
            String(c.mon || "").toLowerCase().includes(keyword) ||
            String(c.id || "").toLowerCase().includes(keyword);
    });

    // Đếm số môn cho từng Badge Radio
    let setKH = new Set(), setNKH = new Set(), setGDQP = new Set();
    baseFiltered.forEach(c => {
        let baseName = getBaseSubjectName(c.mon);
        let cat = getCourseRegCategory(c);
        if (cat === 'gdqp_an') setGDQP.add(baseName);
        else if (cat === 'ngoai_ke_hoach') setNKH.add(baseName);
        else setKH.add(baseName);
    });
    $('#badgeCountKH').text(setKH.size);
    $('#badgeCountNKH').text(setNKH.size);
    $('#badgeCountGDQP').text(setGDQP.size);
	// Cập nhật số lượng Đặt lịch hẹn trong học kỳ đang chọn
    if (typeof updateGroupStudyBadgeCount === 'function') {
        updateGroupStudyBadgeCount();
    }

    // Nếu đang ở mục Đặt lịch hẹn -> ẩn bảng học phần, hiện bảng Đặt lịch hẹn
   // Cập nhật badge đếm số học phần cho tab Admin MasterTKB
    let isAdminActive = (typeof isAdmin !== 'undefined' && isAdmin);
    if (isAdminActive && typeof updateAdminMasterBadgeCount === 'function') {
        updateAdminMasterBadgeCount();
    }

    // Chế độ Quản lý MasterTKB (Chỉ Admin)
    if (currentSysRegMode === 'master_tkb' && isAdminActive) {
        $('#sysCoursesTableWrap, #sysGroupStudyArea, #sysRegisteredSection').addClass('d-none');
        $('#sysAdminMasterArea').removeClass('d-none');
        if (typeof renderAdminMasterTkbTable === 'function') {
            if (!window.cachedMasterTkb || window.cachedMasterTkb.length === 0) {
                fetchAdminMasterTkb();
            } else {
                renderAdminMasterTkbTable();
            }
        }
        return;
    }

    $('#sysAdminMasterArea').addClass('d-none');
    $('#sysRegisteredSection').removeClass('d-none');

    // Chế độ Đặt lịch hẹn
    if (currentSysRegMode === 'dat_lich_hen') {
        $('#sysCoursesTableWrap').addClass('d-none');
        $('#sysGroupStudyArea').removeClass('d-none');
        if (typeof renderGroupStudyTable === 'function') {
            renderGroupStudyTable();
        }
        return;
    } else {
        $('#sysGroupStudyArea').addClass('d-none');
        $('#sysCoursesTableWrap').removeClass('d-none');
    }
    let filteredCourses = baseFiltered.filter(c => getCourseRegCategory(c) === currentSysRegMode);

    if (filteredCourses.length === 0) {
        let emptyMap = {
            'theo_ke_hoach': 'Không có học phần nào thuộc diện <b>Đăng ký theo kế hoạch</b>.',
            'ngoai_ke_hoach': 'Không có học phần nào thuộc diện <b>Đăng ký ngoài kế hoạch</b>.',
            'gdqp_an': 'Không có học phần nào thuộc diện <b>GDQP-AN</b>.'
        };
        container.html(`<tr><td colspan="6" class="text-center text-muted py-5"><i class="fa-regular fa-folder-open fs-2 mb-2"></i><br>${emptyMap[currentSysRegMode]}</td></tr>`);
        return;
    }

    let mergedClasses = buildMergedClassesMap(filteredCourses);
    groupedSystemCourses = {};
    for (let id in mergedClasses) {
        let c = mergedClasses[id];
        let subjectKey = getBaseSubjectName(c.mon);
        if (!groupedSystemCourses[subjectKey]) {
            groupedSystemCourses[subjectKey] = {
                key: subjectKey,
                code: c.courseCode,
                credits: c.credits,
                displayName: c.mon,
                classes: []
            };
        }
        groupedSystemCourses[subjectKey].classes.push(c);
    }

    let claimedRows = [];
    let sttCounter = 1;

    const buildSubjectRowHtml = (key) => {
        let subject = groupedSystemCourses[key];
        let isReg = false;
        subject.classes.forEach(c => {
            let st = getClassRegistrationState(c, claimedRows);
            if (st.isSynced || st.isCopied) isReg = true;
        });

        let safeKey = escapeJsQuote(key);
        let btnHtml = isReg
            ? `<button type="button" class="btn-portal-green is-registered" onclick="openSubjectDetail('${safeKey}')"><i class="fa-solid fa-check"></i> Đã ĐK</button>`
            : `<button type="button" class="btn-portal-green" onclick="openSubjectDetail('${safeKey}')"><i class="fa-solid fa-pen"></i> Đăng ký</button>`;

        return `
        <tr>
            <td class="text-center">${sttCounter++}</td>
            <td class="text-start fw-medium">${subject.code || '-'}</td>
            <td class="text-start">${subject.displayName}</td>
            <td class="text-center">${subject.credits > 0 ? subject.credits : '-'}</td>
            <td class="text-center">${subject.classes.length}</td>
            <td class="text-center">${btnHtml}</td>
        </tr>`;
    };

    let html = '';
    if (currentSysRegMode === 'theo_ke_hoach' || currentSysRegMode === 'ngoai_ke_hoach') {
        let batBuocKeys = [];
        let tuChonKeys = [];
        for (let key in groupedSystemCourses) {
            if (isSubjectElective(groupedSystemCourses[key].classes)) tuChonKeys.push(key);
            else batBuocKeys.push(key);
        }

        if (batBuocKeys.length > 0) {
            html += `<tr class="portal-group-row"><td colspan="6">Bắt buộc</td></tr>`;
            batBuocKeys.forEach(key => { html += buildSubjectRowHtml(key); });
        }
        if (tuChonKeys.length > 0) {
            html += `<tr class="portal-group-row is-elective"><td colspan="6">Tự chọn</td></tr>`;
            tuChonKeys.forEach(key => { html += buildSubjectRowHtml(key); });
        }
    } else {
        html += `<tr class="portal-group-row"><td colspan="6">Giáo dục Quốc phòng - An ninh</td></tr>`;
        for (let key in groupedSystemCourses) {
            html += buildSubjectRowHtml(key);
        }
    }

    container.html(html);
}

// 9. Render Bảng "Những học phần đã đồng bộ" bên dưới (giống ảnh 3)
window.renderRegisteredCoursesTable = function() {
    let tbody = $('#sysRegisteredTableBody');
    let claimedRows = [];
    let registeredList = [];

    for (let id in allSemesterMergedClasses) {
        let c = allSemesterMergedClasses[id];
        let st = getClassRegistrationState(c, claimedRows);
        if (st.isSynced || st.isCopied) {
            registeredList.push({
                course: c,
                isSynced: st.isSynced,
                isCopied: st.isCopied,
                copiedRowIndices: st.copiedRowIndices,
                subjectKey: getBaseSubjectName(c.mon),
                hasTimeConflict: false,
                hasCampusConflict: false
            });
        }
    }

    // Kiểm tra trùng lịch & khác cơ sở cùng buổi giữa các học phần đã đồng bộ
    for (let i = 0; i < registeredList.length; i++) {
        for (let j = i + 1; j < registeredList.length; j++) {
            let slotsA = registeredList[i].course.detailedSlots || [];
            let slotsB = registeredList[j].course.detailedSlots || [];

            for (let a of slotsA) {
                for (let b of slotsB) {
                    if (a.thu !== b.thu) continue;

                    let dateOverlap = true;
                    let aStart = parseDateString(a.ngayBatDau), aEnd = parseDateString(a.ngayKetThuc);
                    let bStart = parseDateString(b.ngayBatDau), bEnd = parseDateString(b.ngayKetThuc);
                    if (aStart && aEnd && bStart && bEnd) {
                        dateOverlap = (aStart <= bEnd && aEnd >= bStart);
                    }
                    if (!dateOverlap) continue;

                    let aEndTiet = a.tietBd + a.soTiet - 1;
                    let bEndTiet = b.tietBd + b.soTiet - 1;

                    // Trùng tiết
                    if (Math.max(a.tietBd, b.tietBd) <= Math.min(aEndTiet, bEndTiet)) {
                        registeredList[i].hasTimeConflict = true;
                        registeredList[j].hasTimeConflict = true;
                    } else {
                        // Khác cơ sở cùng buổi
                        let sA = getSessionByTiet(a.tietBd);
                        let sB = getSessionByTiet(b.tietBd);
                        let cA = normalizeCampusName(a.hinhThuc);
                        let cB = normalizeCampusName(b.hinhThuc);
                        if (sA && sA === sB && cA && cB && cA !== cB) {
                            registeredList[i].hasCampusConflict = true;
                            registeredList[j].hasCampusConflict = true;
                        }
                    }
                }
            }
        }
    }

    let totalCredits = registeredList.reduce((sum, item) => sum + (item.course.credits || 0), 0);
    $('#sysRegSummaryText').text(`${registeredList.length} học phần, ${totalCredits} Tín chỉ`);

   if (registeredList.length === 0) {
        tbody.html('<tr><td colspan="9" class="text-center text-muted py-4">Chưa có học phần nào được đồng bộ trong học kỳ này.</td></tr>');
        return;
    }

    let html = '';
    registeredList.forEach((item, idx) => {
        let c = item.course;
        let rowClass = item.hasTimeConflict
            ? 'portal-row-conflict'
            : (item.hasCampusConflict ? 'portal-row-campus' : '');

        let scheduleHtml = c.thoiGianPhongList.join('<br>, ');
        let safeKey = escapeJsQuote(item.subjectKey);
        let safeMon = escapeJsQuote(c.mon);
        let safeId = escapeJsQuote(c.id);

        let cancelOnClick = item.isSynced
            ? `cancelSystemSyncDirect('${safeId}', event)`
            : `cancelPersonalCopyDirect('${item.copiedRowIndices.join(',')}', '${safeMon}', event)`;

        html += `
        <tr class="${rowClass}">
            <td class="text-center">${idx + 1}</td>
            <td class="text-start fw-medium">${c.id}</td>
            <td class="text-start">${c.mon}</td>
            <td class="text-center">${c.credits > 0 ? c.credits : '-'}</td>
            <td class="text-start">${c.gv || '-'}</td>
            <td class="portal-schedule-cell">${scheduleHtml || '-'}</td>
            <td class="text-center text-nowrap">${c.ngayBatDau || '-'}</td>
            <td class="text-center text-nowrap">${c.ngayKetThuc || '-'}</td>
            <td class="text-center">
                <div class="d-flex justify-content-center align-items-center gap-1 flex-wrap">
                    <button type="button" class="btn-portal-pill" onclick="openSubjectDetail('${safeKey}')" title="Chuyển sang nhóm lớp khác">
                        <i class="fa-solid fa-right-left text-primary"></i> C.Nhóm
                    </button>
                    <button type="button" class="btn-portal-pill btn-cancel" onclick="${cancelOnClick}" title="Hủy đăng ký học phần này">
                        <i class="fa-solid fa-xmark text-danger"></i> Hủy
                    </button>
                </div>
            </td>
        </tr>`;
    });

    tbody.html(html);
};


// 10. Mở Màn hình 2: Chi tiết các lớp học phần
window.openSubjectDetail = function(subjectKey) {
    let subject = allSemesterSubjects[subjectKey] || groupedSystemCourses[subjectKey];
    if (!subject) return;

    currentSysSubjectKey = subjectKey;
    currentSelectedSysClassId = ""; // Reset trạng thái ô đang tick

    let titleText = subject.code ? `${subject.code} - ${subject.displayName}` : subject.displayName;
    $('#sysDetailSubjectName').text(titleText);

    let html = '';
    let localClaimedTkbRows = [];

    subject.classes.forEach((c, idx) => {
        let st = getClassRegistrationState(c, localClaimedTkbRows);
        let isSynced = st.isSynced;
        let isCopied = st.isCopied;
        let safeId = escapeJsQuote(c.id);
        let safeKey = escapeJsQuote(subjectKey);

        let ghiChuParts = [];
        if (isSynced) ghiChuParts.push(`<span class="badge bg-primary">Đang đồng bộ</span>`);
        if (isCopied) ghiChuParts.push(`<span class="badge bg-success">Đã đăng ký</span>`);
        if (c.ngayNgoaiLe && c.ngayNgoaiLe.trim() !== "") {
            ghiChuParts.push(`<span class="text-danger fw-bold">Nghỉ: ${c.ngayNgoaiLe}</span>`);
        }
        if (c.ghiChu && c.ghiChu.trim() !== "") {
            ghiChuParts.push(`<span class="text-muted">${c.ghiChu}</span>`);
        }
        let ghiChuDisplay = ghiChuParts.length > 0 ? ghiChuParts.join('<br>') : '';

        let selectControl = (isSynced || isCopied)
            ? `<input type="radio" class="portal-radio-input" checked disabled title="Lớp hiện tại của bạn">`
            : `<input type="radio" name="sysClassSelectRadio" class="portal-radio-input system-course-checkbox" value="${c.id}" onclick="handleSelectClass('${safeId}', '${safeKey}', event)">`;

        let rowStyle = (isSynced || isCopied) ? 'background-color: #f0fdf4;' : 'cursor: pointer;';
        let scheduleRichHtml = (c.richScheduleList && c.richScheduleList.length > 0)
            ? `<div class="portal-sched-list">${c.richScheduleList.join('')}</div>`
            : '-';

        html += `
        <tr style="${rowStyle}" onclick="handleRowClick('${safeId}', '${safeKey}', ${isSynced}, ${isCopied}, event)">
            <td class="text-center fw-bold">${idx + 1}</td>
            <td class="text-center">${selectControl}</td>
            <td class="text-start fw-semibold">${c.id}</td>
            <td class="text-start fw-medium">${c.gv || '-'}</td>
            <td class="portal-schedule-cell">${scheduleRichHtml}</td>
            <td class="text-center fw-bold text-primary fs-6">${c.totalPeriods > 0 ? c.totalPeriods : '-'}</td>
            <td class="text-center" style="font-size: 13.5px;">${ghiChuDisplay}</td>
        </tr>`;
    });

    $('#systemClassesContainer').html(html);
    $('#sysScreen1').addClass('d-none');
    $('#sysScreen2').removeClass('d-none');

    updateFooterActionButtons(subjectKey);

    $('#systemTkbModal .modal-body').animate({ scrollTop: 0 }, 180);
};

// 11. Click dòng để chọn / bỏ chọn lớp học
window.handleRowClick = function(classId, subjectKey, isSynced, isCopied, event) {
    if (isSynced || isCopied) return;
    if (event && $(event.target).is('input')) return;
    handleSelectClass(classId, subjectKey, event);
};

// 12. Chọn lớp (tick lần 2 sẽ bỏ chọn + kiểm tra trùng lịch & khác cơ sở cùng buổi)
window.handleSelectClass = function(newClassId, subjectKey, event) {
    if (event) event.stopPropagation();

    let cleanId = String(newClassId).trim();

    // Tick lần 2 vào đúng lớp đang chọn -> Bỏ chọn lớp đó
    if (currentSelectedSysClassId === cleanId) {
        currentSelectedSysClassId = "";
        $('.system-course-checkbox').prop('checked', false);
        updateFooterActionButtons(subjectKey);
        return;
    }

    let subject = allSemesterSubjects[subjectKey] || groupedSystemCourses[subjectKey];
    let newCourseList = globalSystemCourses.filter(c => String(c.id).trim() === cleanId);

    if (newCourseList.length > 0 && subject && !bypassOverlapCheck) {
        let allOverlaps = [];
        let allCampusConflicts = [];

        newCourseList.forEach(courseSlot => {
            let list = checkClassOverlap(courseSlot, subject.displayName);
            list.forEach(item => { if (!allOverlaps.includes(item)) allOverlaps.push(item); });

            let campusList = checkDifferentCampusInSession(courseSlot, subject.displayName);
            campusList.forEach(item => { if (!allCampusConflicts.includes(item)) allCampusConflicts.push(item); });
        });

        if (allOverlaps.length > 0 || allCampusConflicts.length > 0) {
            // Khôi phục lại trạng thái tick trước đó trong lúc chờ người dùng xác nhận
            $('.system-course-checkbox').prop('checked', false);
            if (currentSelectedSysClassId) {
                $(`.system-course-checkbox[value="${currentSelectedSysClassId}"]`).prop('checked', true);
            }

            let msgHtml = '';
            if (allOverlaps.length > 0) {
                msgHtml += `<div>Lớp học <strong>(${cleanId})</strong> bị <b class="text-danger">trùng lịch</b> với các học phần sau:</div>`;
                msgHtml += `<ul class="text-start text-danger mt-2 mb-3 ps-3">${allOverlaps.map(x => `<li>${x}</li>`).join('')}</ul>`;
            }
            if (allCampusConflicts.length > 0) {
                msgHtml += `<div>Lớp học <strong>(${cleanId})</strong> học <b class="text-warning-emphasis">khác cơ sở trong cùng 1 buổi</b> với:</div>`;
                msgHtml += `<ul class="text-start text-warning-emphasis mt-2 mb-0 ps-3">${allCampusConflicts.map(x => `<li>${x}</li>`).join('')}</ul>`;
            }

            $('#overlapWarningMessage').html(msgHtml);

            $('#btnCancelOverlapAction').off('click').on('click', function() {
                updateFooterActionButtons(subjectKey);
            });

            $('#btnForceRegisterAction').off('click').on('click', function() {
                bypassOverlapCheck = true;
                $('#overlapWarningModal').modal('hide');
                currentSelectedSysClassId = cleanId;
                $('.system-course-checkbox').prop('checked', false);
                $(`.system-course-checkbox[value="${cleanId}"]`).prop('checked', true);
                updateFooterActionButtons(subjectKey);
                setTimeout(() => { bypassOverlapCheck = false; }, 800);
            });

            $('#overlapWarningModal').modal('show');
            return;
        }
    }

    currentSelectedSysClassId = cleanId;
    $('.system-course-checkbox').prop('checked', false);
    $(`.system-course-checkbox[value="${cleanId}"]`).prop('checked', true);
    updateFooterActionButtons(subjectKey);
};

// 13. Cập nhật nút chân trang: Môn đã ĐK thì ẩn nút Đăng ký, chỉ hiện Chuyển lớp khi chọn lớp khác
function updateFooterActionButtons(subjectKey) {
    let subject = allSemesterSubjects[subjectKey] || groupedSystemCourses[subjectKey];
    if (!subject) return;

    let claimedRows = [];
    let existingClass = subject.classes.find(c => {
        let st = getClassRegistrationState(c, claimedRows);
        return st.isSynced || st.isCopied;
    });

    let selectedRadio = $('.system-course-checkbox:checked');
    let isSwitching = existingClass && selectedRadio.length > 0 && selectedRadio.val() !== existingClass.id;

    let primaryBtnHtml = '';
    if (existingClass) {
        if (isSwitching) {
            primaryBtnHtml = `<button type="button" class="btn-portal-green is-switch" onclick="saveSystemTkbSelection('switch_class')" id="btnSwitchClassMode"><i class="fa-solid fa-right-left"></i> Chuyển lớp</button>`;
        }
    } else {
        primaryBtnHtml = `<button type="button" class="btn-portal-green" onclick="saveSystemTkbSelection('personal')" id="btnSavePersonalTkbMode"><i class="fa-solid fa-pen"></i> Đăng ký</button>`;
    }

    $('#sysFooterActions').html(`
        ${primaryBtnHtml}
        <button type="button" class="btn-portal-back" onclick="backToSysScreen1()">
            <i class="fa-solid fa-arrow-left"></i> Quay lại
        </button>
    `);
}

window.backToSysScreen1 = function() {
    currentSelectedSysClassId = "";
    $('#sysScreen2').addClass('d-none');
    $('#sysScreen1').removeClass('d-none');
    renderSystemCoursesList();
};
// Hàm cập nhật lại cả bảng trên & bảng dưới sau khi thêm/đổi/hủy thành công
function refreshSystemModalViews(returnToScreen1 = false) {
    if (returnToScreen1) {
        $('#sysScreen2').addClass('d-none');
        $('#sysScreen1').removeClass('d-none');
        renderSystemCoursesList();
    } else if (!$('#sysScreen2').hasClass('d-none') && currentSysSubjectKey) {
        renderRegisteredCoursesTable();
        openSubjectDetail(currentSysSubjectKey);
    } else {
        renderSystemCoursesList();
    }
}

// 14. Kiểm tra trùng lịch học (loại trừ VLE)
function checkClassOverlap(newClassObj, subjectDisplayName) {
    let isVle = (newClassObj.hinhThuc || '').toUpperCase().includes('VLE') ||
                (newClassObj.thoiGianList || []).some(t => t.includes('VLE'));
    if (isVle) return [];

    let newThu = parseInt(newClassObj.thu);
    let newTietBd = parseInt(newClassObj.tietBd);
    let newSoTiet = parseInt(newClassObj.soTiet || 1);
    let newTietKt = newTietBd + newSoTiet - 1;

    let newStartDate = parseDateString(newClassObj.ngayBatDau);
    let newEndDate = parseDateString(newClassObj.ngayKetThuc);

    let overlaps = [];
    globalTkbData.forEach(existingCourse => {
        if (subjectDisplayName && getBaseSubjectName(existingCourse.mon) === getBaseSubjectName(subjectDisplayName)) return;
        if ((existingCourse.hinhThuc || '').toUpperCase().includes('VLE')) return;

        if (parseInt(existingCourse.thu) === newThu) {
            let existingTietBd = parseInt(existingCourse.tietBd);
            let existingTietKt = existingTietBd + parseInt(existingCourse.soTiet || 1) - 1;

            if (Math.max(newTietBd, existingTietBd) <= Math.min(newTietKt, existingTietKt)) {
                let isDateOverlap = true;
                if (newStartDate && newEndDate && existingCourse.ngayBatDau && existingCourse.ngayKetThuc) {
                    let exStartDate = parseDateString(existingCourse.ngayBatDau);
                    let exEndDate = parseDateString(existingCourse.ngayKetThuc);
                    if (exStartDate && exEndDate) {
                        isDateOverlap = (newStartDate <= exEndDate && newEndDate >= exStartDate);
                    }
                }
                if (isDateOverlap) {
                    let thuText = newThu === 8 ? "Chủ nhật" : "Thứ " + newThu;
                    let label = `<strong>${existingCourse.mon}</strong> (${thuText}, Tiết ${existingTietBd}-${existingTietKt})`;
                    if (!overlaps.includes(label)) overlaps.push(label);
                }
            }
        }
    });
    return overlaps;
}

// 15. Overlay Loading toàn trang có đếm ngược
window.sysSyncCountdownTimer = null;

window.showSystemSyncFullLoader = function(message = "Đang xử lý dữ liệu...", startSec = 6) {
    if (!document.getElementById('sysSyncFullLoader')) {
        $('body').append(`
            <div id="sysSyncFullLoader" style="position: fixed; inset: 0; z-index: 20000; background: rgba(15, 23, 42, 0.55); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center;">
                <div class="bg-white shadow-lg text-center px-5 py-4" style="border-radius: 18px; min-width: 280px; max-width: 90vw; border-top: 4px solid #0d4c73;">
                    <div class="spinner-border mb-3" role="status" style="width: 3rem; height: 3rem; color: #0d4c73;"></div>
                    <div id="sysSyncFullLoaderMsg" class="fw-bold" style="color: #0d4c73; font-size: 16px;"></div>
                    <div id="sysSyncFullLoaderCountdown" class="fw-bold text-secondary mt-2" style="font-size: 14.5px;"></div>
                    <div class="text-muted small mt-1">Vui lòng không đóng trình duyệt hoặc thao tác thêm...</div>
                </div>
            </div>
        `);
    }

    if (window.sysSyncCountdownTimer) {
        clearInterval(window.sysSyncCountdownTimer);
        window.sysSyncCountdownTimer = null;
    }

    let timeLeft = startSec;
    $('#sysSyncFullLoaderMsg').text(message);
    $('#sysSyncFullLoaderCountdown').html(`Vui lòng chờ trong <span id="sysSyncCountdownNum" class="text-danger fs-5">${timeLeft}</span> giây...`);
    $('#sysSyncFullLoader').fadeIn(120);

    window.sysSyncCountdownTimer = setInterval(function() {
        timeLeft--;
        if (timeLeft > 0) {
            $('#sysSyncCountdownNum').text(timeLeft);
        } else {
            clearInterval(window.sysSyncCountdownTimer);
            window.sysSyncCountdownTimer = null;
            $('#sysSyncFullLoaderCountdown').text('Đang hoàn tất đồng bộ...');
        }
    }, 1000);
};

window.hideSystemSyncFullLoader = function() {
    if (window.sysSyncCountdownTimer) {
        clearInterval(window.sysSyncCountdownTimer);
        window.sysSyncCountdownTimer = null;
    }
    $('#sysSyncFullLoader').fadeOut(150);
};

// 16. Lưu Đăng ký / Chuyển nhóm
window.saveSystemTkbSelection = function(syncType = 'personal') {
    let selectedIds = [];
    $('.system-course-checkbox:checked').each(function() { selectedIds.push($(this).val()); });

    if (selectedIds.length === 0) {
        alert("Vui lòng chọn 1 lớp học phần để đăng ký!");
        return;
    }

    let selectedClassId = selectedIds[0];
    let subject = allSemesterSubjects[currentSysSubjectKey] || groupedSystemCourses[currentSysSubjectKey];

    // CHẾ ĐỘ 1: CHUYỂN NHÓM LỚP
    if (syncType === 'switch_class') {
        let existingSyncedClass = subject.classes.find(c => userRegisteredCourseIds.includes(String(c.id).trim()));
        let existingCopiedClass = subject.classes.find(c => {
            return globalTkbData.some(tkb => {
                if (tkb.isSystem) return false;
                if (tkb.classId && String(tkb.classId).trim() !== "") {
                    return String(tkb.classId).trim() === String(c.id).trim();
                }
                return getBaseSubjectName(tkb.mon) === getBaseSubjectName(c.mon) &&
                       tkb.ngayBatDau === c.ngayBatDau && tkb.ngayKetThuc === c.ngayKetThuc;
            });
        });

        let oldClassId = existingSyncedClass ? existingSyncedClass.id : (existingCopiedClass ? existingCopiedClass.id : "");
        let msgHtml = `Bạn có chắc chắn muốn <strong class="text-danger">HỦY</strong> lớp cũ <strong>(${oldClassId})</strong> và <strong class="text-success">CHUYỂN SANG</strong> lớp mới <strong>(${selectedClassId})</strong> không?`;
        $('#confirmSwitchMessage').html(msgHtml);

        $('#btnConfirmSwitchClassAction').off('click').on('click', function() {
            $('#confirmSwitchClassModal').modal('hide');
            showSystemSyncFullLoader(`Đang chuyển sang lớp ${selectedClassId}...`);

            if (existingSyncedClass) {
                userRegisteredCourseIds = userRegisteredCourseIds.filter(id => String(id).trim() !== String(existingSyncedClass.id).trim());
                if (!userRegisteredCourseIds.includes(String(selectedClassId).trim())) {
                    userRegisteredCourseIds.push(String(selectedClassId).trim());
                }
                globalTkbData = globalTkbData.filter(tkb => !(tkb.isSystem && String(tkb.classId).trim() === String(existingSyncedClass.id).trim()));

                postToGAS({ action: "saveSystemTkbSelection", mssv: currentUser.mssv, courseIds: userRegisteredCourseIds.join(',') }, function() {
                    loadThoiGianBieu();
                    loadDeadlines();
                    setTimeout(() => {
                        refreshSystemModalViews(true);
                        hideSystemSyncFullLoader();
                        alert("Đã chuyển nhóm thành công!");
                    }, 500);
                }, function() {
                    hideSystemSyncFullLoader();
                    alert("Lỗi kết nối máy chủ!");
                });
            } else if (existingCopiedClass) {
                let indicesToDelete = [];
                globalTkbData.forEach(tkb => {
                    if (!tkb.isSystem) {
                        let hasValidClassId = tkb.classId && String(tkb.classId).trim() !== "";
                        let isTarget = hasValidClassId
                            ? (String(tkb.classId).trim() === String(oldClassId).trim())
                            : (getBaseSubjectName(tkb.mon) === getBaseSubjectName(subject.displayName) &&
                               tkb.ngayBatDau === existingCopiedClass.ngayBatDau && tkb.ngayKetThuc === existingCopiedClass.ngayKetThuc);

                        if (isTarget && tkb.sheetRowIndex && String(tkb.sheetRowIndex).indexOf("TEMP_") === -1) {
                            indicesToDelete.push(tkb.sheetRowIndex);
                        }
                    }
                });

                let copyNewClassFunc = function() {
                    let coursesToCopyRaw = globalSystemCourses.filter(c => String(c.id).trim() === String(selectedClassId).trim());
                    if (coursesToCopyRaw.length === 0) { hideSystemSyncFullLoader(); return; }

                    let coursesToCopy = coursesToCopyRaw.map(newCourseObj => {
                        let isVle = (newCourseObj.hinhThuc || '').toUpperCase().includes('VLE');
                        let baseHinhThuc = newCourseObj.hinhThuc || (isVle ? "VLE" : "");
                        let cleanHinhThuc = baseHinhThuc.replace(/#[a-zA-Z0-9_]+/g, '').trim();
                        return {
                            id: newCourseObj.id,
                            classId: newCourseObj.id,
                            mon: newCourseObj.mon,
                            thu: newCourseObj.thu || (isVle ? 99 : 2),
                            tietBd: newCourseObj.tietBd || (isVle ? 99 : 1),
                            soTiet: newCourseObj.soTiet || 1,
                            thoiGian: newCourseObj.thoiGian || (isVle ? "VLE" : ""),
                            hinhThuc: cleanHinhThuc + " #" + newCourseObj.id,
                            phong: newCourseObj.phong || (isVle ? "VLE" : ""),
                            gv: newCourseObj.gv || "",
                            color: newCourseObj.color || "#e0f2fe",
                            ngayBatDau: newCourseObj.ngayBatDau || "",
                            ngayKetThuc: newCourseObj.ngayKetThuc || "",
                            ngayNgoaiLe: newCourseObj.ngayNgoaiLe || "",
			loaiLich: detectMasterLoaiLich(newCourseObj)
                        };
                    });

                    postToGAS({ action: "copySystemTkbToPersonal", mssv: currentUser.mssv, courses: coursesToCopy }, function() {
                        $.ajax({
                            url: SCRIPT_URL + "?action=getTKBUser&mssv=" + currentUser.mssv,
                            method: "GET", dataType: "json", cache: false,
                            success: function(data) {
                                processTKBData(data);
                                loadDeadlines();
                                refreshSystemModalViews(true);
                                alert("Đã chuyển nhóm thành công!");
                            },
                            error: function() {
                                alert("Đã chuyển lớp nhưng lỗi tải lại lịch, vui lòng bấm Làm mới!");
                            },
                            complete: function() { hideSystemSyncFullLoader(); }
                        });
                    }, function() {
                        hideSystemSyncFullLoader();
                        alert("Lỗi kết nối máy chủ khi đăng ký lớp mới!");
                    });
                };

                if (indicesToDelete.length > 0) {
                    postToGAS({ action: "deleteMultipleTKBRows", rowIndices: indicesToDelete.join(','), mssv: currentUser.mssv }, copyNewClassFunc, copyNewClassFunc);
                } else {
                    copyNewClassFunc();
                }
            } else {
                hideSystemSyncFullLoader();
            }
        });

        $('#confirmSwitchClassModal').modal('show');
        return;
    }

    // CHẾ ĐỘ 2: ĐỒNG BỘ HỆ THỐNG (dự phòng)
    if (syncType === 'system') {
        showSystemSyncFullLoader(`Đang đồng bộ lớp ${selectedClassId}...`);
        let newArray = [...userRegisteredCourseIds];
        selectedIds.forEach(id => {
            let cleanId = String(id).trim();
            if (!newArray.includes(cleanId)) newArray.push(cleanId);
        });

        postToGAS({ action: "saveSystemTkbSelection", mssv: currentUser.mssv, courseIds: newArray.join(',') }, function() {
            userRegisteredCourseIds = newArray;
            loadThoiGianBieu();
            loadDeadlines();
            refreshSystemModalViews(true);
            hideSystemSyncFullLoader();
            alert("Đã đồng bộ thành công!");
        }, function() {
            hideSystemSyncFullLoader();
            alert("Lỗi kết nối máy chủ!");
        });
        return;
    }

    // CHẾ ĐỘ 3: ĐĂNG KÝ (SAO CHÉP VÀO TKB CÁ NHÂN)
    showSystemSyncFullLoader(`Đang đăng ký lớp ${selectedClassId} vào Thời khóa biểu...`);

    let coursesToCopy = globalSystemCourses.filter(c => selectedIds.includes(String(c.id))).map(c => {
        let isVle = (c.hinhThuc || '').toUpperCase().includes('VLE');
        let baseHinhThuc = c.hinhThuc || (isVle ? "VLE" : "");
        let cleanHinhThuc = baseHinhThuc.replace(/#[a-zA-Z0-9_]+/g, '').trim();
        return {
            id: c.id,
            classId: c.id,
            mon: c.mon,
            thu: c.thu || (isVle ? 99 : 2),
            tietBd: c.tietBd || (isVle ? 99 : 1),
            soTiet: c.soTiet || 1,
            thoiGian: c.thoiGian || (isVle ? "VLE" : ""),
            hinhThuc: cleanHinhThuc + " #" + c.id,
            phong: c.phong || (isVle ? "VLE" : ""),
            gv: c.gv || "",
            color: c.color || "#e0f2fe",
            ngayBatDau: c.ngayBatDau || "",
            ngayKetThuc: c.ngayKetThuc || "",
            ngayNgoaiLe: c.ngayNgoaiLe || "",
		loaiLich: detectMasterLoaiLich(c)
        };
    });

    postToGAS({ action: "copySystemTkbToPersonal", mssv: currentUser.mssv, courses: coursesToCopy }, function() {
        $.ajax({
            url: SCRIPT_URL + "?action=getTKBUser&mssv=" + currentUser.mssv,
            method: "GET", dataType: "json", cache: false,
            success: function(data) {
                processTKBData(data);
                loadDeadlines();
                // Đăng ký xong tự quay về Màn hình 1 và cập nhật bảng "Những học phần đã đồng bộ" bên dưới
                refreshSystemModalViews(true);
                alert("Đã đăng ký học phần thành công!");
            },
            error: function() {
                alert("Đã đăng ký nhưng lỗi tải lại lịch, vui lòng bấm Làm mới!");
            },
            complete: function() { hideSystemSyncFullLoader(); }
        });
    }, function() {
        hideSystemSyncFullLoader();
        alert("Lỗi kết nối máy chủ!");
    });
};

// 17. HỦY ĐỒNG BỘ HỆ THỐNG (TỪ BẢNG BÊN DƯỚI)
window.cancelSystemSyncDirect = function(courseId, event) {
    if (event) event.stopPropagation();

    $('#confirmCancelSyncMessage').html(`Bạn có chắc muốn <strong class="text-danger">HỦY ĐỒNG BỘ</strong> toàn bộ các buổi học của lớp <strong>(${courseId})</strong> khỏi Thời khóa biểu không?`);

    $('#btnConfirmCancelSyncAction').off('click').on('click', function() {
        $('#confirmCancelSyncModal').modal('hide');
        showSystemSyncFullLoader(`Đang hủy đồng bộ lớp ${courseId}...`);

        userRegisteredCourseIds = userRegisteredCourseIds.filter(id => id !== courseId);

        postToGAS({ action: "saveSystemTkbSelection", mssv: currentUser.mssv, courseIds: userRegisteredCourseIds.join(',') }, function() {
            loadThoiGianBieu();
            loadDeadlines();
            refreshSystemModalViews(false);
            hideSystemSyncFullLoader();
            alert("Đã hủy đồng bộ học phần!");
        }, function() {
            hideSystemSyncFullLoader();
            alert("Lỗi kết nối máy chủ!");
        });
    });

    $('#confirmCancelSyncModal').modal('show');
};

// 18. HỦY ĐĂNG KÝ CÁ NHÂN (TỪ BẢNG BÊN DƯỚI)
window.cancelPersonalCopyDirect = function(rowIndicesStr, courseDisplayName, event) {
    if (event) event.stopPropagation();

    let indicesToDelete = [];
    if (rowIndicesStr) {
        indicesToDelete = String(rowIndicesStr)
            .split(',')
            .map(i => i.trim())
            .filter(i => i !== "" && i.indexOf("TEMP_") === -1);
    }

    if (indicesToDelete.length === 0) {
        alert("Dữ liệu đang được đồng bộ, vui lòng tải lại trang (F5) và thử lại!");
        return;
    }

    let displayName = courseDisplayName || "học phần này";
    $('#confirmCancelSyncMessage').html(`Bạn có chắc muốn <strong class="text-danger">HỦY ĐĂNG KÝ</strong> toàn bộ các buổi học của môn <strong>${displayName}</strong> không?`);

    $('#btnConfirmCancelSyncAction').off('click').on('click', function() {
        $('#confirmCancelSyncModal').modal('hide');
        showSystemSyncFullLoader(`Đang hủy môn ${displayName} khỏi Thời khóa biểu...`);

        postToGAS({
            action: "deleteMultipleTKBRows",
            rowIndices: indicesToDelete.join(','),
            mssv: currentUser.mssv
        }, function() {
            $.ajax({
                url: SCRIPT_URL + "?action=getTKBUser&mssv=" + currentUser.mssv,
                method: "GET", dataType: "json", cache: false,
                success: function(data) {
                    processTKBData(data);
                    loadDeadlines();
                    refreshSystemModalViews(false);
                    alert("Đã hủy đăng ký học phần thành công!");
                },
                error: function() {
                    alert("Đã xóa nhưng lỗi tải lại lịch, vui lòng bấm Làm mới!");
                },
                complete: function() { hideSystemSyncFullLoader(); }
            });
        }, function() {
            hideSystemSyncFullLoader();
            alert("Lỗi kết nối máy chủ khi hủy!");
        });
    });

    $('#confirmCancelSyncModal').modal('show');
};

// 19. Kiểm tra khác cơ sở trong cùng 1 buổi
function checkDifferentCampusInSession(newClassObj, subjectDisplayName) {
    let newCampus = normalizeCampusName(newClassObj.hinhThuc);
    if (!newCampus) return [];

    let newThu = parseInt(newClassObj.thu, 10);
    let newSession = getSessionByTiet(newClassObj.tietBd);
    if (!newThu || !newSession) return [];

    let newStartDate = parseDateString(newClassObj.ngayBatDau);
    let newEndDate = parseDateString(newClassObj.ngayKetThuc);

    let conflicts = [];
    globalTkbData.forEach(existingCourse => {
        if (subjectDisplayName && getBaseSubjectName(existingCourse.mon) === getBaseSubjectName(subjectDisplayName)) return;
        if (parseInt(existingCourse.thu, 10) !== newThu) return;

        let existingSession = getSessionByTiet(existingCourse.tietBd);
        if (existingSession !== newSession) return;

        let existingCampus = normalizeCampusName(existingCourse.hinhThuc);
        if (!existingCampus || existingCampus === newCampus) return;

        let isDateOverlap = true;
        if (newStartDate && newEndDate && existingCourse.ngayBatDau && existingCourse.ngayKetThuc) {
            let exStartDate = parseDateString(existingCourse.ngayBatDau);
            let exEndDate = parseDateString(existingCourse.ngayKetThuc);
            if (exStartDate && exEndDate) {
                isDateOverlap = (newStartDate <= exEndDate && newEndDate >= exStartDate);
            }
        }

        if (isDateOverlap) {
            let thuText = newThu === 8 ? "Chủ nhật" : "Thứ " + newThu;
            let label = `<strong>${existingCourse.mon}</strong> (${thuText} - Buổi ${newSession}: <b>${existingCampus}</b> khác với <b>${newCampus}</b>)`;
            if (!conflicts.includes(label)) conflicts.push(label);
        }
    });

    return conflicts;
}