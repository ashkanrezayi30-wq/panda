// بازی پاندای بامبوخور
(() => {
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
  box.innerHTML = '<canvas width="300" height="400"></canvas>';
  $('conv').after(box);

  const canvas = box.firstChild, g = canvas.getContext('2d');
  let x = 150, items = [], score = 0, lives = 3, state = 'start', last = 0, wait = 0, frame = 0;
  let best = 0;
  try { best = +localStorage.getItem('pandaBest') || 0; } catch (e) {}

  function circle(cx, cy, r, color) {
    g.fillStyle = color;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  }
  function panda(px, py) {
    circle(px - 22, py - 22, 12, '#222');
    circle(px + 22, py - 22, 12, '#222');
    circle(px, py, 32, '#fff');
    for (const s of [-1, 1]) {
      g.fillStyle = '#222';
      g.beginPath(); g.ellipse(px + s * 12, py - 4, 8, 11, s * -0.5, 0, Math.PI * 2); g.fill();
      circle(px + s * 11, py - 6, 3, '#fff');
      circle(px + s * 19, py + 10, 4, '#ffc4d0');
    }
    circle(px, py + 10, 4, '#222');
  }
  function bamboo(b) {
    g.fillStyle = '#5cb270';
    g.fillRect(b.x - 6, b.y - 20, 12, 40);
    g.fillStyle = '#3f8f55';
    g.fillRect(b.x - 7, b.y - 2, 14, 4);
    g.beginPath(); g.ellipse(b.x + 14, b.y - 10, 10, 4, -0.5, 0, Math.PI * 2); g.fill();
  }
  function text(t, y, size, color = '#24506e') {
    g.fillStyle = color;
    g.font = 'bold ' + size + 'px Tahoma';
    g.textAlign = 'center';
    g.direction = 'rtl';
    g.fillText(t, 150, y);
  }
  function draw() {
    const sky = g.createLinearGradient(0, 0, 0, 400);
    sky.addColorStop(0, '#eef8ff'); sky.addColorStop(1, '#bfe2fb');
    g.fillStyle = sky; g.fillRect(0, 0, 300, 400);
    g.fillStyle = '#d9efd9'; g.fillRect(0, 378, 300, 22);
    for (const b of items) b.rock ? circle(b.x, b.y, 14, '#7d8a96') : bamboo(b);
    panda(x, 345);
    text('امتیاز ' + score.toLocaleString('fa-IR'), 30, 18);
    text('♥'.repeat(lives), 56, 20, '#e8637a');
    if (state !== 'play') {
      text(state === 'over' ? 'باختی!' : 'پاندای بامبوخور', 165, 26);
      text('رکورد ' + best.toLocaleString('fa-IR'), 198, 17);
      text('برای شروع لمس کن', 235, 17);
      text('بامبو بگیر، از سنگ فرار کن', 265, 14);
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
