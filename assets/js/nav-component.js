(function () {
    const navItems = [
        { label: '首页', href: 'index.html', en: 'Home' },
        { label: '关于', href: 'about.html', en: 'About' },
        { label: '项目', href: 'projects.html', en: 'Works' },
        { label: '文章', href: 'posts.html', en: 'Journal' }
    ];

    function normalizePath(value) {
        return String(value || '').replace(/^\/+|\/+$/g, '').replace(/\\/g, '/');
    }

    function getCurrentPage() {
        const pathname = normalizePath(window.location.pathname || '');
        if (!pathname || pathname.endsWith('/')) {
            return 'index.html';
        }

        const segments = pathname.split('/').filter(Boolean);
        const lastSegment = segments[segments.length - 1] || 'index.html';

        return lastSegment.includes('.') ? lastSegment : 'index.html';
    }

    function getActiveHref() {
        const bodySection = document.body && document.body.dataset && document.body.dataset.section;
        const currentPage = getCurrentPage();

        if (bodySection) {
            const sectionMatch = navItems.find((item) => normalizePath(item.href) === bodySection);
            if (sectionMatch) return sectionMatch.href;
        }

        const exactMatch = navItems.find((item) => normalizePath(item.href) === currentPage);
        if (exactMatch) return exactMatch.href;

        if (currentPage === 'index.html') {
            return 'index.html';
        }

        return null;
    }

    function isPostDetailPage() {
        const pathname = normalizePath(window.location.pathname || '');
        const last = pathname.split('/').filter(Boolean).pop() || 'index.html';
        if (last !== 'post.html') return false;
        try {
            return !!(window.location.search && new URLSearchParams(window.location.search).get('file'));
        } catch (error) {
            return false;
        }
    }

    function renderHeader() {
        const mountPoint = document.querySelector('[data-site-nav]');
        if (!mountPoint) return;

        const activeHref = getActiveHref();
        const postPage = isPostDetailPage();

        mountPoint.innerHTML = `
            <header class="site-header">
                <nav class="nav" aria-label="主导航">
                    <a class="brand" href="index.html" aria-label="Daming 首页">
                        <span class="brand__mark" aria-hidden="true">D</span>
                        <span class="brand__text">
                            <span class="brand__name">DAMING</span>
                            <span class="brand__sub">Archive / 2026</span>
                        </span>
                    </a>
                    <div class="nav-main">
                        <div class="nav-links">
                            ${navItems.map((item) => {
                                const isActive = item.href === activeHref;
                                return `<a href="${item.href}"${isActive ? ' class="active" aria-current="page"' : ''}><span class="nav-link__zh">${item.label}</span><span class="nav-link__en">${item.en}</span></a>`;
                            }).join('')}
                            <div class="nav-indicator" aria-hidden="true"></div>
                        </div>
                        <span class="nav-reading-title"></span>
                    </div>
                    <div class="nav-tools">
                        <div class="bg-selector" hidden aria-label="背景样式">
                            <button class="bg-btn" type="button" data-bg="paper" aria-label="纸张纹理背景" aria-pressed="false" title="纸张"></button>
                            <button class="bg-btn" type="button" data-bg="gradient" aria-label="渐变光晕背景" aria-pressed="false" title="渐变"></button>
                            <button class="bg-btn" type="button" data-bg="clean" aria-label="极简纯色背景" aria-pressed="false" title="纯色"></button>
                        </div>
                        <button class="top-btn${postPage ? ' post-back-btn' : ''}" type="button" aria-label="${postPage ? '返回文章列表' : '回到顶部'}"${postPage ? ' data-back-url="posts.html"' : ''}>
                            <svg class="top-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M12 19V5"></path>
                                <polyline points="5 12 12 5 19 12"></polyline>
                            </svg>
                        </button>
                        <button class="theme-toggle" type="button" aria-label="切换主题" aria-pressed="false" title="切换主题">
                            <span class="theme-toggle__track" aria-hidden="true">
                                <span class="theme-toggle__thumb">
                                    <svg class="theme-toggle__glyph theme-toggle__glyph--sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                                        <circle cx="12" cy="12" r="4.2"></circle>
                                        <path d="M12 2.4v2.2M12 19.4v2.2M2.4 12h2.2M19.4 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"></path>
                                    </svg>
                                    <svg class="theme-toggle__glyph theme-toggle__glyph--moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                        <path d="M20.4 14.6A8.5 8.5 0 0 1 9.4 3.6a8.5 8.5 0 1 0 11 11z"></path>
                                    </svg>
                                </span>
                            </span>
                        </button>
                    </div>
                </nav>
            </header>
        `;
    }

    renderHeader();
})();
