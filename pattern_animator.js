// ═══════════════════════════════════════════════════════════════
// PATTERN DRY-RUN ANIMATOR & STATES/RETURNS DIAGRAM RENDERER
// ═══════════════════════════════════════════════════════════════

window.PATTERN_DRYRUNS = window.PATTERN_DRYRUNS || {};

const _pdCache = new Map();
let _pdActive = null;
let _pdStep = 0;
let _pdTimer = null;
let _pdSpeed = 1100;

function _setPlayBtnState(btn, iconClass, label) {
  if (!btn) return;
  const icon = document.createElement('i');
  icon.className = `ico ${iconClass}`;
  icon.setAttribute('aria-hidden', 'true');
  btn.replaceChildren(icon, document.createTextNode(` ${label}`));
}

function stopPatternPlayback() {
  if (_pdTimer) {
    clearInterval(_pdTimer);
    _pdTimer = null;
  }
  _setPlayBtnState(document.getElementById('pdPlayBtn'), 'ico-play', 'Play');
}

function getPatternDryRun(topic, name) {
  const key = `${topic}::${name}`;
  if (_pdCache.has(key)) return _pdCache.get(key);
  const entry = window.PATTERN_DRYRUNS[key];
  if (!entry) return null;
  const built = typeof entry === 'function' ? entry() : entry;
  _pdCache.set(key, built);
  return built;
}

function _esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderPatternStudio(topic, name) {
  stopPatternPlayback();
  const data = getPatternDryRun(topic, name);
  if (!data || !data.steps || !data.steps.length) {
    return `<div class="pd-template"><h4>Template</h4><pre>${_esc(PATTERNS[topic]?.find(p => p.name === name)?.template || '')}</pre></div>`;
  }
  _pdActive = data;
  _pdStep = 0;

  const lines = data.cpp.split('\n');
  const codeHtml = lines.map((line, i) => `
    <div class="pd-code-line" data-line="${i + 1}">
      <span class="pd-ln">${i + 1}</span>
      <span class="pd-code-text">${_esc(line || ' ')}</span>
    </div>`).join('');

  const traceRows = data.steps.map((s, idx) => {
    const lineLabel = Array.isArray(s.line) ? s.line.join(',') : s.line;
    const varStr = Object.entries(s.vars || {}).map(([k, v]) => `${k}=${v}`).join(', ');
    const retStr = s.ret ? ` <span style="color:var(--easy);font-weight:700">[${_esc(s.ret)}]</span>` : '';
    return `
      <tr class="pd-trace-row" data-step="${idx}" onclick="jumpPatternStep(${idx})">
        <td>#${idx + 1}</td>
        <td>L${_esc(lineLabel)}</td>
        <td>${_esc(varStr)}</td>
        <td>${_esc(s.desc)}${retStr}</td>
      </tr>`;
  }).join('');

  return `
    <div class="pd-studio" id="pdStudio">
      <div class="pd-studio-topbar">
        <div class="pd-io-summary">
          <span class="pd-io-chip"><strong>Input:</strong> ${_esc(data.inputLabel)}</span>
          <span class="pd-io-chip out"><strong>Return:</strong> ${_esc(data.expectedOutput)}</span>
        </div>
        <div class="pd-controls">
          <button type="button" class="pd-ctrl-btn" onclick="resetPatternDryRun()" title="Reset"><i class="ico ico-refresh" aria-hidden="true"></i> Reset</button>
          <button type="button" class="pd-ctrl-btn" id="pdPrevBtn" onclick="stepPatternDryRun(-1)"><i class="ico ico-skip-prev" aria-hidden="true"></i> Prev</button>
          <button type="button" class="pd-ctrl-btn primary" id="pdPlayBtn" onclick="togglePatternPlayback()"><i class="ico ico-play" aria-hidden="true"></i> Play</button>
          <button type="button" class="pd-ctrl-btn" id="pdNextBtn" onclick="stepPatternDryRun(1)">Next <i class="ico ico-skip-next" aria-hidden="true"></i></button>
          <select class="pd-speed-select" id="pdSpeedSel" onchange="setPatternSpeed(this.value)" title="Playback speed">
            <option value="1800">0.5x</option>
            <option value="1100" selected>1x</option>
            <option value="650">1.5x</option>
            <option value="380">2.5x</option>
          </select>
          <span class="pd-step-counter" id="pdStepCounter">Step 1 / ${data.steps.length}</span>
        </div>
      </div>

      <div class="pd-scrubber-wrap">
        <span style="font-family:var(--mono);font-size:11px;color:var(--muted)">Timeline</span>
        <input type="range" class="pd-scrubber" id="pdScrubber" min="0" max="${data.steps.length - 1}" value="0" oninput="jumpPatternStep(Number(this.value))">
      </div>

      <div class="pd-stage-grid">
        <div class="pd-code-panel">
          <div class="pd-panel-hdr">
            <span>C++ Dry-Run Implementation</span>
            <button type="button" class="pd-copy-btn" onclick="copyPatternCpp(this)">Copy C++</button>
          </div>
          <div class="pd-code-lines" id="pdCodeLines">${codeHtml}</div>
        </div>

        <div class="pd-viz-panel">
          <div class="pd-narration" id="pdNarration"></div>
          <div class="pd-viz-canvas" id="pdVizCanvas"></div>
          <div>
            <div style="font-family:var(--mono);font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.7px;color:var(--muted);margin-bottom:6px;">Live Variables &amp; State</div>
            <div class="pd-vars-bar" id="pdVarsBar"></div>
          </div>
        </div>
      </div>

      <div class="pd-trace-section">
        <div class="pd-trace-hdr">
          <span>Step-by-Step Dry Run Table (Click any step to jump)</span>
          <span>${data.steps.length} traced steps</span>
        </div>
        <div class="pd-trace-scroll" id="pdTraceScroll">
          <table class="pd-trace-table">
            <thead>
              <tr><th style="width:54px">Step</th><th style="width:62px">Line</th><th style="width:32%">Variables</th><th>Execution &amp; Return</th></tr>
            </thead>
            <tbody>${traceRows}</tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="pd-diagram-card">
      <div class="pd-diagram-head">
        <h4>${_esc(data.diagram?.title || 'States & Returns Flow Diagram')}</h4>
        <span class="pd-diagram-sub">${_esc(data.diagram?.subtitle || '')}</span>
      </div>
      <div class="pv-svg-wrap" id="pdDiagramSvgWrap">
        ${renderPatternStateDiagram(data.diagram, data.steps.length)}
      </div>
      <div class="pd-diagram-legend">
        <span><i class="pd-leg-dot" style="background:#5680e9"></i>Init / Entry</span>
        <span><i class="pd-leg-dot" style="background:#5ab9ea"></i>Active State</span>
        <span><i class="pd-leg-dot" style="background:#ffbe0b"></i>Condition / Branch</span>
        <span><i class="pd-leg-dot" style="background:#14b8a6"></i>Base Case</span>
        <span><i class="pd-leg-dot" style="background:#00d4aa"></i>Return / Output</span>
      </div>
    </div>`;
}

function initPatternStudioStep() {
  if (!_pdActive) return;
  applyPatternStep(0);
}

function copyPatternCpp(btn) {
  if (!_pdActive) return;
  navigator.clipboard?.writeText(_pdActive.cpp).then(() => {
    const old = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 1200);
  });
}

function setPatternSpeed(ms) {
  _pdSpeed = Number(ms) || 1100;
  if (_pdTimer) {
    stopPatternPlayback();
    togglePatternPlayback();
  }
}

function togglePatternPlayback() {
  if (!_pdActive) return;
  if (_pdTimer) {
    stopPatternPlayback();
    return;
  }
  if (_pdStep >= _pdActive.steps.length - 1) {
    _pdStep = 0;
    applyPatternStep(0);
  }
  _setPlayBtnState(document.getElementById('pdPlayBtn'), 'ico-pause', 'Pause');
  _pdTimer = setInterval(() => {
    if (!_pdActive) { stopPatternPlayback(); return; }
    if (_pdStep < _pdActive.steps.length - 1) {
      applyPatternStep(_pdStep + 1);
    } else {
      stopPatternPlayback();
    }
  }, _pdSpeed);
}

function stepPatternDryRun(delta) {
  stopPatternPlayback();
  if (!_pdActive) return;
  const next = Math.max(0, Math.min(_pdActive.steps.length - 1, _pdStep + delta));
  applyPatternStep(next);
}

function resetPatternDryRun() {
  stopPatternPlayback();
  if (!_pdActive) return;
  applyPatternStep(0);
}

function jumpPatternStep(idx) {
  stopPatternPlayback();
  if (!_pdActive) return;
  const clamped = Math.max(0, Math.min(_pdActive.steps.length - 1, idx));
  applyPatternStep(clamped);
}

function applyPatternStep(idx) {
  if (!_pdActive) return;
  const prevVars = idx > 0 ? (_pdActive.steps[idx - 1].vars || {}) : {};
  _pdStep = idx;
  const step = _pdActive.steps[idx];
  const total = _pdActive.steps.length;

  const counter = document.getElementById('pdStepCounter');
  if (counter) counter.textContent = `Step ${idx + 1} / ${total}`;
  const scrubber = document.getElementById('pdScrubber');
  if (scrubber) scrubber.value = idx;
  const prevBtn = document.getElementById('pdPrevBtn');
  const nextBtn = document.getElementById('pdNextBtn');
  if (prevBtn) prevBtn.disabled = idx === 0;
  if (nextBtn) nextBtn.disabled = idx === total - 1;

  // Code line highlight
  const activeLines = new Set(Array.isArray(step.line) ? step.line : [step.line]);
  let firstActiveEl = null;
  document.querySelectorAll('#pdCodeLines .pd-code-line').forEach(el => {
    const ln = Number(el.dataset.line);
    const isAct = activeLines.has(ln);
    el.classList.toggle('active', isAct);
    if (isAct && !firstActiveEl) firstActiveEl = el;
  });
  if (firstActiveEl) {
    const container = document.getElementById('pdCodeLines');
    if (container) {
      const top = firstActiveEl.offsetTop - container.clientHeight / 2 + 16;
      container.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }

  // Narration + condition/return pill
  const nar = document.getElementById('pdNarration');
  if (nar) {
    const narSpan = document.createElement('span');
    const stepStrong = document.createElement('strong');
    stepStrong.textContent = `Step ${idx + 1}:`;
    narSpan.append(stepStrong, document.createTextNode(` ${String(step.desc ?? '')}`));

    const nodes = [narSpan];
    if (step.ret) {
      const pill = document.createElement('span');
      pill.className = 'pd-cond-pill ret';
      pill.textContent = String(step.ret);
      nodes.push(pill);
    } else if (step.cond) {
      const cls = step.cond.result ? 'true' : 'false';
      const pill = document.createElement('span');
      pill.className = `pd-cond-pill ${cls}`;
      const arrow = document.createElement('i');
      arrow.className = 'ico ico-arrow-right ico-sep';
      arrow.setAttribute('aria-hidden', 'true');
      pill.append(
        document.createTextNode(`${String(step.cond.expr ?? '')} `),
        arrow,
        document.createTextNode(` ${step.cond.result ? 'true' : 'false'}`)
      );
      nodes.push(pill);
    }
    nar.replaceChildren(...nodes);
  }

  // Variables bar
  const varsEl = document.getElementById('pdVarsBar');
  if (varsEl) {
    const pills = Object.entries(step.vars || {}).map(([k, v]) => {
      const changed = idx > 0 && String(prevVars[k]) !== String(v);
      const pill = document.createElement('span');
      pill.className = `pd-var-pill${changed ? ' changed' : ''}`;
      const keySpan = document.createElement('span');
      keySpan.className = 'pd-var-k';
      keySpan.textContent = `${k}:`;
      const valSpan = document.createElement('span');
      valSpan.className = 'pd-var-v';
      valSpan.textContent = String(v ?? '');
      pill.append(keySpan, valSpan);
      return pill;
    });
    varsEl.replaceChildren(...pills);
  }

  // Visual Canvas
  const canvas = document.getElementById('pdVizCanvas');
  if (canvas) {
    const vizHtml = renderVizState(_pdActive.vizType, step.state || {});
    const parsed = new DOMParser().parseFromString(vizHtml, 'text/html');
    canvas.replaceChildren(...parsed.body.childNodes);
  }

  // Trace table active row
  let activeRow = null;
  document.querySelectorAll('#pdTraceScroll .pd-trace-row').forEach(row => {
    const isAct = Number(row.dataset.step) === idx;
    row.classList.toggle('active', isAct);
    if (isAct) activeRow = row;
  });
  if (activeRow) {
    const wrap = document.getElementById('pdTraceScroll');
    if (wrap) {
      const rTop = activeRow.offsetTop - wrap.clientHeight / 2;
      wrap.scrollTo({ top: Math.max(0, rTop), behavior: 'smooth' });
    }
  }
}

// ═══════════════════════════════════════════════════════════════
// VISUAL STATE RENDERERS
// ═══════════════════════════════════════════════════════════════

function renderVizState(vizType, st) {
  let html = '';
  if (vizType === 'array') {
    html = renderArrayState(st);
  } else if (vizType === 'bits') {
    html = renderBitsState(st);
  } else if (vizType === 'linkedlist') {
    html = renderLinkedListState(st);
  } else if (vizType === 'lru') {
    html = renderLruState(st);
  } else if (vizType === 'tree') {
    html = renderTreeState(st);
  } else if (vizType === 'graph') {
    html = renderGraphState(st);
  } else if (vizType === 'dp') {
    html = renderDpState(st);
  }
  if (st.formula) {
    html += `<div class="pv-formula">${_esc(st.formula)}</div>`;
  }
  if (st.aux && st.aux.length) {
    html += `<div class="pv-aux-wrap">${st.aux.map(renderAuxBox).join('')}</div>`;
  }
  return html || '<div style="color:var(--muted);font-family:var(--mono);font-size:12px;">No state data.</div>';
}

function renderArrayState(st) {
  const ptrColors = ['', 'p-alt1', 'p-alt2', 'p-alt3'];
  const ptrColorMap = {};
  let colorIdx = 0;

  return (st.arrays || []).map(arr => {
    const activeSet = new Set(arr.active || []);
    const matchSet = new Set(arr.matched || []);
    const swapSet = new Set(arr.swapped || []);
    const elimSet = new Set(arr.eliminated || []);
    const win = arr.window || null;

    // Collect pointers per index
    const ptrsByIdx = {};
    Object.entries(arr.pointers || {}).forEach(([pName, pIdx]) => {
      if (pIdx === null || pIdx === undefined || pIdx < 0 || pIdx >= arr.cells.length) return;
      if (!(pName in ptrColorMap)) {
        ptrColorMap[pName] = ptrColors[colorIdx % ptrColors.length];
        colorIdx++;
      }
      if (!ptrsByIdx[pIdx]) ptrsByIdx[pIdx] = [];
      ptrsByIdx[pIdx].push({ name: pName, cls: ptrColorMap[pName] });
    });

    const cellsHtml = arr.cells.map((val, i) => {
      let cls = 'pv-cell';
      if (win && i >= win[0] && i <= win[1]) cls += ' in-window';
      if (activeSet.has(i)) cls += ' active';
      if (matchSet.has(i)) cls += ' matched';
      if (swapSet.has(i)) cls += ' swapped';
      if (elimSet.has(i)) cls += ' eliminated';

      const ptrs = (ptrsByIdx[i] || []).map(p => `<span class="pv-ptr-badge ${p.cls}">${_esc(p.name)}</span>`).join('');
      const sub = arr.labels && arr.labels[i] !== undefined ? `<div class="pv-sublbl">${_esc(arr.labels[i])}</div>` : '';
      return `
        <div class="pv-cell-wrap">
          <div class="pv-ptrs-top">${ptrs}</div>
          <div class="${cls}">${_esc(val)}</div>
          <div class="pv-idx">${i}</div>
          ${sub}
        </div>`;
    }).join('');

    return `
      <div class="pv-arr-group">
        ${arr.name ? `<div class="pv-arr-label">${_esc(arr.name)}</div>` : ''}
        <div class="pv-arr-row">${cellsHtml}</div>
      </div>`;
  }).join('');
}

function renderAuxBox(box) {
  if (box.type === 'map') {
    const items = (box.entries || []).length
      ? box.entries.map(([k, v, hi]) => `<span class="pv-chip ${hi ? 'hi' : ''}">${_esc(k)} <i class="ico ico-arrow-right ico-sep" aria-hidden="true"></i> ${_esc(v)}</span>`).join('')
      : '<span style="color:var(--muted)">empty</span>';
    return `<div class="pv-aux-box"><div class="pv-aux-title">${_esc(box.title)}</div><div class="pv-aux-items">${items}</div></div>`;
  }
  if (box.type === 'stack' || box.type === 'queue' || box.type === 'list') {
    const items = (box.items || []).length
      ? box.items.map((it, idx) => `<span class="pv-chip ${idx === box.hiIdx ? 'hi' : ''}">${_esc(it)}</span>`).join('')
      : '<span style="color:var(--muted)">empty</span>';
    return `<div class="pv-aux-box"><div class="pv-aux-title">${_esc(box.title)}</div><div class="pv-aux-items">${items}</div></div>`;
  }
  if (box.type === 'bars') {
    const maxH = Math.max(1, ...(box.heights || [1]));
    const activeSet = new Set(box.active || []);
    const bars = (box.heights || []).map((h, i) => {
      const pct = Math.max(10, Math.round((h / maxH) * 82));
      let cls = 'pv-bar';
      if (i === box.popped) cls += ' popped';
      else if (activeSet.has(i)) cls += ' active';
      return `<div class="pv-bar-col"><span style="font-family:var(--mono);font-size:10px;color:var(--muted)">${h}</span><div class="${cls}" style="height:${pct}%"></div><span style="font-family:var(--mono);font-size:9px;color:var(--muted)">${i}</span></div>`;
    }).join('');
    return `<div class="pv-aux-box" style="flex:1;min-width:220px;"><div class="pv-aux-title">${_esc(box.title)}</div><div class="pv-bars">${bars}</div></div>`;
  }
  if (box.type === 'board') {
    const n = (box.grid || []).length || 4;
    const cells = (box.grid || []).map((row, r) => row.map((ch, c) => {
      let cls = 'pv-board-cell';
      if (ch === 'Q') cls += ' queen';
      if (box.tryCell && box.tryCell[0] === r && box.tryCell[1] === c) cls += ' try';
      if (box.conflictCell && box.conflictCell[0] === r && box.conflictCell[1] === c) cls += ' conflict';
      return `<div class="${cls}">${_esc(ch)}</div>`;
    }).join('')).join('');
    return `<div class="pv-aux-box"><div class="pv-aux-title">${_esc(box.title)}</div><div class="pv-board" style="grid-template-columns:repeat(${n}, 30px)">${cells}</div></div>`;
  }
  if (box.type === 'callstack') {
    const items = (box.frames || []).length
      ? box.frames.map((f, i) => `<div class="pv-chip ${i === box.frames.length - 1 ? 'hi' : ''}" style="width:100%;display:flex;justify-content:space-between;gap:8px;"><span>${_esc(f.fn)}</span><span style="color:var(--easy)">${_esc(f.ret || '')}</span></div>`).join('')
      : '<span style="color:var(--muted)">call stack empty</span>';
    return `<div class="pv-aux-box" style="flex:1;min-width:220px;"><div class="pv-aux-title">${_esc(box.title || 'Call Stack')}</div><div class="pv-aux-items" style="flex-direction:column;">${items}</div></div>`;
  }
  return `<div class="pv-aux-box"><div class="pv-aux-title">${_esc(box.title)}</div><div class="pv-aux-items"><span class="pv-chip hi">${_esc(box.value)}</span></div></div>`;
}

function renderBitsState(st) {
  const rowsHtml = (st.rows || []).map(r => {
    const bits = String(r.bits || '').split('');
    const hi = new Set(r.highlightBits || []);
    const cells = bits.map((b, i) => {
      const bitPos = bits.length - 1 - i;
      let cls = 'pv-bit';
      if (b === '1') cls += ' one';
      if (hi.has(bitPos)) cls += ' hi';
      return `<div class="${cls}" title="bit ${bitPos}">${_esc(b)}</div>`;
    }).join('');
    return `
      <div class="pv-bit-row">
        <div class="pv-bit-name">${_esc(r.name)}</div>
        <div class="pv-bit-cells">${cells}</div>
        <div class="pv-bit-dec">= ${_esc(r.dec)}</div>
      </div>`;
  }).join('');
  return (st.op ? `<div class="pv-formula">${_esc(st.op)}</div>` : '') + rowsHtml;
}

function renderLinkedListState(st) {
  const ptrColors = ['', 'p-alt1', 'p-alt2', 'p-alt3'];
  const ptrColorMap = {};
  let cIdx = 0;

  return (st.lists || []).map(list => {
    const ptrsByNode = {};
    const nullPtrs = [];
    Object.entries(list.pointers || {}).forEach(([pName, nodeId]) => {
      if (!(pName in ptrColorMap)) {
        ptrColorMap[pName] = ptrColors[cIdx % ptrColors.length];
        cIdx++;
      }
      if (!nodeId) {
        nullPtrs.push({ name: pName, cls: ptrColorMap[pName] });
      } else {
        if (!ptrsByNode[nodeId]) ptrsByNode[nodeId] = [];
        ptrsByNode[nodeId].push({ name: pName, cls: ptrColorMap[pName] });
      }
    });

    const nodesHtml = (list.nodes || []).map((nd, idx) => {
      const ptrs = (ptrsByNode[nd.id] || []).map(p => `<span class="pv-ptr-badge ${p.cls}">${_esc(p.name)}</span>`).join('');
      const cls = `pv-ll-node ${nd.state || ''}`;
      let arrow = '';
      if (nd.arrow === 'rev') arrow = `<span class="pv-ll-arrow rev"><i class="ico ico-arrow-left" aria-hidden="true"></i></span>`;
      else if (nd.arrow === 'none') arrow = `<span class="pv-ll-arrow" style="opacity:0.25"><i class="ico ico-xmark" aria-hidden="true"></i></span>`;
      else if (nd.arrow === 'cycle') arrow = `<span class="pv-ll-arrow" style="color:var(--medium)"><i class="ico ico-refresh" aria-hidden="true"></i> ${ _esc(nd.cycleLabel || '') }</span>`;
      else if (idx < list.nodes.length - 1 || nd.next === null) {
        arrow = nd.next === null
          ? `<span class="pv-ll-arrow"><i class="ico ico-arrow-right" aria-hidden="true"></i></span><span class="pv-ll-null">nullptr</span>`
          : `<span class="pv-ll-arrow"><i class="ico ico-arrow-right" aria-hidden="true"></i></span>`;
      }
      return `
        <div class="pv-ll-node-wrap">
          <div class="pv-ptrs-top" style="left:0">${ptrs}</div>
          <div class="${cls}">
            <div class="pv-ll-val">${_esc(nd.val)}</div>
            <div class="pv-ll-next">${nd.nextLabel ? _esc(nd.nextLabel) : 'next'}</div>
          </div>
          ${arrow}
        </div>`;
    }).join('');

    const nullBadge = nullPtrs.length
      ? `<span style="margin-left:8px;display:inline-flex;gap:4px;">${nullPtrs.map(p => `<span class="pv-ptr-badge ${p.cls}">${_esc(p.name)}=null</span>`).join('')}</span>`
      : '';

    return `
      <div class="pv-ll-row">
        <div class="pv-arr-label">${_esc(list.name)} ${nullBadge}</div>
        <div class="pv-ll-nodes">${nodesHtml || '<span class="pv-ll-null">empty</span>'}</div>
      </div>`;
  }).join('');
}

function renderLruState(st) {
  const dllNodes = (st.dll || []).map((it, idx) => `
    <div class="pv-ll-node-wrap">
      ${idx === 0 ? '<div class="pv-ptrs-top"><span class="pv-ptr-badge">MRU</span></div>' : ''}
      ${idx === st.dll.length - 1 ? '<div class="pv-ptrs-top"><span class="pv-ptr-badge p-alt2">LRU</span></div>' : ''}
      <div class="pv-ll-node ${it.state || ''}">
        <div class="pv-ll-val">k:${_esc(it.key)}</div>
        <div class="pv-ll-next">v:${_esc(it.val)}</div>
      </div>
      ${idx < st.dll.length - 1 ? '<span class="pv-ll-arrow"><i class="ico ico-arrow-separate-vertical" aria-hidden="true"></i></span>' : ''}
    </div>`).join('');

  const mapItems = (st.map || []).map(m =>
    `<span class="pv-chip ${m.hi ? 'hi' : ''}">${_esc(m.key)} <i class="ico ico-arrow-right ico-sep" aria-hidden="true"></i> Node(${_esc(m.key)},${_esc(m.val)})</span>`
  ).join('');

  return `
    ${st.lastOp ? `<div class="pv-formula">${_esc(st.lastOp)}</div>` : ''}
    <div class="pv-ll-row">
      <div class="pv-arr-label">Doubly Linked List (capacity = ${_esc(st.capacity)})</div>
      <div class="pv-ll-nodes">${dllNodes || '<span class="pv-ll-null">empty</span>'}</div>
    </div>
    <div class="pv-aux-box">
      <div class="pv-aux-title">unordered_map&lt;int, list::iterator&gt; mp</div>
      <div class="pv-aux-items">${mapItems || '<span style="color:var(--muted)">empty</span>'}</div>
    </div>`;
}

function renderTreeState(st) {
  const nodes = st.nodes || [];
  const edges = st.edges || [];
  if (!nodes.length) return '';

  const nodeMap = {};
  let maxX = 320, maxY = 140;
  nodes.forEach(n => {
    nodeMap[n.id] = n;
    if (n.x + 60 > maxX) maxX = n.x + 60;
    if (n.y + 50 > maxY) maxY = n.y + 50;
  });

  const strokeByState = {
    normal: '#5680e9',
    active: '#5ab9ea',
    visited: '#00d4aa',
    returned: '#00d4aa',
    found: '#00d4aa',
    base: '#14b8a6',
    pruned: '#ff4466'
  };

  const edgesSvg = edges.map(e => {
    const a = nodeMap[e.from], b = nodeMap[e.to];
    if (!a || !b) return '';
    const isAct = e.state === 'active';
    const isRet = e.state === 'returned';
    const color = isRet ? '#00d4aa' : isAct ? '#5ab9ea' : 'rgba(142,153,196,0.45)';
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    return `
      <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${color}" stroke-width="${isAct || isRet ? 2.5 : 1.5}" ${e.dashed ? 'stroke-dasharray="4 3"' : ''} />
      ${e.label ? `<rect x="${mx - 14}" y="${my - 9}" width="28" height="16" rx="4" fill="var(--bg2)" stroke="${color}" stroke-width="0.8"/><text x="${mx}" y="${my + 3}" text-anchor="middle" font-size="10" fill="${color}">${_esc(e.label)}</text>` : ''}`;
  }).join('');

  const nodesSvg = nodes.map(n => {
    const col = strokeByState[n.state || 'normal'] || '#5680e9';
    const fill = n.state === 'active'
      ? 'rgba(90,185,234,0.28)'
      : (n.state === 'visited' || n.state === 'returned' || n.state === 'found')
      ? 'rgba(0,212,170,0.18)'
      : n.state === 'pruned'
      ? 'rgba(255,68,102,0.18)'
      : 'var(--surface2)';
    const r = n.wide ? 26 : 19;
    return `
      <g>
        <circle cx="${n.x}" cy="${n.y}" r="${r}" fill="${fill}" stroke="${col}" stroke-width="${n.state === 'active' ? 2.6 : 1.7}" />
        <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">${_esc(n.label)}</text>
        ${n.sublabel ? `<text x="${n.x}" y="${n.y + r + 14}" text-anchor="middle" font-size="10" fill="${col}">${_esc(n.sublabel)}</text>` : ''}
      </g>`;
  }).join('');

  return `
    <div class="pv-svg-wrap">
      <svg viewBox="0 0 ${maxX} ${maxY}" width="${maxX}" height="${maxY}" style="max-width:100%;height:auto;">
        ${edgesSvg}
        ${nodesSvg}
      </svg>
    </div>`;
}

function renderGraphState(st) {
  if (st.grid) {
    const rows = st.grid.length;
    const cols = st.grid[0]?.length || 0;
    const cellStates = st.cellStates || {};
    const html = st.grid.map((row, r) => row.map((val, c) => {
      const k = `${r},${c}`;
      const cs = cellStates[k] || '';
      let bg = 'var(--surface2)', bc = 'var(--border)', tc = 'var(--text)';
      if (cs === 'active') { bg = 'rgba(90,185,234,0.32)'; bc = 'var(--accent)'; }
      else if (cs === 'queued') { bg = 'rgba(255,190,11,0.22)'; bc = 'var(--medium)'; }
      else if (cs === 'visited') { bg = 'rgba(0,212,170,0.22)'; bc = 'var(--easy)'; tc = 'var(--easy)'; }
      else if (val === '0' || val === '#') { bg = 'rgba(255,255,255,0.03)'; tc = 'var(--muted)'; }
      return `<div style="width:36px;height:36px;display:grid;place-items:center;border-radius:6px;border:1.5px solid ${bc};background:${bg};color:${tc};font-family:var(--mono);font-size:13px;font-weight:700;">${_esc(val)}</div>`;
    }).join('')).join('');
    return `<div style="display:flex;justify-content:center"><div style="display:inline-grid;grid-template-columns:repeat(${cols},36px);gap:4px;">${html}</div></div>`;
  }

  const nodes = st.nodes || [];
  const edges = st.edges || [];
  const nodeMap = {};
  let maxX = 340, maxY = 175;
  nodes.forEach(n => {
    nodeMap[n.id] = n;
    if (n.x + 55 > maxX) maxX = n.x + 55;
    if (n.y + 45 > maxY) maxY = n.y + 45;
  });

  const colorMap = {
    unvisited: '#64748b',
    queued: '#ffbe0b',
    visiting: '#5ab9ea',
    visited: '#00d4aa',
    done: '#00d4aa',
    cycle: '#ff4466'
  };

  const edgesSvg = edges.map(e => {
    const a = nodeMap[e.u], b = nodeMap[e.v];
    if (!a || !b) return '';
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const r = 18;
    const x1 = a.x + ux * r, y1 = a.y + uy * r;
    const x2 = b.x - ux * (r + (e.directed ? 5 : 0)), y2 = b.y - uy * (r + (e.directed ? 5 : 0));
    const col = e.state === 'active' ? '#5ab9ea' : e.state === 'relaxed' ? '#00d4aa' : e.state === 'cycle' ? '#ff4466' : 'rgba(142,153,196,0.45)';
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return `
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${e.state && e.state !== 'normal' ? 2.5 : 1.6}" ${e.directed ? 'marker-end="url(#pvArrow)"' : ''} />
      ${e.w !== undefined ? `<rect x="${mx - 10}" y="${my - 8}" width="20" height="15" rx="4" fill="var(--bg2)" stroke="${col}" stroke-width="0.8"/><text x="${mx}" y="${my + 3}" text-anchor="middle" font-size="10" fill="${col}">${_esc(e.w)}</text>` : ''}`;
  }).join('');

  const nodesSvg = nodes.map(n => {
    const col = colorMap[n.state || 'unvisited'] || '#64748b';
    const fill = n.state === 'visiting' ? 'rgba(90,185,234,0.28)' : n.state === 'queued' ? 'rgba(255,190,11,0.2)' : (n.state === 'visited' || n.state === 'done') ? 'rgba(0,212,170,0.18)' : n.state === 'cycle' ? 'rgba(255,68,102,0.24)' : 'var(--surface2)';
    return `
      <g>
        <circle cx="${n.x}" cy="${n.y}" r="18" fill="${fill}" stroke="${col}" stroke-width="${n.state === 'visiting' ? 2.6 : 1.8}" />
        <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">${_esc(n.label)}</text>
        ${n.badge ? `<text x="${n.x}" y="${n.y < 60 ? n.y - 24 : n.y + 30}" text-anchor="middle" font-size="10" fill="${col}">${_esc(n.badge)}</text>` : ''}
      </g>`;
  }).join('');

  return `
    <div class="pv-svg-wrap">
      <svg viewBox="0 0 ${maxX} ${maxY}" width="${maxX}" height="${maxY}" style="max-width:100%;height:auto;">
        <defs>
          <marker id="pvArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#8e99c4" />
          </marker>
        </defs>
        ${edgesSvg}
        ${nodesSvg}
      </svg>
    </div>`;
}

function renderDpState(st) {
  return (st.tables || []).map(tbl => {
    const depSet = new Set((tbl.deps || []).map(([r, c]) => `${r},${c}`));
    const actKey = tbl.active ? `${tbl.active[0]},${tbl.active[1]}` : '';
    const updKey = tbl.updated ? `${tbl.updated[0]},${tbl.updated[1]}` : '';
    const hasRowHdr = Array.isArray(tbl.rowHeaders) && tbl.rowHeaders.length > 0;

    const headRow = tbl.colHeaders
      ? `<tr>${hasRowHdr ? '<th></th>' : ''}${tbl.colHeaders.map(h => `<th>${_esc(h)}</th>`).join('')}</tr>`
      : '';

    const bodyRows = tbl.cells.map((row, r) => {
      const rh = hasRowHdr ? `<th>${_esc(tbl.rowHeaders[r] ?? r)}</th>` : '';
      const tds = row.map((v, c) => {
        const key = `${r},${c}`;
        let cls = '';
        if (key === updKey) cls = 'updated';
        else if (key === actKey) cls = 'active';
        else if (depSet.has(key)) cls = 'dep';
        return `<td class="${cls}">${_esc(v)}</td>`;
      }).join('');
      return `<tr>${rh}${tds}</tr>`;
    }).join('');

    return `
      <div class="pv-arr-group">
        ${tbl.name ? `<div class="pv-arr-label">${_esc(tbl.name)}</div>` : ''}
        <div style="overflow-x:auto"><table class="pv-dp-table"><thead>${headRow}</thead><tbody>${bodyRows}</tbody></table></div>
      </div>`;
  }).join('');
}

// ═══════════════════════════════════════════════════════════════
// STATES & RETURNS FLOW DIAGRAM RENDERER (SVG)
// ═══════════════════════════════════════════════════════════════

function renderPatternStateDiagram(diag, stepCount) {
  if (!diag || !diag.nodes || !diag.nodes.length) return '';

  const colW = 308;
  const rowH = 114;
  const boxW = 194;
  const boxH = 58;
  const padX = 32;
  const padY = 58;

  let maxCol = 0, maxRow = 0;
  diag.nodes.forEach(n => {
    if (n.col > maxCol) maxCol = n.col;
    if (n.row > maxRow) maxRow = n.row;
  });

  const posMap = {};
  const boxes = diag.nodes.map(n => {
    const x = padX + n.col * colW;
    const y = padY + n.row * rowH;
    const info = { id: n.id, col: n.col, row: n.row, x, y, w: boxW, h: boxH, cx: x + boxW / 2, cy: y + boxH / 2 };
    posMap[n.id] = info;
    return info;
  });

  let minX = 0, minY = 0;
  let maxX = Math.max(620, Math.round(maxCol * colW + boxW + padX * 2));
  let maxY = Math.max(180, Math.round(maxRow * rowH + boxH + padY + 48));

  const edgeColor = {
    normal: '#5680e9',
    true: '#00d4aa',
    false: '#ff4466',
    return: '#00d4aa',
    loop: '#ffbe0b',
    recurse: '#5ab9ea'
  };

  const placedLabels = [];
  const overlapsAnyBox = (rx, ry, rw, rh) =>
    boxes.some(b => rx < b.x + b.w + 4 && rx + rw > b.x - 4 && ry < b.y + b.h + 4 && ry + rh > b.y - 4);
  const overlapsAnyLabel = (rx, ry, rw, rh) =>
    placedLabels.some(l => rx < l.x + l.w + 4 && rx + rw > l.x - 4 && ry < l.y + l.h + 4 && ry + rh > l.y - 4);

  const placeLabel = (lx, ly, lblW) => {
    const h = 16;
    let bestX = lx, bestY = ly;
    const candidates = [
      [0, 0], [0, -20], [0, 20], [-48, 0], [48, 0],
      [-48, -20], [48, 20], [-48, 20], [48, -20],
      [0, -40], [0, 40], [-72, -20], [72, 20]
    ];
    for (const [dx, dy] of candidates) {
      const cx = lx + dx, cy = ly + dy;
      const rx = cx - lblW / 2, ry = cy - h / 2;
      if (!overlapsAnyBox(rx, ry, lblW, h) && !overlapsAnyLabel(rx, ry, lblW, h)) {
        bestX = cx;
        bestY = cy;
        break;
      }
    }
    placedLabels.push({ x: bestX - lblW / 2, y: bestY - h / 2, w: lblW, h });
    if (bestX - lblW / 2 - 8 < minX) minX = bestX - lblW / 2 - 8;
    if (bestX + lblW / 2 + 8 > maxX) maxX = bestX + lblW / 2 + 8;
    if (bestY - 14 < minY) minY = bestY - 14;
    if (bestY + 14 > maxY) maxY = bestY + 14;
    return [bestX, bestY];
  };

  let backLane = 0, skipLane = 0;
  const edgesSvg = (diag.edges || []).map((e, idx) => {
    const a = posMap[e.from], b = posMap[e.to];
    if (!a || !b) return '';
    const col = edgeColor[e.kind || 'normal'] || '#5680e9';
    const dash = (e.kind === 'loop' || e.kind === 'return') ? 'stroke-dasharray="5 3"' : '';
    const lblText = e.label || '';
    const lblW = Math.min(130, Math.max(36, lblText.length * 6.2 + 12));

    let d = '', lx = 0, ly = 0;

    if (e.from === e.to) {
      // Self-loop cleanly above box
      const sx1 = a.cx - 22, sy1 = a.y;
      const sx2 = a.cx + 22, sy2 = a.y;
      d = `M ${sx1} ${sy1} C ${sx1 - 14} ${sy1 - 42}, ${sx2 + 14} ${sy2 - 42}, ${sx2} ${sy2}`;
      lx = a.cx;
      ly = sy1 - 36;
      if (sy1 - 46 < minY) minY = sy1 - 46;
    } else if (a.col < b.col) {
      const minC = a.col, maxC = b.col;
      const x1 = a.x + boxW, y1 = a.cy;
      const x2 = b.x, y2 = b.cy;
      // Check if any third box in intermediate columns intersects the chord
      const blockers = boxes.filter(c => {
        if (c.id === a.id || c.id === b.id || c.col <= minC || c.col >= maxC) return false;
        const t = (c.cx - x1) / (x2 - x1);
        const lineY = y1 + t * (y2 - y1);
        return lineY >= c.y - 16 && lineY <= c.y + c.h + 16;
      });
      if (blockers.length) {
        const laneOff = (skipLane++) * 16;
        const topClear = Math.min(...blockers.map(c => c.y)) - 34 - laneOff;
        const botClear = Math.max(...blockers.map(c => c.y + c.h)) + 34 + laneOff;
        const avgY = (y1 + y2) / 2;
        const useTop = Math.abs(topClear - avgY) <= Math.abs(botClear - avgY);
        const startX = a.cx, startY = useTop ? a.y : a.y + boxH;
        const endX = b.cx, endY = useTop ? b.y : b.y + boxH;
        const cy = useTop ? Math.min(startY, endY, topClear) - 22 : Math.max(startY, endY, botClear) + 22;
        const cx = (startX + endX) / 2;
        d = `M ${startX} ${startY} Q ${cx} ${cy} ${endX} ${endY}`;
        lx = 0.25 * startX + 0.5 * cx + 0.25 * endX;
        ly = 0.25 * startY + 0.5 * cy + 0.25 * endY;
        if (ly - 18 < minY) minY = ly - 18;
        if (ly + 18 > maxY) maxY = ly + 18;
      } else {
        const cx = (x1 + x2) / 2;
        const cy = (y1 + y2) / 2 - (a.row === b.row ? 0 : 6);
        d = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
        lx = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
        ly = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
      }
    } else if (a.col > b.col) {
      // Back-edge: route around outside all boxes in [b.col .. a.col]
      const spanBoxes = boxes.filter(c => c.col >= b.col && c.col <= a.col);
      const maxBot = Math.max(...spanBoxes.map(c => c.y + c.h));
      const minTop = Math.min(...spanBoxes.map(c => c.y));
      const laneOff = (backLane++) * 20;
      const goAbove = (a.row === 0 && b.row === 0 && minTop >= 54 && spanBoxes.every(c => c.row >= 0));
      if (goAbove && !boxes.some(c => c.col > b.col && c.col < a.col && c.y < a.y)) {
        const x1 = a.cx, y1 = a.y, x2 = b.cx, y2 = b.y;
        const cy = minTop - 44 - laneOff;
        const cx = (x1 + x2) / 2;
        d = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
        lx = cx;
        ly = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
      } else {
        const x1 = a.cx, y1 = a.y + boxH, x2 = b.cx, y2 = b.y + boxH;
        const cy = maxBot + 46 + laneOff;
        const cx = (x1 + x2) / 2;
        d = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
        lx = cx;
        ly = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
        if (ly + 18 > maxY) maxY = ly + 18;
      }
    } else if (a.row !== b.row) {
      const sameColMid = boxes.some(c => c.id !== a.id && c.id !== b.id && c.col === a.col && ((c.row > Math.min(a.row, b.row)) && (c.row < Math.max(a.row, b.row))));
      if (sameColMid) {
        const x1 = a.x + boxW, y1 = a.cy, x2 = b.x + boxW, y2 = b.cy;
        const cx = x1 + 48, cy = (y1 + y2) / 2;
        d = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
        lx = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
        ly = cy;
        if (lx + lblW / 2 + 10 > maxX) maxX = lx + lblW / 2 + 10;
      } else {
        const hasReverse = (diag.edges || []).some(o => o.from === e.to && o.to === e.from);
        const xOff = hasReverse ? (a.row < b.row ? -26 : 26) : 0;
        const x1 = a.cx + xOff, y1 = a.row < b.row ? a.y + boxH : a.y;
        const x2 = b.cx + xOff, y2 = a.row < b.row ? b.y : b.y + boxH;
        const cx = hasReverse ? (a.cx + (a.row < b.row ? -52 : 52)) : (a.row < b.row ? x1 : x1 - 44);
        const cy = (y1 + y2) / 2;
        d = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
        lx = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
        ly = cy;
      }
    }

    if (lblText) {
      [lx, ly] = placeLabel(lx, ly, lblW);
    }

    return `
      <path d="${d}" fill="none" stroke="${col}" stroke-width="1.8" ${dash} marker-end="url(#dgArrow-${idx % 2 === 0 ? 'a' : 'b'})" />
      ${lblText ? `<rect x="${lx - lblW / 2}" y="${ly - 8}" width="${lblW}" height="16" rx="4" fill="var(--bg2)" stroke="${col}" stroke-width="0.9"/><text x="${lx}" y="${ly + 3.5}" text-anchor="middle" font-size="9.5" fill="${col}">${_esc(lblText)}</text>` : ''}`;
  }).join('');

  const kindStyles = {
    start: { stroke: '#5680e9', fill: 'rgba(86,128,233,0.14)' },
    state: { stroke: '#5ab9ea', fill: 'rgba(90,185,234,0.12)' },
    decision: { stroke: '#ffbe0b', fill: 'rgba(255,190,11,0.12)' },
    warn: { stroke: '#ff4466', fill: 'rgba(255,68,102,0.12)' },
    base: { stroke: '#14b8a6', fill: 'rgba(20,184,166,0.14)' },
    return: { stroke: '#00d4aa', fill: 'rgba(0,212,170,0.16)' }
  };

  const nodesSvg = diag.nodes.map(n => {
    const p = posMap[n.id];
    const st = kindStyles[n.kind || 'state'] || kindStyles.state;
    const stepTarget = n.step !== undefined ? (n.step < 0 ? stepCount - 1 : n.step) : null;
    const clickAttr = stepTarget !== null ? `onclick="jumpPatternStep(${stepTarget})" style="cursor:pointer"` : '';
    const titleTxt = (n.title || '').slice(0, 26);
    const subTxt = (n.subtitle || '').slice(0, 30);
    return `
      <g ${clickAttr}>
        <rect x="${p.x}" y="${p.y}" width="${boxW}" height="${boxH}" rx="10" fill="${st.fill}" stroke="${st.stroke}" stroke-width="${n.kind === 'return' ? 2.3 : 1.5}" />
        <text x="${p.cx}" y="${p.y + 24}" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--text)">${_esc(titleTxt)}</text>
        <text x="${p.cx}" y="${p.y + 42}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${_esc(subTxt)}</text>
      </g>`;
  }).join('');

  const vbW = maxX - minX;
  const vbH = maxY - minY;
  return `
    <svg viewBox="${minX} ${minY} ${vbW} ${vbH}" width="${vbW}" height="${vbH}" style="max-width:100%;height:auto;">
      <defs>
        <marker id="dgArrow-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#84ceeb" />
        </marker>
        <marker id="dgArrow-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#84ceeb" />
        </marker>
      </defs>
      ${edgesSvg}
      ${nodesSvg}
    </svg>`;
}
