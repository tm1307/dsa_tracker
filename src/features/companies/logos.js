import { h } from '../../ui/index.js';

/**
 * Brand visual config for all companies in the curriculum.
 * Uses local inline SVGs and crisp brand monograms so logos render instantaneously
 * offline and in tests with zero external requests or console errors.
 *
 * @type {Record<string, { bg: string, fg: string, border?: string, mono?: string, svg?: string }>}
 */
export const COMPANY_LOGOS = {
  // ── FAANG+ ──
  Google: {
    bg: '#ffffff',
    fg: '#4285f4',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path fill="#4285F4" d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.5c-.2 1.2-1 2.3-2 3v2.5h3.2c1.9-1.7 3.1-4.3 3.1-7.4z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.2-2.5c-.9.6-2.1 1-3.5 1-2.7 0-4.9-1.8-5.7-4.2H3v2.6C4.7 19.8 8.1 22 12 22z"/><path fill="#FBBC05" d="M6.3 13.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9V7.5H3C2.4 8.9 2 10.4 2 12s.4 3.1 1 4.5l3.3-2.6z"/><path fill="#EA4335" d="M12 5.9c1.5 0 2.8.5 3.9 1.5l2.9-2.9C17 2.9 14.7 2 12 2 8.1 2 4.7 4.2 3 7.5l3.3 2.6C7.1 7.7 9.3 5.9 12 5.9z"/></svg>`,
  },
  Amazon: {
    bg: '#232f3e',
    fg: '#ff9900',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><text x="12" y="13.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="13" fill="#ffffff">a</text><path d="M5.5 16.5c3.5 2.7 9.5 2.7 13 0" fill="none" stroke="#ff9900" stroke-width="2" stroke-linecap="round"/><path d="M16.3 15.8l2.5.4-.8 2.4" fill="none" stroke="#ff9900" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  Microsoft: {
    bg: '#1b1f23',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="8.5" height="8.5" fill="#f25022"/><rect x="12.5" y="3" width="8.5" height="8.5" fill="#7fba00"/><rect x="3" y="12.5" width="8.5" height="8.5" fill="#00a4ef"/><rect x="12.5" y="12.5" width="8.5" height="8.5" fill="#ffb900"/></svg>`,
  },
  Meta: {
    bg: '#0866ff',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M4 14.5c0-3.2 2-6.5 4.2-6.5 1.7 0 2.9 1.6 3.8 3.6.9-2 2.1-3.6 3.8-3.6C18 8 20 11.3 20 14.5c0 2-1.1 3.5-2.6 3.5-1.6 0-2.8-1.4-4-3.7l-1.4-2.6-1.4 2.6c-1.2 2.3-2.4 3.7-4 3.7C5.1 18 4 16.5 4 14.5z" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linejoin="round"/></svg>`,
  },
  Apple: {
    bg: '#111111',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path fill="#ffffff" d="M16.5 12.6c0-2 1.6-3 1.7-3.1-.9-1.4-2.4-1.6-2.9-1.6-1.2-.1-2.4.7-3 .7-.6 0-1.6-.7-2.6-.7-1.3 0-2.6.8-3.3 2-1.4 2.5-.4 6.1 1 8.1.7 1 1.5 2 2.5 2 1 0 1.4-.6 2.6-.6 1.2 0 1.5.6 2.6.6 1.1 0 1.8-1 2.4-1.9.8-1.1 1.1-2.2 1.1-2.3-.1-.1-2.1-.8-2.1-3.1zM14.4 6.6c.6-.7 1-1.7.8-2.6-.8 0-1.8.6-2.4 1.2-.5.6-1 1.6-.8 2.5.9.1 1.8-.4 2.4-1.1z"/></svg>`,
  },
  Netflix: {
    bg: '#141414',
    fg: '#e50914',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path fill="#b20710" d="M7 3h3.2v18H7z"/><path fill="#b20710" d="M13.8 3H17v18h-3.2z"/><path fill="#e50914" d="M7 3h3.2L17 21h-3.2z"/></svg>`,
  },

  // ── Top Tech ──
  Adobe: {
    bg: '#fa0f00',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path fill="#ffffff" d="M4 4h6L4 19zm16 0h-6l6 15zm-8 5.2L15.8 19h-2.5l-1.1-2.9H9.5z"/></svg>`,
  },
  Uber: {
    bg: '#000000',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><text x="12" y="15.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="8.5" letter-spacing="-0.3" fill="#ffffff">Uber</text></svg>`,
  },
  Bloomberg: {
    bg: '#1c1c1c',
    fg: '#ffffff',
    mono: 'BB',
  },
  Atlassian: {
    bg: '#0052cc',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path fill="#ffffff" opacity="0.72" d="M8.5 11.4c-.4-.5-1.1-.4-1.4.2L4 18c-.2.5.1 1 .6 1h4.6c.4 0 .7-.2.8-.6.6-1.9.1-4.8-1.5-7z"/><path fill="#ffffff" d="M12.6 5.2c-1 1.6-1.4 3.8-.8 6.1l2.7 7.1c.1.4.5.6.9.6H20c.5 0 .8-.5.6-1L14.2 5.2c-.3-.7-1.2-.7-1.6 0z"/></svg>`,
  },
  Salesforce: {
    bg: '#00a1e0',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path fill="#ffffff" d="M10.2 8.2a3.3 3.3 0 0 1 5.7.9 2.9 2.9 0 0 1 3.5 2.8 3 3 0 0 1-3 3H7.2a2.6 2.6 0 0 1-.4-5.2 3.1 3.1 0 0 1 3.4-1.5z"/></svg>`,
  },
  Oracle: {
    bg: '#c74634',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><rect x="4.5" y="8" width="15" height="8" rx="4" fill="none" stroke="#ffffff" stroke-width="2.4"/></svg>`,
  },
  LinkedIn: {
    bg: '#0a66c2',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><text x="12" y="16.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="13" fill="#ffffff">in</text></svg>`,
  },
  Spotify: {
    bg: '#1db954',
    fg: '#191414',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 9.2c4.4-1.3 9.4-1 13.2 1.1" fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round"/><path d="M6.8 12.7c3.6-1 7.6-.8 10.6 1" fill="none" stroke="#111111" stroke-width="1.8" stroke-linecap="round"/><path d="M8 16c2.7-.7 5.7-.6 8 .8" fill="none" stroke="#111111" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  },
  Snap: {
    bg: '#fffc00',
    fg: '#111111',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M12 5.2c2.2 0 3.7 1.6 3.7 3.8v1.5l1.2.4c.3.1.3.6 0 .8l-1.1.5c.4 1.4 1.3 2.5 2.5 3 .3.1.3.6 0 .8-.9.4-1.6.6-2 1.2-.2.3-.5.4-.9.3-1-.2-1.8.4-3.4.4s-2.4-.6-3.4-.4c-.4.1-.7 0-.9-.3-.4-.6-1.1-.8-2-1.2-.3-.2-.3-.7 0-.8 1.2-.5 2.1-1.6 2.5-3l-1.1-.5c-.3-.2-.3-.7 0-.8l1.2-.4V9c0-2.2 1.5-3.8 3.7-3.8z" fill="#ffffff" stroke="#111111" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  },
  ByteDance: {
    bg: '#111827',
    fg: '#3c8cff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="5" width="2.8" height="14" rx="1" fill="#325ab4"/><rect x="8.8" y="9" width="2.8" height="10" rx="1" fill="#00c8d7"/><rect x="13.4" y="12" width="2.8" height="7" rx="1" fill="#3c8cff"/><rect x="17.8" y="6" width="2.8" height="13" rx="1" fill="#00f2ea"/></svg>`,
  },
  TikTok: {
    bg: '#010101',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M14.2 5v9.2a3.2 3.2 0 1 1-2.5-3.1" fill="none" stroke="#25f4ee" stroke-width="2.1" stroke-linecap="round"/><path d="M14.2 5c.6 2.1 2.2 3.4 4.1 3.7" fill="none" stroke="#25f4ee" stroke-width="2.1" stroke-linecap="round"/><path d="M15 5.6v9.2a3.2 3.2 0 1 1-2.5-3.1" fill="none" stroke="#fe2c55" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  },
  Airbnb: {
    bg: '#ff385c',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M12 5.2c1.2 0 2.5 2.5 4.4 6.5 1.3 2.7 1.8 4.4 1.3 5.5-.5 1.2-1.8 1.9-3.1 1.6-1.1-.2-1.9-.9-2.6-2-.7 1.1-1.5 1.8-2.6 2-1.3.3-2.6-.4-3.1-1.6-.5-1.1 0-2.8 1.3-5.5 1.9-4 3.2-6.5 4.4-6.5z" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linejoin="round"/><circle cx="12" cy="13.2" r="1.5" fill="none" stroke="#ffffff" stroke-width="1.6"/></svg>`,
  },
  DoorDash: {
    bg: '#ff3008',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path fill="#ffffff" d="M4.5 9.2h10.2c2.8 0 4.8 1.5 4.8 3.6s-2 3.6-4.8 3.6H8.8c-.5 0-.9-.3-1.1-.7l-1.3-2.2h8c.8 0 1.4-.4 1.4-.9s-.6-.9-1.4-.9H5.6c-.6 0-1.1-.5-1.1-1.1v-.4z"/></svg>`,
  },
  Stripe: {
    bg: '#635bff',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><text x="12" y="17.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="16" fill="#ffffff">S</text></svg>`,
  },
  Databricks: {
    bg: '#1b3139',
    fg: '#ff3621',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M12 4.5 19.5 8.6 12 12.7 4.5 8.6z" fill="none" stroke="#ff3621" stroke-width="1.8" stroke-linejoin="round"/><path d="M4.5 12.4 12 16.5l7.5-4.1" fill="none" stroke="#ff3621" stroke-width="1.8" stroke-linejoin="round"/><path d="M4.5 16 12 20l7.5-4" fill="none" stroke="#ff3621" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  },
  Snowflake: {
    bg: '#29b5e8',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="12" r="2.2" fill="#29b5e8" stroke="#ffffff" stroke-width="1.8"/></svg>`,
  },
  OpenAI: {
    bg: '#10a37f',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><polygon points="12,4.2 18.8,8.1 18.8,15.9 12,19.8 5.2,15.9 5.2,8.1" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.8" fill="none" stroke="#ffffff" stroke-width="1.6"/></svg>`,
  },
  Nvidia: {
    bg: '#76b900',
    fg: '#111111',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 12c2.2-3.5 5.4-5.2 9.5-5.2 2.4 0 4.4.8 5.5 2-1.9 3.6-5.2 5.4-9.5 5.4-2.2 0-4-.7-5.5-2.2z" fill="none" stroke="#111111" stroke-width="1.9" stroke-linejoin="round"/><circle cx="12.5" cy="11.2" r="2.2" fill="#111111"/></svg>`,
  },
  Intel: {
    bg: '#0068b5',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><text x="12" y="15.2" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="8.2" fill="#ffffff">intel</text></svg>`,
  },
  Tesla: {
    bg: '#cc0000',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 7.2c4.5-1.3 10.5-1.3 15 0l-.8 1.9c-2.6-.7-4.7-.8-6.7-.8-2 0-4.1.1-6.7.8z" fill="#ffffff"/><path d="M10.4 8.6h3.2L12 19.2z" fill="#ffffff"/></svg>`,
  },

  // ── Finance ──
  'Goldman Sachs': { bg: '#7399c6', fg: '#0c1c2c', mono: 'GS' },
  'Morgan Stanley': { bg: '#002f6c', fg: '#ffffff', mono: 'MS' },
  'J.P. Morgan': { bg: '#111827', fg: '#f5f5f5', mono: 'JPM' },
  'DE Shaw': { bg: '#0f172a', fg: '#38bdf8', mono: 'DES' },
  Citadel: { bg: '#003a70', fg: '#ffffff', mono: 'CT' },
  'Two Sigma': { bg: '#111827', fg: '#00b4d8', mono: '2Σ' },
  'Jane Street': { bg: '#004b87', fg: '#ffffff', mono: 'JS' },
  'Tower Research Capital': { bg: '#1e293b', fg: '#f59e0b', mono: 'TRC' },
  BlackRock: { bg: '#000000', fg: '#ffffff', mono: 'BR' },
  Visa: {
    bg: '#1a1f71',
    fg: '#f7b600',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><text x="12" y="15.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="900" font-style="italic" font-size="8.2" fill="#f7b600">VISA</text></svg>`,
  },
  PayPal: {
    bg: '#003087',
    fg: '#0079c1',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><text x="10.2" y="16.2" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="900" font-style="italic" font-size="12" fill="#ffffff">P</text><text x="14.2" y="17.8" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="900" font-style="italic" font-size="12" fill="#38bdf8">P</text></svg>`,
  },
  Mastercard: {
    bg: '#1f1f1f',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><circle cx="9.2" cy="12" r="5.2" fill="#eb001b"/><circle cx="14.8" cy="12" r="5.2" fill="#f79e1b" fill-opacity="0.88"/></svg>`,
  },
  'Capital One': { bg: '#004977', fg: '#ffffff', mono: 'C1' },
  Robinhood: {
    bg: '#00c805',
    fg: '#0b0b0b',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M16.8 5.2c-4.5 1-7.8 4.4-9.2 9.4l-1.4 4.2 3.2-2.6c3.7-1.2 6.8-4.5 7.4-11z" fill="#0b0b0b"/></svg>`,
  },
  Coinbase: {
    bg: '#0052ff',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="6" fill="none" stroke="#ffffff" stroke-width="2.6"/><rect x="12" y="10" width="7" height="4" fill="#0052ff"/></svg>`,
  },

  // ── Indian ──
  Flipkart: { bg: '#2874f0', fg: '#ffe500', mono: 'F' },
  'Walmart Labs': {
    bg: '#0071ce',
    fg: '#ffc220',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M12 4.5v4M12 15.5v4M5.5 8.2l3.4 2M15.1 13.8l3.4 2M18.5 8.2l-3.4 2M8.9 13.8l-3.4 2" stroke="#ffc220" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  },
  Paytm: { bg: '#00baf2', fg: '#002e6e', mono: 'PTM' },
  Swiggy: { bg: '#fc8019', fg: '#ffffff', mono: 'S' },
  Zomato: { bg: '#e23744', fg: '#ffffff', mono: 'Z' },
  PhonePe: { bg: '#5f259f', fg: '#ffffff', mono: 'पे' },
  Myntra: { bg: '#ff3f6c', fg: '#ffffff', mono: 'M' },
  Dream11: { bg: '#e11d48', fg: '#ffffff', mono: 'D11' },
  Meesho: { bg: '#570d48', fg: '#f43397', mono: 'm' },
  Razorpay: {
    bg: '#072654',
    fg: '#3395ff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path fill="#3395ff" d="M13.5 4.5 7 13.5h5L10.5 19.5 17 10.5h-5z"/></svg>`,
  },
  CRED: { bg: '#0f0f0f', fg: '#ffffff', mono: 'CR' },
  Zepto: { bg: '#3c006b', fg: '#ff3269', mono: 'Zp' },
  Groww: {
    bg: '#00d09c',
    fg: '#111827',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M5 16.5l5-5 3.5 3.5 5.5-6.5" fill="none" stroke="#111827" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  ShareChat: { bg: '#1e1b4b', fg: '#f97316', mono: 'SC' },
  Juspay: { bg: '#0a0a0a', fg: '#38bdf8', mono: 'JP' },
  Zoho: { bg: '#111827', fg: '#facc15', mono: 'ZH' },
  Infosys: { bg: '#007cc3', fg: '#ffffff', mono: 'Inf' },
  TCS: { bg: '#1e3a8a', fg: '#ffffff', mono: 'TCS' },
  Wipro: { bg: '#341f64', fg: '#ffffff', mono: 'W' },
  Accenture: {
    bg: '#a100ff',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M7.5 6.5l9 5.5-9 5.5" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  HCL: { bg: '#0056b3', fg: '#ffffff', mono: 'HCL' },

  // ── Consulting & Enterprise ──
  Samsung: { bg: '#1428a0', fg: '#ffffff', mono: 'S' },
  Cisco: {
    bg: '#049fd9',
    fg: '#ffffff',
    svg: `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M5 11v4M8 8v7M11 10v5M14 7v8M17 10v5M20 11v4" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  },
  IBM: { bg: '#054ada', fg: '#ffffff', mono: 'IBM' },
  Qualcomm: { bg: '#3253dc', fg: '#ffffff', mono: 'Q' },
  Intuit: { bg: '#236cff', fg: '#ffffff', mono: 'IN' },
  ServiceNow: { bg: '#032d42', fg: '#62d84e', mono: 'SN' },
  VMware: { bg: '#607078', fg: '#ffffff', mono: 'VM' },
  SAP: { bg: '#0faaff', fg: '#0c2340', mono: 'SAP' },
  Deloitte: { bg: '#000000', fg: '#86bc25', mono: 'D.' },
  Cognizant: { bg: '#0033a0', fg: '#64c2ff', mono: 'CTS' },
};

function getInitials(name) {
  const words = name.trim().split(/\s+/);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

/**
 * Safely render a company's logo badge as a DOM element without innerHTML.
 * @param {string} name
 * @param {{ size?: 'sm' | 'md' | 'lg', className?: string }} [opts]
 * @returns {HTMLElement}
 */
export function createCompanyLogo(name, opts = {}) {
  const { size = 'md', className = '' } = opts;
  const spec = COMPANY_LOGOS[name] || {
    bg: 'var(--surface-2)',
    fg: 'var(--text)',
    mono: getInitials(name),
  };

  const classes = ['company-logo', `company-logo-${size}`];
  if (className) classes.push(className);

  const badge = h('span', {
    className: classes.join(' '),
    'aria-hidden': 'true',
    style: {
      background: spec.bg,
      color: spec.fg,
    },
  });

  if (spec.svg) {
    const doc = new DOMParser().parseFromString(spec.svg, 'image/svg+xml');
    const svgEl = doc.documentElement;
    if (svgEl && svgEl.nodeName.toLowerCase() === 'svg') {
      badge.appendChild(document.importNode(svgEl, true));
      return badge;
    }
  }

  const label = spec.mono || getInitials(name);
  const textSpan = h(
    'span',
    {
      className: `company-logo-text ${label.length >= 3 ? 'compact' : ''}`,
    },
    label
  );
  badge.appendChild(textSpan);
  return badge;
}
