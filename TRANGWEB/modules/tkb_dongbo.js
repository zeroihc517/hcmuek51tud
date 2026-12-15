// =========================================================================
// TRANGWEB/modules/tkb_dongbo.js — ĐỒNG BỘ HỌC PHẦN HỆ THỐNG (MASTER TKB) & KIỂM TRA TRÙNG LỊCH
// =========================================================================

let globalSystemCourses = [];

let userRegisteredCourseIds = [];

let groupedSystemCourses = {};

let currentSysSubjectKey = "";

let currentSysRegMode = "theo_ke_hoach"; // Mặc định: Đăng ký theo kế hoạch

// 1. Phân loại học phần vào 1 trong 3 tab: 'gdqp_an' | 'ngoai_ke_hoach' | 'theo_ke_hoach'
function getCourseRegCategory(course) {
    let loai = String(course.loaiDK || "").trim().toLowerCase();
    let ghiChu = String(course.ghiChu || "").trim().toLowerCase();
    let maHP = String(course.id || "").trim().toUpperCase();
    let tenMon = String(course.mon || "").trim().toLowerCase();

    // Ưu tiên nhận diện GDQP-AN
    if (
        loai.includes("gdqp") || loai.includes("quốc phòng") || loai.includes("quoc phong") ||
        ghiChu.includes("[gdqp]") ||
        maHP.includes("MILI") ||
        tenMon.includes("quốc phòng") || tenMon.includes("quân sự") || tenMon.includes("chiến đấu bộ binh")
    ) {
        return "gdqp_an";
    }

    // Nhận diện Ngoài kế hoạch
   // Nhận diện Ngoài kế hoạch
    if (
        loai.includes("nkh") || loai.includes("ngoài") || loai.includes("ngoai") ||
        ghiChu.includes("[nkh]") || ghiChu.includes("ngoài kế hoạch")
    ) {
        return "ngoai_ke_hoach";
    }

    // Mặc định: Theo kế hoạch
    return "theo_ke_hoach";
}

// 2. Kiểm tra môn học (trong tab Theo kế hoạch) là Tự chọn hay Bắt buộc
function isSubjectElective(classes) {
    // Ưu tiên kiểm tra ghi chú ở Cột Q (loaiDK) hoặc Cột P (ghiChu)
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

    // Nếu Cột Q để trống -> Tự động tra trong SYSTEM_COURSE_DATABASE (main.js)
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

    return false; // Mặc định là Bắt buộc
}

// 3. Chuyển đổi qua lại giữa các nút Radio
window.onChangeSysRegMode = function(mode) {
    currentSysRegMode = mode;

    $('#lblRegModeKH').toggleClass('active', mode === 'theo_ke_hoach');
    $('#lblRegModeNKH').toggleClass('active', mode === 'ngoai_ke_hoach');
    $('#lblRegModeGDQP').toggleClass('active', mode === 'gdqp_an');

    if (mode === 'theo_ke_hoach') {
        $('#sysRegSectionTitle').html('<i class="fa-solid fa-calendar-check me-2"></i>Đăng ký theo kế hoạch');
    } else if (mode === 'ngoai_ke_hoach') {
        $('#sysRegSectionTitle').html('<i class="fa-solid fa-layer-group me-2 text-warning"></i>Đăng ký ngoài kế hoạch');
    } else {
        $('#sysRegSectionTitle').html('<i class="fa-solid fa-shield-halved me-2 text-success"></i>Giáo dục Quốc phòng - An ninh (GDQP-AN)');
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

function openSystemTkbModal() {
    if (typeof updateTkbDetailedView === 'function') updateTkbDetailedView("Đồng bộ học phần");

    $('#sysScreen2').addClass('d-none');
    $('#sysFooterActions').addClass('d-none');
    $('#sysScreen1').removeClass('d-none');
    $('#sysSearchCourseInput').val('');

    currentSysRegMode = 'theo_ke_hoach';
    $('#regModeKeHoach').prop('checked', true);
    $('#lblRegModeKH').addClass('active');
    $('#lblRegModeNKH, #lblRegModeGDQP').removeClass('active');
    $('#sysRegSectionTitle').html('<i class="fa-solid fa-calendar-check me-2"></i>Đăng ký theo kế hoạch');

    $('#systemTkbModal').modal('show');
    $('#systemSubjectsContainer').html('<tr><td colspan="3" class="text-center text-muted py-4"><i class="fa-solid fa-spinner fa-spin fs-3 mb-2"></i><br>Đang tải danh sách học phần...</td></tr>');
    
    $.ajax({
        url: SCRIPT_URL + "?action=getSystemTKBList&mssv=" + currentUser.mssv,
        method: "GET", 
        dataType: "json",
        success: function(data) {
            globalSystemCourses = data.allCourses || [];
            userRegisteredCourseIds = (data.registeredIds || []).map(id => String(id).trim());
            
            buildSystemFilters();

            let currentMainNH = $('#namHocSelect').val();
            let currentMainHK = $('#hocKySelect').val();
            
            if (currentMainNH) $('#sysNamHocFilter').val(currentMainNH);
            if (currentMainHK) $('#sysHocKyFilter').val(currentMainHK);

            renderSystemCoursesList();
        },
        error: function() {
            $('#systemSubjectsContainer').html('<tr><td colspan="3"><div class="alert alert-danger m-0 text-center">Lỗi khi tải dữ liệu hệ thống! Vui lòng thử lại sau.</div></td></tr>');
        }
    });
}

// 4. Hàm Render Màn hình 1 (Tự ẩn/hiện GDQP-AN + Tách Bắt buộc & Tự chọn)
function renderSystemCoursesList() {
    let container = $('#systemSubjectsContainer');
    let filterNH = $('#sysNamHocFilter').val(); 
    let filterHK = $('#sysHocKyFilter').val();
    let keyword = ($('#sysSearchCourseInput').val() || "").trim().toLowerCase();
    
    // Lọc theo Năm học & Học kỳ trước để biết kỳ này có GDQP-AN không
    let semesterFiltered = globalSystemCourses.filter(c => {
        let matchNH = filterNH === "" || c.namHoc === filterNH;
        let matchHK = filterHK === "" || c.hocKy === filterHK;
        return matchNH && matchHK;
    });

    // Tự động ẩn/hiện ô GDQP-AN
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
            $('#sysRegSectionTitle').html('<i class="fa-solid fa-calendar-check me-2"></i>Đăng ký theo kế hoạch');
        }
    }

    // Lọc tiếp theo từ khóa tìm kiếm
    let baseFiltered = semesterFiltered.filter(c => {
        return keyword === "" || 
               String(c.mon || "").toLowerCase().includes(keyword) || 
               String(c.id || "").toLowerCase().includes(keyword);
    });

    // Đếm số môn cho từng Badge
    let setKH = new Set();
    let setNKH = new Set();
    let setGDQP = new Set();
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

    // Lọc đúng danh sách của tab Radio đang chọn
    let filteredCourses = baseFiltered.filter(c => getCourseRegCategory(c) === currentSysRegMode);

    if (filteredCourses.length === 0) {
        let emptyMap = {
            'theo_ke_hoach': 'Không có học phần nào thuộc diện <b>Đăng ký theo kế hoạch</b>.',
            'ngoai_ke_hoach': 'Không có học phần nào thuộc diện <b>Đăng ký ngoài kế hoạch</b>.',
            'gdqp_an': 'Không có học phần nào thuộc diện <b>GDQP-AN</b>.'
        };
        container.html(`<tr><td colspan="3" class="text-center text-muted py-5"><i class="fa-regular fa-folder-open fs-2 mb-2"></i><br>${emptyMap[currentSysRegMode]}</td></tr>`);
        return;
    }

    // Gom các ca học cùng Mã lớp HP
    let mergedClasses = {};
  filteredCourses.forEach(course => {
        let rawHt = course.hinhThuc || "";
        let extractedUrl = checkAndExtractUrl(rawHt);
        let cleanHt = extractedUrl ? rawHt.replace(extractedUrl, '').trim() : rawHt.trim();
        let cleanGhiChu = String(course.ghiChu || "").replace(/\[(nkh|gdqp|tc)\]/ig, "").trim();

        // Tách danh sách ngày ngoại lệ của dòng hiện tại
        let rowExceptions = String(course.ngayNgoaiLe || "")
            .split(',')
            .map(d => d.trim())
            .filter(Boolean);

        if (!mergedClasses[course.id]) {
            mergedClasses[course.id] = {
                id: course.id, mon: course.mon, gv: course.gv,
                phongList: [], thoiGianList: [], rawSchedules: [], hinhThucList: [], 
                thoiGianPhongList: [],
                hinhThuc: "", ngayBatDau: course.ngayBatDau, ngayKetThuc: course.ngayKetThuc,
                ngayNgoaiLeList: [...rowExceptions],
                ngayNgoaiLe: "",
                ghiChuList: cleanGhiChu ? [cleanGhiChu] : [],
                ghiChu: cleanGhiChu,
                loaiDK: course.loaiDK || "",
                totalPeriods: 0 // <--- THÊM DÒNG NÀY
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

            // Gộp thêm ngày ngoại lệ của các ca/giai đoạn sau (tránh trùng)
            rowExceptions.forEach(d => {
                if (!mergedClasses[course.id].ngayNgoaiLeList.includes(d)) {
                    mergedClasses[course.id].ngayNgoaiLeList.push(d);
                }
            });

            // Gộp thêm ghi chú nếu có
            if (cleanGhiChu && !mergedClasses[course.id].ghiChuList.includes(cleanGhiChu)) {
                mergedClasses[course.id].ghiChuList.push(cleanGhiChu);
            }
        }

        let timeStr = (!course.thu || !course.tietBd || isNaN(course.tietBd)) 
            ? "VLE" 
            : `Thứ ${course.thu} (Tiết ${course.tietBd}-${course.tietBd + course.soTiet - 1})`;

        let isVle = (!course.thu || !course.tietBd || isNaN(course.tietBd));
        const thuNameMap = {
            2: "Thứ Hai", 3: "Thứ Ba", 4: "Thứ Tư",
            5: "Thứ Năm", 6: "Thứ Sáu", 7: "Thứ Bảy", 8: "Chủ Nhật"
        };

        let dateRangeStr = "";
        if (course.ngayBatDau && course.ngayKetThuc) {
            dateRangeStr = (course.ngayBatDau === course.ngayKetThuc)
                ? `(${course.ngayBatDau})`
                : `(${course.ngayBatDau} -> ${course.ngayKetThuc})`;
        } else if (course.ngayBatDau) {
            dateRangeStr = `(${course.ngayBatDau})`;
        }

        let timeRoomStr = "";
        if (isVle) {
            let vleParts = ["VLE", course.phong, cleanHt]
                .map(x => String(x || "").trim())
                .filter((x, idx, arr) => x && arr.indexOf(x) === idx);
            timeRoomStr = dateRangeStr
                ? `<div><span style="color: #0f172a; font-weight: 700;">${vleParts.join(', ')}</span><br><span style="color: #0f4c81; font-size: 13.5px; font-weight: 600;">${dateRangeStr}</span></div>`
                : `<div><span style="color: #0f172a; font-weight: 700;">${vleParts.join(', ')}</span></div>`;
        } else {
            let thuNum = parseInt(course.thu, 10);
            let thuStr = thuNameMap[thuNum] || `Thứ ${course.thu}`;
            let tietEnd = parseInt(course.tietBd, 10) + parseInt(course.soTiet || 1, 10) - 1;
            let tietStr = `Tiết(${course.tietBd} - ${tietEnd})`;
            let phongStr = String(course.phong || "").trim();
            let coSoStr = cleanHt;

            let mainLine = [thuStr, tietStr, phongStr, coSoStr].filter(Boolean).join(', ');
            timeRoomStr = dateRangeStr
                ? `<div><span style="color: #0f172a; font-weight: 700;">${mainLine}</span><br><span style="color: #0f4c81; font-size: 13.5px; font-weight: 600;">${dateRangeStr}</span></div>`
                : `<div><span style="color: #0f172a; font-weight: 700;">${mainLine}</span></div>`;
        }
// Cộng dồn tổng số tiết thực học (trừ VLE và trừ ngày ngoại lệ)
        if (!isVle && !cleanHt.toUpperCase().includes('VLE')) {
            let sDate = parseDateString(course.ngayBatDau);
            let eDate = parseDateString(course.ngayKetThuc) || sDate;
            let thuNum = parseInt(course.thu, 10);
            let soTiet = parseInt(course.soTiet || 1, 10);

            if (sDate && eDate && thuNum >= 2 && thuNum <= 8) {
                let targetDay = (thuNum === 8) ? 0 : (thuNum - 1);
                let cur = new Date(sDate);
                let sessionCount = 0;

                while (cur <= eDate) {
                    if (cur.getDay() === targetDay) {
                        let dStr = formatDateDDMMYYYY(cur);
                        if (!rowExceptions.includes(dStr)) {
                            sessionCount++;
                        }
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
        if (!mergedClasses[course.id].phongList.includes(course.phong)) mergedClasses[course.id].phongList.push(course.phong);
        if (!mergedClasses[course.id].thoiGianPhongList.includes(timeRoomStr)) {
            mergedClasses[course.id].thoiGianPhongList.push(timeRoomStr);
        }
    });

    for (let id in mergedClasses) {
        let classObj = mergedClasses[id];
        let htList = classObj.hinhThucList;
        let hasNonVle = htList.some(ht => !ht.toUpperCase().includes('VLE'));
        if (hasNonVle) htList = htList.filter(ht => !ht.toUpperCase().includes('VLE'));
        classObj.hinhThuc = htList.join('<br>');

        // Sắp xếp và ghép toàn bộ ngày ngoại lệ + ghi chú
        classObj.ngayNgoaiLeList.sort((a, b) => {
            let dA = parseDateString(a), dB = parseDateString(b);
            return (dA ? dA.getTime() : 0) - (dB ? dB.getTime() : 0);
        });
        classObj.ngayNgoaiLe = classObj.ngayNgoaiLeList.join(', ');
        classObj.ghiChu = classObj.ghiChuList.join(' | ');
    }

    // Gom các lớp cùng Tên môn học
    groupedSystemCourses = {};
    for (let id in mergedClasses) {
        let c = mergedClasses[id];
        let subjectName = getBaseSubjectName(c.mon); 
        if (!groupedSystemCourses[subjectName]) {
            groupedSystemCourses[subjectName] = { displayName: c.mon, classes: [] };
        }
        groupedSystemCourses[subjectName].classes.push(c);
    }

    let globalClaimedTkbRows = [];

    // Hàm tạo HTML cho từng dòng môn học
    const buildSubjectRowHtml = (key, borderAccent) => {
        let subject = groupedSystemCourses[key];
        let syncedCount = 0; 
        let copiedCount = 0;

        subject.classes.forEach(c => {
            let cleanClassId = String(c.id).trim();
            if (userRegisteredCourseIds.some(id => String(id).trim() === cleanClassId)) {
                syncedCount++;
            } else {
                let isCopied = globalTkbData.some(tkb => {
                    if (tkb.isSystem) return false;
                    let hasValidClassId = tkb.classId && String(tkb.classId).trim() !== "";
                    if (hasValidClassId) {
                        if (String(tkb.classId).trim() === cleanClassId) {
                            if (!globalClaimedTkbRows.includes(tkb.sheetRowIndex)) {
                                globalClaimedTkbRows.push(tkb.sheetRowIndex);
                                return true;
                            }
                        }
                        return false;
                    } else {
                        if (getBaseSubjectName(tkb.mon) === getBaseSubjectName(c.mon)) {
                            return c.rawSchedules.some(sch => {
                                let isVle = (c.hinhThuc || '').toUpperCase().includes('VLE');
                                let matchTime = isVle || (tkb.thu == sch.thu && tkb.tietBd == sch.tietBd && tkb.soTiet == sch.soTiet);
                                let matchDate = (tkb.ngayBatDau === c.ngayBatDau) && (tkb.ngayKetThuc === c.ngayKetThuc);
                                let matchGv = true;
                                let tkbGv = String(tkb.gv || "").replace(/-/g, '').trim().toLowerCase();
                                let cGv = String(c.gv || "").replace(/-/g, '').trim().toLowerCase();
                                if (cGv !== "" && tkbGv !== "" && cGv !== tkbGv) matchGv = false;
                                if (matchTime && matchDate && matchGv) {
                                    if (!globalClaimedTkbRows.includes(tkb.sheetRowIndex)) {
                                        globalClaimedTkbRows.push(tkb.sheetRowIndex);
                                        return true;
                                    }
                                }
                                return false;
                            });
                        }
                        return false;
                    }
                });
                if (isCopied) copiedCount++;
            }
        });

        let badgeHtml = '';
        if (syncedCount > 0) badgeHtml += `<span class="badge bg-primary ms-2" title="Đã đồng bộ"><i class="fa-solid fa-link"></i> ${syncedCount}</span>`;
        if (copiedCount > 0) badgeHtml += `<span class="badge bg-success ms-2" title="Đã sao chép"><i class="fa-solid fa-copy"></i> ${copiedCount}</span>`;

        return `
        <tr style="cursor: pointer; transition: background 0.2s;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background=''" onclick="openSubjectDetail('${key}')">
            <td class="text-start fw-bold text-primary align-middle" style="font-size: 15.5px; border-left: 4px solid ${borderAccent};">
                <i class="fa-solid fa-folder-open me-2 text-warning"></i> ${subject.displayName} ${badgeHtml}
            </td>
            <td class="text-center align-middle"><span class="badge bg-secondary" style="font-size: 13.5px;">${subject.classes.length} lớp</span></td>
            <td class="text-center align-middle"><button class="btn btn-sm btn-light border text-primary fw-bold">Xem lớp <i class="fa-solid fa-chevron-right ms-1"></i></button></td>
        </tr>`;
    };

    let html = '';

    // Nếu đang ở tab "Đăng ký theo kế hoạch" -> Tách 2 nhóm: Bắt buộc & Tự chọn
   if (currentSysRegMode === 'theo_ke_hoach' || currentSysRegMode === 'ngoai_ke_hoach') {
        let batBuocKeys = [];
        let tuChonKeys = [];

        for (let key in groupedSystemCourses) {
            if (isSubjectElective(groupedSystemCourses[key].classes)) {
                tuChonKeys.push(key);
            } else {
                batBuocKeys.push(key);
            }
        }

        let bbBorder = currentSysRegMode === 'theo_ke_hoach' ? '#0f4c81' : '#f59e0b';
        let tcBorder = currentSysRegMode === 'theo_ke_hoach' ? '#0ea5e9' : '#fb923c';

        if (batBuocKeys.length > 0) {
            html += `
            <tr class="sys-subgroup-row sys-subgroup-bb">
                <td colspan="3" class="text-start fw-bold py-2 px-3">
                    <i class="fa-solid fa-bookmark me-2"></i>Bắt buộc <span class="badge rounded-pill bg-primary ms-1">${batBuocKeys.length} môn</span>
                </td>
            </tr>`;
            batBuocKeys.forEach(key => { html += buildSubjectRowHtml(key, bbBorder); });
        }

        if (tuChonKeys.length > 0) {
            html += `
            <tr class="sys-subgroup-row sys-subgroup-tc">
                <td colspan="3" class="text-start fw-bold py-2 px-3">
                    <i class="fa-solid fa-list-check me-2"></i>Tự chọn <span class="badge rounded-pill bg-info text-dark ms-1">${tuChonKeys.length} môn</span>
                </td>
            </tr>`;
            tuChonKeys.forEach(key => { html += buildSubjectRowHtml(key, tcBorder); });
        }
    } else {
        // Tab GDQP-AN -> Hiện bình thường
        for (let key in groupedSystemCourses) {
            html += buildSubjectRowHtml(key, '#16a34a');
        }
    }
    
    container.html(html);
}

window.openSubjectDetail = function(subjectKey) {
    currentSysSubjectKey = subjectKey;
    let subject = groupedSystemCourses[subjectKey];
    $('#sysDetailSubjectName').html(`<i class="fa-solid fa-book-open me-2"></i> ${subject.displayName}`);
    
    let html = '';
    let localClaimedTkbRows = []; // BẢN VÁ: Tránh trùng lặp trong nội bộ Detail
    
    subject.classes.forEach(c => {
        let cleanClassId = String(c.id).trim();
        let isSynced = userRegisteredCourseIds.some(id => String(id).trim() === cleanClassId);
        
        let copiedRowIndices = [];
        c.rawSchedules.forEach(sch => {
            globalTkbData.forEach(tkb => {
                if (!tkb.isSystem) {
                    let hasValidClassId = tkb.classId && String(tkb.classId).trim() !== "";
                    
                    if (hasValidClassId) {
                        if (String(tkb.classId).trim() === cleanClassId) {
                            if (!copiedRowIndices.includes(tkb.sheetRowIndex) && !localClaimedTkbRows.includes(tkb.sheetRowIndex)) {
                                copiedRowIndices.push(tkb.sheetRowIndex);
                                localClaimedTkbRows.push(tkb.sheetRowIndex);
                            }
                        }
                    } else {
                        if (getBaseSubjectName(tkb.mon) === getBaseSubjectName(c.mon)) {
                            let isVle = (c.hinhThuc || '').toUpperCase().includes('VLE');
                            let matchTime = isVle || (tkb.thu == sch.thu && tkb.tietBd == sch.tietBd && tkb.soTiet == sch.soTiet);
                            let matchDate = (tkb.ngayBatDau === c.ngayBatDau) && (tkb.ngayKetThuc === c.ngayKetThuc);
                            
                            // BẢN VÁ
                            let matchGv = true;
                            let tkbGv = String(tkb.gv || "").replace(/-/g, '').trim().toLowerCase();
                            let cGv = String(c.gv || "").replace(/-/g, '').trim().toLowerCase();
                            if (cGv !== "" && tkbGv !== "" && cGv !== tkbGv) matchGv = false;
                            
                            if (matchTime && matchDate && matchGv) {
                                if (!copiedRowIndices.includes(tkb.sheetRowIndex) && !localClaimedTkbRows.includes(tkb.sheetRowIndex)) {
                                    copiedRowIndices.push(tkb.sheetRowIndex);
                                    localClaimedTkbRows.push(tkb.sheetRowIndex);
                                }
                            }
                        }
                    }
                }
            });
        });

        let isCopied = !isSynced && (copiedRowIndices.length > 0);
        let rowBg = (isSynced || isCopied) ? "background-color: #f8fafc;" : "background-color: #ffffff;";
       let dateDisplay = (c.ngayBatDau && c.ngayKetThuc) ? `<span style="font-weight: 500; color: #1e293b;">Từ ${c.ngayBatDau}</span><br>đến <span style="font-weight: 500; color: #1e293b;">${c.ngayKetThuc}</span>` : '-';
// --- XỬ LÝ NỘI DUNG CỘT GHI CHÚ ---
        let ghiChuParts = [];
        if (c.ngayNgoaiLe && c.ngayNgoaiLe.trim() !== "") {
            ghiChuParts.push(`<span class="text-danger fw-bold"><i class="fa-solid fa-calendar-xmark me-1"></i>Nghỉ: ${c.ngayNgoaiLe}</span>`);
        }
        if (c.ghiChu && c.ghiChu.trim() !== "") {
            ghiChuParts.push(`<span class="text-muted small">${c.ghiChu}</span>`);
        }
        let ghiChuDisplay = ghiChuParts.length > 0 ? ghiChuParts.join('<br>') : '-';
        let checkboxHtml = '';
        let statusHtml = '';

        if (isSynced) {
            checkboxHtml = `<i class="fa-solid fa-check text-primary fs-5"></i>`;
            statusHtml = `
                <span class="badge bg-primary mb-2 w-100 py-2"><i class="fa-solid fa-link"></i> Đã đồng bộ</span>
                <button class="btn btn-sm btn-outline-danger fw-bold w-100 shadow-sm" onclick="cancelSystemSyncDirect('${c.id}', event)"><i class="fa-solid fa-trash me-1"></i> Hủy</button>
            `;
        } else if (isCopied) {
            checkboxHtml = `<i class="fa-solid fa-check text-success fs-5"></i>`;
            statusHtml = `
                <span class="badge bg-success mb-2 w-100 py-2"><i class="fa-solid fa-copy"></i> Đã sao chép</span>
                <button class="btn btn-sm btn-outline-danger fw-bold w-100 shadow-sm" onclick="cancelPersonalCopyDirect('${copiedRowIndices.join(',')}', event)"><i class="fa-solid fa-trash me-1"></i> Hủy</button>
            `;
        } else {
            checkboxHtml = `<input class="form-check-input system-course-checkbox shadow-sm border-secondary" type="checkbox" value="${c.id}" style="width: 22px; height: 22px; cursor: pointer;" onclick="handleSelectClass('${c.id}', '${subjectKey}', event)">`;
            statusHtml = `<span class="text-muted small">Chưa đăng ký</span>`;
        }

      html += `
        <tr style="cursor: pointer; ${rowBg}" onclick="handleRowClick('${c.id}', '${subjectKey}', ${isSynced}, ${isCopied}, event)">
            <td class="text-center align-middle">${checkboxHtml}</td>
            <td class="text-center fw-bold text-secondary align-middle">${c.id}</td>
            <td class="text-center align-middle">${c.hinhThuc || '-'}</td>
            
            <!-- HIỂN THỊ ĐẦY ĐỦ TỪNG CA / GIAI ĐOẠN HỌC -->
            <td class="text-start align-middle" style="min-width: 280px;">
                <div style="font-size: 15px; color: #0f172a; line-height: 1.55;">
                    ${c.thoiGianPhongList.join('<hr class="my-2 border-secondary-subtle">')}
                </div>
            </td>
            
            <td class="text-center text-warning-emphasis fw-bold align-middle">${c.gv || '-'}</td>
            <td class="text-center align-middle" style="font-size: 14.5px;">${dateDisplay}</td>
            <td class="text-center align-middle">
                <span class="badge bg-primary-subtle text-primary border border-primary-subtle fw-bold" style="font-size: 13.5px;">
                    ${c.totalPeriods > 0 ? c.totalPeriods + ' tiết' : '-'}
                </span>
            </td>
            <td class="text-center align-middle" style="font-size: 13px;">${ghiChuDisplay}</td>
            <td class="text-center align-middle">${statusHtml}</td>
        </tr>
        `;

    });

    $('#systemClassesContainer').html(html);
    
    $('#sysScreen1').addClass('d-none');
    $('#sysScreen2').removeClass('d-none');
    $('#sysFooterActions').removeClass('d-none');
    
    updateFooterActionButtons(subjectKey);
};

// 2. XỬ LÝ CLICK VÀO DÒNG ĐỂ TÍCH CHỌN LỚP
window.handleRowClick = function(classId, subjectKey, isSynced, isCopied, event) {
    if (isSynced || isCopied) return;
    
    let targetCheckbox = $(`.system-course-checkbox[value="${classId}"]`);
    if (targetCheckbox.length) {
        let currentChecked = targetCheckbox.is(':checked');
        if (!currentChecked) {
            handleSelectClass(classId, subjectKey, event);
        } else {
            targetCheckbox.prop('checked', false);
            updateFooterActionButtons(subjectKey);
        }
    }
};

// BIẾN LƯU VẾT XÁC NHẬN BỎ QUA CẢNH BÁO TRÙNG
let bypassOverlapCheck = false;

// 1. LOGIC CHỌN LỚP (CÓ CẢNH BÁO TRÙNG HỌC PHẦN)
window.handleSelectClass = function(newClassId, subjectKey, event) {
    if (event) event.stopPropagation();

    let subject = groupedSystemCourses[subjectKey];
    let newCourseList = globalSystemCourses.filter(c => String(c.id).trim() === String(newClassId).trim());

    if (newCourseList.length > 0 && subject && !bypassOverlapCheck) {
        let allOverlaps = [];
        let allCampusConflicts = [];

        newCourseList.forEach(courseSlot => {
            // 1. Kiểm tra trùng tiết
            let list = checkClassOverlap(courseSlot, subject.displayName);
            list.forEach(item => {
                if (!allOverlaps.includes(item)) allOverlaps.push(item);
            });

            // 2. Kiểm tra khác cơ sở trong cùng 1 buổi
            let campusList = checkDifferentCampusInSession(courseSlot, subject.displayName);
            campusList.forEach(item => {
                if (!allCampusConflicts.includes(item)) allCampusConflicts.push(item);
            });
        });

        if (allOverlaps.length > 0 || allCampusConflicts.length > 0) {
            let msgHtml = '';

            if (allOverlaps.length > 0) {
                msgHtml += `<div>Lớp học <strong>(${newClassId})</strong> bị <b class="text-danger">trùng lịch</b> với các học phần sau:</div>`;
                msgHtml += `<ul class="text-start text-danger mt-2 mb-3 ps-3">${allOverlaps.map(x => `<li>${x}</li>`).join('')}</ul>`;
            }

            if (allCampusConflicts.length > 0) {
                msgHtml += `<div>Lớp học <strong>(${newClassId})</strong> học <b class="text-warning-emphasis">khác cơ sở trong cùng 1 buổi</b> với:</div>`;
                msgHtml += `<ul class="text-start text-warning-emphasis mt-2 mb-0 ps-3">${allCampusConflicts.map(x => `<li>${x}</li>`).join('')}</ul>`;
            }

            $('#overlapWarningMessage').html(msgHtml);

            $('#btnCancelOverlapAction').off('click').on('click', function() {
                $(`.system-course-checkbox[value="${newClassId}"]`).prop('checked', false);
                updateFooterActionButtons(subjectKey);
            });

            $('#btnForceRegisterAction').off('click').on('click', function() {
                bypassOverlapCheck = true;
                $('#overlapWarningModal').modal('hide');
                $('.system-course-checkbox').prop('checked', false);
                $(`.system-course-checkbox[value="${newClassId}"]`).prop('checked', true);
                updateFooterActionButtons(subjectKey);
                setTimeout(() => { bypassOverlapCheck = false; }, 1000);
            });

            $('#overlapWarningModal').modal('show');
            return;
        }
    }

    $('.system-course-checkbox').prop('checked', false);
    $(`.system-course-checkbox[value="${newClassId}"]`).prop('checked', true);
    updateFooterActionButtons(subjectKey);
};

// 4. HÀM CẬP NHẬT GIAO DIỆN NÚT CHÂN TRANG (TỰ ĐỔI THÀNH NÚT "CHUYỂN LỚP HỌC")
function updateFooterActionButtons(subjectKey) {
    let subject = groupedSystemCourses[subjectKey];
    if (!subject) return;

    let localClaimedTkbRows = []; // BẢN VÁ

    let existingSyncedClass = subject.classes.find(c => userRegisteredCourseIds.includes(String(c.id).trim()));
    let existingCopiedClass = subject.classes.find(c => {
        let copiedRowIndices = [];
        c.rawSchedules.forEach(sch => {
            globalTkbData.forEach(tkb => {
                if (!tkb.isSystem) {
                    let hasValidClassId = tkb.classId && String(tkb.classId).trim() !== "";
                    
                    if (hasValidClassId) {
                        if (String(tkb.classId).trim() === String(c.id).trim()) {
                            if (!copiedRowIndices.includes(tkb.sheetRowIndex) && !localClaimedTkbRows.includes(tkb.sheetRowIndex)) {
                                copiedRowIndices.push(tkb.sheetRowIndex);
                                localClaimedTkbRows.push(tkb.sheetRowIndex);
                            }
                        }
                    } else {
                        if (getBaseSubjectName(tkb.mon) === getBaseSubjectName(c.mon)) {
                            let isVle = (c.hinhThuc || '').toUpperCase().includes('VLE');
                            let matchTime = isVle || (tkb.thu == sch.thu && tkb.tietBd == sch.tietBd && tkb.soTiet == sch.soTiet);
                            let matchDate = (tkb.ngayBatDau === c.ngayBatDau) && (tkb.ngayKetThuc === c.ngayKetThuc);
                            
                            // BẢN VÁ
                            let matchGv = true;
                            let tkbGv = String(tkb.gv || "").replace(/-/g, '').trim().toLowerCase();
                            let cGv = String(c.gv || "").replace(/-/g, '').trim().toLowerCase();
                            if (cGv !== "" && tkbGv !== "" && cGv !== tkbGv) matchGv = false;
                            
                            if (matchTime && matchDate && matchGv) {
                                if (!copiedRowIndices.includes(tkb.sheetRowIndex) && !localClaimedTkbRows.includes(tkb.sheetRowIndex)) {
                                    copiedRowIndices.push(tkb.sheetRowIndex);
                                    localClaimedTkbRows.push(tkb.sheetRowIndex);
                                }
                            }
                        }
                    }
                }
            });
        });
        return copiedRowIndices.length > 0;
    });

    let existingRegisteredClass = existingSyncedClass || existingCopiedClass;
    let selectedCheckbox = $('.system-course-checkbox:checked');

    if (existingRegisteredClass && selectedCheckbox.length > 0 && selectedCheckbox.val() !== existingRegisteredClass.id) {
        let switchBtnHtml = `
            <button type="button" class="btn text-white px-4 fw-bold shadow-sm" style="background-color: #f97316;" onclick="saveSystemTkbSelection('switch_class')" id="btnSwitchClassMode">
                <i class="fa-solid fa-right-left me-2"></i> Chuyển sang lớp này
            </button>
        `;
        $('#sysFooterActions').html(switchBtnHtml);
    } else {
        let defaultBtnsHtml = `
            <button type="button" class="btn text-white px-3 fw-bold shadow-sm" style="background-color: #0f4c81;" onclick="saveSystemTkbSelection('personal')" id="btnSavePersonalTkbMode">
                <i class="fa-solid fa-copy me-1"></i> Sao chép (Cá nhân)
            </button>
            <!-- <button type="button" class="btn text-white px-3 fw-bold shadow-sm ${subject.classes.length === 1 ? '' : 'd-none'}" style="background-color: #0f4c81; border: 1px solid #ffffff;" onclick="saveSystemTkbSelection('system')" id="btnSaveSystemTkb">
                <i class="fa-solid fa-cloud-arrow-down me-1"></i> Đồng bộ (Hệ thống)
            </button> -->
        `;
        $('#sysFooterActions').html(defaultBtnsHtml);
    }
}

// HÀM QUAY TRỞ LẠI
window.backToSysScreen1 = function() {
    $('#sysScreen2').addClass('d-none');
    $('#sysScreen1').removeClass('d-none');
    $('#sysFooterActions').addClass('d-none');
    renderSystemCoursesList();
}

// HÀM KIỂM TRA TRÙNG LỊCH HỌC (LOẠI TRỪ LỚP VLE)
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

// ==========================================================
// OVERLAY LOADING TOÀN TRANG KHI ĐỒNG BỘ / SAO CHÉP / HỦY LỚP
// ==========================================================
// ==========================================================
// OVERLAY LOADING TOÀN TRANG KHI ĐỒNG BỘ / SAO CHÉP / HỦY LỚP
// ==========================================================
window.sysSyncCountdownTimer = null;

window.showSystemSyncFullLoader = function(message = "Đang xử lý dữ liệu...", startSec = 6) {
    if (!document.getElementById('sysSyncFullLoader')) {
        $('body').append(`
            <div id="sysSyncFullLoader" style="position: fixed; inset: 0; z-index: 20000; background: rgba(15, 23, 42, 0.55); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center;">
                <div class="bg-white shadow-lg text-center px-5 py-4" style="border-radius: 18px; min-width: 280px; max-width: 90vw; border-top: 4px solid #0f4c81;">
                    <div class="spinner-border mb-3" role="status" style="width: 3rem; height: 3rem; color: #0f4c81;"></div>
                    <div id="sysSyncFullLoaderMsg" class="fw-bold" style="color: #0f4c81; font-size: 16px;"></div>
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

window.saveSystemTkbSelection = function(syncType = 'system') {
    let selectedIds = []; 
    $('.system-course-checkbox:checked').each(function() { selectedIds.push($(this).val()); });
    
    if (selectedIds.length === 0) {
        alert("Vui lòng tích chọn 1 lớp để tiếp tục!");
        return;
    }

    let selectedClassId = selectedIds[0];
    let subject = groupedSystemCourses[currentSysSubjectKey];

    // ==========================================================
    // 1. CHẾ ĐỘ: CHUYỂN LỚP HỌC
    // ==========================================================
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
        let msgHtml = `Bạn có chắc chắn muốn <strong class="text-danger">HỦY</strong> đăng ký lớp cũ <strong>(${oldClassId})</strong> và <strong class="text-success">CHUYỂN SANG</strong> lớp mới <strong>(${selectedClassId})</strong> không?`;
        $('#confirmSwitchMessage').html(msgHtml);

        $('#btnConfirmSwitchClassAction').off('click').on('click', function() {
            $('#confirmSwitchClassModal').modal('hide');
            showSystemSyncFullLoader(`Đang chuyển sang lớp ${selectedClassId}...`);

            let btn = $('#btnSwitchClassMode');
            if (btn.length) btn.prop('disabled', true);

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
                        openSubjectDetail(currentSysSubjectKey);
                        hideSystemSyncFullLoader();
                        alert("Đã chuyển lớp thành công (Trạng thái: Đã đồng bộ)!");
                    }, 500);
                }, function() {
                    hideSystemSyncFullLoader();
                    alert("Lỗi kết nối máy chủ!");
                    openSubjectDetail(currentSysSubjectKey);
                });
                
            } else if (existingCopiedClass) {
                let indicesToDelete = [];
                globalTkbData.forEach(tkb => {
                    if (!tkb.isSystem) {
                        let hasValidClassId = tkb.classId && String(tkb.classId).trim() !== "";
                        let isTarget = false;
                        
                        if (hasValidClassId) {
                            isTarget = (String(tkb.classId).trim() === String(oldClassId).trim());
                        } else {
                            let matchName = getBaseSubjectName(tkb.mon) === getBaseSubjectName(subject.displayName);
                            let matchDate = (tkb.ngayBatDau === existingCopiedClass.ngayBatDau) && (tkb.ngayKetThuc === existingCopiedClass.ngayKetThuc);
                            isTarget = matchName && matchDate;
                        }

                        if (isTarget && tkb.sheetRowIndex && String(tkb.sheetRowIndex).indexOf("TEMP_") === -1) {
                            indicesToDelete.push(tkb.sheetRowIndex);
                        }
                    }
                });

                let copyNewClassFunc = function() {
                    let coursesToCopyRaw = globalSystemCourses.filter(c => String(c.id).trim() === String(selectedClassId).trim());
                    if (coursesToCopyRaw.length > 0) {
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
                                ngayNgoaiLe: newCourseObj.ngayNgoaiLe || ""
                            };
                        });

                        postToGAS({ action: "copySystemTkbToPersonal", mssv: currentUser.mssv, courses: coursesToCopy }, function() {
                            $.ajax({
                                url: SCRIPT_URL + "?action=getTKBUser&mssv=" + currentUser.mssv,
                                method: "GET", dataType: "json", cache: false,
                                success: function(data) {
                                    processTKBData(data);
                                    loadDeadlines();
                                    openSubjectDetail(currentSysSubjectKey);
                                    alert("Đã chuyển lớp thành công (Trạng thái: Đã sao chép)!");
                                },
                                error: function() {
                                    alert("Đã chuyển lớp nhưng lỗi tải lại lịch, vui lòng bấm Làm mới!");
                                },
                                complete: function() {
                                    hideSystemSyncFullLoader();
                                }
                            });
                        }, function() {
                            hideSystemSyncFullLoader();
                            alert("Lỗi kết nối máy chủ khi đăng ký lớp mới!");
                            openSubjectDetail(currentSysSubjectKey);
                        });
                    } else {
                        hideSystemSyncFullLoader();
                    }
                };

                if (indicesToDelete.length > 0) {
                    postToGAS({ action: "deleteMultipleTKBRows", rowIndices: indicesToDelete.join(','), mssv: currentUser.mssv }, function() { copyNewClassFunc(); }, function() { copyNewClassFunc(); });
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

    // ==========================================================
    // 2. CHẾ ĐỘ: ĐỒNG BỘ HỆ THỐNG
    // ==========================================================
    if (syncType === 'system') {
        let btn = $('#btnSaveSystemTkb'); 
        let originalText = btn.html();
        btn.prop('disabled', true);
        showSystemSyncFullLoader(`Đang đồng bộ lớp ${selectedClassId}...`);

        let newArray = [...userRegisteredCourseIds];
        selectedIds.forEach(id => { 
            let cleanId = String(id).trim();
            if(!newArray.includes(cleanId)) newArray.push(cleanId); 
        });

        postToGAS({ action: "saveSystemTkbSelection", mssv: currentUser.mssv, courseIds: newArray.join(',') }, function() {
            userRegisteredCourseIds = newArray; 
            btn.html(originalText).prop('disabled', false); 
            openSubjectDetail(currentSysSubjectKey);
            loadThoiGianBieu(); 
            loadDeadlines();
            hideSystemSyncFullLoader();
            alert("Đã đồng bộ thành công!"); 
        }, function() {
            hideSystemSyncFullLoader();
            alert("Lỗi kết nối máy chủ!");
            btn.html(originalText).prop('disabled', false);
            openSubjectDetail(currentSysSubjectKey);
        });
    } 
    // ==========================================================
    // 3. CHẾ ĐỘ: SAO CHÉP (CÁ NHÂN)
    // ==========================================================
    else if (syncType === 'personal') {
        let btn = $('#btnSavePersonalTkbMode'); 
        let originalText = btn.html();
        btn.prop('disabled', true);
        showSystemSyncFullLoader(`Đang sao chép lớp ${selectedClassId} vào Thời khóa biểu...`);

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
                gv: c.gv || "", color: c.color || "#e0f2fe",
                ngayBatDau: c.ngayBatDau || "", ngayKetThuc: c.ngayKetThuc || "", ngayNgoaiLe: c.ngayNgoaiLe || ""
            };
        });

        postToGAS({ action: "copySystemTkbToPersonal", mssv: currentUser.mssv, courses: coursesToCopy }, function() {
            $.ajax({
                url: SCRIPT_URL + "?action=getTKBUser&mssv=" + currentUser.mssv,
                method: "GET", dataType: "json", cache: false,
                success: function(data) {
                    processTKBData(data);
                    loadDeadlines();
                    btn.html(originalText).prop('disabled', false);
                    openSubjectDetail(currentSysSubjectKey);
                    alert("Đã sao chép thành công!");
                },
                error: function() {
                    btn.html(originalText).prop('disabled', false);
                    alert("Đã sao chép nhưng lỗi tải lại lịch, vui lòng bấm Làm mới!");
                },
                complete: function() {
                    hideSystemSyncFullLoader();
                }
            });
        }, function() {
            hideSystemSyncFullLoader();
            alert("Lỗi kết nối máy chủ!");
            btn.html(originalText).prop('disabled', false);
            openSubjectDetail(currentSysSubjectKey);
        });
    }
};

// 1. HỦY ĐỒNG BỘ HỆ THỐNG
window.cancelSystemSyncDirect = function(courseId, event) {
    if (event) event.stopPropagation();
    
    $('#confirmCancelSyncMessage').html(`Bạn có chắc muốn <strong class="text-danger">HỦY ĐỒNG BỘ</strong> toàn bộ các buổi học của lớp <strong>(${courseId})</strong> khỏi Thời khóa biểu không?`);
    
    $('#btnConfirmCancelSyncAction').off('click').on('click', function() {
        $('#confirmCancelSyncModal').modal('hide');
        showSystemSyncFullLoader(`Đang hủy đồng bộ lớp ${courseId}...`);

        userRegisteredCourseIds = userRegisteredCourseIds.filter(id => id !== courseId);
        
        postToGAS({ action: "saveSystemTkbSelection", mssv: currentUser.mssv, courseIds: userRegisteredCourseIds.join(',') }, function() {
            openSubjectDetail(currentSysSubjectKey);
            loadThoiGianBieu();
            loadDeadlines();
            hideSystemSyncFullLoader();
            alert("Đã hủy đồng bộ!");
        }, function() {
            hideSystemSyncFullLoader();
            alert("Lỗi kết nối máy chủ!"); 
            openSubjectDetail(currentSysSubjectKey);
        });
    });

    $('#confirmCancelSyncModal').modal('show');
};

// 2. HỦY SAO CHÉP CÁ NHÂN
window.cancelPersonalCopyDirect = function(rowIndicesStr, event) {
    if (event) event.stopPropagation();
    
    let subjectObj = groupedSystemCourses[currentSysSubjectKey];
    let indicesToDelete = [];

    if (rowIndicesStr) {
        indicesToDelete = rowIndicesStr.split(',').map(i => String(i).trim()).filter(i => i.indexOf("TEMP_") === -1 && i !== "");
    }

    if (indicesToDelete.length === 0 && subjectObj) {
        globalTkbData.forEach(tkb => {
            if (!tkb.isSystem) {
                let hasValidClassId = tkb.classId && String(tkb.classId).trim() !== "";
                if (hasValidClassId) {
                    let matchClass = subjectObj.classes.find(c => String(c.id).trim() === String(tkb.classId).trim());
                    if (matchClass && tkb.sheetRowIndex && String(tkb.sheetRowIndex).indexOf("TEMP_") === -1) {
                        indicesToDelete.push(tkb.sheetRowIndex);
                    }
                }
            }
        });
    }

    if (indicesToDelete.length === 0) {
        alert("Dữ liệu đang được đồng bộ, vui lòng tải lại trang (F5) và thử lại!");
        return;
    }

    $('#confirmCancelSyncMessage').html(`Bạn có chắc muốn <strong class="text-danger">XÓA VĨNH VIỄN</strong> toàn bộ các buổi đã sao chép của môn <strong>${subjectObj ? subjectObj.displayName : ''}</strong> không?`);

    $('#btnConfirmCancelSyncAction').off('click').on('click', function() {
        $('#confirmCancelSyncModal').modal('hide');
        showSystemSyncFullLoader(`Đang xóa lớp ${subjectObj ? subjectObj.displayName : ''} khỏi Thời khóa biểu...`);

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
                    openSubjectDetail(currentSysSubjectKey);
                    alert("Đã hủy lớp sao chép cá nhân thành công!");
                },
                error: function() {
                    alert("Đã xóa nhưng lỗi tải lại lịch, vui lòng bấm Làm mới!");
                },
                complete: function() {
                    hideSystemSyncFullLoader();
                }
            });
        }, function() {
            hideSystemSyncFullLoader();
            alert("Lỗi kết nối máy chủ khi xóa!");
            openSubjectDetail(currentSysSubjectKey);
        });
    });

    $('#confirmCancelSyncModal').modal('show');
};

// Kiểm tra khác cơ sở trong cùng 1 buổi (chỉ dùng cho Đồng bộ học phần)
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

        // Kiểm tra có trùng khoảng thời gian học không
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
