/**
 * Dr. Hitesh Chitroda - Senior Consultant Neurosurgeon
 * Vanilla JavaScript, no dependencies.
 */
(() => {
  'use strict';

  const WHATSAPP_NUMBER = '919876543210';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Clinic open / closed (always in India time) ---------- */
  const statusBadge = $('.live-status-badge');
  const clinicStatus = $('.clinic-status');
  function updateStatus() {
    const ist = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    const open = ist.getDay() !== 0 && ist.getHours() >= 9 && ist.getHours() < 20;
    statusBadge.classList.toggle('closed', !open);
    statusBadge.textContent = open ? 'Open Now' : 'Closed (Opens 9 AM)';
    clinicStatus.classList.toggle('open', open);
    clinicStatus.textContent = open ? 'The clinic is open' : 'The clinic is closed. For emergencies, please call.';
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  /* ---------- Mobile menu ---------- */
  const menu = $('.nav-menu');
  const toggle = $('.nav-toggle');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) { setMenu(false); closeSubs(); } });

  // Dropdowns: hover on desktop, arrow button for touch and keyboard
  const navItems = $$('.nav-item');
  function setSub(item, open) {
    item.classList.toggle('open', open);
    $('.nav-chevron', item).setAttribute('aria-expanded', String(open));
  }
  function closeSubs() { navItems.forEach((item) => setSub(item, false)); }
  navItems.forEach((item) => $('.nav-chevron', item).addEventListener('click', () => {
    const open = !item.classList.contains('open');
    closeSubs();
    setSub(item, open);
  }));
  document.addEventListener('click', (e) => { if (!e.target.closest('.navbar')) { setMenu(false); closeSubs(); } });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSubs();
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); toggle.focus(); }
  });

  /* ---------- Search and information panel ---------- */
  $$('[data-open]').forEach((btn) => btn.addEventListener('click', () => {
    setMenu(false);
    document.getElementById(btn.dataset.open).showModal();
  }));
  $$('dialog').forEach((d) => d.addEventListener('click', (e) => {
    if (e.target === d || e.target.closest('[data-close]')) d.close();
  }));

  const searchDialog = $('#searchDialog');
  const searchInput = $('#siteSearch');
  const results = $('.search-results');
  const searchIndex = [
    ...$$('.service-card').map((el) => ({ el, title: $('h3', el).textContent, type: 'Service' })),
    ...$$('.condition-item').map((el) => ({ el, title: $('h4', el).textContent, type: 'Condition' })),
    ...$$('.faq-item').map((el) => ({ el, title: $('.faq-question', el).textContent.trim(), type: 'FAQ' })),
  ].map((entry) => ({ ...entry, text: entry.el.textContent.toLowerCase() }));

  function renderResults() {
    const words = searchInput.value.toLowerCase().split(/\s+/).filter(Boolean);
    results.replaceChildren();
    if (!words.length) return;
    const hits = searchIndex.filter((entry) => words.every((w) => entry.text.includes(w))).slice(0, 8);
    if (!hits.length) {
      const p = document.createElement('p');
      p.textContent = 'No match found. Please call or message the clinic.';
      results.append(p);
    }
    hits.forEach(({ el, title, type }) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      const small = document.createElement('small');
      a.href = '#';
      a.textContent = title;
      small.textContent = type;
      a.append(small);
      a.addEventListener('click', (e) => {
        e.preventDefault();
        searchDialog.close();
        if (el.classList.contains('faq-item')) faqItems.forEach((item) => setFaq(item, item === el));
        el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      });
      li.append(a);
      results.append(li);
    });
  }
  searchInput.addEventListener('input', renderResults);

  /* ---------- Scroll: progress, active link, back to top ---------- */
  const progress = $('.scroll-progress-bar');
  const backToTop = $('.back-to-top');
  const navbar = $('.navbar');
  const links = $$('.nav-link');
  // "Pages" is only a menu heading, so it is not tracked
  const targets = links.map((l) => (l.textContent === 'Pages' ? null : $(l.getAttribute('href'))));
  let ticking = false;
  function onScroll() {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    backToTop.classList.toggle('visible', scrollY > 600);
    navbar.classList.toggle('scrolled', scrollY > 40);
    let current = 0;
    targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top <= 140) current = i; });
    links.forEach((l, i) => l.classList.toggle('active', i === current));
  }
  addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();
  backToTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));

  /* ---------- Reveal on scroll + counters ---------- */
  function onceVisible(elements, callback, threshold) {
    const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { io.unobserve(entry.target); callback(entry.target); }
    }), { threshold });
    elements.forEach((el) => io.observe(el));
  }
  onceVisible($$('.reveal'), (el) => el.classList.add('revealed'), 0.08);

  if (!reducedMotion) {
    onceVisible($$('.stat-num'), (el) => {
      const target = Number(el.dataset.target);
      const start = performance.now();
      (function step(now) {
        const p = Math.min(Math.max((now - start) / 1400, 0), 1);
        el.textContent = Math.round(target * (1 - (1 - p) ** 3)).toLocaleString('en-IN') + el.dataset.suffix;
        if (p < 1) requestAnimationFrame(step);
      })(start);
    }, 0.5);
  }

  /* ---------- Services: open one at a time ---------- */
  const serviceCards = $$('.service-card');
  function setService(card, open) {
    const btn = $('.service-toggle', card);
    card.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    $('span', btn).textContent = open ? 'Show less' : 'Read more';
  }
  serviceCards.forEach((card) => $('.service-toggle', card).addEventListener('click', () => {
    const open = !card.classList.contains('open');
    serviceCards.forEach((other) => setService(other, other === card && open));
  }));

  /* ---------- Hero card: the text changes by itself ---------- */
  const quoteCard = $('.hero-quote');
  const quotes = $$('.quote-slides p');
  let quote = 0;
  if (!reducedMotion) {
    setInterval(() => {
      if (document.hidden || quoteCard.matches(':hover')) return;
      const last = quotes[quote];
      quote = (quote + 1) % quotes.length;
      last.classList.replace('on', 'out');
      quotes[quote].classList.add('on');
      setTimeout(() => last.classList.remove('out'), 600);
    }, 5000);
  }

  /* ---------- Conditions: point at one, see where it is ---------- */
  const conditionItems = $$('.condition-item');
  function showPart(part) {
    conditionItems.forEach((el) => el.classList.toggle('active', el.dataset.part === part));
    $$('.anatomy [data-part]').forEach((el) => el.classList.toggle('active', el.dataset.part === part));
    $$('.a-dot').forEach((el) => el.classList.toggle('active', el.dataset.for === part));
  }
  [...conditionItems, ...$$('.a-dot')].forEach((el) => ['pointerenter', 'click'].forEach((type) =>
    el.addEventListener(type, () => showPart(el.dataset.part || el.dataset.for))));
  showPart('tumor');

  /* ---------- Gallery lightbox ---------- */
  const lightbox = $('#lightbox');
  $$('.gallery-item').forEach((item) => item.addEventListener('click', () => {
    const img = $('img', item);
    const big = $('img', lightbox);
    big.src = img.src;
    big.alt = img.alt;
    lightbox.showModal();
  }));

  /* ---------- Reviews slider (swipe, or the two arrows) ---------- */
  const track = $('.testimonials-track');
  const slides = $$('.testimonial-card', track);
  const slideLeft = (s) => s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2;
  const currentSlide = () => slides.reduce((best, s, i) =>
    (Math.abs(slideLeft(s) - track.scrollLeft) < Math.abs(slideLeft(slides[best]) - track.scrollLeft) ? i : best), 0);
  function goToSlide(i, behavior) {
    track.scrollTo({ left: slideLeft(slides[(i + slides.length) % slides.length]), behavior });
  }
  $$('.slider-nav button').forEach((btn) => btn.addEventListener('click', () =>
    goToSlide(currentSlide() + Number(btn.dataset.dir), reducedMotion ? 'auto' : 'smooth')));
  const markSlide = () => { const c = currentSlide(); slides.forEach((s, i) => s.classList.toggle('active', i === c)); };
  track.addEventListener('scroll', markSlide, { passive: true });
  if (matchMedia('(min-width: 700px)').matches) goToSlide(1, 'auto');
  markSlide();

  /* ---------- FAQ accordion ---------- */
  const faqItems = $$('.faq-item');
  function setFaq(item, open) {
    item.classList.toggle('active', open);
    $('.faq-question', item).setAttribute('aria-expanded', String(open));
  }
  faqItems.forEach((item) => $('.faq-question', item).addEventListener('click', () => {
    const open = !item.classList.contains('active');
    faqItems.forEach((other) => setFaq(other, other === item && open));
  }));
  if (faqItems[0]) setFaq(faqItems[0], true);

  // Article cards open the matching answer
  $$('[data-faq]').forEach((link) => link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.getElementById(`faq-${link.dataset.faq}`).closest('.faq-item');
    faqItems.forEach((item) => setFaq(item, item === target));
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
    $('.faq-question', target).focus({ preventScroll: true });
  }));

  /* ---------- Appointment form -> WhatsApp ---------- */
  const form = $('#appointmentForm');
  const field = (id) => document.getElementById(id);
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  field('appointmentDate').min = today;

  // Accepts 9876543210, 09876543210 and +91 98765 43210
  const phoneDigits = (v) => v.replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, '');

  const rules = {
    patientName: [(v) => v !== '', 'Please enter patient full name'],
    patientAge: [(v) => Number(v) >= 1 && Number(v) <= 120, 'Please enter a valid age'],
    patientGender: [(v) => v !== '', 'Please select gender'],
    patientPhone: [(v) => /^\d{10}$/.test(phoneDigits(v)), 'Please enter a valid 10-digit mobile number'],
    appointmentDate: [(v) => v >= today, 'Please select today or a later date'],
    appointmentTime: [(v) => v !== '', 'Please select preferred time'],
    patientSymptoms: [(v) => v !== '', 'Please describe your symptoms'],
  };

  function validate(id) {
    const [test, message] = rules[id];
    const input = field(id);
    const ok = test(input.value.trim());
    input.classList.toggle('invalid', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    field(`${id}-error`).textContent = ok ? '' : message;
    return ok;
  }

  Object.keys(rules).forEach((id) => field(id).addEventListener('input', () => {
    if (field(id).classList.contains('invalid')) validate(id);
  }));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const failed = Object.keys(rules).filter((id) => !validate(id));
    if (failed.length) { field(failed[0]).focus(); return; }

    const value = (id) => field(id).value.trim();
    const message = `Hello Doctor,

I would like to book an appointment.

Patient Name: ${value('patientName')}
Age: ${value('patientAge')}
Gender: ${value('patientGender')}
Phone Number: ${value('patientPhone')}
Preferred Date: ${value('appointmentDate')}
Preferred Time: ${value('appointmentTime')}
Symptoms: ${value('patientSymptoms')}

Thank you.`;

    // Opened directly inside the click so popup blockers allow it
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
    showToast('Opening WhatsApp. Press send there to confirm your request.');
  });

  /* ---------- Footer: call me back (sent through WhatsApp) ---------- */
  $('#callbackForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const phone = field('callbackPhone').value.trim();
    const ok = /^\d{10}$/.test(phoneDigits(phone));
    field('callbackError').textContent = ok ? '' : 'Please enter a valid 10-digit mobile number';
    if (!ok) { field('callbackPhone').focus(); return; }
    const text = `Hello Doctor, please call me back on ${phone}.`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    showToast('Opening WhatsApp. Press send there to confirm your request.');
  });

  /* ---------- Toast ---------- */
  const toast = $('.toast');
  let toastTimer;
  function showToast(text) {
    toast.textContent = text;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 5000);
  }
})();
