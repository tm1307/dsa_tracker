import DOMPurify from 'dompurify';
import { marked } from 'marked';

/**
 * Render Markdown editorial into sanitized HTML nodes (marked + DOMPurify).
 * @param {HTMLElement} target
 * @param {string} markdown
 */
export function renderSanitizedMarkdown(target, markdown) {
  const rawHtml = marked.parse(String(markdown || ''), { async: false });
  const cleanHtml = DOMPurify.sanitize(rawHtml, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick'],
  });
  const doc = new DOMParser().parseFromString(`<div>${cleanHtml}</div>`, 'text/html');
  const wrapper = doc.body.firstElementChild;
  target.replaceChildren();
  if (wrapper) {
    for (const node of [...wrapper.childNodes]) {
      target.appendChild(document.importNode(node, true));
    }
  }
}
