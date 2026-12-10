import { getAppState, saveNotesDrawerData, saveProblemNote } from '../../data/index.js';
import { createButton, createIcon, h, openDrawer } from '../../ui/index.js';

/**
 * Open the global Notes & Bookmarks drawer (replaces legacy NoteSpace tab).
 */
export function openNotesDrawer() {
  const wrap = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '16px' } });
  let filter = '';

  const renderBody = () => {
    wrap.replaceChildren();
    const state = getAppState();
    const { patternBookmarks } = state.notesDrawer;
    const problemNotes = Object.entries(state.problemNotes || {});

    const searchInput = h('input', {
      type: 'search',
      className: 'ui-input',
      placeholder: 'Search study notes, bookmarks, or problem notes...',
      value: filter,
      'aria-label': 'Search notes',
      onInput: (ev) => {
        filter = ev.target.value.toLowerCase();
        renderLists();
      },
    });

    // Quick add study note form
    const titleInput = h('input', {
      type: 'text',
      className: 'ui-input',
      placeholder: 'New study note title...',
      'aria-label': 'New study note title',
    });
    const bodyInput = h('textarea', {
      className: 'ui-textarea',
      placeholder: 'Write key invariants, edge cases, or formulas...',
      'aria-label': 'New study note body',
    });

    const addBtn = createButton({
      label: 'Save Study Note',
      icon: 'plus',
      variant: 'primary',
      size: 'sm',
      onClick: async () => {
        const title = titleInput.value.trim();
        const body = bodyInput.value.trim();
        if (!title) return;
        const next = [
          {
            id: `sn_${Date.now()}`,
            title,
            body,
            content: body,
            updatedAt: new Date().toISOString(),
          },
          ...getAppState().notesDrawer.studyNotes,
        ];
        await saveNotesDrawerData('studyNotes', next);
        titleInput.value = '';
        bodyInput.value = '';
        renderLists();
      },
    });

    const listsHost = h('div', {
      style: { display: 'flex', flexDirection: 'column', gap: '14px' },
    });

    const renderLists = () => {
      listsHost.replaceChildren();
      const cur = getAppState();
      const filteredStudy = cur.notesDrawer.studyNotes.filter(
        (n) =>
          !filter ||
          String(n.title || '')
            .toLowerCase()
            .includes(filter) ||
          String(n.body || n.content || '')
            .toLowerCase()
            .includes(filter)
      );

      listsHost.appendChild(
        h(
          'div',
          { className: 'ui-panel', style: { padding: '14px' } },
          h(
            'div',
            { style: { fontWeight: '600', marginBottom: '8px' } },
            `Study Notes (${filteredStudy.length})`
          ),
          filteredStudy.length === 0
            ? h('p', { className: 'page-sub' }, 'No study notes yet.')
            : h(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
                ...filteredStudy.map((note) =>
                  h(
                    'div',
                    {
                      style: {
                        padding: '10px',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        background: 'var(--bg)',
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
                      h('strong', null, note.title),
                      createButton({
                        icon: 'trash',
                        variant: 'icon',
                        size: 'sm',
                        ariaLabel: `Delete note ${note.title}`,
                        onClick: async () => {
                          const next = getAppState().notesDrawer.studyNotes.filter(
                            (x) => x.id !== note.id
                          );
                          await saveNotesDrawerData('studyNotes', next);
                          renderLists();
                        },
                      })
                    ),
                    h(
                      'p',
                      {
                        className: 'page-sub',
                        style: { marginTop: '6px', whiteSpace: 'pre-wrap' },
                      },
                      note.body || note.content || ''
                    )
                  )
                )
              )
        )
      );

      const filteredBm = patternBookmarks.filter(
        (b) => !filter || String(b).toLowerCase().includes(filter)
      );
      listsHost.appendChild(
        h(
          'div',
          { className: 'ui-panel', style: { padding: '14px' } },
          h(
            'div',
            { style: { fontWeight: '600', marginBottom: '8px' } },
            `Pattern Bookmarks (${filteredBm.length})`
          ),
          filteredBm.length === 0
            ? h('p', { className: 'page-sub' }, 'Bookmark patterns from Revision to pin them here.')
            : h(
                'div',
                { className: 'chip-row', style: { marginBottom: 0 } },
                ...filteredBm.map((bm) =>
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'ui-chip',
                      onClick: async () => {
                        const next = getAppState().notesDrawer.patternBookmarks.filter(
                          (x) => x !== bm
                        );
                        await saveNotesDrawerData('patternBookmarks', next);
                        renderLists();
                      },
                    },
                    createIcon('bookmark', { size: 13 }),
                    bm,
                    createIcon('xmark', { size: 12 })
                  )
                )
              )
        )
      );

      const filteredProb = problemNotes.filter(
        ([id, text]) =>
          !filter ||
          id.toLowerCase().includes(filter) ||
          String(text).toLowerCase().includes(filter)
      );
      listsHost.appendChild(
        h(
          'div',
          { className: 'ui-panel', style: { padding: '14px' } },
          h(
            'div',
            { style: { fontWeight: '600', marginBottom: '8px' } },
            `Problem Notes (${filteredProb.length})`
          ),
          filteredProb.length === 0
            ? h('p', { className: 'page-sub' }, 'Add notes on any problem in the Tracker.')
            : h(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
                ...filteredProb.slice(0, 20).map(([id, text]) =>
                  h(
                    'div',
                    {
                      style: {
                        padding: '8px 10px',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        background: 'var(--bg)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '8px',
                      },
                    },
                    h(
                      'div',
                      { style: { minWidth: 0 } },
                      h(
                        'div',
                        { style: { fontWeight: '600', fontSize: '12px' } },
                        `Problem #${id}`
                      ),
                      h(
                        'div',
                        { className: 'page-sub', style: { whiteSpace: 'pre-wrap' } },
                        String(text)
                      )
                    ),
                    createButton({
                      icon: 'trash',
                      variant: 'icon',
                      size: 'sm',
                      ariaLabel: `Clear note for problem ${id}`,
                      onClick: async () => {
                        await saveProblemNote(id, '');
                        renderLists();
                      },
                    })
                  )
                )
              )
        )
      );
    };

    wrap.append(
      searchInput,
      h(
        'div',
        {
          className: 'ui-panel',
          style: { padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' },
        },
        titleInput,
        bodyInput,
        h('div', { style: { display: 'flex', justifyContent: 'flex-end' } }, addBtn)
      ),
      listsHost
    );
    renderLists();
  };

  renderBody();
  return openDrawer({ title: 'Notes & Bookmarks', body: wrap });
}

export function mount(container) {
  container.replaceChildren(
    h(
      'div',
      { className: 'page-wrap' },
      h('h1', { className: 'page-title' }, 'Notes'),
      createButton({
        label: 'Open Notes Drawer',
        icon: 'notes',
        variant: 'primary',
        onClick: openNotesDrawer,
      })
    )
  );
}

export function unmount() {}
