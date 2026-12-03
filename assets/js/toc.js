// assets/js/toc.js
// 文章目录：扫描 .post-content 中的标题，在文章右侧生成目录并跟踪阅读位置。
(function () {
    var CONTENT_SELECTOR = '.post-content';
    var HEADING_SELECTOR = 'h1, h2, h3';
    var TOC_CLASS = 'concept-toc';
    var TOC_BODY_CLASS = TOC_CLASS + '__body';
    var TOC_LINK_CLASS = TOC_CLASS + '__link';
    var TOC_NUM_CLASS = TOC_CLASS + '__num';
    var TOC_TEXT_CLASS = TOC_CLASS + '__text';
    var TOC_EMPTY_CLASS = TOC_CLASS + '__empty';
    var LOCAL_DEBUG = false;

    function debug(stage, headings) {
        if (!LOCAL_DEBUG) return;
        window.__tocDebug = { stage: stage, headings: headings, t: Math.round(performance.now()) };
    }

    function getHeaderOffset() {
        var header = document.querySelector('.site-header');
        return header ? header.offsetHeight + 32 : 96;
    }

    function toSlug(text, index, usedIds) {
        var slug = String(text || '')
            .trim()
            .replace(/\s+/g, '-')
            .replace(/[^\w\u4e00-\u9fa5\-]/g, '')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '');

        if (!slug) slug = 'heading-' + index;

        var candidate = slug;
        var counter = 1;

        while (usedIds.has(candidate) || document.getElementById(candidate)) {
            candidate = slug + '-' + counter;
            counter += 1;
        }

        usedIds.add(candidate);
        return candidate;
    }

    function createSidebar() {
        var article = document.querySelector('.post-card');
        if (!article) return null;

        var aside = document.createElement('aside');
        aside.className = TOC_CLASS + ' glass-card';
        aside.setAttribute('aria-label', '文章目录');

        var eyebrow = document.createElement('p');
        eyebrow.className = TOC_CLASS + '__eyebrow';
        eyebrow.textContent = 'On this page';

        var body = document.createElement('nav');
        body.className = TOC_BODY_CLASS;

        var empty = document.createElement('p');
        empty.className = TOC_EMPTY_CLASS;
        empty.textContent = '本文暂无小标题';

        aside.appendChild(eyebrow);
        aside.appendChild(body);
        aside.appendChild(empty);

        article.insertAdjacentElement('afterend', aside);
        return { aside: aside, body: body };
    }

    function generateTOC() {
        var content = document.querySelector(CONTENT_SELECTOR);
        if (!content) return;

        var article = content.closest('.post-card');
        if (!article) return;

        article.classList.add('post-card--toc');

        var headings = content.querySelectorAll(HEADING_SELECTOR);
        debug('article', headings.length);

        var sidebar = createSidebar();
        if (!sidebar) return;

        var aside = sidebar.aside;
        var body = sidebar.body;
        var usedIds = new Set();
        var counts = {};

        Array.prototype.forEach.call(headings, function (heading, index) {
            if (!heading.id) {
                heading.id = toSlug(heading.textContent, index, usedIds);
            } else {
                usedIds.add(heading.id);
            }
        });

        Array.prototype.forEach.call(headings, function (heading) {
            var level = Math.min(3, Math.max(1, Number(heading.tagName.slice(1)) || 2));
            counts[level] = (counts[level] || 0) + 1;

            var link = document.createElement('a');
            link.href = '#' + heading.id;
            link.className = TOC_LINK_CLASS + ' ' + TOC_LINK_CLASS + '--l' + level;
            link.dataset.targetId = heading.id;

            var num = document.createElement('span');
            num.className = TOC_NUM_CLASS;
            num.textContent = String(counts[level]).padStart(2, '0');
            num.setAttribute('aria-hidden', 'true');

            var text = document.createElement('span');
            text.className = TOC_TEXT_CLASS;
            text.textContent = heading.textContent.trim();

            link.appendChild(num);
            link.appendChild(text);
            body.appendChild(link);
        });

        debug('links', headings.length);

        if (!headings.length) {
            aside.classList.add('is-empty');
            return;
        }

        var links = Array.prototype.slice.call(body.querySelectorAll('.' + TOC_LINK_CLASS));
        var firstId = headings[0] ? headings[0].id : '';
        var ticking = false;

        function setActive(id) {
            links.forEach(function (link) {
                var active = link.dataset.targetId === id;
                link.classList.toggle('is-active', active);
                if (active) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
            });
        }

        function updateActive() {
            ticking = false;
            var activationY = getHeaderOffset() + 12;
            var currentId = firstId;
            Array.prototype.forEach.call(headings, function (heading) {
                if (heading.getBoundingClientRect().top - activationY <= 0) {
                    currentId = heading.id;
                }
            });
            setActive(currentId);
        }

        body.addEventListener('click', function (event) {
            var link = event.target.closest('.' + TOC_LINK_CLASS);
            if (!link) return;
            event.preventDefault();

            var target = document.getElementById(link.dataset.targetId || '');
            if (!target) return;

            var top = target.getBoundingClientRect().top + window.pageYOffset - getHeaderOffset();
            window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
            history.pushState(null, '', '#' + encodeURIComponent(link.dataset.targetId));
            setActive(link.dataset.targetId);
        });

        updateActive();
        window.addEventListener('scroll', function () {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(updateActive);
        }, { passive: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', generateTOC, { once: true });
    } else {
        generateTOC();
    }
})();
