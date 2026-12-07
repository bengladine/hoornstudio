(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header state on scroll
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menu sluiten' : 'Menu openen');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // Reveal on scroll
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min((i % 4) * 70, 210)}ms`;
      io.observe(el);
    });
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // Active nav link
  const links = [...document.querySelectorAll('.nav a[href^="#"]:not(.btn)')];
  const sections = links.map((l) => document.querySelector(l.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => so.observe(s));
  }

  // Buttons that preselect the contact subject
  const interest = document.getElementById('interest');
  document.querySelectorAll('[data-interest]').forEach((btn) => {
    btn.addEventListener('click', () => { interest.value = btn.dataset.interest; });
  });

  // Contact form
  // Primary: Web3Forms (https://web3forms.com). Put the access key Hessel received by e-mail here.
  // While the key is empty, the form falls back to FormSubmit (https://formsubmit.co).
  const WEB3FORMS_KEY = '53ac5003-cc60-4fba-8abd-787036985014';
  const CONTACT_EMAIL = 'hoornstrastudio@gmail.com';
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  const submitBtn = form.querySelector('button[type="submit"]');
  const mailtoFallback = (d) => {
    const subject = `${d.get('interesse')} — ${d.get('naam')}`;
    const body = `${d.get('bericht')}\n\n—\n${d.get('naam')}\n${d.get('email')}`;
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  const send = async (d) => {
    const subject = `Hoorn Studio: ${d.get('interesse')} — ${d.get('naam')}`;
    const fields = { naam: d.get('naam'), email: d.get('email'), interesse: d.get('interesse'), bericht: d.get('bericht') };
    const url = WEB3FORMS_KEY ? 'https://api.web3forms.com/submit' : `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;
    const payload = WEB3FORMS_KEY
      ? { access_key: WEB3FORMS_KEY, subject, from_name: 'Hoorn Studio website', replyto: d.get('email'), ...fields }
      : { ...fields, _subject: subject, _template: 'table', _captcha: 'false' };
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || String(json.success) === 'false') {
      console.warn('Contactformulier:', res.status, json);
      throw new Error(json.message || `HTTP ${res.status}`);
    }
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('[required]').forEach((f) => {
      const valid = f.value.trim() && (f.type !== 'email' || /\S+@\S+\.\S+/.test(f.value));
      f.classList.toggle('invalid', !valid);
      if (!valid) ok = false;
    });
    if (!ok) { note.textContent = 'Vul alle velden correct in, aub.'; return; }
    const d = new FormData(form);
    if (d.get('_honey')) return; // spam bot

    submitBtn.disabled = true;
    note.textContent = 'Bezig met versturen…';
    try {
      await send(d);
      form.reset();
      note.textContent = 'Bedankt! Je bericht is verstuurd — ik neem snel contact met je op.';
    } catch (err) {
      note.innerHTML = `Versturen lukte niet. <a href="${mailtoFallback(d)}">Stuur je bericht via e-mail</a>.`;
    } finally {
      submitBtn.disabled = false;
    }
  });

  // Year
  document.getElementById('year').textContent = new Date().getFullYear();

  // Animated waveform in the hero
  const canvas = document.getElementById('wave');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, dpr;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const draw = (t) => {
    ctx.clearRect(0, 0, w, h);
    const bars = Math.floor(w / 7);
    const gap = w / bars;
    for (let i = 0; i < bars; i++) {
      const x = i * gap;
      const p = i / bars;
      const env = Math.sin(p * Math.PI) * 0.85 + 0.15;
      const v = (Math.sin(p * 22 + t * 0.0012) * 0.5 + Math.sin(p * 57 - t * 0.0019) * 0.3 + Math.sin(p * 9 + t * 0.0007) * 0.2);
      const amp = Math.abs(v) * env * (h * 0.42) + 1.5;
      const alpha = 0.12 + env * 0.35;
      ctx.fillStyle = `rgba(95, 176, 214, ${alpha})`;
      ctx.fillRect(x, h / 2 - amp, Math.max(gap - 3, 1.5), amp * 2);
    }
    if (!reduceMotion) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
})();
