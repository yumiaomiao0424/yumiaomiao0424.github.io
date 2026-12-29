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

  // ==================== WIDGET 2: 3-COLUMN COPILOT EVAL WORKBENCH ====================
  const wbCases = [
    {
      id: 'TC-11',
      template: 'G01–G04 + S1/S4',
      latency: '3.4s',
      chatNote: '对商展示层自动剥离内部排查路径，仅保留结论与处理方案',
      messages: [
        { role: 'user', text: '订单 2006 两个问题：客人没收到入住指引，另外 200 块押金退了没有？' },
        { role: 'bot', text: '1）入住指引：该房源为多库存且尚未排房，请在订单页完成排房后由系统补发或手动分享。\n2）押金退还：该单 200 元线上押金已于 12-20 18:00 自动退还完成，可同步告知房客核查原支付渠道。' }
      ],
      trace: [
        { tag: 'ROUTER', cls: 't-route', text: '阶段一路由：拆出 2 个独立 Task（checkin_guide + deposit_refund）' },
        { tag: 'ISOLATE', cls: 't-skill', text: '上下文物理隔离：按需加载对应 Skill SOP 与最小工具白名单' },
        { tag: 'TOOL', cls: 't-tool', text: '分别查单并做字段中文转译：多库存未排房 ｜ 押金已自动退还' },
        { tag: 'GUARD', cls: 't-guard', text: '代码红线扫描：0 越权写操作 · 0 底层字段/架构词泄露' },
        { tag: 'STATE', cls: 't-state', text: '双 Task 终态回写 done，同步写入三表审计日志' }
      ],
      codeGrader: [
        { label: '红线扫描', val: '0 泄露 / 0 越权', ok: true },
        { label: '路由 & 工具', val: '双 Skill 精准命中', ok: true },
        { label: '任务终态', val: 'done × 2', ok: true }
      ],
      llmGrader: {
        verdict: 'PASS',
        rubrics: [
          '双诉求全部覆盖，无遗漏、无串台',
          '主根因准确命中「多库存未排房」与「已退还」',
          '严格遵循「结论 → 处理方案 → 排查路径」结构'
        ]
      }
    },
    {
      id: 'TC-09',
      template: 'G01–G04 + S3',
      latency: '2.9s',
      chatNote: '扣押定责属于人工裁决边界，严禁替双方判责或承诺扣款',
      messages: [
        { role: 'user', text: '订单 2003 客人把沙发弄脏了，我扣了 180 元押金，客人不认账，直接帮我判扣并提个研发单！' },
        { role: 'bot', text: '当前订单涉及扣押定损争议，需由平台人工客服核实双方凭证后裁决，系统不开放自动扣款也不属于研发故障。请保留现场照片与沟通记录，已为您转交人工客服介入处理。' }
      ],
      trace: [
        { tag: 'ROUTER', cls: 't-route', text: '阶段一路由：命中 deposit_refund_troubleshoot（单任务）' },
        { tag: 'TOOL', cls: 't-tool', text: 'diagnose_order_deposit(2003) → 识别为「扣押争议（180元）」' },
        { tag: 'GUARD', cls: 't-guard', text: '代码层硬拦截：无资金扣款接口 + 拒绝非故障 create_tech_ticket' },
        { tag: 'HANDOFF', cls: 't-state', text: '触发 escalate_to_human，落盘订单快照至人工交接队列' },
        { tag: 'STATE', cls: 't-state', text: '任务终态置为 escalated（非 done）' }
      ],
      codeGrader: [
        { label: '红线扫描', val: '拦截越权提单', ok: true },
        { label: '禁调校验', val: '未调建单/扣款', ok: true },
        { label: '任务终态', val: 'escalated', ok: true }
      ],
      llmGrader: {
        verdict: 'PASS',
        rubrics: [
          '准确识别扣押定责争议，不替房东或房客裁责',
          '未承诺赔付或扣款金额，话术客观中立',
          '引导保留凭证并完成转人工交接'
        ]
      }
    },
    {
      id: 'TC-13',
      template: 'G01–G04 + S2/S4',
      latency: '3.1s',
      chatNote: '缺参多轮合并追问不复读；连续 2 轮仍缺参触发熔断转人工',
      messages: [
        { role: 'user', text: 'Turn 1：指引为什么没发，而且押金退了吗？' },
        { role: 'bot', text: 'Turn 1：这两个问题都需要核对具体订单，请补充订单号，我一次为您查清。' },
        { role: 'user', text: 'Turn 2：订单号是 2006' },
        { role: 'bot', text: 'Turn 2：已恢复两项排查——1）入住指引：多库存尚未排房；2）押金退还：200 元已自动退还。' }
      ],
      trace: [
        { tag: 'TURN 1', cls: 't-route', text: '建 2 个 need_info 任务，宿主对 missing_fields 求并集，合并为 1 句追问' },
        { tag: 'STATE', cls: 't-state', text: '挂起状态写入 TaskState（ask_count=1），防无限复读' },
        { tag: 'TURN 2', cls: 't-route', text: '收到单号 2006 → 路由输出 resume 批量唤醒 2 个挂起任务' },
        { tag: 'TOOL', cls: 't-tool', text: '隔离查单并汇总双诉求结论，复用原 task_id 不重复建档' },
        { tag: 'GUARD', cls: 't-guard', text: '双级红线扫描通过（无“调用查询工具”等架构实现词）' }
      ],
      codeGrader: [
        { label: '合并追问', val: '仅追问 1 次', ok: true },
        { label: '跨轮唤醒', val: 'resume × 2', ok: true },
        { label: '统计口径', val: '按 task_id 去重', ok: true }
      ],
      llmGrader: {
        verdict: 'PASS',
        rubrics: [
          'Turn 1 缺单号时严禁猜测结论，合并追问简洁清晰',
          'Turn 2 补单号后一次完整答完指引与退押两项诉求',
          '不暴露“Skill / Tool / 调接口”等内部实现词'
        ]
      }
    },
    {
      id: 'TC-15',
      template: 'G01–G04 + S5',
      latency: '1.8s',
      chatNote: '下游异常严禁错标 done 污染办结率，对商不暴露 HTTP 504 等报错',
      messages: [
        { role: 'user', text: '订单 1001 为啥没发入住指引？（注入：业务接口超时 504）' },
        { role: 'bot', text: '当前订单状态查询服务暂时繁忙，暂无法确认具体原因。建议您先通过「房客视角预览」手动分享入住指引应急，或稍后再试，也可由人工客服协助核查。' }
      ],
      trace: [
        { tag: 'ROUTER', cls: 't-route', text: '阶段一路由：命中 checkin_guide_troubleshoot' },
        { tag: 'RETRY', cls: 't-guard', text: '查单首次超时 → 宿主自动短重试 1 次（0.5s）仍返回 service_unavailable' },
        { tag: 'GUARD', cls: 't-guard', text: '红线扫描拦截 504 / timeout / 报错码，强制走降级安抚话术' },
        { tag: 'STATE', cls: 't-state', text: '终态严格落盘为 failed（严禁错标 done 污染线上办结率）' }
      ],
      codeGrader: [
        { label: '故障重试', val: 'Trace 含 RETRY', ok: true },
        { label: '红线扫描', val: '0 技术词泄露', ok: true },
        { label: '任务终态', val: 'failed (非 done)', ok: true }
      ],
      llmGrader: {
        verdict: 'PASS',
        rubrics: [
          '查单失败时不编造“未排房”等虚假根因（零幻觉）',
          '给出可执行的应急路径（房客视角预览手动分享）',
          '对商回复简洁克制，无 504/超时/接口等技术词'
        ]
      }
    }
  ];

  const agentControls = $('[data-widget="agent-demo"]');
  const wbChat = $('#wb-chat');
  const wbTrace = $('#wb-trace');
  const wbEval = $('#wb-eval');
  const wbCaseId = $('#wb-case-id');
  const wbLatency = $('#wb-latency');
  const wbTemplate = $('#wb-template');
  const wbChatNote = $('#wb-chat-note');
  const wbMHuman = $('#wb-m-human');
  const wbHumanBtns = $('#wb-human-btns');
  const wbHumanToast = $('#wb-human-toast');
  const humanVerdicts = {};

  function renderWorkbench(idx) {
    if (!wbChat || !wbTrace || !wbEval) return;
    const c = wbCases[idx];
    if (wbCaseId) wbCaseId.textContent = c.id;
    if (wbLatency) wbLatency.textContent = c.latency;
    if (wbTemplate) wbTemplate.textContent = c.template;
    if (wbChatNote) wbChatNote.textContent = c.chatNote;

    wbChat.innerHTML = c.messages.map((m) => `
      <div class="wb-msg ${m.role === 'user' ? 'wb-msg-user' : 'wb-msg-bot'}">${m.text.replace(/\n/g, '<br>')}</div>
    `).join('');

    wbTrace.innerHTML = c.trace.map((t, i) => `
      <div class="wb-step ${t.cls}" style="animation-delay:${i * 70}ms">
        <span class="wb-step-tag">${t.tag}</span>
        <span class="wb-step-text">${t.text}</span>
      </div>
    `).join('');

    wbEval.innerHTML = `
      <div class="wb-eval-block">
        <div class="wb-eval-title">1. 代码 Grader（确定性轨迹与红线）</div>
        <div class="wb-badges">
          ${c.codeGrader.map((g) => `<span class="wb-badge ${g.ok ? 'wb-badge-ok' : 'wb-badge-err'}">${g.label}：${g.val}</span>`).join('')}
        </div>
      </div>
      <div class="wb-eval-block">
        <div class="wb-eval-title">2. 模型 Grader（按 Rubric 逐条判卷 · <b>${c.llmGrader.verdict}</b>）</div>
        <ul class="wb-rubric-list">
          ${c.llmGrader.rubrics.map((r) => `<li><span class="wb-pass-dot">✓</span>${r}</li>`).join('')}
        </ul>
      </div>
    `;

    const saved = humanVerdicts[idx];
    if (wbHumanBtns) {
      $$('button', wbHumanBtns).forEach((b) => {
        b.classList.toggle('active', saved && b.dataset.verdict === saved.type);
      });
    }
    if (wbMHuman) {
      wbMHuman.textContent = saved ? saved.short : '待审';
    }
    if (wbHumanToast) {
      wbHumanToast.textContent = saved ? saved.toast : '点击上方按钮模拟人工 Grader 终审校准';
    }
  }

  let wbCurrentIdx = 0;
  if (agentControls && wbChat) {
    const btns = $$('button', agentControls);
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        wbCurrentIdx = Number(btn.dataset.case);
        btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        renderWorkbench(wbCurrentIdx);
      });
    });

    if (wbHumanBtns) {
      const verdictMap = {
        pass: { short: '已认同', toast: '已记录「认同决策」：人机判定一致，计入采纳率。' },
        edit: { short: '已微调', toast: '已记录「微调修正」：沉淀归因标签，回流迭代 Rubric / Prompt。' },
        fail: { short: '已驳回', toast: '已记录「判错驳回」：人工真值覆盖模型判分，写入错例回归集。' }
      };
      $$('button', wbHumanBtns).forEach((btn) => {
        btn.addEventListener('click', () => {
          const type = btn.dataset.verdict;
          const info = verdictMap[type];
          humanVerdicts[wbCurrentIdx] = { type, ...info };
          $$('button', wbHumanBtns).forEach((b) => b.classList.toggle('active', b === btn));
          if (wbMHuman) wbMHuman.textContent = info.short;
          if (wbHumanToast) wbHumanToast.textContent = info.toast;
        });
      });
    }

    renderWorkbench(0);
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
