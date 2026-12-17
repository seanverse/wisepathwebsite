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

document.querySelectorAll('.switcher').forEach(group => {
    const buttons = group.querySelectorAll('button');
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            buttons.forEach(option => {
                const selected = option === button;
                option.setAttribute('aria-pressed', selected);
                document.getElementById(option.getAttribute('aria-controls')).setAttribute('aria-hidden', !selected);
            });
        });
    });
});

const product = new URLSearchParams(location.search).get('product');
document.querySelectorAll('[data-product]').forEach(link => {
    const button = document.querySelector(`.product-bar [aria-controls="${link.dataset.product}"]`);
    if (link.dataset.product === product) button.click();
    link.addEventListener('click', () => {
        button.click();
    });
});
