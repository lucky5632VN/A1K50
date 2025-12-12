/* 
 * theme_settings.js
 * Handles saving, loading, and applying global theme settings (Liquid Glass)
 */

const SVG_FILTER_HTML = `
<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute; overflow:hidden; pointer-events:none;">
    <defs>
        <filter id="glass-distortion" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.008 0.008" numOctaves="2" seed="92" result="noise" />
            <feGaussianBlur in="noise" stdDeviation="2" result="blurred" />
            <feDisplacementMap in="SourceGraphic" in2="blurred" scale="30" xChannelSelector="R" yChannelSelector="G" />
        </filter>
    </defs>
</svg>
`;

function injectSvgFilter() {
    if (!document.getElementById('glass-distortion')) {
        const div = document.createElement('div');
        div.style.display = 'none';
        div.innerHTML = SVG_FILTER_HTML;
        document.body.appendChild(div);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // 0. Inject SVG Filter (Required for Liquid Glass)
    injectSvgFilter();

    // 1. Load Settings on Boot (All Pages)
    loadThemeSettings();
});

// Default Settings
const defaultTheme = {
    speed: 4,
    blur: 15,
    opacity: 0.2,
    glow: 0.3
};

// --- CORE FUNCTIONS ---

// 1. Apply Settings (Updates CSS Variables)
function applyThemeSettings(settings) {
    const root = document.documentElement;

    // Animation Speed
    root.style.setProperty('--liquid-speed', `${settings.speed}s`);

    // Glass Blur (Legacy & New)
    root.style.setProperty('--glass-blur', `${settings.blur}px`);
    root.style.setProperty('--liquid-blur', `blur(${settings.blur}px)`); // Restored for .dashboard-section

    // Opacity (Adjusting base colors)
    root.style.setProperty('--lg-tint-opacity', settings.opacity);

    // --- RESTORED LEGACY VARIABLES (For Dashboard Frames & Backgrounds) ---
    // These are required because existing CSS uses --liquid-border, --liquid-color-1 etc.
    // relying on opacity to change visibility.

    // We recreate the logic: 
    // Opacity creates the alpha channel for these rgba vars.
    root.style.setProperty('--liquid-color-1', `rgba(99, 102, 241, ${settings.opacity})`);
    root.style.setProperty('--liquid-color-2', `rgba(255, 255, 255, ${Math.max(0.02, settings.opacity * 0.25)})`);
    root.style.setProperty('--liquid-color-3', `rgba(168, 85, 247, ${settings.opacity})`);

    // Border needs to be slightly more visible than background
    const borderOpacity = Math.min(1, parseFloat(settings.opacity) + 0.1);
    root.style.setProperty('--liquid-border', `rgba(255, 255, 255, ${borderOpacity})`);
    root.style.setProperty('--liquid-border-bright', `rgba(255, 255, 255, ${Math.min(1, borderOpacity + 0.2)})`);

    root.style.setProperty('--liquid-shadow', `0 8px 32px 0 rgba(0, 0, 0, ${settings.opacity})`);

    // specifically for SVG Filter Scale (Distortion Strength)
    // We can't easily update SVG attributes from CSS vars without JS bridging.
    // So we'll update the filter if it exists.
    const filter = document.querySelector('#glass-distortion feDisplacementMap');
    if (filter) {
        // Map glow/intensity to distortion scale roughly
        const scale = 30 + (settings.glow * 50);
        filter.setAttribute('scale', scale);
    }

    // Glow Intensity (CSS Var)
    root.style.setProperty('--liquid-glow-opacity', settings.glow);
}

// 2. Load from LocalStorage
function loadThemeSettings() {
    const saved = localStorage.getItem('a1k50_theme_settings');
    if (saved) {
        const settings = JSON.parse(saved);
        applyThemeSettings(settings); // Apply to CSS

        // If we are on the Admin Page, update the sliders to match
        if (typeof updateSlidersFromSettings === 'function') {
            updateSlidersFromSettings(settings);
        }
    }
}

// --- ADMIN DASHBOARD FUNCTIONS ---
// These are only called if the elements exist (Admin Page)

function updateThemePreview() {
    const speed = document.getElementById('setting-speed').value;
    const blur = document.getElementById('setting-blur').value;
    const opacity = document.getElementById('setting-opacity').value;
    const glow = document.getElementById('setting-glow').value;

    // Update UI Labels
    document.getElementById('val-speed').innerText = speed + 's';
    document.getElementById('val-blur').innerText = blur + 'px';
    document.getElementById('val-opacity').innerText = opacity;
    document.getElementById('val-glow').innerText = glow;

    // Direct Apply (Preview)
    applyThemeSettings({
        speed,
        blur,
        opacity,
        glow
    });
}

function saveThemeSettings() {
    const settings = {
        speed: document.getElementById('setting-speed').value,
        blur: document.getElementById('setting-blur').value,
        opacity: document.getElementById('setting-opacity').value,
        glow: document.getElementById('setting-glow').value
    };

    localStorage.setItem('a1k50_theme_settings', JSON.stringify(settings));
    alert('Đã lưu cấu hình giao diện thành công!');
}

function resetThemeSettings() {
    if (confirm('Bạn có chắc muốn khôi phục giao diện mặc định?')) {
        applyThemeSettings(defaultTheme);
        updateSlidersFromSettings(defaultTheme);
        saveThemeSettings(); // Persist reset
    }
}

function updateSlidersFromSettings(settings) {
    const ids = ['speed', 'blur', 'opacity', 'glow'];
    ids.forEach(key => {
        const el = document.getElementById(`setting - ${key} `);
        const label = document.getElementById(`val - ${key} `);
        if (el && label && settings[key] !== undefined) {
            el.value = settings[key];
            label.innerText = settings[key] + (key === 'speed' ? 's' : (key === 'blur' ? 'px' : ''));
        }
    });
}
