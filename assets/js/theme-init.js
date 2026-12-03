// assets/js/theme-init.js
// 放在 <head> 里同步执行，避免主题（背景/配色）在首帧闪烁。
// 主题顺序：先套用上次保存的背景（data-bg），再套用配色（data-theme=gold|noir）。
(function () {
    'use strict';

    var root = document.documentElement;
    var BACKGROUNDS = ['paper', 'gradient', 'clean'];

    try {
        var bg = window.localStorage.getItem('site-bg');
        if (BACKGROUNDS.indexOf(bg) !== -1) {
            root.setAttribute('data-bg', bg);
        }
        var theme = window.localStorage.getItem('site-theme');
        if (theme === 'gold' || theme === 'noir') {
            root.setAttribute('data-theme', theme);
        }
    } catch (e) { }
})();
