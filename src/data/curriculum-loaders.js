let _problemsPromise;
let _companiesPromise;
let _cpPromise;
let _subjectsPromise;
let _patternsPromise;
let _dryRunsPromise;

export function loadProblems() {
  if (!_problemsPromise) _problemsPromise = import('../../content/curriculum/problems.js');
  return _problemsPromise;
}

export function loadCompanies() {
  if (!_companiesPromise) _companiesPromise = import('../../content/curriculum/companies.js');
  return _companiesPromise;
}

export function loadCp() {
  if (!_cpPromise) _cpPromise = import('../../content/curriculum/cp.js');
  return _cpPromise;
}

export function loadSubjects() {
  if (!_subjectsPromise) _subjectsPromise = import('../../content/curriculum/subjects.js');
  return _subjectsPromise;
}

export function loadPatterns() {
  if (!_patternsPromise) _patternsPromise = import('../../content/curriculum/patterns.js');
  return _patternsPromise;
}

function injectScriptOnce(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-lazy-src="${src}"]`);
    if (existing) {
      resolve();
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.dataset.lazySrc = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed loading ${src}`));
    document.head.appendChild(s);
  });
}

/**
 * Lazy-load pattern dry-run scripts only when a user opens a pattern detail view.
 */
export function loadPatternDryRuns() {
  if (!_dryRunsPromise) {
    _dryRunsPromise = Promise.all([
      injectScriptOnce('/pattern_dryruns_1.js'),
      injectScriptOnce('/pattern_dryruns_2.js'),
      injectScriptOnce('/pattern_dryruns_3.js'),
      injectScriptOnce('/pattern_dryruns_4.js'),
    ]).then(() => injectScriptOnce('/pattern_animator.js'));
  }
  return _dryRunsPromise;
}
