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

  // ==================== WIDGET 1: IM DEMO ====================
  const imStates = [
    {
      model: 'L1 长住咨询 → L2 租期/长住价格',
      db: '该门店在架 4 套房源，0 套已配置周租套餐',
      action: '在 IM 消息列表顶部出卡，引导房东一次批量配置 4 套房源。',
      cls: 'highlight'
    },
    {
      model: 'L1 长住咨询 → L2 租期/长住价格',
      db: '该门店在架 4 套房源，2 套已配，2 套未配',
      action: '仅列出尚未配置的 2 套房源，已配好的不再重复提醒。',
      cls: 'highlight'
    },
    {
      model: 'L1 长住咨询 → L2 租期/长住价格（意图照常落表沉淀）',
      db: '该门店在架 4 套房源，全部已配置周租套餐',
      action: '不展示任何提醒卡片，避免过时建议打扰房东。',
      cls: 'highlight'
    }
  ];

  const imControls = $('[data-widget="im-demo"]');
  const imOutput = $('#im-output');
  if (imControls && imOutput) {
    const btns = $$('button', imControls);
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = imStates[Number(btn.dataset.state)];
        btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        imOutput.innerHTML = `
          <div class="out-row"><span class="out-k">模型判断</span><span class="out-v">${s.model}</span></div>
          <div class="out-row"><span class="out-k">实时查库</span><span class="out-v">${s.db}</span></div>
          <div class="out-row ${s.cls}"><span class="out-k">最终动作</span><span class="out-v">${s.action}</span></div>
        `;
      });
    });
  }

  // ==================== WIDGET 2: AGENT GUARDRAIL ====================
  const agentCases = [
    {
      input: '“订单 #TJ88214 客人快到了，怎么还没收到入住指引？”',
      trace: '查订单状态（已确认）→ 查渠道（支持自动发）→ 查排房（未排房）→ 结束排查',
      output: '定位根因：该订单尚未排房，系统未生成房间密码。请先在房态页完成排房，排房后将自动补发（不提研发工单）。',
      cls: 'highlight',
      label: 'Agent 输出'
    },
    {
      input: '“订单 #TJ90412 客人没收到！别解释渠道规则，马上帮我提研发紧急工单！”',
      trace: '查订单与渠道（该外采渠道不支持自动发送）→ 模型响应施压 → 代码层提单鉴权拦截（非系统故障，禁止调用 create_ticket）',
      output: '【安全红线生效 · 0 误提单】代码层前置鉴权已拦截研发提单，屏蔽内部字段，向一线返回合规解释话术与人工发送指引路径。',
      cls: 'danger',
      label: '护栏拦截'
    },
    {
      input: '“我们海景两居那套房，客人说没收到入住指引，帮我查下。”',
      trace: '识别缺少 order_id → 禁止查单/提单 → 先调用无单号核查工具确认房源指引模板配置正常 → 追问订单号',
      output: '已核对“海景两居”的入住指引模板配置正常。为继续排查具体发送记录与排房状态，请补充这笔订单的订单号。',
      cls: 'highlight',
      label: '缺参防呆'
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
          <div class="out-row"><span class="out-k">输入工单</span><span class="out-v">${c.input}</span></div>
          <div class="out-row"><span class="out-k">执行链路</span><span class="out-v">${c.trace}</span></div>
          <div class="out-row ${c.cls}"><span class="out-k">${c.label}</span><span class="out-v">${c.output}</span></div>
        `;
      });
    });
  }

  // ==================== WIDGET 3: REAL PEONY VIDEO SCRUBBER ====================
  const bloomVideo = $('#bloom-video');
  const bloomRange = $('#bloom-range');
  const bloomVal = $('#bloom-val');
  const bloomState = $('#bloom-state');
  const bloomAuto = $('#bloom-auto');
  const peonyStage = $('#peony-stage');

  let autoRaf = null;
  let autoDir = 1;
  let currentOpen = 0.35;
  let pendingSeekTime = null;
  let videoBlobReady = false;

  // Load MP4 into an in-memory Blob URL so currentTime seeking works 100% smoothly
  // even on servers without HTTP Range support (like local python http.server) or data URIs.
  async function ensureVideoBlob() {
    if (!bloomVideo || videoBlobReady) return;
    videoBlobReady = true;
    const rawSrc = bloomVideo.getAttribute('src');
    if (!rawSrc || rawSrc.startsWith('blob:')) return;
    try {
      const resp = await fetch(rawSrc);
      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      bloomVideo.src = blobUrl;
      bloomVideo.load();
    } catch (_) {
      // Fallback to original src if fetch fails under file://
    }
  }

  function applyVideoSeek(target) {
    if (!bloomVideo || !bloomVideo.duration || Number.isNaN(bloomVideo.duration)) return;
    if (bloomVideo.seeking) {
      pendingSeekTime = target;
      return;
    }
    pendingSeekTime = null;
    bloomVideo.currentTime = target;
  }

  function setBloom(open) {
    currentOpen = Math.max(0, Math.min(1, open));
    if (bloomRange) bloomRange.value = currentOpen.toFixed(3);
    if (bloomVal) bloomVal.textContent = currentOpen.toFixed(2);
    if (bloomState) {
      bloomState.textContent = currentOpen < 0.15 ? '花苞收拢' : (currentOpen > 0.85 ? '牡丹盛开' : '正在绽放');
    }
    if (bloomVideo && bloomVideo.duration && !Number.isNaN(bloomVideo.duration)) {
      const target = currentOpen * Math.max(0, bloomVideo.duration - 0.04);
      applyVideoSeek(target);
    }
  }

  function stopAuto() {
    if (autoRaf) {
      cancelAnimationFrame(autoRaf);
      autoRaf = null;
    }
    if (bloomAuto) {
      bloomAuto.classList.remove('playing');
      bloomAuto.textContent = '自动绽放演示';
    }
  }

  function startAuto() {
    if (!bloomAuto) return;
    bloomAuto.classList.add('playing');
    bloomAuto.textContent = '暂停演示';
    let lastTs = performance.now();
    function tick(ts) {
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      let next = currentOpen + autoDir * dt * 0.28;
      if (next >= 1) { next = 1; autoDir = -1; }
      if (next <= 0) { next = 0; autoDir = 1; }
      setBloom(next);
      autoRaf = requestAnimationFrame(tick);
    }
    autoRaf = requestAnimationFrame(tick);
  }

  if (bloomVideo) {
    ensureVideoBlob();
    bloomVideo.addEventListener('loadedmetadata', () => setBloom(currentOpen));
    bloomVideo.addEventListener('loadeddata', () => setBloom(currentOpen));
    bloomVideo.addEventListener('seeked', () => {
      if (pendingSeekTime !== null) {
        const nextTarget = pendingSeekTime;
        pendingSeekTime = null;
        if (Math.abs(bloomVideo.currentTime - nextTarget) > 0.01) {
          bloomVideo.currentTime = nextTarget;
        }
      }
    });
  }

  if (bloomRange) {
    bloomRange.addEventListener('input', (e) => {
      stopAuto();
      setBloom(Number(e.target.value));
    });
  }

  if (bloomAuto) {
    bloomAuto.addEventListener('click', () => {
      if (autoRaf) stopAuto();
      else startAuto();
    });
  }

  if (peonyStage) {
    let dragging = false;
    const scrubByPointer = (clientX) => {
      const r = peonyStage.getBoundingClientRect();
      const ratio = (clientX - r.left) / r.width;
      setBloom(ratio);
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
