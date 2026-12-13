const GIT_COMMANDS = {
  'revert-public': 'git revert HEAD',
  'undo-keep-staged': 'git reset --soft HEAD~1',
  'abort-merge': 'git merge --abort',
  'abort-rebase': 'git rebase --abort',
  'find-lost-commit': 'git reflog',
  'save-wip': 'git stash push',
  'apply-single-commit': 'git cherry-pick',
  'squash-interactive': 'git rebase -i',
};

function pickGitCommand(scenario) {
  return Object.prototype.hasOwnProperty.call(GIT_COMMANDS, scenario)
    ? GIT_COMMANDS[scenario]
    : null;
}

function resolveConflictMarkers(text, strategy = 'ours') {
  const re = /<<<<<<< [^\n]*\n([\s\S]*?)\n=======\n([\s\S]*?)\n>>>>>>> [^\n]*/g;
  return String(text || '').replace(re, (_, ours, theirs) => {
    if (strategy === 'theirs') return theirs;
    if (strategy === 'both') return `${ours}\n${theirs}`;
    return ours;
  });
}

function revertCommitHistory(commits = [], targetId) {
  const copy = commits.slice();
  const target = copy.find((c) => c.id === targetId);
  if (!target) return copy;
  copy.push({
    id: 'rev_' + targetId,
    reverts: targetId,
    message: `Revert "${target.message}"`,
  });
  return copy;
}

module.exports = { pickGitCommand, resolveConflictMarkers, revertCommitHistory };
