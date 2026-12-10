import {
  getDerivedSummary,
  loadSubjects,
  subscribeAppState,
  toggleActivity,
} from '../../data/index.js';
import { createButton, createIcon, h, openDrawer } from '../../ui/index.js';

let _unsub = null;

function openSubjectNoteDrawer(subjectName, note) {
  const body = h(
    'div',
    { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
    h('p', { className: 'page-sub' }, subjectName),
    note.summary ? h('p', null, note.summary) : null,
    Array.isArray(note.bullets) && note.bullets.length > 0
      ? h('ul', null, ...note.bullets.map((b) => h('li', null, b)))
      : null,
    note.code
      ? h(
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
              whiteSpace: 'pre-wrap',
            },
          },
          note.code
        )
      : null,
    Array.isArray(note.gotchas) && note.gotchas.length > 0
      ? h(
          'div',
          { className: 'ui-panel', style: { borderColor: 'var(--error)' } },
          h('strong', { style: { color: 'var(--error)' } }, 'Watch out'),
          h('ul', null, ...note.gotchas.map((g) => h('li', null, g)))
        )
      : null
  );
  openDrawer({ title: note.title || subjectName, body });
}

export async function mount(container) {
  unmount();
  container.replaceChildren(
    h(
      'div',
      { className: 'page-wrap' },
      h('p', { className: 'page-sub' }, 'Loading Core Subjects & Dev tracks...')
    )
  );

  const { SUBJECTS, DEV_SUBJECTS, SUBJECT_NOTES } = await loadSubjects();
  let trackMode = 'core';
  let currentId = SUBJECTS[0]?.id || 'os';
  const expandedCards = new Set();

  const render = () => {
    const { subjectDoneSet, devSubjectDoneSet } = getDerivedSummary();
    const list = trackMode === 'core' ? SUBJECTS : DEV_SUBJECTS;
    const active = list.find((s) => s.id === currentId) || list[0];
    const doneSet = trackMode === 'core' ? subjectDoneSet : devSubjectDoneSet;
    const addKind = trackMode === 'core' ? 'subject_done' : 'dev_subject_done';
    const remKind = trackMode === 'core' ? 'subject_undone' : 'dev_subject_undone';

    const notesForSubject = SUBJECT_NOTES[active.id] || {};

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
            h(
              'h1',
              { className: 'page-title' },
              trackMode === 'core' ? 'Core CS Subjects' : 'Dev & AI Planner'
            ),
            h(
              'p',
              { className: 'page-sub' },
              'Roadmaps, key concepts, interactive whiteboard notes, and interview questions.'
            )
          ),
          h(
            'div',
            { style: { display: 'flex', gap: '8px' } },
            createButton({
              label: 'Core CS',
              variant: trackMode === 'core' ? 'primary' : 'secondary',
              size: 'sm',
              onClick: () => {
                trackMode = 'core';
                currentId = SUBJECTS[0].id;
                render();
              },
            }),
            createButton({
              label: 'Dev & AI',
              variant: trackMode === 'dev' ? 'primary' : 'secondary',
              size: 'sm',
              onClick: () => {
                trackMode = 'dev';
                currentId = DEV_SUBJECTS[0].id;
                render();
              },
            })
          )
        ),
        h(
          'div',
          { className: 'chip-row' },
          ...list.map((s) =>
            h(
              'button',
              {
                type: 'button',
                className: `ui-chip ${s.id === active.id ? 'active' : ''}`,
                onClick: () => {
                  currentId = s.id;
                  render();
                },
              },
              s.name
            )
          )
        ),
        active.noteFile
          ? h(
              'div',
              {
                className: 'ui-panel',
                style: {
                  marginBottom: '18px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap',
                },
              },
              h(
                'div',
                null,
                h('strong', null, `${active.name} Interactive Whiteboard`),
                h(
                  'div',
                  { className: 'page-sub' },
                  'Open visual module diagrams and cheat sheets in a new tab.'
                )
              ),
              h(
                'a',
                {
                  href: `/${encodeURI(active.noteFile)}`,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  className: 'ui-btn ui-btn-secondary ui-btn-sm',
                },
                'Open Whiteboard',
                createIcon('open-new-window', { size: 14 })
              )
            )
          : null,
        h(
          'div',
          { style: { display: 'flex', flexDirection: 'column', gap: '14px' } },
          ...active.nodes.map((node, ni) => {
            const nodeKey = `${active.id}_${ni}`;
            const nodeDone = doneSet.has(nodeKey);
            const isExpanded = expandedCards.has(nodeKey);
            const noteObj = node.noteTopic ? notesForSubject[node.noteTopic] : null;

            const checkBtn = createButton({
              icon: nodeDone ? 'check-circle' : 'circle',
              variant: 'icon',
              size: 'sm',
              ariaLabel: `Mark ${node.title} complete`,
              onClick: () => toggleActivity(addKind, remKind, nodeKey, nodeDone),
            });
            if (nodeDone) checkBtn.style.color = 'var(--success)';

            return h(
              'section',
              { className: 'ui-panel' },
              h(
                'div',
                {
                  style: {
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '12px',
                    flexWrap: 'wrap',
                  },
                },
                h(
                  'div',
                  {
                    style: {
                      display: 'flex',
                      gap: '10px',
                      alignItems: 'flex-start',
                      flex: '1 1 260px',
                    },
                  },
                  checkBtn,
                  h(
                    'div',
                    null,
                    h('h2', { style: { margin: '0 0 4px', fontSize: '17px' } }, node.title),
                    h('p', { className: 'page-sub' }, node.desc)
                  )
                ),
                h(
                  'div',
                  { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
                  noteObj
                    ? createButton({
                        label: 'Read Notes',
                        icon: 'book',
                        size: 'sm',
                        variant: 'secondary',
                        onClick: () => openSubjectNoteDrawer(active.name, noteObj),
                      })
                    : null,
                  createButton({
                    label: `${node.questions.length} Questions`,
                    icon: isExpanded ? 'nav-arrow-down' : 'nav-arrow-right',
                    size: 'sm',
                    variant: 'secondary',
                    onClick: () => {
                      if (isExpanded) expandedCards.delete(nodeKey);
                      else expandedCards.add(nodeKey);
                      render();
                    },
                  })
                )
              ),
              isExpanded
                ? h(
                    'div',
                    {
                      style: {
                        marginTop: '14px',
                        paddingTop: '14px',
                        borderTop: '1px solid var(--border)',
                      },
                    },
                    Array.isArray(node.concepts) && node.concepts.length > 0
                      ? h(
                          'div',
                          { style: { marginBottom: '12px' } },
                          h(
                            'strong',
                            { style: { fontSize: '12px', color: 'var(--muted)' } },
                            'KEY CONCEPTS'
                          ),
                          h('ul', null, ...node.concepts.map((c) => h('li', null, c)))
                        )
                      : null,
                    h(
                      'div',
                      { style: { display: 'flex', flexDirection: 'column', gap: '6px' } },
                      ...node.questions.map((q, qi) => {
                        const qKey = `${active.id}_${ni}_q${qi}`;
                        const qDone = doneSet.has(qKey);
                        const qBtn = createButton({
                          icon: qDone ? 'check-circle' : 'circle',
                          variant: 'icon',
                          size: 'sm',
                          ariaLabel: `Mark question solved`,
                          onClick: () => toggleActivity(addKind, remKind, qKey, qDone),
                        });
                        if (qDone) qBtn.style.color = 'var(--success)';
                        return h(
                          'div',
                          { style: { display: 'flex', gap: '10px', alignItems: 'center' } },
                          qBtn,
                          h('span', null, q)
                        );
                      })
                    )
                  )
                : null
            );
          })
        )
      )
    );
  };

  render();
  _unsub = subscribeAppState(render);
}

export function unmount() {
  if (_unsub) {
    _unsub();
    _unsub = null;
  }
}
