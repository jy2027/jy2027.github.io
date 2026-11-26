/* ==========================================================================
   James Young Portfolio — Scroll Section Emphasis & Active Nav Tracking
   ========================================================================== */

(function () {
    'use strict';

    const progressBar = document.getElementById('scroll-progress-bar');
    const sections = Array.from(document.querySelectorAll('.doc-section'));
    const navLinks = Array.from(document.querySelectorAll('.sticky-bar__link[href^="#"]'));

    // 1. Reveal sections cleanly as they enter the viewport
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-revealed');
                    }
                });
            },
            { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
        );
        sections.forEach((sec) => revealObserver.observe(sec));
    } else {
        sections.forEach((sec) => sec.classList.add('is-revealed'));
    }

    // 2. Scroll-driven progress bar and section pop-out focus
    let ticking = false;

    function updateOnScroll() {
        ticking = false;
        const scrollY = window.scrollY;
        const viewportH = window.innerHeight;
        const maxScroll = document.documentElement.scrollHeight - viewportH;

        // Top progress hairline
        if (progressBar) {
            const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollY / maxScroll) * 100)) : 0;
            progressBar.style.width = `${pct}%`;
        }

        if (sections.length === 0) return;

        // Determine which section sits in the active reading band
        const focusCenter = viewportH * 0.42;
        let closestSection = sections[0];
        let minDistance = Infinity;

        sections.forEach((sec) => {
            const rect = sec.getBoundingClientRect();
            const dist =
                focusCenter >= rect.top && focusCenter <= rect.bottom
                    ? 0
                    : Math.min(Math.abs(rect.top - focusCenter), Math.abs(rect.bottom - focusCenter));

            if (dist < minDistance) {
                minDistance = dist;
                closestSection = sec;
            }
        });

        // If scrolled to the very bottom, emphasize the last section
        const atBottom = maxScroll > 0 && scrollY >= maxScroll - 24;
        if (atBottom) {
            closestSection = sections[sections.length - 1];
        }

        sections.forEach((sec) => {
            sec.classList.toggle('is-focused', sec === closestSection);
        });

        // Sync active section in top bar
        if (closestSection && closestSection.id) {
            navLinks.forEach((link) => {
                link.classList.toggle('is-active', link.getAttribute('href') === `#${closestSection.id}`);
            });
        }
    }

    function requestScrollUpdate() {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(updateOnScroll);
        }
    }

    window.addEventListener('scroll', requestScrollUpdate, { passive: true });
    window.addEventListener('resize', requestScrollUpdate, { passive: true });
    updateOnScroll();
})();
