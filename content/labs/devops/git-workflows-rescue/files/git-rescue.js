function pickGitCommand(scenario) {
  // TODO: return safe Git command for each rescue scenario (or null)
  return null;
}

function resolveConflictMarkers(text, strategy = 'ours') {
  // TODO: resolve <<<<<<< / ======= / >>>>>>> blocks
  return text;
}

function revertCommitHistory(commits = [], targetId) {
  // TODO: append a non-destructive revert commit without deleting existing commits
  return commits.slice();
}

module.exports = { pickGitCommand, resolveConflictMarkers, revertCommitHistory };
