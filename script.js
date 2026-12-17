/* Opened straight from the folder (file://): clean links like /work become work.html.
   On the live site (Vercel) nothing changes and the clean addresses stay. */
(() => {
  if (location.protocol !== 'file:') return;
  const toFile = h => {
    if (h === '/') return 'index.html';
    if (h === '/services') return 'index.html#services';
    if (h.startsWith('/#')) return 'index.html' + h.slice(1);
    if (h.startsWith('/assets/')) return h.slice(1);
    const m = h.match(/^\/([a-z0-9-]+)(#.*)?$/i);
    return m ? m[1] + '.html' + (m[2] || '') : null;
  };
  document.querySelectorAll('a[href^="/"]').forEach(a => {
    const f = toFile(a.getAttribute('href'));
    if (f) a.setAttribute('href', f);
  });
})();
/* Syed Muhammad Hunain — portfolio scripts */
(() => {
  'use strict';
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const introDelay = html.classList.contains('intro') ? 1300 : (html.classList.contains('pt-in') ? 450 : 0);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const isMobile = () => window.innerWidth <= 860;

  $$('.year').forEach(e => { e.textContent = new Date().getFullYear(); });

  /* ---------- navigation ---------- */
  const nav = $('#nav');
  const dots = nav ? $('.dots', nav) : null;
  let pinned = false;
  const setOpen = open => {
    if (!nav) return;
    nav.classList.toggle('open', open);
    if (dots) dots.setAttribute('aria-expanded', String(open));
  };
  if (dots) dots.addEventListener('click', e => {
    e.stopPropagation();
    if (isMobile()) setOpen(!nav.classList.contains('open'));
    else { nav.classList.remove('compact'); pinned = true; }
  });
  $$('#menu a, .nav-cta').forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('click', e => { if (nav && nav.classList.contains('open') && !nav.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav && nav.classList.contains('open')) { setOpen(false); if (dots) dots.focus(); }
  });

  /* ---------- scroll: floating contact bar ---------- */
  // The menu always stays fully visible. The contact bar shows after the hero;
  // on phones it only shows while scrolling up, so it never covers what you read.
  const fbar = $('.fbar');
  let lastY = window.scrollY, ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = window.scrollY;
    if (nav) nav.classList.remove('compact');
    if (fbar) {
      const nearEnd = y + window.innerHeight > document.documentElement.scrollHeight - 220;
      const blocked = y < window.innerHeight * 0.6 || nearEnd || (nav && nav.classList.contains('open')) || document.body.classList.contains('hire-open') || document.body.classList.contains('lb-lock');
      let show;
      if (blocked) show = false;
      else if (!isMobile()) show = true;
      else if (y < lastY - 3) show = true;
      else if (y > lastY + 3) show = false;
      else show = fbar.classList.contains('show');
      fbar.classList.toggle('show', show);
    }
    lastY = y;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- project viewer: screens + details + previous / next ---------- */
  const viewLinks = $$('[data-full]');
  if (viewLinks.length) {
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'lb-title');
    box.innerHTML =
      '<button class="lb-close" type="button" aria-label="Close">×</button>' +
      '<div class="lb-head"><p class="lb-count"></p><h2 class="lb-title" id="lb-title"></h2><p class="lb-type"></p><p class="lb-desc"></p></div>' +
      '<div class="lb-imgs"></div>' +
      '<div class="lb-nav"><button class="lb-prev" type="button" aria-label="Previous project">← <span>Previous</span></button><button class="lb-next" type="button" aria-label="Next project"><span>Next</span> →</button></div>';
    document.body.appendChild(box);
    const imgs = $('.lb-imgs', box), title = $('.lb-title', box), count = $('.lb-count', box), type = $('.lb-type', box), desc = $('.lb-desc', box);
    const closeBtn = $('.lb-close', box), prevBtn = $('.lb-prev', box), nextBtn = $('.lb-next', box);
    let last = null, list = [], idx = 0;
    const visible = () => viewLinks.filter(a => !a.hidden && a.offsetParent !== null);
    const show = a => {
      const srcs = a.dataset.full.split('|').map(s => s.trim()).filter(Boolean);
      const name = a.querySelector('h3') ? a.querySelector('h3').textContent : (a.dataset.title || '');
      const kind = a.querySelector('.pmeta p') ? a.querySelector('.pmeta p').textContent : '';
      imgs.innerHTML = '';
      srcs.forEach((src, n) => {
        const im = document.createElement('img');
        im.src = src;
        im.decoding = 'async';
        im.alt = name + (srcs.length > 1 ? ' — screen ' + (n + 1) + ' of ' + srcs.length : '');
        if (a.dataset.fit) im.style.maxHeight = 'calc(100vh - 260px)';
        imgs.appendChild(im);
      });
      title.textContent = name;
      type.textContent = kind + (srcs.length > 1 && !/screen/i.test(kind) ? '  ·  ' + srcs.length + ' screens' : '');
      desc.textContent = a.dataset.desc || '';
      desc.hidden = !a.dataset.desc;
      count.textContent = list.length > 1 ? (idx + 1) + ' / ' + list.length : '';
      prevBtn.hidden = nextBtn.hidden = list.length < 2;
      box.scrollTop = 0;
    };
    const open = a => {
      last = a;
      list = visible();
      idx = Math.max(0, list.indexOf(a));
      show(a);
      box.classList.add('open');
      document.body.classList.add('lb-lock');
      if (fbar) fbar.classList.remove('show');
      closeBtn.focus();
    };
    const step = dir => {
      if (list.length < 2) return;
      idx = (idx + dir + list.length) % list.length;
      last = list[idx];
      show(last);
    };
    const close = () => {
      box.classList.remove('open');
      document.body.classList.remove('lb-lock');
      if (last) last.focus();
    };
    viewLinks.forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(a); }));
    prevBtn.addEventListener('click', e => { e.stopPropagation(); step(-1); });
    nextBtn.addEventListener('click', e => { e.stopPropagation(); step(1); });
    closeBtn.addEventListener('click', close);
    box.addEventListener('click', e => { if (!e.target.closest('.lb-imgs img, .lb-head, .lb-nav')) close(); });
    document.addEventListener('keydown', e => {
      if (!box.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'Tab') {
        const items = [closeBtn, prevBtn, nextBtn].filter(b => !b.hidden);
        const i = items.indexOf(document.activeElement);
        e.preventDefault();
        items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
      }
    });
  }
  /* ---------- work filters ---------- */
  const fbtns = $$('.filters button');
  if (fbtns.length) {
    const cards = $$('.pcard');
    const empty = $('.empty');
    fbtns.forEach(b => {
      const f = b.dataset.f;
      const n = f === 'all' ? cards.length : cards.filter(c => c.dataset.cat.split(' ').includes(f)).length;
      let sup = b.querySelector('sup');
      if (!sup) { sup = document.createElement('sup'); b.appendChild(sup); }
      sup.textContent = n;
    });
    fbtns.forEach(b => b.addEventListener('click', () => {
      fbtns.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      const f = b.dataset.f;
      let shown = 0;
      cards.forEach(c => {
        const ok = f === 'all' || c.dataset.cat.split(' ').includes(f);
        c.hidden = !ok;
        if (ok) { shown++; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); }
      });
      if (empty) empty.hidden = shown > 0;
    }));
  }

  /* ---------- FAQ: one answer open at a time ---------- */
  const faqs = $$('.faq details');
  faqs.forEach(d => d.addEventListener('toggle', () => {
    if (d.open) faqs.forEach(o => { if (o !== d) o.open = false; });
  }));

  /* ---------- headings: split into words for the slide-up ---------- */
  const split = el => {
    let i = 0;
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            w.setAttribute('aria-hidden', 'true');
            const inner = document.createElement('span');
            inner.className = 'wi';
            inner.style.setProperty('--i', i++);
            inner.textContent = part;
            w.appendChild(inner);
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
    // keep a trailing "." on the same line as the word before it
    $$('.w', el).forEach(w => {
      const prev = w.previousSibling;
      if (prev && prev.nodeType === 1 && !prev.classList.contains('w') && /^[.,!?;:…]+$/.test(w.textContent)) {
        const keep = document.createElement('span');
        keep.style.whiteSpace = 'nowrap';
        prev.replaceWith(keep);
        keep.append(prev, w);
      }
    });
    el.classList.add('split');
  };

  const countUp = b => {
    const to = +b.dataset.to, suf = b.dataset.suf || '', t0 = performance.now(), dur = 1400;
    const step = t => {
      const p = Math.min((t - t0) / dur, 1);
      b.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const splitEls = $$('h1, .h2, .f-big');
  const revSel = '.eyebrow,.lede,.hero-actions,.stage,.stat,.sec-head p,.filters,.pcard,.view-all,.tools,.tool-names,.small-label,.svc,.me-card,.bio > *,.faq details,.cta-sec p,.cta-row,.ccard,.alt-mail,.f-pill,.f-sub,.f-btn,.f-social,.f-top > .f-col,.f-bottom,.nf b,.nf p,.nf .btn';
  const revEls = $$(revSel);

  if (reduce) {
    [...splitEls, ...revEls].forEach(e => e.classList.add('in'));
  } else {
    splitEls.forEach(split);
    const counts = new Map();
    revEls.forEach(el => {
      el.classList.add('rv');
      const p = el.parentElement;
      const n = counts.get(p) || 0;
      counts.set(p, n + 1);
      const intro = el.closest('.hero, .phero, .nf');
      el.style.setProperty('--d', (intro ? 0.35 + n * 0.12 : Math.min(n * 0.08, 0.4)) + 's');
    });
    $$('.stat b[data-to]').forEach(b => { b.textContent = '0' + (b.dataset.suf || ''); });
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      const b = e.target.matches('.stat') ? $('b[data-to]', e.target) : null;
      if (b) countUp(b);
      io.unobserve(e.target);
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    const start = () => [...splitEls, ...revEls].forEach(t => io.observe(t));
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fontsReady, new Promise(r => setTimeout(r, 1200))]).then(() => setTimeout(start, introDelay));

    /* curtain wipe between pages */
    window.addEventListener('pageshow', e => { if (e.persisted) html.classList.remove('pt-out'); });
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === '_blank' || a.hasAttribute('data-full') || a.hasAttribute('download')) return;
      if (a.origin !== location.origin || !/(\.html|\/|\/[^./]+)$/.test(a.pathname)) return;
      if (a.pathname === location.pathname && a.hash) return;
      e.preventDefault();
      try { sessionStorage.setItem('pt', '1'); } catch (err) {}
      html.classList.add('pt-out');
      setTimeout(() => { location.href = a.href; }, 340);
    });
  }

  /* ---------- desktop extras: cursor, magnetic buttons, 3D tilt ---------- */
  if (fine && !reduce) {
    const cur = document.createElement('div');
    cur.className = 'cursor';
    cur.innerHTML = '<span></span>';
    document.body.appendChild(cur);
    const label = cur.firstChild;
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; cur.classList.add('on'); }, { passive: true });
    document.addEventListener('mouseleave', () => cur.classList.remove('on'));
    const loop = () => {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      cur.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px)';
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener('mouseover', e => {
      const view = e.target.closest('[data-full]');
      const hot = e.target.closest('a, button, summary, label');
      cur.classList.toggle('view', !!view);
      cur.classList.toggle('hover', !!hot && !view);
      label.textContent = view ? 'View' : '';
    });

    $$('.btn, .pill-cta, .f-btn, .fbar a').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - (r.left + r.width / 2)) * 0.25).toFixed(1) + 'px ' + ((e.clientY - (r.top + r.height / 2)) * 0.35).toFixed(1) + 'px';
      });
      b.addEventListener('mouseleave', () => { b.style.translate = ''; });
    });

    const tilt = (el, area, amt) => {
      area.addEventListener('mousemove', e => {
        const r = area.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(1100px) rotateY(' + (px * amt).toFixed(2) + 'deg) rotateX(' + (-py * amt).toFixed(2) + 'deg)';
      });
      area.addEventListener('mouseleave', () => { el.style.transform = ''; });
    };
    const stage = $('.stage');
    if (stage) tilt(stage, $('.hero') || stage, 10);
    $$('.me-card').forEach(c => tilt(c, c, 8));
  }

  /* ---------- footer: giant name, letter by letter ---------- */
  const mark = $('.f-mark');
  if (mark) {
    const inner = $('span', mark);
    const text = inner.textContent;
    inner.textContent = '';
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.style.setProperty('--i', i);
      s.textContent = ch;
      inner.appendChild(s);
    });
    const fit = () => {
      mark.style.fontSize = '100px';
      const w = inner.getBoundingClientRect().width;
      if (w > 0) mark.style.fontSize = Math.floor(100 * (mark.clientWidth / w) * 0.99) + 'px';
    };
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    let t;
    window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 120); });
    if (reduce) mark.classList.add('in');
    else {
      const mio = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { mark.classList.add('in'); mio.disconnect(); }
      }), { threshold: 0.3 });
      mio.observe(mark);
    }
  }
})();
/* ================= Hire Me panel: form that sends to Gmail ================= */
(() => {
  'use strict';
  const EMAIL = 'syed.muhammad.hunain1@gmail.com';
  const ENDPOINT = 'https://formsubmit.co/ajax/' + EMAIL;
  const GMAIL = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + EMAIL;
  const ICON_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const ICON_SEND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 10 14"/><path d="M21 3 14 21l-4-7-7-4z"/></svg>';
  const ICON_OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

  const backdrop = document.createElement('div');
  backdrop.className = 'hire-backdrop';
  const panel = document.createElement('aside');
  panel.className = 'hire';
  panel.id = 'hire';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-labelledby', 'hire-title');
  panel.innerHTML =
    '<button class="hire-close" type="button" aria-label="Close">' + ICON_X + '</button>' +
    '<h2 id="hire-title">Hire Me</h2>' +
    '<p class="hire-sub">Fill out the form below or <a href="' + GMAIL + '" target="_blank" rel="noopener noreferrer">email me directly</a>.</p>' +
    '<div class="hire-me"><img src="assets/avatar.jpg?v=2" alt="" width="54" height="54"><div><b>Syed Muhammad Hunain</b><small>' + EMAIL + '</small></div></div>' +
    '<form class="hire-form" novalidate>' +
      '<div class="field"><label for="hire-name">Name</label><input id="hire-name" name="name" type="text" placeholder="Name" autocomplete="name" required></div>' +
      '<div class="field"><label for="hire-email">Email</label><input id="hire-email" name="email" type="email" placeholder="Email" autocomplete="email" required></div>' +
      '<div class="field full"><label for="hire-msg">Send a message or describe your project</label><textarea id="hire-msg" name="message" placeholder="Hi Hunain, I would like to…" required></textarea></div>' +
      '<input class="hp" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<button class="hire-send" type="submit">' + ICON_SEND + '<span>Send Message</span></button>' +
      '<p class="hire-status" role="status" aria-live="polite"></p>' +
    '</form>' +
    '<div class="hire-done"><div class="tick">' + ICON_OK + '</div><h3>Message sent!</h3><p>Thanks for reaching out. I will reply to your email soon.</p><button class="btn" type="button" data-again>Send another message</button></div>' +
    '<p class="hire-note">You can also write to me directly at ' + EMAIL + '.</p>';
  document.body.append(backdrop, panel);

  const form = panel.querySelector('.hire-form');
  const status = panel.querySelector('.hire-status');
  const sendBtn = panel.querySelector('.hire-send');
  const closeBtn = panel.querySelector('.hire-close');
  let lastFocus = null;

  const open = () => {
    lastFocus = document.activeElement;
    document.body.classList.add('hire-open');
    setTimeout(() => panel.querySelector('#hire-name').focus(), 350);
  };
  const close = () => {
    document.body.classList.remove('hire-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  // every "Contact" button opens the panel instead of leaving the page
  const triggers = '[data-hire], .nav-cta, .fb-dark, .pill-cta:not([download]), .cta-row .btn.light, .f-btn, .me-meta a';
  document.addEventListener('click', e => {
    const t = e.target.closest(triggers);
    if (!t || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    e.stopPropagation();
    const nav = document.getElementById('nav');
    if (nav) nav.classList.remove('open');
    open();
  }, true);
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);
  document.addEventListener('keydown', e => {
    if (!document.body.classList.contains('hire-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const items = [...panel.querySelectorAll('button, a[href], input:not(.hp), textarea')].filter(el => el.offsetParent !== null);
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  if (location.hash === '#hire') open();

  const fallback = (name, msg) => GMAIL + '&su=' + encodeURIComponent('Portfolio message from ' + (name || 'a visitor')) + '&body=' + encodeURIComponent(msg || '');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(form);
    if (f.get('_honey')) return;
    const name = String(f.get('name') || '').trim();
    const email = String(f.get('email') || '').trim();
    const message = String(f.get('message') || '').trim();
    status.className = 'hire-status';
    if (!name || !email || !message) { status.classList.add('err'); status.textContent = 'Please fill in your name, email and message.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { status.classList.add('err'); status.textContent = 'Please enter a valid email address.'; return; }
    sendBtn.disabled = true;
    sendBtn.querySelector('span').textContent = 'Sending…';
    status.textContent = '';
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, email, message, _replyto: email, _subject: 'New portfolio message from ' + name, _template: 'table', _captcha: 'false' })
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || String(out.success) !== 'true') throw new Error(out.message || 'Failed');
      form.reset();
      panel.classList.add('sent');
    } catch (err) {
      status.classList.add('err');
      const wa = 'https://wa.me/923240232403?text=' + encodeURIComponent('Hi Hunain, I am ' + name + ' (' + email + '). ' + message);
      status.innerHTML = 'The form could not send your message right now. Your text is saved, so send it with one tap instead:' +
        '<span class="hire-alt"><a class="btn" href="' + fallback(name, message) + '" target="_blank" rel="noopener noreferrer">Send via Gmail</a>' +
        '<a class="btn ghost" href="' + wa + '" target="_blank" rel="noopener noreferrer">Send on WhatsApp</a></span>';
    } finally {
      sendBtn.disabled = false;
      sendBtn.querySelector('span').textContent = 'Send Message';
    }
  });
  panel.querySelector('[data-again]').addEventListener('click', () => {
    panel.classList.remove('sent');
    panel.querySelector('#hire-name').focus();
  });
})();
/* ================= /services address ================= */
// /services shows the Services section of the Home page with a clean address.
(() => {
  'use strict';
  const target = document.getElementById('services');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onServices = () => location.pathname.replace(/\/+$/, '') === '/services';
  const markActive = () => {
    const on = onServices();
    document.querySelectorAll('#menu a').forEach(a => {
      const h = a.getAttribute('href');
      const active = on ? h === '/services' : (h === '/' && location.pathname === '/');
      if (h === '/' || h === '/services') {
        a.classList.toggle('active', active);
        if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      }
    });
  };
  const goTo = smooth => { if (target) target.scrollIntoView({ behavior: smooth && !reduce ? 'smooth' : 'auto', block: 'start' }); };
  if (onServices()) {
    markActive();
    if (document.readyState === 'complete') goTo(false); else window.addEventListener('load', () => goTo(false));
  }
  if (!target) return; // on other pages the link simply opens /services
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href="/services"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const nav = document.getElementById('nav');
    if (nav) { nav.classList.remove('open'); const dots = nav.querySelector('.dots'); if (dots) dots.setAttribute('aria-expanded', 'false'); }
    if (!onServices()) history.pushState(null, '', '/services');
    markActive();
    goTo(true);
  }, true);
  window.addEventListener('popstate', () => {
    markActive();
    if (onServices()) goTo(true);
    else if (location.pathname === '/') window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
})();