/**
 * UPCoder Mini - Google Apps Script API Backend (Bản nâng cấp)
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

function doGet() {
  return jsonResponse({ ok: true, message: 'UPCoder Mini API đang hoạt động!' });
}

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
        return jsonResponse(getProblemDetail(body.problemId, body.username));
      case 'addNewProblem':
        return jsonResponse(addNewProblem(body));
      case 'toggleProblemVisibility':
        return jsonResponse(toggleProblemVisibility(body));
      case 'runCustomCode':
        return jsonResponse(runCustomCode(body.language, body.code, body.customInput));
      case 'submitAndGrade':
        return jsonResponse(submitAndGrade(body));
      case 'addComment':
        return jsonResponse(addComment(body.problemId, body.username, body.content));
      case 'createExam':
        return jsonResponse(createExam(body));
      case 'finishExamAttempt':
        return jsonResponse(finishExamAttempt(body));
      default:
        return jsonResponse({ ok: false, message: 'Action không hợp lệ: ' + action });
    }
  } catch (err) {
    return jsonResponse({ ok: false, message: 'Lỗi Server: ' + err.message });
  }
}

/**
 * CHẠY HÀM NÀY 1 LẦN ĐỂ TẠO / CẬP NHẬT CỘT MỚI CHO DATABASE
 */
function setupDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const schema = {
    Users: ['id', 'username', 'passwordHash', 'fullName', 'school', 'email', 'role', 'createdAt'],
    Problems: ['id', 'code', 'title', 'difficulty', 'subject', 'topic', 'mode', 'maxScore', 'timeLimit', 'memLimit', 'author', 'contentHtml', 'isActived'],
    Testcases: ['id', 'problemId', 'input', 'expectedOutput', 'isSample'],
    Submissions: ['id', 'username', 'problemId', 'problemCode', 'language', 'code', 'status', 'score', 'passedTests', 'totalTests', 'detailLog', 'createdAt'],
    Comments: ['id', 'problemId', 'username', 'content', 'createdAt'],
    Exams: ['id', 'title', 'durationMinutes', 'problemIds', 'allowRetake', 'createdBy', 'isActive', 'createdAt'],
    ExamAttempts: ['id', 'examId', 'username', 'totalScore', 'reason', 'finishedAt']
  };

  Object.keys(schema).forEach(name => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
      sheet.appendRow(schema[name]);
      sheet.getRange(1, 1, 1, schema[name].length).setFontWeight('bold').setBackground('#d9edf7');
    } else {
      // Tự động bổ sung các cột mới nếu sheet cũ chưa có
      const currentHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
      schema[name].forEach(col => {
        if (!currentHeaders.includes(col)) {
          const nextCol = sheet.getLastColumn() + 1;
          sheet.getRange(1, nextCol).setValue(col).setFontWeight('bold').setBackground('#d9edf7');
        }
      });
    }
  });

  const userSheet = ss.getSheetByName('Users');
  if (userSheet.getLastRow() === 1) {
    userSheet.appendRow([1, 'admin', hashPassword('123456'), 'Quản trị viên', 'UPCoder', 'admin@example.com', 'admin', new Date().toISOString()]);
  }

  return 'Khởi tạo / Cập nhật Database thành công!';
}

// ==================== TIỆN ÍCH ====================

function getSheetData(sheetName) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const values = sheet.getDataRange().getValues();
  const headers = values[0].map(h => String(h).trim());
  return values.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => {
      if (h) obj[h] = row[i];
    });
    return obj;
  });
}

function appendRowByHeaders(sheetName, rowObj) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  let headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(h => String(h).trim());

  // Tự động thêm cột mới vào dòng 1 nếu sheet cũ chưa có (VD: subject, isActived)
  Object.keys(rowObj).forEach(key => {
    if (!headers.includes(key)) {
      const nextCol = headers.length + 1;
      sheet.getRange(1, nextCol).setValue(key).setFontWeight('bold').setBackground('#d9edf7');
      headers.push(key);
    }
  });

  const row = headers.map(h => (rowObj[h] !== undefined ? rowObj[h] : ''));
  sheet.appendRow(row);
}

function isUserAdmin(username) {
  if (!username) return false;
  const target = String(username).trim().toLowerCase();
  const users = getSheetData('Users');
  const found = users.find(u => String(u.username || '').trim().toLowerCase() === target);
  return !!(found && String(found.role || '').trim().toLowerCase() === 'admin');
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

function parseProblemIds(raw) {
  if (raw === null || raw === undefined || raw === '') return [];
  const str = String(raw).trim();
  if (str.startsWith('[')) {
    try {
      const arr = JSON.parse(str);
      if (Array.isArray(arr)) return arr.map(Number).filter(n => !isNaN(n) && n > 0);
    } catch (e) {}
  }
  return str.split(/[,|;\s]+/).map(x => Number(x.trim())).filter(n => !isNaN(n) && n > 0);
}

// ==================== XÁC THỰC & TẠO TÀI KHOẢN (ADMIN) ====================

function registerUser(data) {
  // Chỉ Admin mới được phép tạo tài khoản đăng ký
  if (!isUserAdmin(data.adminUsername)) {
    return { ok: false, message: 'Chỉ Quản trị viên (Admin) mới có quyền tạo tài khoản!' };
  }

  const username = String(data.username || '').trim();
  const password = String(data.password || '');
  if (!username || !password) return { ok: false, message: 'Tài khoản và mật khẩu không được trống.' };
  if (/[\s!@#$&.*]/.test(username)) return { ok: false, message: 'Tài khoản không được chứa khoảng trắng hoặc ký tự đặc biệt.' };

  const users = getSheetData('Users');
  if (users.some(u => String(u.username).toLowerCase() === username.toLowerCase())) {
    return { ok: false, message: 'Tên tài khoản đã tồn tại.' };
  }

  const newId = users.length > 0 ? Math.max(...users.map(u => Number(u.id) || 0)) + 1 : 1;
  const role = String(data.role || 'user').toLowerCase() === 'admin' ? 'admin' : 'user';

  appendRowByHeaders('Users', {
    id: newId,
    username: username,
    passwordHash: hashPassword(password),
    fullName: String(data.fullName || '').trim(),
    school: String(data.school || '').trim(),
    email: String(data.email || '').trim(),
    role: role,
    createdAt: new Date().toISOString()
  });

  return { ok: true, message: `Đã tạo tài khoản "${username}" (${role === 'admin' ? 'Admin' : 'Sinh viên'}) thành công!` };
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

// ==================== BÀI TẬP, KỲ THI & BẢNG XẾP HẠNG ====================

function getInitialData(username) {
  const adminFlag = isUserAdmin(username);
 const rawProblems = getSheetData('Problems');
  // Sinh viên chỉ thấy bài Hiện (1); Admin thấy tất cả (cả 0 và 1)
  const visibleProblems = adminFlag
    ? rawProblems
    : rawProblems.filter(p => parseIsActived(p.isActived) === 1);
  const submissions = getSheetData('Submissions');

  const acUsersMap = {};
  const userBestMap = {};

  submissions.forEach(sub => {
    const pid = String(sub.problemId);
    const subUser = String(sub.username || '').trim().toLowerCase();

    if (sub.status === 'AC' && subUser) {
      if (!acUsersMap[pid]) acUsersMap[pid] = new Set();
      acUsersMap[pid].add(subUser);
    }

    if (username && subUser === String(username).trim().toLowerCase()) {
      const prev = userBestMap[pid];
      const rank = s => (s === 'AC' ? 3 : s === 'PARTIAL' ? 2 : 1);
      if (!prev || rank(sub.status) > rank(prev)) {
        userBestMap[pid] = sub.status;
      }
    }
  });

  const problemList = visibleProblems.map(p => ({
    id: p.id,
    code: p.code,
    title: p.title,
    difficulty: p.difficulty,
    subject: p.subject || 'Chưa phân môn',
    topic: p.topic,
    mode: p.mode,
    maxScore: p.maxScore,
    timeLimit: p.timeLimit,
    memLimit: p.memLimit,
    author: p.author,
    isActived: Number(p.isActived) === 1 ? 1 : 0,
    acCount: acUsersMap[String(p.id)] ? acUsersMap[String(p.id)].size : 0,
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

  const exams = getSheetData('Exams')
    .filter(ex => Number(ex.isActive) === 1)
    .reverse()
    .map(ex => ({
      id: ex.id,
      title: ex.title,
      durationMinutes: Number(ex.durationMinutes) || 45,
      problemIds: parseProblemIds(ex.problemIds),
      allowRetake: Number(ex.allowRetake) === 1 ? 1 : 0,
      createdBy: ex.createdBy,
      createdAt: ex.createdAt
    }));

  const myAttempts = username
    ? getSheetData('ExamAttempts').filter(a => String(a.username).toLowerCase() === String(username).toLowerCase())
    : [];

  return {
    ok: true,
    problems: problemList.reverse(),
    leaderboard: leaderboard,
    recentSubs: recentSubs,
    exams: exams,
    myAttempts: myAttempts
  };
}
function parseIsActived(val) {
  if (val === '' || val === null || val === undefined) return 1; // Dòng cũ chưa có giá trị -> mặc định Hiện (1)
  return Number(val) === 0 ? 0 : 1;
}

function getProblemDetail(problemId, username) {
  const problems = getSheetData('Problems');
  const prob = problems.find(p => String(p.id) === String(problemId));
  if (!prob) return { ok: false, message: 'Không tìm thấy bài tập (ID: ' + problemId + ').' };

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
  const adminFlag = isUserAdmin(data.username);

  const problems = getSheetData('Problems');
  const newProbId = problems.length > 0 ? Math.max(...problems.map(p => Number(p.id) || 0)) + 1 : 1;

 const requestedActive = (data.isActived === 0 || String(data.isActived).trim() === '0') ? 0 : 1;
  const isActivedVal = adminFlag ? requestedActive : 1;

  appendRowByHeaders('Problems', {
    id: newProbId,
    code: String(data.code || '').trim(),
    title: String(data.title || '').trim(),
    difficulty: data.difficulty || 'Căn bản',
    subject: String(p.subject || '').trim() || 'Chưa phân môn',
    topic: String(data.topic || 'Kỹ thuật lập trình').trim(),
    mode: data.mode || 'oi',
    maxScore: Number(data.maxScore) || 10,
    timeLimit: Number(data.timeLimit) || 1,
    memLimit: Number(data.memLimit) || 256,
    author: data.username,
    contentHtml: data.contentHtml || '',
    isActived: isActivedVal
  });

  const testcases = getSheetData('Testcases');
  let nextTcId = testcases.length > 0 ? Math.max(...testcases.map(t => Number(t.id) || 0)) + 1 : 1;

  (data.testcases || []).forEach(tc => {
    if (tc.expectedOutput !== undefined && String(tc.expectedOutput).trim() !== '') {
      appendRowByHeaders('Testcases', {
        id: nextTcId++,
        problemId: newProbId,
        input: String(tc.input || ''),
        expectedOutput: String(tc.expectedOutput || ''),
        isSample: tc.isSample ? 1 : 0
      });
    }
  });

  return {
    ok: true,
    problemId: newProbId,
    message: isActivedVal === 0 ? 'Đã thêm bài tập ở chế độ ẨN (chỉ dùng trong kỳ thi)!' : 'Thêm bài tập thành công!'
  };
}

function toggleProblemVisibility(data) {
  if (!isUserAdmin(data.username)) {
    return { ok: false, message: 'Chỉ Admin mới có quyền ẩn/hiện bài tập!' };
  }
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Problems');
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const idCol = headers.indexOf('id');
  const activeCol = headers.indexOf('isActived');

  if (idCol === -1 || activeCol === -1) return { ok: false, message: 'Thiếu cột dữ liệu trong sheet Problems.' };

  for (let r = 1; r < values.length; r++) {
    if (String(values[r][idCol]) === String(data.problemId)) {
      const currentVal = Number(values[r][activeCol]) === 1 ? 1 : 0;
      const newVal = currentVal === 1 ? 0 : 1;
      sheet.getRange(r + 1, activeCol + 1).setValue(newVal);
      return {
        ok: true,
        isActived: newVal,
        message: newVal === 1 ? 'Đã HIỆN bài tập công khai!' : 'Đã ẨN bài tập khỏi danh sách công khai!'
      };
    }
  }
  return { ok: false, message: 'Không tìm thấy bài tập cần cập nhật.' };
}

// ==================== QUẢN LÝ KỲ THI (ADMIN) ====================

function createExam(data) {
  if (!isUserAdmin(data.username)) {
    return { ok: false, message: 'Chỉ Admin mới có quyền tạo kỳ thi!' };
  }

  const title = String(data.title || '').trim();
  const duration = Number(data.durationMinutes) || 45;
  const probIds = (data.problemIds || []).map(Number).filter(n => !isNaN(n) && n > 0);
  const allowRetake = Number(data.allowRetake) === 1 ? 1 : 0;

  if (!title) return { ok: false, message: 'Vui lòng nhập tên kỳ thi.' };
  if (probIds.length === 0) return { ok: false, message: 'Vui lòng chọn ít nhất 1 bài tập cho kỳ thi.' };

  const exams = getSheetData('Exams');
  const newId = exams.length > 0 ? Math.max(...exams.map(e => Number(e.id) || 0)) + 1 : 1;

  appendRowByHeaders('Exams', {
    id: newId,
    title: title,
    durationMinutes: duration,
    problemIds: JSON.stringify(probIds),
    allowRetake: allowRetake,
    createdBy: data.username,
    isActive: 1,
    createdAt: new Date().toLocaleString('vi-VN')
  });

  return { ok: true, examId: newId, message: 'Tạo kỳ thi thành công!' };
}

function finishExamAttempt(data) {
  if (!data.username) return { ok: false, message: 'Thiếu thông tin người thi.' };
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('ExamAttempts');
  const nextId = sheet.getLastRow();
  const now = new Date().toLocaleString('vi-VN');

  appendRowByHeaders('ExamAttempts', {
    id: nextId,
    examId: data.examId,
    username: data.username,
    totalScore: Number(data.totalScore) || 0,
    reason: String(data.reason || 'Nộp bài chủ động'),
    finishedAt: now
  });

  return { ok: true, message: 'Đã ghi nhận kết quả kỳ thi!' };
}

// ==================== THỰC THI & CHẤM BÀI ỔN ĐỊNH ====================

function isTransientServerError(text) {
  const s = String(text || '').toLowerCase();
  return (
    s.includes('oci runtime error') ||
    s.includes('resource temporarily unavailable') ||
    s.includes('crun:') ||
    s.includes('internal error') ||
    (s.includes('box') && s.includes('failed'))
  );
}

function runJudge0Once(cfg, code, stdin, timeLimit) {
  const res = UrlFetchApp.fetch(JUDGE0_API, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({
      source_code: code,
      language_id: cfg.judge0Id,
      stdin: String(stdin || ''),
      cpu_time_limit: Number(timeLimit) || 2.0
    }),
    muteHttpExceptions: true
  });

  const httpCode = res.getResponseCode();
  if (httpCode !== 200 && httpCode !== 201) {
    throw new Error('Judge0 HTTP ' + httpCode);
  }

  const data = JSON.parse(res.getContentText());
  const stId = data.status ? data.status.id : 3;
  const compileOut = data.compile_output || '';
  const stderr = data.stderr || data.message || '';

  if (stId === 13 || isTransientServerError(compileOut) || isTransientServerError(stderr)) {
    throw new Error('Judge0 quá tải tạm thời: ' + (compileOut || stderr || 'Internal Error'));
  }

  if (stId === 6) return { type: 'CE', stdout: '', stderr: compileOut || 'Lỗi biên dịch!' };
  if (stId === 5) return { type: 'TLE', stdout: data.stdout || '', stderr: '' };
  if (stId !== 3) return { type: 'RE', stdout: data.stdout || '', stderr: stderr || 'Runtime Error' };
  return { type: 'OK', stdout: data.stdout || '', stderr: '' };
}

function runWandboxOnce(cfg, code, stdin) {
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
    throw new Error('Wandbox HTTP ' + wbRes.getResponseCode());
  }

  const wb = JSON.parse(wbRes.getContentText());
  const exitCode = Number(wb.status || 0);

  if (exitCode !== 0 && wb.compiler_error && !wb.program_output && !wb.program_error) {
    return { type: 'CE', stdout: '', stderr: wb.compiler_error };
  }
  if (wb.signal) return { type: 'TLE', stdout: wb.program_output || '', stderr: '' };
  if (exitCode !== 0) return { type: 'RE', stdout: wb.program_output || '', stderr: wb.program_error || ('Exit code: ' + exitCode) };
  return { type: 'OK', stdout: wb.program_output || '', stderr: '' };
}

function executeCodeReliable(langKey, code, stdin, timeLimit) {
  const cfg = LANG_MAP[langKey] || LANG_MAP['C++'];

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      return runJudge0Once(cfg, code, stdin, timeLimit);
    } catch (e) {
      if (attempt < 2) Utilities.sleep(400);
    }
  }
  return runWandboxOnce(cfg, code, stdin);
}

function runCustomCode(language, code, customInput) {
  try {
    const r = executeCodeReliable(language, code, customInput, 2.0);
    if (r.type === 'CE') return { ok: true, status: 'CE', output: '', log: r.stderr };
    if (r.type === 'TLE') return { ok: true, status: 'TLE', output: r.stdout, log: 'Time Limit Exceeded (Quá thời gian chạy).' };
    if (r.type === 'RE') return { ok: true, status: 'RE', output: r.stdout, log: r.stderr };
    return { ok: true, status: 'OK', output: r.stdout, log: 'Chạy thử thành công!' };
  } catch (err) {
    return { ok: false, status: 'ERR', output: '', log: 'Máy chủ biên dịch đang bận: ' + err.message };
  }
}

function submitAndGrade(payload) {
  if (!payload.username) return { ok: false, status: 'NO_AUTH', message: 'Bạn chưa đăng nhập!' };

  const problems = getSheetData('Problems');
  const prob = problems.find(p => String(p.id) === String(payload.problemId));
  if (!prob) return { ok: false, message: 'Không tìm thấy bài tập.' };

  const testcases = getSheetData('Testcases').filter(t => String(t.problemId) === String(payload.problemId));
  if (testcases.length === 0) return { ok: false, message: 'Bài tập này chưa có testcase nào.' };

  const timeLimit = Number(prob.timeLimit) || 2.0;
  let passed = 0;
  let logs = [];
  let finalStatus = 'AC';

  for (let i = 0; i < testcases.length; i++) {
    const tc = testcases[i];
    let r;
    try {
      r = executeCodeReliable(payload.language, payload.code, tc.input, timeLimit);
    } catch (err) {
      logs.push(`Test #${i + 1}: Lỗi máy chủ biên dịch (${err.message})`);
      if (finalStatus === 'AC') finalStatus = 'RE';
      continue;
    }

    if (r.type === 'CE') {
      finalStatus = 'CE';
      logs = ['=== LỖI BIÊN DỊCH (Compile Error) ===\n' + r.stderr];
      break;
    } else if (r.type === 'TLE') {
      logs.push(`Test #${i + 1}: TLE (Quá thời gian)`);
      if (finalStatus === 'AC') finalStatus = 'TLE';
    } else if (r.type === 'RE') {
      logs.push(`Test #${i + 1}: RE (Lỗi thực thi) - ${r.stderr}`);
      if (finalStatus === 'AC') finalStatus = 'RE';
    } else {
      const actual = normalizeOutput(r.stdout);
      const expected = normalizeOutput(tc.expectedOutput);
      if (actual === expected) {
        passed++;
        logs.push(`Test #${i + 1}: ĐÚNG (AC)`);
      } else {
        logs.push(`Test #${i + 1}: SAI (WA)`);
        if (finalStatus === 'AC') finalStatus = 'WA';
      }
    }

    if (i < testcases.length - 1) Utilities.sleep(150);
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

  appendRowByHeaders('Submissions', {
    id: nextSubId,
    username: payload.username,
    problemId: prob.id,
    problemCode: prob.code,
    language: payload.language,
    code: payload.code,
    status: finalStatus,
    score: score,
    passedTests: passed,
    totalTests: testcases.length,
    detailLog: detailLog,
    createdAt: new Date().toLocaleString('vi-VN')
  });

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

  appendRowByHeaders('Comments', {
    id: nextId,
    problemId: problemId,
    username: username,
    content: text,
    createdAt: now
  });

  return { ok: true, comment: { id: nextId, problemId: problemId, username: username, content: text, createdAt: now } };
}