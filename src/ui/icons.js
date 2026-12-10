import arrowLeft from 'iconoir/icons/regular/arrow-left.svg?raw';
import arrowRight from 'iconoir/icons/regular/arrow-right.svg?raw';
import book from 'iconoir/icons/regular/book.svg?raw';
import bookmark from 'iconoir/icons/regular/bookmark.svg?raw';
import calendar from 'iconoir/icons/regular/calendar.svg?raw';
import checkCircle from 'iconoir/icons/regular/check-circle.svg?raw';
import check from 'iconoir/icons/regular/check.svg?raw';
import circle from 'iconoir/icons/regular/circle.svg?raw';
import code from 'iconoir/icons/regular/code.svg?raw';
import cube from 'iconoir/icons/regular/cube.svg?raw';
import download from 'iconoir/icons/regular/download.svg?raw';
import eye from 'iconoir/icons/regular/eye.svg?raw';
import fireFlame from 'iconoir/icons/regular/fire-flame.svg?raw';
import github from 'iconoir/icons/regular/github.svg?raw';
import halfMoon from 'iconoir/icons/regular/half-moon.svg?raw';
import helpCircle from 'iconoir/icons/regular/help-circle.svg?raw';
import home from 'iconoir/icons/regular/home.svg?raw';
import key from 'iconoir/icons/regular/key.svg?raw';
import lightBulb from 'iconoir/icons/regular/light-bulb.svg?raw';
import list from 'iconoir/icons/regular/list.svg?raw';
import lock from 'iconoir/icons/regular/lock.svg?raw';
import menu from 'iconoir/icons/regular/menu.svg?raw';
import navArrowDown from 'iconoir/icons/regular/nav-arrow-down.svg?raw';
import navArrowLeft from 'iconoir/icons/regular/nav-arrow-left.svg?raw';
import navArrowRight from 'iconoir/icons/regular/nav-arrow-right.svg?raw';
import notes from 'iconoir/icons/regular/notes.svg?raw';
import openNewWindow from 'iconoir/icons/regular/open-new-window.svg?raw';
import pause from 'iconoir/icons/regular/pause.svg?raw';
import play from 'iconoir/icons/regular/play.svg?raw';
import plus from 'iconoir/icons/regular/plus.svg?raw';
import refresh from 'iconoir/icons/regular/refresh.svg?raw';
import repeat from 'iconoir/icons/regular/repeat.svg?raw';
import search from 'iconoir/icons/regular/search.svg?raw';
import settings from 'iconoir/icons/regular/settings.svg?raw';
import sidebarCollapse from 'iconoir/icons/regular/sidebar-collapse.svg?raw';
import sidebarExpand from 'iconoir/icons/regular/sidebar-expand.svg?raw';
import soundHigh from 'iconoir/icons/regular/sound-high.svg?raw';
import star from 'iconoir/icons/regular/star.svg?raw';
import sunLight from 'iconoir/icons/regular/sun-light.svg?raw';
import terminal from 'iconoir/icons/regular/terminal.svg?raw';
import textSize from 'iconoir/icons/regular/text-size.svg?raw';
import trash from 'iconoir/icons/regular/trash.svg?raw';
import trophy from 'iconoir/icons/regular/trophy.svg?raw';
import upload from 'iconoir/icons/regular/upload.svg?raw';
import warningTriangle from 'iconoir/icons/regular/warning-triangle.svg?raw';
import xmark from 'iconoir/icons/regular/xmark.svg?raw';

export const ICON_MAP = {
  'arrow-left': arrowLeft,
  'arrow-right': arrowRight,
  book,
  bookmark,
  calendar,
  check,
  'check-circle': checkCircle,
  circle,
  code,
  cube,
  download,
  eye,
  'fire-flame': fireFlame,
  github,
  'half-moon': halfMoon,
  'help-circle': helpCircle,
  home,
  key,
  'light-bulb': lightBulb,
  list,
  lock,
  menu,
  'nav-arrow-down': navArrowDown,
  'nav-arrow-left': navArrowLeft,
  'nav-arrow-right': navArrowRight,
  notes,
  'open-new-window': openNewWindow,
  pause,
  play,
  plus,
  refresh,
  repeat,
  search,
  settings,
  'sidebar-collapse': sidebarCollapse,
  'sidebar-expand': sidebarExpand,
  'sound-high': soundHigh,
  star,
  'sun-light': sunLight,
  terminal,
  'text-size': textSize,
  trash,
  trophy,
  upload,
  'warning-triangle': warningTriangle,
  xmark,
};

/**
 * Create an accessible inline Iconoir SVG element without innerHTML.
 * @param {keyof typeof ICON_MAP} name
 * @param {{ size?: number, label?: string, className?: string }} [opts]
 * @returns {SVGElement | HTMLElement}
 */
export function createIcon(name, opts = {}) {
  const { size = 16, label = '', className = '' } = opts;
  const raw = ICON_MAP[name] || ICON_MAP.circle;
  const doc = new DOMParser().parseFromString(raw, 'image/svg+xml');
  const svg = doc.documentElement;
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.classList.add('ui-icon');
  if (className) {
    for (const cls of className.split(/\s+/).filter(Boolean)) {
      svg.classList.add(cls);
    }
  }
  if (label) {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', label);
  } else {
    svg.setAttribute('aria-hidden', 'true');
  }
  svg.setAttribute('focusable', 'false');
  return document.importNode(svg, true);
}
