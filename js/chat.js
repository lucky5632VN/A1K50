// Firebase Configuration
// QUAN TRỌNG: Bạn cần thay thế thông tin bên dưới bằng Config từ Firebase Console của bạn
// 1. Vào https://console.firebase.google.com/
// 2. Tạo Project mới -> Tạo Web App
// 3. Copy config dán vào đây
const firebaseConfig = {
    apiKey: "W2_nGxULjGG-8C3YBx-X4luYYGMgGcemuh0DsrezEgY",
    authDomain: "a1k50.firebaseapp.com",
    databaseURL: "https://a1k50-default-rtdb.firebaseio.com",
    projectId: "a1k50",
    storageBucket: "a1k50.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcdef123456"
};

// Initialize Firebase
let db;
let currentUser = null;
let currentChatPartner = null;
let chatListenerRef = null;

function initChatSystem() {
    try {
        if (!firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
        }
        db = firebase.database();
        console.log("Firebase initialized successfully");

        // Identify Current User
        const sessionUser = sessionStorage.getItem('userName');
        if (sessionUser) {
            currentUser = sessionUser;
            console.log("Chat active as:", currentUser);
        }
    } catch (e) {
        console.error("Firebase init error (check config):", e);
        alert("Lỗi kết nối Chat: Vui lòng cập nhật Config Firebase trong js/chat.js");
    }
}

// Generate a unique ID for the conversation (Alphabetical order ensures A->B and B->A use same ID)
function getConversationId(user1, user2) {
    const list = [user1, user2].sort();
    return `${list[0]}_${list[1]}`.replace(/[^a-zA-Z0-9_]/g, '_'); // Sanitize
}

// Open Chat Window
function openChat(partnerName) {
    if (!currentUser) {
        alert("Vui lòng đăng nhập để chat!");
        return;
    }
    if (currentUser === partnerName) {
        alert("Bạn không thể chat với chính mình (dù đôi khi cũng tốt)!");
        return;
    }

    currentChatPartner = partnerName;
    
    // Update UI
    document.getElementById('chatUserTitle').textContent = partnerName;
    document.getElementById('chatModal').style.display = 'block';
    document.getElementById('chatMessages').innerHTML = '<div class="text-center text-muted small mt-2">Đang tải tin nhắn...</div>';
    
    // Resize avatar if needed or set initials
    // ...

    // Load Messages
    loadMessages(partnerName);
}

function closeChat() {
    document.getElementById('chatModal').style.display = 'none';
    if (chatListenerRef) {
        chatListenerRef.off(); // Detach listener
        chatListenerRef = null;
    }
    currentChatPartner = null;
}

// Send Message
function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const content = input.value.trim();
    if (!content || !currentChatPartner || !currentUser) return;

    const convId = getConversationId(currentUser, currentChatPartner);
    
    const msgData = {
        sender: currentUser,
        content: content,
        timestamp: firebase.database.ServerValue.TIMESTAMP
    };

    // Push to Firebase
    db.ref('chats/' + convId).push(msgData)
        .then(() => {
            input.value = ''; // Clear input
            // Scroll to bottom handled by listener
        })
        .catch(err => {
            console.error("Send error:", err);
            alert("Không gửi được tin nhắn: " + err.message);
        });
}

// Listen for Messages
function loadMessages(partnerName) {
    const convId = getConversationId(currentUser, partnerName);
    const messagesDiv = document.getElementById('chatMessages');
    
    if (chatListenerRef) chatListenerRef.off(); // Clear old listener

    chatListenerRef = db.ref('chats/' + convId).limitToLast(50);
    
    // Clear loading text
    messagesDiv.innerHTML = '';

    chatListenerRef.on('child_added', (snapshot) => {
        const msg = snapshot.val();
        renderMessage(msg);
    });
}

function renderMessage(msg) {
    const messagesDiv = document.getElementById('chatMessages');
    const isMe = msg.sender === currentUser;
    
    const div = document.createElement('div');
    div.className = `message ${isMe ? 'message-active' : ''}`;
    
    div.innerHTML = `
        <div class="message-bubble">
            ${escapeHtml(msg.content)}
        </div>
        <div class="message-meta">${formatTime(msg.timestamp)}</div>
    `;

    messagesDiv.appendChild(div);
    messagesDiv.scrollTop = messagesDiv.scrollHeight; // Auto scroll
}

// Utility
function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function formatTime(timestamp) {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.getHours() + ':' + String(date.getMinutes()).padStart(2, '0');
}

// Bind Events on Load
document.addEventListener('DOMContentLoaded', () => {
    // Init Firebase
    initChatSystem();

    // Bind Enter key
    const chatInput = document.getElementById('chatInput');
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendChatMessage();
        });
    }
    
    // Bind Send Button
    const sendBtn = document.getElementById('btnSendChat');
    if (sendBtn) {
        sendBtn.addEventListener('click', sendChatMessage);
    }
    
    // Close Button
    const closeBtn = document.querySelector('.close-chat');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeChat);
    }
});
