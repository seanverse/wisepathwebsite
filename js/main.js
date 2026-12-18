const toggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#menu');

function closeMenu() {
    toggle.setAttribute('aria-expanded', 'false');
}

toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true');
});

document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) closeMenu();
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        toggle.focus();
    }
});

menu.addEventListener('focusout', event => {
    if (!menu.contains(event.relatedTarget) && event.relatedTarget !== toggle) closeMenu();
});

const products = document.querySelector('#products');
const tabs = [...products.querySelectorAll('.switcher button')];
const desktopRotation = matchMedia('(min-width: 761px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let manual = false;
let visible = false;
let timer;

function selectProduct(button) {
    for (const tab of tabs) {
        const active = tab === button;
        tab.setAttribute('aria-pressed', active);
        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        panel.inert = !active;
        panel.setAttribute('aria-hidden', !active);
    }
}

function scheduleRotation() {
    clearTimeout(timer);
    const enabled = desktopRotation.matches && !manual;
    products.querySelector('.products').setAttribute('aria-live', enabled ? 'off' : 'polite');
    if (!enabled || !visible || document.hidden || products.matches(':hover, :focus-within')) return;
    timer = setTimeout(() => {
        const index = tabs.findIndex(tab => tab.matches('[aria-pressed=true]'));
        selectProduct(tabs[(index + 1) % tabs.length]);
        scheduleRotation();
    }, 15000);
}

tabs.forEach(tab => tab.addEventListener('click', () => {
    manual = true;
    scheduleRotation();
    selectProduct(tab);
}));
products.addEventListener('mouseenter', () => clearTimeout(timer));
products.addEventListener('mouseleave', scheduleRotation);
products.addEventListener('focusin', () => clearTimeout(timer));
products.addEventListener('focusout', () => requestAnimationFrame(scheduleRotation));
desktopRotation.addEventListener('change', scheduleRotation);
document.addEventListener('visibilitychange', scheduleRotation);
new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.7;
    scheduleRotation();
}, { threshold: 0.7 }).observe(products.querySelector('.switcher'));
scheduleRotation();

const product = new URLSearchParams(location.search).get('product');
document.querySelectorAll('[data-product]').forEach(link => {
    const button = document.querySelector(`.product-bar [aria-controls="${link.dataset.product}"]`);
    if (link.dataset.product === product) button.click();
    link.addEventListener('click', () => {
        button.click();
    });
});

document.querySelectorAll('.qr-contact').forEach(contact => {
    const trigger = contact.querySelector('button[aria-controls]');
    const qr = contact.querySelector('.qr-panel');
    let pinned = false;

    function showQR(open, keepOpen = false) {
        pinned = keepOpen;
        qr.hidden = !open;
        trigger.setAttribute('aria-expanded', open);
    }

    trigger.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse' && !pinned && matchMedia('(min-width: 761px) and (min-height: 641px) and (hover: hover)').matches) {
            showQR(true);
        }
    });
    contact.addEventListener('pointerleave', () => {
        if (!pinned) showQR(false);
    });
    trigger.addEventListener('click', () => {
        showQR(!pinned, !pinned);
        if (pinned && qr.getBoundingClientRect().top < 0) qr.scrollIntoView({ block: 'nearest' });
    });
    qr.querySelector('button[aria-label="关闭二维码"]').addEventListener('click', () => {
        showQR(false);
        trigger.focus({ preventScroll: true });
    });
    document.addEventListener('click', event => {
        if (!qr.hidden && !contact.contains(event.target)) showQR(false);
    });
    document.addEventListener('keydown', event => {
        if (!qr.hidden && event.key === 'Escape') {
            showQR(false);
            trigger.focus({ preventScroll: true });
        }
    });
    contact.addEventListener('focusout', event => {
        if (event.relatedTarget && !contact.contains(event.relatedTarget)) showQR(false);
    });
});
