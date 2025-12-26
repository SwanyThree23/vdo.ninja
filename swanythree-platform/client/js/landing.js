/**
 * SwanyThree Pro LIVE - Landing Page JavaScript
 */

// Mobile menu toggle
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navLinks = document.querySelector('.nav-links');
const navActions = document.querySelector('.nav-actions');

if (mobileMenuBtn) {
  mobileMenuBtn.addEventListener('click', () => {
    mobileMenuBtn.classList.toggle('active');
    navLinks?.classList.toggle('mobile-open');
    navActions?.classList.toggle('mobile-open');
  });
}

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// Navbar background on scroll
const navbar = document.querySelector('.navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

// Intersection Observer for animations
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('animate-in');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.feature-card, .pricing-card, .stat').forEach(el => {
  el.classList.add('animate-target');
  observer.observe(el);
});

// Check if user is logged in
const token = localStorage.getItem('accessToken');
if (token) {
  // Update nav for logged-in users
  const getStartedBtn = document.querySelector('.nav-actions .btn-primary');
  const loginBtn = document.querySelector('.nav-actions .btn-ghost');

  if (getStartedBtn) {
    getStartedBtn.textContent = 'Dashboard';
    getStartedBtn.href = '/dashboard';
  }

  if (loginBtn) {
    loginBtn.style.display = 'none';
  }
}

// Hero animation
const heroTitle = document.querySelector('.hero-title');
if (heroTitle) {
  heroTitle.classList.add('animate-fade-in');
}

// Stats counter animation
function animateCounter(element, target, duration = 2000) {
  let start = 0;
  const increment = target / (duration / 16);
  const suffix = element.textContent.replace(/[0-9.]/g, '');

  const timer = setInterval(() => {
    start += increment;
    if (start >= target) {
      element.textContent = formatNumber(target) + suffix;
      clearInterval(timer);
    } else {
      element.textContent = formatNumber(Math.floor(start)) + suffix;
    }
  }, 16);
}

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(0) + 'K';
  return num.toString();
}

// Animate stats when they come into view
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const statValue = entry.target.querySelector('.stat-value');
      if (statValue) {
        const text = statValue.textContent;
        let value = parseFloat(text.replace(/[^0-9.]/g, ''));

        if (text.includes('K')) value *= 1000;
        if (text.includes('M')) value *= 1000000;

        animateCounter(statValue, value, 1500);
      }
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat').forEach(stat => {
  statsObserver.observe(stat);
});

// Add CSS for mobile menu
const style = document.createElement('style');
style.textContent = `
  .navbar.scrolled {
    background: rgba(15, 15, 15, 0.95);
    box-shadow: var(--shadow-md);
  }

  .animate-target {
    opacity: 0;
    transform: translateY(20px);
    transition: opacity 0.6s ease, transform 0.6s ease;
  }

  .animate-target.animate-in {
    opacity: 1;
    transform: translateY(0);
  }

  @media (max-width: 768px) {
    .nav-links.mobile-open,
    .nav-actions.mobile-open {
      display: flex;
      flex-direction: column;
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      background: var(--color-bg-secondary);
      padding: var(--spacing-4);
      border-bottom: 1px solid var(--color-border);
    }

    .nav-links.mobile-open {
      gap: var(--spacing-4);
    }

    .nav-actions.mobile-open {
      top: calc(100% + 120px);
    }

    .mobile-menu-btn.active span:nth-child(1) {
      transform: rotate(45deg) translate(5px, 5px);
    }

    .mobile-menu-btn.active span:nth-child(2) {
      opacity: 0;
    }

    .mobile-menu-btn.active span:nth-child(3) {
      transform: rotate(-45deg) translate(7px, -6px);
    }
  }
`;
document.head.appendChild(style);

console.log('SwanyThree Pro LIVE - Landing page loaded');
