/**
 * UPCoder Mini - Google Apps Script API Backend (dành cho GitHub Pages)
 */

const JUDGE0_API = 'https://ce.judge0.com/submissions?base64_encoded=false&wait=true';
const WANDBOX_API = 'https://wandbox.org/api/compile.json';

const LANG_MAP = {
  'C++':      { judge0Id: 54, wandbox: 'gcc-head',      options: 'gnu++17' },
  'C++14':    { judge0Id: 54, wandbox: 'gcc-head',      options: 'gnu++14' },
  'C':        { judge0Id: 50, wandbox: 'gcc-head-c',    options: '' },
  'Python 3': { judge0Id: 71, wandbox: 'cpython-head',  options: '' },
  'Java':     { judge0Id: 62, wandbox: 'openjdk-head',  options: '' },
  'C#':       { judge0Id: 51, wandbox: 'mono-head',     options: '' },
  'Pascal':   { judge0Id: 67, wandbox: 'fpc-head',      options: '' }
};

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Kiểm tra nhanh API khi mở link /exec trực tiếp
function doGet() {
  return jsonResponse({ ok: true, message: 'UPCoder Mini API đang hoạt động!' });
}

// Bộ định tuyến nhận toàn bộ request từ GitHub Pages
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const action = body.action;

    switch (action) {
      case 'register':
        return jsonResponse(registerUser(body));
      case 'login':
        return jsonResponse(loginUser(body.username, body.password));
      case 'getInitialData':
        return jsonResponse(getInitialData(body.username));
      case 'getProblemDetail':
        return jsonResponse(getProblemDetail(body.problemId));
      case 'addNewProblem':
        return jsonResponse(addNewProblem(body));
      case 'runCustomCode':
        return jsonResponse(runCustomCode(body.language, body.code, body.customInput));
      case 'submitAndGrade':
        return jsonResponse(submitAndGrade(body));
      case 'addComment':
        return jsonResponse(addComment(body.problemId, body.username, body.content));
      default:
        return jsonResponse({ ok: false, message: 'Action không hợp lệ: ' + action });
    }
  } catch (err) {
    return jsonResponse({ ok: false, message: 'Lỗi Server: ' + err.message });
  }
}

/**
 * CHẠY HÀM NÀY 1 LẦN TRONG APPS SCRIPT ĐỂ TẠO 5 SHEET & DỮ LIỆU MẪU
 */
function setupDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const schema = {
    Users: ['id', 'username', 'passwordHash', 'fullName', 'school', 'email', 'role', 'createdAt'],
    Problems: ['id', 'code', 'title', 'difficulty', 'topic', 'mode', 'maxScore', 'timeLimit', 'memLimit', 'author', 'contentHtml', 'isActived'],
    Testcases: ['id', 'problemId', 'input', 'expectedOutput', 'isSample'],
    Submissions: ['id', 'username', 'problemId', 'problemCode', 'language', 'code', 'status', 'score', 'passedTests', 'totalTests', 'detailLog', 'createdAt'],
    Comments: ['id', 'problemId', 'username', 'content', 'createdAt']
  };

  Object.keys(schema).forEach(name => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
      sheet.appendRow(schema[name]);
      sheet.getRange(1, 1, 1, schema[name].length).setFontWeight('bold').setBackground('#d9edf7');
    }
  });

  const userSheet = ss.getSheetByName('Users');
  if (userSheet.getLastRow() === 1) {
    userSheet.appendRow([1, 'admin', hashPassword('123456'), 'Quản trị viên', 'UPCoder', 'admin@example.com', 'admin', new Date().toISOString()]);
  }

  const probSheet = ss.getSheetByName('Problems');
  if (probSheet.getLastRow() === 1) {
    const sampleHtml = `
      <p>Trong đêm hội Trung Thu, <b>N</b> trạm phát quà được xếp thành vòng tròn, đánh số từ 0 đến N − 1. Mỗi trạm có một mã trạm và số phần quà ban đầu. Một robot bắt đầu tại trạm <b>S</b> và thực hiện <b>Q</b> lệnh di chuyển.</p>
      <p>Mỗi lệnh có dạng <code>D k</code>, với D là <b>R</b> (chiều tăng) hoặc <b>L</b> (chiều giảm). Sau mỗi lệnh, robot nhận toàn bộ quà của trạm dừng nếu trạm đó chưa từng nhận quà. Vị trí xuất phát S không tự nhận quà trước lệnh đầu tiên.</p>
      <p><b>Input:</b> Dòng 1 chứa N S Q. N dòng tiếp theo chứa mã trạm và số quà. Q dòng cuối là D k.</p>
      <p><b>Output:</b> Một dòng gồm 3 giá trị: <code>tongQua soTram maTramCuoi</code>.</p>
      <table class="table table-bordered" style="margin-top:10px;">
        <thead><tr class="active"><th>Input ví dụ</th><th>Output ví dụ</th></tr></thead>
        <tbody><tr>
          <td><pre style="margin:0">4 0 5\nSEN 5\nTRONG 3\nDEN 7\nMAI 4\nR 1\nR 3\nL 2\nR 4\nL 1</pre></td>
          <td><pre style="margin:0">15 3 TRONG</pre></td>
        </tr></tbody>
      </table>`;

    probSheet.appendRow([
      1, '261LTCB_OT4', 'Lồng đèn trung thu', 'Căn bản', 'Kỹ thuật lập trình',
      'oi', 10, 1, 256, 'HuyTQ', sampleHtml, 1
    ]);

    const tcSheet = ss.getSheetByName('Testcases');
    tcSheet.appendRow([1, 1, '4 0 5\nSEN 5\nTRONG 3\nDEN 7\nMAI 4\nR 1\nR 3\nL 2\nR 4\nL 1', '15 3 TRONG', 1]);
    tcSheet.appendRow([2, 1, '3 2 4\nA 10\nB 20\nC 30\nL 3\nR 0\nL 1\nR 10', '50 2 C', 1]);
  }

  return 'Khởi tạo Database thành công!';
}

// ==================== TIỆN ÍCH ====================

function getSheetData(sheetName) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  return values.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => obj[h] = row[i]);
    return obj;
  });
}

function hashPassword(password) {
  const raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(password));
  return raw.map(b => ('0' + ((b < 0 ? b + 256 : b)).toString(16)).slice(-2)).join('');
}

function normalizeOutput(str) {
  return String(str || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map(line => line.trimEnd())
    .join('\n')
    .trim();
}

// ==================== XÁC THỰC TÀI KHOẢN ====================

function registerUser(data) {
  const username = String(data.username || '').trim();
  const password = String(data.password || '');
  if (!username || !password) return { ok: false, message: 'Tài khoản và mật khẩu không được trống.' };
  if (/[\s!@#$&.*]/.test(username)) return { ok: false, message: 'Tài khoản không được chứa khoảng trắng hoặc ký tự đặc biệt.' };

  const users = getSheetData('Users');
  if (users.some(u => String(u.username).toLowerCase() === username.toLowerCase())) {
    return { ok: false, message: 'Tên tài khoản đã tồn tại.' };
  }

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
  const newId = users.length > 0 ? Math.max(...users.map(u => Number(u.id) || 0)) + 1 : 1;
  sheet.appendRow([
    newId,
    username,
    hashPassword(password),
    String(data.fullName || '').trim(),
    String(data.school || '').trim(),
    String(data.email || '').trim(),
    'user',
    new Date().toISOString()
  ]);

  return { ok: true, message: 'Đăng ký thành công! Bạn có thể đăng nhập ngay.' };
}

function loginUser(username, password) {
  const users = getSheetData('Users');
  const hashed = hashPassword(password);
  const found = users.find(u =>
    String(u.username).toLowerCase() === String(username || '').trim().toLowerCase() &&
    String(u.passwordHash) === hashed
  );

  if (!found) return { ok: false, message: 'Sai tên tài khoản hoặc mật khẩu.' };
  return {
    ok: true,
    user: {
      id: found.id,
      username: found.username,
      fullName: found.fullName,
      school: found.school,
      role: found.role
    }
  };
}

// ==================== BÀI TẬP & BẢNG XẾP HẠNG ====================

function getInitialData(username) {
  const problems = getSheetData('Problems').filter(p => Number(p.isActived) === 1);
  const submissions = getSheetData('Submissions');

  const acCountMap = {};
  const userBestMap = {};

  submissions.forEach(sub => {
    const pid = String(sub.problemId);
    if (sub.status === 'AC') {
      acCountMap[pid] = (acCountMap[pid] || 0) + 1;
    }
    if (username && String(sub.username) === String(username)) {
      const prev = userBestMap[pid];
      const rank = s => (s === 'AC' ? 3 : s === 'PARTIAL' ? 2 : 1);
      if (!prev || rank(sub.status) > rank(prev)) {
        userBestMap[pid] = sub.status;
      }
    }
  });

  const problemList = problems.map(p => ({
    id: p.id,
    code: p.code,
    title: p.title,
    difficulty: p.difficulty,
    topic: p.topic,
    mode: p.mode,
    maxScore: p.maxScore,
    timeLimit: p.timeLimit,
    memLimit: p.memLimit,
    author: p.author,
    acCount: acCountMap[String(p.id)] || 0,
    userStatus: userBestMap[String(p.id)] || ''
  }));

  const coderMap = {};
  submissions.forEach(sub => {
    if (sub.status === 'AC') {
      const u = String(sub.username);
      if (!coderMap[u]) coderMap[u] = new Set();
      coderMap[u].add(String(sub.problemId));
    }
  });

  const leaderboard = Object.keys(coderMap)
    .map(u => ({ username: u, solved: coderMap[u].size, exp: coderMap[u].size * 10 }))
    .sort((a, b) => b.solved - a.solved)
    .slice(0, 10);

  const recentSubs = submissions
    .slice(-20)
    .reverse()
    .map(s => ({
      id: s.id,
      username: s.username,
      problemId: s.problemId,
      problemCode: s.problemCode,
      language: s.language,
      status: s.status,
      score: s.score,
      passedTests: s.passedTests,
      totalTests: s.totalTests,
      createdAt: s.createdAt
    }));

  return {
    ok: true,
    problems: problemList.reverse(),
    leaderboard: leaderboard,
    recentSubs: recentSubs
  };
}

function getProblemDetail(problemId) {
  const problems = getSheetData('Problems');
  const prob = problems.find(p => String(p.id) === String(problemId));
  if (!prob) return { ok: false, message: 'Không tìm thấy bài tập.' };

  const comments = getSheetData('Comments')
    .filter(c => String(c.problemId) === String(problemId))
    .reverse();

  const sampleTestcases = getSheetData('Testcases')
    .filter(t => String(t.problemId) === String(problemId) && Number(t.isSample) === 1);

  return {
    ok: true,
    problem: prob,
    sampleTestcases: sampleTestcases,
    comments: comments
  };
}

function addNewProblem(data) {
  if (!data.username) return { ok: false, message: 'Bạn cần đăng nhập để thêm bài tập.' };
  const probSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Problems');
  const tcSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Testcases');

  const problems = getSheetData('Problems');
  const newProbId = problems.length > 0 ? Math.max(...problems.map(p => Number(p.id) || 0)) + 1 : 1;

  probSheet.appendRow([
    newProbId,
    String(data.code || '').trim(),
    String(data.title || '').trim(),
    data.difficulty || 'Căn bản',
    data.topic || 'Kỹ thuật lập trình',
    data.mode || 'oi',
    Number(data.maxScore) || 10,
    Number(data.timeLimit) || 1,
    Number(data.memLimit) || 256,
    data.username,
    data.contentHtml || '',
    1
  ]);

  const testcases = getSheetData('Testcases');
  let nextTcId = testcases.length > 0 ? Math.max(...testcases.map(t => Number(t.id) || 0)) + 1 : 1;

  (data.testcases || []).forEach(tc => {
    if (tc.expectedOutput !== undefined && String(tc.expectedOutput).trim() !== '') {
      tcSheet.appendRow([nextTcId++, newProbId, String(tc.input || ''), String(tc.expectedOutput || ''), tc.isSample ? 1 : 0]);
    }
  });

  return { ok: true, problemId: newProbId, message: 'Thêm bài tập thành công!' };
}

// ==================== THỰC THI & CHẤM BÀI (PISTON API) ====================

function executeWithPiston(langKey, code, stdin) {
  const cfg = LANG_MAP[langKey] || LANG_MAP['C++'];

  // 1. Ưu tiên gọi Judge0 CE
  try {
    const res = UrlFetchApp.fetch(JUDGE0_API, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({
        source_code: code,
        language_id: cfg.judge0Id,
        stdin: String(stdin || ''),
        cpu_time_limit: 2.0
      }),
      muteHttpExceptions: true
    });

    if (res.getResponseCode() === 200 || res.getResponseCode() === 201) {
      const data = JSON.parse(res.getContentText());
      const stId = data.status ? data.status.id : 3;

      // Lỗi biên dịch (CE)
      if (stId === 6) {
        return {
          compile: { code: 1, stderr: data.compile_output || 'Lỗi biên dịch!' },
          run: { code: 1, stdout: '', stderr: '', signal: null }
        };
      }
      // Quá thời gian (TLE)
      if (stId === 5) {
        return {
          compile: { code: 0, stderr: '' },
          run: { code: 1, stdout: data.stdout || '', stderr: '', signal: 'SIGKILL' }
        };
      }
      // Chạy xong (AC hoặc RE)
      return {
        compile: { code: 0, stderr: '' },
        run: {
          code: stId === 3 ? 0 : 1,
          stdout: data.stdout || '',
          stderr: data.stderr || data.message || '',
          signal: null
        }
      };
    }
  } catch (e) {
    // Bỏ qua để chuyển sang máy chủ dự phòng Wandbox
  }

  // 2. Dự phòng: gọi Wandbox API nếu Judge0 bận
  const wbPayload = {
    compiler: cfg.wandbox,
    code: code,
    stdin: String(stdin || '')
  };
  if (cfg.options) wbPayload.options = cfg.options;

  const wbRes = UrlFetchApp.fetch(WANDBOX_API, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(wbPayload),
    muteHttpExceptions: true
  });

  if (wbRes.getResponseCode() !== 200) {
    throw new Error('Cả 2 máy chủ biên dịch đều đang bận (HTTP ' + wbRes.getResponseCode() + ')');
  }

  const wb = JSON.parse(wbRes.getContentText());
  const exitCode = Number(wb.status || 0);

  if (exitCode !== 0 && wb.compiler_error && !wb.program_output && !wb.program_error) {
    return {
      compile: { code: 1, stderr: wb.compiler_error },
      run: { code: 1, stdout: '', stderr: '', signal: null }
    };
  }

  return {
    compile: { code: 0, stderr: '' },
    run: {
      code: exitCode,
      stdout: wb.program_output || '',
      stderr: wb.program_error || '',
      signal: wb.signal ? 'SIGKILL' : null
    }
  };
}

function runCustomCode(language, code, customInput) {
  try {
    const result = executeWithPiston(language, code, customInput);

    if (result.compile && result.compile.code !== 0) {
      return {
        ok: true,
        status: 'CE',
        output: '',
        log: result.compile.stderr || result.compile.output || 'Lỗi biên dịch!'
      };
    }

    const run = result.run || {};
    if (run.signal === 'SIGKILL') {
      return { ok: true, status: 'TLE', output: run.stdout || '', log: 'Time Limit Exceeded (Quá thời gian chạy).' };
    }
    if (run.code !== 0) {
      return { ok: true, status: 'RE', output: run.stdout || '', log: run.stderr || 'Runtime Error (Exit code: ' + run.code + ')' };
    }

    return { ok: true, status: 'OK', output: run.stdout || '', log: 'Chạy thử thành công!' };
  } catch (err) {
    return { ok: false, status: 'ERR', output: '', log: err.message };
  }
}

function submitAndGrade(payload) {
  if (!payload.username) {
    return { ok: false, status: 'NO_AUTH', message: 'Bạn chưa đăng nhập!' };
  }

  const problems = getSheetData('Problems');
  const prob = problems.find(p => String(p.id) === String(payload.problemId));
  if (!prob) return { ok: false, message: 'Không tìm thấy bài tập.' };

  const testcases = getSheetData('Testcases').filter(t => String(t.problemId) === String(payload.problemId));
  if (testcases.length === 0) {
    return { ok: false, message: 'Bài tập này chưa có testcase nào trong Sheet Testcases.' };
  }

  const cfg = LANG_MAP[payload.language] || LANG_MAP['C++'];

  // Tạo danh sách request gửi song song tất cả testcase cùng lúc lên Judge0
  const requests = testcases.map(tc => ({
    url: JUDGE0_API,
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({
      source_code: payload.code,
      language_id: cfg.judge0Id,
      stdin: String(tc.input || ''),
      cpu_time_limit: Number(prob.timeLimit) || 2.0
    }),
    muteHttpExceptions: true
  }));

  // Gửi đồng thời tất cả testcase (thời gian chờ chỉ bằng ~1 testcase)
  const responses = UrlFetchApp.fetchAll(requests);

  let passed = 0;
  let logs = [];
  let finalStatus = 'AC';

  for (let i = 0; i < responses.length; i++) {
    const res = responses[i];
    const tc = testcases[i];

    // Nếu Judge0 lỗi/bận ở test này, fallback sang Wandbox
    let parsed;
    if (res.getResponseCode() === 200 || res.getResponseCode() === 201) {
      const data = JSON.parse(res.getContentText());
      const stId = data.status ? data.status.id : 3;
      if (stId === 6) {
        finalStatus = 'CE';
        logs = ['=== LỖI BIÊN DỊCH (Compile Error) ===\n' + (data.compile_output || 'Lỗi biên dịch!')];
        break;
      }
      parsed = {
        tle: stId === 5,
        re: stId !== 3 && stId !== 5,
        stdout: data.stdout || '',
        stderr: data.stderr || data.message || ''
      };
    } else {
      const fb = executeWithPiston(payload.language, payload.code, tc.input);
      if (fb.compile && fb.compile.code !== 0) {
        finalStatus = 'CE';
        logs = ['=== LỖI BIÊN DỊCH (Compile Error) ===\n' + fb.compile.stderr];
        break;
      }
      parsed = {
        tle: fb.run.signal === 'SIGKILL',
        re: fb.run.code !== 0,
        stdout: fb.run.stdout || '',
        stderr: fb.run.stderr || ''
      };
    }

    if (parsed.tle) {
      logs.push(`Test #${i + 1}: TLE (Quá thời gian)`);
      if (finalStatus === 'AC') finalStatus = 'TLE';
    } else if (parsed.re) {
      logs.push(`Test #${i + 1}: RE (Lỗi thực thi) - ${parsed.stderr}`);
      if (finalStatus === 'AC') finalStatus = 'RE';
    } else {
      const actual = normalizeOutput(parsed.stdout);
      const expected = normalizeOutput(tc.expectedOutput);
      if (actual === expected) {
        passed++;
        logs.push(`Test #${i + 1}: ĐÚNG (AC)`);
      } else {
        logs.push(`Test #${i + 1}: SAI (WA)`);
        if (finalStatus === 'AC') finalStatus = 'WA';
      }
    }
  }

  const maxScore = Number(prob.maxScore) || 10;
  const score = finalStatus === 'CE' ? 0 : Math.round((passed / testcases.length) * maxScore * 100) / 100;

  if (finalStatus !== 'CE') {
    if (passed === testcases.length) finalStatus = 'AC';
    else if (passed > 0) finalStatus = 'PARTIAL';
  }

  const detailLog = logs.join('\n');

  const subSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Submissions');
  const nextSubId = subSheet.getLastRow();
  subSheet.appendRow([
    nextSubId,
    payload.username,
    prob.id,
    prob.code,
    payload.language,
    payload.code,
    finalStatus,
    score,
    passed,
    testcases.length,
    detailLog,
    new Date().toLocaleString('vi-VN')
  ]);

  return {
    ok: true,
    status: finalStatus,
    score: score,
    maxScore: maxScore,
    passed: passed,
    total: testcases.length,
    log: detailLog
  };
}

// ==================== THẢO LUẬN ====================

function addComment(problemId, username, content) {
  if (!username) return { ok: false, message: 'Bạn cần đăng nhập để bình luận.' };
  const text = String(content || '').trim();
  if (!text) return { ok: false, message: 'Nội dung thảo luận không được trống.' };

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Comments');
  const nextId = sheet.getLastRow();
  const now = new Date().toLocaleString('vi-VN');
  sheet.appendRow([nextId, problemId, username, text, now]);

  return { ok: true, comment: { id: nextId, problemId: problemId, username: username, content: text, createdAt: now } };
}