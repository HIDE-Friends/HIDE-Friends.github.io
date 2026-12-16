document.addEventListener('DOMContentLoaded', () => {
  // Social Links Data
  const socialData = [
    { id: 'discord', icon: 'fab fa-discord', url: 'https://discord.gg/6VrpRzaRSy', titleKey: 'discord' },
    { id: 'telegram', icon: 'fab fa-telegram', url: 'https://t.me/hidehelp', titleKey: 'telegram' },
    { id: 'vk', icon: 'fab fa-vk', url: 'https://vk.com/hideandseekgame', titleKey: 'vk' },
    { id: 'support', icon: 'fas fa-envelope', url: '#contact', titleKey: 'support' }
  ];

  // Populate Social Links
  function populateSocialLinks() {
    const floatingBar = document.getElementById('floatingSocialBar');
    const headerLinks = document.getElementById('headerSocialLinks');
    const footerLinks = document.querySelector('.footer-social-links');

    const activeSocials = socialData.filter(s => s.url && s.url !== '#');

    function linkHtml(s, extraClass) {
      const target = s.url.startsWith('#') ? '' : ' target="_blank"';
      const cls = extraClass ? ` class="${extraClass}"` : '';
      return `<a href="${s.url}"${target}${cls} data-i18n-title="${s.titleKey}"><i class="${s.icon}"></i></a>`;
    }

    if (floatingBar) {
      floatingBar.innerHTML = activeSocials.map(s => linkHtml(s)).join('');
    }

    if (headerLinks) {
      headerLinks.innerHTML = activeSocials.map(s => linkHtml(s, `btn btn-${s.id}`)).join('');
    }

    if (footerLinks) {
      footerLinks.innerHTML = activeSocials.map(s => linkHtml(s, 'social-icon')).join('');
    }

    if (window.updateLanguage) {
      const currentLang = localStorage.getItem('lang') || 'en';
      window.updateLanguage(currentLang);
    }
  }

  populateSocialLinks();

  // System Theme Detection & Management
  function initTheme() {
    const theme = localStorage.getItem('theme');
    if (theme) {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }
  initTheme();

  // Header Scroll Animation
  const header = document.querySelector('header');
  let isScrolled = false;
  
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    
    if (!isScrolled && scrollY > 100) {
      isScrolled = true;
      header.classList.add('scrolled');
    } else if (isScrolled && scrollY < 40) {
      isScrolled = false;
      header.classList.remove('scrolled');
    }
  }, { passive: true });

  const slides = document.getElementById('slides');
  const dots = document.querySelectorAll('.dot');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  let currentIndex = 0;
  const totalSlides = dots.length;
  let autoSlideInterval;

  function showSlide(index) {
    if (index >= totalSlides) index = 0;
    if (index < 0) index = totalSlides - 1;
    currentIndex = index;
    if (slides) slides.style.transform = `translateX(-${currentIndex * 100}%)`;
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }

  function startAutoSlide() {
    autoSlideInterval = setInterval(() => showSlide(currentIndex + 1), 5000);
  }

  function resetAutoSlide() {
    clearInterval(autoSlideInterval);
    startAutoSlide();
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      showSlide(parseInt(dot.dataset.index));
      resetAutoSlide();
    });
  } );

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      showSlide(currentIndex - 1);
      resetAutoSlide();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      showSlide(currentIndex + 1);
      resetAutoSlide();
    });
  }

  startAutoSlide();

  // --- Infinite Carousel Logic ---
  function initCarousel(containerSelector) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    const ticker = container.querySelector('.features-ticker, .reviews-ticker');
    if (!ticker) return;

    const originalItems = Array.from(ticker.children);
    // Клонируем элементы: [Clone Set 1] [Original Set] [Clone Set 2]
    originalItems.forEach(item => { ticker.appendChild(item.cloneNode(true)); });
    originalItems.forEach(item => { ticker.prepend(item.cloneNode(true)); });

    let isDown = false;
    let startX;
    let scrollLeft;
    let autoScrollInterval;
    let itemWidth;

    function updateMetrics() {
      const gap = parseInt(getComputedStyle(ticker).gap) || 0;
      itemWidth = originalItems[0].offsetWidth + gap;
    }

    updateMetrics();
    const totalWidth = itemWidth * originalItems.length;
    // Устанавливаем скролл в начало оригинального блока (посередине)
    container.scrollLeft = totalWidth;

    function checkBoundary() {
      if (isDown) return; // Не телепортируем во время перетаскивания
      
      const currentScroll = container.scrollLeft;
      
      // Если ушли слишком влево (в первый блок клонов)
      if (currentScroll <= 0) {
        container.style.scrollBehavior = 'auto';
        container.scrollLeft = totalWidth;
      } 
      // Если дошли до конца (в блок вторых клонов)
      else if (currentScroll >= totalWidth * 2) {
        container.style.scrollBehavior = 'auto';
        container.scrollLeft = totalWidth;
      }
    }

    container.addEventListener('scroll', () => {
      checkBoundary();
      resetAutoScroll();
    }, { passive: true });

    container.addEventListener('mousedown', (e) => {
      isDown = true;
      container.classList.add('dragging');
      startX = e.pageX - container.offsetLeft;
      scrollLeft = container.scrollLeft;
      container.style.scrollBehavior = 'auto';
    });

    const handleDragEnd = () => {
      if (!isDown) return;
      isDown = false;
      container.classList.remove('dragging');
      container.style.scrollBehavior = 'smooth';
      resetAutoScroll();
    };

    container.addEventListener('mouseleave', handleDragEnd);
    container.addEventListener('mouseup', handleDragEnd);
    container.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - container.offsetLeft;
      const walk = (x - startX) * 1.5;
      container.scrollLeft = scrollLeft - walk;
    });

    container.addEventListener('touchstart', () => {
      isDown = true;
      container.style.scrollBehavior = 'auto';
    }, { passive: true });

    container.addEventListener('touchend', () => {
      isDown = false;
      container.style.scrollBehavior = 'smooth';
      resetAutoScroll();
    }, { passive: true });

    function startAutoScroll() {
      stopAutoScroll();
      autoScrollInterval = setInterval(() => {
        if (isDown) return;
        updateMetrics();
        const currentScroll = container.scrollLeft;
        const totalWidth = itemWidth * originalItems.length;

        // Если автопрокрутка дошла до конца второго блока клонов
        if (currentScroll >= totalWidth * 2 - container.offsetWidth) {
          container.style.scrollBehavior = 'auto';
          container.scrollLeft = totalWidth;
          // Даем один кадр на "тихий" прыжок
          requestAnimationFrame(() => {
            const targetScroll = totalWidth + itemWidth - (container.offsetWidth / 2) + (itemWidth / 2);
            container.scrollTo({ left: targetScroll, behavior: 'smooth' });
          });
          return;
        }

        const currentIndex = Math.round((currentScroll + container.offsetWidth / 2 - itemWidth / 2) / itemWidth);
        const targetScroll = ((currentIndex + 1) * itemWidth) - (container.offsetWidth / 2) + (itemWidth / 2);
        
        container.scrollTo({ left: targetScroll, behavior: 'smooth' });
      }, 3000);
    }

    function stopAutoScroll() {
      if (autoScrollInterval) clearInterval(autoScrollInterval);
    }

    function resetAutoScroll() {
      stopAutoScroll();
      clearTimeout(container._autoTimeout);
      container._autoTimeout = setTimeout(startAutoScroll, 3000);
    }

    container.addEventListener('mouseenter', stopAutoScroll);
    container.addEventListener('mouseleave', () => { if (!isDown) startAutoScroll(); });

    startAutoScroll();
  }

  initCarousel('.features-ticker-container');
  initCarousel('.reviews-ticker-container');

  // FAQ Accordion
  document.querySelectorAll('.faq-question').forEach(button => {
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', () => {
      const faqItem = button.parentElement;
      const open = faqItem.classList.toggle('active');
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.querySelectorAll('.faq-item').forEach(item => {
        if (item !== faqItem && item.classList.contains('active')) {
          item.classList.remove('active');
          const q = item.querySelector('.faq-question');
          if (q) q.setAttribute('aria-expanded', 'false');
        }
      });
    });
  });

  // Platform Detection
  function updateDownloadLink() {
    const mainBtn = document.getElementById('mainDownloadBtn');
    if (!mainBtn) return;
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    const androidUrl = "https://play.google.com/store/apps/details?id=com.hgames.propvshunter";
    const iosUrl = "https://apps.apple.com/us/app/h-i-d-e-hide-or-seek-online/id1436151665";
    
    if (/android/i.test(userAgent)) {
      mainBtn.href = androidUrl;
      const icon = mainBtn.querySelector('i');
      if (icon) icon.className = 'fab fa-android';
    } else if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
      mainBtn.href = iosUrl;
      const icon = mainBtn.querySelector('i');
      if (icon) icon.className = 'fab fa-apple';
    } else {
      mainBtn.href = androidUrl;
      const icon = mainBtn.querySelector('i');
      if (icon) icon.className = 'fas fa-download';
    }
  }
  updateDownloadLink();

  // Stats Counter
  const statsElements = document.querySelectorAll('.stat-number[data-target]');
  let started = false;
  function startCounters() {
    statsElements.forEach(stat => {
      const updateCount = () => {
        const target = +stat.getAttribute('data-target');
        const decimals = +stat.getAttribute('data-decimals') || 0;
        const currentText = stat.innerText.replace(/[^\d.]/g, '');
        const count = currentText === '' ? 0 : parseFloat(currentText);
        const speed = 100;
        const inc = target / speed;
        if (count < target) {
          const nextValue = count + inc;
          stat.innerText = (nextValue > target ? target : nextValue).toLocaleString(undefined, {minimumFractionDigits: decimals}) + (target >= 100 ? '+' : '');
          if (nextValue < target) setTimeout(updateCount, 20);
        } else {
          stat.innerText = target.toLocaleString(undefined, {minimumFractionDigits: decimals}) + (target >= 100 ? '+' : '');
        }
      };
      updateCount();
    });
  }

  // Scroll Effects
  const backToTop = document.getElementById('backToTop');
  const progressBar = document.getElementById('progressBar');
  const reveals = document.querySelectorAll('.reveal');
  
  function checkReveals() {
    reveals.forEach(reveal => {
      if (reveal.getBoundingClientRect().top < window.innerHeight - 150) {
        reveal.classList.add('active');
      }
    });
  }
  
  // Check on load for elements visible without scroll
  setTimeout(() => {
    checkReveals();
    // Second check after images/carousel might have loaded
    setTimeout(checkReveals, 300);
  }, 50);
  
  window.addEventListener('scroll', () => {
    const winScroll = document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (progressBar) progressBar.style.width = height > 0 ? ((winScroll / height) * 100).toFixed(2) + "%" : "0%";
    if (backToTop) backToTop.style.display = window.scrollY > 500 ? 'flex' : 'none';
    const statsSection = document.querySelector('.stats-section');
    if (statsSection && statsSection.getBoundingClientRect().top < window.innerHeight / 1.3 && !started) {
      startCounters();
      started = true;
    }
    reveals.forEach(reveal => {
      if (reveal.getBoundingClientRect().top < window.innerHeight - 150) reveal.classList.add('active');
    });
  }, { passive: true });

  if (backToTop) backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Theme Toggle
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    const themeIcon = themeToggle.querySelector('i');
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    const updateIcon = (t) => {
      if (themeIcon) {
        if (t === 'dark') themeIcon.classList.replace('fa-moon', 'fa-sun');
        else themeIcon.classList.replace('fa-sun', 'fa-moon');
      }
    };
    updateIcon(savedTheme);
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      updateIcon(next);
    });
  }

  // Legal Modal
  const modal = document.getElementById('legalModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const closeBtn = document.querySelector('.close-modal');
  if (modal && closeBtn) {
    let lastFocused = null;
    const closeModal = () => {
      modal.classList.remove('active');
      document.body.style.overflow = '';
      if (lastFocused && lastFocused.focus) lastFocused.focus();
      lastFocused = null;
    };
    const openModal = async (page, title, trigger) => {
      lastFocused = trigger || document.activeElement;
      modalTitle.textContent = title;
      modalBody.innerHTML = '<div class="modal-loading">Loading...</div>';
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
      try {
        const response = await fetch(page);
        const html = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const content = doc.querySelector('[data-custom-class="body"]') || doc.body;
        content.querySelectorAll('script, style, link, nav, footer, header').forEach(el => el.remove());
        modalBody.innerHTML = content.innerHTML;
        const emailLinks = modalBody.querySelectorAll('.email-lnk');
        emailLinks.forEach(link => {
          const u = link.getAttribute('data-u'), d = link.getAttribute('data-d');
          if (u && d) { link.href = `mailto:${u}@${d}`; link.textContent = `${u}@${d}`; }
        });
      } catch { modalBody.innerHTML = 'Error loading content.'; }
    };
    document.querySelectorAll('a[href="privacy-policy.html"], a[href="hide-terms-conditions.html"]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        openModal(link.getAttribute('href'), link.textContent, link);
      });
    });
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });
  }

  window.checkServerStatus = function() {
    const statusText = document.getElementById('serverStatusText');
    if (!statusText) return;
    statusText.textContent = (window.translations && window.translations.online) ? (window.translations.online[localStorage.getItem('lang')] || window.translations.online.en) : 'Online';
    statusText.style.color = '#10b981';
    const dot = statusText.parentElement.querySelector('.status-dot');
    if (dot) { dot.style.background = '#10b981'; dot.style.boxShadow = '0 0 8px #10b981'; }
  };
  checkServerStatus();

  // Contact Form
  const contactForm = document.getElementById('contactForm');
  const successDiv = document.getElementById('contactSuccess');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      if (!contactForm.checkValidity()) return;
      const idField = contactForm.querySelector('[name="id"]');
      const reasonField = contactForm.querySelector('[name="reason"]');
      const subjectField = document.getElementById('subjectField');
      const idVal = idField ? idField.value.trim() : '';
      const reasonVal = reasonField ? reasonField.value : '';
      const ticketId = Date.now().toString(36).toUpperCase();
      subjectField.value = 'Hide Support Form' + (reasonVal ? ' [' + reasonVal + ']' : '') + (idVal ? ' + ' + idVal : '') + ' + #' + ticketId;
      const data = new FormData(contactForm);
      fetch(contactForm.action, { method: 'POST', body: data, mode: 'no-cors' })
        .then(() => {
          contactForm.style.display = 'none';
          successDiv.style.display = '';
        })
        .catch(() => {
          // Show a real error instead of pretending the message was sent.
          const errDiv = document.getElementById('contactError');
          if (errDiv) {
            errDiv.style.display = '';
            setTimeout(() => { errDiv.style.display = 'none'; }, 5000);
          }
        });
    });
  }
  window.resetContactForm = function() {
    successDiv.style.display = 'none';
    contactForm.style.display = '';
    contactForm.reset();
  };

  // --- GitBook wiki widget (loaded lazily) ---
  const WIKI_BASE = 'https://handgames.gitbook.io/hide';
  let gitbookLoading = false;
  let gitbookReady = false;
  let gitbookQueue = [];

  function wikiLang() {
    return localStorage.getItem('lang') === 'ru' ? 'ru' : 'en';
  }

  // Root page of the language variant the visitor is reading.
  function wikiHomePath() {
    return wikiLang() === 'ru' ? '/ru/h.i.d.e.' : '/h.i.d.e.';
  }

  function openWikiPanel() {
    if (typeof window.GitBook !== 'function') return;
    window.GitBook('open');
    // The embed always starts on the English root, so move it to the
    // language variant that matches the site. Falls back silently.
    try { window.GitBook('navigateToPage', wikiHomePath()); } catch (e) { /* optional */ }
  }

  function initGitBook() {
    if (gitbookReady || typeof window.GitBook !== 'function') return;
    gitbookReady = true;
    // The embed script calls init itself with a hardcoded dark scheme,
    // so unload first to let ours take effect.
    try { window.GitBook('unload'); } catch (e) { /* nothing to unload yet */ }
    window.GitBook('init', { siteURL: WIKI_BASE });
    window.GitBook('configure', {
      button: { label: 'Wiki', icon: 'book' },
      // This GitBook site has no Assistant tab, only Search and Docs.
      tabs: ['search', 'docs']
    });
    window.GitBook('show');
    const queued = gitbookQueue;
    gitbookQueue = [];
    queued.forEach(fn => fn());
  }

  function loadGitBook(callback) {
    if (callback) {
      if (gitbookReady) {
        callback();
        return;
      }
      gitbookQueue.push(callback);
    }
    if (gitbookLoading || gitbookReady) return;
    gitbookLoading = true;
    const script = document.createElement('script');
    script.src = WIKI_BASE + '/~gitbook/embed/script.js';
    script.async = true;
    // GitBook ignores frame options passed immediately inside onload,
    // so give the embed a tick before initializing it.
    script.onload = function() { setTimeout(initGitBook, 150); };
    script.onerror = function() {
      gitbookLoading = false;
      gitbookQueue = [];
    };
    document.head.appendChild(script);
  }

  const wikiPanelBtn = document.getElementById('wikiPanelBtn');
  if (wikiPanelBtn) {
    wikiPanelBtn.addEventListener('click', function() {
      loadGitBook(function() {
        // Give the embed a tick to mount before opening it.
        setTimeout(openWikiPanel, 100);
      });
    });
  }

  // --- Section nav (corner list with active highlight) ---
  const sectionNav = document.getElementById('sectionNav');
  if (sectionNav) {
    // Keep the nav below the (fixed, height-changing) header.
    // Threshold-based: expanded header needs ~240px, collapsed ~72px.
    // CSS transition on `top` keeps it in sync with the header's animation.
    function positionSectionNav() {
      sectionNav.style.top = (window.scrollY > 40 ? 72 : 240) + 'px';
    }
    positionSectionNav();
    window.addEventListener('scroll', positionSectionNav, { passive: true });
    window.addEventListener('resize', positionSectionNav);

    const sectionMap = [
      { sel: '.carousel', key: 'ind_home', target: '.carousel', home: true },
      { sel: '#about', key: 'ind_about', target: '#about' },
      { sel: '.features-ticker-container', key: 'ind_features', target: '#features-title' },
      { sel: '.stats-section', key: 'ind_stats', target: '.stats-section' },
      { sel: '.community-section', key: 'ind_community', target: '#community-title' },
      { sel: '.wiki-section', key: 'ind_wiki', target: '#wiki-title' },
      { sel: '.reviews-ticker-container', key: 'ind_reviews', target: '#reviews-title' },
      { sel: '.faq-section', key: 'ind_faq', target: '#faq' },
      { sel: '.contact-section', key: 'ind_contact', target: '#contact' },
      { sel: '#download', key: 'ind_download', target: '#download-title' }
    ];
    const tracked = sectionMap.map(function(item) {
      const el = document.querySelector(item.sel);
      return el ? { el: el, key: item.key, target: item.target, home: !!item.home } : null;
    }).filter(Boolean);

    const navItems = Array.from(sectionNav.querySelectorAll('.section-nav-item'));
    const itemByKey = {};
    navItems.forEach(function(li) {
      itemByKey[li.getAttribute('data-section')] = li;
    });

    const visible = new Map();
    let currentKey = null;

    function setActiveKey(key) {
      if (key === currentKey) return;
      currentKey = key;
      navItems.forEach(function(li) {
        li.classList.toggle('active', li.getAttribute('data-section') === key);
      });
    }

    // Click-to-scroll (smooth) with offset for the fixed header.
    navItems.forEach(function(li) {
      const a = li.querySelector('a');
      if (!a) return;
      a.addEventListener('click', function(e) {
        e.preventDefault();
        const item = tracked.find(function(t) { return t.key === li.getAttribute('data-section'); });
        // Home: scroll to the very top so the expanded header is visible.
        if (item && item.home) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        const targetSel = li.getAttribute('data-target');
        const targetEl = targetSel ? document.querySelector(targetSel) : null;
        if (targetEl) {
          const headerH = (document.querySelector('header') || {}).offsetHeight || 90;
          const top = targetEl.getBoundingClientRect().top + window.pageYOffset - (headerH + 12);
          window.scrollTo({ top: top, behavior: 'smooth' });
        }
      });
    });

    if ('IntersectionObserver' in window && tracked.length) {
      const io = new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          if (e.isIntersecting) visible.set(e.target, e.intersectionRatio);
          else visible.delete(e.target);
        });
        if (visible.size === 0) return;
        var best = null, bestScore = Infinity;
        tracked.forEach(function(item) {
          if (!visible.has(item.el)) return;
          var r = item.el.getBoundingClientRect();
          var center = r.top + r.height / 2;
          var score = Math.abs(center - window.innerHeight * 0.35);
          if (score < bestScore) { bestScore = score; best = item; }
        });
        if (best) setActiveKey(best.key);
      }, { threshold: [0, 0.1, 0.25, 0.5], rootMargin: '-90px 0px -40% 0px' });

      tracked.forEach(function(item) { io.observe(item.el); });

      setTimeout(function() {
        if (!currentKey) setActiveKey('ind_home');
      }, 800);
    } else {
      setActiveKey('ind_home');
    }
  }
});