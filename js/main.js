/* Congo Tamil Association – shared behaviour */
(function () {
  const B = (en, ta) => `<span class="en">${en}</span><span class="ta">${ta}</span>`;
  const page = document.body.dataset.page || 'home';

  /* Real-time translation for admin-typed text (events, announcements, books). Nothing extra is stored in the database:
     bi(text) renders both language spans; the one for the other language is translated in the visitor's browser
     (free MyMemory API) the first time that language is shown, and cached in localStorage. */
  const I18N_KEY = 'cta-tr', trCache = (() => { try { return JSON.parse(localStorage.getItem(I18N_KEY)) || {}; } catch (e) { return {}; } })();
  const isTamil = s => /[஀-௿]/.test(s);
  const byteLen = s => new TextEncoder().encode(s).length;
  const chunkText = (text, max = 450) => {   // MyMemory accepts ~500 bytes per request
    const out = []; let cur = '';
    for (let p of text.split(/(?<=[.!?।\n])\s*/).filter(Boolean)) {
      while (byteLen(p) > max) { let cut = p.slice(0, Math.floor(max / 3)); const sp = cut.lastIndexOf(' '); if (sp > 0) cut = cut.slice(0, sp); if (cur) { out.push(cur); cur = ''; } out.push(cut); p = p.slice(cut.length).trimStart(); }
      if (!p) continue;
      if (cur && byteLen(cur + ' ' + p) > max) { out.push(cur); cur = ''; }
      cur = cur ? cur + ' ' + p : p;
    }
    if (cur) out.push(cur);
    return out;
  };
  const translate = async (text, from, to) => {
    const key = from + to + '|' + text;
    if (trCache[key]) return trCache[key];
    const parts = [];
    for (const c of chunkText(text)) {
      const r = await fetch('https://api.mymemory.translated.net/get?langpair=' + from + '|' + to + '&q=' + encodeURIComponent(c));
      const j = await r.json(), t = j.responseData && j.responseData.translatedText;
      if (!t || +j.responseStatus !== 200 || /MYMEMORY WARNING/i.test(t)) throw new Error('translation unavailable');
      const d = document.createElement('textarea'); d.innerHTML = t; parts.push(d.value);   // decode HTML entities
    }
    const res = parts.join(' ');
    trCache[key] = res;
    try { localStorage.setItem(I18N_KEY, JSON.stringify(trCache)); } catch (e) { /* storage full: ignore */ }
    return res;
  };
  // Shows the original text until the translation arrives (or forever if translation is unavailable).
  const bi = text => {
    text = text || '';
    const f = document.createDocumentFragment(), ta = isTamil(text), mk = (cls, tr) => {
      const s = document.createElement('span'); s.className = cls; s.textContent = text;
      if (tr) { s.dataset.tr = text; s.dataset.from = ta ? 'ta' : 'en'; s.dataset.to = ta ? 'en' : 'ta'; }
      f.append(s);
    };
    mk('en', ta); mk('ta', !ta);
    return f;
  };
  const fill = () => {
    const lang = document.body.dataset.lang;
    document.querySelectorAll('span[data-tr]:not([data-busy])').forEach(s => {
      if (s.className !== lang) return;
      s.dataset.busy = '1';
      translate(s.dataset.tr, s.dataset.from, s.dataset.to)
        .then(t => { s.textContent = t; delete s.dataset.tr; })
        .catch(() => { delete s.dataset.busy; });   // keep original text; retried on next language switch
    });
  };
  window.CTAI18n = { bi, fill };

  const links = [
    ['home', 'index.html', 'Home', 'முகப்பு'],
    ['about', 'about.html', 'About Us', 'எங்களைப் பற்றி'],
    ['committee', 'committee.html', 'Committee', 'நிர்வாகக் குழு'],
    ['school', 'tamil-school.html', 'Tamil School', 'தமிழ்ப்பள்ளி'],
    ['charal', 'tamil-charal.html', 'Tamil Charal', 'தமிழ்ச்சாரல்'],
    ['events', 'events.html', 'Events', 'நிகழ்வுகள்'],
    ['gallery', 'gallery.html', 'Gallery', 'படத்தொகுப்பு'],
    ['contact', 'contact.html', 'Contact', 'தொடர்புக்கு'],
  ];

  const header = `
  <div class="topbar"><div class="container">
    <div>📍 ${B('Kinshasa, D.R. Congo', 'கின்சாசா, காங்கோ')}</div>
    <div><a href="mailto:ctakinshasa@gmail.com">✉ ctakinshasa@gmail.com</a><span class="sep">|</span><a href="https://wa.me/918754982735">📞 +91 87549 82735</a></div>
  </div></div>
  <header class="nav"><div class="container">
    <a class="brand" href="index.html"><img src="images/cropped-CTA-LOGO-2023-3-scaled-1.png" alt="CTA Logo">
      <span><b>${B('Congo Tamil Association', 'காங்கோ தமிழ்ச் சங்கம்')}</b><small>CTA · Kinshasa</small></span></a>
    <nav class="menu" id="menu"><ul>
      ${links.map(l => `<li><a href="${l[1]}" class="${l[0] === page ? 'active' : ''}">${B(l[2], l[3])}</a></li>`).join('')}
    </ul></nav>
    <div class="nav-actions">
      <div class="lang" role="group" aria-label="Language"><button data-l="en">EN</button><button data-l="ta">தமிழ்</button></div>
      <a class="btn btn-gold btn-sm" href="membership.html">${B('Join CTA', 'இணையுங்கள்')}</a>
      <button class="burger" id="burger" aria-label="Menu">☰</button>
    </div>
  </div></header>
  <div class="kanchi"></div>`;

  const footer = `
  <div class="kanchi"></div>
  <footer><div class="container wrap">
    <div>
      <a class="brand" href="index.html"><img src="images/cropped-CTA-LOGO-2023-3-scaled-1.png" alt="CTA"><span><b>${B('Congo Tamil Association', 'காங்கோ தமிழ்ச் சங்கம்')}</b></span></a>
      <p style="margin-top:16px">${B('Preserving and promoting Tamil language, culture and traditions in D.R. Congo since 2011.', '2011 முதல் காங்கோவில் தமிழ் மொழி, பண்பாடு, மரபுகளைப் போற்றி வளர்க்கிறோம்.')}</p>
      <p style="margin-top:12px;color:var(--gold);font-family:var(--font-head)">இணைவோம்! சாதிப்போம்!</p>
    </div>
    <div><h4>${B('Explore', 'பக்கங்கள்')}</h4>
      ${links.map(l => `<a href="${l[1]}">${B(l[2], l[3])}</a>`).join('')}
    </div>
    <div><h4>${B('Get Involved', 'பங்கேற்க')}</h4>
      <a href="membership.html">${B('Become a Member', 'உறுப்பினராகுங்கள்')}</a>
      <a href="donate.html">${B('Donate', 'நன்கொடை')}</a>
      <a href="bylaws.html">${B('By-laws & Constitution', 'சட்டதிட்டங்கள்')}</a>
      <a href="events.html">${B('Upcoming Events', 'வரவிருக்கும் நிகழ்வுகள்')}</a>
    </div>
    <div><h4>${B('Contact', 'தொடர்புக்கு')}</h4>
      <a href="mailto:ctakinshasa@gmail.com">✉ ctakinshasa@gmail.com</a>
      <a href="https://wa.me/918754982735">💬 +91 87549 82735</a>
      <p style="margin-top:8px">📍 Kinshasa, D.R. Congo</p>
      <button class="foot-login" id="loginBtn" type="button"></button>
    </div>
  </div>
  <div class="copy"><div class="container">© <span id="yr"></span> ${B('Congo Tamil Association (formerly TYCA Congo). All rights reserved.', 'காங்கோ தமிழ்ச் சங்கம் (முன்னர் TYCA காங்கோ). அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.')}</div></div>
  </footer>
  <a class="float-wa" href="https://wa.me/918754982735" aria-label="WhatsApp" target="_blank" rel="noopener">💬</a>`;

  document.body.insertAdjacentHTML('afterbegin', header);
  document.body.insertAdjacentHTML('beforeend', footer);
  document.getElementById('yr').textContent = new Date().getFullYear();

  // Language toggle
  const setLang = (l) => {
    document.body.dataset.lang = l;
    document.documentElement.lang = l;
    localStorage.setItem('cta-lang', l);
    document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.l === l));
    document.querySelectorAll('[data-ph-en]').forEach(el => el.placeholder = l === 'ta' ? el.dataset.phTa : el.dataset.phEn);
    fill();
  };
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.l)));
  setLang(localStorage.getItem('cta-lang') || 'en');

  // ---------- CTA anthem player ----------
  let anthem = document.getElementById('anthem');
  if (!anthem) {
    anthem = document.createElement('div');
    anthem.className = 'anthem anthem-floating';
    anthem.innerHTML = `<button class="anthem-btn" id="anthemBtn" type="button" aria-pressed="false"><span class="ico"><span class="shape play"></span><span class="shape pause"></span></span><span class="lbl"></span><span class="vis" aria-hidden="true"><span class="note">♫</span><span class="eq"><i></i><i></i><i></i><i></i></span></span></button><span class="anthem-cap" id="anthemCap"></span>`;
    document.body.append(anthem);
  }
  const anthemBtn = anthem.querySelector('#anthemBtn'), cap = anthem.querySelector('#anthemCap');
  const lbl = anthemBtn.querySelector('.lbl');
  const audio = new Audio('images/cta_song.mpeg');
  let shouldResume = sessionStorage.getItem('cta-anthem-playing') === '1';
  audio.preload = shouldResume ? 'metadata' : 'none';
  let playRequest = 0;
  const saveState = () => {
    sessionStorage.setItem('cta-anthem-time', String(audio.currentTime || 0));
    sessionStorage.setItem('cta-anthem-playing', shouldResume ? '1' : '0');
  };
  const show = (playing, failed = false) => {
    lbl.innerHTML = playing ? B('Pause Anthem', 'கீதம் இடைநிறுத்த') : B('Play CTA Anthem', 'CTA கீதம் இசைக்க');
    anthem.classList.toggle('playing', playing);
    anthemBtn.setAttribute('aria-pressed', String(playing));
    cap.innerHTML = failed
      ? B('Could not play the song.', 'பாடலை இயக்க முடியவில்லை.')
      : playing
        ? B('Now playing: CTA Anthem · tap ❚❚ to pause', 'இப்போது ஒலிக்கிறது: CTA கீதம் · இடைநிறுத்த ❚❚ அழுத்துங்கள்')
        : B('Tap ▶ to play our CTA anthem', 'எங்கள் CTA கீதத்தைக் கேட்க ▶ அழுத்துங்கள்');
  };
  const play = () => {
    const request = ++playRequest;
    shouldResume = true;
    saveState();
    show(true);
    audio.play().then(() => {
      if (request === playRequest) saveState();
    }).catch(() => {
      if (request !== playRequest) return;
      shouldResume = false;
      saveState();
      show(false, true);
    });
  };
  anthemBtn.addEventListener('click', () => {
    if (shouldResume || !audio.paused) {
      ++playRequest;
      shouldResume = false;
      audio.pause();
      saveState();
      show(false);
    } else {
      play();
    }
  });
  audio.addEventListener('timeupdate', saveState);
  audio.addEventListener('playing', () => {
    if (!shouldResume) return;
    show(true);
    saveState();
  });
  audio.addEventListener('ended', () => {
    shouldResume = false;
    saveState();
    sessionStorage.setItem('cta-anthem-time', '0');
    show(false);
  });
  audio.addEventListener('error', () => {
    shouldResume = false;
    saveState();
    show(false, true);
  });
  addEventListener('pagehide', saveState);
  show(shouldResume);
  if (shouldResume) {
    const resume = () => {
      const time = Number(sessionStorage.getItem('cta-anthem-time')) || 0;
      audio.currentTime = Math.min(time, audio.duration || time);
      play();
    };
    audio.addEventListener('loadedmetadata', resume, { once: true });
    audio.load();
  }

  // ---------- Admin login ----------
  // Checked on the server (api/auth.php, PHP session cookie). The browser only keeps a copy of "am I admin?"
  // to show/hide buttons; every add/delete is checked again on the server.
  let admin = false;
  const listeners = [];
  const isAdmin = () => admin;
  const authCall = async (body) => {
    try { const r = await fetch('api/auth.php', { method: body ? 'POST' : 'GET', body, credentials: 'same-origin' }); return await r.json(); }
    catch (e) { return { admin: false, error: 'server' }; }
  };
  const loginBtn = document.getElementById('loginBtn');
  const renderAuth = () => {
    document.body.classList.toggle('is-admin', admin);
    loginBtn.innerHTML = admin ? '🔓 ' + B('Logout', 'வெளியேறு') : '🔒 ' + B('Admin Login', 'நிர்வாகி உள்நுழைவு');
    listeners.forEach(fn => fn(admin));
  };
  window.CTAAuth = { isAdmin, onChange: fn => listeners.push(fn) };

  document.body.insertAdjacentHTML('beforeend', `
  <div class="modal" id="loginModal" role="dialog" aria-modal="true" aria-labelledby="loginTitle"><div class="modal-box">
    <button class="modal-x" type="button" aria-label="Close" data-close>✕</button>
    <h3 id="loginTitle">${B('Admin Login', 'நிர்வாகி உள்நுழைவு')}</h3>
    <form id="loginForm" autocomplete="off" novalidate>
      <label for="lgUser">${B('Username', 'பயனர்பெயர்')}</label>
      <input id="lgUser" type="text" autocapitalize="off" required>
      <label for="lgPass">${B('Password', 'கடவுச்சொல்')}</label>
      <input id="lgPass" type="password" required>
      <div class="form-err" id="lgErr" role="alert"></div>
      <button class="btn btn-gold" type="submit">${B('Login', 'உள்நுழை')}</button>
    </form>
  </div></div>`);
  const lm = document.getElementById('loginModal');
  const closeLogin = () => lm.classList.remove('open');
  lm.addEventListener('click', e => { if (e.target === lm || e.target.hasAttribute('data-close')) closeLogin(); });
  document.addEventListener('keydown', e => e.key === 'Escape' && closeLogin());
  loginBtn.addEventListener('click', async () => {
    if (admin) { const fd = new FormData(); fd.append('action', 'logout'); await authCall(fd); admin = false; renderAuth(); return; }
    document.getElementById('lgErr').textContent = '';
    lm.classList.add('open');
    document.getElementById('lgUser').focus();
  });
  document.getElementById('loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('action', 'login');
    fd.append('username', document.getElementById('lgUser').value.trim());
    fd.append('password', document.getElementById('lgPass').value);
    const r = await authCall(fd);
    if (r.admin) {
      admin = true;
      e.target.reset(); closeLogin(); renderAuth();
    } else {
      const ta = document.body.dataset.lang === 'ta';
      document.getElementById('lgErr').textContent = r.error === 'server'
        ? (ta ? 'சேவையகத்தை அடைய முடியவில்லை.' : 'Cannot reach the server. Open the site via http://localhost/ (XAMPP).')
        : (ta ? 'பயனர்பெயர் அல்லது கடவுச்சொல் தவறு.' : 'Invalid username or password.');
    }
  });
  renderAuth();
  authCall().then(r => { if (r.admin) { admin = true; renderAuth(); } }); // restore an existing admin session

  // Mobile menu
  const menu = document.getElementById('menu');
  document.getElementById('burger').addEventListener('click', () => menu.classList.toggle('open'));

  // ---------- Scroll animations ----------
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Tag elements with an animation type; siblings get a stagger delay
  const tag = (els, type, step = 0.12) => els.forEach((el, i) => {
    if (el.className.match(/\ba-(up|left|right|zoom|flip|pop)\b/)) return;
    el.classList.add(type);
    el.style.setProperty('--d', (i * step) + 's');
  });
  $$('.split').forEach(s => { tag([s.children[0]], 'a-left'); tag([s.children[1]], 'a-right'); });
  $$('.eyebrow').forEach(el => tag([el], 'a-up'));
  $$('.title').forEach(el => tag([el], 'a-up'));
  $$('.lead').forEach(el => tag([el], 'a-up'));
  $$('.grid.g3,.grid.g4,.grid.g2').forEach(g => tag($$(':scope > .card, :scope > .person, :scope > .event', g), 'a-flip'));
  $$('.person').forEach((p, i) => { const im = p.querySelector('.ph img'); if (im) im.classList.add('a-pop'); });
  $$('.stat').forEach((s, i) => tag([s], 'a-pop', 0));
  $$('.stats .grid').forEach(g => $$('.stat', g).forEach((s, i) => s.style.setProperty('--d', i * .12 + 's')));
  $$('.collage img').forEach((im, i) => { im.classList.remove('a-up'); tag([im], 'a-zoom', 0); im.style.setProperty('--d', (i * .25 + .1) + 's'); });
  $$('.badge-year').forEach(el => tag([el], 'a-pop'));
  $$('.issue,.notice,.contact-card,details').forEach((el, i) => tag([el], i % 2 ? 'a-right' : 'a-left', 0));
  $$('.timeline li').forEach(el => tag([el], 'a-left', 0));
  $$('.masonry figure').forEach((el, i) => tag([el], 'a-zoom', 0) || el.style.setProperty('--d', (i % 3) * .12 + 's'));
  $$('.quote blockquote,.quote cite').forEach((el, i) => tag([el], 'a-zoom', 0) || el.style.setProperty('--d', i * .25 + 's'));
  $$('.cta h2,.cta p,.cta .btn').forEach((el, i) => tag([el], 'a-up', 0) || el.style.setProperty('--d', i * .15 + 's'));
  $$('.form label,.form input,.form textarea,.form .btn').forEach((el, i) => { tag([el], 'a-up', 0); el.style.setProperty('--d', Math.min(i, 12) * .05 + 's'); });
  $$('.text.left > p, .text.left > a.btn').forEach((el, i) => { tag([el], 'a-up', 0); el.style.setProperty('--d', .2 + i * .12 + 's'); });

  $$('.reveal').forEach(el => {
    el.classList.remove('reveal');
    if (!/\ba-(up|left|right|zoom|flip|pop)\b/.test(el.className)) el.classList.add('a-up');
  });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    if (e.target.classList.contains('stat')) countUp(e.target.querySelector('b'));
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.a-up,.a-left,.a-right,.a-zoom,.a-flip,.a-pop').forEach(el => io.observe(el));

  // Count-up numbers (e.g. 12+)
  function countUp(b) {
    if (!b || reduce) return;
    const m = b.textContent.trim().match(/^(\d{1,3})(\+?)$/);
    if (!m) return;
    const end = +m[1], t0 = performance.now(), dur = 1600;
    const step = t => { const p = Math.min((t - t0) / dur, 1); b.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + m[2]; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  // Progress bar, sticky header state, back-to-top, parallax
  const bar = Object.assign(document.createElement('div'), { className: 'progress' });
  const top = Object.assign(document.createElement('button'), { className: 'to-top', innerHTML: '↑', title: 'Top' });
  top.setAttribute('aria-label', 'Back to top');
  top.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
  document.body.append(bar, top);
  const nav = document.querySelector('header.nav');
  const hero = document.querySelector('.hero,.page-hero');
  const emblem = document.querySelector('.hero-emblem');
  const cta = document.querySelector('.cta');
  const quoteEl = document.querySelector('.quote');
  let ticking = false;
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle('stuck', y > 60);
    top.classList.toggle('show', y > 500);
    if (!reduce) {
      if (hero) { hero.style.setProperty('--bg', y * .3 + 'px'); hero.style.setProperty('--py', y * -.12 + 'px'); }
      if (emblem) emblem.style.setProperty('--ey', y * .1 + 'px');
      [[cta, '--bg'], [quoteEl, '--qy']].forEach(([el, v]) => {
        if (!el) return; const r = el.getBoundingClientRect();
        if (r.top < innerHeight && r.bottom > 0) el.style.setProperty(v, (r.top - innerHeight / 2) * (v === '--bg' ? -.15 : .25) + 'px');
      });
    }
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // 3D tilt on cards (desktop pointer only)
  if (!reduce && matchMedia('(hover:hover)').matches) {
    $$('.card,.person,.issue').forEach(c => {
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-8px)`;
      });
      c.addEventListener('mouseleave', () => c.style.transform = '');
    });
  }

  // Lightbox
  const figs = document.querySelectorAll('.masonry figure');
  if (figs.length) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.innerHTML = '<button aria-label="Close">✕</button><img alt="">';
    document.body.appendChild(lb);
    figs.forEach(f => f.addEventListener('click', () => { lb.querySelector('img').src = f.querySelector('img').src; lb.classList.add('open'); }));
    lb.addEventListener('click', () => lb.classList.remove('open'));
    document.addEventListener('keydown', e => e.key === 'Escape' && lb.classList.remove('open'));
  }

  // Forms: open the visitor's mail app with the details (static site, no server)
  document.querySelectorAll('form[data-mail]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(f);
    const body = [...d.entries()].map(([k, v]) => `${k}: ${v}`).join('\n');
    location.href = `mailto:ctakinshasa@gmail.com?subject=${encodeURIComponent(f.dataset.mail)}&body=${encodeURIComponent(body)}`;
  }));
})();
