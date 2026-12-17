(() => {
  'use strict';

  // 1. Mobile Drawer Navigation (A11y compliant)
  const openBtns = document.querySelectorAll('[data-drawer-open]');
  const drawer = document.querySelector('[data-drawer]');
  const backdrop = document.querySelector('[data-drawer-backdrop]');
  const closeBtns = document.querySelectorAll('[data-drawer-close]');

  function setDrawer(open) {
    if (!drawer) return;
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    drawer.classList.toggle('is-open', open);
    if (backdrop) backdrop.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    openBtns.forEach(b => b.setAttribute('aria-expanded', open ? 'true' : 'false'));
    if (open) {
      const firstFocusable = drawer.querySelector('button, a');
      if (firstFocusable) firstFocusable.focus();
    }
  }

  openBtns.forEach(btn => btn.addEventListener('click', () => setDrawer(true)));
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

  // 2. Lite YouTube Facade (prevents blank lazy-iframe & speeds initial paint)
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

  // 3. Character Counter for Contact Textarea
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

  // 4. Preview-Only Contact Form Handler (NEVER claims email was actually sent)
  document.querySelectorAll('[data-demo-form]').forEach(form => {
    const statusBox = form.querySelector('[data-demo-status]');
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
      statusBox.hidden = false;
      statusBox.innerHTML =
        `<strong>【プレビュー確認用デモ表示】</strong><br>` +
        `入力項目の検証は正常に動作しました（会社名・団体名：${escapeHtml(company || '未記入')} ／ お名前：${escapeHtml(name)}` +
        (topics.length ? ` ／ ご相談内容：${escapeHtml(topics.join('・'))}` : '') +
        `）。<br>` +
        `※現在はデザイン確認用プレビューのため、<strong>実際のメール送信は行われていません</strong>。本番公開時に送信APIと通知先を接続します。`;
      statusBox.focus();
    });
  });

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }
})();
