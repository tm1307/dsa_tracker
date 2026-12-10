import { createIcon } from './icons.js';

/**
 * Safe DOM element builder. Text children are always inserted via Text nodes.
 * @param {string} tag
 * @param {Record<string, unknown> | null} [props]
 * @param {...(Node | string | number | null | undefined | false)} children
 * @returns {HTMLElement}
 */
export function h(tag, props = null, ...children) {
  const el = document.createElement(tag);
  if (props) {
    for (const [key, val] of Object.entries(props)) {
      if (val === null || val === undefined || val === false) continue;
      if (key === 'className') {
        el.className = String(val);
      } else if (key === 'style' && typeof val === 'object') {
        Object.assign(el.style, val);
      } else if (key.startsWith('on') && typeof val === 'function') {
        el.addEventListener(key.slice(2).toLowerCase(), val);
      } else if (val === true) {
        el.setAttribute(key, '');
      } else {
        el.setAttribute(key, String(val));
      }
    }
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      el.appendChild(document.createTextNode(String(child)));
    } else {
      el.appendChild(child);
    }
  }
  return el;
}

/**
 * Create an accessible button with optional Iconoir icon.
 * @param {{
 *   label?: string,
 *   icon?: string,
 *   variant?: 'primary' | 'secondary' | 'default' | 'icon',
 *   size?: 'sm' | 'md',
 *   ariaLabel?: string,
 *   title?: string,
 *   type?: 'button' | 'submit',
 *   className?: string,
 *   onClick?: (ev: MouseEvent) => void
 * }} opts
 * @returns {HTMLButtonElement}
 */
export function createButton(opts = {}) {
  const {
    label = '',
    icon = '',
    variant = 'default',
    size = 'md',
    ariaLabel = '',
    title = '',
    type = 'button',
    className = '',
    onClick,
  } = opts;

  const classes = ['ui-btn'];
  if (variant === 'primary') classes.push('ui-btn-primary');
  else if (variant === 'secondary') classes.push('ui-btn-secondary');
  else if (variant === 'icon') classes.push('ui-btn-icon');
  if (size === 'sm') classes.push('ui-btn-sm');
  if (className) classes.push(className);

  const children = [];
  if (icon) children.push(createIcon(icon, { size: 16 }));
  if (label) children.push(label);

  return /** @type {HTMLButtonElement} */ (
    h(
      'button',
      {
        type,
        className: classes.join(' '),
        'aria-label': ariaLabel || undefined,
        title: title || ariaLabel || undefined,
        onClick,
      },
      ...children
    )
  );
}

/**
 * Create an ARIA-compliant segmented tablist with Left/Right/Home/End keyboard navigation.
 * @param {{
 *   ariaLabel: string,
 *   tabs: Array<{ id: string, label: string, icon?: string }>,
 *   activeId: string,
 *   onChange: (id: string) => void
 * }} opts
 * @returns {HTMLElement}
 */
export function createTabs({ ariaLabel, tabs, activeId, onChange }) {
  let currentId = activeId;
  const buttons = new Map();

  const tablist = h('div', {
    className: 'ui-tabs',
    role: 'tablist',
    'aria-label': ariaLabel,
  });

  const select = (id, moveFocus = false) => {
    currentId = id;
    for (const [tid, btn] of buttons.entries()) {
      const selected = tid === currentId;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) btn.focus();
    }
    if (typeof onChange === 'function') onChange(id);
  };

  tabs.forEach((tab, idx) => {
    const selected = tab.id === currentId;
    const btn = h(
      'button',
      {
        type: 'button',
        role: 'tab',
        className: 'ui-tab',
        id: `tab-${tab.id}`,
        'aria-selected': selected ? 'true' : 'false',
        tabIndex: selected ? 0 : -1,
        onClick: () => select(tab.id, false),
        onKeyDown: (ev) => {
          if (ev.key === 'ArrowRight') {
            ev.preventDefault();
            select(tabs[(idx + 1) % tabs.length].id, true);
          } else if (ev.key === 'ArrowLeft') {
            ev.preventDefault();
            select(tabs[(idx - 1 + tabs.length) % tabs.length].id, true);
          } else if (ev.key === 'Home') {
            ev.preventDefault();
            select(tabs[0].id, true);
          } else if (ev.key === 'End') {
            ev.preventDefault();
            select(tabs[tabs.length - 1].id, true);
          }
        },
      },
      tab.icon ? createIcon(tab.icon, { size: 15 }) : null,
      tab.label
    );
    buttons.set(tab.id, btn);
    tablist.appendChild(btn);
  });

  return tablist;
}

function trapFocusAndEscape(container, onClose) {
  const prevFocus = document.activeElement;
  const focusableSelector =
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  const onKeyDown = (ev) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      close();
      return;
    }
    if (ev.key === 'Tab') {
      const list = [...container.querySelectorAll(focusableSelector)];
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (ev.shiftKey && document.activeElement === first) {
        ev.preventDefault();
        last.focus();
      } else if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault();
        first.focus();
      }
    }
  };

  function close() {
    document.removeEventListener('keydown', onKeyDown);
    if (container.parentElement) container.parentElement.remove();
    if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    if (typeof onClose === 'function') onClose();
  }

  document.addEventListener('keydown', onKeyDown);
  const first = container.querySelector(focusableSelector);
  if (first) requestAnimationFrame(() => first.focus());
  return close;
}

/**
 * Open an accessible modal dialog with Escape handling and focus restoration.
 */
export function openDialog({ title, body, actions = [], onClose }) {
  let closeFn = () => {};
  const closeBtn = createButton({
    icon: 'xmark',
    variant: 'icon',
    ariaLabel: 'Close dialog',
    onClick: () => closeFn(),
  });
  const dialog = h(
    'div',
    {
      className: 'ui-dialog',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': title,
    },
    h(
      'div',
      { className: 'ui-dialog-head' },
      h('h2', { className: 'ui-dialog-title' }, title),
      closeBtn
    ),
    body,
    actions.length > 0 ? h('div', { className: 'ui-dialog-actions' }, ...actions) : null
  );
  const backdrop = h(
    'div',
    {
      className: 'ui-backdrop',
      onClick: (ev) => {
        if (ev.target === backdrop) closeFn();
      },
    },
    dialog
  );
  document.body.appendChild(backdrop);
  closeFn = trapFocusAndEscape(dialog, onClose);
  return { close: closeFn, dialog };
}

/**
 * Open an accessible side drawer with Escape handling and focus restoration.
 */
export function openDrawer({ title, body, onClose }) {
  let closeFn = () => {};
  const closeBtn = createButton({
    icon: 'xmark',
    variant: 'icon',
    ariaLabel: 'Close drawer',
    onClick: () => closeFn(),
  });
  const drawer = h(
    'div',
    {
      className: 'ui-drawer',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': title,
    },
    h(
      'div',
      { className: 'ui-dialog-head' },
      h('h2', { className: 'ui-dialog-title' }, title),
      closeBtn
    ),
    body
  );
  const backdrop = h(
    'div',
    {
      className: 'ui-drawer-backdrop',
      onClick: (ev) => {
        if (ev.target === backdrop) closeFn();
      },
    },
    drawer
  );
  document.body.appendChild(backdrop);
  closeFn = trapFocusAndEscape(drawer, onClose);
  return { close: closeFn, drawer };
}

/**
 * Render an icon-only external platform link (LeetCode, GeeksforGeeks, Codeforces).
 * Uses CSS mask-image with the platform brand mark and zero visible text label.
 * @param {'lc' | 'gfg' | 'cf'} platform
 * @param {string} url
 * @param {string} [name]
 * @returns {HTMLAnchorElement}
 */
export function createPlatformLink(platform, url, name = '') {
  const labels = {
    lc: 'LeetCode',
    gfg: 'GeeksforGeeks',
    cf: 'Codeforces',
  };
  const label = labels[platform] || 'Problem Link';
  const aria = name ? `Open ${name} on ${label}` : `Open on ${label}`;
  return /** @type {HTMLAnchorElement} */ (
    h(
      'a',
      {
        href: url,
        target: '_blank',
        rel: 'noopener noreferrer',
        className: `ui-btn ui-btn-icon ui-btn-sm link-btn link-${platform}`,
        title: label,
        'aria-label': aria,
      },
      h('span', { className: `platform-ico platform-ico-${platform}`, 'aria-hidden': 'true' })
    )
  );
}
