/**
 * Dr. Hitesh Chitroda - Senior Consultant Neurosurgeon
 * Main Application Logic & Interactivity
 * Pure Vanilla JavaScript (ES6+)
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. PRELOADER & INITIALIZATION
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById('preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        preloader.classList.add('fade-out');
      }, 300);
    });
  }

  /* ------------------------------------------------------------------------
     2. LIVE CLINIC OPEN / CLOSED STATUS
     ------------------------------------------------------------------------ */
  function updateLiveClinicStatus() {
    const statusBadges = document.querySelectorAll('.live-status-badge');
    if (!statusBadges.length) return;

    const now = new Date();
    const day = now.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const hours = now.getHours();
    
    // Operating Hours: Mon-Sat 09:00 AM - 08:00 PM (9 to 20)
    const isOpen = (day >= 1 && day <= 6) && (hours >= 9 && hours < 20);

    statusBadges.forEach(badge => {
      if (isOpen) {
        badge.className = 'live-status-badge open';
        badge.innerHTML = '<span class="dot"></span> Open Now (9 AM - 8 PM)';
      } else {
        badge.className = 'live-status-badge closed';
        badge.innerHTML = '<span class="dot"></span> Closed (Opens 9 AM)';
      }
    });
  }
  updateLiveClinicStatus();
  setInterval(updateLiveClinicStatus, 60000); // Check every minute

  /* ------------------------------------------------------------------------
     3. DARK MODE THEME CONTROLLER
     ------------------------------------------------------------------------ */
  const themeToggleBtns = document.querySelectorAll('.theme-toggle-btn');
  const storedTheme = localStorage.getItem('doctor_theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  let currentTheme = storedTheme || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', currentTheme);
  updateThemeIcons(currentTheme);

  themeToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentTheme = currentTheme === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', currentTheme);
      localStorage.setItem('doctor_theme', currentTheme);
      updateThemeIcons(currentTheme);
      showToast(`Switched to ${currentTheme === 'dark' ? 'Dark' : 'Light'} Mode`, 'info');
    });
  });

  function updateThemeIcons(theme) {
    themeToggleBtns.forEach(btn => {
      const icon = btn.querySelector('i');
      if (icon) {
        icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. CUSTOM CURSOR (DESKTOP ONLY)
     ------------------------------------------------------------------------ */
  if (window.innerWidth > 1024) {
    document.body.classList.add('custom-cursor-active');
    const cursorDot = document.querySelector('.custom-cursor-dot');
    const cursorOutline = document.querySelector('.custom-cursor-outline');

    if (cursorDot && cursorOutline) {
      window.addEventListener('mousemove', (e) => {
        const posX = e.clientX;
        const posY = e.clientY;

        cursorDot.style.left = `${posX}px`;
        cursorDot.style.top = `${posY}px`;

        cursorOutline.animate({
          left: `${posX}px`,
          top: `${posY}px`
        }, { duration: 250, fill: 'forwards' });
      });

      const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, .gallery-item, .faq-question');
      interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('custom-cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('custom-cursor-hover'));
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. STICKY NAVBAR & NAVIGATION DRAWER
     ------------------------------------------------------------------------ */
  const navbar = document.querySelector('.navbar');
  const mobileHamburger = document.querySelector('.mobile-hamburger');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const scrollProgressBar = document.querySelector('.scroll-progress-bar');
  const backToTopBtn = document.querySelector('.back-to-top');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    
    // Sticky Header Styling
    if (navbar) {
      if (scrollY > 40) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    // Scroll Progress Bar
    if (scrollProgressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (scrollY / docHeight) * 100;
      scrollProgressBar.style.width = `${progress}%`;
    }

    // Back to Top Button Visibility
    if (backToTopBtn) {
      if (scrollY > 400) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    }

    // Active Nav Link Highlighting
    highlightActiveNavLink();
  });

  // Mobile Hamburger Toggle
  if (mobileHamburger && navMenu) {
    mobileHamburger.addEventListener('click', () => {
      mobileHamburger.classList.toggle('active');
      navMenu.classList.toggle('active');
    });

    // Close menu when clicking a link
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileHamburger.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });
  }

  function highlightActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPosition = window.scrollY + 120;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  // Back to Top Click
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     6. HERO SECTION TYPING TEXT ANIMATION
     ------------------------------------------------------------------------ */
  const typingElement = document.getElementById('typing-text');
  if (typingElement) {
    const phrases = [
      "Providing advanced diagnosis, consultation, and surgical care with a patient-first approach.",
      "Specialized in Minimally Invasive Spine Surgery & Complex Brain Tumor Evaluation.",
      "Dedicated to Excellence in Brain, Spine & Neurological Health Care."
    ];
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function typeEffect() {
      const currentPhrase = phrases[phraseIndex];

      if (isDeleting) {
        typingElement.textContent = currentPhrase.substring(0, charIndex - 1);
        charIndex--;
      } else {
        typingElement.textContent = currentPhrase.substring(0, charIndex + 1);
        charIndex++;
      }

      let typeSpeed = isDeleting ? 30 : 60;

      if (!isDeleting && charIndex === currentPhrase.length) {
        typeSpeed = 2500; // Pause at end of phrase
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        typeSpeed = 500;
      }

      setTimeout(typeEffect, typeSpeed);
    }
    typeEffect();
  }

  /* ------------------------------------------------------------------------
     7. SCROLL REVEAL & COUNTER ANIMATIONS (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale');
  
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealElements.forEach(el => revealObserver.observe(el));

  // Stat Counters Animation
  const counterElements = document.querySelectorAll('.trust-badge-num, .stat-counter');
  let countersTriggered = false;

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !countersTriggered) {
        countersTriggered = true;
        animateCounters();
      }
    });
  }, { threshold: 0.5 });

  const statsContainer = document.querySelector('.hero-trust-badges');
  if (statsContainer) counterObserver.observe(statsContainer);

  function animateCounters() {
    counterElements.forEach(counter => {
      const targetStr = counter.getAttribute('data-target') || counter.textContent;
      const targetNum = parseInt(targetStr.replace(/\D/g, ''), 10);
      const suffix = targetStr.replace(/[0-9]/g, '');

      if (isNaN(targetNum)) return;

      let current = 0;
      const duration = 2000;
      const stepTime = 30;
      const increment = Math.ceil(targetNum / (duration / stepTime));

      const timer = setInterval(() => {
        current += increment;
        if (current >= targetNum) {
          counter.textContent = `${targetNum.toLocaleString()}${suffix}`;
          clearInterval(timer);
        } else {
          counter.textContent = `${current.toLocaleString()}${suffix}`;
        }
      }, stepTime);
    });
  }

  /* ------------------------------------------------------------------------
     8. CLINIC GALLERY LIGHTBOX
     ------------------------------------------------------------------------ */
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.querySelector('.lightbox-close');

  if (galleryItems.length && lightboxModal && lightboxImg) {
    galleryItems.forEach(item => {
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        if (img) {
          lightboxImg.src = img.src;
          lightboxImg.alt = img.alt || 'Clinic Photo';
          lightboxModal.classList.add('active');
        }
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightboxModal.classList.contains('active')) {
        closeLightbox();
      }
    });
  }

  function closeLightbox() {
    if (lightboxModal) lightboxModal.classList.remove('active');
  }

  /* ------------------------------------------------------------------------
     9. TESTIMONIALS SLIDER (DRAG & TOUCH SUPPORT)
     ------------------------------------------------------------------------ */
  const sliderTrack = document.querySelector('.slider-track');
  const testimonials = document.querySelectorAll('.testimonial-card');
  const prevBtn = document.querySelector('.slider-btn.prev');
  const nextBtn = document.querySelector('.slider-btn.next');
  const dotsContainer = document.querySelector('.slider-dots');

  if (sliderTrack && testimonials.length) {
    let currentIndex = 0;
    let autoSlideInterval;

    // Build Dots
    if (dotsContainer) {
      dotsContainer.innerHTML = '';
      testimonials.forEach((_, i) => {
        const dot = document.createElement('div');
        dot.className = `dot-btn ${i === 0 ? 'active' : ''}`;
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
      });
    }

    function updateSlider() {
      sliderTrack.style.transform = `translateX(-${currentIndex * 100}%)`;
      const dots = document.querySelectorAll('.dot-btn');
      dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentIndex);
      });
    }

    function goToSlide(index) {
      currentIndex = index;
      if (currentIndex < 0) currentIndex = testimonials.length - 1;
      if (currentIndex >= testimonials.length) currentIndex = 0;
      updateSlider();
      resetAutoSlide();
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

    // Touch Swipe Support
    let touchStartX = 0;
    let touchEndX = 0;

    sliderTrack.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    });

    sliderTrack.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    });

    function handleSwipe() {
      if (touchEndX < touchStartX - 50) goToSlide(currentIndex + 1);
      if (touchEndX > touchStartX + 50) goToSlide(currentIndex - 1);
    }

    function startAutoSlide() {
      autoSlideInterval = setInterval(() => goToSlide(currentIndex + 1), 6000);
    }

    function resetAutoSlide() {
      clearInterval(autoSlideInterval);
      startAutoSlide();
    }

    startAutoSlide();
  }

  /* ------------------------------------------------------------------------
     10. FAQ ACCORDION
     ------------------------------------------------------------------------ */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    if (question && answer) {
      question.addEventListener('click', () => {
        const isActive = item.classList.contains('active');

        // Close other accordion items
        faqItems.forEach(otherItem => {
          otherItem.classList.remove('active');
          const otherAnswer = otherItem.querySelector('.faq-answer');
          if (otherAnswer) otherAnswer.style.maxHeight = null;
        });

        if (!isActive) {
          item.classList.add('active');
          answer.style.maxHeight = answer.scrollHeight + 'px';
        }
      });
    }
  });

  /* ------------------------------------------------------------------------
     11. APPOINTMENT FORM VALIDATION & WHATSAPP GENERATOR
     ------------------------------------------------------------------------ */
  const appointmentForm = document.getElementById('appointmentForm');
  const dateInput = document.getElementById('appointmentDate');

  // Enforce Minimum Date = Today
  if (dateInput) {
    const todayStr = new Date().toISOString().split('T')[0];
    dateInput.min = todayStr;
  }

  if (appointmentForm) {
    appointmentForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('patientName').value.trim();
      const age = document.getElementById('patientAge').value.trim();
      const gender = document.getElementById('patientGender').value;
      const phone = document.getElementById('patientPhone').value.trim();
      const date = document.getElementById('appointmentDate').value;
      const time = document.getElementById('appointmentTime').value;
      const symptoms = document.getElementById('patientSymptoms').value.trim();

      // Form Validation Rules
      let isValid = true;

      if (!name) {
        showFieldError('patientName', 'Please enter patient full name');
        isValid = false;
      } else {
        clearFieldError('patientName');
      }

      if (!age || isNaN(age) || age <= 0 || age > 120) {
        showFieldError('patientAge', 'Please enter a valid age');
        isValid = false;
      } else {
        clearFieldError('patientAge');
      }

      if (!gender) {
        showFieldError('patientGender', 'Please select gender');
        isValid = false;
      } else {
        clearFieldError('patientGender');
      }

      const phoneRegex = /^[0-9]{10}$/;
      if (!phone || !phoneRegex.test(phone.replace(/\D/g, ''))) {
        showFieldError('patientPhone', 'Please enter a valid 10-digit mobile number');
        isValid = false;
      } else {
        clearFieldError('patientPhone');
      }

      if (!date) {
        showFieldError('appointmentDate', 'Please select an appointment date');
        isValid = false;
      } else {
        clearFieldError('appointmentDate');
      }

      if (!time) {
        showFieldError('appointmentTime', 'Please select preferred time');
        isValid = false;
      } else {
        clearFieldError('appointmentTime');
      }

      if (!symptoms) {
        showFieldError('patientSymptoms', 'Please describe your symptoms');
        isValid = false;
      } else {
        clearFieldError('patientSymptoms');
      }

      if (!isValid) return;

      // Format WhatsApp Message
      const doctorWhatsAppNumber = "919876543210"; // Official WhatsApp Number
      
      const whatsappMessage = `Hello Doctor,

I would like to book an appointment.

Patient Name: ${name}
Age: ${age}
Gender: ${gender}
Phone Number: ${phone}
Preferred Date: ${date}
Preferred Time: ${time}
Symptoms: ${symptoms}

Thank you.`;

      const encodedMessage = encodeURIComponent(whatsappMessage);
      const whatsappURL = `https://wa.me/${doctorWhatsAppNumber}?text=${encodedMessage}`;

      showToast('Appointment request generated! Redirecting to WhatsApp...', 'success');

      setTimeout(() => {
        window.open(whatsappURL, '_blank');
        appointmentForm.reset();
      }, 1200);
    });
  }

  function showFieldError(fieldId, errorMsgText) {
    const input = document.getElementById(fieldId);
    if (!input) return;
    input.classList.add('invalid');
    const errorEl = input.parentElement.querySelector('.error-msg');
    if (errorEl) {
      errorEl.textContent = errorMsgText;
      errorEl.classList.add('visible');
    }
  }

  function clearFieldError(fieldId) {
    const input = document.getElementById(fieldId);
    if (!input) return;
    input.classList.remove('invalid');
    const errorEl = input.parentElement.querySelector('.error-msg');
    if (errorEl) {
      errorEl.classList.remove('visible');
    }
  }

  /* ------------------------------------------------------------------------
     12. BUTTON RIPPLE EFFECT
     ------------------------------------------------------------------------ */
  const rippleButtons = document.querySelectorAll('.btn-ripple');
  rippleButtons.forEach(button => {
    button.addEventListener('click', function (e) {
      const circle = document.createElement('span');
      const diameter = Math.max(this.clientWidth, this.clientHeight);
      const radius = diameter / 2;

      const rect = this.getBoundingClientRect();
      circle.style.width = circle.style.height = `${diameter}px`;
      circle.style.left = `${e.clientX - rect.left - radius}px`;
      circle.style.top = `${e.clientY - rect.top - radius}px`;
      circle.classList.add('ripple');

      const existingRipple = this.querySelector('.ripple');
      if (existingRipple) existingRipple.remove();

      this.appendChild(circle);
    });
  });

  /* ------------------------------------------------------------------------
     13. TOAST NOTIFICATION UTILITY
     ------------------------------------------------------------------------ */
  function showToast(message, type = 'info') {
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.id = 'toast-container';
      document.body.appendChild(toastContainer);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconClass = 'fa-circle-info';
    if (type === 'success') iconClass = 'fa-circle-check';
    if (type === 'error') iconClass = 'fa-circle-xmark';

    toast.innerHTML = `<i class="fa-solid ${iconClass}"></i> <span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

});
