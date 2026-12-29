// =========================================================================
// TRANGWEB/portal-common.js — KHUNG HTML DÙNG CHUNG CHO TẤT CẢ CÁC PORTAL
// Chỉ cần sửa nội dung dùng chung (Sections, Modals, Rèn luyện, TKB, Q&A...)
// tại 1 file duy nhất này -> tự động cập nhật đồng bộ cho portal1 & portal2!
// =========================================================================
(function () {
    function readTemplate(id) {
        var tpl = document.getElementById(id);
        if (!tpl) return '';
        var html = tpl.innerHTML || '';
        tpl.remove();
        return html;
    }

    var navHtml = readTemplate('tplPortalNav');
    var headerClockHtml = readTemplate('tplCourseHeaderClock');
    var footerClockHtml = readTemplate('tplFooterClock');

    var PORTAL_COMMON_HTML = `<div id="globalScreenLoader" class="d-flex flex-column align-items-center justify-content-center">
    <div class="math-blueprint-grid"></div>

    <!-- SÂN KHẤU ĐA GIÁC 12 ĐỈNH TO & RỰC RỠ -->
    <div class="mega-polygon-stage mb-3">
        <div class="shockwave-ring"></div>
        <div class="shockwave-ring delay-1"></div>

        <svg viewBox="-20 -20 240 240" class="dodecagon-svg">
            <defs>
                <linearGradient id="megaPolyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#0ea5e9" />
                    <stop offset="33%" stop-color="#8b5cf6" />
                    <stop offset="66%" stop-color="#ec4899" />
                    <stop offset="100%" stop-color="#f59e0b" />
                </linearGradient>
                <radialGradient id="megaCoreGrad" cx="35%" cy="35%" r="65%">
                    <stop offset="0%" stop-color="#38bdf8" />
                    <stop offset="50%" stop-color="#4f46e5" />
                    <stop offset="100%" stop-color="#e11d48" />
                </radialGradient>
            </defs>

            <!-- 12 Tia năng lượng bắn từ tâm ra đỉnh -->
            <g stroke="url(#megaPolyGrad)" stroke-width="1.5">
                <line x1="100" y1="100" x2="100" y2="16" class="radial-beam" style="--i: 0;" />
                <line x1="100" y1="100" x2="142" y2="27.3" class="radial-beam" style="--i: 1;" />
                <line x1="100" y1="100" x2="172.7" y2="58" class="radial-beam" style="--i: 2;" />
                <line x1="100" y1="100" x2="184" y2="100" class="radial-beam" style="--i: 3;" />
                <line x1="100" y1="100" x2="172.7" y2="142" class="radial-beam" style="--i: 4;" />
                <line x1="100" y1="100" x2="142" y2="172.7" class="radial-beam" style="--i: 5;" />
                <line x1="100" y1="100" x2="100" y2="184" class="radial-beam" style="--i: 6;" />
                <line x1="100" y1="100" x2="58" y2="172.7" class="radial-beam" style="--i: 7;" />
                <line x1="100" y1="100" x2="27.3" y2="142" class="radial-beam" style="--i: 8;" />
                <line x1="100" y1="100" x2="16" y2="100" class="radial-beam" style="--i: 9;" />
                <line x1="100" y1="100" x2="27.3" y2="58" class="radial-beam" style="--i: 10;" />
                <line x1="100" y1="100" x2="58" y2="27.3" class="radial-beam" style="--i: 11;" />
            </g>

            <!-- Đa giác lớp giữa xoay ngược -->
            <polygon points="100,36 132,44.6 155.4,68 164,100 155.4,132 132,155.4 100,164 68,155.4 44.6,132 36,100 44.6,68 68,44.6" 
                     fill="none" stroke="url(#megaPolyGrad)" stroke-width="1.3" stroke-dasharray="5 5" stroke-opacity="0.65" class="mid-poly-spin" />

            <!-- Đa giác lớp trong xoay xuôi -->
            <polygon points="100,56 122,61.9 138.1,78 144,100 138.1,122 122,138.1 100,144 78,138.1 61.9,122 56,100 61.9,78 78,61.9" 
                     fill="none" stroke="#ec4899" stroke-width="1.2" stroke-dasharray="3 4" stroke-opacity="0.6" class="inner-poly-spin" />

            <!-- Đa giác chính 12 đỉnh -->
            <polygon points="100,16 142,27.3 172.7,58 184,100 172.7,142 142,172.7 100,184 58,172.7 27.3,142 16,100 27.3,58 58,27.3" 
                     fill="rgba(255, 255, 255, 0.72)" stroke="#cbd5e1" stroke-width="1.5" />

            <!-- Luồng sáng màu chạy quanh viền đa giác -->
            <polygon points="100,16 142,27.3 172.7,58 184,100 172.7,142 142,172.7 100,184 58,172.7 27.3,142 16,100 27.3,58 58,27.3" 
                     fill="none" stroke="url(#megaPolyGrad)" stroke-width="3" stroke-linecap="round" class="poly-energy-border" />

            <!-- Lõi trung tâm APMA -->
            <circle cx="100" cy="100" r="27" fill="url(#megaCoreGrad)" />
            <circle cx="100" cy="100" r="31" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.85" />
            <text x="100" y="101" font-family="'Chakra Petch', sans-serif" font-size="13.5" font-weight="800" fill="#ffffff" text-anchor="middle" dominant-baseline="central" letter-spacing="1.2">APMA</text>

            <!-- Nhãn A1 -> A12 -->
            <g text-anchor="middle" dominant-baseline="central">
                <text x="100" y="-5" class="vertex-text" style="--i: 0;">A<tspan font-size="8.5" dy="2.5">1</tspan></text>
                <text x="152.5" y="9" class="vertex-text" style="--i: 1;">A<tspan font-size="8.5" dy="2.5">2</tspan></text>
                <text x="191" y="47.5" class="vertex-text" style="--i: 2;">A<tspan font-size="8.5" dy="2.5">3</tspan></text>
                <text x="205" y="100" class="vertex-text" style="--i: 3;">A<tspan font-size="8.5" dy="2.5">4</tspan></text>
                <text x="191" y="152.5" class="vertex-text" style="--i: 4;">A<tspan font-size="8.5" dy="2.5">5</tspan></text>
                <text x="152.5" y="191" class="vertex-text" style="--i: 5;">A<tspan font-size="8.5" dy="2.5">6</tspan></text>
                <text x="100" y="205" class="vertex-text" style="--i: 6;">A<tspan font-size="8.5" dy="2.5">7</tspan></text>
                <text x="47.5" y="191" class="vertex-text" style="--i: 7;">A<tspan font-size="8.5" dy="2.5">8</tspan></text>
                <text x="9" y="152.5" class="vertex-text" style="--i: 8;">A<tspan font-size="8.5" dy="2.5">9</tspan></text>
                <text x="-5" y="100" class="vertex-text" style="--i: 9;">A<tspan font-size="8.5" dy="2.5">10</tspan></text>
                <text x="9" y="47.5" class="vertex-text" style="--i: 10;">A<tspan font-size="8.5" dy="2.5">11</tspan></text>
                <text x="47.5" y="9" class="vertex-text" style="--i: 11;">A<tspan font-size="8.5" dy="2.5">12</tspan></text>
            </g>

            <!-- 12 Đỉnh phát sáng Neon -->
            <circle cx="100" cy="16" r="4.5" class="glow-dot" style="--i: 0; --color: #ef4444;" />
            <circle cx="142" cy="27.3" r="4.5" class="glow-dot" style="--i: 1; --color: #f97316;" />
            <circle cx="172.7" cy="58" r="4.5" class="glow-dot" style="--i: 2; --color: #eab308;" />
            <circle cx="184" cy="100" r="4.5" class="glow-dot" style="--i: 3; --color: #84cc16;" />
            <circle cx="172.7" cy="142" r="4.5" class="glow-dot" style="--i: 4; --color: #22c55e;" />
            <circle cx="142" cy="172.7" r="4.5" class="glow-dot" style="--i: 5; --color: #10b981;" />
            <circle cx="100" cy="184" r="4.5" class="glow-dot" style="--i: 6; --color: #06b6d4;" />
            <circle cx="58" cy="172.7" r="4.5" class="glow-dot" style="--i: 7; --color: #0ea5e9;" />
            <circle cx="27.3" cy="142" r="4.5" class="glow-dot" style="--i: 8; --color: #3b82f6;" />
            <circle cx="16" cy="100" r="4.5" class="glow-dot" style="--i: 9; --color: #6366f1;" />
            <circle cx="27.3" cy="58" r="4.5" class="glow-dot" style="--i: 10; --color: #a855f7;" />
            <circle cx="58" cy="27.3" r="4.5" class="glow-dot" style="--i: 11; --color: #ec4899;" />
        </svg>
    </div>

    <!-- Thẻ chào mừng -->
    <div class="mega-holo-card">
        <div class="mega-card-body">
            <div class="mega-badge">
                <i class="fa-solid fa-sparkles fa-beat"></i>
                <span>Khoa Toán - Tin học • APMA</span>
            </div>

            <h5 class="mega-title mb-3">
                Chào mừng bạn đến vùng trời<br>“Analysis và Phản ví dụ”
            </h5>

            <p class="text-secondary fw-bold mb-3" style="font-size: 15px;">
                Vui lòng chờ trong <span id="countdownNumber">5</span> giây nữa...
            </p>

            <div class="mega-progress-track">
                <div class="mega-progress-fill"></div>
            </div>
        </div>
    </div>
</div>

    <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 9999;">
        <div id="autoToast" class="toast align-items-center text-white border-0" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body fw-bold" id="autoToastMessage" style="font-size: 15px;"></div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        </div>
    </div>

 <div class="mobile-header" style="display: none;">
    <button class="menu-toggle" id="btnToggleMenu">
        <i class="fa-solid fa-bars"></i>
    </button>
    <h6 class="m-0 fw-bold text-white d-flex align-items-center gap-2" style="font-size: 20px;">
        <i class="fa-solid fa-layer-group"></i> Học nhóm
    </h6>
</div>

    <div class="sidebar-overlay" id="sidebarOverlay"></div>

    <div class="app-container" style="display: none;">
				<!-- THANH ĐIỀU HƯỚNG NGANG MỚI (TOP NAVBAR) -->
{{PORTAL_NAV}}
        <main class="main-content">
           <!-- KHU VỰC ĐÁNH GIÁ ĐIỂM RÈN LUYỆN -->
<div id="renLuyenSection" class="d-none">

    <header class="top-header d-flex justify-content-between align-items-center">
        <div class="page-title"><i class="fa-solid fa-medal"></i> Mô phỏng web Đánh giá điểm rèn luyện</div>
        
        <!-- Bọc 2 nút vào thẻ div để nằm ngang hàng bên phải -->
        <div class="d-flex align-items-center gap-2">
            <!-- Nút Làm mới -->
            <button class="btn btn-sm fw-bold d-inline-flex align-items-center gap-2 shadow-sm" 
                    style="background-color: #ffffff; color: #0f172a; border: 1.5px solid #94a3b8; border-radius: 8px; padding: 6px 18px; font-size: 14px;" 
                    onclick="fetchRenLuyenData()">
                <i class="fa-solid fa-clock-rotate-left" style="color: #2563eb; font-size: 15px;"></i> Làm mới
            </button>
            
            <!-- Nút Lưu hiện tại -->
            <button class="btn text-white fw-bold shadow-sm" style="background-color: #0f4c81; border-radius: 8px;" onclick="submitRenLuyen()" id="btnSaveRenLuyen">
                <i class="fa-solid fa-floppy-disk me-2"></i>Lưu Phiếu Đánh Giá
            </button>
        </div>
    </header>
<!-- KHU VỰC BỘ LỌC NĂM HỌC VÀ HỌC KỲ CHO RÈN LUYỆN -->
<div class="nav-week-container bg-white p-3 rounded border shadow-sm mb-4" style="height: auto;">
    <div class="row g-3 w-100 align-items-center m-0">
        <div class="col-md-6 ps-0">
            <div class="select-floating-box">
                <label>Năm học</label>
                <select class="form-select" id="rlNamHocSelect" onchange="onRlFilterChange()">
                    <!-- Bạn có thể thêm bằng JS hoặc để cứng ở đây -->
                    <option value="2026-2027" selected>2026-2027</option>
                    <option value="2027-2028">2027-2028</option>
                    <option value="2028-2029">2028-2029</option>
		    <option value="2029-2030">2029-2030</option>
		    <option value="2030-2031">2030-2031</option>
                </select>
            </div>
        </div>
        <div class="col-md-6 pe-0">
            <div class="select-floating-box">
                <label>Học kỳ</label>
                <select class="form-select" id="rlHocKySelect" onchange="onRlFilterChange()">
                    <option value="1" selected>Học kỳ 1</option>
                    <option value="2">Học kỳ 2</option>
                    <option value="3">Học kỳ hè</option>
                </select>
            </div>
        </div>
    </div>
</div>
    <div class="table-responsive shadow-sm rounded border bg-white mb-5">
        <table class="table table-bordered align-middle m-0" style="font-size: 14.5px;">
            <thead class="text-center text-white" style="background-color: #0f4c81;">
                <tr>
                    <th style="width: 5%;">STT</th>
                    <th style="width: 45%;">Nội dung đánh giá</th>
                    <th style="width: 15%;">Điểm quy định</th>
                    <th style="width: 15%;">Điểm đạt được</th>
                    <th style="width: 20%;">Minh chứng</th>
                </tr>
            </thead>
           <tbody id="rlTableBody">
    <!-- =============== MỤC I (CAM) - CẤP 1 =============== -->
    <tr class="rl-level-1" style="background-color: #f97316; color: white;" data-cat="1" data-max="20">
        <td class="text-center fw-bold">I</td>
        <td class="fw-bold">ĐÁNH GIÁ VỀ Ý THỨC THAM GIA HỌC TẬP</td>
        <td class="text-center fw-bold">Tối đa 20 điểm</td>
        <td class="text-center fs-5 fw-bold rl-cat-total" id="cat_total_1">0</td>
        <td></td>
    </tr>
    
    <!-- HỒNG 1.1 (TIỂU MỤC) - CẤP 2 (Phải mang data-parent-cat="1" để nhận diện thuộc Mục I cam) -->


    <tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="1" data-max="3" id="row_subcat_1_1">
        <td></td>
        <td class="fw-bold">Tinh thần và thái độ trong học tập (3 điểm)</td>
        <td class="text-center fw-bold">3 điểm</td>
        <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_1_1">0</td>
        <td></td>
    </tr>
<!-- Mục 1 -->
        <tr class="rl-level-3 bg-white" id="row_crit_1_1_c">
        <td></td>
        <td class="ps-4 text-dark">Vào lớp học đúng giờ, tham gia các giờ học đầy đủ</td>
        <td class="text-center">1.5 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_1_1_c" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="1_1" data-score="1.5" onchange="calcRenLuyen()">
        </td>

    </tr>
    <tr class="rl-level-3 bg-white" id="row_crit_1_1_c">
        <td></td>
        <td class="ps-4 text-dark">Chuẩn bị bài tốt, ý thức trong giờ học nghiêm túc</td>
        <td class="text-center">1.5 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_1_1_c" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="1_1" data-score="1.5" onchange="calcRenLuyen()">
        </td>
    </tr>

 <tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="1" data-max="20" id="row_subcat_1_2">
        <td></td>
        <td class="fw-bold">Tham gia các hoạt động học thuật, hoạt động nghiên cứu khoa học (NCKH) (20 điểm)</td>
        <td class="text-center fw-bold">20 điểm</td>
        <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_1_2">0</td>
        <td></td>
    </tr>
    
    <!-- TRẮNG 1.2.a (Hoạt động học thuật) -->
    <tr class="rl-level-3 bg-white" id="row_crit_1_2_a">
        <td></td>
        <td class="ps-4 text-dark">Tham gia các hoạt động học thuật: Hội thảo, tọa đàm, lớp hướng dẫn NCKH, hoạt động khảo sát của Trường…</td>
        <td class="text-center">3 điểm/hoạt động</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_1_2_a">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('1_2', '1_2_a', 3)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <!-- Khớp với ID 1_2_a và parent 1_2 -->
            <input type="hidden" id="data_1_2_a" class="rl-crit-data" data-parent-subcat="1_2" data-max="20" value="[]">
        </td>
    </tr>

    <!-- TRẮNG 1.2.b (Hoạt động NCKH) -->
    <tr class="rl-level-3 bg-white" id="row_crit_1_2_b">
        <td></td>
        <td class="ps-4 text-dark">Tham gia hoạt động NCKH: Có bài báo khoa học, tham luận được đăng tải trên các tạp chí, tạp san uy tín được công nhận; thực hiện đề tài NCKH, bài viết, bài tham luận tại các hội thảo khoa học…</td>
        <td class="text-center">5 điểm/nghiên cứu</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_1_2_b">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('1_2', '1_2_b', 5)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <!-- Khớp với ID 1_2_b và parent 1_2 -->
            <input type="hidden" id="data_1_2_b" class="rl-crit-data" data-parent-subcat="1_2" data-max="20" value="[]"> 
        </td>
    </tr>

 <tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="1" data-max="20" id="row_subcat_1_3">
        <td></td>
        <td class="fw-bold">Tham gia các kỳ thi, cuộc thi (20 điểm)</td>
        <td class="text-center fw-bold">20 điểm</td>
        <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_1_3">0</td>
        <td></td>
    </tr>

<tr class="rl-level-3 bg-white" id="row_crit_1_3_a">
        <td></td>
        <td class="ps-4 text-dark">Tham gia cổ vũ các kỳ thi, cuộc thi học thuật</td>
        <td class="text-center">1 điểm/hoạt động</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_1_3_a">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('1_3', '1_3_a', 1)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
   
            <input type="hidden" id="data_1_3_a" class="rl-crit-data" data-parent-subcat="1_3" data-max="20" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_1_3_b">
        <td></td>
        <td class="ps-4 text-dark">Tham gia các cuộc thi học thuật cấp Khoa (tương đương)</td>
        <td class="text-center">3 điểm/hoạt động</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_1_3_b">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('1_3', '1_3_b', 3)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
   
            <input type="hidden" id="data_1_3_b" class="rl-crit-data" data-parent-subcat="1_3" data-max="20" value="[]">
        </td>
    </tr>

<tr class="rl-level-3 bg-white" id="row_crit_1_3_c">
        <td></td>
        <td class="ps-4 text-dark">Tham gia các cuộc thi học thuật cấp Trường (tương đương)</td>
        <td class="text-center">4 điểm/hoạt động</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_1_3_c">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('1_3', '1_3_c', 4)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
   
            <input type="hidden" id="data_1_3_c" class="rl-crit-data" data-parent-subcat="1_3" data-max="20" value="[]">
        </td>
    </tr>

<tr class="rl-level-3 bg-white" id="row_crit_1_3_d">
        <td></td>
        <td class="ps-4 text-dark">Tham gia các cuộc thi học thuật cấp Tỉnh/Thành (tương đương) trở lên</td>
        <td class="text-center">5 điểm/hoạt động</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_1_3_d">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('1_3', '1_3_d', 5)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
   
            <input type="hidden" id="data_1_3_d" class="rl-crit-data" data-parent-subcat="1_3" data-max="20" value="[]">
        </td>
    </tr>
 <tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="1" data-max="10" id="row_subcat_1_4">
        <td></td>
        <td class="fw-bold">Kết quả học tập (10 điểm)</td>
        <td class="text-center fw-bold">10 điểm</td>
        <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_1_4">0</td>
        <td></td>
    </tr>
 <!-- TRẮNG d) -->
    <tr class="rl-level-3 bg-white" id="row_crit_1_4_a">
        <td></td>
        <td class="ps-4 text-dark">Kết quả học tập của học kỳ đạt: (10 điểm)</td>
        <td class="text-center">10 điểm</td>
       <td class="text-center">
    <select id="select_1_4_a" class="form-select form-select-sm mx-auto rl-select-input fw-bold text-success shadow-sm" style="width: 140px;" data-parent-subcat="1_4" onchange="calcRenLuyen()">
        <option value="0" selected>Kém: 0đ</option>
        <option value="3">Yếu: 3đ</option>
        <option value="5">Trung bình: 5đ</option>
        <option value="6">Khá: 6đ</option>
        <option value="8">Giỏi: 8đ</option>
        <option value="10">Xuất sắc: 10đ</option>
    </select>
</td>
 <td class="text-center">
        <!-- Nút tải minh chứng, không can thiệp vào logic tính điểm -->
        <button class="btn btn-sm btn-outline-primary fw-bold shadow-sm" onclick="openProofModal(this)">
            <i class="fa-solid fa-upload"></i> Tải minh chứng
        </button>
        <!-- Nơi hiển thị danh sách các link minh chứng đã tải -->
        <div class="rl-proof-list mt-2 d-flex flex-wrap justify-content-center"></div>
        <!-- Input ẩn chứa dữ liệu minh chứng -->
        <input type="hidden" id="proof_1_4_a" class="rl-proof-data" value="[]">
    </td>
    </tr>

<tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="1" data-max="3" id="row_subcat_1_6">
        <td></td>
        <td class="fw-bold">Tinh thần vượt khó, phấn đấu vươn lên trong học tập (3 điểm)</td>
        <td class="text-center fw-bold">3 điểm</td>
        <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_1_6">0</td>
        <td></td>
    </tr>

    <tr class="rl-level-3 bg-white" id="row_crit_1_6_a">
        <td></td>
        <td class="ps-4 text-dark"></td>
        <td class="text-center">3 điểm</td>
       <td class="text-center">
               <select id="select_1_6_a" class="form-select form-select-sm mx-auto rl-select-input fw-bold text-success shadow-sm" style="width: 120px;" data-parent-subcat="1_6" onchange="calcRenLuyen()">
            <option value="0" selected>0 điểm</option>
            <option value="1">1 điểm</option>
            <option value="2">2 điểm</option>
            <option value="3">3 điểm</option>
        </select>
    </td>
    </tr>
 <tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="1" data-max="20" id="row_subcat_1_5">
        <td></td>
        <td class="fw-bold">Khen thưởng – kỷ luật (20 điểm)</td>
        <td class="text-center fw-bold">20 điểm</td>
        <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_1_5">0</td>
        <td></td>
    </tr>
<tr class="table-success text-success">
    <td></td>
    <td><b>- Khen thưởng sinh viên đạt thành tích học thuật (20 điểm)</b></td>
    <td></td><td></td><td></td>
</tr>
<tr class="rl-level-3 bg-white" id="row_crit_1_5_a">
        <td></td>
        <td class="ps-4 text-dark">+ Cấp Khoa (tương đương)</td>
        <td class="text-center">3 điểm/thành tích</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_1_5_a">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('1_5', '1_5_a', 3)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
   
            <input type="hidden" id="data_1_5_a" class="rl-crit-data" data-parent-subcat="1_5" data-max="20" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_1_5_b">
        <td></td>
        <td class="ps-4 text-dark">+ Cấp Trường (tương đương)</td>
        <td class="text-center">4 điểm/thành tích</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_1_5_b">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('1_5', '1_5_b', 4)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
   
            <input type="hidden" id="data_1_5_b" class="rl-crit-data" data-parent-subcat="1_5" data-max="20" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_1_5_c">
        <td></td>
        <td class="ps-4 text-dark">+ Cấp Tỉnh/Thành phố (tương đương)</td>
        <td class="text-center">5 điểm/thành tích</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_1_5_c">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('1_5', '1_5_c', 5)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
   
            <input type="hidden" id="data_1_5_c" class="rl-crit-data" data-parent-subcat="1_5" data-max="20" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_1_5_d">
        <td></td>
        <td class="ps-4 text-dark">+ Cấp Trung ương</td>
        <td class="text-center">6 điểm/thành tích</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_1_5_d">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('1_5', '1_5_d', 6)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
   
            <input type="hidden" id="data_1_5_d" class="rl-crit-data" data-parent-subcat="1_5" data-max="20" value="[]">
        </td>
    </tr>
<tr class="table-success text-success">
    <td></td>
    <td><b>- Kỷ luật: (-20 điểm)</b></td>
    <td></td><td></td><td></td>
</tr>
    <tr class="rl-level-3 bg-white" id="row_crit_1_5_e">
        <td></td>
        <td class="ps-4 text-dark">+ Không thực hiện các hoạt động hoặc không thực hiện tròn vẹn các bài khảo sát</td>
        <td class="text-center">-3 điểm/lần</td>
        <td class="text-center">
            <input type="number" id="direct_1_5_e" class="form-control form-control-sm mx-auto rl-direct-input fw-bold text-success text-center shadow-sm" style="width: 70px;" max="0" step="3" value="0" data-parent-subcat="1_5" data-max="20" oninput="if(this.value < -20) this.value = -20; calcRenLuyen()">
        </td>
    </tr>
<tr><td></td><td><b style="color: #0284c7;"><i>  + Vi phạm quy định các kỳ thi và bị lập biên bản hình thức kỷ luật:</i></b></td><td></td><td></td> </tr>
    <tr class="rl-level-3 bg-white" id="row_crit_1_5_f">
        <td></td>
        <td class="ps-4 text-dark">Khiển trách (lần đầu)</td>
        <td class="text-center">-2 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_1_5_f" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="1_5" data-score="-2" onchange="calcRenLuyen()">
        </td>
    </tr>
    <tr class="rl-level-3 bg-white" id="row_crit_1_5_g">
        <td></td>
        <td class="ps-4 text-dark">Khiển trách (lần 2 trở lên)</td>
        <td class="text-center">-4 điểm/lần</td>
        <td class="text-center">
            <input type="number" id="direct_1_5_g" class="form-control form-control-sm mx-auto rl-direct-input fw-bold text-success text-center shadow-sm" style="width: 70px;" max="0" step="4" value="0" data-parent-subcat="1_5" data-max="20" oninput="if(this.value < -20) this.value = -20; calcRenLuyen()">
        </td>
    </tr>
    <tr class="rl-level-3 bg-white" id="row_crit_1_5_h">
        <td></td>
        <td class="ps-4 text-dark">Cảnh cáo (lần đầu)</td>
        <td class="text-center">-3 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_1_5_h" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="1_5" data-score="-3" onchange="calcRenLuyen()">
        </td>
    </tr>
    <tr class="rl-level-3 bg-white" id="row_crit_1_5_i">
        <td></td>
        <td class="ps-4 text-dark">Cảnh cáo (lần 2 trở lên)</td>
        <td class="text-center">-6 điểm/lần</td>
        <td class="text-center">
            <input type="number" id="direct_1_5_i" class="form-control form-control-sm mx-auto rl-direct-input fw-bold text-success text-center shadow-sm" style="width: 70px;" max="0" step="6" value="0" data-parent-subcat="1_5" data-max="20" oninput="if(this.value < -20) this.value = -20; calcRenLuyen()">
        </td>
    </tr>
    <tr class="rl-level-3 bg-white" id="row_crit_1_5_j">
        <td></td>
        <td class="ps-4 text-dark">Đình chỉ thi (lần đầu)</td>
        <td class="text-center">-4 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_1_5_j" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="1_5" data-score="-4" onchange="calcRenLuyen()">
        </td>
    </tr>
    <tr class="rl-level-3 bg-white" id="row_crit_1_5_k">
        <td></td>
        <td class="ps-4 text-dark">Đình chỉ thi (lần 2 trở lên)</td>
        <td class="text-center">-8 điểm/lần</td>
        <td class="text-center">
            <input type="number" id="direct_1_5_k" class="form-control form-control-sm mx-auto rl-direct-input fw-bold text-success text-center shadow-sm" style="width: 70px;" max="0" step="8" value="0" data-parent-subcat="1_5" data-max="20" oninput="if(this.value < -20) this.value = -20; calcRenLuyen()">
        </td>
    </tr>
    <tr class="rl-level-1" style="background-color: #f97316; color: white;" data-cat="2" data-max="25">
        <td class="text-center fw-bold">II</td>
        <td class="fw-bold">ĐÁNH GIÁ VỀ Ý THỨC CHẤP HÀNH NỘI QUY, QUY CHẾ, QUY ĐỊNH TRONG TRƯỜNG</td>
        <td class="text-center fw-bold">Tối đa 25 điểm</td>
        <td class="text-center fs-5 fw-bold rl-cat-total" id="cat_total_2">0</td>
        <td></td>
    </tr>
 <tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="2" data-max="25" id="row_subcat_2_1">
        <td></td>
        <td class="fw-bold">Ý thức chấp hành các văn bản chỉ đạo của ngành, của cơ quan chỉ đạo cấp trên, các nội quy, quy chế và các quy định trong Trường (25 điểm)</td>
        <td class="text-center fw-bold">25 điểm</td>
        <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_2_1">0</td>
        <td></td>
    </tr>
<!-- Mục 1 -->
        <tr class="rl-level-3 bg-white" id="row_crit_2_1_a">
        <td></td>
        <td class="ps-4 text-dark">Không vi phạm quy chế, quy định</td>
        <td class="text-center">2 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_2_1_a" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="2_1" data-score="2" onchange="calcRenLuyen()">
        </td>
    </tr>
        <tr class="rl-level-3 bg-white" id="row_crit_2_1_b">
        <td></td>
        <td class="ps-4 text-dark">Vi phạm nội quy học đường (thời gian học tập, không mang thẻ sinh viên,…)</td>
        <td class="text-center">-3 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_2_1_b" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="2_1" data-score="-3" onchange="calcRenLuyen()">
        </td>
    </tr>
    <tr class="rl-level-3 bg-white" id="row_crit_2_1_c">
        <td></td>
        <td class="ps-4 text-dark">Không thực hiện đúng quy định thời hạn các loại hồ sơ, giấy tờ của Trường</td>
        <td class="text-center">-3 điểm/lần</td>
        <td class="text-center">
            <input type="number" id="direct_2_1_c" class="form-control form-control-sm mx-auto rl-direct-input fw-bold text-success text-center shadow-sm" style="width: 70px;" max="0" step="3" value="0" data-parent-subcat="2_1" data-max="20" oninput="if(this.value < -25) this.value = -25; calcRenLuyen()">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_2_1_d">
    <td></td>
    <td class="ps-4 text-dark">Chấp hành tốt nội quy, quy định của Ký túc xá</td>
    <td class="text-center">3 điểm</td>
    <td class="text-center">
        <!-- Sửa data-parent-subcat thành "2_1" -->
        <input type="radio" name="KTXNT_2_1" id="check_2_1_d" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="2_1" data-score="3" onchange="calcRenLuyen()">
    </td>
</tr>
<tr class="rl-level-3 bg-white" id="row_crit_2_1_l">
    <td></td>
    <td class="ps-4 text-dark">Chấp hành tốt nội quy, quy định của Khu ngoại trú</td>
    <td class="text-center">3 điểm</td>
    <td class="text-center">
        <!-- Sửa data-parent-subcat thành "2_1" -->
        <input type="radio" name="KTXNT_2_1" id="check_2_1_l" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="2_1" data-score="3" onchange="calcRenLuyen()">
    </td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_2_1_e">
    <td></td>
    <td class="ps-4 text-dark">Tham gia bảo hiểm y tế đúng hạn theo quy định</td>
    <td class="text-center">2 điểm</td>
    <td class="text-center">
        <input type="checkbox" id="check_2_1_e" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="2_1" data-score="2" onchange="calcRenLuyen()">
    </td>
    <td class="text-center">
        <!-- Nút tải minh chứng, không can thiệp vào logic tính điểm -->
        <button class="btn btn-sm btn-outline-primary fw-bold shadow-sm" onclick="openProofModal(this)">
            <i class="fa-solid fa-upload"></i> Tải minh chứng
        </button>
        <!-- Nơi hiển thị danh sách các link minh chứng đã tải -->
        <div class="rl-proof-list mt-2 d-flex flex-wrap justify-content-center"></div>
        <!-- Input ẩn chứa dữ liệu minh chứng -->
        <input type="hidden" id="proof_2_1_e" class="rl-proof-data" value="[]">
    </td>
</tr>
        <tr class="rl-level-3 bg-white" id="row_crit_2_1_f">
        <td></td>
        <td class="ps-4 text-dark">Không tham gia BHYT theo quy định</td>
        <td class="text-center">-5 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_2_1_f" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="2_1" data-score="-5" onchange="calcRenLuyen()">
        </td>
    </tr>
        <tr class="rl-level-3 bg-white" id="row_crit_2_1_g">
        <td></td>
        <td class="ps-4 text-dark">Đóng lệ phí, học phí đúng thời gian quy định</td>
        <td class="text-center">3 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_2_1_g" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="2_1" data-score="3" onchange="calcRenLuyen()">
        </td>
    </tr>
  <tr class="table-success text-success">
    <td></td>
   <td><b>- Đăng ký tham gia hoạt động mà không tham gia (-25 điểm)</b></td>
    <td></td><td></td><td></td>
</tr>
    <tr class="rl-level-3 bg-white" id="row_crit_2_1_h">
        <td></td>
        <td class="ps-4 text-dark">+ Cấp khoa</td>
        <td class="text-center">-3 điểm/lần</td>
        <td class="text-center">
            <input type="number" id="direct_2_1_h" class="form-control form-control-sm mx-auto rl-direct-input fw-bold text-success text-center shadow-sm" style="width: 70px;" max="0" step="3" value="0" data-parent-subcat="2_1" data-max="20" oninput="if(this.value < -25) this.value = -25; calcRenLuyen()">
        </td>
    </tr>
    <tr class="rl-level-3 bg-white" id="row_crit_2_1_i">
        <td></td>
        <td class="ps-4 text-dark">+ Cấp trường</td>
        <td class="text-center">-4 điểm/lần</td>
        <td class="text-center">
            <input type="number" id="direct_2_1_i" class="form-control form-control-sm mx-auto rl-direct-input fw-bold text-success text-center shadow-sm" style="width: 70px;" max="0" step="4" value="0" data-parent-subcat="2_1" data-max="20" oninput="if(this.value < -25) this.value = -25; calcRenLuyen()">
        </td>
    </tr>
<tr class="table-success text-success">
    <td></td>
   <td><b>Vi phạm Quy chế, quy định về công tác sinh viên đến mức phải chịu hình thức kỷ luật (có Quyết định của Hội đồng thi đua, khen thưởng, kỷ luật): (-100 điểm)</b></td>
    <td></td><td></td><td></td>
</tr>
<tr class="rl-level-3 bg-white" id="row_crit_2_1_j">
        <td></td>
        <td class="ps-4 text-dark">+ Khiển trách</td>
        <td class="text-center">-5 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_2_1_j" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="2_1" data-score="-5" onchange="calcRenLuyen()">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_2_1_k">
        <td></td>
        <td class="ps-4 text-dark">+ Cảnh cáo</td>
        <td class="text-center">-10 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_2_1_k" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="2_1" data-score="-10" onchange="calcRenLuyen()">
        </td>
    </tr>
<tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="2" data-max="10" id="row_subcat_2_2">
    <td></td>
    <td class="fw-bold">Tham gia Tuần Sinh hoạt công dân – Sinh viên (10 điểm)</td>
    <td class="text-center fw-bold">10 điểm</td>
    <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_2_2">0</td>
    <td></td>
</tr>
<tr class="rl-level-3 bg-white" id="row_crit_2_2_a">
    <td></td>
    <td class="ps-4 text-dark">+ Đạt</td>
    <td class="text-center">10 điểm</td>
    <td class="text-center">
        <!-- Đổi thành radio và thêm name="shcd_2_2" -->
        <input type="radio" name="shcd_2_2" id="check_2_2_a" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="2_2" data-score="10" onchange="calcRenLuyen()">
    </td>
</tr>
<tr class="rl-level-3 bg-white" id="row_crit_2_2_b">
    <td></td>
    <td class="ps-4 text-dark">+ Không đạt</td>
    <td class="text-center">0 điểm</td>
    <td class="text-center">
        <!-- Đổi thành radio và thêm name="shcd_2_2" -->
        <input type="radio" name="shcd_2_2" id="check_2_2_b" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="2_2" data-score="0" onchange="calcRenLuyen()">
    </td>
</tr>
<tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="2" data-max="2" id="row_subcat_2_3">
    <td></td>
    <td class="fw-bold">Đánh giá kết quả rèn luyện sinh viên (2 điểm)</td>
    <td class="text-center fw-bold">2 điểm</td>
    <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_2_3">0</td>
    <td></td>
</tr>
<tr class="rl-level-3 bg-white" id="row_crit_2_3_a">
        <td></td>
        <td class="ps-4 text-dark">Đánh giá đúng tiến độ, thời gian quy định</td>
        <td class="text-center">2 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_2_3_a" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="2_3" data-score="2" onchange="calcRenLuyen()">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_2_3_b">
        <td></td>
        <td class="ps-4 text-dark">	Đánh giá chậm tiến độ, sai quy định, không trung thực</td>
        <td class="text-center">-3 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_2_3_b" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="2_3" data-score="-3" onchange="calcRenLuyen()">
        </td>
    </tr>
<!-- Hàng tiêu đề tiểu mục (Màu hồng) -->
<tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="2" data-max="5" id="row_subcat_2_4">
    <td></td>
    <td class="fw-bold">Tham gia sinh hoạt lớp định kỳ (5 điểm)</td>
    <td class="text-center fw-bold">5 điểm</td>
    <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_2_4">0</td>
    <td></td>
</tr>

<!-- Hàng con chứa ô chọn điểm (Màu trắng) -->
<tr class="rl-level-3 bg-white" id="row_crit_2_4_a">
    <td></td>
    <td class="ps-4 text-dark"></td>
    <td class="text-center">5 điểm</td>
    <td class="text-center">
        <!-- Ô chọn điểm, liên kết với data-parent-subcat="2_4" để tính tổng -->
        <select id="select_2_4_a" class="form-select form-select-sm mx-auto rl-select-input fw-bold text-success shadow-sm" style="width: 120px;" data-parent-subcat="2_4" onchange="calcRenLuyen()">
            <option value="0" selected>0 điểm</option>
            <option value="1">1 điểm</option>
            <option value="2">2 điểm</option>
            <option value="3">3 điểm</option>
            <option value="4">4 điểm</option>
            <option value="5">5 điểm</option>
        </select>
    </td>
    <td></td>
</tr>
 <tr class="rl-level-1" style="background-color: #f97316; color: white;" data-cat="3" data-max="20">
        <td class="text-center fw-bold">III</td>
        <td class="fw-bold">ĐÁNH GIÁ VỀ Ý THỨC THAM GIA CÁC HOẠT ĐỘNG CHÍNH TRỊ, XÃ HỘI, VĂN HÓA, VĂN NGHỆ, THỂ THAO, PHÒNG CHỐNG TỘI PHẠM VÀ CÁC TỆ NẠN XÃ HỘI</td>
        <td class="text-center fw-bold">Tối đa 20 điểm</td>
        <td class="text-center fs-5 fw-bold rl-cat-total" id="cat_total_3">0</td>
        <td></td>
    </tr>
<tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="3" data-max="20" id="row_subcat_3_1">
    <td></td>
    <td class="fw-bold">Tham gia các hoạt động rèn luyện về chính trị, xã hội, văn hóa, văn nghệ, thể thao (20 điểm)</td>
    <td class="text-center fw-bold">20 điểm</td>
    <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_3_1">0</td>
    <td></td>
</tr>
<tr class="rl-level-3 bg-white" id="row_crit_3_1_a">
        <td></td>
        <td class="ps-4 text-dark">Thành viên các CLB</td>
        <td class="text-center">3 điểm/CLB</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_3_1_a">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('3_1', '3_1_a', 3)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_3_1_a" class="rl-crit-data" data-parent-subcat="3_1" data-max="20" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_3_1_b">
        <td></td>
        <td class="ps-4 text-dark">Tham gia cổ vũ các hoạt động</td>
        <td class="text-center">2 điểm/hoạt động</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_3_1_b">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('3_1', '3_1_b', 2)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_3_1_b" class="rl-crit-data" data-parent-subcat="3_1" data-max="20" value="[]">
        </td>
    </tr>
<tr class="table-success text-success">
    <td></td>
   <td><b>- Tham gia các hoạt động về chính trị, xã hội: (20 điểm)</b></td>
    <td></td><td></td><td></td>
</tr>
<tr class="rl-level-3 bg-white" id="row_crit_3_1_c">
        <td></td>
        <td class="ps-4 text-dark">+ Tham gia các hoạt động, các buổi hội nghị, đại hội do Trường, tổ chức Đoàn – Hội tổ chức, triệu tập (Đại hội, Hội nghị, Hội nghị Lớp trưởng, tọa đàm về tình hình thời sự, chính trị…)</td>
        <td class="text-center">4 điểm/hoạt động</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_3_1_c">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('3_1', '3_1_c', 4)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
   
            <input type="hidden" id="data_3_1_c" class="rl-crit-data" data-parent-subcat="3_1" data-max="20" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_3_1_d">
        <td></td>
        <td class="ps-4 text-dark">Không tham gia (không có lý do chính đáng khi được triệu tập)</td>
        <td class="text-center">-4 điểm/hoạt động</td>
        <td class="text-center">
            <input type="number" id="direct_3_1_d" class="form-control form-control-sm mx-auto rl-direct-input fw-bold text-success text-center shadow-sm" style="width: 70px;" max="0" step="4" value="0" data-parent-subcat="3_1" data-max="20" oninput="if(this.value < -20) this.value = -20; calcRenLuyen()">
        </td>
    </tr>
<tr class="table-success text-success">
    <td></td>
   <td><b>- Tham gia đầy đủ và nghiêm túc các hoạt động văn hóa, văn nghệ, thể dục thể thao: (20 điểm)</b></td>
    <td></td><td></td><td></td>
</tr>
<tr class="rl-level-3 bg-white" id="row_crit_3_1_e">
        <td></td>
        <td class="ps-4 text-dark">+ Cấp lớp (tương đương)</td>
        <td class="text-center">1 điểm/hoạt động</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_3_1_e">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('3_1', '3_1_e', 1)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_3_1_e" class="rl-crit-data" data-parent-subcat="3_1" data-max="20" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_3_1_f">
        <td></td>
        <td class="ps-4 text-dark">+ Câp khoa (tương đương)</td>
        <td class="text-center">2 điểm/hoạt động</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_3_1_f">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('3_1', '3_1_f', 2)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_3_1_f" class="rl-crit-data" data-parent-subcat="3_1" data-max="20" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_3_1_g">
        <td></td>
        <td class="ps-4 text-dark">+ Cấp Trường (tương đương)</td>
        <td class="text-center">3 điểm/hoạt động</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_3_1_g">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('3_1', '3_1_g', 3)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_3_1_g" class="rl-crit-data" data-parent-subcat="3_1" data-max="20" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_3_1_h">
        <td></td>
        <td class="ps-4 text-dark">+ Cấp Tỉnh/Thành (tương đương) trở lên</td>
        <td class="text-center">4 điểm/hoạt động</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_3_1_h">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('3_1', '3_1_h', 4)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_3_1_h" class="rl-crit-data" data-parent-subcat="3_1" data-max="20" value="[]">
        </td>
    </tr>
<!-- Hàng tiêu đề tiểu mục (Màu hồng) -->
<tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="3" data-max="20" id="row_subcat_3_2">
    <td></td>
    <td class="fw-bold">Tham gia các hoạt động hiến máu, công ích hoặc các hoạt động an sinh xã hội (20 điểm)</td>
    <td class="text-center fw-bold">20 điểm</td>
    <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_3_2">0</td>
    <td></td>
</tr>
<tr class="rl-level-3 bg-white" id="row_crit_3_2_a">
        <td></td>
        <td class="ps-4 text-dark"></td>
        <td class="text-center">3 điểm/hoạt động</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_3_2_a">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('3_2', '3_2_a', 3)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_3_2_a" class="rl-crit-data" data-parent-subcat="3_2" data-max="20" value="[]">
        </td>
    </tr>
<tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="3" data-max="20" id="row_subcat_3_3">
    <td></td>
    <td class="fw-bold">Tham gia tuyên truyền phòng chống tội phạm và tệ nạn xã hội (20 điểm)</td>
    <td class="text-center fw-bold">20 điểm</td>
    <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_3_3">0</td>
    <td></td>
</tr>
<tr class="rl-level-3 bg-white" id="row_crit_3_3_a">
        <td></td>
        <td class="ps-4 text-dark"></td>
        <td class="text-center">3 điểm/hoạt động</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_3_3_a">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('3_3', '3_3_a', 3)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_3_3_a" class="rl-crit-data" data-parent-subcat="3_3" data-max="20" value="[]">
        </td>
    </tr>
<tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="3" data-max="20" id="row_subcat_3_4">
    <td></td>
    <td class="fw-bold">Sinh viên được kết nạp Đoàn Thanh niên Cộng sản Hồ Chí Minh (2 điểm)</td>
    <td class="text-center fw-bold">2 điểm</td>
    <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_3_4">0</td>
    <td></td>
</tr>
    <tr class="rl-level-3 bg-white" id="row_crit_3_4_a">
        <td></td>
        <td class="ps-4 text-dark"></td>
        <td class="text-center">2 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_3_4_a" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="3_4" data-score="2" onchange="calcRenLuyen()">
        </td>
    </tr>
<tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="3" data-max="20" id="row_subcat_3_5">
    <td></td>
    <td class="fw-bold">Sinh viên được kết nạp vào Đảng Cộng sản Việt Nam (3 điểm)</td>
    <td class="text-center fw-bold">3 điểm</td>
    <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_3_5">0</td>
    <td></td>
</tr>
    <tr class="rl-level-3 bg-white" id="row_crit_3_5_a">
        <td></td>
        <td class="ps-4 text-dark"></td>
        <td class="text-center">3 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_3_5_a" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="3_5" data-score="3" onchange="calcRenLuyen()">
        </td>
    </tr>
<tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="3" data-max="20" id="row_subcat_3_6">
    <td></td>
    <td class="fw-bold">Khen thưởng sinh viên đạt thành tích hoạt động chính trị, xã hội, văn hóa, văn nghệ, thể thao, phòng chống tội phạm và các tệ nạn xã hội. (20 điểm)</td>
    <td class="text-center fw-bold">20 điểm</td>
    <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_3_6">0</td>
    <td></td>
</tr>
<tr class="rl-level-3 bg-white" id="row_crit_3_6_a">
        <td></td>
        <td class="ps-4 text-dark">Cấp khoa (tương đương)</td>
        <td class="text-center">3 điểm/thành tích</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_3_6_a">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('3_6', '3_6_a', 3)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_3_6_a" class="rl-crit-data" data-parent-subcat="3_6" data-max="20" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_3_6_b">
        <td></td>
        <td class="ps-4 text-dark">Cấp Trường (tương đương) trở lên</td>
        <td class="text-center">4 điểm/thành tích</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_3_6_b">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('3_6', '3_6_b', 4)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_3_6_b" class="rl-crit-data" data-parent-subcat="3_6" data-max="20" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_3_6_c">
        <td></td>
        <td class="ps-4 text-dark">Cấp Tỉnh/Thành phố (tương đương)</td>
        <td class="text-center">5 điểm/thành tích</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_3_6_c">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('3_6', '3_6_c', 5)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_3_6_c" class="rl-crit-data" data-parent-subcat="3_6" data-max="20" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_3_6_d">
        <td></td>
        <td class="ps-4 text-dark">Cấp Trung ương</td>
        <td class="text-center">6 điểm/thành tích</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_3_6_d">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('3_6', '3_6_d', 6)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_3_6_d" class="rl-crit-data" data-parent-subcat="3_6" data-max="20" value="[]">
        </td>
    </tr>

 <tr class="rl-level-1" style="background-color: #f97316; color: white;" data-cat="4" data-max="25">
        <td class="text-center fw-bold">IV</td>
        <td class="fw-bold">ĐÁNH GIÁ VỀ Ý THỨC CÔNG DÂN TRONG QUAN HỆ CỘNG ĐỒNG</td>
        <td class="text-center fw-bold">Tối đa 25 điểm</td>
        <td class="text-center fs-5 fw-bold rl-cat-total" id="cat_total_4">0</td>
        <td></td>
    </tr>
 <tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="4" data-max="5" id="row_subcat_4_1">
        <td></td>
        <td class="fw-bold">Ý thức chấp hành và tham gia tuyên truyền các chủ trương của Đảng, chính sách pháp luật của Nhà nước trong cộng đồng (5 điểm)</td>
        <td class="text-center fw-bold">5 điểm</td>
        <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_4_1">0</td>
        <td></td>
    </tr>
        <tr class="rl-level-3 bg-white" id="row_crit_4_1_a">
        <td></td>
        <td class="ps-4 text-dark">Tích cực tìm hiểu và chấp hành tốt chủ trương, đường lối của Đảng, chính sách, pháp luật của Nhà nước</td>
        <td class="text-center">2.5 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_4_1_a" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="4_1" data-score="2.5" onchange="calcRenLuyen()">
        </td>
    </tr>
        <tr class="rl-level-3 bg-white" id="row_crit_4_1_b">
        <td></td>
        <td class="ps-4 text-dark">Tích cực tham gia hưởng ứng các buổi học tập, triển khai, tuyên truyền các chủ trương, đường lối của Đảng, chính sách, pháp luật của Nhà nước</td>
        <td class="text-center">2.5 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_4_1_b" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="4_1" data-score="2.5" onchange="calcRenLuyen()">
        </td>
    </tr>
 <tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="4" data-max="25" id="row_subcat_4_2">
        <td></td>
        <td class="fw-bold">Tham gia các hoạt động tình nguyện vì cộng đồng (25 điểm)</td>
        <td class="text-center fw-bold">25 điểm</td>
        <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_4_2">0</td>
        <td></td>
    </tr>
<tr class="table-success text-success">
    <td></td>
   <td><b>Có ý thức và tham gia các hoạt động tình nguyện vì cộng đồng (25 điểm)</b></td>
    <td></td><td></td><td></td>
</tr>
<tr class="rl-level-3 bg-white" id="row_crit_4_2_a">
        <td></td>
        <td class="ps-4 text-dark">+ Cấp lớp (tương đương)</td>
        <td class="text-center">2 điểm/hoạt động</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_4_2_a">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('4_2', '4_2_a', 2)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_4_2_a" class="rl-crit-data" data-parent-subcat="4_2" data-max="25" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_4_2_b">
        <td></td>
        <td class="ps-4 text-dark">+ Cấp khoa (tương đương)</td>
        <td class="text-center">3 điểm/hoạt động</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_4_2_b">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('4_2', '4_2_b', 3)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_4_2_b" class="rl-crit-data" data-parent-subcat="4_2" data-max="25" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_4_2_c">
        <td></td>
        <td class="ps-4 text-dark">+ Cấp Trường (tương đương) trở lên</td>
        <td class="text-center">4 điểm/hoạt động</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_4_2_c">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('4_2', '4_2_c', 4)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_4_2_c" class="rl-crit-data" data-parent-subcat="4_2" data-max="25" value="[]">
        </td>
    </tr>
 <tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="4" data-max="25" id="row_subcat_4_3">
        <td></td>
        <td class="fw-bold">Khen thưởng sinh viên tham gia các hoạt động vì cộng đồng có thành tích được ghi nhận, biểu dương, khen thưởng (25 điểm)</td>
        <td class="text-center fw-bold">25 điểm</td>
        <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_4_3">0</td>
        <td></td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_4_3_a">
        <td></td>
        <td class="ps-4 text-dark">Cấp khoa (tương đương)</td>
        <td class="text-center">3 điểm/thành tích</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_4_3_a">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('4_3', '4_3_a', 3)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_4_3_a" class="rl-crit-data" data-parent-subcat="4_3" data-max="25" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_4_3_b">
        <td></td>
        <td class="ps-4 text-dark">Cấp Trường (tương đương) trở lên</td>
        <td class="text-center">4 điểm/thành tích</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_4_3_b">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('4_3', '4_3_b', 4)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_4_3_b" class="rl-crit-data" data-parent-subcat="4_3" data-max="25" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_4_3_c">
        <td></td>
        <td class="ps-4 text-dark">Cấp Tỉnh/Thành phố (tương đương)</td>
        <td class="text-center">5 điểm/thành tích</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_4_3_c">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('4_3', '4_3_c', 5)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_4_3_c" class="rl-crit-data" data-parent-subcat="4_3" data-max="25" value="[]">
        </td>
    </tr>
<tr class="rl-level-3 bg-white" id="row_crit_4_3_d">
        <td></td>
        <td class="ps-4 text-dark">Cấp Trung ương</td>
        <td class="text-center">6 điểm/thành tích</td>
        <td class="text-center fw-bold text-success rl-crit-total" id="crit_total_4_3_d">0</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openActivityModal('4_3', '4_3_d', 6)">
                <i class="fa-solid fa-plus"></i> Thêm Hoạt động
            </button>
            <input type="hidden" id="data_4_3_d" class="rl-crit-data" data-parent-subcat="4_3" data-max="25" value="[]">
        </td>
    </tr>

 <tr class="rl-level-1" style="background-color: #f97316; color: white;" data-cat="5" data-max="10">
        <td class="text-center fw-bold">V</td>
        <td class="fw-bold">ĐÁNH GIÁ VỀ Ý THỨC VÀ KẾT QUẢ THAM GIA CÔNG TÁC PHỤ TRÁCH LỚP, CÁC ĐOÀN THỂ, TỔ CHỨC TRONG TRƯỜNG; ĐẠT THÀNH TÍCH XUẤT SẮC TRONG HỌC TẬP, RÈN LUYỆN</td>
        <td class="text-center fw-bold">Tối đa 10 điểm</td>
        <td class="text-center fs-5 fw-bold rl-cat-total" id="cat_total_5">0</td>
        <td></td>
    </tr>
<tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="5" data-max="3" id="row_subcat_5_1">
    <td></td>
    <td class="fw-bold">Hỗ trợ và tham gia tích cực vào các hoạt động chung của lớp, tập thể, của Trường (3 điểm)</td>
    <td class="text-center fw-bold">3 điểm</td>
    <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_5_1">0</td>
    <td></td>
</tr>
    <tr class="rl-level-3 bg-white" id="row_crit_5_1_a">
        <td></td>
        <td class="ps-4 text-dark"></td>
        <td class="text-center">3 điểm</td>
        <td class="text-center">
            <input type="checkbox" id="check_5_1_a" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_1" data-score="3" onchange="calcRenLuyen()">
        </td>
    </tr>
<tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="5" data-max="10" id="row_subcat_5_2">  
    <td></td>
    <td class="fw-bold">Đánh giá mức độ hoàn thành nhiệm vụ của sinh viên giữ một trong các chức vụ sau (đối với sinh viên đảm nhiệm nhiều chức vụ thì chọn chức vụ cao nhất) (10 điểm)</td>
    <td class="text-center fw-bold">10 điểm</td>
    <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_5_2">0</td>
    <td></td>
</tr>
<tr class="table-success text-success">
    <td></td>
   <td><b>- Ban cán sự lớp; Ban Chấp hành (BCH) chi đoàn – chi hội; ủy viên BCH Đoàn khoa - Liên Chi hội Sinh viên khoa; Ban chủ nhiệm các CLB-Đ-N; thành viên Ban tự quản KTX (3 điểm)</b></td>
    <td></td><td></td><td></td>
</tr>
<tr class="rl-level-3 bg-white" id="row_crit_5_2_1_a">
    <td></td>
    <td class="ps-4 text-dark">+ Hoàn thành Xuất sắc nhiệm vụ</td>
    <td class="text-center">3 điểm</td>
    <td class="text-center">
        <input type="radio" name="bcs_5_2" id="check_5_2_1_a" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_2" data-score="3" onchange="calcRenLuyen()">
    </td>
    <td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_2_1_b">
    <td></td>
    <td class="ps-4 text-dark">+ Hoàn thành Tốt nhiệm vụ</td>
    <td class="text-center">2 điểm</td>
    <td class="text-center">
        <input type="radio" name="bcs_5_2" id="check_5_2_1_b" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_2" data-score="2" onchange="calcRenLuyen()">
    </td>
    <td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_2_1_c">
    <td></td>
    <td class="ps-4 text-dark">+ Hoàn thành nhiệm vụ</td>
    <td class="text-center">1 điểm</td>
    <td class="text-center">
        <input type="radio" name="bcs_5_2" id="check_5_2_1_c" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_2" data-score="1" onchange="calcRenLuyen()">
    </td>
    <td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_2_1_d">
    <td></td>
    <td class="ps-4 text-dark">+ Không hoàn thành nhiệm vụ</td>
    <td class="text-center">-3 điểm</td>
    <td class="text-center">
        <input type="radio" name="bcs_5_2" id="check_5_2_1_d" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_2" data-score="-3" onchange="calcRenLuyen()">
    </td>
    <td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_2_1_e">
    <td></td>
    <td class="ps-4 text-dark">+ Không thuộc Ban cán sự lớp</td>
    <td class="text-center">0 điểm</td>
    <td class="text-center">
        <input type="radio" name="bcs_5_2" id="check_5_2_1_e" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_2" data-score="0" checked onchange="calcRenLuyen()">
    </td>
    <td></td>
</tr>
<!-- NHÓM: BÍ THƯ, PHÓ BÍ THƯ ĐOÀN KHOA; LCH TRƯỞNG, PHÓ; UV BCH ĐOÀN - HỘI TRƯỜNG; CHỦ NHIỆM, PHÓ CLB-Đ-N; TRƯỞNG, PHÓ BAN TỰ QUẢN KTX (4 ĐIỂM) -->
<tr class="table-success text-success">
    <td></td>
    <td><b>- Bí thư, phó Bí thư Đoàn khoa; Liên chi hội trưởng, liên chi hội phó; ủy viên BCH Đoàn Trường – Hội Sinh viên Trường; Chủ nhiệm, phó Chủ nhiệm CLB-Đ-N; Trưởng, Phó Ban tự quản KTX (4 điểm)</b></td>
    <td></td><td></td><td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_2_cbkhoa_a">
    <td></td>
    <td class="ps-4 text-dark">+ Hoàn thành Xuất sắc nhiệm vụ</td>
    <td class="text-center">4 điểm</td>
    <td class="text-center">
        <input type="radio" name="cb_khoa_clb_5_2" id="check_5_2_cbkhoa_a" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_2" data-score="4" onchange="calcRenLuyen()">
    </td>
    <td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_2_cbkhoa_b">
    <td></td>
    <td class="ps-4 text-dark">+ Hoàn thành Tốt nhiệm vụ</td>
    <td class="text-center">3 điểm</td>
    <td class="text-center">
        <input type="radio" name="cb_khoa_clb_5_2" id="check_5_2_cbkhoa_b" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_2" data-score="3" onchange="calcRenLuyen()">
    </td>
    <td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_2_cbkhoa_c">
    <td></td>
    <td class="ps-4 text-dark">+ Hoàn thành nhiệm vụ</td>
    <td class="text-center">2 điểm</td>
    <td class="text-center">
        <input type="radio" name="cb_khoa_clb_5_2" id="check_5_2_cbkhoa_c" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_2" data-score="2" onchange="calcRenLuyen()">
    </td>
    <td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_2_cbkhoa_d">
    <td></td>
    <td class="ps-4 text-dark">+ Không hoàn thành nhiệm vụ</td>
    <td class="text-center">-5 điểm</td>
    <td class="text-center">
        <input type="radio" name="cb_khoa_clb_5_2" id="check_5_2_cbkhoa_d" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_2" data-score="-5" onchange="calcRenLuyen()">
    </td>
    <td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_2_cbkhoa_e">
    <td></td>
    <td class="ps-4 text-dark">+ Không thuộc Ban cán sự lớp</td>
    <td class="text-center">0 điểm</td>
    <td class="text-center">
        <input type="radio" name="cb_khoa_clb_5_2" id="check_5_2_cbkhoa_e" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_2" data-score="0" checked onchange="calcRenLuyen()">
    </td>
    <td></td>
</tr>


<!-- NHÓM: ỦY VIÊN THƯỜNG VỤ ĐOÀN TRƯỜNG – BAN THƯ KÝ HỘI SINH VIÊN TRƯỜNG; CHI ỦY VIÊN CHI BỘ SINH VIÊN (4 ĐIỂM) -->
<tr class="table-success text-success">
    <td></td>
    <td><b>- Ủy viên Thường vụ Đoàn Trường – Ban Thư ký Hội Sinh viên Trường; Chi ủy viên Chi bộ Sinh viên (4 điểm)</b></td>
    <td></td><td></td><td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_2_uvtv_a">
    <td></td>
    <td class="ps-4 text-dark">+ Hoàn thành Xuất sắc nhiệm vụ</td>
    <td class="text-center">4 điểm</td>
    <td class="text-center">
        <input type="radio" name="uv_thuongvu_5_2" id="check_5_2_uvtv_a" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_2" data-score="4" onchange="calcRenLuyen()">
    </td>
    <td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_2_uvtv_b">
    <td></td>
    <td class="ps-4 text-dark">+ Hoàn thành Tốt nhiệm vụ</td>
    <td class="text-center">3 điểm</td>
    <td class="text-center">
        <input type="radio" name="uv_thuongvu_5_2" id="check_5_2_uvtv_b" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_2" data-score="3" onchange="calcRenLuyen()">
    </td>
    <td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_2_uvtv_c">
    <td></td>
    <td class="ps-4 text-dark">+ Hoàn thành nhiệm vụ</td>
    <td class="text-center">2 điểm</td>
    <td class="text-center">
        <input type="radio" name="uv_thuongvu_5_2" id="check_5_2_uvtv_c" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_2" data-score="2" onchange="calcRenLuyen()">
    </td>
    <td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_2_uvtv_d">
    <td></td>
    <td class="ps-4 text-dark">+ Không hoàn thành nhiệm vụ</td>
    <td class="text-center">-5 điểm</td>
    <td class="text-center">
        <input type="radio" name="uv_thuongvu_5_2" id="check_5_2_uvtv_d" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_2" data-score="-5" onchange="calcRenLuyen()">
    </td>
    <td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_2_uvtv_e">
    <td></td>
    <td class="ps-4 text-dark">+ Không thuộc Ban cán sự lớp</td>
    <td class="text-center">0 điểm</td>
    <td class="text-center">
        <input type="radio" name="uv_thuongvu_5_2" id="check_5_2_uvtv_e" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_2" data-score="0" checked onchange="calcRenLuyen()">
    </td>
    <td></td>
</tr>
<tr class="rl-level-2" style="background-color: #fce7f3; color: #9f1239;" data-parent-cat="5" data-max="10" id="row_subcat_5_3">  
    <td></td>
    <td class="fw-bold">Sinh viên đạt được các thành tích đặc biệt trong học tập, rèn luyện (chỉ tính mức khen thưởng cao nhất cho 01 nội dung) (10 điểm)</td>
    <td class="text-center fw-bold">10 điểm</td>
    <td class="text-center text-primary fs-5 fw-bold rl-subcat-total" id="subcat_total_5_3">0</td>
    <td></td>
</tr>
<tr class="table-success text-success">
    <td></td>
    <td><b>- Khen thưởng cấp Trường (10 điểm)</b></td>
    <td></td><td></td><td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_3_truong_a">
    <td></td>
    <td class="ps-4 text-dark">+ Danh hiệu “Sinh viên 5 Tốt”</td>
    <td class="text-center">4 điểm</td>
    <td class="text-center">
        <input type="radio" name="thanh_tich_5_3" id="check_5_3_truong_a" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_3" data-score="4" onchange="calcRenLuyen()">
    </td>
    <td class="text-center">
        <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openProofModal(this)">
            <i class="fa-solid fa-upload"></i> Tải minh chứng
        </button>
        <div class="rl-proof-list mt-2 d-flex flex-wrap justify-content-center"></div>
        <input type="hidden" id="proof_5_3_truong_a" class="rl-proof-data" value="[]">
    </td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_3_truong_b">
    <td></td>
    <td class="ps-4 text-dark">+ Danh hiệu “Thanh niên tiêu biểu làm theo lời Bác”</td>
    <td class="text-center">4 điểm</td>
    <td class="text-center">
        <input type="radio" name="thanh_tich_5_3" id="check_5_3_truong_b" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_3" data-score="4" onchange="calcRenLuyen()">
    </td>
    <td class="text-center">
        <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openProofModal(this)">
            <i class="fa-solid fa-upload"></i> Tải minh chứng
        </button>
        <div class="rl-proof-list mt-2 d-flex flex-wrap justify-content-center"></div>
        <input type="hidden" id="proof_5_3_truong_b" class="rl-proof-data" value="[]">
    </td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_3_truong_c">
    <td></td>
    <td class="ps-4 text-dark">+ Danh hiệu “Cán bộ Đoàn - Hội xuất sắc”, giấy khen hoàn thành xuất sắc công tác Đoàn – Hội.</td>
    <td class="text-center">4 điểm</td>
    <td class="text-center">
        <input type="radio" name="thanh_tich_5_3" id="check_5_3_truong_c" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_3" data-score="4" onchange="calcRenLuyen()">
    </td>
    <td class="text-center">
        <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openProofModal(this)">
            <i class="fa-solid fa-upload"></i> Tải minh chứng
        </button>
        <div class="rl-proof-list mt-2 d-flex flex-wrap justify-content-center"></div>
        <input type="hidden" id="proof_5_3_truong_c" class="rl-proof-data" value="[]">
    </td>
</tr>

<!-- ================= 2. KHEN THƯỞNG CẤP TỈNH, THÀNH PHỐ (10 ĐIỂM) ================= -->
<tr class="table-success text-success">
    <td></td>
    <td><b>- Khen thưởng cấp Tỉnh, Thành phố (tương đương) (10 điểm)</b></td>
    <td></td><td></td><td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_3_tinh_a">
    <td></td>
    <td class="ps-4 text-dark">+ Danh hiệu “Sinh viên 5 Tốt”</td>
    <td class="text-center">5 điểm</td>
    <td class="text-center">
        <input type="radio" name="thanh_tich_5_3" id="check_5_3_tinh_a" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_3" data-score="5" onchange="calcRenLuyen()">
    </td>
    <td class="text-center">
        <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openProofModal(this)">
            <i class="fa-solid fa-upload"></i> Tải minh chứng
        </button>
        <div class="rl-proof-list mt-2 d-flex flex-wrap justify-content-center"></div>
        <input type="hidden" id="proof_5_3_tinh_a" class="rl-proof-data" value="[]">
    </td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_3_tinh_b">
    <td></td>
    <td class="ps-4 text-dark">+ Đạt giải I, II, III Giải thưởng NCKH cấp Thành</td>
    <td class="text-center">5 điểm</td>
    <td class="text-center">
        <input type="radio" name="thanh_tich_5_3" id="check_5_3_tinh_b" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_3" data-score="5" onchange="calcRenLuyen()">
    </td>
    <td class="text-center">
        <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openProofModal(this)">
            <i class="fa-solid fa-upload"></i> Tải minh chứng
        </button>
        <div class="rl-proof-list mt-2 d-flex flex-wrap justify-content-center"></div>
        <input type="hidden" id="proof_5_3_tinh_b" class="rl-proof-data" value="[]">
    </td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_3_tinh_c">
    <td></td>
    <td class="ps-4 text-dark">+ Giấy khen của Thành Đoàn - Hội Sinh viên Thành phố về hoàn thành xuất sắc công tác Đoàn - Hội (cá nhân)</td>
    <td class="text-center">5 điểm</td>
    <td class="text-center">
        <input type="radio" name="thanh_tich_5_3" id="check_5_3_tinh_c" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_3" data-score="5" onchange="calcRenLuyen()">
    </td>
    <td class="text-center">
        <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openProofModal(this)">
            <i class="fa-solid fa-upload"></i> Tải minh chứng
        </button>
        <div class="rl-proof-list mt-2 d-flex flex-wrap justify-content-center"></div>
        <input type="hidden" id="proof_5_3_tinh_c" class="rl-proof-data" value="[]">
    </td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_3_tinh_d">
    <td></td>
    <td class="ps-4 text-dark">+ Các hình thức khen thưởng tương đương khác (do Hội đồng rèn luyện cấp Trường công nhận)</td>
    <td class="text-center">5 điểm</td>
    <td class="text-center">
        <input type="radio" name="thanh_tich_5_3" id="check_5_3_tinh_d" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_3" data-score="5" onchange="calcRenLuyen()">
    </td>
    <td class="text-center">
        <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openProofModal(this)">
            <i class="fa-solid fa-upload"></i> Tải minh chứng
        </button>
        <div class="rl-proof-list mt-2 d-flex flex-wrap justify-content-center"></div>
        <input type="hidden" id="proof_5_3_tinh_d" class="rl-proof-data" value="[]">
    </td>
</tr>

<!-- ================= 3. KHEN THƯỞNG CẤP TRUNG ƯƠNG (10 ĐIỂM) ================= -->
<tr class="table-success text-success">
    <td></td>
    <td><b>- Khen thưởng cấp Trung ương (tương đương) (10 điểm)</b></td>
    <td></td><td></td><td></td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_3_tw_a">
    <td></td>
    <td class="ps-4 text-dark">+ Danh hiệu “Sinh viên 5 Tốt”</td>
    <td class="text-center">7 điểm</td>
    <td class="text-center">
        <input type="radio" name="thanh_tich_5_3" id="check_5_3_tw_a" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_3" data-score="7" onchange="calcRenLuyen()">
    </td>
    <td class="text-center">
        <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openProofModal(this)">
            <i class="fa-solid fa-upload"></i> Tải minh chứng
        </button>
        <div class="rl-proof-list mt-2 d-flex flex-wrap justify-content-center"></div>
        <input type="hidden" id="proof_5_3_tw_a" class="rl-proof-data" value="[]">
    </td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_3_tw_b">
    <td></td>
    <td class="ps-4 text-dark">+ Danh hiệu “Sao Tháng Giêng”</td>
    <td class="text-center">7 điểm</td>
    <td class="text-center">
        <input type="radio" name="thanh_tich_5_3" id="check_5_3_tw_b" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_3" data-score="7" onchange="calcRenLuyen()">
    </td>
    <td class="text-center">
        <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openProofModal(this)">
            <i class="fa-solid fa-upload"></i> Tải minh chứng
        </button>
        <div class="rl-proof-list mt-2 d-flex flex-wrap justify-content-center"></div>
        <input type="hidden" id="proof_5_3_tw_b" class="rl-proof-data" value="[]">
    </td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_3_tw_c">
    <td></td>
    <td class="ps-4 text-dark">+ Đạt giải I, II, III Giải thưởng NCKH cấp Bộ</td>
    <td class="text-center">7 điểm</td>
    <td class="text-center">
        <input type="radio" name="thanh_tich_5_3" id="check_5_3_tw_c" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_3" data-score="7" onchange="calcRenLuyen()">
    </td>
    <td class="text-center">
        <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openProofModal(this)">
            <i class="fa-solid fa-upload"></i> Tải minh chứng
        </button>
        <div class="rl-proof-list mt-2 d-flex flex-wrap justify-content-center"></div>
        <input type="hidden" id="proof_5_3_tw_c" class="rl-proof-data" value="[]">
    </td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_3_tw_d">
    <td></td>
    <td class="ps-4 text-dark">+ Đạt giải Khuyến khích Giải thưởng NCKH cấp Bộ</td>
    <td class="text-center">6 điểm</td>
    <td class="text-center">
        <input type="radio" name="thanh_tich_5_3" id="check_5_3_tw_d" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_3" data-score="6" onchange="calcRenLuyen()">
    </td>
    <td class="text-center">
        <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openProofModal(this)">
            <i class="fa-solid fa-upload"></i> Tải minh chứng
        </button>
        <div class="rl-proof-list mt-2 d-flex flex-wrap justify-content-center"></div>
        <input type="hidden" id="proof_5_3_tw_d" class="rl-proof-data" value="[]">
    </td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_3_tw_e">
    <td></td>
    <td class="ps-4 text-dark">+ Bằng khen của Trung ương Đoàn – Trung ương Hội về hoàn thành xuất sắc công tác Đoàn – Hội (cá nhân)</td>
    <td class="text-center">6 điểm</td>
    <td class="text-center">
        <input type="radio" name="thanh_tich_5_3" id="check_5_3_tw_e" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_3" data-score="6" onchange="calcRenLuyen()">
    </td>
    <td class="text-center">
        <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openProofModal(this)">
            <i class="fa-solid fa-upload"></i> Tải minh chứng
        </button>
        <div class="rl-proof-list mt-2 d-flex flex-wrap justify-content-center"></div>
        <input type="hidden" id="proof_5_3_tw_e" class="rl-proof-data" value="[]">
    </td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_3_tw_f">
    <td></td>
    <td class="ps-4 text-dark">+ Bằng khen cấp Trung ương vì có thành tích xuất sắc trong công tác xã hội, giữ gìn an ninh trật tự, an toàn xã hội, hoạt động tình nguyện vì cộng đồng</td>
    <td class="text-center">6 điểm</td>
    <td class="text-center">
        <input type="radio" name="thanh_tich_5_3" id="check_5_3_tw_f" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_3" data-score="6" onchange="calcRenLuyen()">
    </td>
    <td class="text-center">
        <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openProofModal(this)">
            <i class="fa-solid fa-upload"></i> Tải minh chứng
        </button>
        <div class="rl-proof-list mt-2 d-flex flex-wrap justify-content-center"></div>
        <input type="hidden" id="proof_5_3_tw_f" class="rl-proof-data" value="[]">
    </td>
</tr>

<tr class="rl-level-3 bg-white" id="row_crit_5_3_tw_g">
    <td></td>
    <td class="ps-4 text-dark">+ Các hình thức khen thưởng tương đương khác (do Hội đồng rèn luyện cấp Trường công nhận)</td>
    <td class="text-center">6 điểm</td>
    <td class="text-center">
        <input type="radio" name="thanh_tich_5_3" id="check_5_3_tw_g" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_3" data-score="6" onchange="calcRenLuyen()">
    </td>
    <td class="text-center">
        <button class="btn btn-sm btn-outline-danger fw-bold shadow-sm" onclick="openProofModal(this)">
            <i class="fa-solid fa-upload"></i> Tải minh chứng
        </button>
        <div class="rl-proof-list mt-2 d-flex flex-wrap justify-content-center"></div>
        <input type="hidden" id="proof_5_3_tw_g" class="rl-proof-data" value="[]">
    </td>
</tr>

<!-- HÀNG MẶC ĐỊNH: KHÔNG ĐẠT THÀNH TÍCH ĐẶC BIỆT -->
<tr class="rl-level-3 bg-white" id="row_crit_5_3_none">
    <td></td>
    <td class="ps-4 text-dark">Không có thành tích đặc biệt trong học kỳ</td>
    <td class="text-center">0 điểm</td>
    <td class="text-center">
        <input type="radio" name="thanh_tich_5_3" id="check_5_3_none" class="form-check-input rl-check-input mx-auto shadow-sm" style="width: 24px; height: 24px; cursor: pointer;" data-parent-subcat="5_3" data-score="0" checked onchange="calcRenLuyen()">
    </td>
    <td></td>
</tr>
  

<!-- =============== TỔNG KẾT =============== -->
<tr style="background-color: #fef3c7; font-weight: bold; font-size: 16px; border-top: 2px solid #f59e0b;">
    <td colspan="3" class="text-end pe-4" style="color: #92400e;">
        <i class="fa-solid fa-calculator me-1"></i> TỔNG ĐIỂM ĐÁNH GIÁ:
    </td>
    <td class="text-center fs-3 fw-bold" style="color: #dc2626;" id="rlGrandTotal">0</td>
    <td></td>
</tr>
<tr style="background-color: #fef3c7; font-weight: bold; font-size: 16px; border-top: 1px dashed #fcd34d;">
    <td colspan="3" class="text-end pe-4" style="color: #92400e;">
        <i class="fa-solid fa-award me-1"></i> XẾP LOẠI:
    </td>
    <td class="text-center fs-4 fw-bold" style="color: #0f4c81;" id="rlRank">-</td>
    <td></td>
</tr>
</tbody>

  
        </table>
    </div>
</div>
<!-- KHU VỰC TỔNG HỢP LINK -->
<div id="tongHopSection" class="d-none">
    <header class="top-header d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div class="d-flex align-items-center">
            <button class="btn btn-light fw-bold shadow-sm me-3" onclick="openShareCodeSection()">
                <i class="fa-solid fa-arrow-left"></i> Trở lại
            </button>
            <div class="page-title"><i class="fa-solid fa-link"></i> Tổng hợp các liên kết quan trọng</div>
        </div>

        <div class="d-flex align-items-center gap-2 flex-wrap">
            <!-- Ô tìm kiếm nhanh link -->
            <div class="th-search-box">
                <i class="fa-solid fa-magnifying-glass"></i>
                <input type="text" id="txtSearchWebLinks" placeholder="Tìm tên hoặc mô tả link..." oninput="filterWebLinks()">
            </div>

            <button class="btn btn-sm fw-bold d-inline-flex align-items-center gap-2 shadow-sm" 
                    style="background-color: #ffffff; color: #0f172a; border: 1.5px solid #94a3b8; border-radius: 50px; padding: 7px 16px; font-size: 13.5px;" 
                    onclick="loadWebLinks()">
                <i class="fa-solid fa-clock-rotate-left" style="color: #2563eb; font-size: 14px;"></i> Làm mới
            </button>

            <button class="btn text-white fw-bold shadow-sm d-none" id="btnAddPersonalLink" onclick="openAddWebLinkModal()" 
                    style="background-color: #0f4c81; border-radius: 50px; padding: 7px 18px; font-size: 13.5px;">
                <i class="fa-solid fa-plus me-1"></i> Thêm Link Của Tôi
            </button>
        </div>
    </header>

    <!-- Nhóm 1: Liên kết Hệ thống -->
    <div class="th-section-heading" id="titleGlobalLinks" style="display:none;">
        <div class="th-heading-left">
            <span class="th-heading-icon"><i class="fa-solid fa-globe"></i></span>
            <span>Liên kết từ Hệ thống</span>
        </div>
        <span class="th-count-pill" id="countGlobalLinks">0</span>
    </div>
    <div class="row row-cols-2 row-cols-md-3 row-cols-lg-5 g-3 mb-4 th-links-grid" id="webLinksContainer"></div>

    <!-- Nhóm 2: Liên kết Cá nhân -->
    <div class="th-section-heading th-heading-personal mt-4 pt-4 border-top" id="titlePersonalLinks" style="display:none;">
        <div class="th-heading-left">
            <span class="th-heading-icon"><i class="fa-solid fa-star"></i></span>
            <span>Góc liên kết của tôi</span>
        </div>
        <span class="th-count-pill" id="countPersonalLinks">0</span>
    </div>
    <div class="row row-cols-2 row-cols-md-3 row-cols-lg-5 g-3 th-links-grid" id="personalLinksContainer"></div>
</div>

<!-- KHU VỰC KHO THƯ MỤC & TÀI LIỆU CÁ NHÂN -->
<div id="personalFolderSection" class="d-none">
    <header class="top-header pf-header">
        <div class="d-flex align-items-center gap-3">
            <button class="btn btn-light fw-bold shadow-sm border" style="border-radius: 50px; padding: 6px 14px;" onclick="openShareCodeSection()">
                <i class="fa-solid fa-arrow-left me-1"></i> Trở lại
            </button>
            <div class="page-title m-0">
                <i class="fa-solid fa-folder-tree text-warning"></i> Kho lưu trữ cá nhân
            </div>
        </div>

        <div class="pf-toolbar">
            <div class="pf-search-box">
                <i class="fa-solid fa-magnifying-glass"></i>
                <input type="text" id="txtSearchPersonalFolder" placeholder="Tìm thư mục, tệp, link..." oninput="renderPersonalFolderView()">
            </div>

            <button class="btn pf-btn pf-btn-refresh" onclick="fetchPersonalFolders()" title="Làm mới dữ liệu">
                <i class="fa-solid fa-rotate-right"></i> <span>Làm mới</span>
            </button>

            <button class="btn pf-btn pf-btn-folder" onclick="openPersonalFolderModal('folder')">
                <i class="fa-solid fa-folder-plus"></i> <span>Tạo thư mục</span>
            </button>

            <button class="btn pf-btn pf-btn-add" onclick="openPersonalFolderModal('link')">
                <i class="fa-solid fa-plus"></i> <span>Thêm tài liệu</span>
            </button>
        </div>
    </header>

    <!-- Thanh điều hướng đường dẫn (Breadcrumb) -->
    <div class="bg-white px-3 py-2 rounded-3 border shadow-sm mb-4 d-flex align-items-center justify-content-between flex-wrap gap-2">
        <nav aria-label="breadcrumb" class="m-0">
            <ol class="breadcrumb m-0 fw-bold" id="pfBreadcrumb" style="font-size: 14.5px;"></ol>
        </nav>
        <span class="badge bg-light text-secondary border" id="pfItemCount">0 mục</span>
    </div>

    <!-- Lưới hiển thị Thư mục, Tệp tin và Liên kết -->
    <div class="row g-3 mb-5" id="pfItemsContainer"></div>
</div>

<!-- MODAL THÊM / SỬA THƯ MỤC, LIÊN KẾT HOẶC TỆP TIN -->
<div class="modal fade" id="pfItemModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px;">
            <div class="modal-header text-white" style="background-color: #0f4c81;">
                <h6 class="modal-title m-0 fw-bold" id="pfModalTitle"><i class="fa-solid fa-plus me-2"></i>Thêm mới</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
                <input type="hidden" id="pfEditId" value="">
                <input type="hidden" id="pfItemType" value="link">

                <!-- Thanh chuyển đổi giữa Đường link và Tải tệp tin -->
                <div class="pf-mode-tabs d-none mb-3" id="pfResourceTabs">
                    <button type="button" class="pf-tab-btn active" id="pfTabLink" onclick="switchPfResourceTab('link')">
                        <i class="fa-solid fa-link me-1"></i> Đường liên kết
                    </button>
                    <button type="button" class="pf-tab-btn" id="pfTabFile" onclick="switchPfResourceTab('file')">
                        <i class="fa-solid fa-cloud-arrow-up me-1"></i> Tải tệp tin
                    </button>
                </div>

                <div class="mb-3">
                    <label class="form-label fw-bold small text-muted" id="pfLblTitle">Tên hiển thị <span class="text-danger">*</span></label>
                    <input type="text" id="pfInputTitle" class="form-control fw-bold" placeholder="VD: Tài liệu HK2, Đề cương ôn tập...">
                </div>

                <div class="mb-3 d-none" id="pfUrlGroup">
                    <label class="form-label fw-bold small text-muted">Đường dẫn (URL) <span class="text-danger">*</span></label>
                    <input type="text" id="pfInputUrl" class="form-control" placeholder="https://...">
                </div>

                <div class="mb-3 d-none" id="pfFileGroup">
                    <label class="form-label fw-bold small text-muted">Chọn tệp tin (PDF, Word, Excel, PPT, Ảnh) <span class="text-danger">*</span></label>
                    <input type="file" id="pfInputFile" class="form-control"
                           accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,image/*"
                           onchange="onPersonalFolderFileSelected(this)">
                    <small class="text-muted d-block mt-1" id="pfFileHint" style="font-size: 12px;">
                        Hỗ trợ: PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, JPG/PNG/WEBP (Tối đa 15MB)
                    </small>
                </div>

                <div class="mb-3">
                    <label class="form-label fw-bold small text-muted">Mô tả / Ghi chú ngắn</label>
                    <input type="text" id="pfInputDesc" class="form-control" placeholder="Không bắt buộc...">
                </div>

                <!-- Chọn màu cho Thư mục -->
                <div class="mb-2 d-none" id="pfFolderColorGroup">
                    <label class="form-label fw-bold small text-muted">Màu thư mục</label>
                    <select id="pfInputColor" class="form-select fw-bold">
                        <option value="#f59e0b">🟡 Vàng hổ phách (Mặc định)</option>
                        <option value="#0f4c81">🔵 Xanh Navy</option>
                        <option value="#0ea5e9">🩵 Xanh dương nhạt</option>
                        <option value="#10b981">🟢 Xanh lá</option>
                        <option value="#8b5cf6">🟣 Tím</option>
                        <option value="#e61d4a">🔴 Đỏ hồng</option>
                    </select>
                </div>

                <!-- Chọn icon cho Liên kết -->
                <div class="mb-2 d-none" id="pfLinkIconGroup">
                    <label class="form-label fw-bold small text-muted">Biểu tượng liên kết</label>
                    <select id="pfInputIcon" class="form-select">
                        <option value="fa-solid fa-link">🔗 Liên kết mặc định</option>
                        <option value="fa-brands fa-google-drive">📂 Google Drive</option>
                        <option value="fa-solid fa-file-pdf">📄 Tài liệu PDF</option>
                        <option value="fa-brands fa-youtube">📺 Video / YouTube</option>
                        <option value="fa-brands fa-github">🐙 GitHub / Code</option>
                        <option value="fa-solid fa-book">📚 Sách / Giáo trình</option>
                        <option value="fa-solid fa-star">⭐ Quan trọng</option>
                    </select>
                </div>
            </div>
            <div class="modal-footer border-0 bg-light">
                <button type="button" class="btn btn-light border fw-bold" data-bs-dismiss="modal">Hủy</button>
                <button type="button" class="btn text-white fw-bold px-4" style="background-color: #0f4c81;" id="btnSavePfItem" onclick="savePersonalFolderItem()">Lưu lại</button>
            </div>
        </div>
    </div>
</div>
<!-- MODAL 1: THÊM LIÊN KẾT CÁ NHÂN -->
<div class="modal fade" id="addWebLinkModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px;">
            <!-- Header Modal đổi thành #0f4c81 -->
            <div class="modal-header text-white" style="background-color: #0f4c81;">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-link me-2"></i>Thêm Liên Kết Cá Nhân</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
                <div class="form-floating mb-3">
                    <input type="text" id="pWebLinkTitle" class="form-control fw-bold" placeholder="Tên liên kết">
                    <label for="pWebLinkTitle">Tên liên kết ngắn gọn</label>
                </div>
                <div class="form-floating mb-3">
                    <input type="text" id="pWebLinkUrl" class="form-control" placeholder="https://...">
                    <label for="pWebLinkUrl">Đường dẫn URL (Bắt buộc)</label>
                </div>
                <div class="form-floating mb-3">
                    <input type="text" id="pWebLinkDesc" class="form-control" placeholder="Mô tả">
                    <label for="pWebLinkDesc">Mô tả ngắn (Không bắt buộc)</label>
                </div>
                <div class="form-floating mb-3">
                    <select id="pWebLinkIcon" class="form-select">
                        <option value="fa-solid fa-link">🔗 Biểu tượng Liên kết mặc định</option>
                        <option value="fa-solid fa-globe">🌐 Trang Web / Portal</option>
                        <option value="fa-solid fa-star">⭐ Yêu thích / Quan trọng</option>
                        <option value="fa-solid fa-bookmark">🔖 Thẻ ghi nhớ / Bookmark</option>
                        <option value="fa-solid fa-book">📚 Sách / Giáo trình</option>
                        <option value="fa-solid fa-graduation-cap">🎓 Trường học / Học thuật</option>
                        <option value="fa-solid fa-calculator">🧮 Máy tính / Toán học</option>
                        <option value="fa-solid fa-file-pdf">📄 File Tài liệu PDF</option>
                        <option value="fa-brands fa-google-drive">📂 Google Drive</option>
                        <option value="fa-solid fa-folder-open">📁 Thư mục / Folder</option>
                        <option value="fa-solid fa-cloud">☁️ Đám mây / Lưu trữ</option>
                        <option value="fa-solid fa-code">💻 Lập trình / Code</option>
                        <option value="fa-solid fa-laptop-code">🖥️ Công nghệ / Phần mềm</option>
                        <option value="fa-brands fa-github">🐙 Github / Source Code</option>
                        <option value="fa-brands fa-python">🐍 Ngôn ngữ Python</option>
                        <option value="fa-solid fa-database">🗄️ Cơ sở dữ liệu</option>
                        <option value="fa-brands fa-youtube">📺 YouTube / Video</option>
                        <option value="fa-solid fa-video">🎥 Video Call / Zoom / Meet</option>
                        <option value="fa-brands fa-facebook-messenger">💬 Messenger / Chat</option>
                        <option value="fa-solid fa-comments">🗣️ Diễn đàn / Thảo luận</option>
                        <option value="fa-solid fa-bullhorn">📢 Thông báo / Tin tức</option>
                        <option value="fa-solid fa-calendar-days">📅 Lịch học / Thời khóa biểu</option>
                        <option value="fa-solid fa-clock">⏰ Thời gian / Deadline</option>
                        <option value="fa-solid fa-list-check">✅ Checklist / Công việc</option>
                    </select>
                    <label for="pWebLinkIcon">Chọn Biểu tượng đại diện</label>
                </div>
            </div>
            <div class="modal-footer border-0">
                <button type="button" class="btn btn-light" data-bs-dismiss="modal">Hủy</button>
                <!-- Nút lưu đổi thành #0f4c81 -->
                <button type="button" class="btn text-white fw-bold px-4" style="background-color: #0f4c81;" onclick="savePersonalWebLink()" id="btnSaveWebLink">Lưu liên kết</button>
            </div>
        </div>
    </div>
</div>


<!-- MODAL 2: CHỈNH SỬA LIÊN KẾT CÁ NHÂN -->
<div class="modal fade" id="editWebLinkModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px;">
            <!-- Header Modal đổi thành #0f4c81 -->
            <div class="modal-header text-white" style="background-color: #0f4c81;">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-pen-to-square me-2"></i>Chỉnh Sửa Liên Kết Cá Nhân</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
                <input type="hidden" id="editPWebLinkRowIndex">
                <div class="form-floating mb-3">
                    <input type="text" id="editPWebLinkTitle" class="form-control fw-bold" placeholder="Tên liên kết">
                    <label for="editPWebLinkTitle">Tên liên kết ngắn gọn</label>
                </div>
                <div class="form-floating mb-3">
                    <input type="text" id="editPWebLinkUrl" class="form-control" placeholder="https://...">
                    <label for="editPWebLinkUrl">Đường dẫn URL (Bắt buộc)</label>
                </div>
                <div class="form-floating mb-3">
                    <input type="text" id="editPWebLinkDesc" class="form-control" placeholder="Mô tả">
                    <label for="editPWebLinkDesc">Mô tả ngắn</label>
                </div>
                <div class="form-floating mb-3">
                    <select id="editPWebLinkIcon" class="form-select">
                        <option value="fa-solid fa-link">🔗 Biểu tượng Liên kết mặc định</option>
                        <option value="fa-solid fa-globe">🌐 Trang Web / Portal</option>
                        <option value="fa-solid fa-star">⭐ Yêu thích / Quan trọng</option>
                        <option value="fa-solid fa-bookmark">🔖 Thẻ ghi nhớ / Bookmark</option>
                        <option value="fa-solid fa-book">📚 Sách / Giáo trình</option>
                        <option value="fa-solid fa-graduation-cap">🎓 Trường học / Học thuật</option>
                        <option value="fa-solid fa-calculator">🧮 Máy tính / Toán học</option>
                        <option value="fa-solid fa-file-pdf">📄 File Tài liệu PDF</option>
                        <option value="fa-brands fa-google-drive">📂 Google Drive</option>
                        <option value="fa-solid fa-folder-open">📁 Thư mục / Folder</option>
                        <option value="fa-solid fa-cloud">☁️ Đám mây / Lưu trữ</option>
                        <option value="fa-solid fa-code">💻 Lập trình / Code</option>
                        <option value="fa-solid fa-laptop-code">🖥️ Công nghệ / Phần mềm</option>
                        <option value="fa-brands fa-github">🐙 Github / Source Code</option>
                        <option value="fa-brands fa-python">🐍 Ngôn ngữ Python</option>
                        <option value="fa-solid fa-database">🗄️ Cơ sở dữ liệu</option>
                        <option value="fa-brands fa-youtube">📺 YouTube / Video</option>
                        <option value="fa-solid fa-video">🎥 Video Call / Zoom / Meet</option>
                        <option value="fa-brands fa-facebook-messenger">💬 Messenger / Chat</option>
                        <option value="fa-solid fa-comments">🗣️ Diễn đàn / Thảo luận</option>
                        <option value="fa-solid fa-bullhorn">📢 Thông báo / Tin tức</option>
                        <option value="fa-solid fa-calendar-days">📅 Lịch học / Thời khóa biểu</option>
                        <option value="fa-solid fa-clock">⏰ Thời gian / Deadline</option>
                        <option value="fa-solid fa-list-check">✅ Checklist / Công việc</option>
                    </select>
                    <label for="editPWebLinkIcon">Chọn Biểu tượng</label>
                </div>
            </div>
            <div class="modal-footer border-0">
                <button type="button" class="btn btn-light" data-bs-dismiss="modal">Hủy</button>
                <!-- Nút lưu đổi thành #0f4c81 -->
                <button type="button" class="btn text-white fw-bold px-4" style="background-color: #0f4c81;" onclick="saveEditPersonalWebLink()" id="btnSaveEditWebLink">Lưu thay đổi</button>
            </div>
        </div>
    </div>
</div>
<div id="tkbSection" class="d-none">
    <!-- HEADER TRANG LỊCH HỌC -->
    <header class="top-header tkb-page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div class="d-flex align-items-center gap-3">
            <div class="tkb-header-icon">
                <i class="fa-regular fa-calendar-days"></i>
            </div>
            <div>
                <div class="page-title m-0">Thời gian biểu & Deadlines</div>
                <div class="tkb-header-sub" id="tkbHeaderSubtitle">Theo dõi lịch học theo tuần và tiến độ công việc cá nhân</div>
            </div>
        </div>
        <div class="d-flex align-items-center gap-2 flex-wrap">
            <span class="tkb-stat-pill" id="tkbWeekStatsBadge">
                <i class="fa-solid fa-layer-group"></i> 0 buổi tuần này
            </span>
            <span class="tkb-tip-pill d-none d-xl-inline-flex" title="Nhấn giữ và kéo trên các ô tiết trống để tạo lịch nhanh">
                <i class="fa-solid fa-wand-magic-sparkles"></i> Kéo thả ô trống để thêm lịch nhanh
            </span>
        </div>
    </header>

    <!-- KHỐI ĐIỀU KHIỂN HỢP NHẤT (TẦNG 1: CHỌN TUẦN | TẦNG 2: LỌC & THAO TÁC) -->
    <div class="tkb-control-deck mb-4">
        <div class="nav-week-container m-0" style="height: auto;">
            <div class="row g-3 w-100 align-items-center m-0">
                <div class="col-md-3 ps-0">
                    <div class="select-floating-box">
                        <label>Năm học</label>
                        <select class="form-select" id="namHocSelect" onchange="onNamHocChange()">
                            <option value="">-- Chọn năm học --</option>
                        </select>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="select-floating-box">
                        <label>Học kỳ</label>
                        <select class="form-select" id="hocKySelect" onchange="onHocKyChange()">
                            <option value="">-- Chọn học kỳ --</option>
                        </select>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="select-floating-box">
                        <label>Tuần</label>
                        <select class="form-select" id="weekSelect" onchange="onWeekChange()">
                            <option value="">-- Chọn tuần --</option>
                        </select>
                    </div>
                </div>
                <div class="col-md-3 pe-0 d-flex justify-content-end">
                    <div class="tkb-week-stepper w-100">
                        <button class="btn btn-nav-square" onclick="changeWeekBtn(-1)" title="Tuần trước">
                            <i class="fa-solid fa-chevron-left"></i>
                        </button>
                        <button class="btn btn-hientai d-flex align-items-center justify-content-center gap-2" onclick="jumpToCurrentWeek(true)">
                            <i class="fa-regular fa-calendar-check"></i> Hiện tại
                        </button>
                        <button class="btn btn-nav-square" onclick="changeWeekBtn(1)" title="Tuần sau">
                            <i class="fa-solid fa-chevron-right"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Nơi JS tự đổ thanh lọc & nút thao tác (renderTkbToolBar) -->
        <div id="tkbToolbarHost"></div>
    </div>

    <!-- THANH VUỐT NGANG TRÊN ĐIỆN THOẠI -->
    <div class="tkb-mobile-swipe-bar d-flex justify-content-between align-items-center d-lg-none mb-2">
        <span class="tkb-swipe-hint">
            <i class="fa-solid fa-arrows-left-right fa-fade me-1"></i> Vuốt ngang để xem đủ 7 ngày
        </span>
        <div class="d-flex gap-2">
            <button class="btn btn-sm tkb-swipe-btn" onclick="document.querySelector('.table-box').scrollBy({left: -220, behavior: 'smooth'})">
                <i class="fa-solid fa-angle-left"></i> Trái
            </button>
            <button class="btn btn-sm tkb-swipe-btn" onclick="document.querySelector('.table-box').scrollBy({left: 220, behavior: 'smooth'})">
                Phải <i class="fa-solid fa-angle-right"></i>
            </button>
        </div>
    </div>

    <!-- BẢNG THỜI KHÓA BIỂU CHÍNH (GIỮ NGUYÊN .table-box ĐỂ XUẤT ẢNH 4K SẠCH) -->
    <div class="table-box">
        <table class="sched">
            <thead>
                <tr id="header-row">
                    <th>Buổi</th>
                    <th>Tiết</th>
                    <th id="th-day-2">Thứ 2</th>
                    <th id="th-day-3">Thứ 3</th>
                    <th id="th-day-4">Thứ 4</th>
                    <th id="th-day-5">Thứ 5</th>
                    <th id="th-day-6">Thứ 6</th>
                    <th id="th-day-7">Thứ 7</th>
                    <th id="th-day-8">Chủ nhật</th>
                </tr>
            </thead>
            <tbody id="tkb-body"></tbody>
        </table>
    </div>

    <!-- KHU VỰC DEADLINE CỦA TÔI -->
    <div class="online-box tkb-deadline-board d-none mb-5" id="deadlineBox">
        <div class="tkb-dl-header d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div class="d-flex align-items-center gap-2 flex-wrap">
                <span class="tkb-dl-title-icon"><i class="fa-solid fa-thumbtack"></i></span>
                <h2 class="online-title m-0">DEADLINE CỦA TÔI</h2>
                <span class="tkb-dl-counter-pill" id="tkbDeadlineCountBadge">0 việc</span>
            </div>
            <button class="btn btn-sm tkb-dl-add-btn" onclick="openAddDeadlineModal()">
                <i class="fa-solid fa-plus me-1"></i> Thêm Deadline
            </button>
        </div>
        <div class="online-grid" id="deadline-container"></div>
    </div>
</div>
<div id="gpaSection" class="d-none">
    <header class="top-header flex-column align-items-start gap-3">
        <div class="d-flex justify-content-between w-100 align-items-center flex-wrap gap-2">
            <div class="page-title"><i class="fa-solid fa-calculator"></i> Bảng tính điểm GPA Tích lũy</div>
            <div class="d-flex gap-2 flex-wrap">
                <button class="btn btn-sm text-white fw-bold shadow-sm px-3" style="background-color: #16a34a; border-radius: 8px;" onclick="openExportGpaExcelModal()">
                    <i class="fa-solid fa-file-excel me-1"></i> Xuất Excel
                </button>
                <button class="btn btn-sm btn-outline-secondary fw-bold" style="border-radius: 8px;" onclick="openGpaConfigModal()">
                    <i class="fa-solid fa-gear"></i> Cài đặt Ngành
                </button>
            </div>
        </div>
        
        <div id="gpaMajorFilters" class="d-none w-100 d-flex gap-2 p-1 bg-light rounded border">
            <button class="btn btn-sm flex-fill fw-bold active btn-major-filter" id="filterMajorAll" onclick="setGpaMajorFilter('all')">Tất cả</button>
            <button class="btn btn-sm flex-fill fw-bold btn-major-filter" id="filterMajor1" onclick="setGpaMajorFilter('1')">Ngành 1</button>
            <button class="btn btn-sm flex-fill fw-bold btn-major-filter" id="filterMajor2" onclick="setGpaMajorFilter('2')">Ngành 2</button>
        </div>
    </header>

    <div class="row g-4 mb-4" id="gpaStatsArea">
        </div>
<!-- Thêm nút này vào ngay đầu Modal gpaCourseModal -->
<div class="d-flex justify-content-between align-items-center mb-3 p-2 bg-light rounded border border-primary-subtle">
    <span class="fw-bold text-primary small"><i class="fa-solid fa-lightbulb me-1"></i> Tiết kiệm thời gian nhập liệu?</span>
    <button type="button" class="btn btn-sm text-white fw-bold shadow-sm" style="background-color: #0f4c81; border-radius: 8px;" onclick="openGpaSystemSelectModal()">
        <i class="fa-solid fa-list-check me-1"></i> Chọn từ Danh sách Hệ thống
    </button>
</div>
    <div class="tb-list-container shadow-sm mb-4 bg-white">
        <div class="tb-header-blue d-flex justify-content-between align-items-center">
            <span><i class="fa-solid fa-list-check me-2"></i> Chi tiết học phần</span>
            <button class="btn btn-sm btn-light fw-bold text-primary" onclick="openAddCourseGPAModal()">
                <i class="fa-solid fa-plus"></i> Thêm môn học
            </button>
        </div>
        <div id="gpaCourseList" class="p-0">
            </div>
    </div>
</div>
<!-- KHU VỰC TRANG HỒ SƠ CÁ NHÂN -->
<div id="profileSection" class="d-none">
    <header class="top-header d-flex justify-content-between align-items-center">
        <div class="page-title"><i class="fa-solid fa-address-card"></i> Hồ sơ cá nhân</div>
    </header>
    
    <div class="row g-4 mt-2">
        <!-- Cột Trái: Ảnh đại diện & Thông tin cơ bản -->
        <div class="col-12 col-md-4">
            <div class="data-card p-4 text-center h-100 d-flex flex-column justify-content-center">
                <div class="position-relative mx-auto mb-3" style="width: 120px; height: 120px;">
            <div id="profileAvatarContainer" class="d-flex align-items-center justify-content-center bg-light text-primary shadow-sm overflow-hidden" style="width: 120px; height: 120px; border-radius: 50%; font-size: 50px; border: 4px solid #0f4c81;">
                <i class="fa-solid fa-user-tie" id="profileAvatarIcon"></i>
                <img id="profileAvatarImg" src="" class="w-100 h-100 d-none" style="object-fit: cover;">
            </div>
            <!-- Nút bấm mở Modal đổi ảnh -->
            <button class="btn btn-sm btn-primary position-absolute bottom-0 end-0 rounded-circle shadow" onclick="openChangeAvatarModal()" title="Đổi ảnh đại diện" style="width: 36px; height: 36px; border: 2px solid white; background-color: #0f4c81;">
                <i class="fa-solid fa-camera"></i>
            </button>
        </div>
                <h4 class="fw-bold text-primary mb-1" id="pageProfileName">Đang tải...</h4>
                <p class="text-muted fw-bold mb-3" id="pageProfileMSSV">MSSV: ---</p>
                <div class="mb-4">
                    <span id="pageProfileRole" class="badge bg-secondary px-3 py-2 shadow-sm" style="font-size: 13px;">Sinh viên</span>
                </div>
                
                <hr class="text-muted opacity-25 mt-auto mb-4">
                
                <button class="btn btn-outline-primary w-100 fw-bold mb-3" onclick="openChangePasswordModal()" style="border-radius: 8px;">
                    <i class="fa-solid fa-key me-2"></i>Đổi mật khẩu
                </button>
                <button class="btn btn-outline-danger w-100 fw-bold" onclick="logoutStudent()" style="border-radius: 8px;">
                    <i class="fa-solid fa-right-from-bracket me-2"></i>Đăng xuất
                </button>
            </div>
        </div>
        
              <!-- Cột Phải: Chi tiết thông tin học thuật (Cho phép chỉnh sửa) -->
<div class="col-12 col-md-8">
    <div class="data-card p-4 p-md-5 h-100">
        <div class="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
            <h5 class="fw-bold text-primary m-0"><i class="fa-solid fa-circle-info me-2"></i>Thông tin học tập</h5>
            <button class="btn btn-primary fw-bold px-3 py-2 shadow-sm" onclick="saveUserProfile()" id="btnSaveProfile" style="border-radius: 8px;">
                <i class="fa-solid fa-floppy-disk me-2"></i>Lưu thay đổi
            </button>
        </div>
        
        <div class="row g-4">
            <div class="col-md-6">
                <label class="text-muted small fw-bold mb-1 text-uppercase">Chuyên ngành</label>
                <input type="text" id="profChuyenNganh" class="form-control p-3 bg-light border-primary-subtle fw-bold" style="font-size: 15.5px; color: #1e293b; border-radius: 8px;" placeholder="VD: Sư phạm Toán học">
            </div>
            <div class="col-md-6">
                <label class="text-muted small fw-bold mb-1 text-uppercase">Khoa quản lý</label>
                <input type="text" id="profKhoa" class="form-control p-3 bg-light border-primary-subtle fw-bold" style="font-size: 15.5px; color: #1e293b; border-radius: 8px;" placeholder="VD: Toán-Tin học">
            </div>
            <div class="col-md-6">
                <label class="text-muted small fw-bold mb-1 text-uppercase">Email liên hệ</label>
                <input type="text" id="profKhoaHoc" class="form-control p-3 bg-light border-primary-subtle fw-bold" style="font-size: 15.5px; color: #1e293b; border-radius: 8px;" placeholder="VD: 123@gmail.com">
            </div>
            <div class="col-md-6">
                <label class="text-muted small fw-bold mb-1 text-uppercase">Song ngành (nếu có)</label>
                <input type="text" id="profNhom" class="form-control p-3 bg-light border-primary-subtle fw-bold" style="font-size: 15.5px; color: #1e293b; border-radius: 8px;" placeholder=" ">
            </div>
        </div>
    </div>
</div>
    </div>
</div>
<div id="adminUserManageSection" class="d-none">
        <header class="top-header d-flex justify-content-between align-items-center">
            <div class="page-title" style="color: var(--accent-red);"><i class="fa-solid fa-users-gear"></i> Quản lý Dữ liệu Thành viên</div>
        </header>
        
        <div class="data-card p-4 mt-3 border-danger-subtle">
            <h5 class="fw-bold text-primary mb-3"><i class="fa-solid fa-magnifying-glass"></i> Tra cứu thành viên</h5>
            <div class="alert alert-light border-danger-subtle text-muted small mb-4">
                <i class="fa-solid fa-circle-info me-1"></i> Nhập MSSV của sinh viên để xem, thêm, sửa hoặc xóa Thời khóa biểu, Deadline, và Dữ liệu Đăng ký học phần.
            </div>
            
<!-- KHU VỰC QUẢN LÝ THÀNH VIÊN -->
<div class="input-group mb-4 shadow-sm" style="max-width: 450px;">
    <span class="input-group-text bg-white border-danger-subtle"><i class="fa-solid fa-users text-muted"></i></span>
    <select id="adminSearchMSSV" class="form-select border-danger-subtle fw-bold">
        <option value="">Đang tải danh sách sinh viên...</option>
    </select>
    <button class="btn text-white fw-bold px-4" style="background: var(--accent-red);" onclick="adminFetchUserData()">Tra cứu</button>

</div>
<!-- Bổ sung Nút & Bảng Lịch sử Truy cập vào adminUserManageSection -->
<!-- Bổ sung Nút & Bảng Lịch sử Truy cập vào adminUserManageSection -->
<div class="d-flex justify-content-between align-items-center mb-3">
    <h6 class="fw-bold text-primary m-0">
        <i class="fa-solid fa-clock-rotate-left me-2"></i>Lịch sử truy cập của Sinh viên
    </h6>
    <button class="btn btn-sm btn-outline-primary fw-bold" onclick="fetchUserAccessHistory()">
        <i class="fa-solid fa-rotate-right me-1"></i> Làm mới danh sách
    </button>
</div>

<div class="table-responsive bg-white rounded border shadow-sm mb-4" style="width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch;">
    <table class="table table-hover table-bordered align-middle text-center m-0" style="font-size: 14.5px; min-width: 1100px; width: 100%;">
        <thead class="text-center text-white" style="background-color: #0f4c81; font-size: 14.5px;">
            <tr>
                <th style="width: 5%; padding: 12px 6px;">STT</th>
                <th style="width: 9%; padding: 12px 6px;">MSSV</th>
                <th style="width: 16%; padding: 12px 6px;">Họ và Tên</th>
                <th style="width: 10%; padding: 12px 6px;">Lần đầu</th>
                <th style="width: 10%; padding: 12px 6px;">Phía trước 3</th>
                <th style="width: 10%; padding: 12px 6px;">Phía trước 2</th>
                <th style="width: 10%; padding: 12px 6px;">Phía trước 1</th>
                <th style="width: 10%; padding: 12px 6px;">Đang xem</th>
                <th style="width: 10%; padding: 12px 6px;">Lần cuối</th>
                <th style="width: 10%; padding: 12px 6px;">Trạng thái</th>
            </tr>
        </thead>
        <tbody id="accessHistoryTableBody">
            <tr>
                <td colspan="10" class="text-muted py-4">Bấm "Làm mới danh sách" để tải dữ liệu...</td>
            </tr>
        </tbody>
    </table>
</div>      
            <!-- Nơi đổ dữ liệu chi tiết của Sinh viên -->
            <div id="adminUserDetailArea" class="d-none mt-4">
                <!-- Dữ liệu sẽ được JS render vào đây -->
            </div>
        </div>
    </div>

<div class="modal fade" id="gpaCourseModal" tabindex="-1" aria-hidden="true">
<div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content border-0 shadow">
            <div class="modal-header bg-primary text-white">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-book me-2"></i>Thông tin học phần</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
                <input type="hidden" id="gpaEditId" value="">
                
                <div class="row g-3 mb-3">
                    <div class="col-md-3">
                        <label class="form-label fw-bold">Mã HP</label>
                        <input type="text" id="gpaCourseCode" class="form-control" placeholder="VD: COMP1013">
                    </div>
                    <div class="col-md-4">
                        <label class="form-label fw-bold">Tên môn học</label>
                        <input type="text" id="gpaCourseName" class="form-control" placeholder="VD: Lập trình nâng cao">
                    </div>
                    <div class="col-md-2">
                        <label class="form-label fw-bold">Tín chỉ</label>
                        <input type="number" id="gpaCourseCredits" class="form-control" min="0" value="3">
                    </div>
<div class="col-md-3">
    <label class="form-label fw-bold">Phân loại</label>
    <select id="gpaCourseType" class="form-select" onchange="toggleElectiveNote()">
        <option value="cn_bb">Chuyên ngành - Bắt buộc</option>
        <option value="cn_tc">Chuyên ngành - Tự chọn</option>
        <option value="mc_bb">Môn chung - Bắt buộc</option>
        <option value="mc_tc">Môn chung - Tự chọn</option>
        <option value="gdtc_bb">GDTC/GDQP - Bắt buộc</option>
        <option value="gdtc_tc">GDTC/GDQP - Tự chọn</option>
        <!-- Giữ các tùy chọn cũ (ẩn đi) để không bị lỗi dữ liệu đã lưu trước đây -->
        <option value="chuyen_nganh" style="display: none;">Chuyên ngành (Cũ)</option>
        <option value="mon_chung" style="display: none;">Môn chung (Cũ)</option>
        <option value="ngoai_le" style="display: none;">Ngoại lệ (Cũ)</option>
    </select>
</div>

<!-- Khối nhập Ghi chú nhóm môn Tự chọn (Ẩn mặc định) -->
<div class="col-md-12 d-none" id="gpaElectiveNoteGroup">
    <label class="form-label fw-bold text-info"><i class="fa-solid fa-layer-group me-1"></i> Nhóm môn Tự chọn / Ghi chú</label>
    <input type="text" id="gpaCourseNote" class="form-control border-info bg-light" placeholder="VD: Nhóm kỹ năng mềm, Định hướng ứng dụng...">
</div>                </div>
                
                <div class="row g-3 mb-3" id="gpaMajorSelectionGroup" style="display: none;">
                    <div class="col-12">
                        <label class="form-label fw-bold text-primary">Thuộc ngành học nào? (Có thể chọn cả 2 nếu được chuyển điểm)</label>
                        <div class="d-flex gap-4 p-2 bg-light rounded border">
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" id="gpaBelongsToMajor1" value="1" checked>
                                <label class="form-check-label fw-bold" for="gpaBelongsToMajor1" id="lblMajor1Name">Ngành 1</label>
                            </div>
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" id="gpaBelongsToMajor2" value="2">
                                <label class="form-check-label fw-bold" for="gpaBelongsToMajor2" id="lblMajor2Name">Ngành 2</label>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                        <label class="form-label fw-bold small text-muted">Năm học</label>
                        <input type="text" id="gpaCourseNamHoc" class="form-control" placeholder="VD: 2026-2027 (Để trống nếu tự nhận diện)">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label fw-bold small text-muted">Học kỳ</label>
                        <select id="gpaCourseHocKy" class="form-select">
                            <option value="">-- Tự động theo hệ thống --</option>
                            <option value="Học kỳ 1">Học kỳ 1</option>
                            <option value="Học kỳ 2">Học kỳ 2</option>
                            <option value="Học kỳ hè">Học kỳ hè</option>
                        </select>
                    </div>
                <hr>
                
                <div class="mb-3 bg-light p-2 rounded border border-primary-subtle">
                    <div class="form-check form-switch custom-switch-pro d-flex align-items-center">
                        <input class="form-check-input shadow-sm me-2" type="checkbox" id="gpaIsRetake" onchange="toggleGPARetakeCols()" style="cursor: pointer; width: 40px; height: 20px;">
                        <label class="form-check-label fw-bold text-primary" for="gpaIsRetake" style="cursor: pointer; padding-top: 2px;">
                            <i class="fa-solid fa-rotate-right me-1"></i> Bật chế độ nhập điểm Cải thiện / Học lại (Lần 2, Lần 3)
                        </label>
                    </div>
                </div>
                
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <label class="form-label fw-bold m-0 text-danger">Các cột điểm (Tổng % phải = 100%)</label>
                    <button class="btn btn-sm btn-outline-success fw-bold" onclick="addGPAColumnInput()">
                        <i class="fa-solid fa-plus"></i> Thêm cột điểm
                    </button>
                </div>
                
                <div id="gpaColumnsContainer" class="d-flex flex-column gap-2 mb-2">
                    </div>
                <small id="gpaPercentWarning" class="text-danger fw-bold d-none">Tổng tỷ lệ phần trăm đang khác 100%!</small>
            </div>
            <div class="modal-footer border-0">
                <button type="button" class="btn btn-light" data-bs-dismiss="modal">Hủy</button>
                <button type="button" class="btn btn-primary px-4 fw-bold" onclick="saveGPACourse()" id="btnSaveGPA">Lưu học phần</button>
            </div>
        </div>
    </div>
</div>
<!-- MODAL CHỌN CHẾ ĐỘ XUẤT EXCEL KẾT QUẢ HỌC TẬP -->
<div class="modal fade" id="exportGpaExcelModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 18px; overflow: hidden;">
            <div class="modal-header text-white" style="background-color: #0f4c81;">
                <h6 class="modal-title m-0 fw-bold text-uppercase">
                    <i class="fa-solid fa-file-excel me-2"></i>Xuất Kết Quả Học Tập (Excel)
                </h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4 bg-white">
                <!-- 1. CHỌN CHẾ ĐỘ XUẤT -->
                <label class="form-label fw-bold text-primary small mb-2">
                    <i class="fa-solid fa-sliders me-1"></i> Chọn phạm vi xuất bảng điểm
                </label>
                <div class="btn-group w-100 mb-3 shadow-sm" role="group">
                    <input type="radio" class="btn-check" name="expGpaMode" id="expGpaModeSem" value="semester" checked onchange="onChangeExportGpaMode()">
                    <label class="btn btn-outline-primary fw-bold btn-sm py-2" for="expGpaModeSem">
                        <i class="fa-solid fa-calendar-day me-1"></i> Theo Học kỳ
                    </label>

                    <input type="radio" class="btn-check" name="expGpaMode" id="expGpaModeYear" value="year" onchange="onChangeExportGpaMode()">
                    <label class="btn btn-outline-primary fw-bold btn-sm py-2" for="expGpaModeYear">
                        <i class="fa-regular fa-calendar me-1"></i> Theo Năm học
                    </label>

                    <input type="radio" class="btn-check" name="expGpaMode" id="expGpaModeAll" value="all" onchange="onChangeExportGpaMode()">
                    <label class="btn btn-outline-primary fw-bold btn-sm py-2" for="expGpaModeAll">
                        <i class="fa-solid fa-layer-group me-1"></i> Tất cả
                    </label>
                </div>

                <!-- 2. BỘ LỌC NĂM HỌC & HỌC KỲ (TỰ ẨN/HIỆN THEO CHẾ ĐỘ) -->
                <div class="row g-3 mb-3" id="expGpaFilterRow">
                    <div class="col-md-6" id="expGpaNamHocWrap">
                        <label class="form-label fw-bold text-secondary small">Năm học</label>
                        <select id="expGpaNamHoc" class="form-select fw-bold border-primary-subtle" onchange="updateExportGpaPreview()"></select>
                    </div>
                    <div class="col-md-6" id="expGpaHocKyWrap">
                        <label class="form-label fw-bold text-secondary small">Học kỳ</label>
                        <select id="expGpaHocKy" class="form-select fw-bold border-primary-subtle" onchange="updateExportGpaPreview()">
                            <option value="Học kỳ 1">Học kỳ 1</option>
                            <option value="Học kỳ 2">Học kỳ 2</option>
                            <option value="Học kỳ hè">Học kỳ hè</option>
                        </select>
                    </div>
                </div>

                <!-- Ghi chú khi chọn chế độ "Tất cả" -->
                <div id="expGpaAllHint" class="alert alert-light border border-primary-subtle small text-muted py-2 px-3 mb-3 d-none">
                    <i class="fa-solid fa-circle-info text-primary me-1"></i>
                    Xuất bảng tổng hợp toàn khóa (không chia học kỳ). Các môn học nhiều lần sẽ tự động giữ lại kết quả cao nhất.
                </div>

                <!-- Chỉ hiện khi sinh viên bật chế độ Song ngành -->
                <div class="mb-3 d-none" id="expGpaMajorGroup">
                    <label class="form-label fw-bold text-secondary small">Ngành học cần xuất</label>
                    <select id="expGpaMajor" class="form-select fw-bold border-primary-subtle" onchange="updateExportGpaPreview()">
                        <option value="all">Tất cả các ngành</option>
                        <option value="1">Ngành 1</option>
                        <option value="2">Ngành 2</option>
                    </select>
                </div>

                <!-- 3. XEM TRƯỚC THỐNG KÊ NHANH -->
                <div class="p-3 rounded-3 border" style="background: #f8fafc; border-color: #cbd5e1 !important;">
                    <div class="d-flex justify-content-between align-items-center small fw-bold text-secondary mb-1">
                        <span>Số học phần sẽ xuất:</span>
                        <span class="text-primary fs-6" id="expGpaPreviewCount">0 môn</span>
                    </div>
                    <div class="d-flex justify-content-between align-items-center small fw-bold text-secondary">
                        <span>GPA (Hệ 4.0 / Hệ 10):</span>
                        <span class="text-danger" id="expGpaPreviewScore">0.00 / 0.00</span>
                    </div>
                </div>
            </div>
            <div class="modal-footer border-0 bg-light d-flex justify-content-end gap-2">
                <button type="button" class="btn btn-light border fw-bold px-4" style="border-radius: 50px;" data-bs-dismiss="modal">Hủy</button>
                <button type="button" class="btn text-white fw-bold px-4 shadow-sm" id="btnConfirmExportGpaExcel" style="background-color: #16a34a; border-radius: 50px;" onclick="confirmExportGpaToExcel()">
                    <i class="fa-solid fa-download me-2"></i>Xuất file Excel
                </button>
            </div>
        </div>
    </div>
</div>
<div class="modal fade" id="gpaConfigModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content border-0 shadow">
            <div class="modal-header bg-secondary text-white">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-gear me-2"></i>Cài đặt Song ngành</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
                <div class="form-check form-switch custom-switch-pro mb-3">
                    <input class="form-check-input shadow-sm" type="checkbox" id="enableDoubleMajor" onchange="toggleDoubleMajorConfig()" style="cursor: pointer; width: 40px; height: 20px;">
                    <label class="form-check-label fw-bold ms-2 mt-1" for="enableDoubleMajor">Có học Ngành 2</label>
                </div>
                
                <div id="doubleMajorConfigArea" class="d-none">
                    <div class="mb-3">
                        <label class="form-label fw-bold small text-muted">Tên Ngành 1</label>
                        <input type="text" id="configMajor1Name" class="form-control fw-bold" placeholder="VD: Sư phạm Toán">
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-bold small text-muted">Tên Ngành 2</label>
                        <input type="text" id="configMajor2Name" class="form-control fw-bold" placeholder="VD: Ngôn ngữ Anh">
                    </div>
                </div>
            </div>
            <div class="modal-footer border-0">
                <button type="button" class="btn btn-secondary px-4 fw-bold w-100" onclick="saveGpaConfig()">Lưu cài đặt</button>
            </div>
        </div>
    </div>
</div>
<!-- KHU VỰC DANH MỤC KHUNG CÁC HỌC PHẦN (COURSE HUB) -->
<div id="courseHubSection" class="d-none">
    <header class="top-header d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div class="page-title">
            <i class="fa-solid fa-Graduation-cap" style="color: #0f4c81;"></i> Không Gian Các Học Phần
        </div>
        <div class="d-flex align-items-center gap-2 flex-wrap">
            <div class="input-group input-group-sm shadow-sm" style="width: 260px; border-radius: 50px; overflow: hidden; border: 1.5px solid #cbd5e1;">
                <span class="input-group-text bg-white border-0 ps-3"><i class="fa-solid fa-magnifying-glass text-muted"></i></span>
                <input type="text" id="txtSearchCourseHub" class="form-control border-0 fw-bold" placeholder="Tìm nhanh học phần..." onkeyup="filterCourseHubCards()">
            </div>
            
        </div>
    </header>

    <!-- Nơi đổ các khung thẻ Học phần được phân nhóm theo Học kỳ -->
    <div id="courseHubCardsContainer" class="mb-5"></div>
</div>

<div id="courseSection">
    <header class="top-header d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div class="d-flex align-items-center gap-3">
            <!-- Nút quay lại Khung Học Phần (Tự động ẩn khi xem Thông báo, hiện khi xem Môn học) -->
            <button id="btnBackToCourseHub" class="btn btn-light fw-bold shadow-sm d-none align-items-center gap-2" 
                    style="border-radius: 50px; padding: 6px 16px; border: 1.5px solid #cbd5e1; color: #0f4c81;" 
                    onclick="openCourseHubView()">
                <i class="fa-solid fa-arrow-left"></i> Các học phần
            </button>
            <div class="page-title m-0" id="courseHeaderTitle">
    <i class="fa-solid fa-book-open"></i> APMA K51 HCMUE</div>
        </div>

        <!-- KHU VỰC BÊN PHẢI: GỒM CỤM ĐỒNG HỒ VÀ NÚT LÀM MỚI -->
        <div class="d-flex align-items-center gap-3 ms-auto flex-wrap">
            
            {{COURSE_HEADER_CLOCK}}

            <!-- Nút Làm Mới Nguyên Bản -->
            <button class="btn btn-sm fw-bold d-inline-flex align-items-center gap-2 shadow-sm" 
                    style="background-color: #ffffff; color: #0f172a; border: 1.5px solid #94a3b8; border-radius: 50px; padding: 6px 18px; font-size: 14px;" 
                    onclick="refreshCurrentCourseData()">
                <i class="fa-solid fa-clock-rotate-left" style="color: #2563eb; font-size: 15px;"></i> Làm mới
            </button>
        </div>
    </header>


<div id="adminAddRowArea" class="instructor-card d-none mb-3 p-0" style="border-left-color: var(--accent-red); overflow: hidden;">
    <!-- Thanh công cụ Admin chứa 2 nút Toggle -->
    <div class="d-flex justify-content-between align-items-center p-3 flex-wrap gap-2" style="background-color: #fff1f2;">
        <div class="d-flex align-items-center gap-2">
            <button class="btn btn-danger fw-bold shadow-sm" onclick="$('#adminAddFormContent').slideToggle();">
                <i class="fa-solid fa-plus-circle me-1"></i> Mở / Đóng Bảng Thêm
            </button>
           <button class="btn btn-warning fw-bold shadow-sm text-dark" onclick="toggleAdminActions()">
    <i class="fa-solid fa-pen-ruler me-1"></i> Bật / Tắt Cột Thao Tác
</button>
            <!-- NÚT MỚI: CHUYỂN ĐỔI GÓC NHÌN BÀI ẨN/HIỆN -->
            <!-- NÚT MỚI: CHUYỂN ĐỔI GÓC NHÌN BÀI ẨN/HIỆN -->
            <button type="button" class="btn btn-secondary fw-bold shadow-sm text-white d-none" id="btnToggleHiddenPosts" onclick="toggleAdminShowHidden();">
                <i class="fa-solid fa-eye me-1"></i> Ẩn/Hiện
            </button>
        </div>
        <h6 class="m-0 d-none d-md-block" style="color: var(--accent-red);"><i class="fa-solid fa-user-shield"></i> Bảng Điều Khiển Admin</h6>
    </div>
    
    <!-- Khung nhập liệu (Ẩn mặc định) -->
    <div id="adminAddFormContent" class="p-3 p-md-4" style="display: none; border-top: 1px dashed #fecaca;">
        <div class="row g-3 mb-3">
            <div class="col-md-2">
                <label class="form-label fw-bold small text-muted">STT / Trạng thái (Cột 1)</label>
                <input type="text" id="txtCol1" class="form-control" placeholder="VD: 1, 2 hoặc NEW...">
            </div>
            <div class="col-md-4">
                <label class="form-label fw-bold small text-muted">Tiêu đề (Cột 2)</label>
                <input type="text" id="txtCol2" class="form-control" placeholder="Nhập tiêu đề học phần/thông báo...">
            </div>
            <div class="col-md-6">
                <label class="form-label fw-bold small text-muted">Nội dung chi tiết (Cột 3)</label>
                <textarea id="txtCol3" class="form-control" rows="3" placeholder="Nhập nội dung chi tiết bài viết..."></textarea>
            </div>
            <div class="col-md-3">
                <label class="form-label fw-bold small text-muted">Ngày đăng (Cột 4)</label>
                <input type="text" id="txtCol4" class="form-control" placeholder="VD: 02/07/2026">
            </div>
            <div class="col-md-3">
                <label class="form-label fw-bold small text-muted">Ngày cập nhật (Cột 5)</label>
                <input type="text" id="txtCol5" class="form-control" placeholder="Để trống nếu chưa có">
            </div>
            <div class="col-md-3">
                <label class="form-label fw-bold small text-muted">Đường link đính kèm (Cột 6)</label>
                <input type="text" id="txtCol6" class="form-control" placeholder="https://...">
            </div>
            <div class="col-md-3">
                <label class="form-label fw-bold small text-muted">Ghi chú (Cột 7)</label>
                <input type="text" id="txtCol7" class="form-control" placeholder="Ghi chú thêm...">
            </div>
        </div>
        <div class="d-flex flex-wrap gap-2 mt-2">
            <button class="btn text-white fw-bold px-4" style="background: var(--accent-red);" onclick="submitRowData()" id="btnSubmitRow">
                <i class="fa-solid fa-arrow-up-from-bracket me-2"></i> Chèn lên đầu bảng
            </button>
            <button class="btn btn-outline-danger fw-bold px-4" onclick="submitRowBottomData()" id="btnSubmitRowBottom">
                <i class="fa-solid fa-arrow-down-to-bracket me-2"></i> Chèn xuống cuối bảng
            </button>
        </div>
    </div>
</div>
<!-- 1. MODAL CHÈN DÒNG (INSERT ROW) CHO ADMIN -->
<div class="modal fade" id="insertRowModal" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered" style="max-width: 95vw;">
        <div class="modal-content border-0 shadow">
            <div class="modal-header bg-success text-white">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-plus me-2"></i>Chèn dữ liệu xuống dưới hàng này</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4" style="background-color: #f8fafc;">
                <div class="row g-4">
                    <!-- Cột Trái: Form Nhập -->
                    <div class="col-lg-6">
                        <div class="bg-white p-3 rounded shadow-sm border border-success-subtle h-100">
                            <div class="row g-3">
                                <div class="col-md-4"><label class="form-label fw-bold small text-muted">STT / Trạng thái (Cột 1)</label><input type="text" id="insertCol1" class="form-control"></div>
                                <div class="col-md-8"><label class="form-label fw-bold small text-muted">Tiêu đề (Cột 2)</label><input type="text" id="insertCol2" class="form-control"></div>
                                <div class="col-12"><label class="form-label fw-bold small text-muted">Nội dung chi tiết (Cột 3)</label><textarea id="insertCol3" class="form-control" rows="3"></textarea></div>
                                <div class="col-md-6"><label class="form-label fw-bold small text-muted">Ngày đăng (Cột 4)</label><input type="text" id="insertCol4" class="form-control"></div>
                                <div class="col-md-6"><label class="form-label fw-bold small text-muted">Ngày cập nhật (Cột 5)</label><input type="text" id="insertCol5" class="form-control"></div>
                                <div class="col-md-6"><label class="form-label fw-bold small text-muted">Đường link đính kèm (Cột 6)</label><input type="text" id="insertCol6" class="form-control"></div>
                                <div class="col-md-6"><label class="form-label fw-bold small text-muted">Ghi chú (Cột 7)</label><input type="text" id="insertCol7" class="form-control"></div>
                            </div>
                        </div>
                    </div>
                    <!-- Cột Phải: Xem Trước -->
                    <div class="col-lg-6">
                        <div class="p-4 rounded shadow-sm border border-success-subtle bg-white h-100 overflow-auto" style="max-height: 70vh;">
                            <h6 class="fw-bold text-success mb-3 border-bottom pb-2"><i class="fa-solid fa-eye me-2"></i>Xem trước chèn dữ liệu</h6>
                            <div class="tb-detail-title-small text-danger fw-bold mb-2" id="insertPreviewTitle" style="font-size: 20px; word-break: break-word;">[Tiêu đề sẽ hiển thị ở đây]</div>
                            <div class="tb-detail-dates mb-3 text-muted border-bottom pb-2" style="font-size: 14px;">
                                <i class="fa-regular fa-calendar"></i> Ngày đăng: <span id="insertPreviewDate">Vừa xong</span>
                            </div>
                            <div class="tb-detail-main-content" id="insertPreviewContent" style="font-size: 16px; line-height: 1.6; color: #1e293b; overflow-wrap: break-word;">
                                <span class="text-muted fst-italic">[Nội dung bài đăng sẽ hiển thị ở đây]</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="modal-footer border-0 bg-light">
                <button type="button" class="btn btn-light fw-bold shadow-sm border" data-bs-dismiss="modal">Hủy</button>
                <button type="button" class="btn btn-success px-4 fw-bold shadow-sm" onclick="saveInsertRow()" id="btnSaveInsertRow"><i class="fa-solid fa-check me-1"></i> Chèn nội dung</button>
            </div>
        </div>
    </div>
</div>

<!-- 2. MODAL SỬA DÒNG (EDIT ROW) CHO ADMIN -->
<div class="modal fade" id="editRowModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered" style="max-width: 95vw;">
        <div class="modal-content border-0 shadow">
            <div class="modal-header bg-warning text-dark">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-pen-to-square me-2"></i>Chỉnh sửa thông tin hàng dữ liệu</h6>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4" style="background-color: #f8fafc;">
                <div class="row g-4">
                    <!-- Cột Trái: Form Nhập -->
                    <div class="col-lg-6">
                        <div class="bg-white p-3 rounded shadow-sm border border-warning-subtle h-100">
                            <div class="row g-3">
                                <div class="col-md-4"><label class="form-label fw-bold small text-muted">STT / Trạng thái (Cột 1)</label><input type="text" id="editCol1" class="form-control"></div>
                                <div class="col-md-8"><label class="form-label fw-bold small text-muted">Tiêu đề (Cột 2)</label><input type="text" id="editCol2" class="form-control"></div>
                                <div class="col-12"><label class="form-label fw-bold small text-muted">Nội dung chi tiết (Cột 3)</label><textarea id="editCol3" class="form-control" rows="3"></textarea></div>
                                <div class="col-md-6"><label class="form-label fw-bold small text-muted">Ngày đăng (Cột 4)</label><input type="text" id="editCol4" class="form-control"></div>
                                <div class="col-md-6"><label class="form-label fw-bold small text-muted">Ngày cập nhật (Cột 5)</label><input type="text" id="editCol5" class="form-control"></div>
                                <div class="col-md-6"><label class="form-label fw-bold small text-muted">Đường link đính kèm (Cột 6)</label><input type="text" id="editCol6" class="form-control"></div>
                                <div class="col-md-6"><label class="form-label fw-bold small text-muted">Ghi chú (Cột 7)</label><input type="text" id="editCol7" class="form-control"></div>
                            </div>
                        </div>
                    </div>
                    <!-- Cột Phải: Xem Trước -->
                    <div class="col-lg-6">
                        <div class="p-4 rounded shadow-sm border border-warning-subtle bg-white h-100 overflow-auto" style="max-height: 70vh;">
                            <h6 class="fw-bold text-warning-emphasis mb-3 border-bottom pb-2"><i class="fa-solid fa-eye me-2"></i>Xem trước chỉnh sửa</h6>
                            <div class="tb-detail-title-small text-danger fw-bold mb-2" id="editPreviewTitle" style="font-size: 20px; word-break: break-word;">[Tiêu đề sẽ hiển thị ở đây]</div>
                            <div class="tb-detail-dates mb-3 text-muted border-bottom pb-2" style="font-size: 14px;">
                                <i class="fa-regular fa-calendar"></i> Ngày đăng: <span id="editPreviewDate">Vừa xong</span>
                            </div>
                            <div class="tb-detail-main-content" id="editPreviewContent" style="font-size: 16px; line-height: 1.6; color: #1e293b; overflow-wrap: break-word;">
                                <span class="text-muted fst-italic">[Nội dung bài đăng sẽ hiển thị ở đây]</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="modal-footer border-0 bg-light">
                <button type="button" class="btn btn-light fw-bold shadow-sm border" data-bs-dismiss="modal">Hủy</button>
                <button type="button" class="btn btn-warning px-4 fw-bold shadow-sm" onclick="saveEditRow()" id="btnSaveEditRow"><i class="fa-solid fa-floppy-disk me-1"></i> Lưu thay đổi</button>
            </div>
        </div>
    </div>
</div>


             <!-- KHU VỰC THÔNG TIN GIẢNG VIÊN VÀ MINIGAME (XẾP NGANG) -->
<div class="d-flex flex-wrap gap-3 mt-4 mb-4 align-items-start w-100">
    
    <!-- 1. KHỐI THÔNG TIN GIẢNG VIÊN -->
    <div id="instructorWrapper" class="d-none widget-wrapper" style="width: 320px; max-width: 100%; transition: width 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);">
        <div class="data-card border-0 shadow-sm m-0" style="border: 2px solid #0f4c81; border-radius: 12px; overflow: hidden; width: 100%;">
            <!-- Nút bấm gập/mở -->
            <div class="d-flex justify-content-between align-items-center p-3" data-bs-toggle="collapse" data-bs-target="#collapseInstructor" aria-expanded="false" style="background: #e0f2fe; cursor: pointer; transition: background 0.2s; white-space: nowrap;" onmouseover="this.style.background='#bae6fd'" onmouseout="this.style.background='#e0f2fe'">
                <h6 class="m-0 fw-bold" style="color: #0f4c81;"><i class="fa-solid fa-chalkboard-user me-2"></i> THÔNG TIN GIẢNG VIÊN</h6>
                <i class="fa-solid fa-chevron-down text-primary instructor-chevron ms-3" style="transition: transform 0.3s;"></i>
            </div>
            <!-- Nội dung Giảng viên -->
            <div class="collapse" id="collapseInstructor">
                <div class="p-4" style="background: #ffffff; border-top: 1px dashed #bae6fd;">
                    <div class="row" id="instructorListContainer">
                        <!-- JS sẽ đổ dữ liệu vào đây -->
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- 2. KHỐI MINIGAME DẠNG GẤP MỞ -->
    <div id="minigameWrapper" class="d-none widget-wrapper" style="width: 320px; max-width: 100%; transition: width 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);">
        <div class="data-card border-0 shadow-sm m-0" style="border: 2px solid #ef4444; border-radius: 12px; overflow: hidden; width: 100%;">
            <!-- Nút bấm gập/mở -->
            <div class="d-flex justify-content-between align-items-center p-3" data-bs-toggle="collapse" data-bs-target="#collapseMinigames" aria-expanded="false" style="background: #fff1f2; cursor: pointer; transition: background 0.2s; white-space: nowrap;" onmouseover="this.style.background='#ffe4e6'" onmouseout="this.style.background='#fff1f2'">
                <h6 class="m-0 fw-bold" style="color: #ef4444;"><i class="fa-solid fa-gamepad fa-bounce me-2"></i> CÁC ĐỀ MINIGAME</h6>
                <i class="fa-solid fa-chevron-down text-danger minigame-chevron ms-3" style="transition: transform 0.3s;"></i>
            </div>
            <!-- Nội dung Minigame -->
            <div class="collapse" id="collapseMinigames">
                <div class="p-4" style="background: #ffffff; border-top: 1px dashed #fecaca;">
                    <div id="minigameCardsContainer" class="grid-7-cols">
                        <!-- JS sẽ đổ các thẻ Minigame vào đây -->
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- 3. KHỐI ĐỀ THI THỬ & DEMO -->
    <div id="mockExamWrapper" class="d-none widget-wrapper" style="width: 320px; max-width: 100%; transition: width 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);">
        <div class="data-card border-0 shadow-sm m-0" style="border: 2px solid #8b5cf6; border-radius: 12px; overflow: hidden; width: 100%;">
            <!-- Nút bấm gập/mở -->
            <div class="d-flex justify-content-between align-items-center p-3" data-bs-toggle="collapse" data-bs-target="#collapseMockExams" aria-expanded="false" style="background: #f3e8ff; cursor: pointer; transition: background 0.2s; white-space: nowrap;" onmouseover="this.style.background='#e9d5ff'" onmouseout="this.style.background='#f3e8ff'">
                <h6 class="m-0 fw-bold" style="color: #8b5cf6;"><i class="fa-solid fa-file-pen fa-bounce me-2"></i> ĐỀ THI THỬ & DEMO</h6>
                <i class="fa-solid fa-chevron-down text-purple minigame-chevron ms-3" style="transition: transform 0.3s;"></i>
            </div>
            <!-- Nội dung Đề thi -->
            <div class="collapse" id="collapseMockExams">
                <div class="p-4" style="background: #ffffff; border-top: 1px dashed #d8b4fe;">
                    <div id="mockExamCardsContainer" class="grid-7-cols">
                        <!-- JS sẽ đổ các thẻ Đề thi vào đây -->
                    </div>
                </div>
            </div>
        </div>
    </div>
<div id="groupLinkWrapper" class="widget-wrapper" style="width: 220px; max-width: 100%; transition: width 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);">
        <div class="data-card border-0 shadow-sm m-0" style="border: 2px solid #10b981; border-radius: 12px; overflow: hidden; width: 100%; cursor: pointer;" onclick="openGroupLinksSection()">
            <div class="d-flex justify-content-between align-items-center p-3" style="background: #d1fae5; transition: background 0.2s;" onmouseover="this.style.background='#a7f3d0'" onmouseout="this.style.background='#d1fae5'">
                <h6 class="m-0 fw-bold" style="color: #059669;"><i class="fa-solid fa-users-rectangle me-2"></i> NHÓM</h6>
                <i class="fa-solid fa-arrow-right text-success ms-3"></i>
            </div>
        </div>
    </div>
<div id="studentPostWrapper" class="widget-wrapper d-none" style="width: 220px; max-width: 100%; transition: width 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);">
        <div class="data-card border-0 shadow-sm m-0" style="border: 2px solid #0ea5e9; border-radius: 12px; overflow: hidden; width: 100%; cursor: pointer;" onclick="openStudentCoursePostModal()">
            <div class="d-flex justify-content-between align-items-center p-3" style="background: #e0f2fe; transition: background 0.2s;" onmouseover="this.style.background='#bae6fd'" onmouseout="this.style.background='#e0f2fe'">
                <h6 class="m-0 fw-bold" style="color: #0284c7;"><i class="fa-solid fa-pen-nib me-2"></i> ĐĂNG BÀI</h6>
                <i class="fa-solid fa-plus text-primary ms-3"></i>
            </div>
        </div>
    </div>
</div>

<div class="data-card" id="mainDataCard">
                   <div id="loadingStatus" class="pulse-loader">
    <div class="stair-loader-container mx-auto mb-3">
        <!-- Cột 1 (Trái cùng - 5 ô: Từ nhạt nhất) -->
        <div class="stair-col">
            <div class="stair-box" style="--i: 1; --c: #e0f2fe;"></div>
            <div class="stair-box" style="--i: 2; --c: #bae6fd;"></div>
            <div class="stair-box" style="--i: 3; --c: #7dd3fc;"></div>
            <div class="stair-box" style="--i: 4; --c: #38bdf8;"></div>
            <div class="stair-box" style="--i: 5; --c: #0ea5e9;"></div>
        </div>
        <!-- Cột 2 (4 ô) -->
        <div class="stair-col">
            <div class="stair-box" style="--i: 6; --c: #0284c7;"></div>
            <div class="stair-box" style="--i: 7; --c: #0369a1;"></div>
            <div class="stair-box" style="--i: 8; --c: #075985;"></div>
            <div class="stair-box" style="--i: 9; --c: #0c4a6e;"></div>
        </div>
        <!-- Cột 3 (3 ô) -->
        <div class="stair-col">
            <div class="stair-box" style="--i: 10; --c: #3b82f6;"></div>
            <div class="stair-box" style="--i: 11; --c: #2563eb;"></div>
            <div class="stair-box" style="--i: 12; --c: #1d4ed8;"></div>
        </div>
        <!-- Cột 4 (2 ô) -->
        <div class="stair-col">
            <div class="stair-box" style="--i: 13; --c: #1e40af;"></div>
            <div class="stair-box" style="--i: 14; --c: #1e3a8a;"></div>
        </div>
        <!-- Cột 5 (Phải cùng - 1 ô: Đậm nhất) -->
        <div class="stair-col">
            <div class="stair-box" style="--i: 15; --c: #0f4c81;"></div>
        </div>
    </div>
    <span class="text-muted fw-bold" style="font-size: 16px; color: #0f4c81 !important;">Đang tải dữ liệu...</span>
</div>

                    <div id="swipeHint" class="d-none d-lg-none text-center py-2 fw-bold" style="font-size: 13px; color: var(--accent-red); background: var(--exam-bg); border-bottom: 1px dashed var(--exam-border);">
    <i class="fa-solid fa-arrows-left-right fa-fade me-1"></i> Vuốt ngang để xem hết các cột/nội dung
</div>

                    <div id="tableWrapper" class="table-responsive d-none border-0">
                        <table class="custom-portal-table">
                            <thead><tr id="sheetTableHead"></tr></thead>
                            <tbody id="sheetTableBody"></tbody>
                        </table>
                    </div>
                </div>
            </div>
<div id="customHtmlSection" class="d-none w-100 h-100">
    <header class="top-header d-flex align-items-center mb-4">
        <button class="btn btn-light fw-bold shadow-sm me-3" onclick="backToCourseTable()">
            <i class="fa-solid fa-arrow-left"></i> Trở lại Bảng
        </button>
        <div class="page-title m-0" id="customHtmlTitle">Tiêu đề</div>
    </header>
    <div id="customHtmlContent" class="bg-white rounded border shadow-sm p-3 p-md-4" style="min-height: 60vh;">
        <!-- File HTML sẽ được nhét vào đây -->
    </div>
</div>
<div id="qaSection" class="d-none">
    <header class="top-header d-flex justify-content-between align-items-center">
        <div class="d-flex align-items-center">
            <button class="btn btn-light fw-bold shadow-sm me-3" onclick="backFromQASection()">
                <i class="fa-solid fa-arrow-left"></i> Trở lại
            </button>
            <div class="page-title m-0"><i class="fa-regular fa-comments"></i> Hỗ trợ & Giải đáp thắc mắc</div>
        </div>
           </header>

                <div class="instructor-card border-start-0" id="qaComposerCard" style="border-top: 4px solid var(--primary-color);">
                    <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <h6 class="m-0" id="qaComposerHeading">Đặt câu hỏi cho Admin</h6>

            <!-- CÔNG TẮC DÀNH RIÊNG CHO ADMIN: GỬI THÔNG BÁO TÔ ĐỎ 5 NGÀY -->
            <div id="qaAdminNoticeModeBox" class="d-none">
                <label class="qa-admin-switch-pill mb-0" for="cbQaAdminNoticeMode">
                    <input class="form-check-input m-0" type="checkbox" id="cbQaAdminNoticeMode" onchange="toggleQaAdminNoticeMode()">
                    <span><i class="fa-solid fa-bullhorn me-1"></i>Đăng dạng Thông báo Admin (Tô đỏ 5 ngày)</span>
                </label>
            </div>
        </div>
                    <div class="row mb-3 align-items-end">
    <!-- Cột chứa MSSV (Chiếm 4 phần trên PC) -->
    <div class="col-12 col-md-4 mb-3 mb-md-0">
        <label class="form-label fw-bold" style="font-size: 14.5px; color: #475569;"><i class="fa-solid fa-id-card me-1"></i> MSSV / Email</label>
        <input type="text" id="txtMSSV" class="form-control p-2.5 fw-bold" placeholder="Nhập mã số sinh viên/email" maxlength="65" style="border-radius: 8px; border-color: #cbd5e1;">
    </div>
    
    <!-- Cột chứa Chọn Chủ Đề (Chiếm 8 phần còn lại trên PC) -->
<div class="col-12 col-md-8">
    <label class="form-label fw-bold text-primary" style="font-size: 14.5px;"><i class="fa-solid fa-tags me-1"></i> Chủ đề câu hỏi</label>
    
    <!-- Tạo một hàng chứa 2 cột con -->
    <div class="row g-2">
        <!-- Cột Trái: Học phần chuyên môn -->
<!-- Cột Trái: Học phần chuyên môn -->
<div class="col-md-6">
    <div class="form-control p-2.5 fw-bold d-flex justify-content-between align-items-center shadow-sm"
         style="border-radius: 8px; border-color: #cbd5e1; color: #334155; cursor: pointer; background: #f8fafc; transition: 0.2s;"
         onclick="openQaCourseModal()"
         onmouseover="this.style.background='#eff6ff'; this.style.borderColor='#93c5fd';"
         onmouseout="this.style.background='#f8fafc'; this.style.borderColor='#cbd5e1';">
        <span id="qaSelectedCourseText" class="text-truncate"><i class="fa-solid fa-book-open text-primary me-2"></i>-- 📚 Chọn học phần chuyên môn --</span>
        <i class="fa-solid fa-magnifying-glass text-muted"></i>
    </div>
    <!-- Input ẩn lưu giá trị thực sự để hàm sendQuestion() đọc được -->
    <input type="hidden" id="qaTopicHocPhan" value="">
</div>
        
        <!-- Cột Phải: Hỗ trợ & Học vụ -->
        <div class="col-md-6">
            <select id="qaTopicHoTro" class="form-select p-2.5 fw-bold" style="border-radius: 8px; border-color: #cbd5e1; color: #334155;" onchange="handleTopicSelection('hotro')">
                <option value="">-- 📌 Hỗ trợ & Học vụ --</option>
                <option value="Hệ thống">Hệ thống</option>
                <option value="Đăng ký học phần">Đăng ký học phần</option>
                <option value="Chương trình đào tạo">Chương trình đào tạo</option>
                <option value="Tốt nghiệp">Tốt nghiệp</option>
                <option value="Kết quả học tập">Kết quả học tập</option>
                <option value="Kết quả rèn luyện">Kết quả rèn luyện</option>
                <option value="Sự kiện">Sự kiện</option>
                <option value="Khác">Khác (Vui lòng ghi rõ)</option>
            </select>
        </div>
    </div>
    
    <!-- Ô nhập text ẩn -->
    <input type="text" id="qaTopicOther" class="form-control p-2.5 mt-2 d-none" style="border-radius: 8px; border-color: #cbd5e1;" placeholder="Vui lòng ghi rõ chủ đề của bạn...">
</div>
</div>
                    <!-- Nút chuyển đổi chế độ -->


<!-- Khung 1: Nhập văn bản thường (Giữ nguyên của bạn) -->
<textarea id="txtQuestion" class="form-control mb-3 p-3" rows="3" placeholder="Nhập câu hỏi hoặc vướng mắc của bạn tại đây... Bạn có thể nhập công thức Toán học bằng cách gõ LaTeX, ví dụ: $\\int_{0}^{y} f(x) dx$"></textarea>
<!-- KHU VỰC ĐÍNH KÈM TỆP TIN / HÌNH ẢNH -->
<div class="qa-upload-bar mb-3">
    <input type="file" id="qaFileInput" class="d-none" multiple
           accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.txt,.zip,.rar"
           onchange="onQaFilesSelected(this)">
    <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
        <button type="button" class="btn btn-sm qa-btn-attach" onclick="document.getElementById('qaFileInput').click()">
            <i class="fa-solid fa-paperclip me-1"></i> Đính kèm tệp tin / Ảnh
        </button>
        <small class="text-muted" style="font-size: 12px;">
            Hỗ trợ Ảnh, PDF, Word, Excel, PPT, ZIP... (Tối đa 5 tệp, 10MB/tệp)
        </small>
    </div>
    <div id="qaSelectedFilesPreview" class="qa-upload-preview-list d-none mt-2"></div>
</div>
<!-- Khung 2: Nhập Code (Ace Editor sẽ chèn vào đây) -->
<div id="codeEditorContainer" class="mb-3 d-none" style="height: 250px; border: 1px solid #ced4da; border-radius: 8px;"></div>
                    <button class="btn btn-primary fw-bold px-4 py-2" onclick="sendQuestion()" id="btnSubmitQ" style="background: var(--primary-color); border:none;">
                        <i class="fa-solid fa-paper-plane me-2"></i> Gửi câu hỏi
                    </button>
                </div>

                <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
    <h5 class="fw-bold m-0 text-primary">Các câu hỏi gần đây</h5>
    
    <!-- Bộ lọc và Tìm kiếm -->
    <div class="d-flex gap-2">
<select id="filterQATopic" class="form-select form-select-sm" style="border-radius: 8px; width: auto; font-weight: 600;" onchange="searchQA()">
    <option value="">-- Tất cả chủ đề --</option>
    
    <optgroup label="📚 Học phần chuyên môn">
        <option value="MATH1417-Hình học vi phân">MATH1417-Hình học vi phân</option>
        <option value="APMA1803-Cấu trúc đại số và ứng dụng">APMA1803-Cấu trúc đại số và ứng dụng</option>
        <option value="MATH1817-Phương trình vi phân và đạo hàm riêng">MATH1817-Phương trình vi phân và đạo hàm riêng</option>
        <option value="MATH1413-Độ đo và tích phân">MATH1413-Độ đo và tích phân</option>
        <option value="APMA1817-Toán rời rạc">APMA1817-Toán rời rạc</option>
    </optgroup>

    <optgroup label="📌 Hỗ trợ & Học vụ">
        <option value="Hệ thống">Hệ thống</option>
        <option value="Đăng ký học phần">Đăng ký học phần</option>
        <option value="Chương trình đào tạo">Chương trình đào tạo</option>
        <option value="Tốt nghiệp">Tốt nghiệp</option>
        <option value="Kết quả học tập">Kết quả học tập</option>
        <option value="Kết quả rèn luyện">Kết quả rèn luyện</option>
        <option value="Sự kiện">Sự kiện</option>
        <option value="khác">Các chủ đề khác</option>
    </optgroup>
</select>
        
        <div class="input-group input-group-sm" style="width: 220px;">
            <input type="text" id="txtSearchQA" class="form-control" placeholder="Tìm kiếm câu hỏi..." onkeyup="searchQA()" style="border-radius: 8px 0 0 8px;">
            <button class="btn text-white fw-bold" onclick="searchQA()" style="background: var(--primary-color); border: none; border-radius: 0 8px 8px 0;">
                <i class="fa-solid fa-magnifying-glass"></i>
            </button>
        </div>
        
        <button class="btn btn-sm btn-light border" onclick="loadQAData()" style="border-radius: 8px;" title="Làm mới">
            <i class="fa-solid fa-rotate-right"></i>
        </button>
    </div>
</div>
                
                <div id="qaLoadingStatus" class="pulse-loader d-none">
                    <div class="spinner-modern" style="width: 30px; height: 30px; border-width: 3px;"></div>
                </div>
                
                <div id="qaListArea"></div>
            </div>
			
<div id="shareCodeSection" class="d-none">
    <header class="top-header d-flex justify-content-between align-items-center">
        <div class="page-title"><i class="fa-solid fa-code-branch text-success"></i> Cộng đồng học tập</div>
       
    </header>

  <!-- MÀN HÌNH 1: CHỌN HỌC PHẦN -->
<div id="shareCategoryView">
<h6 class="text-muted fw-bold mb-3"><i class="fa-solid fa-code me-2"></i>Tài nguyên & Hỗ trợ</h6>

    <!-- HÀNG 1: CÁC KÊNH HỖ TRỢ CHUNG -->
<div class="row row-cols-2 row-cols-lg-4 g-4 mb-5">
        <div class="col">
            <div class="link-card-modern" style="cursor:pointer; border-bottom: 4px solid #f59e0b;" onclick="loadTongHopView()">
                <div class="icon-box position-relative">
                    <i class="fa-solid fa-link" style="color: #f59e0b;"></i>
                </div>
                <div class="card-text-wrapper">
                    <h5>Tổng hợp Link</h5>
                    <p class="card-desc">Các liên kết quan trọng</p>
                </div>
            </div>
        </div>

        
     
<!-- Thẻ 6: Danh bạ Phòng ban & Khoa -->
<div class="col">
    <div class="link-card-modern" style="cursor:pointer; border-bottom: 4px solid #0284c7;" onclick="openDirectWeb('TUD_HK1_2627/danhba.html', 'Danh bạ Phòng ban & Khoa - HCMUE')">
        <div class="icon-box position-relative">
            <i class="fa-solid fa-address-book" style="color: #0284c7;"></i>
        </div>
        <div class="card-text-wrapper">
            <h5>Danh bạ Trường</h5>
            <p class="card-desc">Email, SĐT & Nhánh phòng ban</p>
        </div>
    </div>
</div>


<!-- Thẻ 6: Không gian Code (Mở Iframe có mật khẩu) -->
<div class="col">
    <div class="link-card-modern" style="cursor:pointer; border-bottom: 4px solid #0f4c81;" onclick="openKhongGianCodeIframe()">
        <div class="icon-box position-relative">
            <i class="fa-solid fa-code" style="color: #0f4c81;"></i>
        </div>
        <div class="card-text-wrapper">
            <h5>Không gian Code</h5>
            <p class="card-desc">Chia sẻ mã nguồn các môn lập trình</p>
        </div>
    </div>
</div>
<!-- Thẻ: Kho lưu trữ cá nhân (Thư mục nhiều lớp) -->
<div class="col">
    <div class="link-card-modern" style="cursor:pointer; border-bottom: 4px solid #f59e0b;" onclick="loadPersonalFolderView()">
        <div class="icon-box position-relative">
            <i class="fa-solid fa-folder-tree" style="color: #f59e0b;"></i>
        </div>
        <div class="card-text-wrapper">
            <h5>Kho của tôi</h5>
            <p class="card-desc">Tạo thư mục nhiều lớp & lưu link riêng tư</p>
        </div>
    </div>
</div>
       </div>
</div>
</div>

           <footer class="fixed-bottom-footer">
    <!-- CỘT TRÁI: Danh sách người dùng Online -->
    <div class="footer-info-left">
        <span id="footerOnlineStatus" style="font-size: 12px; color: #bae6fd;">
            <i class="fa-solid fa-spinner fa-spin"></i> Đang tải danh sách...
        </span>
    </div>
    {{FOOTER_CLOCK}}
</footer>
        </main>
    </div>
	<!-- MODAL CHIA SẺ & XEM DANH SÁCH NHÓM HỌC TẬP (MỞ TRỰC TIẾP TỪ HỌC PHẦN) -->
<div class="modal fade" id="groupLinksModal" tabindex="-1" aria-hidden="true" style="z-index: 1060;">
    <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 18px; overflow: hidden;">
            <div class="modal-header text-white d-flex justify-content-between align-items-center" style="background: linear-gradient(135deg, #059669, #10b981);">
                <h6 class="modal-title m-0 fw-bold">
                    <i class="fa-solid fa-users-rectangle me-2"></i>Khu vực Chia sẻ Nhóm Học Tập
                </h6>
                <div class="d-flex align-items-center gap-2">
                    <button type="button" class="btn btn-sm btn-light fw-bold shadow-sm" style="color: #059669; border-radius: 50px; padding: 5px 14px;" onclick="toggleGroupLinkForm()">
                        <i class="fa-solid fa-plus me-1"></i> Chia sẻ nhóm mới
                    </button>
                    <button type="button" class="btn-close btn-close-white ms-1" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
            </div>

            <div class="modal-body p-4" style="background-color: #f8fafc; min-height: 55vh;">
                <!-- FORM TẠO / SỬA NHÓM (ẨN MẶC ĐỊNH) -->
                <div id="groupLinkFormContainer" class="instructor-card border-start-0 mb-4 d-none bg-white" style="border-top: 4px solid #10b981;">
                    <h6 class="mb-3 text-success" id="groupLinkFormTitle"><i class="fa-solid fa-plus-circle me-2"></i>Tạo / Chia sẻ nhóm mới</h6>
                    <input type="hidden" id="glRowIndex" value="">

                    <div class="row g-3 mb-3">
                        <div class="col-md-6">
                            <label class="form-label fw-bold small text-muted">Môn học / Chủ đề nhóm <span class="text-danger">*</span></label>
                            <input type="text" id="glTitle" class="form-control fw-bold" placeholder="VD: Nhóm ôn thi Giải tích 1">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-bold small text-muted">Nền tảng ứng dụng <span class="text-danger">*</span></label>
                            <select id="glPlatform" class="form-select fw-bold border-success-subtle">
                                <option value="Zalo">Zalo</option>
                                <option value="Messenger">Messenger</option>
                                <option value="Discord">Discord</option>
                                <option value="MS TEAMS">MS TEAMS</option>
                                <option value="Facebook">Facebook</option>
                                <option value="Khác">Khác</option>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-bold small text-muted">Link tham gia <span class="text-danger">*</span></label>
                            <input type="text" id="glUrl" class="form-control" placeholder="https://zalo.me/g/...">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-bold small text-muted">Mô tả thêm (Tùy chọn)</label>
                            <input type="text" id="glDesc" class="form-control" placeholder="VD: Mọi người vào trao đổi bài tập lớn nha...">
                        </div>
                        <div class="col-md-12" id="adminGroupAssignArea">
                            <label class="form-label fw-bold small text-muted"><i class="fa-solid fa-user-lock me-1"></i>Chỉ định Sinh viên (Tùy chọn)</label>
                            <div class="form-control d-flex flex-wrap gap-1 align-items-center" style="min-height: 42px; position: relative; padding: 6px 10px;">
                                <div id="glAssignedTags" class="d-flex flex-wrap gap-1"></div>
                                <input type="text" id="glAssignedSearch" class="border-0 shadow-none flex-grow-1 fw-bold" placeholder="Nhập MSSV hoặc Tên để tìm... Để trống nếu mọi người đều có thể thấy" style="outline: none; min-width: 200px; background: transparent; font-size: 14px;">
                                <ul id="glAssignedDropdown" class="dropdown-menu w-100 shadow-lg border-0" style="position: absolute; top: 100%; left: 0; max-height: 250px; overflow-y: auto; display: none; z-index: 1080; border-radius: 8px;"></ul>
                            </div>
                            <input type="hidden" id="glAssigned" value="">
                        </div>
                    </div>

                    <div class="d-flex gap-2">
                        <button class="btn fw-bold px-4 py-2 text-white shadow-sm" onclick="saveGroupLink()" id="btnSaveGroupLink" style="background: #10b981; border:none;">
                            <i class="fa-solid fa-share-nodes me-2"></i> Đăng chia sẻ nhóm
                        </button>
                        <button class="btn fw-bold px-4 py-2 btn-light border d-none" onclick="cancelEditGroupLink()" id="btnCancelEditGroupLink">Hủy sửa</button>
                    </div>
                </div>

                <!-- DANH SÁCH CÁC NHÓM -->
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h5 class="fw-bold m-0" style="color: #059669;">Danh sách các nhóm đang hoạt động</h5>
                    <button class="btn btn-sm btn-light border fw-bold shadow-sm" onclick="loadGroupLinks()">
                        <i class="fa-solid fa-rotate-right me-1"></i> Làm mới
                    </button>
                </div>

                <div id="groupLinksLoading" class="pulse-loader d-none">
                    <div class="spinner-modern" style="border-top-color: #10b981;"></div>
                </div>

                <div class="row g-3" id="groupLinksListArea"></div>
            </div>
        </div>
    </div>
</div>
<!-- MODAL CHỌN HỌC PHẦN Q&A -->
<div class="modal fade" id="qaCourseSelectModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px; overflow: hidden;">
            <div class="modal-header text-white" style="background-color: #0f4c81;">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-layer-group me-2"></i>Chọn Học Phần Chuyên Môn</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-0" style="background-color: #f1f5f9;">
                <!-- Thanh tìm kiếm dính (sticky) -->
                <div class="p-3 border-bottom shadow-sm" style="background: #ffffff; position: sticky; top: 0; z-index: 10;">
                    <div class="input-group" style="height: 45px;">
                        <span class="input-group-text bg-light border-end-0" style="border-radius: 12px 0 0 12px;"><i class="fa-solid fa-magnifying-glass text-muted"></i></span>
                        <input type="text" id="qaSearchCourseInput" class="form-control border-start-0 ps-0 fw-bold bg-light" placeholder="Nhập mã hoặc tên môn học để tìm nhanh..." onkeyup="filterQaCourseModal()" style="border-radius: 0 12px 12px 0; outline: none; box-shadow: none;">
                    </div>
                </div>
                <!-- Danh sách môn học -->
                <div id="qaCourseModalList" class="p-4" style="max-height: 60vh; overflow-y: auto;">
                    <!-- JS sẽ tự động đổ các thẻ Card môn học vào đây -->
                </div>
            </div>
        </div>
    </div>
</div>
  
    
<div class="modal fade" id="changePasswordModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 20px;">
            <div class="modal-header text-white" style="background-color: #0f4c81; border-top-left-radius: 20px; border-top-right-radius: 20px;">
                <h6 class="modal-title m-0 fw-bold text-center w-100 text-uppercase" id="changePassModalTitle">
                    <i class="fa-solid fa-shield-halved me-2"></i>Đổi mật khẩu
                </h6>
                <button type="button" id="btnCloseChangePassModal" class="btn-close btn-close-white position-absolute end-0 me-3" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4 p-md-5">
                <!-- Cảnh báo chỉ hiện khi mật khẩu đang quá yếu -->
                <div id="forceChangePassAlert" class="alert alert-danger border-0 d-none mb-4" style="border-radius: 12px; font-size: 13.5px; line-height: 1.5; background-color: #fff1f2; color: #be123c;">
                    <div class="fw-bold mb-1">
                        <i class="fa-solid fa-triangle-exclamation me-1"></i> Yêu cầu bảo mật tài khoản
                    </div>
                    <div id="forceChangePassReason">
                        Mật khẩu hiện tại của bạn quá đơn giản. Vui lòng đổi sang mật khẩu mới (tối thiểu 6 ký tự, không dùng dãy số dễ đoán) để tiếp tục sử dụng web!
                    </div>
                </div>

                <div class="form-floating form-floating-custom mb-4 position-relative">
                    <input type="password" id="txtOldPass" class="form-control" placeholder="Mật khẩu cũ">
                    <label for="txtOldPass">Mật khẩu cũ</label>
                    <i class="fa-solid fa-eye eye-icon" onclick="togglePassword('txtOldPass', this)"></i>
                </div>
                <div class="form-floating form-floating-custom mb-4 position-relative">
                    <input type="password" id="txtNewPass" class="form-control" placeholder="Mật khẩu mới">
                    <label for="txtNewPass">Mật khẩu mới (ít nhất 6 ký tự)</label>
                    <i class="fa-solid fa-eye eye-icon" onclick="togglePassword('txtNewPass', this)"></i>
                </div>
                <div class="form-floating form-floating-custom mb-3 position-relative">
                    <input type="password" id="txtConfirmPass" class="form-control" placeholder="Nhập lại mật khẩu mới" onkeypress="if(event.key === 'Enter') submitChangePassword()">
                    <label for="txtConfirmPass">Nhập lại mật khẩu mới</label>
                    <i class="fa-solid fa-eye eye-icon" onclick="togglePassword('txtConfirmPass', this)"></i>
                </div>
                <small class="text-danger d-block d-none mt-2 fw-bold text-center" id="changePassError"></small>
            </div>
            <div class="modal-footer border-0 d-flex flex-column justify-content-center gap-2 pb-4 px-4">
                <button type="button" class="btn text-white fw-bold w-100" style="background-color: #0f4c81; border-radius: 50px; height: 50px; font-size: 16px;" onclick="submitChangePassword()" id="btnConfirmChangePass">Đổi mật khẩu</button>
                <button type="button" id="btnForceLogoutFromPassModal" class="btn btn-link text-danger fw-bold text-decoration-none d-none" style="font-size: 14px;" onclick="logoutStudent()">
                    <i class="fa-solid fa-right-from-bracket me-1"></i> Đăng xuất tài khoản khác
                </button>
            </div>
        </div>
    </div>
</div>
    
<!-- MODAL SINH VIÊN ĐĂNG THÔNG BÁO -->
<div class="modal fade" id="studentAddThongBaoModal" tabindex="-1" aria-hidden="true">
    <!-- Thêm style="max-width: 95vw;" để bảng rộng ra 95% màn hình -->
    <div class="modal-dialog modal-dialog-centered" style="max-width: 95vw;">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px;">
            <div class="modal-header bg-success text-white" style="border-radius: 16px 16px 0 0;">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-pen-nib me-2"></i>Đăng Thông Báo Mới (Chờ duyệt)</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4" style="background-color: #f8fafc;">
                <div class="alert alert-success border-0 p-2 small m-0 mb-3" style="background-color: #dcfce7; border-radius: 8px;">
                    <i class="fa-solid fa-circle-info me-1"></i> Bài viết của bạn sẽ được hiển thị cho tất cả sinh viên sau khi Ban quản trị phê duyệt.
                </div>
                
                <!-- Bố cục 2 cột (Trái: Form nhập | Phải: Xem trước) -->
                <div class="row g-4">
                    
                    <!-- CỘT TRÁI: FORM NHẬP LIỆU -->
                    <div class="col-lg-6">
                        <div class="bg-white p-3 rounded shadow-sm border border-success-subtle h-100">
                            <h6 class="fw-bold text-success mb-3 border-bottom pb-2">
                                <i class="fa-solid fa-keyboard me-2"></i>Nhập nội dung
                            </h6>
                            <div class="row g-3">
                                <div class="col-md-8">
                                    <label class="form-label fw-bold text-muted small">Tiêu đề thông báo <span class="text-danger">*</span></label>
                                    <input type="text" id="stuTbTitle" class="form-control fw-bold" placeholder="Nhập tiêu đề...">
                                </div>
                                <div class="col-md-4">
                                    <label class="form-label fw-bold text-muted small">Phân loại <span class="text-danger">*</span></label>
                                    <select id="stuTbCategory" class="form-select fw-bold border-success-subtle text-success">
                                        <option value="Học thuật">Học thuật & NCKH</option>
                                        <option value="Rèn luyện">Hoạt động Rèn luyện</option>
                                    </select>
                                </div>
                                <div class="col-12">
                                    <label class="form-label fw-bold text-muted small">Nội dung chi tiết <span class="text-danger">*</span></label>
                                    <textarea id="studentTbContent" class="form-control" rows="4" placeholder="Nhập nội dung..."></textarea>
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label fw-bold text-muted small">Link đính kèm (nếu có)</label>
                                    <input type="text" id="stuTbLink" class="form-control" placeholder="https://...">
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label fw-bold text-muted small">Hết hạn lúc (Deadline)</label>
                                    <input type="datetime-local" id="stuTbDeadline" class="form-control">
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- CỘT PHẢI: BẢNG XEM TRƯỚC -->
                    <div class="col-lg-6">
                        <div class="p-4 rounded shadow-sm border border-primary-subtle bg-white h-100 overflow-auto" id="livePreviewContainer" style="max-height: 75vh;">
                            <h6 class="fw-bold text-primary mb-3 border-bottom pb-2">
                                <i class="fa-solid fa-eye me-2"></i>Xem trước bài đăng
                            </h6>
                            
                            <!-- Mô phỏng giao diện chi tiết thông báo -->
                            <div class="tb-detail-title-small text-danger fw-bold mb-2" id="previewTitle" style="font-size: 20px; word-break: break-word;">
                                [Tiêu đề sẽ hiển thị ở đây]
                            </div>
                            <div class="tb-detail-dates mb-3 text-muted border-bottom pb-2" style="font-size: 14px;">
                                <i class="fa-regular fa-calendar"></i> Ngày đăng: <span id="previewDate">Vừa xong</span>
                            </div>
                            <div class="tb-detail-main-content" id="previewContent" style="font-size: 16px; line-height: 1.6; color: #1e293b; overflow-wrap: break-word;">
                                <span class="text-muted fst-italic">[Nội dung bài đăng sẽ hiển thị ở đây]</span>
                            </div>
                        </div>
                    </div>
                    
                </div>
            </div>
            
            <div class="modal-footer border-0 bg-light" style="border-radius: 0 0 16px 16px;">
                <button type="button" class="btn btn-light fw-bold shadow-sm border" data-bs-dismiss="modal">Hủy</button>
                <button type="button" class="btn text-white fw-bold px-4 shadow-sm" style="background-color: #10b981;" onclick="submitStudentThongBao()" id="btnSubmitStuTb">
                    <i class="fa-solid fa-paper-plane me-1"></i> Gửi phê duyệt
                </button>
            </div>
        </div>
    </div>
</div>
<!-- BẢNG TỔNG HỢP DEADLINE -->
<div class="modal fade" id="manageDeadlineListModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-xl">
        <div class="modal-content border-0 shadow">
            <div class="modal-header text-white d-flex justify-content-between align-items-center" style="background-color: #0f4c81;">
    <h6 class="modal-title m-0 fw-bold d-flex align-items-center flex-wrap gap-2">
        <i class="fa-solid fa-thumbtack me-2"></i>Bảng Tổng hợp Deadline
    </h6>
    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
</div>
            <div class="modal-body p-4">
                <div class="table-responsive">
                    <table class="table table-bordered align-middle tkb-mgr-table m-0 bg-white">
                        <thead class="text-center text-white" style="background-color: #0f4c81;">
                            <tr>
                                <th style="width: 10%;">Loại</th>
                                <th style="width: 35%;">Tên công việc</th>
                                <th style="width: 25%;">Thời gian diễn ra</th>
                                <th style="width: 15%;">Hình thức</th>
                                <th style="width: 15%;">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody id="deadlineManagerListBody"></tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- MODAL GỘP TOÀN MÀN HÌNH: THÊM / SỬA LỊCH CÁ NHÂN & BẢNG TỔNG HỢP LỊCH HỌC -->
<div class="modal fade" id="unifiedTkbModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-fullscreen">
        <div class="modal-content border-0 shadow">

            <div class="modal-header text-white" style="background-color: #0d4c73;">
                <h6 class="modal-title m-0 fw-bold" id="uTkbModalTitle">
                    <i class="fa-solid fa-calendar-days me-2"></i>Quản lý & Thêm Lịch Học Cá Nhân
                </h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>

            <div class="modal-body p-3 p-md-4 bg-white" style="overflow-y: auto;">

                <!-- HÀNG BỘ LỌC CHUNG (GIỐNG HỆT ĐỒNG BỘ HỌC PHẦN) -->
                <div class="row g-3 mb-3 align-items-center">
                    <div class="col-md-3">
                        <div class="select-floating-box">
                            <label>Năm học</label>
                            <select class="form-select" id="uTkbNamHocFilter" onchange="onUTkbSemesterFilterChange()">
                                <option value="">-- Tất cả năm học --</option>
                            </select>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="select-floating-box">
                            <label>Học kỳ</label>
                            <select class="form-select" id="uTkbHocKyFilter" onchange="onUTkbSemesterFilterChange()">
                                <option value="">-- Tất cả học kỳ --</option>
                            </select>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="select-floating-box">
                            <label>Tìm kiếm nhanh</label>
                            <input type="text" class="form-control" id="uTkbSearchInput"
                                   placeholder="Nhập tên môn, mã lớp, phòng, cơ sở, giảng viên..."
                                   style="height: 44px; border-radius: 50px; padding-left: 18px;"
                                   oninput="renderUnifiedTkbListTable()">
                        </div>
                    </div>
                    <div class="col-md-2 text-end" style="padding-top: 6px;">
                        <button type="button" class="btn btn-sm fw-bold d-inline-flex align-items-center justify-content-center gap-2 w-100"
                                style="background-color: #ffffff; color: #0f172a; border: 1.5px solid #94a3b8; border-radius: 50px; height: 44px; font-size: 14px; white-space: nowrap;"
                                onclick="refreshUnifiedTkbHubData()">
                            <i class="fa-solid fa-clock-rotate-left" style="color: #2563eb; font-size: 15px;"></i> Làm mới
                        </button>
                    </div>
                </div>

                <!-- THANH LỌC PHÂN LOẠI + NÚT MỞ FORM THÊM LỊCH -->
                <div class="sys-reg-mode-bar mb-3 justify-content-between">
                    <div class="d-flex flex-wrap align-items-center gap-2">
                        <label class="sys-reg-radio-item active" id="lblUTkbFilterAll">
                            <input type="radio" name="uTkbListTypeFilter" value="all" checked onchange="onChangeUTkbListFilter(this.value)">
                            <span class="sys-radio-dot"></span>
                            <span class="sys-radio-text">Tất cả lịch</span>
                            <span class="badge rounded-pill bg-primary ms-1" id="badgeUTkbAll">0</span>
                        </label>
                        <label class="sys-reg-radio-item" id="lblUTkbFilterTruong">
                            <input type="radio" name="uTkbListTypeFilter" value="truong" onchange="onChangeUTkbListFilter(this.value)">
                            <span class="sys-radio-dot"></span>
                            <span class="sys-radio-text">Lịch học trong trường</span>
                            <span class="badge rounded-pill bg-secondary ms-1" id="badgeUTkbTruong">0</span>
                        </label>
                        <label class="sys-reg-radio-item" id="lblUTkbFilterCaNhan">
                            <input type="radio" name="uTkbListTypeFilter" value="canhan" onchange="onChangeUTkbListFilter(this.value)">
                            <span class="sys-radio-dot"></span>
                            <span class="sys-radio-text">Lịch cá nhân</span>
                            <span class="badge rounded-pill bg-success ms-1" id="badgeUTkbCaNhan">0</span>
                        </label>
                    </div>

                    <button type="button" class="btn-portal-navy" id="btnToggleUTkbForm" onclick="toggleUnifiedTkbForm()">
                        <i class="fa-solid fa-plus"></i> Thêm lịch mới
                    </button>
                </div>

                <!-- KHUNG FORM THÊM / SỬA LỊCH (MỖI BUỔI CHỌN TUẦN RIÊNG BIỆT) -->
                <div id="uTkbInlineFormCard" class="d-none portal-fieldset gs-portal-form mb-4">
                    <div class="portal-fieldset-legend" id="uTkbFormLegend">Thêm lịch học mới</div>

                    <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="portal-note-bar m-0" style="font-size: 13.5px;">
                            <i class="fa-solid fa-circle-info"></i>
                            <span id="uTkbFormHintText">Bạn có thể thêm nhiều buổi học cho cùng 1 lịch và chọn <b>tuần / ngày diễn ra riêng</b> cho từng buổi.</span>
                        </div>
                        <button type="button" class="btn-portal-pill" onclick="closeUnifiedTkbForm()">
                            <i class="fa-solid fa-xmark text-danger"></i> Thu gọn khung
                        </button>
                    </div>

                    <!-- CẢNH BÁO TRÙNG LỊCH / HỆ THỐNG -->
                    <div class="d-none mb-3" id="uTkbOverlapAlert">
                        <div class="alert alert-danger d-flex align-items-center m-0 py-2 px-3" style="border-radius: 8px; font-size: 14px; font-weight: 600;">
                            <i class="fa-solid fa-triangle-exclamation me-2 fs-5"></i>
                            <span id="uTkbOverlapMessage"></span>
                        </div>
                    </div>

                    <!-- PHẦN 1: THÔNG TIN CHUNG CỦA LỊCH -->
                    <div class="gs-portal-box mb-3">
                        <div class="gs-portal-subbar">
                            <span><i class="fa-solid fa-circle-info me-2"></i>1. Thông tin chung của lịch</span>
                        </div>
                        <div class="gs-portal-body">
                            <div class="row g-3">
                                <div class="col-md-2">
                                    <label class="gs-portal-label">Mã lớp học phần</label>
                                    <input type="text" id="uTkbMaHP" class="form-control" placeholder="VD: 2611MATH141701">
                                </div>
                                <div class="col-md-5">
                                    <label class="gs-portal-label">Tên học phần / Môn tự học <span class="text-danger">*</span></label>
                                    <input type="text" id="uTkbMon" class="form-control fw-semibold" placeholder="VD: Hình học vi phân / Tự học Giải tích">
                                    <div class="mt-2 d-flex gap-1 flex-wrap" id="uTkbQuickBtns">
                                        <button type="button" class="btn btn-sm btn-outline-danger fw-bold py-0 px-2" style="font-size: 12px;" onclick="addPrefixToCourseName('Kiểm tra Giữa học phần')">KT Giữa kỳ</button>
                                        <button type="button" class="btn btn-sm btn-outline-danger fw-bold py-0 px-2" style="font-size: 12px;" onclick="addPrefixToCourseName('Kiểm tra Kết thúc học phần')">KT Cuối kỳ</button>
                                        <button type="button" class="btn btn-sm btn-outline-danger fw-bold py-0 px-2" style="font-size: 12px;" onclick="addPrefixToCourseName('Kiểm tra Quá trình')">KT Quá trình</button>
                                        <button type="button" class="btn btn-sm btn-outline-primary fw-bold py-0 px-2" style="font-size: 12px;" onclick="addPrefixToCourseName('Tự học')">Tự học</button>
                                    </div>
                                </div>
                                <div class="col-md-3">
                                    <label class="gs-portal-label">Giảng viên</label>
                                    <input type="text" id="uTkbGV" class="form-control" placeholder="Nguyễn Văn A">
                                </div>
                                <div class="col-md-2">
                                    <label class="gs-portal-label">Phân loại lịch (Cột N)</label>
                                    <select id="uTkbLoaiLich" class="form-select fw-bold border-primary-subtle">
                                        <option value="Lịch cá nhân">Lịch cá nhân</option>
                                        <option value="Lịch học trong trường">Lịch học trong trường</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- PHẦN 2: DANH SÁCH CÁC BUỔI HỌC (MỖI BUỔI CHỌN TUẦN / NGÀY RIÊNG) -->
                    <div class="gs-portal-box mb-3">
                        <div class="gs-portal-subbar">
                            <span><i class="fa-regular fa-clock me-2"></i>2. Chi tiết các buổi học (Mỗi buổi có thể diễn ra ở các tuần khác nhau)</span>
                            <div class="d-flex gap-2 flex-wrap">
                                <button type="button" class="btn-portal-subact" onclick="autoFillThoiGian()">
                                    <i class="fa-solid fa-wand-magic-sparkles"></i> Tự điền giờ tất cả
                                </button>
                                <button type="button" class="btn-portal-subact" onclick="addTkbSessionCard()">
                                    <i class="fa-solid fa-plus"></i> Thêm buổi học
                                </button>
                            </div>
                        </div>
                        <div class="gs-portal-body">
                            <div id="tkbSessionsContainer" class="d-flex flex-column gap-3"></div>

                            <!-- THÔNG BÁO CÁC BUỔI ĐÃ ĐÁNH DẤU XÓA KHI ĐANG SỬA -->
                            <div id="uTkbDeletedNotice" class="d-none mt-3 p-2 px-3 rounded-3 d-flex flex-wrap justify-content-between align-items-center gap-2"
                                 style="background: #fff1f2; border: 1px dashed #fda4af; color: #be123c; font-size: 13.5px;">
                                <span>
                                    <i class="fa-solid fa-trash-can me-1"></i>
                                    Đã đánh dấu xóa <b id="uTkbDeletedCount">0</b> buổi khỏi lịch này (sẽ xóa khỏi TKB khi bấm <b>Lưu thay đổi</b>).
                                </span>
                                <button type="button" class="btn btn-sm btn-outline-danger fw-bold py-0 px-2" onclick="undoDeletedTkbSessions()">
                                    <i class="fa-solid fa-rotate-left me-1"></i>Hoàn tác xóa
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- CHÂN FORM HÀNH ĐỘNG -->
                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
                        <div class="fw-bold small text-secondary" id="uTkbSessionCountText">Tổng: 1 buổi học</div>
                        <div class="d-flex align-items-center gap-2">
                            <button type="button" class="btn-portal-green" onclick="saveUnifiedTkbForm()" id="btnSaveUnifiedTkb">
                                <i class="fa-solid fa-floppy-disk"></i> Lưu lịch lên TKB
                            </button>
                            <button type="button" class="btn-portal-back" onclick="closeUnifiedTkbForm()">
                                <i class="fa-solid fa-xmark"></i> Hủy
                            </button>
                        </div>
                    </div>
                </div>

                <!-- KHUNG FIELDSET BÊN DƯỚI: DANH SÁCH NHỮNG LỊCH ĐÃ THÊM (GIỐNG ĐỒNG BỘ HỌC PHẦN) -->
                <div class="portal-fieldset mt-3" id="uTkbRegisteredSection">
                    <div class="portal-fieldset-legend">
                        Danh sách các lịch đã thêm : <span id="uTkbListSummaryText">0 lịch, 0 buổi học</span>
                    </div>

                    <!-- Thanh chú thích màu cảnh báo -->
                    <div class="portal-note-bar mb-2">
                        <span class="fw-bold me-2">Ghi chú:</span>
                        <span class="me-3 d-inline-flex align-items-center gap-1 fw-bold">
                            <span class="portal-color-box" style="background-color: #ffff00;"></span> Trùng lịch
                        </span>
                        <span class="d-inline-flex align-items-center gap-1 fw-bold">
                            <span class="portal-color-box" style="background-color: #ff0000;"></span> Khác cơ sở cùng buổi
                        </span>
                    </div>

                    <div class="table-responsive portal-table-wrap">
                        <table class="table table-bordered align-middle m-0 portal-reg-table">
                            <thead>
                                <tr>
                                    <th style="width: 4%;">STT</th>
                                    <th style="width: 19%;">Môn học / Nội dung</th>
                                    <th style="width: 14%;">Ghi chú & Phân loại</th>
                                    <th style="width: 35%;">Lịch các buổi học</th>
                                    <th style="width: 11%;">Giảng viên</th>
                                    <th style="width: 7%;">Thời gian</th>
                                    <th style="width: 10%; min-width: 150px;">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody id="uTkbRegisteredTableBody">
                                <tr>
                                    <td colspan="7" class="text-center text-muted py-4">
                                        Chưa có lịch học nào trong học kỳ này.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    </div>
</div>
<div class="modal fade" id="deadlinePersonalModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 20px;">
            <div class="modal-header text-white" id="dlModalHeader" style="background-color: #0f4c81; border-top-left-radius: 20px; border-top-right-radius: 20px; position: relative;">
                <h6 class="modal-title m-0 fw-bold text-center w-100 text-uppercase" id="dlModalTitle"><i class="fa-solid fa-plus me-2"></i>Thêm Deadline</h6>
                <button type="button" class="btn-close btn-close-white position-absolute end-0 me-3" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4 p-md-5">
                <input type="hidden" id="pDlRowIndex" value="">
                
                <!-- BỔ SUNG Ô NHẬP MÃ LỚP HỌC PHẦN -->
                <div class="form-floating form-floating-custom mb-3">
                    <input type="text" id="pDlMaHP" class="form-control" placeholder="Mã lớp học phần (nếu có)">
                    <label for="pDlMaHP">Mã lớp học phần (Ví dụ: COMP1013)</label>
                </div>

                <div class="form-floating form-floating-custom mb-4">
                    <textarea id="pDlTitle" class="form-control" placeholder="Tên công việc / Bài tập" style="height: 100px; border-radius: 20px;"></textarea>
                    <label for="pDlTitle">Tên công việc / Bài tập</label>
                </div>
                
                <div class="row g-3 mb-4">
                    <div class="col-6">
                        <div class="form-floating form-floating-custom">
                            <input type="text" id="pDlTag" class="form-control" placeholder="Hình thức (VD: VLE)">
                            <label for="pDlTag">Hình thức (VD: VLE)</label>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="form-floating form-floating-custom">
                            <input type="text" id="pDlLink" class="form-control" placeholder="Link đính kèm (nếu có)">
                            <label for="pDlLink">Địa chỉ / Link liên kết</label>
                        </div>
                    </div>
                </div>
                
                <div class="row g-3 mb-4">
                    <div class="col-6">
                        <div class="form-floating form-floating-custom">
                            <select id="pDlIcon" class="form-select" style="border-radius: 50px !important; padding-left: 1.5rem; height: 58px;">
                                <option value="fire">Đỏ (Gấp)</option>
                                <option value="alert">Vàng</option>
                                <option value="success">Xanh lá</option>
                                <option value="primary">Xanh dương</option>
                                <option value="secondary">Tím</option>
                            </select>
                            <label for="pDlIcon" style="padding-left: 1.5rem;">Màu nền</label>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="form-floating form-floating-custom">
                            <input type="text" list="emojiOptions" id="pDlEmoji" class="form-control" placeholder="Biểu tượng" autocomplete="off">
                            <label for="pDlEmoji">Biểu tượng</label>
                            
                            <datalist id="emojiOptions">
                                <option value="⏰">Việc cá nhân</option>
                                <option value="🚨">Khẩn cấp</option>
                                <option value="📚">Bài tập</option>
                                <option value="💻">Lập trình / C++</option>
                                <option value="✍️">Kiểm tra</option>
                                <option value="🎯">Mục tiêu</option>
                                <option value="👥">Họp nhóm</option>
                                <option value="📢">Thuyết trình</option>
                                <option value="📝">Báo cáo</option>
                                <option value="📣">Sự kiện</option>
                                <option value="🌐">Hệ thống VLE</option>
                            </datalist>
                        </div>
                    </div>
                </div>
                
                <div class="row g-3 mb-2">
                    <div class="col-6">
                        <div class="form-floating form-floating-custom">
                            <input type="text" id="pDlStartDate" class="form-control" placeholder="Từ ngày (DD/MM/YYYY)">
                            <label for="pDlStartDate">Từ ngày</label>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="form-floating form-floating-custom">
                            <input type="text" id="pDlEndDate" class="form-control" placeholder="Đến ngày (DD/MM/YYYY)">
                            <label for="pDlEndDate">Đến ngày</label>
                        </div>
                    </div>
                </div>
                <div class="text-center"><small class="text-muted" style="font-size: 12px;">Định dạng ngày chuẩn: <b>DD/MM/YYYY</b> (Ví dụ: 15/10/2026)</small></div>
            </div>
            <div class="modal-footer border-0 d-flex justify-content-center pb-4">
                <button type="button" class="btn text-white fw-bold w-100 mx-3" style="background-color: #0f4c81; border-radius: 50px; height: 50px; font-size: 16px;" onclick="savePersonalDeadline()" id="btnSaveDeadline">Lưu Deadline</button>
            </div>
        </div>
    </div>
</div>
    <div class="modal fade" id="adminLoginModal" tabindex="-1" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content border-0 shadow"><div class="modal-header bg-primary text-white"><h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-user-shield me-2"></i>Xác thực Quản trị viên</h6><button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button></div><div class="modal-body p-4"><label class="form-label fw-bold">Mật khẩu truy cập</label><input type="password" id="txtAdminPass" class="form-control"><small class="text-danger d-none mt-2 fw-bold" id="adminLoginError">Mật khẩu không chính xác!</small></div><div class="modal-footer border-0"><button type="button" class="btn btn-primary px-4 fw-bold" onclick="verifyAdmin()">Đăng nhập</button></div></div></div></div>
  
  <div class="modal fade" id="editQAModal" tabindex="-1" aria-hidden="true" style="z-index: 1075;">
    <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px; overflow: hidden;">
            <div class="modal-header bg-warning text-dark">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-pen-to-square me-2"></i>Chỉnh sửa bình luận / câu trả lời</h6>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
                <div class="mb-3">
                    <label class="form-label fw-bold small text-muted">Nội dung bình luận</label>
                    <textarea id="editQAText" class="form-control" rows="5" placeholder="Nhập nội dung mới..."></textarea>
                </div>

                <!-- Quản lý tệp đính kèm khi sửa bình luận (Xóa tệp cũ / Thêm tệp mới) -->
                <div class="qa-upload-bar">
                    <input type="file" id="qaEditCommentFileInput" class="d-none" multiple
                           accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.txt,.zip,.rar"
                           onchange="onQaEditCommentFilesSelected(this)">
                    <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
                        <span class="fw-bold small text-secondary"><i class="fa-solid fa-paperclip me-1"></i>Tệp đính kèm</span>
                        <button type="button" class="btn btn-sm qa-btn-attach" onclick="document.getElementById('qaEditCommentFileInput').click()">
                            <i class="fa-solid fa-plus me-1"></i> Thêm tệp / Ảnh
                        </button>
                    </div>
                    <div id="qaEditCommentFilesPreview" class="qa-upload-preview-list d-none mt-2"></div>
                </div>
            </div>
            <div class="modal-footer border-0 bg-light">
                <button type="button" class="btn btn-light border fw-bold" data-bs-dismiss="modal">Hủy</button>
                <button type="button" class="btn btn-warning px-4 fw-bold" onclick="saveEditQA()" id="btnSaveEditQA">
                    <i class="fa-solid fa-floppy-disk me-1"></i> Lưu thay đổi
                </button>
            </div>
        </div>
    </div>
</div>
<!-- MODAL CHỈNH SỬA BÀI ĐĂNG CHÍNH Q&A (CHÍNH CHỦ SV & ADMIN) -->
<div class="modal fade" id="editQAQuestionModal" tabindex="-1" aria-hidden="true" style="z-index: 1075;">
    <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px; overflow: hidden;">
            <div class="modal-header text-white" style="background-color: #0f4c81;">
                <h6 class="modal-title m-0 fw-bold" id="editQAQuestionModalTitle">
                    <i class="fa-solid fa-pen-to-square me-2"></i>Chỉnh sửa bài đăng
                </h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
                <div class="mb-3">
                    <label class="form-label fw-bold small text-muted">Nội dung bài đăng / Thông báo</label>
                    <textarea id="editQAQuestionText" class="form-control" rows="6" placeholder="Nhập nội dung mới..."></textarea>
                </div>

                <!-- Quản lý tệp đính kèm khi sửa bài -->
                <div class="qa-upload-bar">
                    <input type="file" id="qaEditFileInput" class="d-none" multiple
                           accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.txt,.zip,.rar"
                           onchange="onQaEditFilesSelected(this)">
                    <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
                        <span class="fw-bold small text-secondary"><i class="fa-solid fa-paperclip me-1"></i>Tệp đính kèm</span>
                        <button type="button" class="btn btn-sm qa-btn-attach" onclick="document.getElementById('qaEditFileInput').click()">
                            <i class="fa-solid fa-plus me-1"></i> Thêm tệp mới
                        </button>
                    </div>
                    <div id="qaEditFilesPreview" class="qa-upload-preview-list d-none mt-2"></div>
                </div>
            </div>
            <div class="modal-footer border-0 bg-light">
                <button type="button" class="btn btn-light border fw-bold" data-bs-dismiss="modal">Hủy</button>
                <button type="button" class="btn text-white fw-bold px-4" style="background-color: #0f4c81;" onclick="saveEditQAQuestion()" id="btnSaveEditQAQuestion">
                    <i class="fa-solid fa-floppy-disk me-1"></i> Lưu thay đổi
                </button>
            </div>
        </div>
    </div>
</div>
  
<!-- BẢNG ĐỒNG BỘ HỌC PHẦN HỆ THỐNG (GIAO DIỆN CHUẨN CỔNG ĐĂNG KÝ) -->
<div class="modal fade" id="systemTkbModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-fullscreen">
        <div class="modal-content border-0 shadow">

            <div class="modal-header text-white" style="background-color: #0d4c73;">
                <h6 class="modal-title m-0 fw-bold">
                    <i class="fa-solid fa-cloud-arrow-down me-2"></i>Đăng ký / Đồng bộ Học phần từ Hệ thống
                </h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>

            <div class="modal-body p-3 p-md-4 bg-white" style="overflow-y: auto;">

                <!-- HÀNG BỘ LỌC CHUNG (NĂM HỌC, HỌC KỲ, TÌM KIẾM, LÀM MỚI) -->
                <div class="row g-3 mb-3 align-items-center">
                    <div class="col-md-3">
                        <div class="select-floating-box">
                            <label>Năm học</label>
                            <select class="form-select" id="sysNamHocFilter" onchange="renderSystemCoursesList()">
                                <option value="">-- Tất cả năm học --</option>
                            </select>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="select-floating-box">
                            <label>Học kỳ</label>
                            <select class="form-select" id="sysHocKyFilter" onchange="renderSystemCoursesList()">
                                <option value="">-- Tất cả học kỳ --</option>
                            </select>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="select-floating-box">
                            <label>Tìm kiếm nhanh</label>
                            <input type="text" class="form-control" id="sysSearchCourseInput"
                                   placeholder="Nhập tên học phần, mã lớp hoặc chủ đề lịch hẹn..."
                                   style="height: 44px; border-radius: 50px; padding-left: 18px;"
                                   oninput="renderSystemCoursesList()">
                        </div>
                    </div>
                    <div class="col-md-2 text-end" style="padding-top: 6px;">
                        <button class="btn btn-sm fw-bold d-inline-flex align-items-center justify-content-center gap-2 w-100"
                                style="background-color: #ffffff; color: #0f172a; border: 1.5px solid #94a3b8; border-radius: 50px; height: 44px; font-size: 14px; white-space: nowrap;"
                                onclick="openSystemTkbModal(currentSysRegMode)">
                            <i class="fa-solid fa-clock-rotate-left" style="color: #2563eb; font-size: 15px;"></i> Làm mới
                        </button>
                    </div>
                </div>

                <!-- MÀN HÌNH 1: DANH SÁCH HỌC PHẦN & ĐẶT LỊCH HẸN -->
                <div id="sysScreen1">
                   <!-- Thanh Radio chọn chế độ -->
                    <div class="sys-reg-mode-bar mb-3">
                        <label class="sys-reg-radio-item active" id="lblRegModeKH">
                            <input type="radio" name="sysRegMode" id="regModeKeHoach" value="theo_ke_hoach" checked onchange="onChangeSysRegMode(this.value)">
                            <span class="sys-radio-dot"></span>
                            <span class="sys-radio-text">Đăng ký theo kế hoạch</span>
                            <span class="badge rounded-pill bg-primary ms-1" id="badgeCountKH">0</span>
                        </label>

                        <label class="sys-reg-radio-item" id="lblRegModeNKH">
                            <input type="radio" name="sysRegMode" id="regModeNgoaiKeHoach" value="ngoai_ke_hoach" onchange="onChangeSysRegMode(this.value)">
                            <span class="sys-radio-dot"></span>
                            <span class="sys-radio-text">Đăng ký ngoài kế hoạch</span>
                            <span class="badge rounded-pill bg-secondary ms-1" id="badgeCountNKH">0</span>
                        </label>

                        <label class="sys-reg-radio-item d-none" id="lblRegModeGDQP">
                            <input type="radio" name="sysRegMode" id="regModeGDQP" value="gdqp_an" onchange="onChangeSysRegMode(this.value)">
                            <span class="sys-radio-dot"></span>
                            <span class="sys-radio-text">GDQP-AN</span>
                            <span class="badge rounded-pill bg-success ms-1" id="badgeCountGDQP">0</span>
                        </label>

                        <label class="sys-reg-radio-item" id="lblRegModeDLH">
                            <input type="radio" name="sysRegMode" id="regModeDatLichHen" value="dat_lich_hen" onchange="onChangeSysRegMode(this.value)">
                            <span class="sys-radio-dot"></span>
                            <span class="sys-radio-text"><i class="fa-solid fa-users-rectangle me-1 text-success"></i>Đặt lịch hẹn</span>
                            <span class="badge rounded-pill bg-success ms-1" id="badgeCountDLH">0</span>
                        </label>

                        <!-- Tab riêng cho Admin (sinh viên không thấy) -->
                        <label class="sys-reg-radio-item adm-master-radio d-none" id="lblRegModeMaster">
                            <input type="radio" name="sysRegMode" id="regModeMasterTkb" value="master_tkb" onchange="onChangeSysRegMode(this.value)">
                            <span class="sys-radio-dot"></span>
                            <span class="sys-radio-text"><i class="fa-solid fa-user-shield me-1"></i>Quản lý MasterTKB</span>
                            <span class="badge rounded-pill bg-danger ms-1" id="badgeCountMaster">0</span>
                        </label>
                    </div>

                    <!-- KHUNG FIELDSET 1: DANH SÁCH HỌC PHẦN / ĐẶT LỊCH HẸN -->
                    <div class="portal-fieldset mb-4">
                        <div class="portal-fieldset-legend" id="sysRegSectionTitle">Đăng ký theo kế hoạch</div>

                        <!-- Bảng 1A: Học phần hệ thống -->
                        <div id="sysCoursesTableWrap" class="table-responsive portal-table-wrap">
                            <table class="table table-bordered align-middle m-0 portal-reg-table">
                                <thead>
                                    <tr>
                                        <th style="width: 6%;">STT</th>
                                        <th style="width: 14%;">Mã học phần</th>
                                        <th>Tên học phần</th>
                                        <th style="width: 8%;">STC</th>
                                        <th style="width: 12%;">Số lượng LHP</th>
                                        <th style="width: 14%;"></th>
                                    </tr>
                                </thead>
                                <tbody id="systemSubjectsContainer">
                                    <tr>
                                        <td colspan="6" class="text-center py-4 text-muted">
                                            <i class="fa-solid fa-spinner fa-spin fs-4 mb-2"></i><br>Đang tải dữ liệu hệ thống...
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                       <!-- Bảng 1B: Đặt lịch hẹn / Học nhóm (Đồng bộ chuẩn giao diện Cổng đăng ký) -->
                        <div id="sysGroupStudyArea" class="d-none">
                            <div id="gsTopToolbar" class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                                <div class="portal-note-bar m-0">
                                    <i class="fa-solid fa-circle-info"></i>
                                    <span>Hiển thị các lịch hẹn diễn ra trong học kỳ đang chọn. Nhấn <b>Đăng ký</b> để tự động đồng bộ vào Thời khóa biểu.</span>
                                </div>
                                <button type="button" class="btn-portal-navy" id="btnToggleGsForm" onclick="openCreateGroupStudyModal()">
                                    <i class="fa-solid fa-plus"></i> Thêm lịch hẹn mới
                                </button>
                            </div>

                           <!-- KHUNG FORM THÊM / SỬA LỊCH HẸN CHUẨN CỔNG ĐỒNG BỘ (MỖI BUỔI TUẦN/LINK/ĐỊA ĐIỂM RIÊNG) -->
                            <div id="gsInlineFormCard" class="d-none portal-fieldset gs-portal-form mb-4">
                                <div class="portal-fieldset-legend" id="gsFormTitle">Thêm lịch hẹn mới</div>

                                <input type="hidden" id="gsId" value="">

                                <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                                    <div class="portal-note-bar m-0" style="font-size: 13.5px;">
                                        <i class="fa-solid fa-shield-halved"></i>
                                        <span>Mỗi buổi hẹn có thể chọn <b>tuần / ngày, địa điểm, link và màu riêng</b>. Đường link được ẩn khỏi bảng danh sách và chỉ hiện trên TKB sau khi đăng ký.</span>
                                    </div>
                                    <button type="button" class="btn-portal-pill" onclick="closeGroupStudyForm()" title="Thu gọn khung">
                                        <i class="fa-solid fa-xmark text-danger"></i> Thu gọn khung
                                    </button>
                                </div>

                                <!-- PHẦN 1: THÔNG TIN CHUNG CỦA LỊCH HẸN -->
                                <div class="gs-portal-box mb-3">
                                    <div class="gs-portal-subbar">
                                        <span><i class="fa-solid fa-circle-info me-2"></i>1. Thông tin chung của lịch hẹn</span>
                                    </div>
                                    <div class="gs-portal-body">
                                        <div class="row g-3">
                                            <div class="col-md-5">
                                                <label class="gs-portal-label">Chủ đề / Môn học nhóm <span class="text-danger">*</span></label>
                                                <input type="text" id="gsMon" class="form-control fw-semibold" placeholder="VD: Ôn thi Giải tích 2, Họp nhóm đồ án...">
                                            </div>
                                            <div class="col-md-2">
                                                <label class="gs-portal-label">Giới hạn slot <span class="text-danger">*</span></label>
                                                <input type="number" id="gsSlot" class="form-control fw-bold text-center text-danger" value="5" min="2" max="50">
                                            </div>
                                            <div class="col-md-5">
                                                <label class="gs-portal-label">GV / Nhóm hướng dẫn</label>
                                                <input type="text" id="gsGV" class="form-control" placeholder="VD: Nguyễn Văn A">
                                            </div>
                                            <div class="col-12">
                                                <label class="gs-portal-label">Ghi chú thêm</label>
                                                <textarea id="gsNote" class="form-control" rows="2" placeholder="Nội dung cần chuẩn bị trước..."></textarea>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <!-- PHẦN 2: CHI TIẾT CÁC BUỔI HẸN (MỖI BUỔI CHỌN TUẦN / LINK / ĐỊA ĐIỂM RIÊNG) -->
                                <div class="gs-portal-box mb-3">
                                    <div class="gs-portal-subbar">
                                        <span><i class="fa-regular fa-clock me-2"></i>2. Chi tiết các buổi hẹn (Mỗi buổi có thể diễn ra ở tuần, địa điểm, link khác nhau)</span>
                                        <div class="d-flex gap-2 flex-wrap">
                                            <button type="button" class="btn-portal-subact" onclick="autoFillGsThoiGian()">
                                                <i class="fa-solid fa-wand-magic-sparkles"></i> Tự điền giờ tất cả
                                            </button>
                                            <button type="button" class="btn-portal-subact" onclick="addGsSessionCard()">
                                                <i class="fa-solid fa-plus"></i> Thêm buổi hẹn
                                            </button>
                                        </div>
                                    </div>
                                    <div class="gs-portal-body">
                                        <div id="gsSessionsContainer" class="d-flex flex-column gap-3"></div>
                                    </div>
                                </div>

                                <!-- NÚT HÀNH ĐỘNG CHÂN FORM -->
                                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
                                    <div class="fw-bold small text-secondary" id="gsSessionCountText">Tổng: 1 buổi hẹn</div>
                                    <div class="d-flex align-items-center gap-2">
                                        <button type="button" class="btn-portal-navy" onclick="saveGroupStudy()" id="btnSaveGroupStudy">
                                            <i class="fa-solid fa-floppy-disk"></i> Lưu lịch hẹn
                                        </button>
                                        <button type="button" class="btn-portal-back" onclick="closeGroupStudyForm()">
                                            <i class="fa-solid fa-xmark"></i> Hủy
                                        </button>
                                    </div>
                                </div>
                            </div>


                            <!-- MÀN HÌNH 1 ĐẶT LỊCH HẸN: GOM NHÓM THEO CHỦ ĐỀ / NỘI DUNG -->
                            <div id="gsScreen1Wrap" class="table-responsive portal-table-wrap">
                                <table class="table table-bordered align-middle m-0 portal-reg-table">
                                    <thead>
                                        <tr>
                                            <th style="width: 6%;">STT</th>
                                            <th>Nội dung / Chủ đề lịch hẹn</th>
                                            <th style="width: 16%;">Số lượng lịch hẹn</th>
                                            <th style="width: 16%;"></th>
                                        </tr>
                                    </thead>
                                    <tbody id="sysGroupStudyListBody">
                                        <tr>
                                            <td colspan="4" class="text-center py-4 text-muted">
                                                <i class="fa-solid fa-spinner fa-spin fs-4 mb-2"></i><br>Đang tải danh sách lịch hẹn...
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            <!-- MÀN HÌNH 2 ĐẶT LỊCH HẸN: CHI TIẾT CÁC BUỔI HẸN CỦA 1 CHỦ ĐỀ -->
                            <div id="gsScreen2Wrap" class="d-none">
                                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                                    <div class="fw-bold" style="color: #003366; font-size: 16px;" id="gsDetailTopicHeader">
                                        <i class="fa-solid fa-calendar-check me-2"></i><span>Chi tiết lịch hẹn</span>
                                    </div>
                                    <div class="d-flex align-items-center gap-2">
                                        <button type="button" class="btn-portal-navy" onclick="openCreateGroupStudyModal(window.currentGsTopicDisplayName)">
                                            <i class="fa-solid fa-plus"></i> Thêm lịch cho chủ đề này
                                        </button>
                                        <button type="button" class="btn-portal-back" onclick="backToGsScreen1()">
                                            <i class="fa-solid fa-arrow-left"></i> Quay lại
                                        </button>
                                    </div>
                                </div>

                                <div class="table-responsive portal-table-wrap portal-detail-wrap">
                                    <table class="table table-bordered align-middle m-0 portal-reg-table">
                                        <thead>
                                            <tr>
                                                <th style="width: 5%;">STT</th>
                                                <th style="width: 30%;">Lịch hẹn & Địa điểm</th>
                                                <th style="width: 15%;">Tuần / Ngày diễn ra</th>
                                                <th style="width: 20%;">Ghi chú & Đăng ký</th>
                                                <th style="width: 10%;">Người tạo</th>
                                                <th style="width: 7%;">Slot</th>
                                                <th style="width: 13%; min-width: 145px;">Thao tác</th>
                                            </tr>
                                        </thead>
                                        <tbody id="sysGroupStudyDetailBody"></tbody>
                                    </table>
                                </div>

                               <div class="d-flex justify-content-end align-items-center gap-2 mt-3">
                                    <button type="button" class="btn-portal-back" onclick="backToGsScreen1()">
                                        <i class="fa-solid fa-arrow-left"></i> Quay lại
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- Bảng 1C: Quản lý MasterTKB (Chỉ hiển thị khi bật quyền Admin) -->
                        <div id="sysAdminMasterArea" class="d-none">
                            <!-- Thanh tổng quan + Nút thao tác Admin -->
                            <div id="adminMasterTopToolbar" class="adm-master-toolbar mb-3">
                                <div class="d-flex flex-wrap align-items-center gap-2">
                                    <span class="adm-master-stat-pill">
                                        <i class="fa-solid fa-book-open text-primary"></i>
                                        <b id="admMasterStatSubjects">0</b> học phần
                                    </span>
                                    <span class="adm-master-stat-pill">
                                        <i class="fa-solid fa-chalkboard text-success"></i>
                                        <b id="admMasterStatClasses">0</b> lớp mở
                                    </span>
                                    <span class="adm-master-stat-pill">
                                        <i class="fa-regular fa-clock text-warning"></i>
                                        <b id="admMasterStatSessions">0</b> buổi học
                                    </span>
                                </div>

                                <div class="d-flex flex-wrap align-items-center gap-2">
                                    <button type="button" class="btn-portal-pill adm-btn-pending d-none" id="btnOpenPendingMasterModal" onclick="openPendingMasterEditsModal()">
                                        <i class="fa-solid fa-list-check"></i> Chờ lưu (<span id="pendingMasterCount">0</span>)
                                    </button>
                                    <button type="button" class="btn-portal-pill" onclick="fetchAdminMasterTkb()">
                                        <i class="fa-solid fa-rotate-right text-primary"></i> Tải lại Master
                                    </button>
                                    <button type="button" class="btn-portal-navy" id="btnToggleAdminMasterForm" onclick="openAddMasterTkbModal(false)">
                                        <i class="fa-solid fa-plus"></i> Thêm Học phần mới
                                    </button>
                                </div>
                            </div>

                            <!-- KHUNG FORM INLINE: THÊM NHIỀU BUỔI / SỬA 1 BUỔI MASTERTKB -->
                            <div id="adminMasterInlineForm" class="d-none portal-fieldset gs-portal-form mb-4">
                                <div class="portal-fieldset-legend" id="masterTkbModalTitle">Thêm Học phần MasterTKB</div>

                                <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                                    <div class="portal-note-bar m-0" style="font-size: 13.5px;">
                                        <i class="fa-solid fa-shield-halved"></i>
                                        <span id="masterFormHintText">Hỗ trợ thêm nhiều buổi/giai đoạn cùng lúc. Các thay đổi sẽ tự động đồng bộ sang TKB sinh viên đang theo học lớp này.</span>
                                    </div>
                                    <button type="button" class="btn-portal-pill" onclick="closeAdminMasterForm()">
                                        <i class="fa-solid fa-xmark text-danger"></i> Thu gọn khung
                                    </button>
                                </div>

                                <!-- PHẦN 1: THÔNG TIN CHUNG -->
                                <div class="gs-portal-box mb-3">
                                    <div class="gs-portal-subbar">
                                        <span><i class="fa-solid fa-circle-info me-2"></i>1. Thông tin chung của lớp học phần</span>
                                    </div>
                                    <div class="gs-portal-body">
                                        <div class="row g-3">
                                            <div class="col-md-3">
                                                <label class="gs-portal-label">Mã lớp HP (Khóa) <span class="text-danger">*</span></label>
                                                <input type="text" id="mId" class="form-control fw-bold" placeholder="VD: 2611MATH141701">
                                            </div>
                                            <div class="col-md-5">
                                                <label class="gs-portal-label">Tên học phần <span class="text-danger">*</span></label>
                                                <input type="text" id="mMon" class="form-control fw-semibold" placeholder="VD: Hình học vi phân">
                                            </div>
                                            <div class="col-md-2">
                                                <label class="gs-portal-label">Năm học</label>
                                                <input type="text" id="mNamHoc" class="form-control" list="admMasterNamHocDatalist" placeholder="2026-2027">
                                                <datalist id="admMasterNamHocDatalist"></datalist>
                                            </div>
                                            <div class="col-md-2">
                                                <label class="gs-portal-label">Học kỳ</label>
                                                <input type="text" id="mHocKy" class="form-control" list="admMasterHocKyDatalist" placeholder="Học kỳ 1">
                                                <datalist id="admMasterHocKyDatalist"></datalist>
                                            </div>
                                            <div class="col-md-6">
                                                <label class="gs-portal-label">Giảng viên phụ trách</label>
                                                <input type="text" id="mGv" class="form-control" placeholder="Nguyễn Văn A">
                                            </div>
                                            <div class="col-md-6">
                                                <label class="gs-portal-label">Phân loại đăng ký (Cột Q)</label>
                                                <select id="mLoaiDK" class="form-select fw-bold border-primary-subtle">
                                                    <option value="KH-BB">KH-BB (Theo kế hoạch - Bắt buộc)</option>
                                                    <option value="KH-TC">KH-TC (Theo kế hoạch - Tự chọn)</option>
                                                    <option value="NKH-BB">NKH-BB (Ngoài kế hoạch - Bắt buộc)</option>
                                                    <option value="NKH-TC">NKH-TC (Ngoài kế hoạch - Tự chọn)</option>
                                                    <option value="GDQP-AN">GDQP-AN (Quốc phòng - An ninh)</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <!-- PHẦN 2: DANH SÁCH BUỔI HỌC -->
                                <div class="gs-portal-box mb-3">
                                    <div class="gs-portal-subbar">
                                        <span><i class="fa-regular fa-clock me-2"></i>2. Chi tiết các buổi học (Mỗi buổi chọn tuần, cơ sở, màu & ghi chú riêng)</span>
                                        <div class="d-flex gap-2 flex-wrap">
                                            <button type="button" class="btn-portal-subact" onclick="autoFillAllMasterSlotTimes()">
                                                <i class="fa-solid fa-wand-magic-sparkles"></i> Tự điền giờ tất cả
                                            </button>
                                            <button type="button" id="btnAddMasterSessionRow" class="btn-portal-subact" onclick="addMasterSessionSlot(null, false)">
                                                <i class="fa-solid fa-plus"></i> Thêm buổi học
                                            </button>
                                        </div>
                                    </div>
                                    <div class="gs-portal-body">
                                        <div id="masterSessionsContainer" class="d-flex flex-column gap-3"></div>
                                    </div>
                                </div>

                                <!-- PHẦN 3: MỐC NGÀY ÁP DỤNG KHI CHỈNH SỬA -->
                                <div class="d-none mb-3" id="mEffectiveDateGroup">
                                    <div class="p-3 rounded-3 border" style="background: #eff6ff; border-color: #93c5fd !important;">
                                        <div class="row g-2 align-items-center">
                                            <div class="col-md-8">
                                                <label class="form-label fw-bold text-primary mb-0">
                                                    <i class="fa-solid fa-calendar-check me-1"></i> Áp dụng cập nhật cho TKB sinh viên từ ngày (DD/MM/YYYY)
                                                </label>
                                                <div class="small text-muted">Các buổi học trước ngày này trong TKB sinh viên sẽ được giữ nguyên dữ liệu cũ.</div>
                                            </div>
                                            <div class="col-md-4">
                                                <input type="text" id="mEffectiveDate" class="form-control fw-bold text-center border-primary" placeholder="DD/MM/YYYY">
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <!-- CHÂN FORM -->
                                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
                                    <div class="fw-bold small text-secondary" id="masterSessionCountText">Tổng: 1 buổi học</div>
                                    <div class="d-flex align-items-center gap-2 flex-wrap">
                                        <button type="button" class="btn-portal-navy adm-btn-queue d-none" id="btnQueueMasterEdit" onclick="addMasterEditToQueue()">
                                            <i class="fa-solid fa-clock-rotate-left"></i> Đưa vào danh sách chờ
                                        </button>
                                        <button type="button" class="btn-portal-green" id="btnSaveMasterTkbForm" onclick="saveMasterTkbForm()">
                                            <i class="fa-solid fa-floppy-disk"></i> Lưu ngay
                                        </button>
                                        <button type="button" class="btn-portal-back" onclick="closeAdminMasterForm()">
                                            <i class="fa-solid fa-xmark"></i> Hủy
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- MÀN HÌNH 1 MASTER: DANH SÁCH HỌC PHẦN -->
                            <div id="adminMasterScreen1">
                                <div class="d-flex flex-wrap align-items-center gap-2 mb-3" id="admMasterCatFilterBar">
                                    <button type="button" class="adm-cat-chip active" data-cat="all" onclick="setAdminMasterCatFilter('all', this)">Tất cả</button>
                                    <button type="button" class="adm-cat-chip" data-cat="KH-BB" onclick="setAdminMasterCatFilter('KH-BB', this)">KH - Bắt buộc</button>
                                    <button type="button" class="adm-cat-chip" data-cat="KH-TC" onclick="setAdminMasterCatFilter('KH-TC', this)">KH - Tự chọn</button>
                                    <button type="button" class="adm-cat-chip" data-cat="NKH" onclick="setAdminMasterCatFilter('NKH', this)">Ngoài kế hoạch</button>
                                    <button type="button" class="adm-cat-chip" data-cat="GDQP" onclick="setAdminMasterCatFilter('GDQP', this)">GDQP-AN</button>
                                </div>

                                <div class="table-responsive portal-table-wrap">
                                    <table class="table table-bordered align-middle m-0 portal-reg-table">
                                        <thead>
                                            <tr>
                                                <th style="width: 5%;">STT</th>
                                                <th style="width: 13%;">Mã HP</th>
                                                <th>Tên Học Phần</th>
                                                <th style="width: 14%;">Phân loại</th>
                                                <th style="width: 10%;">Số lớp mở</th>
                                                <th style="width: 10%;">Số buổi</th>
                                                <th style="width: 14%;">Thao tác</th>
                                            </tr>
                                        </thead>
                                        <tbody id="adminMasterSubjectsBody">
                                            <tr>
                                                <td colspan="7" class="text-center text-muted py-4">
                                                    <i class="fa-solid fa-spinner fa-spin me-2"></i>Đang tải dữ liệu MasterTKB...
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <!-- MÀN HÌNH 2 MASTER: CHI TIẾT CÁC LỚP & BUỔI HỌC CỦA 1 HỌC PHẦN -->
                            <div id="adminMasterScreen2" class="d-none">
                                <div class="adm-master-detail-bar mb-3">
                                    <div class="d-flex align-items-center gap-2 flex-wrap">
                                        <button type="button" class="btn-portal-back" onclick="backToAdminMasterScreen1()">
                                            <i class="fa-solid fa-arrow-left"></i> Quay lại
                                        </button>
                                        <div>
                                            <div class="fw-bold" style="color: #003366; font-size: 16.5px;" id="adminMasterDetailSubjectName">Tên Học Phần</div>
                                            <div class="small text-muted" id="adminMasterDetailMeta"></div>
                                        </div>
                                    </div>
                                    <div class="d-flex align-items-center gap-2 flex-wrap">
                                        <button type="button" class="btn-portal-navy" onclick="openAddMasterTkbModal(true)">
                                            <i class="fa-solid fa-plus"></i> Thêm lớp / buổi cho môn này
                                        </button>
                                    </div>
                                </div>

                                <div class="table-responsive portal-table-wrap portal-detail-wrap">
                                    <table class="table table-bordered align-middle m-0 portal-reg-table">
                                        <thead>
                                            <tr>
                                                <th style="width: 13%;">Mã lớp HP</th>
                                                <th style="width: 24%;">Lịch học & Thời gian</th>
                                                <th style="width: 15%;">Phòng / Cơ sở</th>
                                                <th style="width: 13%;">Giảng Viên</th>
                                                <th style="width: 16%;">Phân loại & Ghi chú</th>
                                                <th style="width: 9%;">Chỉ định SV</th>
                                                <th style="width: 10%; min-width: 95px;">Thao tác</th>
                                            </tr>
                                        </thead>
                                        <tbody id="adminMasterClassesBody"></tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- MÀN HÌNH 2: CHI TIẾT CÁC LỚP HỌC PHẦN CỦA 1 MÔN -->
                <div id="sysScreen2" class="d-none">
                    <div class="portal-fieldset mb-4">
                        <div class="portal-fieldset-legend" id="sysDetailSubjectName">Chi tiết học phần</div>

                        <div class="table-responsive portal-table-wrap portal-detail-wrap" style="max-height: 48vh; overflow-y: auto;">
                            <table class="table table-bordered align-middle m-0 portal-reg-table">
                                <thead>
                                    <tr>
                                        <th style="width: 5%;">STT</th>
                                        <th style="width: 6%;">Chọn</th>
                                        <th style="width: 15%;">Mã LHP</th>
                                        <th style="width: 15%;">GV</th>
                                        <th style="width: 39%;">Lịch học</th>
                                        <th style="width: 8%;">Số tiết TT</th>
                                        <th style="width: 12%;">Ghi chú</th>
                                    </tr>
                                </thead>
                                <tbody id="systemClassesContainer"></tbody>
                            </table>
                        </div>

                        <!-- Nút Đăng ký & Quay lại góc phải dưới -->
                        <div class="d-flex justify-content-end align-items-center gap-2 mt-3" id="sysFooterActions">
                            <button type="button" class="btn-portal-green" onclick="saveSystemTkbSelection('personal')" id="btnSavePersonalTkbMode">
                                <i class="fa-solid fa-pen"></i> Đăng ký
                            </button>
                            <button type="button" class="btn-portal-back" onclick="backToSysScreen1()">
                                <i class="fa-solid fa-arrow-left"></i> Quay lại
                            </button>
                        </div>
                    </div>
                </div>

                <!-- KHUNG FIELDSET 2: NHỮNG HỌC PHẦN ĐÃ ĐỒNG BỘ -->
                <div class="portal-fieldset mt-4" id="sysRegisteredSection">
                    <div class="portal-fieldset-legend">
                        Những học phần đã đồng bộ : <span id="sysRegSummaryText">0 học phần, 0 Tín chỉ</span>
                    </div>

                    <!-- Thanh chú thích màu cảnh báo -->
                    <div class="portal-note-bar mb-2">
                        <span class="fw-bold me-2">Ghi chú:</span>
                        <span class="me-3 d-inline-flex align-items-center gap-1 fw-bold">
                            <span class="portal-color-box" style="background-color: #ffff00;"></span> Trùng lịch
                        </span>
                        <span class="d-inline-flex align-items-center gap-1 fw-bold">
                            <span class="portal-color-box" style="background-color: #ff0000;"></span> Khác cơ sở cùng buổi
                        </span>
                    </div>

                    <div class="table-responsive portal-table-wrap">
                        <table class="table table-bordered align-middle m-0 portal-reg-table">
                            <thead>
                                <tr>
                                    <th style="width: 4%;">STT</th>
                                    <th style="width: 13%;">Mã LHP</th>
                                    <th style="width: 19%;">Tên LHP</th>
                                    <th style="width: 5%;">STC</th>
                                    <th style="width: 12%;">GV</th>
                                    <th style="width: 27%;">Lịch học</th>
                                    <th style="width: 8%;">Từ ngày</th>
                                    <th style="width: 8%;">Đến ngày</th>
                                    <th style="width: 14%; min-width: 165px;"></th>
                                </tr>
                            </thead>
                            <tbody id="sysRegisteredTableBody">
                                <tr>
                                    <td colspan="9" class="text-center text-muted py-4">
                                        Chưa có học phần nào được đồng bộ trong học kỳ này.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>

 
        </div>
    </div>
</div>
    <div class="modal fade" id="eventScopeModal" tabindex="-1" aria-hidden="true" style="z-index: 1060;">
        <div class="modal-dialog modal-dialog-centered modal-sm">
            <div class="modal-content border-0 shadow-lg">
                <div class="modal-header bg-light">
                    <h6 class="modal-title fw-bold text-dark"><i class="fa-solid fa-layer-group text-primary me-2"></i>Chỉnh sửa sự kiện lặp</h6>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body p-3">
                    <p class="text-muted small mb-3">Sự kiện này lặp lại nhiều lần. Bạn muốn thay đổi phạm vi nào?</p>
                    <div class="d-flex flex-column gap-2">
                        <button class="btn btn-outline-primary fw-bold text-start" onclick="submitEventScope('single')"><i class="fa-solid fa-calendar-day me-2"></i>Chỉ sự kiện này</button>
                        <button class="btn btn-outline-primary fw-bold text-start" onclick="submitEventScope('future')"><i class="fa-solid fa-calendar-arrow-down me-2"></i>Sự kiện này và về sau</button>
                        <button class="btn btn-outline-primary fw-bold text-start" onclick="submitEventScope('all')"><i class="fa-solid fa-calendar-days me-2"></i>Tất cả các sự kiện</button>
                    </div>
                </div>
            </div>
        </div>
    </div>

<!-- MODAL DANH SÁCH CHỜ CẬP NHẬT MASTERTKB -->
<div class="modal fade" id="pendingMasterEditsModal" tabindex="-1" aria-hidden="true" style="z-index: 1085;">
    <div class="modal-dialog modal-dialog-centered modal-xl">
        <div class="modal-content border-0 shadow">
            <div class="modal-header text-white" style="background-color: #8b5cf6;">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-list-check me-2"></i>Danh sách chờ cập nhật MasterTKB</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
                <div class="table-responsive border rounded">
                    <table class="table table-hover align-middle text-center m-0 bg-white" style="font-size: 14px;">
                        <thead class="text-white" style="background-color: #0f4c81;">
                            <tr>
                                <th>Mã lớp HP</th>
                                <th>Tên học phần</th>
                                <th>Thứ & Tiết mới</th>
                                <th>Phòng / Cơ sở / GV</th>
                                <th>Áp dụng từ ngày</th>
                                <th style="width: 130px;">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody id="pendingMasterEditsBody">
                            <tr><td colspan="6" class="text-muted py-4">Chưa có thay đổi nào trong danh sách chờ.</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <div class="modal-footer border-0 bg-light d-flex justify-content-between">
                <button type="button" class="btn btn-outline-danger fw-bold" onclick="clearPendingMasterEdits()">
                    <i class="fa-solid fa-trash me-1"></i> Xóa hết danh sách chờ
                </button>
                <div class="d-flex gap-2">
                    <button type="button" class="btn btn-light border fw-bold" data-bs-dismiss="modal">Đóng</button>
                    <button type="button" class="btn text-white fw-bold px-4 shadow-sm" style="background-color: #10b981;" onclick="submitPendingMasterEdits()">
                        <i class="fa-solid fa-floppy-disk me-1"></i> Lưu tất cả lên hệ thống
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
   <!-- MODAL CẬP NHẬT HÀNG LOẠT NHIỀU BUỔI CÙNG LÚC -->
<div class="modal fade" id="bulkEditMasterModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content border-0 shadow">
            <div class="modal-header bg-warning text-dark">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-pen-to-square me-2"></i>Cập nhật hàng loạt (<span id="bulkEditModalCount">0</span> buổi đã chọn)</h6>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
                <div class="alert alert-light border-warning small mb-3">
                    <i class="fa-solid fa-circle-info text-warning me-1"></i>
                    <strong>Chỉ nhập những ô bạn muốn thay đổi.</strong> Các ô để trống sẽ giữ nguyên dữ liệu cũ của từng buổi.
                </div>
                <div class="row g-3">
                    <div class="col-md-4"><label class="form-label fw-bold small">Thứ (2-8)</label><input type="text" id="bmThu" class="form-control" placeholder="Giữ nguyên"></div>
                    <div class="col-md-4"><label class="form-label fw-bold small">Tiết bắt đầu</label><input type="number" id="bmTietBd" class="form-control" placeholder="Giữ nguyên"></div>
                    <div class="col-md-4"><label class="form-label fw-bold small">Số tiết</label><input type="number" id="bmSoTiet" class="form-control" placeholder="Giữ nguyên"></div>
                    <div class="col-md-4"><label class="form-label fw-bold small">Giờ học</label><input type="text" id="bmThoiGian" class="form-control" placeholder="VD: 13:00-15:30"></div>
                    <div class="col-md-4"><label class="form-label fw-bold small">Phòng học</label><input type="text" id="bmPhong" class="form-control" placeholder="Giữ nguyên"></div>
                    <div class="col-md-4"><label class="form-label fw-bold small">Cơ sở / Hình thức</label><input type="text" id="bmHinhThuc" class="form-control" placeholder="Giữ nguyên"></div>
                    <div class="col-md-6"><label class="form-label fw-bold small">Giảng viên</label><input type="text" id="bmGv" class="form-control" placeholder="Giữ nguyên"></div>
                    <div class="col-md-3"><label class="form-label fw-bold small">Ngày bắt đầu</label><input type="text" id="bmNgayBD" class="form-control" placeholder="DD/MM/YYYY"></div>
                    <div class="col-md-3"><label class="form-label fw-bold small">Ngày kết thúc</label><input type="text" id="bmNgayKT" class="form-control" placeholder="DD/MM/YYYY"></div>
                    <div class="col-md-9"><label class="form-label fw-bold small text-danger">Ngày ngoại lệ (Nghỉ)</label><input type="text" id="bmNgoaiLe" class="form-control" placeholder="Giữ nguyên"></div>
                    <div class="col-md-3">
                        <label class="form-label fw-bold small">Đổi màu?</label>
                        <div class="input-group">
                            <div class="input-group-text"><input class="form-check-input mt-0" type="checkbox" id="bmApplyColor"></div>
                            <input type="color" id="bmColor" class="form-control form-control-color" value="#e0f2fe">
                        </div>
                    </div>
                    <div class="col-12">
                        <div class="p-2.5 bg-light border border-primary-subtle rounded">
                            <label class="form-label fw-bold text-primary small mb-1"><i class="fa-solid fa-calendar-check me-1"></i> Áp dụng cho sinh viên từ ngày (DD/MM/YYYY)</label>
                            <input type="text" id="bmEffectiveDate" class="form-control fw-bold" placeholder="DD/MM/YYYY">
                        </div>
                    </div>
                </div>
            </div>
            <div class="modal-footer border-0 bg-light">
                <button type="button" class="btn btn-light border fw-bold" data-bs-dismiss="modal">Hủy</button>
                <button type="button" class="btn btn-warning px-4 fw-bold" id="btnSaveBulkEditMaster" onclick="submitBulkEditMaster()">Cập nhật hàng loạt</button>
            </div>
        </div>
    </div>
</div>

   <!-- MODAL GHI CHÚ CÁ NHÂN CHO BÀI HỌC (NÂNG CẤP) -->
<div class="modal fade" id="personalNoteModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-lg"> <!-- Thêm modal-lg để nới rộng bảng -->
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px;">
            <div class="modal-header text-white" style="background-color: #0f4c81;">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-clipboard-list me-2"></i>Ghi chú cá nhân</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
                <input type="hidden" id="pnSheetName">
                <input type="hidden" id="pnRowIndex">
                
                <div class="mb-3">
                    <label class="fw-bold text-primary mb-2"><i class="fa-solid fa-pen-nib me-1"></i> Nội dung ghi chú</label>
                    <textarea id="pnContentEditor" class="form-control"></textarea>
                </div>
                
                <div id="pnLastUpdated" class="text-muted small fw-bold mt-2 d-none">
                    <i class="fa-solid fa-clock-rotate-left me-1"></i> Cập nhật lần cuối: <span></span>
                </div>
            </div>
            <div class="modal-footer border-0 d-flex justify-content-between bg-light" style="border-radius: 0 0 16px 16px;">
                <button type="button" class="btn btn-outline-danger fw-bold shadow-sm" style="border-radius: 8px;" onclick="deletePersonalNote()">
                    <i class="fa-solid fa-trash me-1"></i>Xóa ghi chú
                </button>
                <div>
                    <button type="button" class="btn btn-light fw-bold border shadow-sm" style="border-radius: 8px;" data-bs-dismiss="modal">Hủy</button>
                    <button type="button" class="btn text-white fw-bold px-4 shadow-sm" style="background-color: #0f4c81; border-radius: 8px;" onclick="savePersonalNote()">
                        <i class="fa-solid fa-floppy-disk me-1"></i> Lưu ghi chú
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
<!-- BẢNG THÔNG BÁO "ĐANG CẬP NHẬT" -->
<div class="modal fade" id="updatingModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content border-0 shadow" style="border-radius: 16px;">
            <div class="modal-body p-4 text-center">
                <div class="mb-3">
                    <i class="fa-solid fa-person-digging" style="font-size: 50px; color: #0f4c81;"></i>
                </div>
                <h5 class="fw-bold mb-2" style="color: #0f4c81;">Đang cập nhật!</h5>
                <p class="text-muted mb-4" style="font-size: 14.5px;">Tài liệu bài học này đang được đội ngũ biên soạn và sẽ sớm ra mắt. Vui lòng quay lại sau nhé!</p>
                <button type="button" class="btn fw-bold px-4 py-2 text-white" style="background-color: #0f4c81; border-radius: 50px; box-shadow: 0 4px 10px rgba(15, 76, 129, 0.2);" data-bs-dismiss="modal">Đã rõ</button>
            </div>
        </div>
    </div>
</div>
<!-- MODAL XEM TÀI LIỆU TRỰC TIẾP (FULLSCREEN) -->
<div class="modal fade" id="documentViewerModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-fullscreen">
        <div class="modal-content border-0">
            <!-- Header Modal -->
            <div class="modal-header text-white d-flex align-items-center justify-content-between" style="background-color: #0f4c81; padding: 10px 20px;">
                
                <!-- Tiêu đề bên trái -->
                <h6 class="modal-title m-0 fw-bold d-flex align-items-center" id="docViewerTitle" style="font-size: 15px; max-width: 35%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                    <i class="fa-solid fa-file-lines me-2"></i>Xem tài liệu
                </h6>
                
                <!-- Đồng hồ đếm ngược -->
                <div id="viewerCountdownClock" class="d-none px-3 py-1 rounded-pill" style="background: rgba(0, 0, 0, 0.25); border: 1px solid rgba(255, 255, 255, 0.3); font-family: 'Chakra Petch', sans-serif;">
    <i class="fa-solid fa-stopwatch fa-spin-slow me-2" style="color: #facc15;"></i>
    <span class="fw-bold fs-6" id="lblViewerCountdownClock" style="color: #facc15; letter-spacing: 0.5px;">00:00:00</span>
    <!-- THÊM NÚT VÀO ĐÂY -->
    <button class="btn btn-sm btn-link text-white p-0 ms-2 btn-countdown-pause" onclick="togglePauseUserCountdown()" title="Tạm ngưng / Tiếp tục"><i class="fa-solid fa-pause"></i></button>
</div>
                
                <!-- Nhóm nút bên phải -->
               <div class="d-flex gap-2 align-items-center">
    
    <button type="button" class="btn btn-sm fw-bold d-none d-md-flex align-items-center gap-2 px-3 shadow-sm" style="background-color: rgba(255,255,255,0.15); color: white; border-radius: 6px; border: 1px solid rgba(255,255,255,0.4); font-size: 13px; transition: 0.2s;" onclick="toggleIframeSidebar()" onmouseover="this.style.backgroundColor='rgba(255,255,255,0.3)'" onmouseout="this.style.backgroundColor='rgba(255,255,255,0.15)'">
        <i class="fa-solid fa-layer-group"></i> Công cụ
    </button>
<button type="button" id="btnOpenInNewTab" class="btn btn-sm btn-outline-light d-none" style="border-radius: 6px; border-color: rgba(255,255,255,0.4);">
    <i class="fa-solid fa-arrow-up-right-from-square"></i> Mở tab mới
</button>
<button type="button" id="btnDownloadDocViewer" class="btn btn-sm btn-success fw-bold d-none align-items-center gap-1 px-3 shadow-sm" style="border-radius: 6px; font-size: 13px;">
    <i class="fa-solid fa-download"></i> Tải về
</button>
    <button type="button" class="btn-close btn-close-white ms-2" data-bs-dismiss="modal"></button>
</div>
            </div>
            <!-- Thân Modal (Chứa Iframe & Sidebar) - Đã sửa lỗi lồng thẻ -->
<div class="modal-body p-0 d-flex" style="background-color: #202124; position: relative; height: calc(100vh - 56px);">
    
    <!-- Vùng Iframe Bài Học -->
    <div id="iframeContainer" class="flex-grow-1 position-relative d-flex" style="transition: width 0.3s; height: 100%;">
        <div id="mainIframeWrapper" class="h-100 position-relative" style="width: 100%; transition: width 0.3s; overflow: hidden;">
            <div class="w-100 h-100 d-flex align-items-center justify-content-center" id="docLoading" style="position: absolute; z-index: 0;">
                <div class="text-center text-white opacity-75">
                    <i class="fa-solid fa-spinner fa-spin fs-2 mb-2"></i><br>Đang tải tài liệu...
                </div>
            </div>
            
            <iframe id="docViewerIframe" src="" 
                    style="width: 100%; height: 100%; border: none; position: relative; z-index: 1;" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                    allowfullscreen
                    onload="
                        document.getElementById('docLoading').style.display = 'none';
                        const src = this.src.toLowerCase();
                        const isDrivePdf = src.includes('drive.google.com') || src.includes('.pdf');
                        const isMobile = window.innerWidth < 992;
                        
                        this.style.width = '100%';
                        
                        const mask = document.getElementById('drivePopoutMask');
                        if (isDrivePdf && !isMobile) {
                            mask.classList.remove('d-none');
                        } else {
                            mask.classList.add('d-none');
                        }
                    ">
            </iframe>

            <!-- MẶT NẠ LÀM MỜ -->
            <div id="drivePopoutMask" class="d-none" style="position: absolute; top: 12px; right: 16px; width: 45px; height: 45px; background-color: rgba(32, 33, 36, 0.98); backdrop-filter: blur(5px); z-index: 5; border-radius: 8px;"></div>
        </div>
        
            </div>
    
    <!-- Vùng Sidebar Công Cụ -->
    <!-- (Bạn giữ nguyên nội dung gốc của #iframeSidebar ở đây, không cần sửa đổi gì bên trong nó) -->
                
                <!-- Vùng Sidebar Công Cụ (Bên phải - Được thiết kế lại) -->
                <div id="iframeSidebar" class="d-none flex-column" style="width: 32%; min-width: 350px; max-width: 450px; border-left: 1px solid #cbd5e1; background-color: #f8fafc; overflow-y: auto; height: 100%; z-index: 2; box-shadow: -4px 0 15px rgba(0,0,0,0.05);">
                    
                    <!-- Header Sidebar -->
                    <div class="d-flex justify-content-between align-items-center p-3 border-bottom bg-white">
                        <h6 class="fw-bold m-0" style="color: #0f4c81; font-size: 14.5px;"><i class="fa-solid fa-toolbox me-2"></i>Công cụ bài học</h6>
                        <button class="btn-close" style="font-size: 11px;" onclick="toggleIframeSidebar()"></button>
                    </div>
                    
                   <div class="p-3 d-flex flex-column flex-grow-1 gap-3 tools-area">

                        <!-- AI Links (Thiết kế Outline tối giản) -->
                        <div class="d-flex gap-2">
                            <a href="https://chatgpt.com/" target="_blank" class="btn btn-sm flex-grow-1 d-flex align-items-center justify-content-center gap-2 fw-bold shadow-sm" style="background-color: #ffffff; color: #10a37f; border: 1.5px solid #10a37f; border-radius: 6px; font-size: 12.5px; transition: all 0.2s;" onmouseover="this.style.backgroundColor='#10a37f'; this.style.color='#fff';" onmouseout="this.style.backgroundColor='#ffffff'; this.style.color='#10a37f';">
                                <i class="fa-solid fa-robot"></i> ChatGPT
                            </a>
                            <a href="https://gemini.google.com/" target="_blank" class="btn btn-sm flex-grow-1 d-flex align-items-center justify-content-center gap-2 fw-bold shadow-sm" style="background-color: #ffffff; color: #8b5cf6; border: 1.5px solid #8b5cf6; border-radius: 6px; font-size: 12.5px; transition: all 0.2s;" onmouseover="this.style.background='linear-gradient(135deg, #1a73e8, #9333ea)'; this.style.color='#fff'; this.style.borderColor='transparent';" onmouseout="this.style.background='#ffffff'; this.style.color='#8b5cf6'; this.style.borderColor='#8b5cf6';">
                                <i class="fa-solid fa-sparkles"></i> Gemini
                            </a>
<button type="button" class="btn btn-sm flex-grow-1 d-flex align-items-center justify-content-center gap-2 fw-bold shadow-sm" style="background-color: #ffffff; color: #ea580c; border: 1.5px solid #ea580c; border-radius: 6px; font-size: 12.5px;" onclick="toggleOneCompiler(this, true)"><i class="fa-solid fa-play"></i> Run Code</button>
<button type="button" class="btn btn-sm d-flex align-items-center justify-content-center gap-2 fw-bold shadow-sm" style="width: calc(50% - 4px); background-color: #ffffff; color: #0284c7; border: 1.5px solid #0284c7; border-radius: 6px; font-size: 12.5px;" onclick="let k = $(this).closest('#iframeSidebar').attr('data-key'); if(k) $('#btnQA_'+k).click();">
        <i class="fa-solid fa-comments"></i> Q&A
    </button>
                        </div>

                        <!-- Progress (Tiến độ) -->
                       <!-- Mã nguồn tham khảo (TÍNH NĂNG MỚI) -->
<div class="bg-white p-3 rounded shadow-sm" style="border: 1px solid #e2e8f0;">
    <label class="fw-bold mb-2 d-flex align-items-center" style="color: #475569; font-size: 13px;">
        <i class="fa-solid fa-chart-line me-2" style="color: #0f4c81;"></i>Tiến độ học tập
    </label>
    <select id="sidebarProgressSelect" class="form-select form-select-sm fw-bold border-secondary-subtle" style="border-radius: 6px; font-size: 13px; cursor: pointer; color: #334155; transition: all 0.2s;" onchange="updateSidebarProgress(this)">
        <option value="white">Chưa học</option>
        <option value="yellow">Đang học</option>
        <option value="green">Đã hoàn thành</option>
    </select>
</div>
<!-- Mã nguồn tham khảo (ĐÃ CẬP NHẬT TÌM KIẾM & KÉO DÀI KHUNG) -->
<div class="bg-white p-3 rounded shadow-sm flex-grow-1 d-flex flex-column" style="border: 1px solid #e2e8f0; max-height: 60vh;"> <!-- Tăng chiều cao lên 60% màn hình -->
    <div class="d-flex justify-content-between align-items-center mb-2">
        <label class="fw-bold m-0 d-flex align-items-center" style="color: #475569; font-size: 13px;">
            <i class="fa-solid fa-file-code me-2" style="color: #0f4c81;"></i>Tìm Code tham khảo
        </label>
    </div>
    
    <!-- Ô nhập Mã bài và Nút tìm kiếm -->
    <div class="input-group input-group-sm mb-2">
        <input type="text" id="txtSidebarSearchCode" class="form-control fw-bold" placeholder="Nhập mã bài (VD: B01)..." onkeypress="if(event.key === 'Enter') searchSidebarCode()">
        <button class="btn text-white fw-bold" style="background-color: #0f4c81;" onclick="searchSidebarCode()"><i class="fa-solid fa-magnifying-glass"></i></button>
    </div>

    <!-- Khung chứa kết quả -->
    <div id="sidebarCodeList" class="flex-grow-1 overflow-auto" style="border: 1px dashed #cbd5e1; border-radius: 6px; padding: 6px; background: #f8fafc; min-height: 200px;">
        <div class="text-muted small text-center italic mt-2">Nhập mã bài để tìm kiếm...</div>
    </div>
</div>
                        <!-- Note (Ghi chú) -->
                        <div class="flex-grow-1 d-flex flex-column bg-white p-3 rounded shadow-sm" style="border: 1px solid #e2e8f0;">
                            <label class="fw-bold mb-2 d-flex align-items-center" style="color: #475569; font-size: 13px;">
                                <i class="fa-solid fa-pen-nib me-2" style="color: #0f4c81;"></i>Ghi chú nhanh
                            </label>
                            <div class="flex-grow-1 d-flex flex-column position-relative">
                                <textarea id="sidebarNoteEditor" class="form-control flex-grow-1" style="resize: none; border-radius: 6px; min-height: 180px; font-size: 13.5px; border-color: #cbd5e1;"></textarea>
                            </div>
                            <div class="mt-3 d-flex justify-content-between align-items-center">
                                <span id="sidebarNoteStatus" class="fw-bold" style="font-size: 11.5px; color: #10b981;"></span>
                                <button class="btn btn-sm text-white fw-bold px-3" style="background-color: #0f4c81; border-radius: 6px; font-size: 12px; transition: 0.2s;" onclick="saveSidebarNote()" onmouseover="this.style.transform='translateY(-1px)'" onmouseout="this.style.transform='translateY(0)'">
                                    <i class="fa-solid fa-floppy-disk me-1"></i> Lưu Note
                                </button>
                            </div>
                        </div>
                    </div>
					<div class="compiler-area d-none flex-column flex-grow-1 w-100 bg-white">
   <div class="d-flex justify-content-between align-items-center p-2 border-bottom" style="background: #fff7ed;">
    <span class="fw-bold" style="color: #ea580c; font-size: 13.5px;"><i class="fa-solid fa-terminal me-1"></i> CodePad trên UpCoder</span>
    <div class="d-flex gap-1">
        <!-- Nút thu nhỏ / phóng to nội dung bên trong -->
        <button class="btn btn-sm btn-light py-0 px-2 border shadow-sm fw-bold text-secondary" onclick="zoomCompilerContent(this, -0.1)" title="Thu nhỏ nội dung"><i class="fa-solid fa-magnifying-glass-minus"></i></button>
        <button class="btn btn-sm btn-light py-0 px-2 border shadow-sm fw-bold text-secondary" onclick="zoomCompilerContent(this, 0.1)" title="Phóng to nội dung"><i class="fa-solid fa-magnifying-glass-plus"></i></button>
	<button class="btn btn-sm btn-light py-0 px-2 border shadow-sm fw-bold text-primary btn-maximize-compiler" onclick="toggleCompilerSize(this)" title="Toàn màn hình"><i class="fa-solid fa-expand"></i></button>
        <button class="btn btn-sm btn-light py-0 px-2 border shadow-sm fw-bold text-danger" onclick="toggleOneCompiler(this, false)" style="font-size: 12px; border-radius: 6px;"><i class="fa-solid fa-xmark me-1"></i> Đóng</button>
    </div>
</div>
    <iframe src="" class="w-100 flex-grow-1 border-0"></iframe>
</div>
                </div>
				
            </div>
        </div>
    </div>
</div>
<!-- MODAL XÁC NHẬN CHUYỂN ĐỔI LỚP HỌC (TÔNG MÀU ĐỎ NỔI BẬT) -->
<div class="modal fade" id="confirmSwitchClassModal" tabindex="-1" aria-hidden="true" style="z-index: 1060;">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 20px; overflow: hidden;">
            <div class="modal-header text-white" style="background-color: #e61d4a;">
                <h6 class="modal-title m-0 fw-bold text-uppercase"><i class="fa-solid fa-right-left me-2"></i>Xác nhận chuyển đổi lớp học</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body p-4 text-center">
                <div class="mb-3">
                    <div class="mx-auto d-flex align-items-center justify-content-center rounded-circle" style="width: 70px; height: 70px; background-color: #fff1f2; color: #e61d4a; font-size: 30px;">
                        <i class="fa-solid fa-arrow-rotate-left fa-spin-pulse"></i>
                    </div>
                </div>
                <h5 class="fw-bold mb-2" style="color: #e61d4a; font-size: 18px;">Bạn muốn thay đổi lớp học?</h5>
                <p class="text-secondary mb-3" id="confirmSwitchMessage" style="font-size: 15px; line-height: 1.6;">
                    <!-- Nội dung lớp học sẽ chèn tự động -->
                </p>
                <div class="alert alert-danger border-0 p-2 small text-danger m-0" style="background-color: #fff5f5; border-radius: 10px;">
                    <i class="fa-solid fa-circle-info me-1"></i> Lớp học cũ sẽ bị hủy khỏi Thời khóa biểu sau khi xác nhận.
                </div>
            </div>
            <div class="modal-footer border-0 d-flex justify-content-center gap-2 pb-4 bg-light">
                <button type="button" class="btn btn-light fw-bold px-4 py-2" style="border-radius: 50px; border: 1.5px solid #cbd5e1;" data-bs-dismiss="modal">Hủy bỏ</button>
                <button type="button" class="btn text-white fw-bold px-4 py-2" id="btnConfirmSwitchClassAction" style="background-color: #e61d4a; border-radius: 50px; box-shadow: 0 4px 12px rgba(230, 29, 74, 0.25);">
                    <i class="fa-solid fa-check me-1"></i> Đồng ý chuyển lớp
                </button>
            </div>
        </div>
    </div>
</div>

<!-- 2. MODAL XÁC NHẬN HỦY ĐỒNG BỘ / HỦY SAO CHÉP (ĐỒNG BỘ MÀU WEB) -->
<div class="modal fade" id="confirmCancelSyncModal" tabindex="-1" aria-hidden="true" style="z-index: 1060;">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 20px; overflow: hidden;">
            <div class="modal-header text-white" style="background-color: #e61d4a;">
                <h6 class="modal-title m-0 fw-bold text-uppercase"><i class="fa-solid fa-triangle-exclamation me-2"></i>Xác nhận hủy lớp học</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body p-4 text-center">
                <div class="mb-3">
                    <div class="mx-auto d-flex align-items-center justify-content-center rounded-circle" style="width: 70px; height: 70px; background-color: #fff1f2; color: #e61d4a; font-size: 30px;">
                        <i class="fa-solid fa-trash-can fa-bounce"></i>
                    </div>
                </div>
                <h5 class="fw-bold mb-2" style="color: #e61d4a; font-size: 18px;">Bạn có chắc chắn muốn hủy?</h5>
                <p class="text-secondary mb-3" id="confirmCancelSyncMessage" style="font-size: 15px; line-height: 1.6;">
                    <!-- Nội dung thông báo hủy sẽ chèn tự động -->
                </p>
                <div class="alert alert-danger border-0 p-2 small text-danger m-0" style="background-color: #fff5f5; border-radius: 10px;">
                    <i class="fa-solid fa-circle-info me-1"></i> Thao tác này sẽ xóa vĩnh viễn các buổi học của lớp khỏi lịch của bạn.
                </div>
            </div>
            <div class="modal-footer border-0 d-flex justify-content-center gap-2 pb-4 bg-light">
                <button type="button" class="btn btn-light fw-bold px-4 py-2" style="border-radius: 50px; border: 1.5px solid #cbd5e1;" data-bs-dismiss="modal">Đóng</button>
                <button type="button" class="btn text-white fw-bold px-4 py-2" id="btnConfirmCancelSyncAction" style="background-color: #e61d4a; border-radius: 50px; box-shadow: 0 4px 12px rgba(230, 29, 74, 0.25);">
                    <i class="fa-solid fa-trash me-1"></i> Xác nhận Hủy
                </button>
            </div>
        </div>
    </div>
</div>
<!-- MODAL CẢNH BÁO TRÙNG LỊCH HỌC (2 NÚT LỰA CHỌN) -->
<div class="modal fade" id="overlapWarningModal" tabindex="-1" aria-hidden="true" style="z-index: 1070;">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 20px; overflow: hidden;">
            <div class="modal-header text-white" style="background-color: #e61d4a;">
                <h6 class="modal-title m-0 fw-bold text-uppercase"><i class="fa-solid fa-triangle-exclamation me-2"></i>Cảnh báo trùng lịch học</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body p-4 text-center">
                <div class="mb-3">
                    <div class="mx-auto d-flex align-items-center justify-content-center rounded-circle" style="width: 70px; height: 70px; background-color: #fff1f2; color: #e61d4a; font-size: 32px;">
                        <i class="fa-solid fa-calendar-xmark fa-shake"></i>
                    </div>
                </div>
                <h5 class="fw-bold mb-2 text-danger" style="font-size: 18px;">Lớp học bị cấn thời gian!</h5>
                <p class="text-secondary mb-3" id="overlapWarningMessage" style="font-size: 15px; line-height: 1.6;">
                    <!-- Nội dung báo trùng lịch sẽ được chèn vào đây -->
                </p>
                <div class="alert alert-danger border-0 p-2 small text-danger m-0" style="background-color: #fff5f5; border-radius: 10px;">
                    <i class="fa-solid fa-circle-info me-1"></i> Việc đăng ký trùng lịch có thể ảnh hưởng đến điểm danh và giờ học của bạn.
                </div>
            </div>
            <div class="modal-footer border-0 d-flex justify-content-center gap-2 pb-4 bg-light">
                <button type="button" class="btn btn-light fw-bold px-4 py-2" style="border-radius: 50px; border: 1.5px solid #cbd5e1;" id="btnCancelOverlapAction" data-bs-dismiss="modal">
                    Đã hiểu
                </button>
                <button type="button" class="btn text-white fw-bold px-4 py-2" id="btnForceRegisterAction" style="background-color: #e61d4a; border-radius: 50px; box-shadow: 0 4px 12px rgba(230, 29, 74, 0.25);">
                    <i class="fa-solid fa-triangle-exclamation me-1"></i> Vẫn đăng ký
                </button>
            </div>
        </div>
    </div>
</div>
<!-- MODAL ĐĂNG NHẬP TRỰC TIẾP -->
<div class="modal fade" id="userAuthModal" data-bs-backdrop="static" data-bs-keyboard="false" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content auth-modal-content border-0">
            <div class="auth-header">
                <div class="auth-header-icon">
                    <i class="fa-solid fa-graduation-cap"></i>
                </div>
                <h4 class="fw-bold m-0">CỔNG SINH VIÊN</h4>
                <small class="opacity-75">Học nhóm - Khoa Toán-Tin học</small>
            </div>
            <div class="modal-body p-4 p-md-5">
                <!-- Nơi hiển thị các tài khoản đã lưu gần đây -->
                <div id="savedAccountsContainer" class="mb-3"></div>

                <div class="input-icon-wrapper">
                    <i class="fa-solid fa-id-card"></i>
                    <input type="text" id="txtUserMSSV" class="form-control" placeholder="Mã số sinh viên (VD: 51.01...)">
                </div>
                <div class="input-icon-wrapper">
                    <i class="fa-solid fa-lock"></i>
                    <input type="password" id="txtUserPass" class="form-control" placeholder="Mật khẩu (Mặc định: 123)" onkeypress="if(event.key === 'Enter') loginStudentDirect()">
                </div>

                <small class="text-danger text-center d-block d-none mb-3 fw-bold" id="userAuthError"></small>

                <button type="button" class="btn w-100 btn-auth text-uppercase" id="btnLoginStudent" onclick="loginStudentDirect()">
                    Đăng nhập hệ thống
                </button>
            </div>
        </div>
    </div>
</div>
<!-- MODAL XEM CHI TIẾT NỘI DUNG & LATEX (KHUNG TRẮNG RỘNG TOÀN MÀN HÌNH) -->
<div class="modal fade" id="latexViewerModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-fullscreen">
        <div class="modal-content border-0">
            <!-- Header Modal -->
            <div class="modal-header text-white d-flex align-items-center justify-content-between" style="background-color: #0f4c81; padding: 12px 24px;">
                
                <h6 class="modal-title m-0 fw-bold d-flex align-items-center" id="latexViewerTitle" style="font-size: 16px; max-width: 60%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                    <i class="fa-solid fa-file-signature me-2"></i>Chi tiết Nội dung
                </h6>
                <div id="latexCountdownClock" class="d-none px-3 py-1 rounded-pill" style="background: rgba(0, 0, 0, 0.25); border: 1px solid rgba(255, 255, 255, 0.3); font-family: 'Chakra Petch', sans-serif; box-shadow: 0 2px 8px rgba(239, 68, 68, 0.25);">
                    <i class="fa-solid fa-stopwatch fa-spin-slow me-2" style="color: #facc15;"></i>
                    <span class="fw-bold fs-6" id="lblLatexCountdownClock" style="color: #facc15; letter-spacing: 0.5px;">00:00:00</span>
                    <button class="btn btn-sm btn-link text-white p-0 ms-2 btn-countdown-pause" onclick="togglePauseUserCountdown()" title="Tạm ngưng / Tiếp tục"><i class="fa-solid fa-pause"></i></button>
                </div>
               <div class="d-flex gap-2 align-items-center">
    
    <button type="button" class="btn btn-sm fw-bold d-none d-md-flex align-items-center gap-2 px-3 shadow-sm" style="background-color: rgba(255,255,255,0.15); color: white; border-radius: 6px; border: 1px solid rgba(255,255,255,0.4); font-size: 13px; transition: 0.2s;" onclick="toggleLatexSidebar()" onmouseover="this.style.backgroundColor='rgba(255,255,255,0.3)'" onmouseout="this.style.backgroundColor='rgba(255,255,255,0.15)'">
        <i class="fa-solid fa-layer-group"></i> Công cụ
    </button>
<button type="button" id="btnEditLatexModal" class="btn btn-sm btn-warning fw-bold d-none shadow-sm" onclick="toggleLatexEditMode()">
        <i class="fa-solid fa-pen me-1"></i> Sửa Nội Dung
    </button>
    <button type="button" class="btn-close btn-close-white ms-2" data-bs-dismiss="modal"></button>
</div>
            </div>
            
            <!-- Thân Modal -->
           <div class="modal-body p-0 d-flex" style="background-color: #f0f2f5; position: relative; height: calc(100vh - 56px);">
                
<div id="latexContentContainer" class="flex-grow-1 p-2 p-md-3 overflow-hidden d-flex gap-2" style="transition: width 0.3s; height: 100%;">
                    <div id="mainLatexWrapper" class="h-100 position-relative d-flex justify-content-center overflow-auto" style="width: 100%; transition: width 0.3s;">
                        <div class="w-100 d-flex flex-column h-100">
                            <div id="latexViewMode" class="w-100 p-4 p-md-5 bg-white border shadow-sm flex-grow-1" style="border-radius: 8px; border-color: #e2e8f0 !important; font-size: 16px; line-height: 1.8; color: #1e293b; font-family: 'Inter', sans-serif;">
                                </div>
                            
                            <div id="latexEditMode" class="d-none w-100 flex-column h-100">
                        <div class="mb-3">
                            <label class="fw-bold text-primary mb-1"><i class="fa-solid fa-heading me-1"></i> Tiêu đề bài học</label>
                            <input type="text" id="latexEditTitleInput" class="form-control fw-bold text-dark border-primary-subtle shadow-sm" style="font-size: 16px; padding: 10px 15px;" placeholder="Nhập tiêu đề...">
                        </div>
                        <div class="row flex-grow-1 mb-3 g-3">
                            <!-- Cột soạn thảo -->
                            <div class="col-lg-6 d-flex flex-column h-100">
                                <div class="d-flex justify-content-between align-items-end mb-2">
                                    <label class="fw-bold text-primary m-0"><i class="fa-solid fa-code me-1"></i> Soạn thảo mã LaTeX / Nội dung</label>
                                </div>
                                <div class="mb-2 d-flex gap-2 flex-wrap">
                                    <button type="button" class="btn btn-sm btn-outline-primary fw-bold" onclick="insertAdminTemplate('question')"><i class="fa-solid fa-bookmark"></i> Bảng Bài Tập</button>
                                    <button type="button" class="btn btn-sm btn-outline-success fw-bold" onclick="insertAdminTemplate('title')"><i class="fa-solid fa-heading"></i> Bảng Tiêu Đề</button>
                                    <button type="button" class="btn btn-sm btn-outline-secondary fw-bold" onclick="insertAdminTemplate('table')"><i class="fa-solid fa-table"></i> Bảng Cột/Hàng</button>
                                    <button type="button" class="btn btn-sm btn-outline-danger fw-bold" onclick="insertAdminTemplate('image')"><i class="fa-solid fa-image"></i> Chèn Ảnh</button>
                                </div>
                                <textarea id="latexEditTextarea" class="form-control flex-grow-1 shadow-sm" style="font-family: monospace; font-size: 15px; resize: none; border: 2px solid #cbd5e1; min-height: 300px;"></textarea>
                            </div>
                            
                            <!-- Cột xem trước -->
                            <div class="col-lg-6 d-flex flex-column h-100">
                                <label class="fw-bold text-success mb-2"><i class="fa-solid fa-eye me-1"></i> Xem trước trực tiếp</label>
                                <div id="latexEditPreviewArea" class="flex-grow-1 shadow-sm p-4 bg-white border" style="border-radius: 8px; border-color: #cbd5e1 !important; overflow-y: auto; min-height: 300px;">
                                    <span class="text-muted">Nhập nội dung để xem trước...</span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="d-flex justify-content-end gap-2">
                            <button class="btn btn-light fw-bold px-4 shadow-sm border" onclick="toggleLatexEditMode()">Hủy Sửa</button>
                            <button class="btn text-white fw-bold px-4 shadow-sm" style="background-color: #0f4c81;" id="btnSaveLatexModal" onclick="saveLatexContent()"><i class="fa-solid fa-floppy-disk me-1"></i> Lưu Thay Đổi</button>
                        </div>
                    </div>
                        </div>
                    </div>
                    
  </div>

                <!-- VÙNG SIDEBAR CÔNG CỤ CHO BẢNG LATEX (ẨN MẶC ĐỊNH) -->
                <div id="latexSidebar" class="d-none flex-column" style="width: 32%; min-width: 350px; max-width: 450px; border-left: 1px solid #cbd5e1; background-color: #f8fafc; overflow-y: auto; height: 100%; z-index: 2; box-shadow: -4px 0 15px rgba(0,0,0,0.05);">
                    <div class="d-flex justify-content-between align-items-center p-3 border-bottom bg-white">
                        <h6 class="fw-bold m-0" style="color: #0f4c81; font-size: 14.5px;"><i class="fa-solid fa-toolbox me-2"></i>Công cụ bài học</h6>
                        <button class="btn-close" style="font-size: 11px;" onclick="toggleLatexSidebar()"></button>
                    </div>
                    
                   <div class="p-3 d-flex flex-column flex-grow-1 gap-3 tools-area">
                        <div class="d-flex gap-2">
                            <a href="https://chatgpt.com/" target="_blank" class="btn btn-sm flex-grow-1 d-flex align-items-center justify-content-center gap-2 fw-bold shadow-sm" style="background-color: #ffffff; color: #10a37f; border: 1.5px solid #10a37f; border-radius: 6px; font-size: 12.5px; transition: all 0.2s;" onmouseover="this.style.backgroundColor='#10a37f'; this.style.color='#fff';" onmouseout="this.style.backgroundColor='#ffffff'; this.style.color='#10a37f';">
                                <i class="fa-solid fa-robot"></i> ChatGPT
                            </a>
                            <a href="https://gemini.google.com/" target="_blank" class="btn btn-sm flex-grow-1 d-flex align-items-center justify-content-center gap-2 fw-bold shadow-sm" style="background-color: #ffffff; color: #8b5cf6; border: 1.5px solid #8b5cf6; border-radius: 6px; font-size: 12.5px; transition: all 0.2s;" onmouseover="this.style.background='linear-gradient(135deg, #1a73e8, #9333ea)'; this.style.color='#fff'; this.style.borderColor='transparent';" onmouseout="this.style.background='#ffffff'; this.style.color='#8b5cf6'; this.style.borderColor='#8b5cf6';">
                                <i class="fa-solid fa-sparkles"></i> Gemini
                            </a>
							<button type="button" class="btn btn-sm flex-grow-1 d-flex align-items-center justify-content-center gap-2 fw-bold shadow-sm" style="background-color: #ffffff; color: #ea580c; border: 1.5px solid #ea580c; border-radius: 6px; font-size: 12.5px;" onclick="toggleOneCompiler(this, true)"><i class="fa-solid fa-play"></i> Run Code</button>
<button type="button" class="btn btn-sm d-flex align-items-center justify-content-center gap-2 fw-bold shadow-sm" style="width: calc(50% - 4px); background-color: #ffffff; color: #0284c7; border: 1.5px solid #0284c7; border-radius: 6px; font-size: 12.5px;" onclick="let k = $(this).closest('#latexSidebar').attr('data-key'); if(k) $('#btnQA_'+k).click();">
        <i class="fa-solid fa-comments"></i> Q&A
    </button>
                        </div>

                        <div class="bg-white p-3 rounded shadow-sm" style="border: 1px solid #e2e8f0;">
                            <label class="fw-bold mb-2 d-flex align-items-center" style="color: #475569; font-size: 13px;">
                                <i class="fa-solid fa-chart-line me-2" style="color: #0f4c81;"></i>Tiến độ học tập
                            </label>
                            <select id="latexProgressSelect" class="form-select form-select-sm fw-bold border-secondary-subtle" style="border-radius: 6px; font-size: 13px; cursor: pointer; color: #334155; transition: all 0.2s;" onchange="updateSidebarProgress(this, true)">
                                <option value="white">Chưa học</option>
                                <option value="yellow">Đang học</option>
                                <option value="green">Đã hoàn thành</option>
                            </select>
                        </div>

                        <div class="bg-white p-3 rounded shadow-sm flex-grow-1 d-flex flex-column" style="border: 1px solid #e2e8f0; max-height: 60vh;">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <label class="fw-bold m-0 d-flex align-items-center" style="color: #475569; font-size: 13px;">
                                    <i class="fa-solid fa-file-code me-2" style="color: #0f4c81;"></i>Tìm Code tham khảo
                                </label>
                            </div>
                            <div class="input-group input-group-sm mb-2">
                                <input type="text" id="txtLatexSearchCode" class="form-control fw-bold" placeholder="Nhập mã bài (VD: B01)..." onkeypress="if(event.key === 'Enter') searchSidebarCode(true)">
                                <button class="btn text-white fw-bold" style="background-color: #0f4c81;" onclick="searchSidebarCode(true)"><i class="fa-solid fa-magnifying-glass"></i></button>
                            </div>
                            <div id="latexCodeList" class="flex-grow-1 overflow-auto" style="border: 1px dashed #cbd5e1; border-radius: 6px; padding: 6px; background: #f8fafc; min-height: 200px;">
                                <div class="text-muted small text-center italic mt-2">Nhập mã bài để tìm kiếm...</div>
                            </div>
                        </div>

                        <div class="flex-grow-1 d-flex flex-column bg-white p-3 rounded shadow-sm" style="border: 1px solid #e2e8f0;">
                            <label class="fw-bold mb-2 d-flex align-items-center" style="color: #475569; font-size: 13px;">
                                <i class="fa-solid fa-pen-nib me-2" style="color: #0f4c81;"></i>Ghi chú nhanh
                            </label>
                            <div class="flex-grow-1 d-flex flex-column position-relative">
                                <textarea id="latexNoteEditor" class="form-control flex-grow-1" style="resize: none; border-radius: 6px; min-height: 180px; font-size: 13.5px; border-color: #cbd5e1;"></textarea>
                            </div>
                            <div class="mt-3 d-flex justify-content-between align-items-center">
                                <span id="latexNoteStatus" class="fw-bold" style="font-size: 11.5px; color: #10b981;"></span>
                                <button class="btn btn-sm text-white fw-bold px-3" style="background-color: #0f4c81; border-radius: 6px; font-size: 12px; transition: 0.2s;" onclick="saveSidebarNote(true)">
                                    <i class="fa-solid fa-floppy-disk me-1"></i> Lưu Note
                                </button>
                            </div>
                        </div>
                    </div>
					<div class="compiler-area d-none flex-column flex-grow-1 w-100 bg-white">
    <div class="d-flex justify-content-between align-items-center p-2 border-bottom" style="background: #fff7ed;">
    <span class="fw-bold" style="color: #ea580c; font-size: 13.5px;"><i class="fa-solid fa-terminal me-1"></i> CodePad trên UpCoder</span>
    <div class="d-flex gap-1">
        <!-- Nút thu nhỏ / phóng to nội dung bên trong -->
        <button class="btn btn-sm btn-light py-0 px-2 border shadow-sm fw-bold text-secondary" onclick="zoomCompilerContent(this, -0.1)" title="Thu nhỏ nội dung"><i class="fa-solid fa-magnifying-glass-minus"></i></button>
        <button class="btn btn-sm btn-light py-0 px-2 border shadow-sm fw-bold text-secondary" onclick="zoomCompilerContent(this, 0.1)" title="Phóng to nội dung"><i class="fa-solid fa-magnifying-glass-plus"></i></button>
	<button class="btn btn-sm btn-light py-0 px-2 border shadow-sm fw-bold text-primary btn-maximize-compiler" onclick="toggleCompilerSize(this)" title="Toàn màn hình"><i class="fa-solid fa-expand"></i></button>
        <button class="btn btn-sm btn-light py-0 px-2 border shadow-sm fw-bold text-danger" onclick="toggleOneCompiler(this, false)" style="font-size: 12px; border-radius: 6px;"><i class="fa-solid fa-xmark me-1"></i> Đóng</button>
    </div>
</div>
    <iframe src="" class="w-100 flex-grow-1 border-0"></iframe>
</div>
                </div>

            </div>
        </div>
    </div>
</div>
<!-- MODAL ADMIN TẠO THÔNG BÁO CÁ NHÂN (CẬP NHẬT TÌM KIẾM SINH VIÊN) -->
<div class="modal fade" id="sendPrivateMsgModal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content border-0 shadow-lg" style="border-radius: 16px;">
      <div class="modal-header text-white" style="background-color: #e61d4a;">
        <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-paper-plane me-2"></i>Gửi tin</h6>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body p-4">
         
         <div class="mb-3" id="adminSpmAssignArea">
            <label class="form-label fw-bold small text-muted"><i class="fa-solid fa-users me-1"></i>Chọn sinh viên nhận thông báo <span class="text-danger">*</span></label>
            <!-- Khung chứa giao diện Tags -->
            <div class="form-control d-flex flex-wrap gap-1 align-items-center" style="min-height: 42px; position: relative; padding: 6px 10px;">
                <div id="spmAssignedTags" class="d-flex flex-wrap gap-1"></div>
                <input type="text" id="spmAssignedSearch" class="border-0 shadow-none flex-grow-1 fw-bold" placeholder="Nhập MSSV hoặc Tên để tìm kiếm..." style="outline: none; min-width: 200px; background: transparent; font-size: 14px;">
                <!-- Dropdown gợi ý -->
                <ul id="spmAssignedDropdown" class="dropdown-menu w-100 shadow-lg border-0" style="position: absolute; top: 100%; left: 0; max-height: 250px; overflow-y: auto; display: none; z-index: 1050; border-radius: 8px;"></ul>
            </div>
            <!-- Giá trị thực ẩn đi để gửi lên server -->
            <input type="hidden" id="spmTargetMssv" value="">
         </div>

         <div class="mb-3">
           <label class="fw-bold small text-muted mb-1">Tiêu đề thông báo <span class="text-danger">*</span></label>
           <input type="text" id="spmTitle" class="form-control fw-bold" placeholder="Nhập tiêu đề...">
         </div>
         <div class="mb-3">
           <div class="d-flex justify-content-between align-items-center mb-1">
             <label class="fw-bold small text-muted m-0">Nội dung <span class="text-danger">*</span></label>
             <!-- Nút chọn mở rộng bảng Emoji đầy đủ -->
             <div class="dropdown">
               <button class="btn btn-sm btn-light border py-0 px-2 text-muted dropdown-toggle shadow-sm" type="button" data-bs-toggle="dropdown" aria-expanded="false" style="font-size: 12px; border-radius: 6px;">
                 <i class="fa-regular fa-face-smile text-warning me-1"></i>Thêm icon
               </button>
               <div class="dropdown-menu dropdown-menu-end p-2 shadow-lg border-0" style="width: 270px; border-radius: 12px; max-height: 200px; overflow-y: auto;">
                 <div class="d-flex flex-wrap gap-2 justify-content-center" id="spmExtraEmojiPicker">
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('😀')">😀</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('😁')">😁</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('😂')">😂</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('🥰')">🥰</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('😎')">😎</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('🤔')">🤔</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('👍')">👍</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('👎')">👎</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('🙏')">🙏</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('👏')">👏</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('🎉')">🎉</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('✨')">✨</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('🔥')">🔥</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('📢')">📢</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('📌')">📌</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('⚠️')">⚠️</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('✅')">✅</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('❌')">❌</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('⏰')">⏰</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('📅')">📅</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('📚')">📚</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('📝')">📝</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('🎓')">🎓</span>
                   <span class="spm-emoji-btn" onclick="insertEmojiToSpm('🚀')">🚀</span>
                 </div>
               </div>
             </div>
           </div>

           <!-- Thanh công cụ Icon nhanh hay dùng -->
           <div class="d-flex align-items-center gap-1 p-1 bg-light border border-bottom-0 rounded-top flex-wrap" style="border-color: #dee2e6 !important;">
             <button type="button" class="btn btn-sm btn-white border-0 py-0 px-1 text-muted" title="Nhắc nhở" onclick="insertEmojiToSpm('📢 ')">📢</button>
             <button type="button" class="btn btn-sm btn-white border-0 py-0 px-1 text-muted" title="Ghim / Chú ý" onclick="insertEmojiToSpm('📌 ')">📌</button>
             <button type="button" class="btn btn-sm btn-white border-0 py-0 px-1 text-muted" title="Cảnh báo" onclick="insertEmojiToSpm('⚠️ ')">⚠️</button>
             <button type="button" class="btn btn-sm btn-white border-0 py-0 px-1 text-muted" title="Đã duyệt / Thành công" onclick="insertEmojiToSpm('✅ ')">✅</button>
             <button type="button" class="btn btn-sm btn-white border-0 py-0 px-1 text-muted" title="Hạn chót" onclick="insertEmojiToSpm('⏰ ')">⏰</button>
             <button type="button" class="btn btn-sm btn-white border-0 py-0 px-1 text-muted" title="Lịch" onclick="insertEmojiToSpm('📅 ')">📅</button>
             <button type="button" class="btn btn-sm btn-white border-0 py-0 px-1 text-muted" title="Học tập" onclick="insertEmojiToSpm('📚 ')">📚</button>
             <button type="button" class="btn btn-sm btn-white border-0 py-0 px-1 text-muted" title="Chúc mừng" onclick="insertEmojiToSpm('🎉 ')">🎉</button>
             <button type="button" class="btn btn-sm btn-white border-0 py-0 px-1 text-muted" title="Thích" onclick="insertEmojiToSpm('👍 ')">👍</button>
             <button type="button" class="btn btn-sm btn-white border-0 py-0 px-1 text-muted" title="Cảm ơn" onclick="insertEmojiToSpm('🙏 ')">🙏</button>
           </div>

           <textarea id="spmContent" class="form-control rounded-bottom rounded-0" rows="4" placeholder="Nhập nội dung..."></textarea>
         </div>
      </div>
      <div class="modal-footer border-0 bg-light" style="border-radius: 0 0 16px 16px;">
         <button class="btn btn-light fw-bold border shadow-sm" data-bs-dismiss="modal">Hủy</button>
         <button class="btn text-white fw-bold px-4 shadow-sm" style="background-color: #e61d4a;" onclick="submitSendPrivateMsg()" id="btnSubmitSendPrivateMsg">Gửi đi</button>
      </div>
    </div>
  </div>
</div>
<!-- MODAL BẢO MẬT KHÔNG GIAN CODE -->
<div class="modal fade" id="codeSpaceAuthModal" tabindex="-1" aria-hidden="true" style="z-index: 1080;">
    <div class="modal-dialog modal-dialog-centered" style="max-width: 420px;">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 20px; overflow: hidden;">
            <div class="modal-header text-white" style="background-color: #0f4c81;">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-lock me-2"></i>Xác thực Không gian Code</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4 text-center">
                <div class="mx-auto d-flex align-items-center justify-content-center rounded-circle mb-3" style="width: 70px; height: 70px; background-color: #f1f5f9; color: #0f4c81; font-size: 28px; border: 2px dashed #cbd5e1;">
                    <i class="fa-solid fa-key"></i>
                </div>
                <p class="text-muted fw-bold mb-3" style="font-size: 15px;">Vui lòng nhập mật khẩu để mở Không gian Code:</p>
                <div class="form-floating mb-2 text-start">
                    <input type="password" id="txtCodeSpacePass" class="form-control fw-bold text-center" placeholder="Nhập mật khẩu..." onkeypress="if(event.key === 'Enter') verifyKhongGianCodePass()">
                    <label for="txtCodeSpacePass">Mật khẩu truy cập</label>
                </div>
                <small class="text-danger fw-bold d-none" id="codeSpaceAuthError"><i class="fa-solid fa-triangle-exclamation me-1"></i>Mật khẩu không chính xác!</small>
            </div>
            <div class="modal-footer border-0 bg-light d-flex justify-content-center pb-4 gap-2">
                <button type="button" class="btn btn-light fw-bold px-4 shadow-sm" data-bs-dismiss="modal" style="border-radius: 50px; border: 1.5px solid #cbd5e1;">Hủy</button>
                <button type="button" class="btn text-white fw-bold px-4 shadow-sm" style="background-color: #0f4c81; border-radius: 50px;" onclick="verifyKhongGianCodePass()">
                    <i class="fa-solid fa-unlock me-1"></i> Mở khóa
                </button>
            </div>
        </div>
    </div>
</div>
<!-- MODAL SỬA TIN NHẮN (DÀNH CHO ADMIN) -->
<div class="modal fade" id="editPrivateMsgModal" tabindex="-1" aria-hidden="true" style="z-index: 1070;">
    <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content border-0 shadow-lg">
            <div class="modal-header bg-warning text-dark">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-pen-to-square me-2"></i>Chỉnh sửa thông báo Admin</h6>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
                <textarea id="editPrivateMsgText" class="form-control" rows="6"></textarea>
            </div>
            <div class="modal-footer border-0">
                <button type="button" class="btn btn-light fw-bold shadow-sm border" data-bs-dismiss="modal">Hủy</button>
                <button type="button" class="btn btn-warning px-4 fw-bold shadow-sm" onclick="saveEditPrivateMsg()" id="btnSaveEditPrivateMsg">Lưu thay đổi</button>
            </div>
        </div>
    </div>
</div>
<!-- MODAL XEM CHI TIẾT HỘI THOẠI (PRIVATE MESSAGE) -->
<div class="modal fade" id="privateMsgThreadModal" tabindex="-1" aria-hidden="true">
    <!-- Sửa dòng bên dưới -->
    <div class="modal-dialog modal-fullscreen modal-dialog-scrollable">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 0;">
            <div class="modal-header text-white" style="background-color: #0f4c81;">
                <h6 class="modal-title m-0 fw-bold" id="privateMsgThreadTitle"><i class="fa-solid fa-envelope-open-text me-2"></i> Chi tiết tin nhắn</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4" style="background-color: #f8fafc; min-height: 300px;">
                <input type="hidden" id="privateMsgRowIndex" value="">
                <div id="privateMsgThreadContent">
                    <!-- Nội dung hội thoại sẽ được JS đổ vào đây -->
                </div>
            </div>
            <div class="modal-footer border-0 bg-light d-flex flex-column align-items-stretch" style="border-radius: 0 0 16px 16px;">
                <!-- KHU VỰC NHẬP TEXT VÀ NÚT EMOJI -->
                <div class="position-relative mb-2 w-100">
                    <textarea id="txtPrivateMsgReply" class="form-control" rows="2" placeholder="Nhập nội dung phản hồi..." style="padding-right: 40px; border-radius: 8px;"></textarea>
                    
                    <!-- Nút mở Emoji Dropdown -->
                    <div class="dropdown" style="position: absolute; bottom: 8px; right: 10px;">
                        <i class="fa-regular fa-face-smile text-muted" data-bs-toggle="dropdown" style="cursor: pointer; font-size: 20px; transition: 0.2s;" onmouseover="this.style.color='#0f4c81'" onmouseout="this.style.color='#6c757d'"></i>
                        <div class="dropdown-menu dropdown-menu-end p-2 shadow-lg border-0" style="width: 260px; border-radius: 12px;">
                            <div class="d-flex flex-wrap gap-2 justify-content-center" id="pmEmojiPicker">
                                <span style="cursor: pointer; font-size: 22px;" onclick="insertEmojiPM('😀')">😀</span>
                                <span style="cursor: pointer; font-size: 22px;" onclick="insertEmojiPM('😂')">😂</span>
                                <span style="cursor: pointer; font-size: 22px;" onclick="insertEmojiPM('🥰')">🥰</span>
                                <span style="cursor: pointer; font-size: 22px;" onclick="insertEmojiPM('😎')">😎</span>
                                <span style="cursor: pointer; font-size: 22px;" onclick="insertEmojiPM('🙏')">🙏</span>
                                <span style="cursor: pointer; font-size: 22px;" onclick="insertEmojiPM('👍')">👍</span>
                                <span style="cursor: pointer; font-size: 22px;" onclick="insertEmojiPM('🔥')">🔥</span>
                                <span style="cursor: pointer; font-size: 22px;" onclick="insertEmojiPM('🎉')">🎉</span>
                                <span style="cursor: pointer; font-size: 22px;" onclick="insertEmojiPM('✨')">✨</span>
                                <span style="cursor: pointer; font-size: 22px;" onclick="insertEmojiPM('❤️')">❤️</span>
                                <span style="cursor: pointer; font-size: 22px;" onclick="insertEmojiPM('🚀')">🚀</span>
                                <span style="cursor: pointer; font-size: 22px;" onclick="insertEmojiPM('💪')">💪</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="d-flex justify-content-end gap-2">
                    <button type="button" class="btn btn-light fw-bold border shadow-sm" data-bs-dismiss="modal">Đóng</button>
                    <button type="button" class="btn text-white fw-bold px-4 shadow-sm" style="background-color: #0f4c81;" onclick="sendPrivateMsgReply()" id="btnSendPrivateReply" data-from-admin="0">
                        <i class="fa-solid fa-paper-plane me-2"></i>Gửi phản hồi
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
<!-- MODAL XUẤT THỜI KHÓA BIỂU & DEADLINE SANG GOOGLE LỊCH -->
<div class="modal fade" id="exportCalendarModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 20px;">
            <div class="modal-header text-white" style="background-color: #0f4c81; border-top-left-radius: 20px; border-top-right-radius: 20px;">
                <h6 class="modal-title m-0 fw-bold text-uppercase">
                    <i class="fa-solid fa-calendar-plus me-2"></i>Xuất Lịch sang Google Calendar
                </h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
<div class="modal-body p-4">
    <!-- 1. CHỌN DỮ LIỆU CẦN XUẤT -->
    <div class="mb-3">
        <label class="form-label fw-bold text-primary mb-2">
            <i class="fa-solid fa-list-check me-1"></i> Nội dung xuất
        </label>
        <div class="d-flex flex-column gap-2 bg-light p-3 rounded border">
            <div class="form-check">
                <input class="form-check-input" type="radio" name="exportDataOption" id="expOptionTkb" value="tkb" checked>
                <label class="form-check-label fw-bold" for="expOptionTkb">
                    <i class="fa-solid fa-calendar-days text-success me-1"></i> Chỉ Thời khóa biểu
                </label>
            </div>
            <div class="form-check">
                <input class="form-check-input" type="radio" name="exportDataOption" id="expOptionDeadline" value="deadline">
                <label class="form-check-label fw-bold" for="expOptionDeadline">
                    <i class="fa-solid fa-thumbtack text-danger me-1"></i> Chỉ Deadline
                </label>
            </div>
            <div class="form-check">
                <input class="form-check-input" type="radio" name="exportDataOption" id="expOptionBoth" value="both" >
                <label class="form-check-label fw-bold" for="expOptionBoth">
                    <i class="fa-solid fa-layer-group text-primary me-1"></i> Cả Thời khóa biểu & Deadline
                </label>
            </div>
        </div>
    </div>
<!-- CHỌN PHÂN LOẠI LỊCH XUẤT GOOGLE CALENDAR -->
<div class="mb-3">
    <label class="form-label fw-bold text-primary mb-2">
        <i class="fa-solid fa-filter me-1"></i> Loại lịch học cần xuất
    </label>
    <div class="d-flex flex-wrap gap-3 bg-light p-2.5 rounded border">
        <div class="form-check m-0">
            <input class="form-check-input" type="radio" name="exportLoaiLich" id="expLoaiAll" value="all" checked>
            <label class="form-check-label fw-bold" for="expLoaiAll">Cả 2</label>
        </div>
        <div class="form-check m-0">
            <input class="form-check-input" type="radio" name="exportLoaiLich" id="expLoaiTruong" value="truong">
            <label class="form-check-label fw-bold text-primary" for="expLoaiTruong">Lịch trong trường</label>
        </div>
        <div class="form-check m-0">
            <input class="form-check-input" type="radio" name="exportLoaiLich" id="expLoaiCaNhan" value="canhan">
            <label class="form-check-label fw-bold text-success" for="expLoaiCaNhan">Lịch cá nhân</label>
        </div>
    </div>
</div>
    <!-- KHU VỰC CHỌN HỌC PHẦN ĐỂ ĐỒNG BỘ -->
    <div class="mb-3">
        <div class="d-flex justify-content-between align-items-center mb-2">
            <label class="form-label fw-bold text-primary m-0"><i class="fa-solid fa-check-square me-1"></i> Chọn học phần đồng bộ</label>
            <button type="button" class="btn btn-sm btn-outline-primary fw-bold" onclick="toggleSelectAllSyncItems()" id="btnToggleSelectAllSync">Bỏ chọn tất cả</button>
        </div>
        <div id="syncCourseList" class="bg-light p-2 rounded border" style="max-height: 180px; overflow-y: auto;">
            <!-- Danh sách checkbox sẽ được JS render vào đây -->
        </div>
    </div>

    <!-- 2. CHỌN KHOẢNG THỜI GIAN -->
    <div class="row g-3 mb-3">
        <div class="col-6">
            <label class="form-label fw-bold small text-muted">Từ ngày</label>
            <input type="date" id="expFromDate" class="form-control fw-bold border-primary-subtle">
        </div>
        <div class="col-6">
            <label class="form-label fw-bold small text-muted">Đến ngày</label>
            <input type="date" id="expToDate" class="form-control fw-bold border-primary-subtle">
        </div>
    </div>

                <!-- GHI CHÚ THÔNG BÁO -->
<span style="color: red;">Do hạn chế bảo mật của Google Scprit nên sinh viên không thể đồng bộ trực tiếp TKB qua Google Lịch, chỉ dùng file .ics</span>
<div class="modal-footer border-0 pb-4 d-flex flex-wrap gap-2">
    <button type="button" class="btn btn-light fw-bold px-4" data-bs-dismiss="modal" style="border-radius: 50px;">Hủy</button>
    <button type="button" class="btn text-white fw-bold px-4 flex-grow-1" style="background-color: #16a34a; border-radius: 50px;" id="btnDirectSync" onclick="processDirectCalendarSync()">
        <i class="fa-brands fa-google me-2"></i> Sao chép trực tiếp qua Google
    </button>
    <button type="button" class="btn text-white fw-bold px-4 flex-grow-1" style="background-color: #0f4c81; border-radius: 50px;" onclick="processExportCalendar()">
        <i class="fa-solid fa-file-export me-2"></i> Tải File (.ics)
    </button>
</div>
                <div class="alert alert-info border-0 p-2.5 small mb-0 rounded-3 d-flex align-items-center gap-2" style="background-color: #e0f2fe; color: #0369a1;">
                    <i class="fa-solid fa-bell fs-5"></i>
                    <div>Sau khi xuất file, vào Google Lịch, Nhấn vào dấu + ở mục Lịch khác, Chọn nút Nhập, Chọn tệp từ máy tính (Thêm vào lịch mà bạn muốn thêm, nên tạo 1 lịch mới để tránh bị xung đột dữ liệu), Nhấn "Nhập" và hoàn tất</div>
                </div>
            </div>
        </div>
    </div>
</div>
<!-- MODAL CHỌN TUẦN XUẤT LỊCH HỌC RA EXCEL -->
<div class="modal fade" id="exportExcelModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 20px; overflow: hidden;">
            <div class="modal-header text-white" style="background-color: #0f4c81;">
                <h6 class="modal-title m-0 fw-bold text-uppercase">
                    <i class="fa-solid fa-file-excel me-2"></i>Chọn tuần xuất Thời khóa biểu (Excel)
                </h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4 bg-white">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <span class="fw-bold text-primary" id="exportExcelSemesterLabel" style="font-size: 14.5px;">
                        <i class="fa-solid fa-calendar-week me-1"></i> Danh sách các tuần trong học kỳ
                    </span>
                    <div class="d-flex flex-wrap gap-2">
                        <button type="button" class="btn btn-sm btn-outline-primary fw-bold" style="border-radius: 50px;" onclick="selectExcelWeeksMode('current')">
                            Chỉ tuần hiện tại
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-success fw-bold" style="border-radius: 50px;" onclick="selectExcelWeeksMode('all')">
                            Chọn tất cả tuần học
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-secondary fw-bold" style="border-radius: 50px;" onclick="selectExcelWeeksMode('none')">
                            Bỏ chọn tất cả
                        </button>
                    </div>
                </div>
<!-- CHỌN PHÂN LOẠI LỊCH XUẤT EXCEL -->
<div class="d-flex flex-wrap align-items-center gap-3 p-2.5 mb-3 bg-light border rounded">
    <span class="fw-bold text-primary small"><i class="fa-solid fa-filter me-1"></i> Loại lịch xuất:</span>
    <div class="form-check m-0">
        <input class="form-check-input" type="radio" name="excelLoaiLich" id="excelLoaiAll" value="all" checked>
        <label class="form-check-label fw-bold small" for="excelLoaiAll">Cả 2</label>
    </div>
    <div class="form-check m-0">
        <input class="form-check-input" type="radio" name="excelLoaiLich" id="excelLoaiTruong" value="truong">
        <label class="form-check-label fw-bold small text-primary" for="excelLoaiTruong">Lịch trong trường</label>
    </div>
    <div class="form-check m-0">
        <input class="form-check-input" type="radio" name="excelLoaiLich" id="excelLoaiCaNhan" value="canhan">
        <label class="form-check-label fw-bold small text-success" for="excelLoaiCaNhan">Lịch cá nhân</label>
    </div>
</div>
                <!-- Danh sách checkbox các tuần -->
                <div id="exportExcelWeeksContainer" class="d-flex flex-wrap gap-2 p-3 bg-light border rounded" style="max-height: 320px; overflow-y: auto;">
                </div>

                <div class="form-check form-switch mt-3">
                    <input class="form-check-input" type="checkbox" id="cbExportExcelDeadline" checked style="cursor: pointer;">
                    <label class="form-check-label fw-bold text-dark" for="cbExportExcelDeadline" style="cursor: pointer;">
                        Kèm theo sheet tổng hợp DEADLINE của học kỳ
                    </label>
                </div>
            </div>
            <div class="modal-footer border-0 bg-light d-flex justify-content-between align-items-center">
                <span class="small fw-bold text-muted" id="exportExcelSelectedCount">Đã chọn: 0 tuần</span>
                <div class="d-flex gap-2">
                    <button type="button" class="btn btn-light border fw-bold px-4" style="border-radius: 50px;" data-bs-dismiss="modal">Hủy</button>
                    <button type="button" class="btn text-white fw-bold px-4 shadow-sm" id="btnConfirmExportExcel" style="background-color: #0f4c81; border-radius: 50px;" onclick="confirmExportHocNhomTKBToExcel()">
                        <i class="fa-solid fa-download me-2"></i>Xuất file Excel
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
<!-- MODAL ĐỔI ẢNH ĐẠI DIỆN -->
<div class="modal fade" id="changeAvatarModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 20px;">
            <div class="modal-header text-white" style="background-color: #0f4c81; border-top-left-radius: 20px; border-top-right-radius: 20px;">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-image me-2"></i>Đổi ảnh đại diện</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
    <!-- Lựa chọn 1: Tải tệp từ thiết bị -->
    <div class="mb-4">
        <label class="form-label fw-bold text-primary"><i class="fa-solid fa-upload me-1"></i> Tải ảnh từ thiết bị:</label>
        <input type="file" id="fileAvatarInput" class="form-control" accept="image/*">
        <small class="text-muted d-block mt-1" style="font-size: 12px;">Hỗ trợ JPG, PNG, WEBP (Tối đa 5MB)</small>
    </div>

    <div class="d-flex align-items-center my-3 text-muted">
        <hr class="flex-grow-1 m-0"><span class="px-2 small fw-bold">HOẶC</span><hr class="flex-grow-1 m-0">
    </div>

    <!-- Lựa chọn 2: Dán URL công khai -->
    <div class="mb-2">
        <label class="form-label fw-bold small text-muted"><i class="fa-solid fa-link me-1"></i> Nhập đường dẫn URL ảnh công khai (Từ link Drive hoặc từ link ảnh trên Google):</label>
        <input type="text" id="txtAvatarUrl" class="form-control p-2.5" placeholder="https://example.com/avatar.jpg">
    </div>
</div>
            <div class="modal-footer border-0 pb-4">
                <button type="button" class="btn btn-light fw-bold" data-bs-dismiss="modal">Hủy</button>
                <button type="button" class="btn text-white fw-bold px-4" style="background-color: #0f4c81; border-radius: 8px;" onclick="saveAvatar()" id="btnSaveAvatar">Lưu ảnh đại diện</button>
            </div>
        </div>
    </div>
</div>
<!-- MODAL BẢNG TRA CỨU & ĐỒNG BỘ MÔN HỌC HỆ THỐNG VÀO GPA (CHIA THEO HỌC KỲ) -->
<div class="modal fade" id="gpaSystemSelectModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-fullscreen"> 
        <div class="modal-content border-0 shadow">
            
            <div class="modal-header text-white" style="background-color: #0f4c81;">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-cloud-arrow-down me-2"></i>Chọn Môn học có sẵn từ Hệ thống theo Học kỳ</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            
            <div class="modal-body p-4">
                <!-- BỘ LỌC NĂM HỌC, HỌC KỲ, LOẠI MÔN VÀ TÌM KIẾM -->
                <div class="row g-3 mb-3 align-items-center">
                    <div class="col-md-3">
                        <div class="select-floating-box">
                            <label>Năm học</label>
                            <select class="form-select" id="gpaSysNamHocFilter" onchange="filterGpaSystemCourses()">
                                <option value="">-- Tất cả năm học --</option>
                            </select>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="select-floating-box">
                            <label>Học kỳ</label>
                            <select class="form-select" id="gpaSysHocKyFilter" onchange="filterGpaSystemCourses()">
                                <option value="">-- Tất cả học kỳ --</option>
                            </select>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="select-floating-box">
                            <label>Loại môn</label>
                            <select class="form-select" id="selectGpaSysCategory" onchange="filterGpaSystemCourses()">
                                <option value="all">-- Tất cả loại môn --</option>
                                <option value="chuyen_nganh">Chuyên ngành</option>
                                <option value="mon_chung">Môn chung</option>
                                <option value="ngoai_le">GDTC + GDQP</option>
                            </select>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="input-group" style="margin-top: 6px;">
                            <span class="input-group-text bg-white border-end-0" style="height: 44px; border-radius: 50px 0 0 50px;"><i class="fa-solid fa-magnifying-glass text-muted"></i></span>
                            <input type="text" id="txtSearchGpaSysCourse" class="form-control border-start-0" placeholder="Tìm kiếm Mã HP/Tên..." onkeyup="filterGpaSystemCourses()" style="height: 44px; border-radius: 0 50px 50px 0;">
                        </div>
                    </div>
                </div>

                <!-- BẢNG DANH SÁCH MÔN HỌC -->
                <div class="table-responsive border rounded" style="max-height: calc(100vh - 270px); overflow-y: auto;">
                    <table class="table table-hover table-bordered align-middle m-0 bg-white system-tkb-table" style="font-size: 14.5px;">
                        <thead class="text-center" style="position: sticky; top: 0; z-index: 10;">
                            <tr>
                                <th style="width: 60px;">
                                    <input type="checkbox" id="cbGpaSysSelectAll" class="form-check-input" style="cursor: pointer;" onchange="toggleSelectAllGpaSysCourses(this)">
                                </th>
                                <th style="width: 15%;">Mã HP</th>
                                <th>Tên môn học</th>
                                <th style="width: 12%;">Số tín chỉ</th>
                                <th style="width: 20%;">Phân loại</th>
                            </tr>
                        </thead>
                        <tbody id="gpaSystemCoursesTableBody">
                            <!-- Dữ liệu đổ tự động -->
                        </tbody>
                    </table>
                </div>
            </div>
            
            <!-- CHÂN TRANG ĐIỀU KHIỂN -->
            <div class="modal-footer border-0 bg-light d-flex justify-content-between align-items-center">
                <span class="text-muted fw-bold ms-2" id="gpaSelectedCountText" style="font-size: 14.5px;">Đã chọn: 0 môn</span>
                <div class="d-flex gap-2">
                    <button type="button" class="btn btn-secondary px-4" data-bs-dismiss="modal">Đóng bảng</button>
                    <button type="button" class="btn text-white px-4 fw-bold shadow-sm" style="background-color: #0f4c81;" onclick="addSelectedGpaCoursesToDataset()">
                        <i class="fa-solid fa-plus me-1"></i> Thêm các môn đã chọn vào GPA
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
<!-- MODAL THÔNG BÁO HẾT GIỜ (ĐỒNG BỘ GIAO DIỆN) -->
<div class="modal fade" id="timerExpiredModal" data-bs-backdrop="static" data-bs-keyboard="false" tabindex="-1" style="z-index: 10700;">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 20px; overflow: hidden;">
            <!-- Header Modal -->
            <div class="modal-header text-white" style="background-color: #e61d4a;">
                <h6 class="modal-title m-0 fw-bold text-uppercase"><i class="fa-solid fa-stopwatch fa-shake me-2"></i>Báo thức cá nhân</h6>
            </div>
            
            <!-- Thân Modal -->
            <div class="modal-body p-4 text-center">
                <div class="mb-3">
                    <div class="mx-auto d-flex align-items-center justify-content-center rounded-circle" style="width: 80px; height: 80px; background-color: #fff1f2; color: #e61d4a; font-size: 38px; box-shadow: 0 0 20px rgba(230, 29, 74, 0.15);">
                        <i class="fa-regular fa-bell fa-shake"></i>
                    </div>
                </div>
                <h5 class="fw-bold mb-2 text-danger" style="font-size: 22px; text-transform: uppercase; letter-spacing: 1px;">Đã hết giờ!</h5>
                <p class="text-secondary mb-3" style="font-size: 15px; line-height: 1.6;">
                    Thời gian hẹn giờ đếm ngược của bạn đã kết thúc. Hãy nghỉ ngơi một chút hoặc thiết lập mục tiêu mới nhé!
                </p>
                <div class="alert alert-danger border-0 p-2 small text-danger m-0" style="background-color: #fff5f5; border-radius: 10px;">
                    <i class="fa-solid fa-circle-info me-1"></i> Bấm "Đã rõ" để tắt chuông báo thức.
                </div>
            </div>
            
            <!-- Chân Modal -->
            <div class="modal-footer border-0 d-flex justify-content-center pb-4 bg-light">
                <button type="button" class="btn text-white fw-bold px-5 py-2" data-bs-dismiss="modal" onclick="stopAlarmSound()" style="background-color: #e61d4a; border-radius: 50px; box-shadow: 0 4px 12px rgba(230, 29, 74, 0.25); font-size: 16px;">
                    <i class="fa-solid fa-check me-2"></i> Đã rõ
                </button>
            </div>
        </div>
    </div>
</div>
<!-- MODAL XEM CHI TIẾT MÃ NGUỒN TỪ SIDEBAR (SIÊU TỐC + LÝ THUYẾT + BÌNH LUẬN) -->
<div class="modal fade" id="sidebarCodeViewerModal" tabindex="-1" aria-hidden="true" style="z-index: 1080;">
    <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px; overflow: hidden;">
            <div class="modal-header text-white" style="background-color: #0f4c81; padding: 12px 20px;">
                <h6 class="modal-title m-0 fw-bold" id="sidebarCodeViewerTitle"><i class="fa-solid fa-laptop-code me-2"></i>Chi tiết bài giải</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-0 position-relative" style="background-color: #ffffff;"> 
                
                <button id="btnSidebarCopyCode" class="btn btn-sm fw-bold position-absolute shadow-sm" onclick="copySidebarCode(this)" style="top: 12px; right: 15px; z-index: 10; background-color: #f8fafc; color: #0f4c81; border: 1px solid #cbd5e1; border-radius: 6px;">
                    <i class="fa-regular fa-copy"></i> Copy Code
                </button>
                
                <div style="max-height: 85vh; overflow-y: auto; padding: 20px; padding-top: 45px; background-color: #f8fafc; border-bottom-left-radius: 16px; border-bottom-right-radius: 16px;">
                    
                    <!-- Khung hiển thị phần Lý thuyết -->
                    <div id="sidebarTheoryViewerContent" class="mb-4 p-4 d-none" style="background: #ffffff; border: 1px solid #e2e8f0; border-left: 4px solid #10b981; border-radius: 8px; font-size: 15px; color: #334155; line-height: 1.6; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                    </div>

                    <!-- Khung chứa Code -->
                    <div id="sidebarCodeWrapper">
                        <pre style="margin: 0; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; box-shadow: inset 0 2px 4px rgba(0,0,0,0.02); min-height: 150px;"><code id="sidebarCodeViewerContent" class="language-cpp" style="font-size: 15px; font-family: 'Consolas', monospace; color: #334155; text-shadow: none;"></code></pre>
                    </div>

                    <!-- Khu vực hiển thị Bình luận/Góp ý -->
                    <div id="sidebarCommentsWrapper" class="mt-4 pt-4 border-top d-none">
                        <h6 class="fw-bold text-primary mb-3" style="font-size: 14.5px;"><i class="fa-solid fa-comments me-2"></i>Bình luận / Góp ý:</h6>
                        
                        <!-- Danh sách các bình luận cũ -->
                        <div id="sidebarCommentsContent" style="background: #ffffff; padding: 15px; border-radius: 8px; border: 1px dashed #cbd5e1;"></div>
                        
                        <!-- Khung nhập bình luận mới -->
                        <div class="mt-3 p-3 bg-light rounded border border-primary-subtle">
                            <input type="hidden" id="sidebarReplyRowIndex" value="">
                            <textarea id="txtSidebarReply" class="form-control mb-2 border-primary-subtle" rows="2" placeholder="Nhập câu hỏi, phản hồi hoặc chia sẻ code của bạn vào đây..." style="font-size: 14px; border-radius: 8px;"></textarea>
                            <div class="d-flex justify-content-end">
                                <button type="button" class="btn btn-sm text-white fw-bold shadow-sm" id="btnSendSidebarReply" style="background-color: #0f4c81; border-radius: 6px;" onclick="sendSidebarCodeReply()">
                                    <i class="fa-solid fa-paper-plane me-1"></i> Gửi bình luận
                                </button>
                            </div>
                        </div>
                    </div>
                    
                </div>
            </div>
        </div>
    </div>
</div>
<!-- MODAL GHI CHÚ KHI ĐĂNG KÝ HỌC NHÓM / ĐẶT LỊCH -->
<div class="modal fade" id="groupStudyNoteModal" tabindex="-1" aria-hidden="true" style="z-index: 1075;">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px;">
            <div class="modal-header text-white" style="background-color: #0f4c81;">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-pen-nib me-2"></i>Ghi chú đăng ký</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
                <input type="hidden" id="gsRegTargetId">
                <label class="form-label fw-bold text-primary mb-2">Bạn có muốn gửi gắm ghi chú gì không?</label>
                <textarea id="gsRegNoteInput" class="form-control bg-light border-primary-subtle" rows="3" placeholder="VD: Mình muốn học nhóm phần phương trình vi phân... (Hoặc cứ để trống nhé)"></textarea>
            </div>
            <div class="modal-footer border-0 bg-light d-flex justify-content-between" style="border-radius: 0 0 16px 16px;">
                <button type="button" class="btn btn-light border fw-bold shadow-sm" data-bs-dismiss="modal">Hủy bỏ</button>
                <button type="button" class="btn text-white fw-bold shadow-sm px-4" style="background-color: #0f4c81;" onclick="confirmGroupStudyReg()">
                    <i class="fa-solid fa-check me-1"></i> Xác nhận Đăng ký
                </button>
            </div>
        </div>
    </div>
</div>
<div class="modal fade" id="personalNotificationModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px; overflow: hidden;">
            <div class="modal-header text-white d-flex justify-content-between align-items-center" style="background-color: #0f4c81;">
                <h6 class="modal-title m-0 fw-bold"><i class="fa-solid fa-bell fa-shake me-2"></i>Thông báo cá nhân</h6>
                <div class="d-flex align-items-center gap-2">
                    <!-- Nút gửi thông báo riêng chỉ dành cho Admin -->
                    <button type="button" id="btnAdminSendPrivateMsgModal" class="btn btn-sm btn-danger fw-bold d-none shadow-sm" onclick="$('#personalNotificationModal').modal('hide'); setTimeout(openSendPrivateMsgModal, 350);" style="border-radius: 8px;">
                        <i class="fa-solid fa-paper-plane me-1"></i> Gửi tin
                    </button>
                    <button type="button" class="btn-close btn-close-white ms-1" data-bs-dismiss="modal"></button>
                </div>
            </div>
            <div class="modal-body p-0" style="background: #f8fafc; min-height: 250px;">
                <div id="personalNotificationList">
                    <div class="text-center text-muted p-5"><i class="fa-solid fa-spinner fa-spin fs-1 mb-3"></i><br>Đang tải thông báo...</div>
                </div>
            </div>
        </div>
    </div>
</div><!-- MODAL THÊM MINH CHỨNG RÈN LUYỆN -->
<div class="modal fade" id="addProofModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px;">
            <div class="modal-header text-white" style="background-color: #0f4c81;">
                <h6 class="modal-title fw-bold m-0"><i class="fa-solid fa-link me-2"></i>Thêm Minh Chứng</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
                <input type="hidden" id="proofTargetRow">
                <div class="mb-3">
                    <label class="fw-bold small text-muted mb-1">Tên hoạt động/Minh chứng <span class="text-danger">*</span></label>
                    <input type="text" id="txtProofName" class="form-control fw-bold" placeholder="VD: GCN Mùa Hè Xanh 2026, Sắc Xanh - Hồn Việt...">
                </div>
                <div class="mb-2">
                    <label class="fw-bold small text-muted mb-1">Đường link Drive <span class="text-danger">*</span></label>
                    <input type="text" id="txtProofUrl" class="form-control" placeholder="https://drive.google.com/...">
                </div>
            </div>
            <div class="modal-footer border-0">
                <button type="button" class="btn btn-light fw-bold" data-bs-dismiss="modal">Hủy</button>
                <button type="button" class="btn text-white fw-bold px-4" style="background-color: #0f4c81;" onclick="saveProofItem()">Thêm vào bảng</button>
            </div>
        </div>
    </div>
</div>
<div class="modal fade" id="addActivityModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px;">
            <div class="modal-header text-white" style="background-color: #e61d4a;">
                <h6 class="modal-title fw-bold m-0"><i class="fa-solid fa-plus me-2"></i>Thêm/Sửa Hoạt Động</h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
                <input type="hidden" id="actTargetSubcat">
                <input type="hidden" id="actEditIndex" value=""> <!-- Bổ sung dòng này -->
                <div class="mb-3">
                    <label class="fw-bold small text-muted mb-1">Tên hoạt động <span class="text-danger">*</span></label>
                    <input type="text" id="txtActName" class="form-control fw-bold" placeholder="VD: Tham gia NCKH, Khảo sát...">
                </div>                
                <!-- THAY ĐỔI Ở KHỐI NÀY: Dùng thẻ <select> thay cho <input> -->
                <div class="mb-3">
                    <label class="fw-bold small text-muted mb-1">Số điểm cộng của HĐ này <span class="text-danger">*</span></label>
                    <select id="txtActScore" class="form-select fw-bold text-primary"></select>
                    <small class="text-danger fw-bold mt-1 d-block" id="maxScoreHint"></small>
                </div>
                
                <div class="mb-2">
                    <label class="fw-bold small text-muted mb-1">Link Drive Minh chứng (Nếu có)</label>
                    <input type="text" id="txtActUrl" class="form-control" placeholder="https://drive.google.com/...">
                </div>
            </div>
            <div class="modal-footer border-0 bg-light">
                <button type="button" class="btn btn-light fw-bold shadow-sm" data-bs-dismiss="modal">Hủy</button>
                <button type="button" class="btn text-white fw-bold px-4 shadow-sm" style="background-color: #e61d4a;" onclick="saveActivityItem()">Lưu hoạt động</button>
            </div>
        </div>
    </div>
</div>

<!-- MODAL SINH VIÊN ĐĂNG / SỬA BÀI VÀO DANH MỤC HỌC PHẦN -->
<div class="modal fade" id="studentCoursePostModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px;">
            <div class="modal-header bg-success text-white" style="border-radius: 16px 16px 0 0;">
                <h6 class="modal-title m-0 fw-bold" id="stuCourseModalTitle">
                    <i class="fa-solid fa-pen-nib me-2"></i>Đăng bài thảo luận (Chờ duyệt)
                </h6>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
                <input type="hidden" id="stuCourseEditRowIndex" value="">
                <input type="hidden" id="stuCourseMode" value="link">

                <div class="alert alert-success border-0 p-2 small mb-3">
                    <i class="fa-solid fa-circle-info me-1"></i> Bài viết sẽ hiển thị công khai sau khi Admin duyệt. Trong lúc chờ duyệt, bạn có thể tự chỉnh sửa hoặc xóa.
                </div>

                <!-- Chọn vị trí muốn chèn trong học phần -->
                <div class="mb-3" id="stuCoursePosGroup">
                    <label class="form-label fw-bold small text-muted">
                        <i class="fa-solid fa-location-dot text-danger me-1"></i>Bạn muốn thêm vào chỗ nào trong học phần? <span class="text-danger">*</span>
                    </label>
                    <select id="stuCoursePosition" class="form-select fw-bold border-success-subtle"></select>
                </div>

                <!-- 2 Tab chuyển đổi Đường link / Tải tệp tin -->
                <div class="pf-mode-tabs mb-3">
                    <button type="button" class="pf-tab-btn active" id="stuTabLink" onclick="switchStuCourseTab('link')">
                        <i class="fa-solid fa-link me-1"></i> Đường liên kết
                    </button>
                    <button type="button" class="pf-tab-btn" id="stuTabFile" onclick="switchStuCourseTab('file')">
                        <i class="fa-solid fa-cloud-arrow-up me-1"></i> Tải tệp tin
                    </button>
                </div>

                <div class="mb-3">
                    <label class="form-label fw-bold small text-muted">Tiêu đề bài đăng / Tên tài liệu <span class="text-danger">*</span></label>
                    <input type="text" id="stuCourseTitle" class="form-control fw-bold" placeholder="Nhập tiêu đề hoặc tên tài liệu...">
                </div>

                <!-- Nhập Link -->
                <div class="mb-3" id="stuCourseLinkGroup">
                    <label class="form-label fw-bold small text-muted">Link đính kèm (URL)</label>
                    <input type="text" id="stuCourseLink" class="form-control" placeholder="https://...">
                </div>

                <!-- Chọn Tệp tin -->
                <div class="mb-3 d-none" id="stuCourseFileGroup">
                    <label class="form-label fw-bold small text-muted">Chọn tệp tin (PDF, Word, Excel, PPT, Ảnh)</label>
                    <input type="file" id="stuCourseFile" class="form-control"
                           accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,image/*"
                           onchange="onStuCourseFileSelected(this)">
                    <small class="text-muted d-block mt-1" id="stuCourseFileHint" style="font-size: 12px;">
                        Hỗ trợ: PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, Ảnh (Tối đa 15MB)
                    </small>
                </div>

                <div class="mb-2">
                    <label class="form-label fw-bold small text-muted">Ghi chú thêm</label>
                    <input type="text" id="stuCourseNote" class="form-control" placeholder="Ghi chú ngắn...">
                </div>
            </div>
            <div class="modal-footer border-0 bg-light" style="border-radius: 0 0 16px 16px;">
                <button type="button" class="btn btn-light fw-bold shadow-sm border" data-bs-dismiss="modal">Hủy</button>
                <button type="button" class="btn text-white fw-bold px-4 shadow-sm" style="background-color: #10b981;" onclick="submitStudentCoursePost()" id="btnSubmitStuCoursePost">
                    <i class="fa-solid fa-paper-plane me-1"></i> Gửi phê duyệt
                </button>
            </div>
        </div>
    </div>
</div>

<!-- MENU CHUỘT PHẢI TÙY CHỈNH -->
<div id="customContextMenu" class="custom-context-menu d-none">
    <div class="ctx-item" id="ctxCopy">
        <i class="fa-regular fa-copy"></i>
        <span>Sao chép</span>
        <small class="ctx-shortcut">Ctrl+C</small>
    </div>
    <div class="ctx-item" id="ctxPaste">
        <i class="fa-regular fa-paste"></i>
        <span>Dán</span>
        <small class="ctx-shortcut">Ctrl+V</small>
    </div>
    <div class="ctx-divider"></div>
    <div class="ctx-item" id="ctxReload">
        <i class="fa-solid fa-rotate-right"></i>
        <span>Tải lại trang</span>
        <small class="ctx-shortcut">F5</small>
    </div>
    <div class="ctx-item" id="ctxNewTab">
        <i class="fa-solid fa-arrow-up-right-from-square"></i>
        <span>Mở tab mới</span>
        <small class="ctx-shortcut">Ctrl+T</small>
    </div>
</div>`;

    var finalHtml = PORTAL_COMMON_HTML
        .replace('{{PORTAL_NAV}}', function () { return navHtml; })
        .replace('{{COURSE_HEADER_CLOCK}}', function () { return headerClockHtml; })
        .replace('{{FOOTER_CLOCK}}', function () { return footerClockHtml; });

    var currentScript = document.currentScript;
    if (currentScript && currentScript.insertAdjacentHTML) {
        currentScript.insertAdjacentHTML('beforebegin', finalHtml);
    } else {
        document.body.insertAdjacentHTML('afterbegin', finalHtml);
    }
})();
