(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Header scroll morphing
  const header = document.querySelector('[data-scroll-header]');
  if (header) {
    const threshold = parseInt(header.getAttribute('data-scroll-threshold') || '60', 10);
    const updateHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > threshold);
    };
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
  }

  // 2. Accessible Mobile Drawer Navigation
  const openBtns = document.querySelectorAll('[data-drawer-open]');
  const drawer = document.querySelector('[data-drawer]');
  const backdrop = document.querySelector('[data-drawer-backdrop]');
  const closeBtns = document.querySelectorAll('[data-drawer-close]');
  let lastTrigger = null;

  function setDrawer(open, trigger) {
    if (!drawer) return;
    if (open && trigger) lastTrigger = trigger;
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    drawer.classList.toggle('is-open', open);
    if (backdrop) backdrop.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('drawer-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    openBtns.forEach(b => b.setAttribute('aria-expanded', open ? 'true' : 'false'));
    if (open) {
      const focusable = drawer.querySelector('button, a[href]');
      if (focusable) focusable.focus();
    } else if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  openBtns.forEach(btn => btn.addEventListener('click', () => setDrawer(true, btn)));
  closeBtns.forEach(btn => btn.addEventListener('click', () => setDrawer(false)));
  if (backdrop) backdrop.addEventListener('click', () => setDrawer(false));
  if (drawer) {
    drawer.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', () => setDrawer(false));
    });
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) {
      setDrawer(false);
    }
  });

  // 3. Light Scroll Reveal (respects prefers-reduced-motion)
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(el => el.classList.add('is-visible'));
    } else {
      const io = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px 120px 0px', threshold: 0.01 });
      revealEls.forEach(el => io.observe(el));
    }
  }

  // 4. Lite YouTube Facade (R73o4L9PWn0)
  document.querySelectorAll('[data-yt-facade]').forEach(facade => {
    const activate = () => {
      const id = facade.getAttribute('data-yt-facade');
      if (!id) return;
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
      iframe.title = facade.getAttribute('aria-label') || 'YouTube動画';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      facade.innerHTML = '';
      facade.classList.add('is-playing');
      facade.appendChild(iframe);
    };
    facade.addEventListener('click', activate, { once: true });
    facade.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  // 5. Character Counter for Contact Textarea
  document.querySelectorAll('[data-char-target]').forEach(textarea => {
    const counterId = textarea.getAttribute('data-char-target');
    const counter = document.getElementById(counterId);
    const max = parseInt(textarea.getAttribute('maxlength') || '2000', 10);
    if (!counter) return;
    const update = () => {
      counter.textContent = `${textarea.value.length} / ${max}`;
    };
    textarea.addEventListener('input', update);
    update();
  });

  // 6. Optional FAQ Accordion (for interactive toggles where present)
  document.querySelectorAll('[data-faq-btn]').forEach(btn => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const panelId = btn.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      if (panel) panel.hidden = expanded;
    });
  });

  // 7. Non-submitting Preview Contact Form Handler
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[m]));
  }

  document.querySelectorAll('[data-demo-form]').forEach(form => {
    const statusBox = form.querySelector('[data-demo-status]');
    const consentInput = form.querySelector('[data-consent-checkbox]');
    const submitBtn = form.querySelector('button[type="submit"]');

    if (consentInput && submitBtn) {
      const syncConsent = () => {
        submitBtn.disabled = !consentInput.checked;
      };
      consentInput.addEventListener('change', syncConsent);
      syncConsent();
    }

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (!statusBox) return;
      const company = (form.querySelector('[name="company"]')?.value || '').trim();
      const name = (form.querySelector('[name="name"]')?.value || '').trim();
      const topics = Array.from(form.querySelectorAll('[name="topic"]:checked')).map(i => i.value);
      const radioTopic = form.querySelector('[name="topic_single"]:checked')?.value;
      const selectedTopics = topics.length ? topics.join('・') : (radioTopic || '');

      statusBox.hidden = false;
      statusBox.innerHTML =
        `<strong>【プレビュー確認用デモ表示・実送信なし】</strong><br>` +
        `入力項目の検証は正常に完了しました（会社名・団体名：${escapeHtml(company || '未記入')} ／ お名前：${escapeHtml(name)}` +
        (selectedTopics ? ` ／ ご相談種別：${escapeHtml(selectedTopics)}` : '') +
        `）。<br>` +
        `※本ページはV3デザイン比較用のプレビューのため、<strong>実際のメール送信・外部通信は一切行われません</strong>。本番公開時に確認済みの送信機能および連絡先を接続します。`;
      statusBox.focus();
    });
  });
})();
