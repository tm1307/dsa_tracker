# Git Mastery: Merge, Rebase, Revert & Rescue

Cheat sheet of the exact scenarios developers hit every week:
- **Undo last commit, keep changes staged**: `git reset --soft HEAD~1`
- **Undo a pushed commit safely (no history deletion)**: `git revert HEAD`
- **Rescue a "lost" commit after bad reset/rebase**: `git reflog`
- **Escape a broken merge or rebase**: `git merge --abort` / `git rebase --abort`
- **Park unfinished work**: `git stash push`
- **Move one commit across branches**: `git cherry-pick`
- **Squash / reorder local commits**: `git rebase -i`
