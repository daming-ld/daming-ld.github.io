// assets/js/theme.js
// 主题系统：
//   - 配色主题：data-theme="gold"（暖金姜黄）/ "noir"（神秘黑紫），存于 localStorage['site-theme']
//   - 背景：data-bg="paper|gradient|clean"，存放在 localStorage['site-bg']
// 首帧预置由 assets/js/theme-init.js 在 <head> 中同步完成。
(function () {
    'use strict';

    var THEME_STORAGE_KEY = 'site-theme';
    var BG_STORAGE_KEY = 'site-bg';
    var THEMES = ['gold', 'noir'];
    var THEME_LABELS = { gold: '暖金', noir: '黑紫' };
    var BG_OPTIONS = ['paper', 'gradient', 'clean'];
    var DEFAULT_THEME = 'gold';
    var DEFAULT_BG = 'paper';

    var root = document.documentElement;

    function readStorage(key) {
        try {
            return window.localStorage.getItem(key);
        } catch (e) {
            return null;
        }
    }

    function writeStorage(key, value) {
        try {
            if (value === null) window.localStorage.removeItem(key);
            else window.localStorage.setItem(key, value);
        } catch (e) { }
    }

    function getTheme() {
        var v = readStorage(THEME_STORAGE_KEY);
        return THEMES.indexOf(v) !== -1 ? v : DEFAULT_THEME;
    }

    function getBg() {
        var v = readStorage(BG_STORAGE_KEY);
        return BG_OPTIONS.indexOf(v) !== -1 ? v : DEFAULT_BG;
    }

    function syncThemeToggle(theme) {
        var nextLabel = THEME_LABELS[theme === 'gold' ? 'noir' : 'gold'];
        document.querySelectorAll('.theme-toggle').forEach(function (btn) {
            btn.setAttribute('aria-pressed', theme === 'noir' ? 'true' : 'false');
            btn.setAttribute('aria-label', '切换为' + nextLabel + '主题');
            btn.setAttribute('title', '切换到' + nextLabel + '主题');
            btn.setAttribute('data-theme-state', theme);
        });
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            meta.setAttribute('content', theme === 'noir' ? '#0B0712' : '#FBF4E4');
        }
    }

    function applyTheme(theme, options) {
        var next = THEMES.indexOf(theme) !== -1 ? theme : DEFAULT_THEME;
        root.setAttribute('data-theme', next);
        if (!options || options.persist !== false) {
            writeStorage(THEME_STORAGE_KEY, next);
        }
        syncThemeToggle(next);
        window.dispatchEvent(new CustomEvent('site-theme-change', {
            detail: { theme: next }
        }));
        return next;
    }

    function toggleTheme() {
        return applyTheme(getTheme() === 'noir' ? 'gold' : 'noir');
    }

    function applyBg(bg) {
        var next = BG_OPTIONS.indexOf(bg) !== -1 ? bg : DEFAULT_BG;
        root.setAttribute('data-bg', next);
        writeStorage(BG_STORAGE_KEY, next);
        document.querySelectorAll('.bg-btn').forEach(function (btn) {
            var active = btn.dataset.bg === next;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        window.dispatchEvent(new CustomEvent('site-bg-change', {
            detail: { bg: next }
        }));
        return next;
    }

    function bindControls() {
        document.addEventListener('click', function (event) {
            var toggle = event.target.closest('.theme-toggle');
            if (toggle) {
                event.preventDefault();
                toggleTheme();
                return;
            }

            var bgBtn = event.target.closest('.bg-btn');
            if (bgBtn) {
                applyBg(bgBtn.dataset.bg);
            }
        });

        document.querySelectorAll('.bg-selector').forEach(function (selector) {
            selector.hidden = false;
        });
    }

    function init() {
        bindControls();
        applyTheme(getTheme());
        applyBg(getBg());

        window.theme = {
            get: getTheme,
            set: applyTheme,
            toggle: toggleTheme,
            bg: {
                get: getBg,
                set: applyBg
            }
        };
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
