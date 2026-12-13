(() => {
  const zh = document.documentElement.lang.startsWith('zh');
  const byId = id => document.getElementById(id);
  const archive = byId('news-archive');
  const preview = document.querySelector('#news > .updates');
  const entries = Array.from(preview.children);
  archive.querySelector('ul').append(...entries.map((row,i) => i < 5 ? row.cloneNode(true) : row));
  byId('all-news').onclick = () => {
    archive.showModal();
    archive.querySelector('ul').scrollTop = 0;
  };
  const cv = byId('cv-view');
  byId('cv-link').onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    cv.querySelector('iframe').src = event.currentTarget.href;
    cv.showModal();
  };
  cv.onclose = () => cv.querySelector('iframe').removeAttribute('src');
  [cv, archive].forEach(dialog => {
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  });

  let timeout;
  async function copyBiography(text) {
    try {
      await navigator.clipboard.writeText(text);
      const toast = byId('toast');
      toast.textContent = zh ? '已复制' : 'Copied';
      clearTimeout(timeout);
      timeout = setTimeout(() => { toast.textContent = ''; }, 1600);
    } catch {
      window.prompt(zh ? '复制简介' : 'Copy biography', text);
    }
  }
  const wechat = byId('wechat-view');
  if (wechat) {
    const id = byId('wechat-id');
    const label = byId('wechat-copy').querySelector('span');
    byId('wechat-link').onclick = () => {
      label.textContent = zh ? '复制' : 'Copy';
      wechat.showModal();
    };
    wechat.onclick = event => {
      if (event.target !== wechat) return;
      const rect = wechat.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) wechat.close();
    };
    id.onclick = () => id.select();
    byId('wechat-copy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(id.value);
        label.textContent = zh ? '已复制' : 'Copied';
      } catch {
        id.focus();
        id.select();
        label.textContent = zh ? '请手动复制' : 'Copy manually';
      }
    };
  }
  byId('astronaut-btn').onclick = () => {
    const paragraphs = Array.from(document.querySelectorAll('.biography p'), p => p.innerText);
    copyBiography([byId('profile-name').textContent, ...paragraphs].join('\n\n'));
  };

  document.querySelectorAll('.publication-authors-shell').forEach(shell => {
    const button = shell.querySelector('button');
    button.onclick = () => {
      const open = shell.classList.toggle('expanded');
      button.textContent = open ? '▼' : '▶';
      button.setAttribute('aria-expanded', String(open));
    };
  });

  document.querySelectorAll('img[src*="img.shields.io"]').forEach(img => {
    const hide = () => {
      const link = img.closest('a');
      if (link?.classList.contains('profile-metric')) {
        img.hidden = true;
      } else if (link?.dataset.stars) {
        link.textContent = '☆ ' + link.dataset.stars;
        link.title = 'GitHub · 2026-12-13';
      } else {
        (link || img).hidden = true;
      }
    };
    img.onerror = hide;
    if (img.complete && !img.naturalWidth) hide();
  });

  const visitorMap = byId('visitor-map');
  if (visitorMap) {
    const map = visitorMap.querySelector('img');
    const showMap = () => {
      if (map.naturalWidth > 1 && map.naturalHeight > 1) visitorMap.hidden = false;
    };
    if (map.complete) showMap();
    else map.addEventListener('load', showMap, { once: true });
  }

  const top = byId('backToTop');
  const updateTop = () => top.classList.toggle('visible', scrollY > 300);
  top.onclick = () => window.scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  window.addEventListener('scroll', updateTop, { passive: true });
  updateTop();

  const aliases = {'about-me':'about', publications:'research-heading', applications:'projects', services:'service', 'honors-awards':'awards'};
  function restoreSection() {
    const target = aliases[location.hash.slice(1)];
    if (target) byId(target).scrollIntoView();
  }
  addEventListener('hashchange', restoreSection);
  addEventListener('load', restoreSection);
  const changeLanguage = document.querySelector('.lang-switch');
  changeLanguage.addEventListener('click', () => {
    const active = document.querySelector('.glass-nav a[aria-current]')?.hash;
    changeLanguage.hash = active && active !== '#about' ? active : '';
  });
})();

// Rotate the template's blue landscapes without repeating the previous visit.
(() => {
  const image = document.getElementById('landscape');
  const scenes = [['background-1440', 50], ['footer-whale', 22], ['footer-fjord', 32], ['footer-coast', 17]];
  let previous;
  try { previous = localStorage.getItem('last-landscape'); } catch {}
  const choices = scenes.filter(([name]) => name !== previous);
  const [name, focus] = choices[Math.floor(Math.random() * choices.length)];
  image.src = new URL(name + '.webp', image.src).href;
  image.style.objectPosition = 'center ' + focus + '%';
  try { localStorage.setItem('last-landscape', name); } catch {}
})();
