// assets/js/nav.js
(function () {
    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    function normalizePath(path) {
        return path.replace(/^\/|\/$/g, '');
    }

    function updateNavIndicator(targetLink) {
        const indicator = document.querySelector('.site-header .nav .nav-indicator');
        if (!indicator) return;

        if (!targetLink) {
            indicator.style.opacity = '0';
            return;
        }

        const navLinks = targetLink.closest('.nav-links');
        if (!navLinks) return;

        const linkRect = targetLink.getBoundingClientRect();
        const navRect = navLinks.getBoundingClientRect();
        const styles = window.getComputedStyle(navLinks);
        const padTop = Number.parseFloat(styles.paddingTop) || 0;
        const padBottom = Number.parseFloat(styles.paddingBottom) || 0;
        const borderTop = Number.parseFloat(styles.borderTopWidth) || 0;
        const borderBottom = Number.parseFloat(styles.borderBottomWidth) || 0;

        // 行内元素的盒子总是比 offsetHeight 高几像素（行高带来的空隙），
        // 直接用 offsetHeight 才能让胶囊和链接本身严丝合缝地重合。
        const linkHeight = targetLink.offsetHeight || linkRect.height;

        // getBoundingClientRect() 量到的是边框外沿，而 top 定位从内边距框算起，
        // 所以这里统一换算到内边距框坐标。
        const innerHeight = Math.max(0, navRect.height - borderTop - borderBottom - padTop - padBottom);
        const linkOffset = linkRect.top - navRect.top - borderTop - padTop;
        const top = padTop + (linkOffset >= 0 ? linkOffset : Math.max(0, (innerHeight - linkHeight) / 2));

        indicator.style.opacity = '1';
        indicator.style.left = `${linkRect.left - navRect.left}px`;
        indicator.style.width = `${linkRect.width}px`;
        indicator.style.top = `${top}px`;
        indicator.style.height = `${linkHeight}px`;
    }

    // 视口、字体、布局变化后重新对齐胶囊（不用读布局的 API 免得和自身写入打架）
    function bindIndicatorObservers() {
        const header = document.querySelector('.site-header');
        if (!header) return;

        const refresh = () => {
            const activeLink = document.querySelector('.site-header .nav a.active');
            if (activeLink) updateNavIndicator(activeLink);
        };

        let resizeFrame = 0;
        window.addEventListener('resize', () => {
            if (resizeFrame) return;
            resizeFrame = window.requestAnimationFrame(() => {
                resizeFrame = 0;
                refresh();
            });
        }, { passive: true });

        if (typeof ResizeObserver === 'function') {
            const observer = new ResizeObserver(() => refresh());
            const navLinks = header.querySelector('.nav-links');
            if (navLinks) observer.observe(navLinks);
            header.querySelectorAll('.nav a').forEach((link) => observer.observe(link));
        }

        if (document.fonts && typeof document.fonts.addEventListener === 'function') {
            document.fonts.addEventListener('loadingdone', refresh);
        }

        window.addEventListener('load', refresh, { once: true });
    }

    function setActiveNavLink() {
        const currentPath = normalizePath(window.location.pathname);
        const navLinks = document.querySelectorAll('.site-header .nav a');
        const section = document.body?.dataset?.section;

        let activeLink = null;

        navLinks.forEach((link) => {
            link.classList.remove('active');

            const href = link.getAttribute('href');
            if (!href || href.startsWith('http') || href === '#') return;

            const linkPath = normalizePath(href.replace(/^\.\.?\//, ''));

            if ((linkPath === '' || linkPath === 'index.html') && (currentPath === '' || currentPath === 'index.html')) {
                link.classList.add('active');
                activeLink = link;
                return;
            }

            if (linkPath && (currentPath === linkPath || currentPath.startsWith(`${linkPath}/`) || currentPath.startsWith(linkPath))) {
                link.classList.add('active');
                activeLink = link;
            }
        });

        // 如果 URL 匹配不上（如具体文章页），用 data-section 确定选中项
        if (!activeLink && section) {
            navLinks.forEach((link) => {
                const href = link.getAttribute('href');
                if (!href) return;
                const linkPath = normalizePath(href.replace(/^\.\.?\//, ''));
                if (linkPath === section) {
                    link.classList.add('active');
                    activeLink = link;
                }
            });
        }

        updateNavIndicator(activeLink);
    }

    function bindNavClickEvents() {
        const nav = document.querySelector('.site-header .nav');
        const navLinks = document.querySelector('.site-header .nav-links');
        if (!nav) return;

        nav.addEventListener('click', (event) => {
            const link = event.target.closest('a');
            if (!link) return;

            const href = link.getAttribute('href');
            if (!href || href.startsWith('http') || href === '#') return;

            const isActive = link.classList.contains('active');

            nav.querySelectorAll('a').forEach((navLink) => {
                navLink.classList.remove('active');
            });

            link.classList.add('active');
            updateNavIndicator(link);

            if (!isActive) {
                const linkPath = normalizePath(href.replace(/^\.\.?\//, ''));
                const currentPath = normalizePath(window.location.pathname);

                if (linkPath !== currentPath) {
                    event.preventDefault();
                    setTimeout(() => {
                        window.location.href = href;
                    }, 300);
                }
            }
        });

        if (!navLinks) return;

        navLinks.querySelectorAll('a').forEach((link) => {
            link.addEventListener('mouseenter', () => {
                updateNavIndicator(link);
            });
        });

        navLinks.addEventListener('mouseleave', () => {
            const activeLink = document.querySelector('.site-header .nav a.active');
            if (activeLink) updateNavIndicator(activeLink);
        });
    }

    function updateAsideRight() {
        const root = document.documentElement;
        const windowWidth = window.innerWidth;
        const maxWidth = 1260;

        // 计算侧边栏的正确右边距，避免滚动条影响
        const rightValue = Math.max(
            (windowWidth - maxWidth) / 2,
            windowWidth * 0.15 - 30
        );

        root.style.setProperty('--aside-right', `${rightValue}px`);
    }

    function updateAsideHeight() {
        const firstAside = document.querySelector('.sidebar-wrapper .page-aside-card:nth-child(1)');
        const root = document.documentElement;

        if (firstAside) {
            const height = firstAside.offsetHeight;
            root.style.setProperty('--aside-height', `${height}px`);
        }
    }

    let resizeObserver;

    function observeAsideSize() {
        const firstAside = document.querySelector('.sidebar-wrapper .page-aside-card:nth-child(1)');
        if (!firstAside || resizeObserver) return;

        resizeObserver = new ResizeObserver(() => {
            updateAsideHeight();
        });

        resizeObserver.observe(firstAside);
    }

    function bindHeaderScrollMotion() {
        const header = document.querySelector('.site-header');
        if (!header) return;

        const rawTop = window.getComputedStyle(header).top;
        const initialTop = Number.parseFloat(rawTop);
        if (!Number.isFinite(initialTop)) return;

        const root = document.documentElement;
        const mobileMedia = window.matchMedia('(max-width: 720px)');

        let ticking = false;

        function updateHeaderTop() {
            ticking = false;

            const scrollY = window.scrollY || window.pageYOffset || 0;
            const nextTop = mobileMedia.matches ? initialTop : clamp(initialTop - scrollY, 0, initialTop);
            header.style.setProperty('--header-top', `${nextTop}px`);
            root.style.setProperty('--header-current-top', `${nextTop}px`);
            root.style.setProperty('--header-height', `${header.offsetHeight}px`);
        }

        updateHeaderTop();

        window.addEventListener('scroll', () => {
            if (ticking) return;

            ticking = true;
            window.requestAnimationFrame(updateHeaderTop);
        }, { passive: true });

        window.addEventListener('resize', () => {
            updateAsideHeight();
            updateAsideRight();
            const activeLink = document.querySelector('.site-header .nav a.active');
            if (activeLink) updateNavIndicator(activeLink);
        }, { passive: true });

        if (typeof mobileMedia.addEventListener === 'function') {
            mobileMedia.addEventListener('change', updateHeaderTop);
        } else if (typeof mobileMedia.addListener === 'function') {
            mobileMedia.addListener(updateHeaderTop);
        }
    }

    function initNavIndicator() {
        const indicator = document.querySelector('.site-header .nav .nav-indicator');
        if (!indicator) return;

        const activeLink = document.querySelector('.site-header .nav a.active');
        if (activeLink) {
            indicator.style.transition = 'none';
            updateNavIndicator(activeLink);
            indicator.offsetHeight;
            indicator.style.transition = '';
        } else {
            indicator.style.opacity = '0';
        }
    }

    function bindTopBtnScroll() {
        const topBtn = document.querySelector('.top-btn');
        if (!topBtn) return;

        const SCROLL_THRESHOLD = 300;
        let ticking = false;

        function updateTopBtn() {
            ticking = false;
            const isPostPage = topBtn.classList.contains('post-back-btn');
            
            if (isPostPage) {
                // 文章页：滚动超过阈值时切换为回到顶部模式
                const isScrolled = window.scrollY > SCROLL_THRESHOLD;
                topBtn.classList.toggle('top-btn--visible', true); // 文章页始终显示
                topBtn.classList.toggle('top-btn--scrolled', isScrolled);
                topBtn.setAttribute('aria-label', isScrolled ? '回到顶部' : '返回文章列表');
            } else {
                // 非文章页：正常显示/隐藏
                topBtn.classList.toggle('top-btn--visible', window.scrollY > SCROLL_THRESHOLD);
            }
        }

        updateTopBtn();

        window.addEventListener('scroll', () => {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(updateTopBtn);
        }, { passive: true });
    }

    function bindTopBtnClick() {
        const topBtn = document.querySelector('.top-btn');
        if (!topBtn) return;

        topBtn.addEventListener('click', () => {
            const isPostPage = topBtn.classList.contains('post-back-btn');
            const isScrolled = topBtn.classList.contains('top-btn--scrolled');
            
            if (isPostPage && !isScrolled) {
                // 文章页且未滚动：返回文章列表
                const backUrl = topBtn.getAttribute('data-back-url');
                if (backUrl) {
                    window.location.href = backUrl;
                }
            } else {
                // 非文章页或已滚动：回到顶部
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }

    function bindReadingMode() {
        var header = document.querySelector('.site-header');
        var readingTitle = document.querySelector('.nav-reading-title');
        if (!header || !readingTitle) return;

        // 只在文章详情页启用
        var articleTitle = document.querySelector('.post-card .post-header h1');
        if (!articleTitle) return;

        readingTitle.textContent = articleTitle.textContent;

        var SCROLL_THRESHOLD = 300;
        var ticking = false;

        function updateReadingMode() {
            ticking = false;
            var isReading = window.scrollY > SCROLL_THRESHOLD;
            header.classList.toggle('nav-reading', isReading);
        }

        window.addEventListener('scroll', function () {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(updateReadingMode);
        }, { passive: true });
    }

    function initNav() {
        if (document.body?.dataset?.section !== 'posts') {
            try {
                sessionStorage.removeItem('post-list-context');
            } catch (error) {
                // Ignore unavailable session storage.
            }
        }

        setActiveNavLink();
        bindNavClickEvents();
        bindHeaderScrollMotion();
        bindIndicatorObservers();
        bindTopBtnScroll();
        bindTopBtnClick();
        bindReadingMode();
        updateAsideHeight();
        updateAsideRight();
        observeAsideSize();
        initNavIndicator();

        // 延迟再计算一次，确保所有内容都加载完成
        setTimeout(() => {
            updateAsideHeight();
            updateAsideRight();
            const activeLink = document.querySelector('.site-header .nav a.active');
            if (activeLink) updateNavIndicator(activeLink);
        }, 500);

        // 监听 DOM 变化重新计算侧边栏高度
        const observer = new MutationObserver(() => {
            updateAsideHeight();
        });

        const container = document.querySelector('.sidebar-wrapper');
        if (container) {
            observer.observe(container, {
                childList: true,
                subtree: true,
                attributes: true,
                characterData: true
            });
        }

    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initNav, { once: true });
    } else {
        initNav();
    }
})();
