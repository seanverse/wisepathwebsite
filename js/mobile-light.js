(() => {
    const hero = document.querySelector('#home');
    const ring = hero.querySelector('canvas');
    const logo = document.querySelector('.logo-sheen');
    const mark = document.querySelector('.brand > img');
    const mobile = matchMedia('(max-width: 760px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const light = ring.getContext('2d');
    const sheen = logo.getContext('2d');
    const turn = Math.PI * 2;
    const preview = new URLSearchParams(location.search).get('motion') === 'preview';
    const optics = new Image();
    const texture = document.createElement('canvas');
    const sweep = document.createElement('canvas');
    let frame, start, cx, cy, radius, lastFrame, visible = true;

    // Cache the two soft beams from the desktop conic mask. Only the mask rotates.
    function prepareSweep() {
        sweep.width = sweep.height = 512;
        const ctx = sweep.getContext('2d');
        const gradient = ctx.createConicGradient(-Math.PI / 2, 256, 256);
        for (const [degrees, alpha] of [[0, 0], [16, 1/3], [22, .8], [28, 1/3],
            [52, 0], [182, 0], [200, 7/15], [224, 0], [360, 0]]) {
            gradient.addColorStop(degrees / 360, `rgba(255,255,255,${alpha})`);
        }
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 512, 512);
    }

    function prepareTexture() {
        const w = ring.width, h = ring.height;
        if (radius && texture.width === w && texture.height === h) return;
        texture.width = w;
        texture.height = h;
        const ctx = texture.getContext('2d');
        // Match the 78% center / cover crop of optics.webp; pivot on the photographed rim.
        const scale = Math.max(w / optics.naturalWidth, h / optics.naturalHeight);
        const width = optics.naturalWidth * scale, height = optics.naturalHeight * scale;
        const x = (w - width) * .78, y = (h - height) / 2;
        cx = x + width * .746;
        cy = y + height * .479;
        radius = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
        ctx.drawImage(optics, x, y, width, height);
        // Recover fine blade reflections under the darker mobile text overlay.
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = .45;
        ctx.drawImage(optics, x, y, width, height);
        ctx.globalAlpha = 1;
        const fade = ctx.createLinearGradient(0, 0, w, 0);
        fade.addColorStop(0, 'rgba(0,0,0,.12)');
        fade.addColorStop(.55, 'rgba(0,0,0,.21)');
        fade.addColorStop(.8, 'rgba(0,0,0,.38)');
        fade.addColorStop(1, 'rgba(0,0,0,.76)');
        ctx.globalCompositeOperation = 'destination-in';
        ctx.fillStyle = fade;
        ctx.fillRect(0, 0, w, h);
    }

    function resize(canvas, ctx) {
        const scale = Math.min(devicePixelRatio, 2);
        canvas.width = Math.round(canvas.clientWidth * scale);
        canvas.height = Math.round(canvas.clientHeight * scale);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
    }

    function draw(time) {
        frame = requestAnimationFrame(draw);
        if (time - lastFrame < 30) return;
        lastFrame = time;
        const seconds = (time - start) / 1000;
        if (radius) {
            light.save();
            light.resetTransform();
            light.clearRect(0, 0, ring.width, ring.height);
            light.drawImage(texture, 0, 0);
            light.globalCompositeOperation = 'destination-in';
            light.translate(cx, cy);
            light.rotate(seconds * turn / 12);
            light.drawImage(sweep, -radius, -radius, radius * 2, radius * 2);
            light.restore();
        }

        const size = logo.clientWidth;
        sheen.clearRect(0, 0, size, size);
        const phase = seconds % 5;
        if (phase < 2 && mark.naturalWidth) {
            sheen.drawImage(mark, 0, 0, size, size);
            sheen.globalCompositeOperation = 'source-in';
            const x = (phase - .5) * size;
            const band = sheen.createLinearGradient(x - 18, 0, x + 12, 10);
            ['transparent', '#df9026', '#fff', '#ffc769', 'transparent'].forEach((color, i) => band.addColorStop(i / 4, color));
            sheen.fillStyle = band;
            sheen.fillRect(0, 0, size, size);
            sheen.globalCompositeOperation = 'source-over';
        }
    }

    function sync() {
        cancelAnimationFrame(frame);
        resize(ring, light);
        resize(logo, sheen);
        if (!mobile.matches || (reduced.matches && !preview) || document.hidden || !visible) return;
        if (!optics.src) {
            prepareSweep();
            optics.onload = sync;
            optics.src = 'assets/images/optics.webp';
        }
        if (optics.naturalWidth) prepareTexture();
        start = performance.now();
        lastFrame = 0;
        frame = requestAnimationFrame(draw);
    }

    new ResizeObserver(sync).observe(hero);
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
    }).observe(hero);
    reduced.addEventListener('change', sync);
    mobile.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pageshow', sync);
    sync();
})();
