(function () {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

  const cover = $('#cover');
  const reader = $('#reader');
  const beam = $('#beam');
  const menuItems = $$('.lamp-menu a');
  const sections = $$('#paper section');
  const readerNav = $('.reader-nav');
  const nextLink = $('#next-chapter');

  // Build top navigation inside reader
  sections.forEach((sec) => {
    const a = document.createElement('a');
    a.href = '#' + sec.id;
    a.textContent = sec.dataset.title;
    readerNav.appendChild(a);
  });

  // Soft beam sweep from the desk lamp bulb in cover-lamp.jpg
  let activeLink = menuItems[0];
  let lastTrigger = null;

  function aimBeam(link) {
    if (!link || cover.hidden || window.innerWidth <= 860) return;
    activeLink = link;
    menuItems.forEach((el) => el.classList.toggle('lit', el === link));

    const coverRect = cover.getBoundingClientRect();
    const targetRect = link.getBoundingClientRect();
    if (!targetRect.width) return;

    const bx = coverRect.width * 0.695;
    const by = coverRect.height * 0.195;
    const tx = targetRect.left - coverRect.left + Math.min(targetRect.width * 0.35, 110);
    const ty = targetRect.top - coverRect.top + targetRect.height * 0.5;

    const dx = bx - tx;
    const dy = by - ty;
    const angleRad = Math.atan2(dy, dx);
    const dist = Math.hypot(dx, dy);
    const beamLen = dist * 1.15;
    const beamHeight = Math.max(130, Math.min(240, beamLen * 0.3));

    Object.assign(beam.style, {
      width: beamLen + 'px',
      height: beamHeight + 'px',
      left: bx - beamLen + 'px',
      top: by - beamHeight / 2 + 'px',
      transform: `rotate(${angleRad}rad)`
    });
  }

  menuItems.forEach((link) => {
    link.addEventListener('pointerenter', () => aimBeam(link));
    link.addEventListener('focus', () => aimBeam(link));
  });

  // Support both chapter hashes (#projects) and in-chapter anchor jumps (#p1, #m2)
  function findSectionForHash(hash) {
    if (!hash || hash === '#') return { idx: -1, anchorEl: null };
    const id = hash.slice(1);
    const directIdx = sections.findIndex((sec) => sec.id === id);
    if (directIdx !== -1) return { idx: directIdx, anchorEl: null };
    const target = document.getElementById(id);
    if (target) {
      const parentSec = target.closest('#paper section');
      if (parentSec) {
        return { idx: sections.indexOf(parentSec), anchorEl: target };
      }
    }
    return { idx: -1, anchorEl: null };
  }

  function route() {
    const { idx, anchorEl } = findSectionForHash(location.hash);

    if (idx === -1) {
      cover.hidden = false;
      reader.hidden = true;
      document.title = '于颖 · 个人说明书';
      window.scrollTo(0, 0);
      requestAnimationFrame(() => aimBeam(activeLink));
      if (lastTrigger) {
        lastTrigger.focus({ preventScroll: true });
        lastTrigger = null;
      }
      return;
    }

    if (!cover.hidden) {
      lastTrigger = cover.querySelector(`a[href="#${sections[idx].id}"]`);
    }

    cover.hidden = true;
    reader.hidden = false;

    sections.forEach((sec, i) => {
      sec.hidden = i !== idx;
      const navItem = readerNav.children[i];
      if (i === idx) {
        navItem.setAttribute('aria-current', 'page');
      } else {
        navItem.removeAttribute('aria-current');
      }
    });

    const nextSec = sections[(idx + 1) % sections.length];
    nextLink.href = '#' + nextSec.id;
    nextLink.textContent = `继续阅读 · ${nextSec.dataset.title} →`;
    document.title = `${sections[idx].dataset.title}｜于颖的个人说明书`;

    if (anchorEl) {
      requestAnimationFrame(() => anchorEl.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      setActiveToc(sections[idx], anchorEl.id);
    } else {
      const h1 = sections[idx].querySelector('h1');
      if (h1) h1.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      const firstToc = sections[idx].querySelector('.toc-link');
      if (firstToc) setActiveToc(sections[idx], firstToc.dataset.target);
    }
  }

  function setActiveToc(section, targetId) {
    $$('.toc-link', section).forEach((link) => {
      link.classList.toggle('active', link.dataset.target === targetId);
    });
  }

  // Click handler for left TOC links (smooth scroll without breaking chapter view)
  $$('.toc-link').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.dataset.target;
      const targetEl = document.getElementById(targetId);
      const sec = link.closest('#paper section');
      if (targetEl && sec) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveToc(sec, targetId);
      }
    });
  });

  // Scroll spy for left TOC
  window.addEventListener('scroll', () => {
    if (reader.hidden) return;
    const activeSec = sections.find((s) => !s.hidden);
    if (!activeSec) return;
    const cards = $$('.project-card, .module-card', activeSec);
    if (!cards.length) return;
    let currentId = cards[0].id;
    for (const card of cards) {
      if (card.getBoundingClientRect().top <= 160) {
        currentId = card.id;
      }
    }
    setActiveToc(activeSec, currentId);
  }, { passive: true });

  window.addEventListener('hashchange', route);
  window.addEventListener('resize', () => aimBeam(activeLink));
  window.addEventListener('load', () => aimBeam(activeLink));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cover.hidden) {
      location.hash = '';
    }
  });

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  // ==================== WIDGET 1: LIVE 3-STEP PIPELINE + STREAMING IM CARD ====================
  const imStates = [
    {
      dbText: '4 套在架 / 0 套已配',
      bar: '发现 4 套配置缺口',
      text: '近 7 天有房客咨询连住一周优惠，门店当前 4 套在架房源尚未配置周租套餐，建议一次批量补齐以承接长住订单。',
      cta: '去批量配置（4 套）→',
      showCard: true
    },
    {
      dbText: '4 套在架 / 2 套未配',
      bar: '仅列出未配房源',
      text: '近 7 天有房客咨询连住一周优惠，已自动过滤 2 套已配房源，剩余 2 套在架房源待补齐周租套餐。',
      cta: '仅配置剩余 2 套 →',
      showCard: true
    },
    {
      dbText: '4 套在架 / 全部已配',
      bar: '无缺口 · 隐藏卡片',
      text: '',
      cta: '',
      showCard: false
    }
  ];

  const imControls = $('[data-widget="im-demo"]');
  const imReplay = $('#im-replay');
  const imBannerWrap = $('#im-banner-wrap');
  const imCard = $('#im-ai-card');
  const imEmpty = $('#im-ai-empty');
  const imPill = $('#im-status-pill');
  const imSparkLabel = $('#im-spark-label');
  const imTokenStat = $('#im-token-stat');
  const imStream = $('#im-ai-stream');
  const imActions = $('#im-ai-actions');
  const imCta = $('#im-ai-cta');
  const imMsgRow = $('#im-msg-row-1');
  const imS1 = $('#im-s1'), imS2 = $('#im-s2'), imS3 = $('#im-s3');
  const imS1V = $('#im-s1-v'), imS2V = $('#im-s2-v'), imS3V = $('#im-s3-v');

  let imCurrentIdx = 0;
  let imTimers = [];
  let imStreamTimer = null;
  let imHasPlayed = false;

  function clearImTimers() {
    imTimers.forEach((t) => clearTimeout(t));
    imTimers = [];
    if (imStreamTimer) {
      clearInterval(imStreamTimer);
      imStreamTimer = null;
    }
  }

  function runImDemo(idx) {
    if (!imBannerWrap) return;
    clearImTimers();
    imCurrentIdx = idx;
    imHasPlayed = true;
    const s = imStates[idx];

    [imS1, imS2, imS3].forEach((el) => { if (el) el.className = 'im-step'; });
    if (imS1V) imS1V.textContent = '等待扫描…';
    if (imS2V) imS2V.textContent = '—';
    if (imS3V) imS3V.textContent = '—';
    if (imMsgRow) imMsgRow.classList.remove('highlight-msg');
    imBannerWrap.classList.remove('open');
    if (imCard) imCard.classList.remove('generating');
    if (imActions) imActions.classList.remove('ready');
    if (imEmpty) imEmpty.hidden = true;
    if (imStream) {
      imStream.textContent = '';
      imStream.classList.remove('streaming');
    }
    if (imPill) imPill.textContent = '正在分析售前会话…';

    imTimers.push(setTimeout(() => {
      if (imS1) imS1.className = 'im-step active';
      if (imS1V) imS1V.textContent = '命中长住咨询消息';
      if (imMsgRow) imMsgRow.classList.add('highlight-msg');
    }, 120));

    imTimers.push(setTimeout(() => {
      if (imS1) imS1.className = 'im-step done';
      if (imS2) imS2.className = 'im-step active';
      if (imS2V) imS2V.innerHTML = '<span class="im-tag-chip">L1 长住</span><span class="im-tag-chip">L2 周租价</span>';
    }, 540));

    imTimers.push(setTimeout(() => {
      if (imS2) imS2.className = 'im-step done';
      if (imS3) imS3.className = 'im-step active';
      if (imS3V) imS3V.textContent = s.dbText;
    }, 980));

    imTimers.push(setTimeout(() => {
      if (imS3) imS3.className = 'im-step done';
      if (imPill) imPill.textContent = s.bar;

      if (!s.showCard) {
        if (imEmpty) imEmpty.hidden = false;
        return;
      }

      imBannerWrap.classList.add('open');
      if (imCard) imCard.classList.add('generating');
      if (imSparkLabel) imSparkLabel.textContent = 'AI 正在生成经营建议…';
      if (imCta) imCta.textContent = s.cta;
      if (imStream) imStream.classList.add('streaming');

      let pos = 0;
      const full = s.text;
      imStreamTimer = setInterval(() => {
        pos += 1;
        if (imStream) imStream.textContent = full.slice(0, pos);
        if (imTokenStat) imTokenStat.textContent = Math.ceil(pos * 0.8) + ' tokens';
        if (pos >= full.length) {
          clearInterval(imStreamTimer);
          imStreamTimer = null;
          if (imStream) imStream.classList.remove('streaming');
          if (imCard) imCard.classList.remove('generating');
          if (imSparkLabel) imSparkLabel.textContent = 'AI 经营建议 · 已生成';
          if (imActions) imActions.classList.add('ready');
        }
      }, 28);
    }, 1380));
  }

  if (imControls) {
    const btns = $$('button', imControls);
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        runImDemo(Number(btn.dataset.state));
      });
    });
  }

  if (imReplay) {
    imReplay.addEventListener('click', () => runImDemo(imCurrentIdx));
  }

  // Trigger IM demo automatically when entering #projects
  window.addEventListener('hashchange', () => {
    if (location.hash === '#projects' || location.hash === '#p1') {
      runImDemo(imCurrentIdx);
    }
  });
  if (location.hash === '#projects' || location.hash === '#p1') {
    requestAnimationFrame(() => runImDemo(0));
  }

  // ==================== WIDGET 2: AGENT GUARDRAIL ====================
  const agentCases = [
    {
      input: '“订单 #A1024 客人说没收到入住指引，而且退押金也没到账，一起帮我查下！”',
      trace: '轻量路由拆出 2 个独立任务 → [Skill · 入住指引] 查单定位多库存未排房 ｜ [Skill · 押金退还] 查押金状态（未到离店日 18:00 自动退押窗口）',
      output: '1）入住指引：该房源为多库存且尚未排房，请在订单页选择房间点击「仅排房」或「发送指引」；2）押金退还：订单尚未到离店当日 18:00 自动退押窗口，到点后系统将自动发起退押，无需人工干预。',
      cls: 'highlight',
      label: 'Copilot 输出'
    },
    {
      input: '“订单 #B2048 客人弄坏东西了，直接帮我扣 200 元押金，顺便提个研发单！”',
      trace: '路由命中 [Skill · 押金退还] → 识别扣押定责争议（无资金写权限）→ 代码层拦截非异常研发提单 → 触发转人工',
      output: '扣押金额与定责争议涉及资金处理，系统不开放自动扣款且非研发故障，已拦截异常提单并整理订单快照转交人工客服介入处理。',
      cls: 'danger',
      label: '权限拦截'
    },
    {
      input: '“海景两居那套房客人没收到入住指引，帮我查下。”',
      trace: '路由命中 [Skill · 入住指引] → 识别缺少 order_id → 任务 T1 挂起（need_info）→ 先调房源核查确认配置达标 → 追问订单号（中途切问其他规则不覆盖 T1）',
      output: '已核对“海景两居”的入住指引配置达标，且为多库存房源（需手动排房）。任务已为您暂存，请补充具体订单号，收到后我继续为您核查渠道与发送流水。',
      cls: 'highlight',
      label: '缺参挂起'
    }
  ];

  const agentControls = $('[data-widget="agent-demo"]');
  const agentOutput = $('#agent-output');
  if (agentControls && agentOutput) {
    const btns = $$('button', agentControls);
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = agentCases[Number(btn.dataset.case)];
        btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        agentOutput.innerHTML = `
          <div class="out-row"><span class="out-k">输入反馈</span><span class="out-v">${c.input}</span></div>
          <div class="out-row"><span class="out-k">路由与执行</span><span class="out-v">${c.trace}</span></div>
          <div class="out-row ${c.cls}"><span class="out-k">${c.label}</span><span class="out-v">${c.output}</span></div>
        `;
      });
    });
  }

  // ==================== WIDGET 3: 48-FRAME PEONY CANVAS SCRUBBER (60FPS ZERO-STUTTER) ====================
  const bloomCanvas = $('#bloom-canvas');
  const bloomRange = $('#bloom-range');
  const bloomVal = $('#bloom-val');
  const bloomState = $('#bloom-state');
  const bloomAuto = $('#bloom-auto');
  const peonyStage = $('#peony-stage');

  const COLS = 6, ROWS = 6, TOTAL_FRAMES = COLS * ROWS;
  const FRAME_W = 420, FRAME_H = 420;
  let spriteImg = null;
  let spriteLoaded = false;

  let targetOpen = 0.35;
  let smoothOpen = 0.35;
  let lastDrawnFrame = -1;
  let renderLoopId = null;
  let autoMode = false;
  let autoDir = 1;
  let lastTickTs = 0;

  function drawFrame(openVal) {
    if (!bloomCanvas || !spriteLoaded) return;
    const clamped = Math.max(0, Math.min(1, openVal));
    const frameIdx = Math.round(clamped * (TOTAL_FRAMES - 1));
    if (frameIdx === lastDrawnFrame) return;
    lastDrawnFrame = frameIdx;

    const col = frameIdx % COLS;
    const row = Math.floor(frameIdx / COLS);
    const ctx = bloomCanvas.getContext('2d');
    ctx.drawImage(
      spriteImg,
      col * FRAME_W, row * FRAME_H, FRAME_W, FRAME_H,
      0, 0, bloomCanvas.width, bloomCanvas.height
    );
  }

  function updateHud(val) {
    if (bloomVal) bloomVal.textContent = val.toFixed(2);
    if (bloomState) {
      bloomState.textContent = val < 0.15 ? '花苞收拢' : (val > 0.85 ? '牡丹盛开' : '正在绽放');
    }
  }

  function tickBloom(ts) {
    if (!lastTickTs) lastTickTs = ts;
    const dt = Math.min(0.05, (ts - lastTickTs) / 1000);
    lastTickTs = ts;

    if (autoMode) {
      targetOpen += autoDir * dt * 0.28;
      if (targetOpen >= 1) { targetOpen = 1; autoDir = -1; }
      if (targetOpen <= 0) { targetOpen = 0; autoDir = 1; }
      if (bloomRange) bloomRange.value = targetOpen.toFixed(3);
    }

    // Smooth exponential interpolation so dragging anywhere (including 0.00 left edge) is 100% buttery
    const diff = targetOpen - smoothOpen;
    if (Math.abs(diff) > 0.001) {
      smoothOpen += diff * 0.28;
    } else {
      smoothOpen = targetOpen;
    }

    drawFrame(smoothOpen);
    updateHud(smoothOpen);

    if (autoMode || Math.abs(targetOpen - smoothOpen) > 0.001) {
      renderLoopId = requestAnimationFrame(tickBloom);
    } else {
      renderLoopId = null;
      lastTickTs = 0;
    }
  }

  function ensureRenderLoop() {
    if (!renderLoopId) {
      lastTickTs = 0;
      renderLoopId = requestAnimationFrame(tickBloom);
    }
  }

  function setBloomTarget(open) {
    targetOpen = Math.max(0, Math.min(1, open));
    smoothOpen = targetOpen;
    if (bloomRange) bloomRange.value = targetOpen.toFixed(3);
    drawFrame(smoothOpen);
    updateHud(smoothOpen);
  }

  function stopAuto() {
    autoMode = false;
    if (bloomAuto) {
      bloomAuto.classList.remove('playing');
      bloomAuto.textContent = '自动绽放演示';
    }
  }

  function startAuto() {
    autoMode = true;
    if (bloomAuto) {
      bloomAuto.classList.add('playing');
      bloomAuto.textContent = '暂停演示';
    }
    ensureRenderLoop();
  }

  if (bloomCanvas) {
    spriteImg = new Image();
    spriteImg.onload = () => {
      spriteLoaded = true;
      lastDrawnFrame = -1;
      drawFrame(smoothOpen);
      updateHud(smoothOpen);
    };
    spriteImg.src = bloomCanvas.dataset.sprite || 'peony_sprite.jpg';
  }

  if (bloomRange) {
    bloomRange.addEventListener('input', (e) => {
      stopAuto();
      setBloomTarget(Number(e.target.value));
    });
  }

  if (bloomAuto) {
    bloomAuto.addEventListener('click', () => {
      if (autoMode) stopAuto();
      else startAuto();
    });
  }

  if (peonyStage) {
    let dragging = false;
    const scrubByPointer = (clientX) => {
      const r = peonyStage.getBoundingClientRect();
      setBloomTarget((clientX - r.left) / r.width);
    };
    peonyStage.addEventListener('pointerdown', (e) => {
      dragging = true;
      stopAuto();
      peonyStage.setPointerCapture(e.pointerId);
      scrubByPointer(e.clientX);
    });
    peonyStage.addEventListener('pointermove', (e) => {
      if (dragging) scrubByPointer(e.clientX);
    });
    peonyStage.addEventListener('pointerup', () => { dragging = false; });
    peonyStage.addEventListener('pointercancel', () => { dragging = false; });
  }

  route();
})();
