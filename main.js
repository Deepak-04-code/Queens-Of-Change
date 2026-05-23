/* =========================================================
   QUEENS OF CHANGE FOUNDATION — main.js
   Features: dark mode, navbar scroll, mobile menu,
             scroll reveal, counters, modal
   ========================================================= */

// ── 1. DARK MODE TOGGLE ──
const html        = document.documentElement;
const themeToggle = document.getElementById('themeToggle');

// Load saved preference
const savedTheme = localStorage.getItem('qoc-theme');
if (savedTheme) html.setAttribute('data-theme', savedTheme);

themeToggle.addEventListener('click', () => {
  const current = html.getAttribute('data-theme');
  const next    = current === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('qoc-theme', next);
});


// ── 2. NAVBAR SCROLL EFFECT ──
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  if (window.scrollY > 20) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}, { passive: true });


// ── 3. MOBILE HAMBURGER ──
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navLinks.classList.toggle('open');
});

// Close menu when a nav link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
  });
});

// Close menu on outside click
document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target)) {
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
  }
});


// ── 4. SCROLL REVEAL ANIMATION ──
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger cards in grids
        const delay = entry.target.closest('.cards-grid, .join-options, .stats-inner')
          ? Array.from(entry.target.parentElement.children).indexOf(entry.target) * 80
          : 0;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
);

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


// ── 5. ANIMATED COUNTERS ──
function animateCounter(el, target, duration = 2000) {
  let start = 0;
  const step = Math.ceil(target / (duration / 16));

  const tick = () => {
    start = Math.min(start + step, target);
    el.textContent = start.toLocaleString();
    if (start < target) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Trigger counters when stats bar is visible
const statsBar = document.querySelector('.stats-bar');
let countersStarted = false;

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !countersStarted) {
      countersStarted = true;
      document.querySelectorAll('.counter').forEach(counter => {
        const target = parseInt(counter.dataset.target, 10);
        animateCounter(counter, target);
      });
    }
  });
}, { threshold: 0.5 });

if (statsBar) statsObserver.observe(statsBar);


// ── 6. SMOOTH ACTIVE NAV LINK ON SCROLL ──
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-link');

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navItems.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${entry.target.id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  },
  { rootMargin: '-40% 0px -55% 0px' }
);

sections.forEach(s => sectionObserver.observe(s));

// Style for active nav link (added dynamically)
const activeStyle = document.createElement('style');
activeStyle.textContent = `.nav-link.active:not(.nav-cta) { color: var(--clr-plum); background: var(--clr-surface2); }`;
document.head.appendChild(activeStyle);


// ── 7. MODAL SYSTEM ──
const modalOverlay = document.getElementById('modalOverlay');
const modalContent = document.getElementById('modalContent');

const modalData = {
  volunteer: {
    title: '🙋‍♀️ Volunteer With Us',
    desc:  'Fill in your details and our team will reach out within 48 hours. Every hour you give makes a difference.',
    fields: ['Full Name', 'Email Address', 'City / District', 'Skills / Experience'],
    cta:   'Submit Application',
  },
  donate: {
    title: '💜 Make a Donation',
    desc:  'Your generous contribution powers scholarships, workshops, and outreach programmes. Every rupee counts.',
    fields: ['Full Name', 'Email Address', 'Amount (₹)', 'Message (Optional)'],
    cta:   'Proceed to Donate',
  },
  partner: {
    title: '🤝 Partner With Us',
    desc:  'We welcome CSR partnerships, institutional grants, and collaboration with like-minded organisations.',
    fields: ['Organisation Name', 'Contact Person', 'Email Address', 'Nature of Partnership'],
    cta:   'Send Partnership Request',
  },
};

function openModal(type) {
  const data = modalData[type];
  if (!data) return;

  const fieldsHtml = data.fields.map(f => `
    <div class="modal-field">
      <label>${f}</label>
      ${f.toLowerCase().includes('message') || f.toLowerCase().includes('skills')
        ? `<textarea placeholder="Type here…"></textarea>`
        : `<input type="text" placeholder="${f}"/>`
      }
    </div>
  `).join('');

  modalContent.innerHTML = `
    <h3>${data.title}</h3>
    <p>${data.desc}</p>
    ${fieldsHtml}
    <button class="btn btn-primary" style="width:100%;justify-content:center;margin-top:.5rem"
      onclick="submitModal('${type}')">
      ${data.cta}
    </button>
  `;

  modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

function submitModal(type) {
  // Simulate form submission with a success state
  modalContent.innerHTML = `
    <div class="modal-success">
      <span class="check-icon">🎉</span>
      <h3>Thank you!</h3>
      <p style="color:var(--clr-text-muted);margin-top:.5rem">
        Your ${type === 'volunteer' ? 'application' : type === 'donate' ? 'donation intent' : 'partnership request'}
        has been received. Our team will contact you within 48 hours.
      </p>
      <button class="btn btn-primary" style="margin-top:1.5rem" onclick="closeModal()">Back to Website</button>
    </div>
  `;
}

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});


// ── 8. HERO PARALLAX (light, performance-safe) ──
const heroShapes = document.querySelectorAll('.hero-bg-shapes .shape');

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  heroShapes.forEach((shape, i) => {
    const speed = (i + 1) * 0.12;
    shape.style.transform = `translateY(${y * speed}px)`;
  });
}, { passive: true });


// ── 9. EASTER EGG — KONAMI CODE ──
let konamiSequence = [];
const konamiCode = [
  'ArrowUp','ArrowUp','ArrowDown','ArrowDown',
  'ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'
];

document.addEventListener('keydown', (e) => {
  konamiSequence.push(e.key);
  konamiSequence = konamiSequence.slice(-10);
  if (konamiSequence.join(',') === konamiCode.join(',')) {
    document.body.style.transition = 'filter 1s';
    document.body.style.filter = 'hue-rotate(180deg)';
    setTimeout(() => {
      document.body.style.filter = '';
    }, 2000);
  }
});


// ── 10. LOG ──
console.log('%c♛ Queens Of Change Foundation', 'color:#9b59b6;font-size:18px;font-weight:bold;');
console.log('%cBuilt with 💜 in Maharashtra. See something broken? hello@queensofchange.org', 'color:#6b5980;font-size:12px;');
