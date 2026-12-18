document.querySelectorAll('[data-mail]').forEach(button => {
    const canvas = button.querySelector('canvas');
    if (canvas) {
        const address = atob(button.dataset.mail);
        const ctx = canvas.getContext('2d');
        const font = '48px Arial, sans-serif';
        ctx.font = font;
        canvas.width = Math.ceil(ctx.measureText(address).width) + 4;
        canvas.height = 65;
        ctx.font = font;
        ctx.fillStyle = getComputedStyle(button).color;
        ctx.fillText(address, 2, 49);
    }
    button.addEventListener('click', () => {
        location.href = 'mailto:' + atob(button.dataset.mail) + (button.dataset.query || '');
    });
});
