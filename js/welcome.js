document.addEventListener('DOMContentLoaded', () => {
    // 1. Check if Welcome is Pending
    const isWelcomePending = sessionStorage.getItem('welcomePending');

    if (isWelcomePending === 'true') {
        // Clear flag so it only shows once per login
        sessionStorage.removeItem('welcomePending');

        // Get User Name
        const userName = sessionStorage.getItem('userName') || 'Đồng chí';

        // 2. Launch Effect
        showWelcomeEffect(userName);
    }
});

function showWelcomeEffect(name) {
    // A. Create Overlay Elements
    const overlay = document.createElement('div');
    overlay.id = 'welcome-overlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(15, 23, 42, 0.95);
        z-index: 9999;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.5s ease;
        backdrop-filter: blur(10px);
    `;

    const title = document.createElement('h1');
    title.innerText = `Chào đại ca ${name}! 👋`;
    title.style.cssText = `
        font-family: 'Outfit', sans-serif;
        font-size: 3rem;
        background: linear-gradient(to right, #6366f1, #ec4899);
        -webkit-background-clip: text;
        color: transparent;
        text-align: center;
        margin-bottom: 2rem;
        transform: scale(0.8);
        transition: transform 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    `;

    const subtext = document.createElement('p');
    subtext.innerText = "Chúc một ngày tốt lành nhé!";
    subtext.style.cssText = `
        color: #94a3b8;
        font-size: 1.2rem;
        text-align: center;
    `;

    overlay.appendChild(title);
    overlay.appendChild(subtext);
    document.body.appendChild(overlay);

    // B. Animate In
    requestAnimationFrame(() => {
        overlay.style.opacity = '1';
        title.style.transform = 'scale(1.2)';
    });

    // C. Trigger Fireworks (Confetti)
    // Needs canvas-confetti library to be loaded
    const duration = 3000;
    const end = Date.now() + duration;

    (function frame() {
        confetti({
            particleCount: 5,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ['#6366f1', '#ec4899', '#10b981']
        });
        confetti({
            particleCount: 5,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ['#6366f1', '#ec4899', '#10b981']
        });

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());

    // D. Cleanup
    setTimeout(() => {
        overlay.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(overlay);
        }, 500);
    }, 3500); // 3.5s total display
}
