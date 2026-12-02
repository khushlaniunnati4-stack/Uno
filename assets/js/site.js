/* Uno site interactions
   - Lenis smooth scroll (desktop wheel only; touch stays native)
   - One rAF loop drives Lenis, parallax, progress and the marquee, so motion
     runs at the display's native refresh rate (60/90/120Hz)
   - Only transform/opacity are animated; positions are measured once and cached
   - Everything respects prefers-reduced-motion */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const isWide = () => innerWidth > 900;

  /* ---------- split headings into words (keeps accessible label) ---------- */
  $$('[data-split]').forEach(el => {
    let i = 0;
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
            const inner = document.createElement('span'); inner.textContent = part; inner.style.setProperty('--i', i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  });

  /* ---------- icon stroke lengths for draw-on ---------- */
  $$('.ico .d').forEach((p, idx) => {
    let len = 120;
    try { len = Math.ceil(p.getTotalLength()) + 2; } catch (e) {}
    p.style.setProperty('--len', len);
    if (!p.style.getPropertyValue('--k')) p.style.setProperty('--k', idx % 4);
  });

  /* ---------- Lenis ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1, syncTouch: false, touchMultiplier: 1 });
  }
  const scrollTo = target => {
    if (lenis) lenis.scrollTo(target, { offset: -72, duration: 1.35, easing: t => 1 - Math.pow(1 - t, 4) });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id === '#') return;
    const t = id === '#top' ? document.body : $(id);
    if (!t) return;
    e.preventDefault();
    if (id === '#top') { lenis ? lenis.scrollTo(0, { duration: 1.2 }) : scrollTo(document.body); }
    else scrollTo(t);
    history.replaceState(null, '', id === '#top' ? location.pathname : id);
    if (id !== '#top') { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  }));

  /* ---------- cached layout ---------- */
  const hdr = $('.hdr'), bar = $('.progress'), nav = $('#nav');
  const heroCopy = $('.hero-copy');
  const layers = $$('[data-depth-y]').map(el => ({ el, sy: +el.dataset.depthY, p: +(el.dataset.depthP || 0), anchor: el.hasAttribute('data-anchor') }));
  let pxT = 0, pyT = 0, px = 0, py = 0;
  const heroEl = $('.hero');
  if (fine && !reduce && heroEl) {
    heroEl.addEventListener('pointermove', e => { pxT = e.clientX / innerWidth - 0.5; pyT = e.clientY / innerHeight - 0.5; });
    heroEl.addEventListener('pointerleave', () => { pxT = 0; pyT = 0; });
  }
  const parallax = $$('[data-parallax]').map(img => ({ img, f: +img.dataset.parallax, top: 0, h: 0 }));
  let docMax = 1, vh = innerHeight;
  const measure = () => {
    vh = innerHeight;
    docMax = Math.max(1, root.scrollHeight - vh);
    const y = scrollY;
    parallax.forEach(p => { const r = p.img.parentElement.getBoundingClientRect(); p.top = r.top + y; p.h = r.height; });
    measureMarquee();
  };

  /* ---------- marquee ---------- */
  const track = $('.track ul');
  let half = 0, mx = 0, paused = false;
  if (track) {
    track.insertAdjacentHTML('beforeend', track.innerHTML);
    [...track.children].slice(track.children.length / 2).forEach(li => li.setAttribute('aria-hidden', 'true'));
    const sec = $('.names');
    sec.addEventListener('mouseenter', () => paused = true);
    sec.addEventListener('mouseleave', () => paused = false);
  }
  function measureMarquee() { if (track) half = track.scrollWidth / 2; }

  /* ---------- one frame loop ---------- */
  let y = scrollY, lastY = y, vel = 0, prevT = performance.now(), dirty = true;
  const onScroll = (sy, v) => { y = sy; vel = v || 0; dirty = true; };
  if (lenis) lenis.on('scroll', e => onScroll(e.scroll, e.velocity));
  else addEventListener('scroll', () => onScroll(scrollY, 0), { passive: true });

  const frame = t => {
    const dt = Math.min(50, t - prevT); prevT = t;
    if (lenis) lenis.raf(t);

    if (dirty) {
      dirty = false;
      hdr.classList.toggle('scrolled', y > 16);
      const hide = y > 520 && y > lastY + 2 && !nav.classList.contains('open');
      if (y < lastY - 2 || y < 520) hdr.classList.remove('hide'); else if (hide) hdr.classList.add('hide');
      lastY = y;
      bar.style.transform = `scaleX(${Math.min(1, y / docMax)})`;
      if (heroCopy && !reduce && isWide() && y < vh * 1.2) {
        heroCopy.style.transform = `translate3d(0,${(y * 0.07).toFixed(2)}px,0)`;
        heroCopy.style.opacity = Math.max(0, 1 - y / (vh * 0.95)).toFixed(3);
      }
      if (!reduce) parallax.forEach(p => {
        if (p.top + p.h < y || p.top > y + vh) return;
        const prog = (p.top + p.h / 2 - (y + vh / 2)) / vh;
        p.img.style.transform = `translate3d(0,${(prog * -100 * p.f).toFixed(2)}%,0)`;
      });
    }

    if (!reduce && layers.length && y < vh * 1.3) {
      px += (pxT - px) * Math.min(1, dt * 0.006); py += (pyT - py) * Math.min(1, dt * 0.006);
      layers.forEach(l => {
        const tx = -px * l.p;
        let ty = y * l.sy - py * l.p;
        if (l.anchor) ty = Math.max(0, ty); // anchored layers may sink, never lift off the bottom edge
        const base = l.el.classList.contains('cutout-wrap') ? 'translateX(var(--cx,-44%)) ' : '';
        l.el.style.transform = `${base}translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0)`;
      });
    }

    if (track && !reduce && half) {
      const speed = paused ? 0 : 0.04 + Math.min(Math.abs(vel) * 0.018, 0.5);
      mx -= speed * dt;
      if (-mx >= half) mx += half;
      track.style.transform = `translate3d(${mx.toFixed(2)}px,0,0)`;
    }
    requestAnimationFrame(frame);
  };

  /* ---------- reveals ---------- */
  const revealTargets = $$('.rv, .split:not(#hero-title), [data-reveal], .shot, .compare, .req-cutout, .foot-chair');
  const reveal = el => {
    el.classList.add('in');
    if (el.querySelector('.ico') || el.classList.contains('pillar')) el.classList.add('drawn');
  };
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    revealTargets.forEach(el => io.observe(el));
  } else revealTargets.forEach(reveal);
  $$('.compare tbody tr').forEach((tr, i) => tr.style.setProperty('--i', i));

  /* ---------- sticky mobile CTA: shows after the hero, hides at the form ---------- */
  const mcta = $('.mcta');
  if (mcta) {
    const req = $('#request');
    let atForm = false;
    if (req && 'IntersectionObserver' in window) new IntersectionObserver(es => { atForm = es[0].isIntersecting; tick(); }, { threshold: 0.05 }).observe(req);
    const tick = () => mcta.classList.toggle('on', scrollY > vh * 0.7 && !atForm && !nav.classList.contains('open'));
    addEventListener('scroll', tick, { passive: true });
    if (lenis) lenis.on('scroll', tick);
  }

  /* ---------- active nav section ---------- */
  const navLinks = $$('.nav > a:not(.btn)').filter(a => a.getAttribute('href').startsWith('#'));
  if ('IntersectionObserver' in window) {
    const map = new Map(navLinks.map(a => [$(a.getAttribute('href')), a]).filter(([s]) => s));
    const so = new IntersectionObserver(es => es.forEach(e => {
      const a = map.get(e.target); if (!a) return;
      if (e.isIntersecting) { navLinks.forEach(l => l.classList.remove('active')); a.classList.add('active'); }
    }), { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, s) => so.observe(s));
  }

  /* ---------- count-up ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const co = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; co.unobserve(e.target);
      const el = e.target, end = +el.dataset.count, sup = el.querySelector('sup').outerHTML, t0 = performance.now(), d = 1500;
      const tick = t => { const p = Math.min(1, (t - t0) / d); el.innerHTML = Math.round(end * (1 - Math.pow(1 - p, 4))) + sup; if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }), { threshold: 0.6 });
    $$('[data-count]').forEach(c => co.observe(c));
  }

  /* ---------- AI answer typing demo ---------- */
  const ask = $('.ask');
  if (ask) {
    const typed = $('.typed', ask), ans = $('.ans'), q = ask.dataset.type;
    const run = () => {
      if (reduce) { typed.textContent = q; ans.classList.add('on'); return; }
      let k = 0;
      const step = () => {
        typed.textContent = q.slice(0, ++k);
        if (k < q.length) setTimeout(step, 18 + Math.random() * 28);
        else setTimeout(() => ans.classList.add('on'), 320);
      };
      step();
    };
    if ('IntersectionObserver' in window) {
      const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { o.disconnect(); setTimeout(run, 250); } }, { threshold: 0.5 });
      o.observe(ask);
    } else run();
  }

  /* ---------- magnetic buttons (mouse only) ---------- */
  if (fine && !reduce) $$('[data-magnetic]').forEach(b => {
    let raf = 0, tx = 0, ty = 0;
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      tx = (e.clientX - r.left - r.width / 2) * 0.16; ty = (e.clientY - r.top - r.height / 2) * 0.26;
      if (!raf) raf = requestAnimationFrame(() => { b.style.transform = `translate3d(${tx}px,${ty}px,0)`; raf = 0; });
    });
    b.addEventListener('pointerleave', () => {
      b.style.transition = 'transform .7s cubic-bezier(.16,1,.3,1)';
      b.style.transform = '';
      setTimeout(() => b.style.transition = '', 700);
    });
  });

  /* ---------- mobile menu ---------- */
  const menu = $('.menu');
  const setMenu = open => {
    nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu';
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

  /* ---------- method tabs with sliding indicator ---------- */
  const tabs = $$('.steps [role="tab"]'), ind = $('.steps .ind');
  const moveInd = tab => {
    if (!ind || !tab) return;
    const li = tab.parentElement;
    if (isWide()) { ind.style.width = ''; ind.style.height = li.offsetHeight + 'px'; ind.style.transform = `translate3d(0,${li.offsetTop}px,0)`; }
    else { ind.style.height = ''; ind.style.width = li.offsetWidth + 'px'; ind.style.transform = `translate3d(${li.offsetLeft}px,0,0)`; }
  };
  const select = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab, p = $('#' + t.getAttribute('aria-controls'));
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; p.hidden = !on;
      p.classList.remove('show');
      if (on) {
        void p.offsetWidth; p.classList.add('show');
        const ico = $('.ico', p);
        if (ico && !reduce) { ico.classList.remove('drawn'); void ico.getBoundingClientRect(); requestAnimationFrame(() => ico.classList.add('drawn')); }
      }
    });
    moveInd(tab);
    if (focus) tab.focus();
    if (!isWide()) {
      const list = tab.closest('.steps');
      list.scrollTo({ left: tab.parentElement.offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' });
    }
    lenis && lenis.resize();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      let j = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); select(tabs[j], true); }
    });
  });

  /* ---------- writing filter with sliding pill ---------- */
  const fbtns = $$('.filters button'), pill = $('.filters .pill'), items = $$('.articles li');
  const movePill = b => { if (pill && b) { pill.style.width = b.offsetWidth + 'px'; pill.style.transform = `translate3d(${b.offsetLeft}px,0,0)`; } };
  fbtns.forEach(b => b.addEventListener('click', () => {
    fbtns.forEach(x => x.setAttribute('aria-pressed', x === b));
    movePill(b);
    items.forEach(li => {
      const show = b.dataset.f === 'all' || li.dataset.pub === b.dataset.f;
      li.hidden = !show;
      if (show && !reduce) { li.classList.remove('in'); void li.offsetWidth; li.classList.add('in'); }
    });
    lenis && lenis.resize();
    measure();
  }));

  /* ---------- FAQ: smooth open/close, one at a time ---------- */
  const dets = $$('.faq details');
  const closeD = d => {
    const body = $('.ans-body', d);
    if (reduce) { d.open = false; return; }
    body.style.gridTemplateRows = '0fr';
    const done = () => { d.open = false; body.style.gridTemplateRows = ''; body.removeEventListener('transitionend', done); lenis && lenis.resize(); measure(); };
    body.addEventListener('transitionend', done);
  };
  dets.forEach(d => {
    $('summary', d).addEventListener('click', e => {
      e.preventDefault();
      if (d.open) { closeD(d); return; }
      dets.forEach(o => o !== d && o.open && closeD(o));
      const body = $('.ans-body', d);
      d.open = true;
      if (!reduce) {
        body.style.gridTemplateRows = '0fr';
        requestAnimationFrame(() => requestAnimationFrame(() => { body.style.gridTemplateRows = '1fr'; }));
        body.addEventListener('transitionend', () => { body.style.gridTemplateRows = ''; lenis && lenis.resize(); measure(); }, { once: true });
      }
    });
  });

  /* ---------- offers set the request type ---------- */
  $$('[data-need]').forEach(a => a.addEventListener('click', () => {
    const need = $('#f-need'); if (need) need.value = a.dataset.need;
    const h = $('#snapshot-form h3'); if (h) h.textContent = a.dataset.need === 'AI Visibility Snapshot' ? 'Request a free AI Visibility Snapshot' : `Enquire: ${a.dataset.need}`;
  }));

  /* ---------- form: validation + mailto ---------- */
  const form = $('#snapshot-form');
  if (form) {
    const rules = {
      company: v => v.length > 1,
      site: v => /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(v),
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
      industry: v => v.length > 1,
      competitors: () => true
    };
    const check = n => { const ok = rules[n](form[n].value.trim()); form[n].setAttribute('aria-invalid', String(!ok)); return ok; };
    Object.keys(rules).forEach(n => form[n].addEventListener('blur', () => form[n].value.trim() && check(n)));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = Object.keys(rules).filter(n => !check(n));
      if (bad.length) { form[bad[0]].focus(); return; }
      const v = n => form[n].value.trim();
      let site = v('site'); if (!/^https?:\/\//i.test(site)) site = 'https://' + site;
      const need = v('need');
      const subject = `${need} request: ${v('company')}`;
      const body = [
        'Hi Unnati,', '',
        `I'd like to request: ${need}`, '',
        `Company: ${v('company')}`,
        `Website: ${site}`,
        `Work email: ${v('email')}`,
        `Industry: ${v('industry')}`,
        v('competitors') ? `Main competitors: ${v('competitors')}` : '', '',
        v('message') ? `Context: ${v('message')}` : '', ''
      ].join('\n');
      location.href = `mailto:khushlaniunnati4@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const s = $('#sent'); s.textContent = 'Your email app should open with the request filled in. Press send there to reach Unnati.'; s.classList.add('on');
    });
  }

  /* ---------- boot ---------- */
  const boot = () => {
    document.body.classList.add('loaded');
    $('#hero-title') && $('#hero-title').classList.add('in');
    $('.cite') && $('.cite').classList.add('drawn');
    measure();
    moveInd($('.steps [aria-selected="true"]'));
    movePill($('.filters [aria-pressed="true"]'));
    requestAnimationFrame(frame);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { measure(); moveInd($('.steps [aria-selected="true"]')); movePill($('.filters [aria-pressed="true"]')); dirty = true; }, 120); });
  addEventListener('load', () => { measure(); lenis && lenis.resize(); });
  $('#yr') && ($('#yr').textContent = new Date().getFullYear());
})();
