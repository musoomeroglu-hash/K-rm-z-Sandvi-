/* ===================================================
   KIRMIZI SANDVİÇ — Main Application Logic
   =================================================== */

// ========== ELEMENTS ==========
const navTabs = document.querySelectorAll('.nav-tab');
const sections = document.querySelectorAll('.menu-section');
const categoryNav = document.getElementById('category-nav');
const backToTop = document.getElementById('back-to-top');

// ========== SCROLL LOCK ==========
// Prevents IntersectionObserver from fighting with programmatic scroll
let programmaticScroll = false;
let scrollTimer = null;

function lockScroll() {
    programmaticScroll = true;
    clearTimeout(scrollTimer);
    // Unlock after scroll animation finishes (~800ms is safe for smooth scroll)
    scrollTimer = setTimeout(() => {
        programmaticScroll = false;
    }, 900);
}

// ========== TAB TAP → SCROLL TO SECTION ==========
navTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const targetId = tab.dataset.target;
        const target = document.getElementById(targetId);
        if (!target) return;

        // Lock observer immediately
        lockScroll();

        // Update active tab immediately (don't wait for observer)
        navTabs.forEach(t => t.classList.toggle('active', t === tab));

        // Scroll the nav bar to show this tab (instant, not smooth)
        tab.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'center' });

        // Calculate target position
        const navHeight = categoryNav.getBoundingClientRect().height;
        const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight - 12;

        // Scroll to section
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
});

// ========== ACTIVE TAB HIGHLIGHT (IntersectionObserver) ==========
const navObserver = new IntersectionObserver((entries) => {
    // Skip entirely during programmatic scroll
    if (programmaticScroll) return;

    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const id = entry.target.id;
            navTabs.forEach(tab => {
                const isActive = tab.dataset.target === id;
                tab.classList.toggle('active', isActive);
                if (isActive) {
                    // Scroll nav bar to show active tab — INSTANT to avoid fighting
                    tab.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'center' });
                }
            });
        }
    });
}, {
    root: null,
    rootMargin: '-64px 0px -55% 0px',
    threshold: 0
});

sections.forEach(section => navObserver.observe(section));

// ========== NAV SHADOW + BACK TO TOP ==========
window.addEventListener('scroll', () => {
    const y = window.scrollY;
    categoryNav.classList.toggle('scrolled', y > 10);
    backToTop.classList.toggle('visible', y > 400);
}, { passive: true });

backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ========== SCROLL REVEAL ANIMATIONS ==========
function initRevealAnimations() {
    const cards = document.querySelectorAll('.menu-card');

    cards.forEach(card => {
        card.classList.add('reveal-ready');
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const siblings = Array.from(entry.target.parentElement.children);
                const index = siblings.indexOf(entry.target);
                entry.target.style.transitionDelay = `${index * 0.04}s`;
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        root: null,
        rootMargin: '0px 0px -20px 0px',
        threshold: 0.05
    });

    cards.forEach(el => revealObserver.observe(el));
}

requestAnimationFrame(() => {
    requestAnimationFrame(() => {
        initRevealAnimations();
    });
});

// ========== GSAP HERO ANIMATIONS (if loaded) ==========
function initGSAP() {
    if (typeof gsap === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll('.section-hero-img').forEach(img => {
        gsap.fromTo(img,
            { scale: 1.1 },
            {
                scale: 1,
                ease: 'none',
                scrollTrigger: {
                    trigger: img.closest('.section-hero'),
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true
                }
            }
        );
    });

    document.querySelectorAll('.section-title').forEach(title => {
        gsap.fromTo(title,
            { x: -20, opacity: 0 },
            {
                x: 0,
                opacity: 1,
                duration: 0.5,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: title.closest('.section-hero'),
                    start: 'top 85%',
                    once: true
                }
            }
        );
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(initGSAP, 150);
    });
} else {
    setTimeout(initGSAP, 150);
}

// ========== SERVICE WORKER REGISTRATION ==========
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => { });
    });
}
