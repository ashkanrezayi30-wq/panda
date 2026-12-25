// پوسته‌ی جادویی پاندا
(() => {
  const style = document.createElement('style');
  style.textContent = `
body.skin{background:#0d2038;padding:0}
.skin .app{max-width:440px}
.skin .ears,.skin .face,.skin .nose{display:none}
.skin .panda{display:block;width:100%;aspect-ratio:768/1261;padding:0;border-radius:0;box-shadow:none;background:var(--ui) center/100% 100% no-repeat;container-type:inline-size}
.skin .tabs{position:absolute;left:10.4%;width:79.4%;top:23.8%;height:7.2%;margin:0;gap:2.6cqw}
.skin .tabs button{flex:1;padding:0;font-size:4.2cqw;border-radius:3.5cqw;border:2px solid #fff;background:linear-gradient(160deg,#fff,#cfe6ee 55%,#eef3ff);color:#1d3552}
.skin .tabs button.on{border-color:#e8c27a;background:linear-gradient(160deg,#4ea6ff,#1b4fb8 60%,#163a86);color:#fff;box-shadow:0 0 12px #6fc3ff}
.skin #calc{display:contents}
.skin #screen{position:absolute;left:11%;width:78%;top:34.4%;height:7.8%;margin:0;padding:0 4cqw;display:flex;align-items:center;justify-content:flex-end;border-radius:3cqw;background:linear-gradient(#5d9ca6,#3f7f8e);color:#fff;font-size:9cqw;text-shadow:0 0 8px #bff}
.skin #screen.off,.skin #keys.off{display:none}
.skin #keys{position:absolute;left:9.7%;width:81%;top:45.3%;height:46.5%;gap:0;grid-template-rows:repeat(5,1fr)}
.skin #keys button{background:transparent;color:transparent;padding:0;margin:4% 5%;border-radius:4cqw}
.skin #keys button:active{background:#fff6;box-shadow:0 0 16px #bff}
.skin #conv,.skin #game{position:absolute;left:9%;width:82%;top:33.5%;height:61%;border-radius:5cqw;background:linear-gradient(#1d4a66,#14294d);border:2px solid #7fd6e088;box-shadow:0 0 18px #6fc3ff66}
.skin #conv{padding:5cqw}
.skin #conv>*{background:linear-gradient(160deg,#fff,#d6edf3);color:#1d3552;margin-bottom:4cqw}
.skin #conv>#result,.skin #conv>#info{background:none;color:#fff}
.skin #result{font-size:6cqw;text-shadow:0 0 10px #6fc3ff}
.skin #game{display:flex;align-items:center;justify-content:center}
.skin #game canvas{width:auto;max-width:100%;height:auto;max-height:100%}
`;
  document.head.appendChild(style);

  // در تب‌های دیگر صفحه‌کلید پنهان شود
  const calc = document.getElementById('calc');
  const sync = () => ['screen', 'keys'].forEach(id => document.getElementById(id).classList.toggle('off', calc.hidden));
  new MutationObserver(sync).observe(calc, { attributes: true, attributeFilter: ['hidden'] });
  sync();

  function apply(src) {
    document.querySelector('.panda').style.setProperty('--ui', 'url("' + src + '")');
    document.body.classList.add('skin');
  }
  // عکسی که اندازه‌اش مثل طرح ماشین‌حساب است پیدا می‌شود
  function check(src) {
    return new Promise(done => {
      const img = new Image();
      img.onload = () => {
        const r = img.width / img.height;
        done(r > 0.595 && r < 0.625 ? src : null);
      };
      img.onerror = () => done(null);
      img.src = src;
    });
  }
  async function find() {
    let saved;
    try { saved = localStorage.getItem('pandaSkin'); } catch (e) {}
    if (saved && await check(saved)) return apply(saved);
    const res = await fetch('https://api.github.com/repos/ashkanrezayi30-wq/panda/contents/');
    if (!res.ok) return;
    for (const file of await res.json()) {
      if (!/\.(jpe?g|png|webp)$/i.test(file.name) || !await check(file.name)) continue;
      try { localStorage.setItem('pandaSkin', file.name); } catch (e) {}
      return apply(file.name);
    }
  }
  find().catch(() => {});
})();
