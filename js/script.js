

document.addEventListener('DOMContentLoaded', () => {


    // Offcanvas & Search Logic
    const offcanvasMenu = document.getElementById('offcanvasMenu');
    const menuBtn = document.querySelector('.menu-btn');

    if (offcanvasMenu && menuBtn) {
        offcanvasMenu.addEventListener('show.bs.offcanvas', () => {
            menuBtn.style.opacity = '0';
            menuBtn.style.pointerEvents = 'none';
        });

        offcanvasMenu.addEventListener('hidden.bs.offcanvas', () => {
            menuBtn.style.opacity = '1';
            menuBtn.style.pointerEvents = 'auto';
        });
    }

    // 3. Typewriter Effect (Robust)
    const sloganElement = document.getElementById('typewriter-text');
    if (sloganElement) {
        // Reset text first
        sloganElement.textContent = "";
        const textToType = "Mãi mãi một gia đình ❤️";
        let typeIndex = 0;

        function typeWriter() {
            if (typeIndex < textToType.length) {
                sloganElement.textContent += textToType.charAt(typeIndex);
                typeIndex++;
                setTimeout(typeWriter, 100);
            }
        }

        // Start typing after 500ms
        setTimeout(typeWriter, 500);
    }

    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    // Only add scroll listener if navbar exists (it might not on admin page)
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('shadow');
                navbar.style.padding = '0.5rem 0';
            } else {
                navbar.classList.remove('shadow');
                navbar.style.padding = '1rem 0';
            }
        });
    }

    // Timeline Scroll Animation
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, observerOptions);

    const timelineItems = document.querySelectorAll('.timeline-item');
    timelineItems.forEach(item => {
        observer.observe(item);
    });

    // Load Notifications from LocalStorage
    loadNotifications();

    // ==========================================
    // LOGIN LOGIC (Included here because script.js is global)
    // ==========================================
    const adminForm = document.getElementById('adminForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const errorMessage = document.getElementById('errorMessage');

    // Viewer Elements
    const viewerForm = document.getElementById('viewerForm');
    const viewerNameInput = document.getElementById('viewerName');
    const viewerErrorMessage = document.getElementById('viewerErrorMessage');

    // Admin Credentials (Simple Base64 Encoding)
    const ADMIN_USER_HASH = 'QTFLNTAtQURNSU4=';
    const ADMIN_PASS_HASH = 'QTFLNTAtQURNSU4=';

    // Viewer Login Logic
    if (viewerForm) {
        viewerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const fullName = viewerNameInput.value.trim();

            // 1. Check LocalStorage (Admin Managed Data)
            const storedMembers = localStorage.getItem('classMembers');
            let isValid = false;

            if (storedMembers) {
                const members = JSON.parse(storedMembers);
                // Check if name acts as "name" property in the object list
                isValid = members.some(m => m.name === fullName);
            }

            // 2. Fallback to constant if LocalStorage is empty (Optional / Legacy)
            if (!isValid && typeof CLASS_MEMBERS !== 'undefined') {
                isValid = CLASS_MEMBERS.includes(fullName);
            }

            if (isValid) {
                sessionStorage.setItem('userRole', 'viewer');
                sessionStorage.setItem('userName', fullName);
                sessionStorage.setItem('isLoggedIn', 'true');
                // Set Welcome Flag
                sessionStorage.setItem('welcomePending', 'true');
                window.location.href = 'index.html';
            } else {
                showError(viewerErrorMessage, 'Tên không chính xác hoặc chưa được Admin thêm vào hệ thống!', '.form-box.login');
            }
        });
    }

    // Admin Login Logic
    if (adminForm) {
        adminForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const user = usernameInput.value.trim();
            const pass = passwordInput.value.trim();

            if (btoa(user) === ADMIN_USER_HASH && btoa(pass) === ADMIN_PASS_HASH) {
                sessionStorage.setItem('userRole', 'admin');
                sessionStorage.setItem('isLoggedIn', 'true');
                // Set Welcome Flag
                sessionStorage.setItem('welcomePending', 'true');
                window.location.href = 'admin.html'; // Admin redirects to dashboard, possibly index later if we merge?
            } else {
                showError(errorMessage, 'Tên đăng nhập hoặc mật khẩu không đúng!', '.form-box.register');
            }
        });
    }

    function showError(element, msg, cardSelector) {
        if (!element) return;
        element.textContent = msg;
        element.classList.add('show');
        shakeCard(cardSelector);
        setTimeout(() => {
            element.classList.remove('show');
        }, 3000);
    }

    function shakeCard(selector) {
        const card = document.querySelector(selector);
        if (card) {
            card.animate([
                { transform: 'translateX(0)' },
                { transform: 'translateX(-10px)' },
                { transform: 'translateX(10px)' },
                { transform: 'translateX(-10px)' },
                { transform: 'translateX(0)' }
            ], {
                duration: 400
            });
        }
    }
});

function loadNotifications() {
    const grid = document.getElementById('notification-grid');
    if (!grid) return; // Only run on index page

    // Get notifications or default data (Sync with Admin defaults)
    const notifications = JSON.parse(localStorage.getItem('classNotifications')) || [
        { id: 1, title: 'Họp lớp đầu năm', content: 'Mọi người nhớ đi họp đầy đủ vào 8h sáng Chủ Nhật.', date: '2025-12-12' },
        { id: 2, title: 'Nộp quỹ lớp', content: 'Hạn chót nộp quỹ lớp là ngày 15/12 nhé.', date: '2025-12-10' }
    ];

    // Sort by date new -> old
    notifications.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (notifications.length === 0) {
        grid.innerHTML = '<div class="col-12 text-center text-muted"><p>Chưa có thông báo nào.</p></div>';
        return;
    }

    grid.innerHTML = '';
    notifications.forEach((notif, index) => {
        // Limit to 3 latest notifications for aesthetics
        if (index >= 3) return;

        const col = document.createElement('div');
        col.className = 'col-md-4 col-sm-6';

        // Format Date
        const dateObj = new Date(notif.date);
        const dateStr = dateObj.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

        col.innerHTML = `
            <div class="notification-card">
                <div class="d-flex justify-content-between align-items-start">
                    <div class="notif-icon"><i class="fas fa-bullhorn"></i></div>
                    <span class="notif-date">${dateStr}</span>
                </div>
                <h3 class="notif-title">${notif.title}</h3>
                <p class="notif-content">${notif.content}</p>
            </div>
        `;
        grid.appendChild(col);
    });
}
