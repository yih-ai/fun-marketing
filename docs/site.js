/* ==========================================================================
   有趣企劃 FUN PROJECT — 全站統一程式（首頁＋全站 23 個分頁共用）
   ──────────────────────────────────────────────────────────────────────────
   ★ LINE 官方帳號設定只在這裡改：
     mode: 'oa' = 直接開官方帳號對話（@744hlyyt）觸發 LINE Bot；
           'liff' = 開啟 LIFF 洽詢表單（需搭配 LIFF Endpoint 上線）。
     enabled: 設為 false 可暫時隱藏全站 LINE 按鈕（網址加 ?line=preview 可預覽）。
   ========================================================================== */
const LINE = {
  enabled: true,
  mode: 'oa', // 'oa' = 直接開官方帳號對話觸發 LINE Bot；'liff' = 開啟 LIFF 洽詢表單
  liffId: '2012842904-wzMbnZ4Z',
  basicId: '@744hlyyt',
  source: 'website',
};

(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const lerp = (a, b, n) => a + (b - a) * n;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  /* ========================================================================
     1. 全站共用：LINE 官方帳號（@744hlyyt）與導覽列
     ======================================================================== */
  let preview = false;
  try { preview = new URLSearchParams(location.search).get('line') === 'preview'; } catch { /* ignore */ }
  const lineOn = Boolean(LINE.enabled || preview) && Boolean(LINE.basicId || LINE.liffId);
  if (lineOn) root.classList.add('line-on');
  if (lineOn && LINE.mode === 'liff' && LINE.basicId) root.classList.add('line-friend');
  const friendUrl = `https://line.me/R/ti/p/${encodeURIComponent(LINE.basicId)}`;
  const inquiryUrl = LINE.mode === 'liff' && LINE.liffId
    ? `https://liff.line.me/${LINE.liffId}/inquiry?src=${encodeURIComponent(LINE.source)}`
    : friendUrl;
  const lineIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 3C6.48 3 2 6.6 2 11.03c0 3.97 3.56 7.3 8.36 7.93.33.07.77.22.88.5.1.25.07.65.03.9l-.14.85c-.04.25-.2.98.86.53 1.06-.45 5.72-3.37 7.8-5.77C21.25 14.4 22 12.8 22 11.03 22 6.6 17.52 3 12 3Z"/></svg>';
  $$('[data-line="inquiry"]').forEach((a) => {
    a.href = inquiryUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });
  $$('[data-line="friend"]').forEach((a) => {
    a.href = friendUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });
  $$('[data-line-icon]').forEach((el) => { el.outerHTML = lineIcon; });
  if (lineOn && !document.body.hasAttribute('data-no-line-float')) {
    const a = document.createElement('a');
    a.className = 'line-float';
    a.href = inquiryUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', '開啟 LINE 官方帳號（@744hlyyt）洽詢專案');
    a.innerHTML = `${lineIcon}<span>LINE 洽詢</span>`;
    document.body.appendChild(a);
  }

  // 目前頁面導覽標示
  const here = location.pathname;
  $$('.nav-link[href], .mm-list a, .mega a').forEach((a) => {
    const p = new URL(a.href, location.href).pathname;
    if (p !== '/' && here.startsWith(p) && a.classList.contains('nav-link')) a.setAttribute('aria-current', 'page');
    if (p === here) a.setAttribute('aria-current', 'page');
  });

  // Sticky Header 捲動細線
  const header = document.querySelector('.site-header');
  const onScrollHeader = () => header && header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  // 桌機 Mega Menu
  const menus = $$('.has-menu');
  const closeMenus = (except = null) => menus.forEach((li) => {
    if (li === except) return;
    li.classList.remove('is-open');
    li.querySelector('.nav-trigger')?.setAttribute('aria-expanded', 'false');
  });
  menus.forEach((li) => {
    const b = li.querySelector('.nav-trigger');
    b?.addEventListener('click', () => {
      const open = !li.classList.contains('is-open');
      closeMenus(li);
      li.classList.toggle('is-open', open);
      b.setAttribute('aria-expanded', String(open));
    });
    li.addEventListener('mouseleave', () => { li.classList.remove('is-open'); b?.setAttribute('aria-expanded', 'false'); });
    li.addEventListener('focusout', (e) => {
      if (!li.contains(e.relatedTarget)) { li.classList.remove('is-open'); b?.setAttribute('aria-expanded', 'false'); }
    });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.has-menu')) closeMenus(); });

  // 手機漢堡選單
  const burger = document.querySelector('.hd-burger');
  const mm = document.getElementById('mobile-menu');
  const setMenu = (open) => {
    if (!burger || !mm) return;
    mm.classList.toggle('is-open', open);
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
    if (open) mm.removeAttribute('inert'); else mm.setAttribute('inert', '');
  };
  if (burger && mm) {
    mm.setAttribute('inert', '');
    burger.addEventListener('click', (e) => { e.preventDefault(); setMenu(!mm.classList.contains('is-open')); });
    mm.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    window.matchMedia('(min-width: 1081px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });
  }

  // 分頁 Footer：手機收合、桌機全部展開
  const ftCols = $$('.ft-col');
  if (ftCols.length) {
    const syncFooter = () => {
      const mobile = window.matchMedia('(max-width: 700px)').matches;
      ftCols.forEach((d) => { d.open = !mobile; });
    };
    syncFooter();
    window.matchMedia('(max-width: 700px)').addEventListener('change', syncFooter);
    ftCols.forEach((d) => d.querySelector('summary')?.addEventListener('click', (e) => {
      if (!window.matchMedia('(max-width: 700px)').matches) e.preventDefault();
    }));
  }

  /* ========================================================================
     2. 分頁共用：捲動揭示、故事線、案例篩選
     ======================================================================== */
  const revealEls = $$('[data-reveal], .rule-draw');
  if (revealEls.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      root.classList.add('reveal-all');
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting || en.boundingClientRect.top < 0) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px 12% 0px', threshold: 0 });
      revealEls.forEach((el) => io.observe(el));
    }
  }
  const lazyImgs = $$('img[loading="lazy"]');
  if ('IntersectionObserver' in window && lazyImgs.length) {
    const lio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.loading = 'eager'; lio.unobserve(en.target); }
      });
    }, { rootMargin: '150% 0px 150% 0px', threshold: 0 });
    lazyImgs.forEach((im) => lio.observe(im));
  }
  {
    const go = () => root.classList.add('fonts-ready');
    const h = document.querySelector('h1');
    if (document.fonts && document.fonts.load && h) {
      const t = h.textContent.slice(0, 40);
      Promise.race([
        Promise.all([document.fonts.load('400 1em "Noto Serif TC"', t), document.fonts.load('400 1em "Cormorant Garamond"', t)]),
        new Promise((r) => setTimeout(r, 800)),
      ]).then(go, go);
    } else go();
  }
  window.__fpReady = true;

  // 故事線與五感焦點（分頁用）
  const story = document.querySelector('.story');
  const sense = $$('.sense');
  const steps = $$('.story-step');
  const parallax = reduce ? [] : $$('[data-parallax]');
  let subTicking = false;
  const subFrame = () => {
    subTicking = false;
    const vh = window.innerHeight;
    if (story && !reduce) {
      const r = story.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.25), 0, 1);
      story.querySelector('.story-line i')?.style.setProperty('--p', p.toFixed(3));
      steps.forEach((s, i) => s.classList.toggle('on', p >= i / steps.length + 0.02));
    }
    if (sense.length) {
      let best = null; let bestD = Infinity;
      sense.forEach((s) => {
        const r = s.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - vh * 0.5);
        if (d < bestD) { bestD = d; best = s; }
      });
      sense.forEach((s) => s.classList.toggle('on', s === best));
    }
    if (parallax.length && window.innerWidth > 900) {
      parallax.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const k = parseFloat(el.dataset.parallax) || 0.06;
        const y = (r.top + r.height / 2 - vh / 2) * -k;
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      });
    }
  };
  if (story || sense.length || parallax.length) {
    const onScroll = () => { if (!subTicking) { subTicking = true; requestAnimationFrame(subFrame); } };
    subFrame();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }
  if (reduce && steps.length) steps.forEach((s) => s.classList.add('on'));

  // 案例篩選（/work/）
  const filterBox = document.querySelector('[data-filters]');
  if (filterBox) {
    const cards = $$('.case-card[data-industry]');
    const status = document.querySelector('.filter-status');
    const groups = [{ key: 'industry', label: '產業' }, { key: 'services', label: '服務' }];
    const state = { industry: '全部', services: '全部' };
    const valuesOf = (card, key) => (card.dataset[key] || '').split('|').map((s) => s.trim()).filter(Boolean);
    const apply = () => {
      let shown = 0;
      cards.forEach((c) => {
        const ok = groups.every((g) => state[g.key] === '全部' || valuesOf(c, g.key).includes(state[g.key]));
        const was = !c.classList.contains('is-hidden');
        c.classList.toggle('is-hidden', !ok);
        if (ok) {
          shown += 1;
          if (!was && !reduce) { c.classList.remove('is-entering'); void c.offsetWidth; c.classList.add('is-entering'); }
          c.querySelectorAll('[data-reveal], .media[data-reveal]').forEach((el) => el.classList.add('in'));
        }
      });
      if (status) status.textContent = shown ? `顯示 ${shown} 個案例` : '這個組合目前還沒有公開的案例，換個條件看看。';
    };
    if (cards.length > 1) {
      groups.forEach((g) => {
        const counts = new Map();
        cards.forEach((c) => valuesOf(c, g.key).forEach((v) => counts.set(v, (counts.get(v) || 0) + 1)));
        if (counts.size < 2) return;
        const wrap = document.createElement('div');
        wrap.className = 'filter-group';
        wrap.setAttribute('role', 'group');
        wrap.setAttribute('aria-label', `依${g.label}篩選`);
        wrap.innerHTML = `<span>${g.label}</span>`;
        ['全部', ...counts.keys()].forEach((v) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'chip';
          b.setAttribute('aria-pressed', String(v === '全部'));
          b.innerHTML = v === '全部' ? '全部' : `${v}<span class="c">${counts.get(v)}</span>`;
          b.addEventListener('click', () => {
            state[g.key] = v;
            wrap.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
            apply();
          });
          wrap.appendChild(b);
        });
        filterBox.appendChild(wrap);
      });
      if (filterBox.children.length) { filterBox.hidden = false; if (status) status.hidden = false; }
    }
  }

  /* ========================================================================
     3. 全站共用：雙層彈簧阻尼游標＋按鈕微磁吸
     ======================================================================== */
  window.addEventListener('touchstart', () => document.documentElement.classList.add('is-touch'), { once: true, passive: true });
  let cursorWrap = document.getElementById('fp-cursor');
  if (isFine && !reduce && !cursorWrap) {
    cursorWrap = document.createElement('div');
    cursorWrap.className = 'fp-cursor';
    cursorWrap.id = 'fp-cursor';
    cursorWrap.setAttribute('aria-hidden', 'true');
    cursorWrap.innerHTML = '<div class="fp-cursor-dot"></div><div class="fp-cursor-ring"><span class="fp-cursor-label" id="fp-cursor-label">View</span></div>';
    document.body.appendChild(cursorWrap);
  }
  const cursorDot = cursorWrap?.querySelector('.fp-cursor-dot');
  const cursorRing = cursorWrap?.querySelector('.fp-cursor-ring');
  const cursorLabel = document.getElementById('fp-cursor-label');
  const sensoryGlow = document.getElementById('sensory-glow');
  const introGlow = document.getElementById('fp-intro-glow');

  const cursorState = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.5,
    rx: window.innerWidth * 0.5,
    ry: window.innerHeight * 0.5,
    vx: 0,
    vy: 0,
    hasMoved: false,
    isView: false,
  };

  const setViewCursor = (active, label = 'View') => {
    cursorState.isView = active;
    if (cursorLabel && label) cursorLabel.textContent = label;
    cursorWrap?.classList.toggle('is-view', active);
    if (active) cursorWrap?.classList.remove('is-hover');
  };

  if (isFine && !reduce && cursorWrap && cursorRing) {
    window.addEventListener('pointermove', (e) => {
      cursorState.x = e.clientX;
      cursorState.y = e.clientY;
      if (!cursorState.hasMoved) {
        cursorState.rx = e.clientX;
        cursorState.ry = e.clientY;
        cursorState.hasMoved = true;
      }
      if (cursorDot) cursorDot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    }, { passive: true });
    window.addEventListener('pointerdown', () => cursorWrap.classList.add('is-down'));
    window.addEventListener('pointerup', () => cursorWrap.classList.remove('is-down'));
    document.addEventListener('pointerover', (e) => {
      const target = e.target.closest('[data-cursor]');
      if (target && !document.body.classList.contains('is-modal-open')) {
        setViewCursor(true, target.dataset.cursor || 'View');
        return;
      }
      setViewCursor(false);
      const interactive = e.target.closest('a, button, summary, .tpanel, .method-row, .case-card, .svc-row');
      cursorWrap.classList.toggle('is-hover', Boolean(interactive));
    });
    document.addEventListener('pointerleave', () => {
      setViewCursor(false);
      cursorWrap.classList.remove('is-hover', 'is-down');
    });
  }

  // 全站按鈕彈簧磁吸（自動套用至 [data-magnetic] 與 .btn，不重複綁定）
  const magneticItems = [];
  if (isFine && !reduce) {
    const magSet = new Set([...$$('[data-magnetic]'), ...$$('.btn')]);
    magSet.forEach((el) => {
      const state = {
        el,
        strength: parseFloat(el.dataset.magnetic || '0.22'),
        tx: 0, ty: 0, x: 0, y: 0, vx: 0, vy: 0,
      };
      magneticItems.push(state);
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const baseCx = rect.left + rect.width * 0.5 - state.x;
        const baseCy = rect.top + rect.height * 0.5 - state.y;
        state.tx = clamp((e.clientX - baseCx) * state.strength, -22, 22);
        state.ty = clamp((e.clientY - baseCy) * state.strength, -16, 16);
      });
      el.addEventListener('pointerleave', () => { state.tx = 0; state.ty = 0; });
    });
  }

  /* ========================================================================
     4. 首頁專屬互動模組（4 幕開場、展幕、橫向作品集、三聯版、五感、跑馬燈、磁吸諮詢）
     ======================================================================== */
  const introEl = document.getElementById('fp-intro');
  const skipBtn = document.getElementById('fp-skip-btn');
  const slides = $$('.fp-slide');
  const sensePills = $$('.fp-sense-pill');
  const captionSense = document.getElementById('fp-caption-sense');
  const captionCounter = document.getElementById('fp-caption-counter');
  const metaNum = document.getElementById('fp-meta-num');
  const metaCn = document.getElementById('fp-meta-cn');
  const metaDesc = document.getElementById('fp-meta-desc');
  const stageLabel = document.getElementById('fp-stage-label');
  const progressFill = document.getElementById('fp-progress-fill');
  const percentEl = document.getElementById('fp-percent');

  const SEQUENCE = [
    { sense: 'sight', tag: 'SIGHT · GALLERY',   cn: '空間的第一道光', desc: '從第一眼看見光影與花藝開始，品牌記憶已經啟動。',   ms: 400 },
    { sense: 'scent', tag: 'SCENT · BOTANICAL', cn: '氣味與日常儀式', desc: '讓抽象香氣轉化為安定的視覺節奏與記憶點。',         ms: 340 },
    { sense: 'touch', tag: 'TOUCH · CRAFT',     cn: '食材與職人細節', desc: '材質、器皿與新鮮手感，決定品牌被握在手上的重量。', ms: 300 },
    { sense: 'sight', tag: 'SIGHT · COUNTER',   cn: '吧檯上的風景',   desc: '把料理、清酒與光影編排成一場能被分享的體驗。',     ms: 260 },
    { sense: 'sound', tag: 'SOUND · NIGHT',     cn: '舉杯與燭光節奏', desc: '文字、語氣與現場聲響，讓品牌擁有自己的聲音。',     ms: 220 },
    { sense: 'taste', tag: 'TASTE · COCKTAIL',  cn: '琥珀調酒微光',   desc: '以色彩與杯中層次延伸夜間微醺想像。',               ms: 200 },
    { sense: 'taste', tag: 'TASTE · DETAIL',    cn: '味覺的精緻層次', desc: '對餐飲品牌而言，料理本身就是最具說服力的故事。',   ms: 185 },
    { sense: 'sight', tag: 'SIGHT · TABLE',     cn: '餐桌策展氛圍',   desc: '將每一次聚會轉化為令人駐足的沉浸現場。',           ms: 170 },
    { sense: 'touch', tag: 'TOUCH · ORIGIN',    cn: '產地直送的鮮度', desc: '從食材源頭到餐桌細節，每個接觸點都像同一個人。',   ms: 165 },
    { sense: 'sound', tag: 'SOUND · BISTRO',    cn: '聚會與對話溫度', desc: '創造媒體、KOL 與消費者真正走進品牌的時刻。',       ms: 165 },
    { sense: 'taste', tag: 'TASTE · PAIRING',   cn: '餐酒交織的餘韻', desc: '空間氣質先於語言，讓人願意為品牌多停留一刻。',     ms: 175 },
    { sense: 'taste', tag: 'TASTE · FINALE',    cn: '留在心底的收尾', desc: '感受讓人靠近，策略讓人選擇。',               ms: 360 },
  ];
  const ACT1_MS = 1350;
  const MONTAGE_MS = SEQUENCE.reduce((sum, item) => sum + item.ms, 0);
  const ACT3_MS = 1400;
  // ★ 開場動畫：false = 直接看到首頁內容（頁尾「重播開場」仍可播放）；true = 進站自動播放
  const INTRO_AUTOPLAY = true;
  const TOTAL_MS = ACT1_MS + MONTAGE_MS + ACT3_MS;
  let introTimers = [];
  let introRaf = 0;

  const clearIntroTimers = () => {
    introTimers.forEach((id) => clearTimeout(id));
    introTimers = [];
    if (introRaf) cancelAnimationFrame(introRaf);
    introRaf = 0;
  };

  const setActiveSlide = (idx) => {
    const item = SEQUENCE[idx];
    if (!item) return;
    slides.forEach((el, i) => el.classList.toggle('is-active', i === idx));
    sensePills.forEach((pill) => pill.classList.toggle('is-active', pill.dataset.sense === item.sense));
    const numStr = String(idx + 1).padStart(2, '0');
    if (captionSense) captionSense.textContent = item.tag;
    if (captionCounter) captionCounter.textContent = `${numStr} / ${SEQUENCE.length}`;
    if (metaNum) metaNum.textContent = numStr;
    if (metaCn) metaCn.textContent = item.cn;
    if (metaDesc) metaDesc.textContent = item.desc;
  };

  const closeIntro = (instant = false) => {
    clearIntroTimers();
    if (progressFill) progressFill.style.transform = 'scaleX(1)';
    if (percentEl) percentEl.textContent = '100%';
    document.body.classList.remove('is-intro-locked');
    document.body.classList.add('hero-revealed');
    if (!introEl) return;
    if (instant || reduce) { introEl.classList.add('is-done'); return; }
    introEl.classList.add('is-exiting');
    introTimers.push(setTimeout(() => introEl.classList.add('is-done'), 1120));
  };

  const playIntro = () => {
    if (!introEl) {
      document.body.classList.remove('is-intro-locked');
      document.body.classList.add('hero-revealed');
      return;
    }
    if (reduce) { closeIntro(true); return; }
    clearIntroTimers();
    introEl.classList.remove('is-done', 'is-exiting', 'stage-ready', 'act-1', 'act-2', 'act-3');
    document.body.classList.add('is-intro-locked');
    document.body.classList.remove('hero-revealed');
    slides.forEach((el) => el.classList.remove('is-active'));
    void introEl.offsetWidth;

    const startTime = performance.now();
    const tick = () => {
      const pct = clamp((performance.now() - startTime) / TOTAL_MS, 0, 1);
      if (progressFill) progressFill.style.transform = `scaleX(${pct.toFixed(4)})`;
      if (percentEl) percentEl.textContent = `${String(Math.round(pct * 100)).padStart(2, '0')}%`;
      if (pct < 1) introRaf = requestAnimationFrame(tick);
    };
    introRaf = requestAnimationFrame(tick);
    introEl.classList.add('stage-ready', 'act-1');
    if (stageLabel) stageLabel.textContent = 'ACT I · PROLOGUE';

    introTimers.push(setTimeout(() => {
      introEl.classList.remove('act-1');
      introEl.classList.add('act-2');
      if (stageLabel) stageLabel.textContent = 'ACT II · FIVE SENSES';
      let offset = 0;
      SEQUENCE.forEach((step, idx) => {
        introTimers.push(setTimeout(() => setActiveSlide(idx), offset));
        offset += step.ms;
      });
    }, ACT1_MS));

    introTimers.push(setTimeout(() => {
      introEl.classList.remove('act-2');
      introEl.classList.add('act-3');
      if (stageLabel) stageLabel.textContent = 'ACT III · SIGNATURE';
    }, ACT1_MS + MONTAGE_MS));

    introTimers.push(setTimeout(() => closeIntro(false), TOTAL_MS));
  };

  if (introEl) {
    skipBtn?.addEventListener('click', () => closeIntro(false));
    document.getElementById('footer-replay-btn')?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      playIntro();
    });
    const isReturningFromSubpage = (() => {
      try {
        if (!document.referrer) return false;
        const ref = new URL(document.referrer);
        return ref.origin === window.location.origin && ref.pathname !== window.location.pathname && !/\/(index\.html)?$/.test(ref.pathname);
      } catch { return false; }
    })();
    if (isReturningFromSubpage || !INTRO_AUTOPLAY) {
      closeIntro(true);
    } else {
      const waiters = slides.slice(0, 6).map((img) => img.complete ? Promise.resolve() : new Promise((res) => {
        img.addEventListener('load', res, { once: true });
        img.addEventListener('error', res, { once: true });
      }));
      Promise.race([Promise.all(waiters), new Promise((res) => setTimeout(res, 900))]).then(() => playIntro());
    }
  }

  // 滾動驅動展幕（#scroll-cinema）
  const cinemaSection = document.getElementById('scroll-cinema');
  const cinemaViewport = document.getElementById('cinema-viewport');
  const cinemaPhoto = document.getElementById('cinema-photo');
  const cinemaScrim = document.getElementById('cinema-scrim');
  const cinemaLineLeft = document.getElementById('cinema-line-left');
  const cinemaLineRight = document.getElementById('cinema-line-right');
  const cinemaLockup = document.getElementById('cinema-lockup');
  const cinemaProgressText = document.getElementById('cinema-progress-text');
  let cinemaSmoothP = 0;

  const updateScrollCinema = () => {
    if (!cinemaSection || !cinemaViewport) return;
    const rect = cinemaSection.getBoundingClientRect();
    const scrollable = cinemaSection.offsetHeight - window.innerHeight;
    const rawP = scrollable > 0 ? clamp(-rect.top / scrollable, 0, 1) : 0;
    cinemaSmoothP = reduce ? rawP : lerp(cinemaSmoothP, rawP, 0.12);
    const p = cinemaSmoothP;
    const expandP = clamp(p / 0.55, 0, 1);
    const insetV = (1 - expandP) * 16;
    const insetH = (1 - expandP) * 24;
    cinemaViewport.style.clipPath = `inset(${insetV.toFixed(2)}% ${insetH.toFixed(2)}% ${insetV.toFixed(2)}% ${insetH.toFixed(2)}%)`;
    if (cinemaPhoto) cinemaPhoto.style.transform = `scale(${(1.18 - expandP * 0.14).toFixed(4)})`;
    if (cinemaScrim) cinemaScrim.style.opacity = Math.min(1, 0.6 + p * 0.6).toFixed(3);
    cinemaSection.classList.toggle('is-full', insetV < 6);
    const splitShift = (p - 0.15) * 90;
    const linesFade = 1 - clamp((p - 0.5) / 0.22, 0, 1);
    if (cinemaLineLeft) { cinemaLineLeft.style.transform = `translate3d(${(-splitShift).toFixed(1)}px, 0, 0)`; cinemaLineLeft.style.opacity = linesFade.toFixed(3); }
    if (cinemaLineRight) { cinemaLineRight.style.transform = `translate3d(${splitShift.toFixed(1)}px, 0, 0)`; cinemaLineRight.style.opacity = linesFade.toFixed(3); }
    const lockP = clamp((p - 0.62) / 0.28, 0, 1);
    if (cinemaLockup) { cinemaLockup.style.opacity = lockP.toFixed(3); cinemaLockup.style.transform = `translate3d(0, ${((1 - lockP) * 28).toFixed(1)}px, 0)`; }
    if (cinemaProgressText) cinemaProgressText.textContent = `SCROLL TO EXPAND · ${String(Math.round(p * 100)).padStart(2, '0')}%`;
  };

  // 橫向捲動作品集＋照片視差（#work-gallery）
  const gallerySection = document.getElementById('work-gallery');
  const galleryViewport = gallerySection?.querySelector('.hgallery-viewport');
  const galleryTrack = document.getElementById('hgallery-track');
  const galleryBarFill = document.getElementById('hgallery-bar-fill');
  const galleryProgressEl = document.getElementById('hgallery-progress');
  const galleryCards = $$('.gcard');
  let gallerySmoothP = 0;
  let galleryMaxTranslate = 0;

  const measureGallery = () => {
    if (!galleryTrack || !galleryViewport) return;
    galleryMaxTranslate = Math.max(0, galleryTrack.scrollWidth - galleryViewport.clientWidth);
  };
  if (galleryTrack) {
    measureGallery();
    window.addEventListener('resize', measureGallery);
    window.addEventListener('load', measureGallery);
  }

  const updateHorizontalGallery = () => {
    if (!gallerySection || !galleryTrack || window.innerWidth <= 768) return;
    if (galleryMaxTranslate <= 0) measureGallery();
    const rect = gallerySection.getBoundingClientRect();
    const scrollable = gallerySection.offsetHeight - window.innerHeight;
    const rawP = scrollable > 0 ? clamp(-rect.top / scrollable, 0, 1) : 0;
    gallerySmoothP = reduce ? rawP : lerp(gallerySmoothP, rawP, 0.11);
    galleryTrack.style.transform = `translate3d(${(-gallerySmoothP * galleryMaxTranslate).toFixed(1)}px, 0, 0)`;
    if (galleryBarFill) galleryBarFill.style.transform = `scaleX(${gallerySmoothP.toFixed(4)})`;
    if (galleryProgressEl && galleryCards.length) {
      const idx = Math.min(galleryCards.length, Math.floor(gallerySmoothP * galleryCards.length) + 1);
      galleryProgressEl.textContent = `${String(idx).padStart(2, '0')} / ${String(galleryCards.length).padStart(2, '0')}`;
    }
    if (!reduce) {
      const vw = window.innerWidth;
      const centerX = vw * 0.5;
      galleryCards.forEach((card) => {
        const img = card.querySelector('.gcard-img');
        if (!img) return;
        const cRect = card.getBoundingClientRect();
        if (cRect.right < -200 || cRect.left > vw + 200) return;
        const rel = clamp((cRect.left + cRect.width * 0.5 - centerX) / (vw * 0.68), -1, 1);
        img.style.transform = `translate3d(${(-rel * 38).toFixed(1)}px, 0, 0)`;
      });
    }
  };

  // 作品放大燈箱（#lightbox）
  const lightboxEl = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxCat = document.getElementById('lightbox-cat');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxCaseLink = document.getElementById('lightbox-case-link');
  const lightboxCloseBtn = document.getElementById('lightbox-close');
  const consultModal = document.getElementById('consult-modal');
  const magneticBtn = document.getElementById('magnetic-consult-btn');

  const portfolioItems = galleryCards.map((card) => ({
    src: card.querySelector('.gcard-img')?.getAttribute('src') || '',
    alt: card.querySelector('.gcard-img')?.getAttribute('alt') || '',
    cat: card.querySelector('.gcard-meta small')?.textContent?.trim() || '',
    title: card.querySelector('.gcard-meta h3')?.textContent?.trim() || '',
    desc: card.querySelector('.gcard-meta p')?.textContent?.trim() || '',
    caseUrl: card.dataset.caseUrl || '',
  }));
  let lightboxIdx = 0;
  let isLightboxOpen = false;
  let lastTriggerEl = null;

  const renderLightboxSlide = (idx, animate = false) => {
    if (!portfolioItems.length || !lightboxImg) return;
    lightboxIdx = (idx + portfolioItems.length) % portfolioItems.length;
    const item = portfolioItems[lightboxIdx];
    const apply = () => {
      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt;
      if (lightboxCounter) lightboxCounter.textContent = `${String(lightboxIdx + 1).padStart(2, '0')} / ${String(portfolioItems.length).padStart(2, '0')}`;
      if (lightboxCat) lightboxCat.textContent = item.cat;
      if (lightboxTitle) lightboxTitle.textContent = item.title;
      if (lightboxDesc) lightboxDesc.textContent = item.desc;
      if (lightboxCaseLink) {
        if (item.caseUrl) { lightboxCaseLink.href = item.caseUrl; lightboxCaseLink.hidden = false; }
        else { lightboxCaseLink.hidden = true; lightboxCaseLink.removeAttribute('href'); }
      }
      lightboxImg.classList.remove('is-switching');
    };
    if (animate && !reduce) { lightboxImg.classList.add('is-switching'); setTimeout(apply, 140); } else apply();
  };

  const openLightbox = (idx, triggerEl = null) => {
    if (!lightboxEl) return;
    lastTriggerEl = triggerEl;
    isLightboxOpen = true;
    setViewCursor(false);
    renderLightboxSlide(idx, false);
    lightboxEl.hidden = false;
    document.body.classList.add('is-modal-open');
    lightboxCloseBtn?.focus();
  };

  const closeLightbox = () => {
    if (!lightboxEl || !isLightboxOpen) return;
    isLightboxOpen = false;
    lightboxEl.hidden = true;
    if (consultModal?.hidden !== false) document.body.classList.remove('is-modal-open');
    lastTriggerEl?.focus();
  };

  galleryCards.forEach((card, idx) => {
    const btn = card.querySelector('.gcard-btn');
    btn?.addEventListener('click', () => openLightbox(idx, btn));
  });
  document.getElementById('lightbox-prev')?.addEventListener('click', () => renderLightboxSlide(lightboxIdx - 1, true));
  document.getElementById('lightbox-next')?.addEventListener('click', () => renderLightboxSlide(lightboxIdx + 1, true));
  lightboxCloseBtn?.addEventListener('click', closeLightbox);
  document.getElementById('lightbox-backdrop')?.addEventListener('click', closeLightbox);

  // 服務三聯版（#triptych）
  const triptychPanels = $$('#triptych .tpanel');
  const activatePanel = (panel) => triptychPanels.forEach((p) => p.classList.toggle('is-active', p === panel));
  triptychPanels.forEach((panel) => {
    panel.addEventListener('pointerenter', () => activatePanel(panel));
    panel.addEventListener('focus', () => activatePanel(panel));
    panel.addEventListener('click', (e) => { if (!e.target.closest('a')) activatePanel(panel); });
  });

  // 五個品牌感受層次（#sensory-stage，雙圖切換）
  const sensoryRows = $$('.sensory-row');
  const imgA = document.getElementById('sensory-img-a');
  const imgB = document.getElementById('sensory-img-b');
  const sensoryTag = document.getElementById('sensory-tag');
  const sensoryCopy = document.getElementById('sensory-copy');
  let activeSenseIdx = '0';

  if (sensoryRows.length) {
    sensoryRows.forEach((row) => {
      if (row.dataset.imgA) { const im = new Image(); im.src = row.dataset.imgA; }
      if (row.dataset.imgB) { const im = new Image(); im.src = row.dataset.imgB; }
    });
    const activateSense = (row) => {
      if (!row || row.dataset.senseIdx === activeSenseIdx) return;
      activeSenseIdx = row.dataset.senseIdx;
      sensoryRows.forEach((r) => {
        const on = r === row;
        r.classList.toggle('is-active', on);
        r.setAttribute('aria-selected', String(on));
      });
      document.getElementById('layer-panel')?.setAttribute('aria-labelledby', row.id);
      const sensoryCount = document.getElementById('sensory-count');
      if (sensoryCount) sensoryCount.textContent = `${String(Number(row.dataset.senseIdx) + 1).padStart(2, '0')} / ${String(sensoryRows.length).padStart(2, '0')}`;
      const sensoryList = row.parentElement;
      if (sensoryList && getComputedStyle(sensoryList).flexDirection === 'row') {
        const target = row.offsetLeft - (sensoryList.clientWidth - row.offsetWidth) / 2;
        sensoryList.scrollTo({ left: Math.max(0, target), behavior: reduce ? 'auto' : 'smooth' });
      }
      if (sensoryGlow && row.dataset.hue) sensoryGlow.style.setProperty('--glow-hue', row.dataset.hue);
      imgA?.parentElement?.classList.add('is-swapping');
      imgB?.parentElement?.classList.add('is-swapping');
      setTimeout(() => {
        if (imgA && row.dataset.imgA) { imgA.src = row.dataset.imgA; imgA.alt = row.dataset.altA || ''; }
        if (imgB && row.dataset.imgB) { imgB.src = row.dataset.imgB; imgB.alt = row.dataset.altB || ''; }
        if (sensoryTag && row.dataset.tag) sensoryTag.textContent = row.dataset.tag;
        if (sensoryCopy && row.dataset.copy) sensoryCopy.textContent = row.dataset.copy;
        imgA?.parentElement?.classList.remove('is-swapping');
        imgB?.parentElement?.classList.remove('is-swapping');
      }, 160);
    };
    sensoryRows.forEach((row) => {
      row.addEventListener('pointerenter', () => activateSense(row));
      row.addEventListener('click', () => activateSense(row));
      row.addEventListener('focus', () => activateSense(row));
    });
  }

  // 四步驟方法（#method-stage）：滑過、點擊或鍵盤上下鍵切換
  const sensoryStageEl = document.getElementById('method-stage');
  const methodTabs = $$('.method-row');
  const activateMethod = (tab, focus = false) => {
    methodTabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls'))?.classList.toggle('is-active', on);
    });
    if (focus) tab.focus();
  };
  methodTabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activateMethod(tab));
    tab.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') activateMethod(tab); });
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      activateMethod(methodTabs[(i + step + methodTabs.length) % methodTabs.length], true);
    });
  });

  // 速度感傾斜跑馬燈（#marquee-track-1 / #marquee-track-2）
  const marqueeInner1 = document.querySelector('#marquee-track-1 .marquee-inner');
  const marqueeInner2 = document.querySelector('#marquee-track-2 .marquee-inner');
  let marqueeX1 = 0;
  let marqueeX2 = 0;
  let lastScrollY = window.scrollY;
  let smoothVelocity = 0;

  const updateVelocityMarquee = () => {
    if (!marqueeInner1 && !marqueeInner2) return;
    const currentY = window.scrollY;
    const rawDelta = currentY - lastScrollY;
    lastScrollY = currentY;
    smoothVelocity = lerp(smoothVelocity, clamp(rawDelta, -75, 75), 0.14);
    if (Math.abs(smoothVelocity) < 0.02) smoothVelocity = 0;
    if (reduce) return;
    const absVel = Math.abs(smoothVelocity);
    const skew1 = clamp(-smoothVelocity * 0.44, -16, 16);
    const skew2 = clamp(smoothVelocity * 0.36, -14, 14);
    if (marqueeInner1) {
      const half1 = marqueeInner1.scrollWidth / 2;
      if (half1 > 0) {
        marqueeX1 -= 0.85 + absVel * 0.48;
        if (marqueeX1 <= -half1) marqueeX1 += half1;
        marqueeInner1.style.transform = `translate3d(${marqueeX1.toFixed(1)}px, 0, 0) skewX(${skew1.toFixed(2)}deg)`;
      }
    }
    if (marqueeInner2) {
      const half2 = marqueeInner2.scrollWidth / 2;
      if (half2 > 0) {
        marqueeX2 += 0.65 + absVel * 0.4;
        if (marqueeX2 >= 0) marqueeX2 -= half2;
        marqueeInner2.style.transform = `translate3d(${marqueeX2.toFixed(1)}px, 0, 0) skewX(${skew2.toFixed(2)}deg)`;
      }
    }
  };

  // 結尾磁吸「預約諮詢」按鈕＋諮詢彈窗
  const magneticZone = document.querySelector('.magnetic-zone');
  const magneticInner = magneticBtn?.querySelector('.magnetic-cta-inner');
  const mag = { tx: 0, ty: 0, cx: 0, cy: 0, cvx: 0, cvy: 0, ix: 0, iy: 0, ivx: 0, ivy: 0 };
  if (magneticZone && magneticBtn && isFine && !reduce) {
    magneticZone.addEventListener('pointermove', (e) => {
      const rect = magneticZone.getBoundingClientRect();
      mag.tx = clamp((e.clientX - (rect.left + rect.width * 0.5)) * 0.42, -52, 52);
      mag.ty = clamp((e.clientY - (rect.top + rect.height * 0.5)) * 0.42, -52, 52);
    });
    magneticZone.addEventListener('pointerleave', () => { mag.tx = 0; mag.ty = 0; });
  }

  let isConsultOpen = false;
  const openConsult = () => {
    if (!consultModal) return;
    isConsultOpen = true;
    setViewCursor(false);
    consultModal.hidden = false;
    document.body.classList.add('is-modal-open');
    consultModal.querySelector('input[name="name"]')?.focus();
  };
  const closeConsult = () => {
    if (!consultModal || !isConsultOpen) return;
    isConsultOpen = false;
    consultModal.hidden = true;
    if (!isLightboxOpen) document.body.classList.remove('is-modal-open');
    magneticBtn?.focus();
  };
  magneticBtn?.addEventListener('click', openConsult);
  document.getElementById('consult-close')?.addEventListener('click', closeConsult);
  document.getElementById('consult-backdrop')?.addEventListener('click', closeConsult);

  // 全域鍵盤控制（燈箱左右切換＋Escape 關閉）
  window.addEventListener('keydown', (e) => {
    if (isLightboxOpen) {
      if (e.key === 'ArrowRight') { e.preventDefault(); renderLightboxSlide(lightboxIdx + 1, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); renderLightboxSlide(lightboxIdx - 1, true); }
      else if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      return;
    }
    if (isConsultOpen && e.key === 'Escape') { e.preventDefault(); closeConsult(); return; }
    if (e.key === 'Escape') { closeMenus(); setMenu(false); }
  });

  /* ========================================================================
     5. 全站單一 60fps 彈簧阻尼物理迴圈
     ======================================================================== */
  const needsLoop = (isFine && !reduce) || Boolean(cinemaSection || galleryTrack || marqueeInner1);
  if (needsLoop) {
    const animateFrame = () => {
      if (isFine && !reduce) {
        if (cursorRing && cursorState.hasMoved) {
          cursorState.vx = (cursorState.vx + (cursorState.x - cursorState.rx) * 0.16) * 0.72;
          cursorState.vy = (cursorState.vy + (cursorState.y - cursorState.ry) * 0.16) * 0.72;
          cursorState.rx += cursorState.vx;
          cursorState.ry += cursorState.vy;
          if (cursorState.isView) {
            cursorRing.style.transform = `translate3d(${cursorState.rx.toFixed(1)}px, ${cursorState.ry.toFixed(1)}px, 0)`;
          } else {
            const spd = Math.hypot(cursorState.vx, cursorState.vy);
            const st = clamp(spd * 0.006, 0, 0.18);
            const ang = spd > 0.4 ? Math.atan2(cursorState.vy, cursorState.vx) * (180 / Math.PI) : 0;
            cursorRing.style.transform = `translate3d(${cursorState.rx.toFixed(1)}px, ${cursorState.ry.toFixed(1)}px, 0) rotate(${ang.toFixed(1)}deg) scale(${(1 + st).toFixed(3)}, ${(1 - st * 0.55).toFixed(3)})`;
          }
          if (sensoryGlow && sensoryStageEl) {
            const r = sensoryStageEl.getBoundingClientRect();
            sensoryGlow.style.setProperty('--mx', `${(cursorState.rx - r.left).toFixed(0)}px`);
            sensoryGlow.style.setProperty('--my', `${(cursorState.ry - r.top).toFixed(0)}px`);
          }
          if (introGlow && introEl && !introEl.classList.contains('is-done')) {
            introGlow.style.setProperty('--mx', `${cursorState.rx.toFixed(0)}px`);
            introGlow.style.setProperty('--my', `${cursorState.ry.toFixed(0)}px`);
          }
        }

        magneticItems.forEach((m) => {
          m.vx = (m.vx + (m.tx - m.x) * 0.16) * 0.72;
          m.vy = (m.vy + (m.ty - m.y) * 0.16) * 0.72;
          m.x += m.vx; m.y += m.vy;
          if (Math.abs(m.x) > 0.04 || Math.abs(m.y) > 0.04 || Math.abs(m.vx) > 0.04 || Math.abs(m.vy) > 0.04) {
            m.el.style.transform = `translate3d(${m.x.toFixed(2)}px, ${m.y.toFixed(2)}px, 0)`;
          } else if (m.el.style.transform) {
            m.x = 0; m.y = 0; m.vx = 0; m.vy = 0; m.el.style.transform = '';
          }
        });

        if (magneticBtn) {
          mag.cvx = (mag.cvx + (mag.tx - mag.cx) * 0.14) * 0.72;
          mag.cvy = (mag.cvy + (mag.ty - mag.cy) * 0.14) * 0.72;
          mag.cx += mag.cvx; mag.cy += mag.cvy;
          mag.ivx = (mag.ivx + (mag.tx * 0.36 - mag.ix) * 0.12) * 0.74;
          mag.ivy = (mag.ivy + (mag.ty * 0.36 - mag.iy) * 0.12) * 0.74;
          mag.ix += mag.ivx; mag.iy += mag.ivy;
          if (Math.abs(mag.cx) > 0.05 || Math.abs(mag.cy) > 0.05 || Math.abs(mag.cvx) > 0.05 || Math.abs(mag.cvy) > 0.05 || mag.tx !== 0 || mag.ty !== 0) {
            magneticBtn.style.transform = `translate3d(${mag.cx.toFixed(2)}px, ${mag.cy.toFixed(2)}px, 0)`;
            if (magneticInner) magneticInner.style.transform = `translate3d(${mag.ix.toFixed(2)}px, ${mag.iy.toFixed(2)}px, 0)`;
          } else if (magneticBtn.style.transform) {
            mag.cx = 0; mag.cy = 0; mag.cvx = 0; mag.cvy = 0; mag.ix = 0; mag.iy = 0; mag.ivx = 0; mag.ivy = 0;
            magneticBtn.style.transform = '';
            if (magneticInner) magneticInner.style.transform = '';
          }
        }
      }

      updateScrollCinema();
      updateHorizontalGallery();
      updateVelocityMarquee();
      requestAnimationFrame(animateFrame);
    };
    requestAnimationFrame(animateFrame);
  }

  window.FPHome = { playIntro, closeIntro, openLightbox, closeLightbox, openConsult, closeConsult };
})();

/* 首頁主視覺：鏡頭不動、底片切換。進度條跑完（3.5 秒）就換下一張 */
(() => {
  const root = document.getElementById('hero-split');
  if (!root) return;
  const tabs = [...root.querySelectorAll('.hs-tab')], films = [...root.querySelectorAll('.hs-film')];
  const act = root.querySelector('.hs-notes li:last-child strong'), LY = [84, 222, 360];
  const caseEl = root.querySelector('.hs-case .hs-swap'), lineEl = root.querySelector('.hs-line .hs-swap'), pause = root.querySelector('.hs-pause');
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  act.classList.add('hs-swap');
  const paths = [...root.querySelectorAll('.hs-lines path')], dots = [...root.querySelectorAll('.hs-lines circle')];
  const read = (t) => t.dataset.dots.split(' ').map((p) => p.split(',').map(Number));
  let pos = read(tabs[0]), raf = 0;
  const draw = () => pos.forEach(([x, y], i) => {
    paths[i].setAttribute('d', 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'L405 ' + LY[i] + 'H428');
    dots[i].setAttribute('cx', x.toFixed(1)); dots[i].setAttribute('cy', y.toFixed(1));
  });
  // 定位點 550ms 重新鎖定，橘線跟著彎折（等同 cubic-bezier(.22, 1, .36, 1)）
  const lock = (to) => {
    cancelAnimationFrame(raf);
    if (mq.matches) { pos = to; draw(); return; }
    const from = pos, t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, Math.max(0, (now - t0) / 550)), e = 1 - Math.pow(1 - p, 5);
      pos = to.map((q, i) => [from[i][0] + (q[0] - from[i][0]) * e, from[i][1] + (q[1] - from[i][1]) * e]);
      draw();
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  let ready = mq.matches, tReady = 0;
  let cur = 0, paused = mq.matches, hover = false, focus = false, seen = true, tFilm, tText;
  const hold = () => {
    root.classList.toggle('is-held', paused || hover || focus || !seen || document.hidden || !ready);
    pause.classList.toggle('is-paused', paused);
    pause.setAttribute('aria-label', paused ? '繼續自動播放' : '暫停自動播放');
  };
  const go = (n) => {
    if (n === cur) return;
    const t = tabs[n], d = t.dataset;
    clearTimeout(tFilm); clearTimeout(tText);
    films.forEach((f, i) => {
      f.classList.toggle('is-prev', i === cur); f.classList.toggle('is-active', i === n);
      if (i === n) f.removeAttribute('aria-hidden'); else f.setAttribute('aria-hidden', 'true');
    });
    tFilm = setTimeout(() => films.forEach((f) => f.classList.remove('is-prev')), 700);
    tabs.forEach((b, i) => { b.classList.toggle('is-active', i === n); b.setAttribute('aria-pressed', String(i === n)); });
    lock(read(t));
    const text = [caseEl, lineEl, act];
    text.forEach((e) => e.classList.add('is-out'));
    tText = setTimeout(() => {
      caseEl.textContent = 'CASE 0' + (n + 1) + ' · ' + d.name; lineEl.textContent = d.line; act.textContent = d.act;
      text.forEach((e) => e.classList.remove('is-out'));
    }, 280);
    cur = n;
  };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => go(i));
    b.querySelector('i').addEventListener('animationend', () => { if (i === cur) go((cur + 1) % tabs.length); });
  });
  pause.addEventListener('click', () => { paused = !paused; hold(); });
  root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; hold(); } });
  root.addEventListener('pointerleave', () => { hover = false; hold(); });
  root.addEventListener('focusin', (e) => { focus = e.target !== pause && e.target.matches(':focus-visible'); hold(); });
  root.addEventListener('focusout', () => { focus = false; hold(); });
  document.addEventListener('visibilitychange', hold);
  // 進場動畫（約 3.8 秒）跑完才開始計時輪播
  const reveal = () => {
    const on = document.body.classList.contains('hero-revealed');
    if (on && !ready && !tReady) tReady = setTimeout(() => { ready = true; tReady = 0; hold(); }, 3800);
    if (!on) { clearTimeout(tReady); tReady = 0; ready = false; hold(); }
  };
  reveal();
  new MutationObserver(reveal).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; hold(); }, { threshold: .25 }).observe(root);
  if (!mq.matches) { pause.hidden = false; root.classList.add('is-auto'); }
  hold();
})();

/* 四大能力：點選或滑過圓圈切換（不自動輪播） */
(() => {
  const root = document.getElementById('orbs');
  if (!root) return;
  const orbs = [...root.querySelectorAll('.orb')], ds = [...root.querySelectorAll('.od')];
  const hoverable = window.matchMedia('(hover: hover)').matches;
  const labels = [...root.querySelectorAll('.orb-label')];
  let cur = 0;
  const show = (n) => {
    if (n === cur) return;
    orbs.forEach((o, i) => { o.classList.toggle('is-active', i === n); o.setAttribute('aria-pressed', String(i === n)); });
    labels.forEach((l, i) => l.classList.toggle('is-active', i === n));
    ds.forEach((d, i) => { d.hidden = i !== n; d.classList.toggle('is-active', i === n); });
    cur = n;
  };
  orbs.forEach((o, i) => {
    o.addEventListener('click', () => { show(i); });
    if (hoverable) o.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { show(i); } });
    o.addEventListener('focus', () => { show(i); });
  });
  labels.forEach((l, i) => {
    l.addEventListener('click', () => { show(i); });
    if (hoverable) l.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { show(i); } });
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { root.classList.add('is-in'); io.disconnect(); } }), { threshold: .35 });
    io.observe(root);
  } else root.classList.add('is-in');
})();

/* v3.50 感受 × 驗證 */
(() => {
  const feel = document.querySelector('.sm-feel');
  if (!feel) return;
  const reduceM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const center = (chip) => {
    const row = chip.parentElement;
    if (row.scrollWidth <= row.clientWidth + 2) return;
    row.scrollTo({ left: Math.max(0, chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2), behavior: reduceM ? 'auto' : 'smooth' });
  };
  const setSel = (chips, chip) => chips.forEach((c) => { const on = c === chip; c.classList.toggle('is-active', on); c.setAttribute('aria-selected', String(on)); c.tabIndex = on ? 0 : -1; });
  const fChips = [...feel.querySelectorAll('.sm-chip')];
  const imgA = document.getElementById('sm-img-a'), imgB = document.getElementById('sm-img-b');
  const tag = document.getElementById('sm-tag'), copy = document.getElementById('sm-copy');
  fChips.forEach((c) => { [c.dataset.imgA, c.dataset.imgB].forEach((u) => { if (u) { const im = new Image(); im.src = u; } }); });
  const showFeel = (chip) => {
    if (chip.classList.contains('is-active')) return;
    setSel(fChips, chip); center(chip);
    feel.classList.add('is-swapping');
    setTimeout(() => {
      imgA.src = chip.dataset.imgA; imgA.alt = chip.dataset.altA || '';
      if (imgB && chip.dataset.imgB) { imgB.src = chip.dataset.imgB; imgB.alt = chip.dataset.altB || ''; }
      tag.textContent = chip.dataset.tag; copy.textContent = chip.dataset.copy;
      feel.classList.remove('is-swapping');
    }, 180);
  };
  const fact = document.querySelector('.sm-fact');
  const sChips = [...fact.querySelectorAll('.sm-chip')];
  const showFact = (chip) => {
    setSel(sChips, chip); center(chip);
    fact.querySelectorAll('.sm-panel').forEach((p) => { const on = p.id === chip.getAttribute('aria-controls'); p.classList.toggle('is-active', on); p.hidden = !on; });
  };
  [[fChips, showFeel], [sChips, showFact]].forEach(([chips, fn]) => chips.forEach((c, i) => {
    c.tabIndex = c.classList.contains('is-active') ? 0 : -1;
    c.addEventListener('click', () => fn(c));
    c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') fn(c); });
    c.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return; e.preventDefault();
      const n = chips[(i + d + chips.length) % chips.length]; fn(n); n.focus();
    });
  }));
  const st = document.getElementById('sense-method');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { st.classList.add('is-in'); io.disconnect(); } }), { threshold: 0.15 });
    io.observe(st);
  } else st.classList.add('is-in');
})();
