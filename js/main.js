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
const tabs = [...products.querySelectorAll('.switcher a')];
const productBar = products.querySelector('.product-bar');
const legacyAnchors = new Map([
    ['tasks', 'wiseagentharness'],
    ['review', 'wisecoach'],
    ['documents', 'fintaxoneai'],
    ['consulting', 'ai-consulting'],
    ['ai-transformation', 'ai-consulting'],
    ['testimonials', 'customer-cases']
]);
const desktopRotation = matchMedia('(min-width: 761px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let manual = false;
let visible = false;
let timer;

function selectProduct(link) {
    for (const tab of tabs) {
        const active = tab === link;
        tab.setAttribute('aria-current', active);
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
        const index = tabs.findIndex(tab => tab.matches('[aria-current=true]'));
        selectProduct(tabs[(index + 1) % tabs.length]);
        scheduleRotation();
    }, 15000);
}

function syncProduct() {
    const url = new URL(location.href);
    const hash = url.hash.slice(1);
    const product = url.searchParams.get('product');
    const fromQuery = product && (!hash || hash === 'products');
    const requested = fromQuery ? product : hash;
    const target = legacyAnchors.get(requested) || requested;
    const tab = tabs.find(link => link.hash === '#' + target);

    manual = Boolean(tab);
    selectProduct(tab || tabs[0]);
    scheduleRotation();

    if (target !== hash && (!fromQuery || tab)) {
        if (fromQuery) url.searchParams.delete('product');
        url.hash = target;
        history.replaceState(history.state, '', url);
        document.getElementById(target).scrollIntoView({ behavior: 'instant' });
    }
}

// Keep the selector visible on deep links, including its taller mobile layout.
function measureProductBar() {
    products.style.setProperty('--product-bar-height', productBar.offsetHeight + 'px');
}
measureProductBar();
new ResizeObserver(measureProductBar).observe(productBar);
window.addEventListener('hashchange', syncProduct);
tabs.forEach(tab => tab.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (tab.hash !== location.hash) history.pushState(null, '', tab.hash);
    syncProduct();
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
syncProduct();
