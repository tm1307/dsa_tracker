import re

with open('/Users/tanvi/Downloads/dsa_tracker/styles.css', 'r') as f:
    content = f.read()

new_css = """
  /* ═══ CP TRACKER STYLES ═══ */

  .cp-tracker-wrap {
    margin-bottom: 24px;
    margin-top: 8px;
  }

  .cp-overall-progress {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 16px 20px;
    margin-bottom: 24px;
  }

  .cp-band-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 24px;
  }

  .cp-band-btn {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 8px 14px;
    color: var(--muted);
    cursor: pointer;
    transition: all 0.2s;
    font-family: var(--font);
    font-weight: 500;
    white-space: nowrap;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
  }
  
  .cp-band-btn:hover {
    border-color: var(--accent);
    color: var(--text);
    background: rgba(14, 165, 233, 0.05);
  }
  
  .cp-band-btn.active {
    border-color: var(--accent);
    color: var(--text);
    background: rgba(14, 165, 233, 0.1);
  }
  
  .cp-band-btn .cb-label {
    font-weight: 500;
  }
  
  .cp-band-btn .cb-prog {
    font-family: var(--mono);
    font-size: 11px;
    opacity: 0.6;
    background: var(--glass);
    padding: 2px 6px;
    border-radius: 4px;
  }

  .cp-cf-badge {
    margin-left: auto;
    padding: 4px 10px;
    border-radius: 6px;
    color: var(--accent);
    font-size: 11px;
    font-weight: 600;
    text-decoration: none;
    background: transparent;
    transition: all 0.2s;
  }
  
  .cp-cf-badge:hover {
    background: rgba(14,165,233,0.1);
  }

"""

# We'll use a regex to match from .cp-tracker-wrap { to .cp-cf-badge:hover { ... }
pattern = re.compile(r'\.cp-tracker-wrap\s*\{.*?\.cp-cf-badge:hover\s*\{.*?\}', re.DOTALL)
new_content = pattern.sub(new_css.strip(), content)

with open('/Users/tanvi/Downloads/dsa_tracker/styles.css', 'w') as f:
    f.write(new_content)
