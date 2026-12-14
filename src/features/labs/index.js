import {
  getAppState,
  getDerivedSummary,
  recordActivity,
  saveLabProgress,
} from '../../data/index.js';
import { applyTheme, createButton, createIcon, createTabs, h, openDialog } from '../../ui/index.js';
import { requestAiAssist } from './ai-client.js';
import { createCodeEditor } from './editor.js';
import { renderSanitizedMarkdown } from './editorial.js';
import { runLabTask } from './runners/index.js';

let _cleanupFn = null;

function assertSafeLabUrl(url) {
  if (typeof url !== 'string' || !url.startsWith('/content/labs/') || url.includes('..')) {
    throw new Error(`Invalid lab asset path: ${String(url)}`);
  }
  const resolved = new URL(url, 'https://algonova.local');
  if (
    resolved.origin !== 'https://algonova.local' ||
    !resolved.pathname.startsWith('/content/labs/')
  ) {
    throw new Error(`Blocked non-local lab asset request: ${url}`);
  }
  return resolved.pathname;
}

async function fetchLabResource(url) {
  const safePath = assertSafeLabUrl(url);
  const res = await fetch(safePath);
  if (!res.ok) throw new Error(`Failed loading ${safePath} (${res.status})`);
  return res;
}

async function fetchJson(url) {
  const res = await fetchLabResource(url);
  return res.json();
}

async function fetchText(url) {
  const res = await fetchLabResource(url);
  return res.text();
}

function formatTimer(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

async function renderLabsCatalog(container) {
  container.replaceChildren(
    h(
      'div',
      { className: 'page-wrap' },
      h('p', { className: 'page-sub' }, 'Loading Labs catalog...')
    )
  );

  let indexData;
  try {
    indexData = await fetchJson('/content/labs/index.json');
  } catch (err) {
    container.replaceChildren(
      h(
        'div',
        { className: 'page-wrap' },
        h('div', { className: 'ui-panel' }, h('p', { className: 'page-sub' }, err.message))
      )
    );
    return;
  }

  const { completedLabsSet, labTasksPassedSet, xp } = getDerivedSummary();
  const tracks = Array.isArray(indexData.tracks) ? indexData.tracks : [];

  container.replaceChildren(
    h(
      'div',
      { className: 'page-wrap' },
      h(
        'div',
        { className: 'page-header' },
        h(
          'div',
          null,
          h('h1', { className: 'page-title' }, 'Interactive Labs'),
          h(
            'p',
            { className: 'page-sub' },
            'Hands-on Web, Linux, AI, and Backend HTTP labs running safely in your browser.'
          )
        ),
        h(
          'span',
          { className: 'app-metric-pill' },
          `Level ${xp.level} · ${completedLabsSet.size} labs completed`
        )
      ),
      tracks.length === 0
        ? h(
            'div',
            { className: 'ui-panel' },
            h('p', { className: 'page-sub' }, 'No lab tracks registered yet.')
          )
        : h(
            'div',
            { style: { display: 'flex', flexDirection: 'column', gap: '24px' } },
            ...tracks.map((track) =>
              h(
                'section',
                null,
                h('h2', { style: { margin: '0 0 4px', fontSize: '20px' } }, track.title),
                h(
                  'p',
                  { className: 'page-sub', style: { marginBottom: '14px' } },
                  track.description || ''
                ),
                h(
                  'div',
                  { className: 'grid-2' },
                  ...(track.labs || []).map((lab) => {
                    const done = completedLabsSet.has(lab.id);
                    const passedCount = (lab.taskIds || []).filter((tid) =>
                      labTasksPassedSet.has(`${lab.id}:${tid}`)
                    ).length;
                    const totalTasks = (lab.taskIds || []).length || lab.taskCount || 0;
                    return h(
                      'a',
                      {
                        href: `#/labs/${encodeURIComponent(track.id)}/${encodeURIComponent(lab.id)}`,
                        className: 'ui-panel',
                        style: {
                          textDecoration: 'none',
                          color: 'inherit',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px',
                        },
                      },
                      h(
                        'div',
                        {
                          style: {
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '8px',
                          },
                        },
                        h('span', { className: 'lab-mode-badge' }, lab.modeBadge || track.title),
                        h(
                          'span',
                          { className: `lab-status-pill ${done ? 'passed' : ''}` },
                          createIcon(done ? 'check-circle' : 'circle', { size: 14 }),
                          done
                            ? 'Completed'
                            : totalTasks
                              ? `${passedCount}/${totalTasks} tasks`
                              : lab.level || 'Lab'
                        )
                      ),
                      h('strong', { style: { fontSize: '17px' } }, lab.title),
                      h(
                        'div',
                        { className: 'page-sub' },
                        `${lab.level || 'Beginner'} · ~${lab.estMinutes || 20} min`
                      )
                    );
                  })
                )
              )
            )
          )
    )
  );
}

async function renderLabWorkspace(container, trackId, labId) {
  container.replaceChildren(
    h(
      'div',
      { className: 'page-wrap' },
      h('p', { className: 'page-sub' }, `Loading lab ${labId}...`)
    )
  );

  const basePath = `/content/labs/${encodeURIComponent(trackId)}/${encodeURIComponent(labId)}`;
  let lab;
  let editorialMd = '';
  let starterFiles = {};

  try {
    const [labJson, mdText] = await Promise.all([
      fetchJson(`${basePath}/lab.json`),
      fetchText(`${basePath}/editorial.md`),
    ]);
    lab = labJson;
    editorialMd = mdText;
    const loadedStarters = await Promise.all(
      (lab.files || []).map(async (f) => [f.name, await fetchText(`${basePath}/${f.starterPath}`)])
    );
    starterFiles = Object.fromEntries(loadedStarters);
  } catch (err) {
    container.replaceChildren(
      h(
        'div',
        { className: 'page-wrap' },
        h(
          'div',
          { className: 'ui-panel' },
          h('h2', null, 'Could not load lab'),
          h('p', { className: 'page-sub' }, err.message),
          h(
            'a',
            { href: '#/labs', className: 'ui-btn ui-btn-secondary', style: { marginTop: '12px' } },
            'Back to Labs'
          )
        )
      )
    );
    return;
  }

  const state = getAppState();
  const savedProgress = state.labProgress[lab.id] || {};
  const workingFiles = { ...starterFiles, ...(savedProgress.files || {}) };
  let activeFile = (lab.files && lab.files[0]?.name) || '';
  let difficulty = savedProgress.difficulty || 'normal';
  let fontSize = Number(savedProgress.fontSize) || 14;
  let checkpointPassed =
    Boolean(savedProgress.checkpointPassed) || (lab.checkpoint || []).length === 0;
  const taskResults = { ...(savedProgress.taskResults || {}) };
  const failCounts = { ...(savedProgress.failCounts || {}) };
  const revealedHints = { ...(savedProgress.revealedHints || {}) };
  const solutionUnlocked = { ...(savedProgress.solutionUnlocked || {}) };
  let activeLeftTab = checkpointPassed ? 'tasks' : 'chapter';
  let activeDrawerTab = 'console';
  let drawerOpen = true;
  let leftCollapsed = false;
  let mobileView = 'chapter';
  let elapsedSeconds = 0;
  let editorCtrl = null;
  let runController = null;

  const persistProgress = () => {
    saveLabProgress(lab.id, {
      files: workingFiles,
      difficulty,
      fontSize,
      checkpointPassed,
      taskResults,
      failCounts,
      revealedHints,
      solutionUnlocked,
    });
  };

  const root = h('div', { className: 'an-shell' });
  const splitEl = h('div', { className: 'lab-split', 'data-mobile-view': mobileView });

  // Session timer
  const timerEl = h('span', { className: 'lab-timer' }, '00:00');
  const timerId = window.setInterval(() => {
    elapsedSeconds++;
    timerEl.textContent = formatTimer(elapsedSeconds);
  }, 1000);

  // Top strip
  const topStrip = h(
    'header',
    { className: 'lab-top-strip' },
    h(
      'div',
      { className: 'lab-top-left' },
      h('a', { href: '#/', className: 'lab-brand' }, createIcon('cube', { size: 16 }), 'AlgoNova'),
      h('span', { className: 'lab-program-info' }, `${lab.track} · ${lab.title}`)
    ),
    h('a', { href: '#/', className: 'ui-btn ui-btn-sm' }, createIcon('home', { size: 14 }), 'Home')
  );

  // Drawer elements
  const drawerBody = h(
    'div',
    { className: 'lab-drawer-body' },
    'Console ready. Click "Check all tasks" to run checks.'
  );
  const consoleLines = [];

  const updateDrawerView = () => {
    drawerBody.replaceChildren();
    if (activeDrawerTab === 'preview') {
      const iframe = document.createElement('iframe');
      iframe.setAttribute('sandbox', 'allow-scripts');
      iframe.style.width = '100%';
      iframe.style.height = '240px';
      iframe.style.border = '1px solid var(--border)';
      iframe.style.borderRadius = '8px';
      iframe.style.background = '#ffffff';
      const html = workingFiles['index.html'] || '<p>No HTML file in this lab.</p>';
      const css = workingFiles['styles.css'] || '';
      const js = workingFiles['app.js'] || '';
      iframe.srcdoc = `<!DOCTYPE html><html><head><style>${css}</style></head><body>${html}<script>${js}</script></body></html>`;
      drawerBody.appendChild(iframe);
      return;
    }
    if (activeDrawerTab === 'terminal') {
      drawerBody.appendChild(
        h(
          'pre',
          { style: { margin: 0, whiteSpace: 'pre-wrap' } },
          consoleLines.length > 0
            ? consoleLines.join('\n')
            : 'Simulator output appears here after running checks.'
        )
      );
      return;
    }
    drawerBody.appendChild(
      h(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: '6px' } },
        ...(consoleLines.length > 0
          ? consoleLines.map((line) => h('div', null, line))
          : [
              h(
                'div',
                { className: 'page-sub' },
                'Console ready. Run a task to inspect real test output.'
              ),
            ])
      )
    );
  };

  // Breadcrumb bar controls
  const diffSelect = h(
    'select',
    {
      className: 'lab-select',
      'aria-label': 'Hint difficulty',
      onChange: (ev) => {
        difficulty = ev.target.value;
        persistProgress();
        renderTasksPanel();
      },
    },
    h('option', { value: 'easy', selected: difficulty === 'easy' }, 'Easy'),
    h('option', { value: 'normal', selected: difficulty === 'normal' }, 'Normal'),
    h('option', { value: 'hard', selected: difficulty === 'hard' }, 'Hard')
  );

  const levelMetaEl = h('span', { className: 'lab-level-meta' }, '');
  const updateLevelMeta = () => {
    const { xp } = getDerivedSummary();
    levelMetaEl.textContent = `Level ${xp.level} · ${xp.xp} XP`;
  };
  updateLevelMeta();

  const themeBtn = createButton({
    icon: document.documentElement.dataset.theme === 'light' ? 'half-moon' : 'sun-light',
    variant: 'icon',
    ariaLabel: 'Toggle color theme',
    title: 'Toggle color theme',
    onClick: () => {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(next, true);
      themeBtn.replaceChildren(
        createIcon(next === 'light' ? 'half-moon' : 'sun-light', { size: 16 })
      );
    },
  });

  const unsavedDot = h('span', {
    className: 'lab-unsaved-dot',
    title: 'Unsaved changes',
    hidden: true,
  });

  const fileTabsBar = h('div', {
    style: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' },
  });
  const renderFileTabs = () => {
    fileTabsBar.replaceChildren();
    for (const f of lab.files || []) {
      const active = f.name === activeFile;
      fileTabsBar.appendChild(
        h(
          'button',
          {
            type: 'button',
            className: 'lab-file-tab',
            style: {
              borderColor: active ? 'var(--accent)' : 'var(--border)',
              cursor: 'pointer',
            },
            onClick: () => {
              activeFile = f.name;
              if (editorCtrl) {
                editorCtrl.setDocument(workingFiles[activeFile] || '', f.language);
              }
              renderFileTabs();
            },
          },
          createIcon('code', { size: 14 }),
          f.name,
          active ? unsavedDot : null
        )
      );
    }
  };

  // Left pane: Chapter insights & Tasks
  const chapterContainer = h('div', {
    className: 'lab-prose',
    role: 'tabpanel',
    'aria-labelledby': 'tab-chapter',
  });
  const tasksContainer = h('div', {
    className: 'ui-panel',
    role: 'tabpanel',
    'aria-labelledby': 'tab-tasks',
  });

  // SpeechSynthesis ("Listen to this lab")
  const hasSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;
  let speaking = false;
  const listenBtn = createButton({
    label: 'Play audio',
    icon: 'play',
    size: 'sm',
    variant: 'secondary',
    onClick: () => {
      if (!hasSpeech) return;
      if (speaking) {
        window.speechSynthesis.cancel();
        speaking = false;
        listenBtn.replaceChildren(createIcon('play', { size: 14 }), 'Play audio');
      } else {
        const utt = new window.SpeechSynthesisUtterance(
          `${lab.title}. ${lab.scenario}. ${editorialMd.replace(/[#`*]/g, '')}`
        );
        utt.onend = () => {
          speaking = false;
          listenBtn.replaceChildren(createIcon('play', { size: 14 }), 'Play audio');
        };
        speaking = true;
        window.speechSynthesis.speak(utt);
        listenBtn.replaceChildren(createIcon('pause', { size: 14 }), 'Stop audio');
      }
    },
  });

  const editorialHost = h('div');
  renderSanitizedMarkdown(editorialHost, editorialMd);

  // Checkpoint panel
  const checkpointBox = h('div', { className: 'ui-panel', style: { marginTop: '20px' } });
  const renderCheckpoint = () => {
    checkpointBox.replaceChildren();
    const qs = lab.checkpoint || [];
    if (qs.length === 0) return;

    const selected = {};
    const statusText = h(
      'p',
      { className: 'page-sub', style: { marginTop: '8px' } },
      checkpointPassed
        ? 'Checkpoint passed — tasks unlocked.'
        : 'Answer the checkpoint questions to unlock lab tasks.'
    );

    checkpointBox.append(
      h('h3', { style: { margin: '0 0 10px', fontSize: '16px' } }, 'Checkpoint Questions'),
      ...qs.map((q, qi) =>
        h(
          'fieldset',
          {
            style: {
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '10px',
              marginBottom: '10px',
            },
          },
          h('legend', { style: { fontWeight: '600', padding: '0 6px' } }, q.q),
          ...q.options.map((opt, oi) =>
            h(
              'label',
              {
                style: {
                  display: 'flex',
                  gap: '8px',
                  alignItems: 'center',
                  marginTop: '6px',
                  cursor: 'pointer',
                },
              },
              h('input', {
                type: 'radio',
                name: `cp_${qi}`,
                value: String(oi),
                checked: checkpointPassed && oi === q.answerIndex,
                onChange: () => {
                  selected[qi] = oi;
                },
              }),
              opt
            )
          )
        )
      ),
      createButton({
        label: checkpointPassed ? 'Checkpoint Passed' : 'Verify Checkpoint',
        icon: 'check-circle',
        variant: 'primary',
        size: 'sm',
        onClick: async () => {
          const allOk = qs.every((q, qi) => Number(selected[qi]) === q.answerIndex);
          if (allOk) {
            checkpointPassed = true;
            await recordActivity('checkpoint_pass', lab.id);
            persistProgress();
            updateLevelMeta();
            statusText.textContent = 'Checkpoint passed — tasks unlocked!';
            renderTasksPanel();
          } else {
            statusText.textContent = qs[0]?.explain || 'Check your answers and try again.';
          }
        },
      }),
      statusText
    );
  };

  if (hasSpeech) {
    chapterContainer.append(
      h(
        'div',
        { className: 'lab-listen-panel' },
        h(
          'span',
          {
            style: {
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontWeight: '600',
            },
          },
          createIcon('sound-high', { size: 16 }),
          'Listen to this lab'
        ),
        listenBtn
      )
    );
  }
  chapterContainer.append(
    h('h1', null, lab.title),
    h('p', { className: 'lab-outcomes' }, `Outcomes: ${(lab.outcomes || []).join(' · ')}`),
    h('h2', null, 'Why you need this'),
    h('p', null, lab.scenario),
    editorialHost
  );
  if (Array.isArray(lab.sources) && lab.sources.length > 0) {
    chapterContainer.append(
      h(
        'div',
        { style: { marginTop: '20px' } },
        h('h2', null, 'Sources & References'),
        h(
          'ul',
          null,
          ...lab.sources.map((s) =>
            h(
              'li',
              null,
              h(
                'a',
                {
                  href: s.url,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  style: { color: 'var(--accent)' },
                },
                s.title
              ),
              ` (${s.licence}) — ${s.usage}`
            )
          )
        )
      )
    );
  }
  chapterContainer.append(checkpointBox);
  renderCheckpoint();

  const runSingleTask = async (task, submission = {}) => {
    if (runController) runController.abort();
    runController = new AbortController();
    const res = await runLabTask(task, workingFiles, runController.signal, submission);
    taskResults[task.id] = res;
    if (res.passed) {
      await recordActivity('lab_task_pass', `${lab.id}:${task.id}`);
      const allPassed = (lab.tasks || []).every((t) => taskResults[t.id]?.passed);
      if (allPassed) {
        await recordActivity('lab_complete', lab.id);
      }
      updateLevelMeta();
    } else {
      failCounts[task.id] = (failCounts[task.id] || 0) + 1;
    }
    consoleLines.length = 0;
    consoleLines.push(`[${task.title}] ${res.passed ? 'PASSED' : 'FAILED'}`);
    for (const c of res.cases || []) {
      consoleLines.push(`  ${c.ok ? 'PASS' : 'FAIL'} ${c.name}: ${c.message}`);
    }
    for (const l of res.logs || []) {
      consoleLines.push(`  log: ${l}`);
    }
    persistProgress();
    updateDrawerView();
    renderTasksPanel();
    return res;
  };

  const renderTasksPanel = () => {
    tasksContainer.replaceChildren();
    const tasks = lab.tasks || [];
    const passedCount = tasks.filter((t) => taskResults[t.id]?.passed).length;

    tasksContainer.appendChild(
      h(
        'h2',
        { style: { margin: '0 0 8px', fontSize: '18px' } },
        `Lab Tasks (${passedCount}/${tasks.length} passed)`
      )
    );

    if (!checkpointPassed) {
      tasksContainer.appendChild(
        h(
          'div',
          { className: 'lab-task-item' },
          h('strong', null, 'Tasks Locked'),
          h(
            'p',
            { className: 'lab-outcomes', style: { margin: '6px 0 0' } },
            'Complete the Checkpoint Questions in "Chapter insights" to unlock tasks.'
          )
        )
      );
      return;
    }

    const listEl = h('div', { className: 'lab-task-list' });
    tasks.forEach((task, idx) => {
      const res = taskResults[task.id];
      const fails = failCounts[task.id] || 0;
      const hintLvl = revealedHints[task.id] || 0;
      const statusClass = res?.passed ? 'passed' : res ? 'in-progress' : '';
      const statusLabel = res?.passed ? 'Passed' : res ? 'Needs work' : 'Not started';

      const maxHintsAllowed =
        difficulty === 'easy' ? 3 : difficulty === 'normal' ? Math.min(3, 1 + fails) : 1;
      const canShowSolution =
        difficulty === 'easy' ||
        (difficulty === 'normal' && fails >= 1) ||
        fails >= 3 ||
        solutionUnlocked[task.id];

      const aiFeedbackEl = h('div', { className: 'page-sub', style: { marginTop: '8px' } }, '');
      const quizAnswers = {};

      const item = h(
        'div',
        { className: 'lab-task-item' },
        h(
          'div',
          { className: 'lab-task-head' },
          h('strong', null, `${idx + 1}. ${task.title}`),
          h(
            'span',
            { className: `lab-status-pill ${statusClass}` },
            createIcon(res?.passed ? 'check-circle' : 'circle', { size: 14 }),
            statusLabel
          )
        ),
        h('p', { className: 'lab-outcomes', style: { margin: '0 0 8px' } }, task.brief),
        task.type === 'quiz'
          ? h(
              'div',
              {
                style: {
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  marginBottom: '8px',
                },
              },
              ...(task.cases || []).map((c) =>
                h(
                  'label',
                  null,
                  h('span', { className: 'page-sub', style: { display: 'block' } }, c.name),
                  h('input', {
                    type: 'text',
                    className: 'ui-input',
                    placeholder: 'Enter predicted value...',
                    onInput: (ev) => {
                      quizAnswers[c.id] = ev.target.value;
                    },
                  })
                )
              )
            )
          : null,
        hintLvl > 0
          ? h(
              'div',
              { className: 'ui-panel', style: { padding: '10px', marginBottom: '8px' } },
              ...(task.hints || [])
                .slice(0, hintLvl)
                .map((hint, hi) => h('div', { className: 'page-sub' }, `Hint ${hi + 1}: ${hint}`))
            )
          : null,
        res && !res.passed
          ? h(
              'div',
              { style: { color: 'var(--error)', fontSize: '12px', marginBottom: '8px' } },
              ...(res.cases || [])
                .filter((c) => !c.ok)
                .map((c) => h('div', null, `• ${c.name}: ${c.message}`))
            )
          : null,
        task.rubric
          ? h(
              'div',
              { className: 'ui-panel', style: { padding: '10px', marginBottom: '8px' } },
              h('strong', { style: { fontSize: '12px' } }, 'Self-Check Rubric'),
              h('p', { className: 'page-sub', style: { margin: '4px 0 0' } }, task.rubric)
            )
          : null,
        h(
          'div',
          { className: 'lab-task-actions' },
          h(
            'div',
            { style: { display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' } },
            h(
              'button',
              {
                type: 'button',
                className: 'lab-hint-link',
                onClick: () => {
                  const next = Math.min(maxHintsAllowed, hintLvl + 1);
                  revealedHints[task.id] = Math.max(hintLvl, next);
                  persistProgress();
                  renderTasksPanel();
                },
              },
              hintLvl >= maxHintsAllowed
                ? `Hints (${hintLvl}/${maxHintsAllowed})`
                : 'What do I do next?'
            ),
            res && !res.passed
              ? createButton({
                  label: 'Explain failure (AI)',
                  icon: 'light-bulb',
                  size: 'sm',
                  variant: 'secondary',
                  onClick: async () => {
                    aiFeedbackEl.textContent = 'Requesting advisory explanation...';
                    const out = await requestAiAssist({
                      mode: 'explain',
                      labId: lab.id,
                      taskId: task.id,
                      taskBrief: task.brief || '',
                      code: workingFiles[activeFile] || '',
                      testOutput: (res.cases || [])
                        .map((c) => `${c.name}: ${c.ok ? 'PASS' : 'FAIL'} ${c.message}`)
                        .join('\n'),
                    });
                    aiFeedbackEl.textContent = out.ok
                      ? `AI feedback (may be wrong): ${out.data.explanation || out.data.hint}`
                      : `${out.message} — Static hint: ${task.hints?.[0] || ''}`;
                  },
                })
              : null,
            canShowSolution
              ? createButton({
                  label: 'View Solution',
                  icon: 'eye',
                  size: 'sm',
                  variant: 'secondary',
                  onClick: async () => {
                    const solText = await fetchText(`${basePath}/${task.solutionPath}`);
                    solutionUnlocked[task.id] = true;
                    await recordActivity('lab_complete', lab.id);
                    persistProgress();
                    updateLevelMeta();
                    openDialog({
                      title: `Reference Solution — ${task.title}`,
                      body: h(
                        'div',
                        null,
                        h('p', { className: 'page-sub' }, task.explanation),
                        h(
                          'pre',
                          {
                            style: {
                              padding: '12px',
                              borderRadius: '8px',
                              border: '1px solid var(--border)',
                              background: 'var(--bg)',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '12.5px',
                              overflowX: 'auto',
                            },
                          },
                          solText
                        )
                      ),
                    });
                  },
                })
              : null
          ),
          createButton({
            label: 'Check this task',
            icon: 'check-circle',
            variant: 'secondary',
            size: 'sm',
            onClick: () => runSingleTask(task, { answers: quizAnswers }),
          })
        ),
        aiFeedbackEl
      );
      listEl.appendChild(item);
    });
    tasksContainer.appendChild(listEl);

    // Optional AI-track Live Playground panel (separate from deterministic graded checks)
    if (lab.hasPlayground) {
      const pgInput = h('input', {
        type: 'text',
        className: 'ui-input',
        placeholder: 'Ask the live model playground (separate from graded checks)...',
        'aria-label': 'Live AI playground prompt',
      });
      const pgOut = h('p', { className: 'page-sub', style: { marginTop: '8px' } }, '');
      tasksContainer.appendChild(
        h(
          'div',
          { className: 'lab-task-item', style: { marginTop: '14px' } },
          h('strong', null, 'Live-Model Playground (Advisory, Ungraded)'),
          h(
            'div',
            { style: { display: 'flex', gap: '8px', marginTop: '8px' } },
            pgInput,
            createButton({
              label: 'Send',
              size: 'sm',
              variant: 'secondary',
              onClick: async () => {
                pgOut.textContent = 'Running...';
                const res = await requestAiAssist({
                  mode: 'playground',
                  labId: lab.id,
                  prompt: pgInput.value,
                });
                pgOut.textContent = res.ok
                  ? `AI feedback, may be wrong: ${res.data.answer || res.data.explanation}`
                  : res.message;
              },
            })
          ),
          pgOut
        )
      );
    }
  };

  renderTasksPanel();

  const leftTabs = createTabs({
    ariaLabel: 'Lab sections',
    activeId: activeLeftTab,
    tabs: [
      { id: 'chapter', label: 'Chapter insights', icon: 'book' },
      { id: 'tasks', label: 'Your tasks', icon: 'check-circle' },
    ],
    onChange: (id) => {
      activeLeftTab = id;
      chapterContainer.hidden = id !== 'chapter';
      tasksContainer.hidden = id !== 'tasks';
    },
  });
  chapterContainer.hidden = activeLeftTab !== 'chapter';
  tasksContainer.hidden = activeLeftTab !== 'tasks';

  const leftPane = h(
    'section',
    { className: 'lab-left-pane' },
    leftTabs,
    chapterContainer,
    tasksContainer
  );

  // Right pane
  const editorHost = h('div', { className: 'lab-editor-surface', style: { padding: 0 } });
  const checkAllBtn = createButton({
    label: 'Check all tasks',
    icon: 'play',
    variant: 'primary',
    onClick: async () => {
      for (const t of lab.tasks || []) {
        await runSingleTask(t);
      }
    },
  });

  const toggleDrawerBtn = createButton({
    label: 'Hide',
    size: 'sm',
    variant: 'secondary',
    onClick: () => {
      drawerOpen = !drawerOpen;
      drawerBody.hidden = !drawerOpen;
      toggleDrawerBtn.textContent = drawerOpen ? 'Hide' : 'Show';
    },
  });

  const drawerTabs = createTabs({
    ariaLabel: 'Output drawer tabs',
    activeId: activeDrawerTab,
    tabs: [
      { id: 'console', label: 'Console', icon: 'terminal' },
      { id: 'preview', label: 'Preview', icon: 'eye' },
      { id: 'terminal', label: 'Terminal', icon: 'code' },
    ],
    onChange: (id) => {
      activeDrawerTab = id;
      updateDrawerView();
    },
  });

  const rightPane = h(
    'section',
    { className: 'lab-right-pane' },
    h('div', { className: 'lab-editor-bar' }, fileTabsBar, checkAllBtn),
    h(
      'div',
      { className: 'lab-autosave-note' },
      'Autosaved locally in IndexedDB · Learner code runs in a sandboxed Worker/iframe'
    ),
    editorHost,
    h(
      'div',
      { className: 'lab-drawer' },
      h(
        'div',
        { className: 'lab-drawer-head' },
        drawerTabs,
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: '10px' } },
          timerEl,
          toggleDrawerBtn
        )
      ),
      drawerBody
    )
  );

  renderFileTabs();
  updateDrawerView();

  const breadcrumbBar = h(
    'div',
    { className: 'lab-breadcrumb-bar' },
    h(
      'div',
      { className: 'lab-bc-left' },
      h(
        'a',
        {
          href: '#/labs',
          className: 'ui-btn ui-btn-icon',
          'aria-label': 'Back to Labs catalog',
          title: 'Back to Labs',
        },
        createIcon('arrow-left', { size: 16 })
      ),
      createButton({
        icon: 'sidebar-collapse',
        variant: 'icon',
        ariaLabel: 'Toggle chapter panel',
        title: 'Toggle chapter panel',
        onClick: () => {
          leftCollapsed = !leftCollapsed;
          splitEl.classList.toggle('left-collapsed', leftCollapsed);
        },
      }),
      h('span', { className: 'lab-mode-badge' }, lab.track),
      h(
        'nav',
        { className: 'lab-bc-trail', 'aria-label': 'Breadcrumb' },
        `Labs / ${lab.track} / `,
        h('strong', null, lab.title)
      )
    ),
    h(
      'div',
      { className: 'lab-bc-right' },
      diffSelect,
      levelMetaEl,
      createButton({
        icon: 'help-circle',
        variant: 'icon',
        ariaLabel: 'Help',
        title: 'Help',
        onClick: () => {
          openDialog({
            title: 'Lab Workspace Guide',
            body: h(
              'p',
              null,
              'Answer the checkpoint questions to unlock tasks, edit code in the CodeMirror editor, and run deterministic checks with a 3s sandbox timeout.'
            ),
          });
        },
      }),
      createButton({
        icon: 'light-bulb',
        variant: 'icon',
        ariaLabel: 'AI Hint Assistant',
        title: 'AI Hint Assistant',
        onClick: async () => {
          const passedList = Array.isArray(savedProgress.passedTasks)
            ? savedProgress.passedTasks
            : [];
          const targetTask =
            (lab.tasks || []).find((t) => !passedList.includes(t.id)) || (lab.tasks || [])[0];
          const res = await requestAiAssist({
            mode: 'hint',
            labId: lab.id,
            taskId: targetTask?.id,
            taskBrief: targetTask?.brief || '',
            code: workingFiles[activeFile] || '',
          });
          openDialog({
            title: 'Hint Assistant',
            body: h(
              'p',
              null,
              res.ok
                ? `AI feedback (may be wrong): ${res.data.hint}`
                : `${res.message} — ${targetTask?.hints?.[0] || 'Check the task brief and run a test case.'}`
            ),
          });
        },
      }),
      createButton({
        icon: 'refresh',
        variant: 'icon',
        ariaLabel: 'Reset starter code',
        title: 'Reset starter code',
        onClick: () => {
          Object.assign(workingFiles, starterFiles);
          unsavedDot.hidden = true;
          const fileMeta = (lab.files || []).find((f) => f.name === activeFile);
          if (editorCtrl)
            editorCtrl.setDocument(workingFiles[activeFile] || '', fileMeta?.language);
          persistProgress();
          renderFileTabs();
        },
      }),
      createButton({
        icon: 'notes',
        variant: 'icon',
        ariaLabel: 'Open Notes drawer',
        title: 'Notes',
        onClick: () => import('../notes/index.js').then((m) => m.openNotesDrawer()),
      }),
      createButton({
        icon: 'text-size',
        variant: 'icon',
        ariaLabel: 'Cycle editor font size',
        title: 'Font size',
        onClick: () => {
          fontSize = fontSize >= 18 ? 13 : fontSize + 2;
          if (editorCtrl) editorCtrl.setFontSize(fontSize);
          persistProgress();
        },
      }),
      themeBtn
    )
  );

  const mobileSwitcher = h(
    'div',
    { className: 'lab-mobile-switcher' },
    createTabs({
      ariaLabel: 'Mobile workspace view',
      activeId: mobileView,
      tabs: [
        { id: 'chapter', label: 'Chapter' },
        { id: 'tasks', label: 'Tasks' },
        { id: 'editor', label: 'Editor' },
      ],
      onChange: (id) => {
        mobileView = id;
        splitEl.setAttribute('data-mobile-view', id);
        if (id === 'chapter' || id === 'tasks') {
          chapterContainer.hidden = id !== 'chapter';
          tasksContainer.hidden = id !== 'tasks';
        }
      },
    })
  );

  // Resizable split divider (pointer drag + keyboard)
  let leftPct = 46;
  const divider = h('div', {
    className: 'lab-divider',
    role: 'separator',
    'aria-orientation': 'vertical',
    tabindex: '0',
    'aria-label': 'Resize chapter and editor panels',
    onKeyDown: (ev) => {
      if (ev.key === 'ArrowLeft') leftPct = Math.max(25, leftPct - 3);
      else if (ev.key === 'ArrowRight') leftPct = Math.min(70, leftPct + 3);
      else return;
      splitEl.style.setProperty('--lab-left-pct', `${leftPct}%`);
    },
  });

  splitEl.append(leftPane, divider, rightPane);
  root.append(topStrip, breadcrumbBar, mobileSwitcher, splitEl);
  container.replaceChildren(root);

  const activeMeta = (lab.files || []).find((f) => f.name === activeFile);
  let saveDebounce = null;
  editorCtrl = await createCodeEditor(editorHost, {
    doc: workingFiles[activeFile] || '',
    language: activeMeta?.language || 'javascript',
    fontSize,
    onChange: (val) => {
      workingFiles[activeFile] = val;
      unsavedDot.hidden = false;
      clearTimeout(saveDebounce);
      saveDebounce = setTimeout(() => {
        unsavedDot.hidden = true;
        persistProgress();
        if (activeDrawerTab === 'preview') updateDrawerView();
      }, 400);
    },
  });

  _cleanupFn = () => {
    window.clearInterval(timerId);
    clearTimeout(saveDebounce);
    if (runController) runController.abort();
    if (editorCtrl) editorCtrl.destroy();
    if (hasSpeech) window.speechSynthesis.cancel();
  };
}

export function mount(container, params = {}) {
  unmount();
  if (params.track && params.labId) {
    renderLabWorkspace(container, params.track, params.labId).catch((err) => {
      console.error('[AlgoNova lab workspace error]', err);
      container.replaceChildren(
        h(
          'div',
          { className: 'page-wrap' },
          h(
            'div',
            { className: 'ui-panel', role: 'alert' },
            h('h2', null, 'Failed to open lab workspace'),
            h('p', { className: 'page-sub' }, err instanceof Error ? err.message : String(err))
          )
        )
      );
    });
  } else {
    renderLabsCatalog(container);
  }
}

export function unmount() {
  if (_cleanupFn) {
    _cleanupFn();
    _cleanupFn = null;
  }
}
