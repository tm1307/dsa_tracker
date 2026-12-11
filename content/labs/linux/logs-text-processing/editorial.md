## What you will learn

- Think in **pipelines**: small tools, each doing one job, connected with `|`.
- Filter, count, extract fields, de-duplicate and rewrite text with `grep`, `wc`, `awk`, `sort`, `uniq` and `sed`.
- Write results to files with redirection while still printing to the screen.

---

## Chapter 1 — The Unix philosophy in one picture

Each tool reads lines from **stdin** and writes lines to **stdout**. The pipe `|` connects one tool's output to the next tool's input, so complex questions become short chains:

```
auth.log ──grep ERROR──► only error lines ──wc -l──► a number
```

You rarely need a program for a log question. You need to decompose it:

1. **Select** the relevant lines (`grep`)
2. **Extract** the relevant part (`awk`, `cut`)
3. **Normalise / aggregate** (`sort`, `uniq`, `wc`)
4. **Transform** for output (`sed`)

The lab gives you `auth.log` and asks three questions of it, then a final display step.

---

## Chapter 2 — Counting: `grep` + `wc -l`

```bash
grep ERROR auth.log | wc -l > error_count.txt
```

- `grep ERROR auth.log` prints every line containing the text `ERROR`.
- `wc -l` counts **lines** (newline characters). Reading from a pipe it prints just the number; given a filename (`wc -l auth.log`) it prints `N auth.log`, which is a different output shape. Remember the difference when a checker expects a bare number.
- `> error_count.txt` stores the number.

Alternative: `grep -c ERROR auth.log` counts matching lines directly.

Matching precision: `grep ERROR` matches the substring anywhere (`NOERROR`, `ERRORS`, even in a username). Tighten with `-w` (whole word) or anchor the pattern (`grep '^ERROR'`) when the format allows.

<details>
<summary>Task walkthrough: <code>count-errors</code> (spoiler)</summary>

**Goal:** `error_count.txt` contains the number of `ERROR` lines.

**Approach**

1. Filter: `grep ERROR auth.log`.
2. Pipe into `wc -l`.
3. Redirect the final stdout to the file.

**Where does `>` go?** At the **end** of the pipeline. It captures what the last command prints. Putting it after `grep` would send the matches to the file and leave `wc` with empty input.

</details>

---

## Chapter 3 — Extracting fields with `awk`

`awk` splits each line into whitespace-separated fields: `$1` is the first, `$2` the second, `$NF` the last, `$0` the whole line.

```bash
grep ERROR auth.log | awk '{print $2}'
```

In this log format, field 2 of an `ERROR` line holds the user. For lines like `ERROR alice login failed`, the pipeline prints `alice`.

Related tools:

| Need | Command |
| --- | --- |
| Fixed delimiter such as CSV | `cut -d, -f2` |
| Different separator in awk | `awk -F: '{print $1}'` |
| Print several fields | `awk '{print $1, $3}'` |

Single quotes around the awk program matter: they stop the shell from expanding `$2` itself.

---

## Chapter 4 — De-duplicating: `sort | uniq`

`uniq` removes only **adjacent** duplicate lines. On unsorted input it misses repeats:

```
alice          sort →   alice        uniq →   alice
bob                     alice                 bob
alice                   bob
```

So the idiom is always **`sort | uniq`**. (`sort -u` is the shorthand.) Extend it for statistics:

```bash
... | sort | uniq -c | sort -rn      # count per value, most frequent first
```

That three-stage "frequency table" is among the most useful one-liners you will ever learn.

<details>
<summary>Task walkthrough: <code>extract-users</code> (spoiler)</summary>

**Goal:** `failing_users.txt` lists each user that has at least one `ERROR`, one name per line, without repeats.

**Approach**

1. `grep ERROR auth.log` → only failures.
2. `awk '{print $2}'` → just the user column.
3. `sort | uniq` → unique names.
4. `> failing_users.txt`.

**Sanity check:** if a user failed five times they must appear once. If they appear five times, `sort` was missing or ran after `uniq`.

</details>

---

## Chapter 5 — Rewriting text with `sed`

The most common `sed` command is substitution: `s/pattern/replacement/flags`.

```bash
grep ERROR auth.log | sed 's/ERROR/ALERT/g' > summary.log
```

- Without the `g` flag, `sed` replaces only the **first** match on each line. With `g` it replaces all of them.
- The delimiter doesn't have to be `/`. For paths use another character: `s|/var/log|/tmp|`.
- `sed` does not modify files unless you ask (`-i`); here it is a stream filter, and the result goes where you redirect it.

<details>
<summary>Task walkthrough: <code>rewrite-report</code> (spoiler)</summary>

**Goal:** `summary.log` has the error lines with `ERROR` replaced by `ALERT`.

**Approach**

1. Start from the filtered lines (`grep ERROR`), so the report contains *only* errors.
2. `sed 's/ERROR/ALERT/g'` to relabel.
3. Redirect into `summary.log`.

**Also print the users:** the reference script ends with `cat failing_users.txt` so the result is visible on stdout as well as saved.

</details>

---

## Chapter 6 — The complete script, annotated

```bash
grep ERROR auth.log | wc -l > error_count.txt                          # 1. how many?
grep ERROR auth.log | awk '{print $2}' | sort | uniq > failing_users.txt   # 2. who?
grep ERROR auth.log | sed 's/ERROR/ALERT/g' > summary.log              # 3. report
cat failing_users.txt                                                  # 4. show
```

Observation: `grep ERROR auth.log` is repeated three times. That is fine for a small file; for big logs you would filter once into a temp file (`grep ERROR auth.log > errors.tmp`) and reuse it, or use a single `awk` program that does all three jobs in one pass. Reading a huge file three times costs three times the I/O.

## Chapter 7 — Pitfalls and self-check

- **Reading and writing the same file in one pipeline:** `sort f > f` truncates `f` *before* `sort` reads it, destroying your data. Write to a new file, then `mv`.
- Missing `sort` before `uniq`.
- Unquoted patterns and awk programs that the shell mangles.
- Assuming a column position without looking at the data first. Run `head auth.log` before writing the pipeline.
- Case sensitivity: `grep -i` ignores case.
- Windows line endings (`\r\n`) leaving an invisible `\r` at the end of the last field.

Questions:

1. Why does `uniq` need sorted input?
2. What is the difference between `wc -l file` and `cat file | wc -l`?
3. How would you list the 3 users with the most errors? *(Hint: `sort | uniq -c | sort -rn | head -3`.)*

---

## What this simulation does NOT cover

- The full feature set of GNU `grep`, `awk` and `sed` (regex flavours, `awk` variables/arrays, in-place editing).
- Performance on multi-gigabyte logs and tools such as `zgrep`, `journalctl`, and `jq` for JSON logs.
- Subshells, variables, loops, and error handling (`set -euo pipefail`) in real shell scripts.
