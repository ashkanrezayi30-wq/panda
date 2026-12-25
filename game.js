// بازی پاندای بامبوخور
(() => {
  // اسم عکس‌ها (باید دقیقاً مثل اسم فایل در گیت‌هاب باشد)
  const BG = '1000369316.jpg';
  const BAMBOO = '1000369315.jpg';
  const PANDA = '1000369314.jpg';

  const $ = id => document.getElementById(id);
  const style = document.createElement('style');
  style.textContent = '.tabs button{font-size:15px;padding:12px 4px}#game canvas{display:block;width:100%;border-radius:24px;touch-action:none}.gaming .face,.gaming .nose{display:none}.gaming .panda{padding-top:40px}';
  document.head.appendChild(style);

  const tabBtn = document.createElement('button');
  tabBtn.id = 't3';
  tabBtn.textContent = 'بازی';
  document.querySelector('.tabs').appendChild(tabBtn);

  const box = document.createElement('div');
  box.id = 'game';
  box.hidden = true;
  box.innerHTML = '<canvas width="600" height="800"></canvas>';
  $('conv').after(box);

  const canvas = box.firstChild, g = canvas.getContext('2d');
  g.scale(2, 2);
  let x = 150, items = [], score = 0, lives = 3, state = 'start', last = 0, wait = 0, frame = 0;
  let best = 0;
  try { best = +localStorage.getItem('pandaBest') || 0; } catch (e) {}

  const font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=Lalezar&display=swap';
  document.head.appendChild(font);

  // حذف پس‌زمینه‌ی سفید عکس‌ها
  function cut(img) {
    const w = 300, h = Math.round(300 * img.height / img.width);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const cg = c.getContext('2d');
    cg.drawImage(img, 0, 0, w, h);
    const data = cg.getImageData(0, 0, w, h), p = data.data;
    const bg = [p[0], p[1], p[2]];
    const solid = i => Math.abs(p[i * 4] - bg[0]) + Math.abs(p[i * 4 + 1] - bg[1]) + Math.abs(p[i * 4 + 2] - bg[2]) > 60;
    const mark = new Int32Array(w * h);
    function fill(start, id, ok) {
      const stack = [start];
      let n = 0;
      mark[start] = id;
      while (stack.length) {
        const i = stack.pop();
        n++;
        for (const j of [i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w]) {
          if (j >= 0 && j < w * h && !mark[j] && ok(j)) { mark[j] = id; stack.push(j); }
        }
      }
      return n;
    }
    fill(0, -1, i => !solid(i));
    let big = 0, size = 0, id = 0;
    for (let i = 0; i < w * h; i++) {
      if (mark[i]) continue;
      const n = fill(i, ++id, () => true);
      if (n > size) { size = n; big = id; }
    }
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let i = 0; i < w * h; i++) {
      if (mark[i] !== big) { p[i * 4 + 3] = 0; continue; }
      const px = i % w, py = (i / w) | 0;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
    }
    cg.putImageData(data, 0, 0);
    const out = document.createElement('canvas');
    out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
    out.getContext('2d').drawImage(c, -x0, -y0);
    return out;
  }
  const pics = {};
  function load(name, src, done) {
    const img = new Image();
    img.onload = () => { pics[name] = done(img); };
    img.src = src;
  }
    // خود کد تشخیص می‌دهد کدام عکس پاندا، بامبو یا پس‌زمینه است
  for (const src of ['1798192862917.jpg', '1798192894497.jpg', '1798192979017.jpg']) {
    const img = new Image();
    img.onload = () => {
      if (img.height > img.width * 1.3) { pics.bg = img; return; }
      const pic = cut(img);
      const d = pic.getContext('2d').getImageData(0, 0, pic.width, pic.height).data;
      let green = 0, all = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (!d[i + 3]) continue;
        all++;
        if (d[i + 1] > d[i] + 20 && d[i + 1] > d[i + 2] + 20) green++;
      }
      pics[green > all * 0.4 ? 'bamboo' : 'panda'] = pic;
    };
    img.src = src;
  }
  // نمایش عکس با ارتفاع دلخواه
  function sprite(pic, cx, cy, h) {
    const w = h * pic.width / pic.height;
    g.save();
    g.shadowColor = '#fff';
    g.shadowBlur = 16;
    g.drawImage(pic, cx - w / 2, cy - h / 2, w, h);
    g.restore();
  }

  function circle(cx, cy, r, color) {
    g.fillStyle = color;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  }
  function oval(cx, cy, rx, ry, angle, color) {
    g.fillStyle = color;
    g.beginPath(); g.ellipse(cx, cy, rx, ry, angle, 0, Math.PI * 2); g.fill();
  }
  function panda(px, py) {
    if (pics.panda) return sprite(pics.panda, px, py, 82);
    oval(px, py + 36, 34, 6, 0, '#0002');
    oval(px - 17, py + 28, 12, 9, 0.3, '#2b2d3a');
    oval(px + 17, py + 28, 12, 9, -0.3, '#2b2d3a');
    oval(px, py + 17, 24, 19, 0, '#fff');
    oval(px - 24, py + 13, 8, 14, 0.6, '#2b2d3a');
    oval(px + 24, py + 13, 8, 14, -0.6, '#2b2d3a');
    for (const s of [-1, 1]) {
      circle(px + s * 23, py - 33, 12, '#2b2d3a');
      circle(px + s * 23, py - 33, 5, '#555a70');
    }
    oval(px, py - 11, 33, 28, 0, '#fff');
    for (const s of [-1, 1]) {
      oval(px + s * 13, py - 13, 9, 12, s * 0.6, '#2b2d3a');
      circle(px + s * 12, py - 14, 5, '#fff');
      circle(px + s * 12, py - 13, 3.5, '#14151c');
      circle(px + s * 12 + 1.5, py - 15, 1.5, '#fff');
      oval(px + s * 22, py + 1, 6, 4, 0, '#ffb3c4');
    }
    oval(px, py - 2, 5, 3.5, 0, '#2b2d3a');
    g.strokeStyle = '#2b2d3a'; g.lineWidth = 1.8; g.lineCap = 'round';
    for (const s of [-1, 1]) {
      g.beginPath(); g.arc(px + s * 4, py + 3, 4, 0.1, Math.PI - 0.1); g.stroke();
    }
  }
  function bamboo(b) {
    if (pics.bamboo) return sprite(pics.bamboo, b.x, b.y, 62);
    const grad = g.createLinearGradient(b.x - 7, 0, b.x + 7, 0);
    grad.addColorStop(0, '#4c9a3f'); grad.addColorStop(0.4, '#b5e478'); grad.addColorStop(1, '#4c9a3f');
    for (const top of [-24, -7, 10]) {
      g.fillStyle = grad; g.fillRect(b.x - 6, b.y + top, 12, 15);
      g.fillStyle = '#3c7d33'; g.fillRect(b.x - 8, b.y + top + 14, 16, 3);
    }
    oval(b.x + 16, b.y - 12, 13, 4.5, -0.5, '#6cbf4b');
    oval(b.x - 15, b.y + 4, 11, 4, 0.5, '#58a83e');
  }
  function rock(b) {
    const shape = [[-17, 8], [-13, -7], [-3, -15], [10, -12], [18, 0], [13, 12], [-6, 14]];
    const grad = g.createLinearGradient(b.x - 12, b.y - 14, b.x + 12, b.y + 14);
    grad.addColorStop(0, '#c3ccd6'); grad.addColorStop(1, '#5b6675');
    g.fillStyle = grad;
    g.beginPath();
    for (const [dx, dy] of shape) g.lineTo(b.x + dx, b.y + dy);
    g.closePath(); g.fill();
    g.strokeStyle = '#4a5361'; g.lineWidth = 1.5; g.lineJoin = 'round'; g.stroke();
    g.beginPath(); g.moveTo(b.x - 2, b.y - 14); g.lineTo(b.x + 2, b.y - 3); g.lineTo(b.x - 4, b.y + 4); g.stroke();
  }
  function text(t, y, size, color = '#24506e') {
    g.font = "bold " + size + "px 'Vazirmatn RD', Tahoma";
    g.textAlign = 'center';
    g.direction = 'rtl';
    g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#fff';
    g.strokeText(t, 150, y);
    g.fillStyle = color;
    g.fillText(t, 150, y);
  }
  function draw() {
    if (pics.bg) g.drawImage(pics.bg, 0, -120, 300, 300 * pics.bg.height / pics.bg.width);
    else {
      const sky = g.createLinearGradient(0, 0, 0, 400);
      sky.addColorStop(0, '#a9d8ff'); sky.addColorStop(1, '#eef9ff');
      g.fillStyle = sky; g.fillRect(0, 0, 300, 400);
      for (const [cx, cy] of [[55, 90], [235, 140]]) {
        circle(cx, cy, 16, '#fffc'); circle(cx + 18, cy - 6, 20, '#fffc'); circle(cx + 38, cy + 2, 14, '#fffc');
      }
      oval(60, 395, 150, 55, 0, '#b9e4a8');
      oval(250, 400, 160, 48, 0, '#a5da93');
      g.fillStyle = '#7cc46a'; g.fillRect(0, 383, 300, 17);
    }
    for (const b of items) b.rock ? rock(b) : bamboo(b);
    panda(x, 347);
    text('امتیاز ' + score.toLocaleString('fa-IR'), 32, 22);
    text('♥'.repeat(lives), 60, 24, '#ef5b78');
    if (state !== 'play') {
      g.fillStyle = '#fffd';
      g.beginPath(); g.roundRect ? g.roundRect(30, 105, 240, 185, 24) : g.rect(30, 105, 240, 185); g.fill();
      text(state === 'over' ? 'باختی!' : 'پاندای بامبوخور', 152, 30);
      text('رکورد ' + best.toLocaleString('fa-IR'), 192, 20, '#e08a00');
      text('برای شروع لمس کن', 232, 22, '#2f8fd8');
      text('بامبو بگیر، از سنگ فرار کن', 268, 16);
    }
  }
  function step(dt) {
    const speed = 130 + score * 4;
    wait -= dt;
    if (wait <= 0) {
      items.push({ x: 20 + Math.random() * 260, y: -20, rock: Math.random() < 0.22 });
      wait = Math.max(0.45, 1 - score * 0.012);
    }
    for (const b of items) {
      b.y += speed * dt;
      if (Math.abs(b.x - x) < 36 && b.y > 310 && b.y < 360) {
        b.done = true;
        if (b.rock) lives--; else score++;
        window.Telegram?.WebApp?.HapticFeedback?.impactOccurred(b.rock ? 'heavy' : 'light');
      } else if (b.y > 420) {
        b.done = true;
        if (!b.rock) lives--;
      }
    }
    items = items.filter(b => !b.done);
    if (lives <= 0) {
      lives = 0; state = 'over';
      if (score > best) {
        best = score;
        try { localStorage.setItem('pandaBest', best); } catch (e) {}
      }
    }
  }
  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (state === 'play') step(Math.max(dt, 0));
    draw();
    frame = requestAnimationFrame(loop);
  }
  function move(e) {
    const r = canvas.getBoundingClientRect();
    x = Math.max(34, Math.min(266, (e.clientX - r.left) * 300 / r.width));
  }
  canvas.addEventListener('pointerdown', e => {
    move(e);
    canvas.setPointerCapture(e.pointerId);
    if (state !== 'play') { items = []; score = 0; lives = 3; wait = 0; state = 'play'; }
  });
  canvas.addEventListener('pointermove', move);

  function open(on) {
    box.hidden = !on;
    tabBtn.classList.toggle('on', on);
    document.querySelector('.app').classList.toggle('gaming', on);
    cancelAnimationFrame(frame);
    if (on) {
      $('calc').hidden = true; $('conv').hidden = true;
      $('t1').classList.remove('on'); $('t2').classList.remove('on');
      window.Telegram?.WebApp?.disableVerticalSwipes?.();
      last = performance.now();
      frame = requestAnimationFrame(loop);
    } else window.Telegram?.WebApp?.enableVerticalSwipes?.();
  }
  tabBtn.addEventListener('click', () => open(true));
  $('t1').addEventListener('click', () => open(false));
  $('t2').addEventListener('click', () => open(false));
})();
