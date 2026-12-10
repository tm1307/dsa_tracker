/**
 * Lazy-loaded CodeMirror 6 editor wrapper.
 * Heavy CodeMirror packages are loaded dynamically only when a Lab opens.
 * @param {HTMLElement} parent
 * @param {{ doc: string, language: string, fontSize?: number, onChange: (value: string) => void }} opts
 */
export async function createCodeEditor(parent, opts) {
  const [
    { EditorState, Compartment },
    { EditorView, keymap, lineNumbers, highlightActiveLine },
    { defaultKeymap, history, historyKeymap },
    { javascript },
    { html },
    { css },
  ] = await Promise.all([
    import('@codemirror/state'),
    import('@codemirror/view'),
    import('@codemirror/commands'),
    import('@codemirror/lang-javascript'),
    import('@codemirror/lang-html'),
    import('@codemirror/lang-css'),
  ]);

  const langCompartment = new Compartment();
  const fontCompartment = new Compartment();

  const resolveLang = (lang) => {
    const l = String(lang || '').toLowerCase();
    if (l === 'html') return html();
    if (l === 'css') return css();
    if (l === 'javascript' || l === 'js') return javascript();
    return [];
  };

  const makeTheme = (px) =>
    EditorView.theme({
      '&': {
        backgroundColor: 'var(--surface)',
        color: 'var(--text)',
        fontFamily: 'var(--font-mono)',
        fontSize: `${px}px`,
        height: '100%',
        minHeight: '280px',
      },
      '.cm-scroller': {
        overflow: 'auto',
        fontFamily: 'var(--font-mono)',
        lineHeight: '1.6',
      },
      '.cm-content': {
        caretColor: 'var(--accent)',
        padding: '12px 0',
      },
      '.cm-gutters': {
        backgroundColor: 'var(--bg)',
        color: 'var(--muted)',
        borderRight: '1px solid var(--border)',
      },
      '.cm-activeLine': {
        backgroundColor: 'var(--surface-2)',
      },
      '.cm-activeLineGutter': {
        backgroundColor: 'var(--surface-2)',
        color: 'var(--text)',
      },
    });

  let suppressChange = false;
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc: opts.doc || '',
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        history(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        langCompartment.of(resolveLang(opts.language)),
        fontCompartment.of(makeTheme(opts.fontSize || 14)),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !suppressChange && typeof opts.onChange === 'function') {
            opts.onChange(update.state.doc.toString());
          }
        }),
      ],
    }),
  });

  return {
    setDocument(doc, language) {
      suppressChange = true;
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: doc || '' },
        effects: langCompartment.reconfigure(resolveLang(language)),
      });
      suppressChange = false;
    },
    setFontSize(px) {
      view.dispatch({
        effects: fontCompartment.reconfigure(makeTheme(px)),
      });
    },
    getValue() {
      return view.state.doc.toString();
    },
    focus() {
      view.focus();
    },
    destroy() {
      view.destroy();
    },
  };
}
