// =========================================================================
// TRANGWEB/modules/chat.js — KHUNG CHAT CHUNG TRANG THÔNG BÁO (ĐÓNG/MỞ + BÁO TIN MỚI)
// =========================================================================

window.noticeChatPollInterval = null;
window.lastNoticeChatHash = "";
window.isNoticeChatOpen = false;
window.noticeChatLatestList = [];
window.noticeChatUnreadCount = 0;

const NOTICE_CHAT_EMOJIS = [
    '😀','😁','😂','🤣','😊','🥰','😍','😎',
    '🤩','🤔','🤨','😮','😱','😭','😤','🤬',
    '😴','🤯','🥳','🥺','🤡','👻','💀','🫡',
    '👍','👎','👏','🙏','🤝','💪','✌️','👌',
    '❤️','🔥','✨','🎉','💯','✅','❌','⚠️',
    '📚','📝','💻','🧮','📐','📊','🧠','🎓',
    '⏰','📅','📌','📢','🚀','☕','🧋','🍳'
];

function getNoticeChatReadStorageKey() {
    let mssv = (typeof currentUser !== 'undefined' && currentUser && currentUser.mssv)
        ? String(currentUser.mssv).replace(/\./g, '').trim()
        : 'guest';
    return 'notice_chat_last_read_' + mssv;
}

function getNoticeChatMsgKey(item) {
    if (!item) return '';
    return `${String(item.time || '').trim()}|${String(item.mssv || '').replace(/\./g, '').trim()}|${String(item.message || '').slice(0, 80)}`;
}

window.updateNavThongBaoBadge = function() {
    let personalCount = parseInt($('#personalNotificationBadge').attr('data-count') || '0', 10) || 0;
    let chatCount = window.noticeChatUnreadCount || 0;
    let urgentExamCount = window.urgentExam4dCount || 0;
    let total = personalCount + chatCount + urgentExamCount;
    let navBadge = $('#navThongBaoAlertBadge');
    if (!navBadge.length) return;

    if (total > 0) {
        navBadge.text(total > 99 ? '99+' : total).removeClass('d-none');
    } else {
        navBadge.text('0').addClass('d-none');
    }
};

window.updateNoticeChatAlertUI = function(unreadCount) {
    window.noticeChatUnreadCount = unreadCount;
    let btn = $('#btnToggleNoticeChat');
    let icon = $('#noticeChatBtnIcon');
    let badge = $('#noticeChatUnreadBadge');
    let sub = $('#noticeChatSubStatus');

    if (unreadCount > 0 && !window.isNoticeChatOpen) {
        btn.addClass('has-alert');
        icon.addClass('fa-shake');
        badge.text(unreadCount > 9 ? '9+' : unreadCount).removeClass('d-none');
        sub.text(`Có ${unreadCount} tin nhắn mới chưa đọc`);
    } else {
        btn.removeClass('has-alert');
        icon.removeClass('fa-shake');
        badge.text('0').addClass('d-none');
        sub.text(window.isNoticeChatOpen ? 'Đang mở — Nhấn để thu gọn' : 'Nhấn để mở trao đổi chung');
    }
    window.updateNavThongBaoBadge();
};

window.markNoticeChatAsRead = function() {
    let list = window.noticeChatLatestList || [];
    if (list.length > 0) {
        let lastKey = getNoticeChatMsgKey(list[list.length - 1]);
        try { localStorage.setItem(getNoticeChatReadStorageKey(), lastKey); } catch (e) {}
    }
    updateNoticeChatAlertUI(0);
};

function computeNoticeChatUnread(latestTen) {
    if (!Array.isArray(latestTen) || latestTen.length === 0) return 0;

    // Nếu khung chat đang mở -> tự đánh dấu đã đọc
    if (window.isNoticeChatOpen && $('#publicNoticeChatBox').is(':visible')) {
        let lastKey = getNoticeChatMsgKey(latestTen[latestTen.length - 1]);
        try { localStorage.setItem(getNoticeChatReadStorageKey(), lastKey); } catch (e) {}
        return 0;
    }

    let readKey = getNoticeChatReadStorageKey();
    let savedLastRead = null;
    try { savedLastRead = localStorage.getItem(readKey); } catch (e) {}

    // Lần đầu tiên vào bản nâng cấp: lấy tin mới nhất hiện tại làm mốc để tránh báo đỏ tin cũ
    if (!savedLastRead) {
        let lastKey = getNoticeChatMsgKey(latestTen[latestTen.length - 1]);
        try { localStorage.setItem(readKey, lastKey); } catch (e) {}
        return 0;
    }

    let activeMssvClean = (typeof currentUser !== 'undefined' && currentUser && currentUser.mssv)
        ? String(currentUser.mssv).replace(/\./g, '').trim()
        : '';

    let lastReadIdx = -1;
    for (let i = latestTen.length - 1; i >= 0; i--) {
        if (getNoticeChatMsgKey(latestTen[i]) === savedLastRead) {
            lastReadIdx = i;
            break;
        }
    }

    let newMsgs = (lastReadIdx === -1) ? latestTen : latestTen.slice(lastReadIdx + 1);
    return newMsgs.filter(item => {
        let authorClean = String(item.mssv || '').replace(/\./g, '').trim();
        return !activeMssvClean || authorClean !== activeMssvClean;
    }).length;
}

window.toggleNoticePublicChatPanel = function(forceState) {
    let box = $('#publicNoticeChatBox');
    let btn = $('#btnToggleNoticeChat');
    if (!box.length) return;

    let shouldOpen = (typeof forceState === 'boolean') ? forceState : !window.isNoticeChatOpen;
    window.isNoticeChatOpen = shouldOpen;

    if (shouldOpen) {
        btn.addClass('is-open');
        box.stop(true, true).slideDown(220, function() {
            let listEl = $('#noticeChatMessages');
            if (listEl.length && listEl[0]) listEl.scrollTop(listEl[0].scrollHeight);
        });
        markNoticeChatAsRead();
        loadNoticePublicChat(true);
    } else {
        btn.removeClass('is-open');
        $('#noticeEmojiPopup').addClass('d-none');
        box.stop(true, true).slideUp(180);
        updateNoticeChatAlertUI(0);
    }
};

window.initNoticePublicChat = function() {
    window.isNoticeChatOpen = false;
    window.lastNoticeChatHash = "";

    // 1. Đổ danh sách Icon vào popup
    let gridEl = $('#noticeEmojiGrid');
    if (gridEl.length && gridEl.children().length === 0) {
        let emojiHtml = NOTICE_CHAT_EMOJIS.map(em =>
            `<span class="notice-emoji-item" onclick="insertNoticeChatEmoji('${em}')">${em}</span>`
        ).join('');
        gridEl.html(emojiHtml);
    }

    // 2. Khóa ô nhập nếu là Khách
    if (!currentUser || currentUser.isGuest) {
        $('#txtNoticeChatInput').prop('disabled', true).attr('placeholder', 'Vui lòng đăng nhập sinh viên để tham gia chat chung...');
        $('#btnSendNoticeChat, #btnToggleNoticeEmoji').prop('disabled', true);
    }

    // 3. Hiển thị nhanh từ bộ nhớ đệm nếu có
    try {
        let cached = JSON.parse(localStorage.getItem('notice_chat_cache') || '[]');
        if (Array.isArray(cached) && cached.length > 0) {
            window.noticeChatLatestList = cached;
            renderNoticeChatList(cached, true);
            updateNoticeChatAlertUI(computeNoticeChatUnread(cached));
        }
    } catch (e) {}

    // 4. Đảm bảo có từ điển Avatar (window.allUsersMap) rồi mới tải tin nhắn mới nhất
    let loadAvatarMap = new Promise((resolve) => {
        if (window.allUsersMap) {
            resolve();
        } else {
            $.ajax({
                url: SCRIPT_URL + "?action=getAllUsers",
                method: "GET",
                dataType: "json",
                success: function(users) {
                    window.allUsersMap = {};
                    (users || []).forEach(u => {
                        let cleanMssv = String(u.mssv).replace(/\./g, "").trim();
                        window.allUsersMap[u.mssv] = u;
                        window.allUsersMap[cleanMssv] = u;
                    });
                    resolve();
                },
                error: () => resolve()
            });
        }
    });

    loadAvatarMap.then(() => {
        loadNoticePublicChat(true);
    });

    // 5. Quét ngầm mỗi 6 giây (kể cả khi khung chat đang đóng hoặc đang xem tab khác)
    if (window.noticeChatPollInterval) clearInterval(window.noticeChatPollInterval);
    window.noticeChatPollInterval = setInterval(() => {
        if (!document.hidden && currentUser && !currentUser.isGuest) {
            loadNoticePublicChat(false);
        }
    }, 6000);
};

window.toggleNoticeEmojiPopup = function(e) {
    if (e) e.stopPropagation();
    $('#noticeEmojiPopup').toggleClass('d-none');
};

window.insertNoticeChatEmoji = function(emoji) {
    let input = document.getElementById('txtNoticeChatInput');
    if (!input || input.disabled) return;
    let start = input.selectionStart || input.value.length;
    let end = input.selectionEnd || input.value.length;
    input.value = input.value.substring(0, start) + emoji + input.value.substring(end);
    input.selectionStart = input.selectionEnd = start + emoji.length;
    input.focus();
};

$(document).on('click', function(e) {
    if (!$(e.target).closest('#noticeEmojiPopup, #btnToggleNoticeEmoji').length) {
        $('#noticeEmojiPopup').addClass('d-none');
    }
});

function escapeNoticeChatHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatNoticeChatTime(rawTime) {
    let str = String(rawTime || '').trim();
    let m = str.match(/(\d{1,2})\/(\d{1,2})\/\d{4}\s+(\d{1,2}:\d{2}:\d{2})/);
    if (m) return `[${m[3]} ${m[1]}/${m[2]}]`;
    return str ? `[${str}]` : '';
}

function renderNoticeChatList(latestTen, forceScroll) {
    let box = $('#noticeChatMessages');
    if (!box.length) return;

    if (!Array.isArray(latestTen) || latestTen.length === 0) {
        box.html('<div class="text-center text-muted small py-4"><i class="fa-regular fa-comments fs-4 d-block mb-1 opacity-50"></i>Chưa có tin nhắn nào. Hãy gửi lời chào đầu tiên nhé!</div>');
        return;
    }

    let activeMssvClean = (currentUser && currentUser.mssv) ? String(currentUser.mssv).replace(/\./g, "").trim() : "";
    let isSysAdmin = (activeMssvClean === "5101108008");
    const avatarColors = ['#0f4c81', '#10b981', '#e61d4a', '#f59e0b', '#8b5cf6', '#0ea5e9'];

    let html = '';
    latestTen.forEach(item => {
        let rawMssv = String(item.mssv || '').trim();
        let cleanMssv = rawMssv.replace(/\./g, "").trim();
        let isAuthorAdmin = (cleanMssv === "5101108008");
        let isMine = (activeMssvClean !== "" && activeMssvClean === cleanMssv);

        let shortName = item.name ? getNaturalShortName(item.name) : rawMssv;
        let displayAuthor = isAuthorAdmin
            ? `${shortName} <span class="badge bg-danger ms-1" style="font-size: 9.5px;">Admin</span>`
            : `${escapeNoticeChatHtml(shortName)}${isMine ? ' <span class="text-success small">(Bạn)</span>' : ''}`;

        let userObj = window.allUsersMap ? (window.allUsersMap[rawMssv] || window.allUsersMap[cleanMssv]) : null;
        let avatarUrl = (userObj && userObj.avatar) ? String(userObj.avatar).trim() : (isMine && currentUser.avatar ? currentUser.avatar : '');
        let avatarHtml = '';

        if (avatarUrl) {
            if (avatarUrl.includes("drive.google.com/file/d/")) {
                let mId = avatarUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
                if (mId && mId[1]) avatarUrl = `https://drive.google.com/thumbnail?id=${mId[1]}&sz=w100`;
            }
            avatarHtml = `<img src="${avatarUrl}" class="notice-chat-avatar" alt="avt">`;
        } else {
            let firstChar = (shortName || 'S').charAt(0).toUpperCase();
            let bg = avatarColors[firstChar.charCodeAt(0) % avatarColors.length];
            avatarHtml = `<span class="notice-chat-avatar" style="background-color: ${bg}; border: none;">${firstChar}</span>`;
        }

        let editBtn = (isMine && item.rowIndex)
            ? `<button type="button" class="notice-chat-edit-btn" onclick="startEditNoticeChat(${item.rowIndex}, this)" data-msg="${escapeNoticeChatHtml(item.message)}" title="Chỉnh sửa tin nhắn"><i class="fa-solid fa-pen"></i></button>`
            : '';

        let delBtn = ((isMine || isSysAdmin) && item.rowIndex)
            ? `<button type="button" class="notice-chat-del-btn" onclick="deleteNoticePublicChat(${item.rowIndex})" title="Xóa tin nhắn"><i class="fa-solid fa-trash-can"></i></button>`
            : '';

        let actionBtns = (editBtn || delBtn) ? `<div class="notice-chat-actions">${editBtn}${delBtn}</div>` : '';

        html += `
        <div class="notice-chat-row">
            <span class="notice-chat-time">${formatNoticeChatTime(item.time)}</span>
            ${avatarHtml}
            <div class="notice-chat-content-wrap">
                <span class="notice-chat-author ${isAuthorAdmin ? 'is-admin' : ''}">${displayAuthor}:</span>
                <span class="notice-chat-msg">${formatNoticeChatMessage(item.message)}</span>
            </div>
            ${actionBtns}
        </div>`;
    });

    box.html(html);
    if (typeof applyKaTeX === 'function') applyKaTeX('noticeChatMessages');
    if (forceScroll || window.isNoticeChatOpen) {
        box.scrollTop(box[0].scrollHeight);
    }
}

window.loadNoticePublicChat = function(forceScroll) {
    $.ajax({
        url: SCRIPT_URL + "?action=getChatMessages&_=" + Date.now(),
        method: "GET",
        dataType: "json",
        success: function(data) {
            if (!Array.isArray(data)) return;

            let latestTen = data.slice(-10);
            window.noticeChatLatestList = latestTen;
            try { localStorage.setItem('notice_chat_cache', JSON.stringify(latestTen)); } catch (e) {}

            let unreadCount = computeNoticeChatUnread(latestTen);
            updateNoticeChatAlertUI(unreadCount);

            let newHash = JSON.stringify(latestTen);
            if (!forceScroll && newHash === window.lastNoticeChatHash) return;
            window.lastNoticeChatHash = newHash;

            renderNoticeChatList(latestTen, forceScroll);
        }
    });
};

window.editingNoticeChatRowIndex = null;

window.startEditNoticeChat = function(rowIndex, btnEl) {
    let rawMsg = $(btnEl).attr('data-msg') || '';
    let decodedMsg = $('<textarea/>').html(rawMsg).text();

    window.editingNoticeChatRowIndex = rowIndex;
    $('#txtNoticeChatInput').val(decodedMsg).focus();
    $('#btnSendNoticeChat')
        .html('<i class="fa-solid fa-check me-1"></i> Lưu sửa')
        .css('background-color', '#f59e0b');

    if ($('#btnCancelEditNoticeChat').length === 0) {
        $('#btnSendNoticeChat').after(`
            <button type="button" id="btnCancelEditNoticeChat" class="btn btn-light border fw-bold px-2 flex-shrink-0"
                    style="border-radius: 8px; height: 38px;" onclick="cancelEditNoticeChat()" title="Hủy chỉnh sửa">
                <i class="fa-solid fa-xmark text-danger"></i>
            </button>
        `);
    }
};

window.cancelEditNoticeChat = function() {
    window.editingNoticeChatRowIndex = null;
    $('#txtNoticeChatInput').val('');
    $('#btnSendNoticeChat')
        .html('<i class="fa-solid fa-paper-plane me-1"></i> Gửi')
        .css('background-color', '#0f4c81');
    $('#btnCancelEditNoticeChat').remove();
};

window.sendNoticePublicChat = function() {
    if (!currentUser || currentUser.isGuest) {
        alert("Vui lòng đăng nhập để gửi tin nhắn!");
        return;
    }

    let input = $('#txtNoticeChatInput');
    let msg = input.val().trim();
    if (!msg) return;

    if (window.editingNoticeChatRowIndex !== null) {
        let targetRow = window.editingNoticeChatRowIndex;
        cancelEditNoticeChat();
        $('#noticeEmojiPopup').addClass('d-none');

        postToGAS({
            action: "editChatMessage",
            rowIndex: targetRow,
            mssv: currentUser.mssv,
            newMessage: msg
        }, function() {
            loadNoticePublicChat(true);
        }, function() {
            alert("Lỗi kết nối máy chủ, không thể cập nhật tin nhắn!");
        });
        return;
    }

    let btn = $('#btnSendNoticeChat');
    let oldHtml = btn.html();
    btn.prop('disabled', true).html('<i class="fa-solid fa-spinner fa-spin"></i>');
    input.prop('disabled', true);
    $('#noticeEmojiPopup').addClass('d-none');

    postToGAS({
        action: "sendChat",
        mssv: currentUser.mssv,
        name: currentUser.name || currentUser.mssv,
        message: msg
    }, function() {
        input.val('').prop('disabled', false).focus();
        btn.prop('disabled', false).html(oldHtml);
        loadNoticePublicChat(true);
    }, function() {
        alert("Lỗi kết nối máy chủ, không thể gửi tin nhắn!");
        input.prop('disabled', false);
        btn.prop('disabled', false).html(oldHtml);
    });
};

window.deleteNoticePublicChat = function(rowIndex) {
    if (!confirm("Bạn muốn xóa tin nhắn này?")) return;
    postToGAS({
        action: "deleteChatMessage",
        rowIndex: rowIndex,
        mssv: currentUser.mssv
    }, function() {
        loadNoticePublicChat(true);
    }, function() {
        alert("Lỗi kết nối máy chủ!");
    });
};

function formatNoticeChatMessage(rawText) {
    if (!rawText) return "";
    let text = String(rawText).trim();

    if (/<[a-z][\s\S]*>/i.test(text)) {
        let iframeDoc = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  body { margin: 0; padding: 2px 0; font-family: 'Inter', sans-serif; font-size: 14px; color: #1e293b; background: transparent; white-space: nowrap; overflow: hidden; }
</style>
</head>
<body>${text}</body>
</html>`;
        let safeSrcdoc = iframeDoc.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
        return `<iframe sandbox="allow-scripts" scrolling="no" srcdoc="${safeSrcdoc}" style="display: inline-block; vertical-align: middle; width: 420px; max-width: 100%; height: 28px; border: none; background: transparent; overflow: hidden;"></iframe>`;
    }

    let safeText = $('<div>').text(text).html();
    return safeText.replace(/(https?:\/\/[^\s<]+)/gi, function(url) {
        let cleanUrl = url.replace(/[.,;!?]+$/, '');
        let trailing = url.slice(cleanUrl.length);
        return `<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer" style="color: #0284c7; text-decoration: underline; font-weight: 600;">${cleanUrl}</a>${trailing}`;
    });
}