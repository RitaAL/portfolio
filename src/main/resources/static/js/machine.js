// The sorting machine: shapes travel along a line and the first matching rule pulls them down.
{
    const canvas = document.getElementById('machine');
    const pen = canvas.getContext('2d');
    const gates = [...document.querySelectorAll('.gates button')];
    const numbers = [...document.querySelectorAll('.bins b')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const colours = {leaf: '#a6e36e', orange: '#f2a65a', cream: '#fbfff8'};
    const tests = [s => s.kind === 'circle', s => s.colour === 'orange', s => s.size > 12];
    const gateAt = [.18, .42, .66];
    const binAt = [.18, .42, .66, .89];
    const pick = list => list[Math.floor(Math.random() * list.length)];
    let width = 0, height = 0, shapes = [], counts = [0, 0, 0, 0], glow = [0, 0, 0, 0], waiting = 0, clock = 0;

    const lineY = () => height * .27;
    const binY = () => height - 74;
    const isOn = i => gates[i].getAttribute('aria-pressed') === 'true';

    function addShape(x = -20) {
        shapes.push({kind: pick(['circle', 'square', 'triangle']), colour: pick(Object.keys(colours)),
            size: pick([9, 9, 16]), x, spin: Math.random() * 6, bin: -1, fall: 0, next: gateAt.findIndex(g => g * width > x)});
    }

    function step(dt) {
        clock += dt;
        if (clock > .5) { clock = 0; addShape(); }
        if (waiting && Math.random() < dt * 9) { waiting--; addShape(); }
        for (const s of shapes) {
            s.spin += dt * 1.6;
            if (s.bin < 0) {
                s.x += dt * Math.max(90, width * .17);
                while (s.next >= 0 && s.next < 3 && s.x >= gateAt[s.next] * width) {
                    if (isOn(s.next) && tests[s.next](s)) { s.bin = s.next; break; }
                    s.next++;
                }
                if (s.bin < 0 && s.x >= binAt[3] * width) s.bin = 3;
            } else {
                s.fall += dt * 1.25;
                if (s.fall >= 1) { counts[s.bin]++; glow[s.bin] = 1; s.done = true; }
            }
        }
        shapes = shapes.filter(s => !s.done);
        glow = glow.map(g => Math.max(0, g - dt * 2.4));
    }

    function drawShape(s) {
        const x = s.bin < 0 ? s.x : binAt[s.bin] * width;
        const y = s.bin < 0 ? lineY() : lineY() + (binY() + 6 - lineY()) * s.fall * s.fall;
        pen.save();
        pen.translate(x, y);
        pen.rotate(s.kind === 'circle' ? 0 : s.spin);
        pen.fillStyle = colours[s.colour];
        pen.beginPath();
        if (s.kind === 'circle') pen.arc(0, 0, s.size, 0, 7);
        if (s.kind === 'square') pen.rect(-s.size * .88, -s.size * .88, s.size * 1.76, s.size * 1.76);
        if (s.kind === 'triangle') { pen.moveTo(0, -s.size * 1.15); pen.lineTo(s.size * 1.05, s.size * .75); pen.lineTo(-s.size * 1.05, s.size * .75); pen.closePath(); }
        pen.fill();
        pen.restore();
    }

    function draw() {
        pen.clearRect(0, 0, width, height);
        const y = lineY();
        pen.lineCap = 'round';
        pen.lineWidth = 46;
        pen.strokeStyle = '#1d5a3e';
        pen.beginPath();
        pen.moveTo(-30, y); pen.lineTo(binAt[3] * width, y); pen.lineTo(binAt[3] * width, binY());
        pen.stroke();
        gateAt.forEach((g, i) => {
            pen.strokeStyle = isOn(i) ? '#1d5a3e' : '#154a33';
            pen.beginPath(); pen.moveTo(g * width, y); pen.lineTo(g * width, binY()); pen.stroke();
            pen.lineWidth = 3; pen.strokeStyle = isOn(i) ? '#a6e36e' : '#3b7455';
            pen.beginPath(); pen.moveTo(g * width, 46); pen.lineTo(g * width, y - 25); pen.stroke();
            pen.lineWidth = 46;
        });
        shapes.forEach(drawShape);
        const w = Math.min(120, width * .2);
        binAt.forEach((b, i) => {
            const lift = glow[i] * 7;
            pen.fillStyle = '#0a2c1d';
            pen.beginPath(); pen.roundRect(b * width - w / 2, binY() + 6, w, 66, 8); pen.fill();
            pen.fillStyle = i === 3 ? colours.cream : i === 1 ? colours.orange : colours.leaf;
            pen.beginPath(); pen.roundRect(b * width - w / 2, binY() - lift, w, 62, 8); pen.fill();
            numbers[i].style.left = b * width + 'px';
            numbers[i].style.bottom = canvas.parentElement.clientHeight - height + 24 + lift + 'px';
            if (numbers[i].textContent !== String(counts[i])) numbers[i].textContent = counts[i];
        });
    }

    function warmUp(seconds) {
        for (let i = 0; i < seconds * 30; i++) step(1 / 30);
        draw();
    }

    function resize() {
        const scale = Math.min(2, devicePixelRatio || 1);
        width = canvas.clientWidth; height = canvas.clientHeight;
        canvas.width = width * scale; canvas.height = height * scale;
        pen.setTransform(scale, 0, 0, scale, 0, 0);
        draw();
    }

    let visible = true, last = 0;
    function frame(now) {
        if (visible) { step(Math.min(.05, (now - last) / 1000)); draw(); }
        last = now;
        requestAnimationFrame(frame);
    }

    gates.forEach(gate => gate.addEventListener('click', () => {
        gate.setAttribute('aria-pressed', gate.getAttribute('aria-pressed') !== 'true');
        if (still) { counts = [0, 0, 0, 0]; warmUp(12); }
    }));
    document.getElementById('more').addEventListener('click', () => {
        waiting += 10;
        if (still) warmUp(8);
    });
    const sizeWatcher = new ResizeObserver(resize);
    resize();
    sizeWatcher.observe(canvas);
    warmUp(14);
    if (!still) {
        const viewWatcher = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; });
        viewWatcher.observe(canvas);
        requestAnimationFrame(frame);
    }
}
