(function () {
  'use strict';

  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const backToTop = document.getElementById('backToTop');
  const scrollIndicator = document.getElementById('scrollIndicator');
  const testimonialsTrack = document.getElementById('testimonialsTrack');
  const dots = document.querySelectorAll('.testimonial-dot');
  const appointmentForm = document.getElementById('appointmentForm');
  const newsletterForm = document.getElementById('newsletterForm');
  const animatedElements = document.querySelectorAll('.fade-in-left, .fade-in-right, .fade-in-up');
  const statNumbers = document.querySelectorAll('.stat-number');

  let navLinksEls = null;
  let currentTestimonial = 0;
  let testimonialInterval = null;
  let counted = false;

  function debounce(fn, ms) {
    let timer;
    return function () {
      clearTimeout(timer);
      timer = setTimeout(fn, ms);
    };
  }

  /* ---- Navbar scroll ---- */
  function handleScroll() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    navbar.classList.toggle('scrolled', scrollY > 50);
    backToTop.classList.toggle('visible', scrollY > 400);

    if (docHeight > 0) {
      scrollIndicator.style.width = (scrollY / docHeight) * 100 + '%';
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });

  /* ---- Hamburger ---- */
  hamburger.addEventListener('click', function () {
    const open = this.classList.toggle('active');
    navLinks.classList.toggle('open');
    this.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  document.querySelectorAll('.nav-link').forEach(function (link) {
    link.addEventListener('click', function () {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  /* ---- Active nav link ---- */
  navLinksEls = document.querySelectorAll('.nav-link:not(.nav-cta)');

  function updateActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    let current = 'hero';

    sections.forEach(function (section) {
      const top = section.offsetTop - 150;
      if (window.scrollY >= top) {
        current = section.getAttribute('id');
      }
    });

    navLinksEls.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });

  /* ---- Back to top ---- */
  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---- Smooth scroll for nav links ---- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ---- Scroll animations (Intersection Observer) ---- */
  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const delay = entry.target.getAttribute('data-delay') || 0;
          setTimeout(function () {
            entry.target.classList.add('visible');
          }, parseInt(delay, 10));
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  animatedElements.forEach(function (el) {
    observer.observe(el);
  });

  /* ---- Counter animation ---- */
  function animateCounters() {
    if (counted) return;
    const heroSection = document.querySelector('.hero');
    const rect = heroSection.getBoundingClientRect();
    if (rect.bottom < 0) return;

    counted = true;
    statNumbers.forEach(function (el) {
      const target = parseInt(el.getAttribute('data-target'), 10);
      const suffix = el.closest('.stat').querySelector('.stat-label');
      const isK = suffix && suffix.textContent.trim() === 'Happy Patients';
      const duration = 2000;
      const start = performance.now();

      function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentVal = Math.round(eased * target);
        el.textContent = isK ? (currentVal * 1000).toLocaleString() : currentVal;
        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          el.textContent = isK ? (target * 1000).toLocaleString() : target;
        }
      }

      requestAnimationFrame(update);
    });
  }

  /* Watch for hero visibility */
  const counterObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !counted) {
          animateCounters();
        }
      });
    },
    { threshold: 0.3 }
  );

  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) counterObserver.observe(heroStats);

  /* ---- Testimonials slider ---- */
  function goToSlide(index) {
    if (!testimonialsTrack) return;
    currentTestimonial = index;
    testimonialsTrack.style.transform = 'translateX(-' + index * 100 + '%)';

    dots.forEach(function (dot, i) {
      dot.classList.toggle('active', i === index);
    });
  }

  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      const idx = parseInt(this.getAttribute('data-index'), 10);
      goToSlide(idx);
      resetTestimonialTimer();
    });
  });

  function resetTestimonialTimer() {
    if (testimonialInterval) clearInterval(testimonialInterval);
    testimonialInterval = setInterval(function () {
      const next = (currentTestimonial + 1) % dots.length;
      goToSlide(next);
    }, 5000);
  }

  if (dots.length > 0) {
    goToSlide(0);
    resetTestimonialTimer();
  }

  /* ---- Touch support for testimonials ---- */
  if (testimonialsTrack) {
    let startX = 0;
    let isDragging = false;

    testimonialsTrack.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
      isDragging = true;
    }, { passive: true });

    testimonialsTrack.addEventListener('touchend', function (e) {
      if (!isDragging) return;
      isDragging = false;
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        if (diff > 0 && currentTestimonial < dots.length - 1) {
          goToSlide(currentTestimonial + 1);
        } else if (diff < 0 && currentTestimonial > 0) {
          goToSlide(currentTestimonial - 1);
        }
        resetTestimonialTimer();
      }
    }, { passive: true });
  }

  /* ---- Appointment form ---- */
  function showError(input, message) {
    const group = input.closest('.form-group');
    if (!group) return;
    group.classList.add('error');
    const errorEl = group.querySelector('.form-error');
    if (errorEl) errorEl.textContent = message;
  }

  function clearError(input) {
    const group = input.closest('.form-group');
    if (!group) return;
    group.classList.remove('error');
    const errorEl = group.querySelector('.form-error');
    if (errorEl) errorEl.textContent = '';
  }

  function validateField(input) {
    clearError(input);

    if (input.hasAttribute('required') && !input.value.trim()) {
      showError(input, 'This field is required');
      return false;
    }

    if (input.type === 'email' && input.value.trim()) {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!re.test(input.value.trim())) {
        showError(input, 'Please enter a valid email');
        return false;
      }
    }

    if (input.type === 'tel' && input.value.trim()) {
      const digits = input.value.replace(/\D/g, '');
      if (digits.length < 7) {
        showError(input, 'Please enter a valid phone number');
        return false;
      }
    }

    return true;
  }

  if (appointmentForm) {
    const formInputs = appointmentForm.querySelectorAll('input, select, textarea');

    formInputs.forEach(function (input) {
      input.addEventListener('blur', function () {
        validateField(this);
      });

      input.addEventListener('input', function () {
        if (this.closest('.form-group') && this.closest('.form-group').classList.contains('error')) {
          validateField(this);
        }
      });
    });

    appointmentForm.addEventListener('submit', function (e) {
      e.preventDefault();
      let isValid = true;

      formInputs.forEach(function (input) {
        if (!validateField(input)) {
          isValid = false;
        }
      });

      if (!isValid) {
        const firstError = this.querySelector('.form-group.error input, .form-group.error select');
        if (firstError) firstError.focus();
        return;
      }

      const btn = this.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.textContent = 'Booking...';
      btn.disabled = true;

      setTimeout(function () {
        btn.textContent = 'Confirmed!';
        btn.style.background = '#10b981';

        setTimeout(function () {
          appointmentForm.reset();
          formInputs.forEach(function (inp) {
            clearError(inp);
          });
          btn.textContent = originalText;
          btn.disabled = false;
          btn.style.background = '';
        }, 2000);
      }, 1200);
    });
  }

  /* ---- Newsletter ---- */
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = this.querySelector('input');
      if (!input.value.trim()) return;

      const btn = this.querySelector('button');
      btn.textContent = '✓';
      btn.style.background = '#10b981';
      input.value = '';

      setTimeout(function () {
        btn.textContent = '→';
        btn.style.background = '';
      }, 2000);
    });
  }

  /* ---- Lazy offscreen counter check ---- */
  window.addEventListener('scroll', function () {
    if (!counted) animateCounters();
  }, { passive: true });

  /* ---- Set min date for appointment ---- */
  const dateInput = document.getElementById('date');
  if (dateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.setAttribute('min', tomorrow.toISOString().split('T')[0]);
  }

})();
