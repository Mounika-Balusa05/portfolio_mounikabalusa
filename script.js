(() => {
  'use strict';
  document.documentElement.classList.add('js');

  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');
  const links = [...menu.querySelectorAll('a')];

  // Footer year
  document.getElementById('year').textContent = new Date().getFullYear();

  // Mobile menu
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  links.forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Sticky nav background
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 20);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Active link highlighting
  const sections = links.map(a => document.querySelector(a.getAttribute('href')));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => s && spy.observe(s));

  // Reveal cards once as they enter view
  const items = document.querySelectorAll('.card, .title');
  items.forEach(el => el.classList.add('reveal'));
  const reveal = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); } });
  }, { threshold: 0.12 });
  items.forEach(el => reveal.observe(el));

  // Contact form (validation + opens the visitor's email app)
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  const TO_EMAIL = 'your.email@example.com'; // <- put your real email here

  const rules = {
    name: v => v.trim().length >= 2 || 'Please enter your name.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Please enter a valid email address.',
    subject: v => v.trim().length >= 3 || 'Please add a subject.',
    message: v => v.trim().length >= 10 || 'Your message should be at least 10 characters.'
  };

  const check = (field) => {
    const input = form.elements[field];
    const result = rules[field](input.value);
    const ok = result === true;
    document.getElementById('err-' + field).textContent = ok ? '' : result;
    input.closest('.field').classList.toggle('invalid', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    return ok;
  };

  Object.keys(rules).forEach(f => form.elements[f].addEventListener('blur', () => check(f)));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const valid = Object.keys(rules).map(check).every(Boolean);
    if (!valid) {
      status.textContent = 'Please fix the highlighted fields.';
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    const { name, email, subject, message } = form.elements;
    const body = `${message.value}\n\nFrom: ${name.value} (${email.value})`;
    window.location.href = `mailto:${TO_EMAIL}?subject=${encodeURIComponent(subject.value)}&body=${encodeURIComponent(body)}`;
    status.textContent = 'Thanks! Your email app should open with the message ready to send.';
    form.reset();
  });
})();