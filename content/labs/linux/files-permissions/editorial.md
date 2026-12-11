## What you will learn

- Create nested directory trees in one command and move files into place.
- Write files with shell redirection and know `>` from `>>`.
- Read and set Unix permissions with octal modes such as `750`.

---

## Chapter 1 — The filesystem in five minutes

Linux presents everything as one tree rooted at `/`. You always have a **current working directory** (`pwd`), and every path is either:

- **absolute** (starts with `/`), valid from anywhere, or
- **relative** (`app/config`), resolved from the current directory. `.` means "here", `..` means "parent".

Commands in this lab operate on relative paths from the lab's starting directory, which contains two loose files: `draft.env` and `deploy.sh`. Your job is to turn that mess into a tidy layout:

```
app/
├── config/
│   ├── prod.env        (was draft.env)
│   └── status.txt      (contains READY=1)
└── scripts/
    └── deploy.sh       (mode 750)
```

---

## Chapter 2 — Creating structure: `mkdir -p`

```bash
mkdir app/config        # fails if "app" doesn't exist yet
mkdir -p app/config     # creates app AND app/config
mkdir -p app/config app/scripts   # several trees in one call
```

`-p` ("parents") does two useful things: it creates every missing intermediate directory, and it does **not** error if the directory already exists. That second property makes scripts **idempotent**: you can run them twice safely.

<details>
<summary>Task walkthrough: <code>create-tree</code> (spoiler)</summary>

**Goal:** `app/config` and `app/scripts` exist, and `app/config/status.txt` contains `READY=1`.

**Approach**

1. `mkdir -p app/config app/scripts`
2. `echo READY=1 > app/config/status.txt`

**Why `echo … >` works:** `echo` prints its arguments plus a trailing newline; `>` redirects that output into the file, creating it if needed. The file ends up as `READY=1⏎`.

</details>

---

## Chapter 3 — Redirection

Every process has three standard streams: **stdin (0)**, **stdout (1)**, **stderr (2)**. The shell can rewire them:

| Syntax | Meaning |
| --- | --- |
| `cmd > file` | write stdout to `file`, **truncating** it first |
| `cmd >> file` | **append** stdout to `file` |
| `cmd < file` | read stdin from `file` |
| `cmd 2> err.txt` | send stderr to a file |
| `cmd1 \| cmd2` | pipe stdout of `cmd1` into stdin of `cmd2` |

The one to respect is `>`: it **destroys existing content** the instant the command starts. Using `>` where you meant `>>` is a classic way to wipe a log file.

Quoting matters too: `echo READY=1` is fine because nothing in `READY=1` is special to the shell, but a value with spaces or `$` needs quotes (`echo "name=$USER"` expands the variable, `echo 'name=$USER'` does not).

---

## Chapter 4 — Moving and renaming: `mv`

`mv` is both "move" and "rename"; they are the same operation.

```bash
mv draft.env app/config/prod.env      # move AND rename in one step
mv deploy.sh app/scripts/deploy.sh    # move, same name
mv deploy.sh app/scripts/             # trailing slash: keep name, destination must be a directory
```

Behaviours to know:

- If the destination is an **existing directory**, the file goes *into* it keeping its name.
- If the destination is a **file path**, the file is renamed to that path.
- `mv` **overwrites silently** when the destination file exists (use `-i` to be prompted or `-n` to refuse).
- Moving on the same filesystem is a metadata change, so it is instant regardless of file size and the inode stays the same.
- The destination directory must exist first; `mv` will not create it. That is why Chapter 2 comes before this step.

<details>
<summary>Task walkthrough: <code>move-config</code> (spoiler)</summary>

**Goal:** `draft.env` becomes `app/config/prod.env`, and `deploy.sh` ends up in `app/scripts/`.

**Approach**

1. Make sure the directories exist (`mkdir -p` first).
2. Use the full destination path for the rename: `mv draft.env app/config/prod.env`.
3. Move the script: `mv deploy.sh app/scripts/deploy.sh`.

**Verify:** `ls app/config app/scripts`. The originals should no longer be in the starting directory.

</details>

---

## Chapter 5 — Permissions and `chmod`

Run `ls -l` and you will see something like:

```
-rwxr-x---  1 alice devs  120 Jan 1 12:00 deploy.sh
```

The first column has ten characters: one for the **type** (`-` file, `d` directory, `l` link), then three triplets for **owner (u)**, **group (g)** and **others (o)**. Each triplet is `rwx`:

| Bit | Value | On a file | On a directory |
| --- | --- | --- | --- |
| `r` | 4 | read contents | list names |
| `w` | 2 | modify contents | create/delete/rename entries |
| `x` | 1 | execute as a program | **enter** (`cd`) and access entries |

Add the bits within each triplet to get one octal digit. `750` therefore means:

- **7** = 4+2+1 = `rwx` for the owner
- **5** = 4+0+1 = `r-x` for the group
- **0** = `---` for everyone else

```bash
chmod 750 app/scripts/deploy.sh
# symbolic equivalent:
chmod u=rwx,g=rx,o= app/scripts/deploy.sh
chmod u+x deploy.sh        # symbolic is handy for tweaks: "add execute for owner"
```

Why 750 for a deploy script? The owner can edit and run it, teammates in the group can run and read it, and no one else can even see its contents. That is **least privilege**. Avoid `777` ("everyone can do everything"); it is almost never the correct answer and is a security smell.

<details>
<summary>Task walkthrough: <code>set-perms</code> (spoiler)</summary>

**Goal:** `app/scripts/deploy.sh` has mode `750`.

**Approach**

1. Make sure you apply `chmod` to the file at its **final path** (after the move). Permissions travel with the file on `mv`, but running `chmod` on a path that no longer exists will fail.
2. `chmod 750 app/scripts/deploy.sh`.

**Order of operations matters:** build directories → create/move files → set permissions. Run out of order and you get "No such file or directory".

</details>

---

## Chapter 6 — The finished script, and why it is good

```bash
mkdir -p app/config app/scripts
echo READY=1 > app/config/status.txt
mv draft.env app/config/prod.env
mv deploy.sh app/scripts/deploy.sh
chmod 750 app/scripts/deploy.sh
```

Five commands, each doing one thing, in dependency order. Good habits baked in:

- `mkdir -p` makes the first line safe to repeat.
- Explicit destination paths: nothing depends on guessing a directory's state.
- Permissions are applied last, to the final location.

(Note: a second run would fail at the `mv` lines because the sources are gone. Making that idempotent would need an existence check such as `[ -f draft.env ] && mv …`.)

## Chapter 7 — Pitfalls and self-check

- `>` vs `>>`, with `>` silently truncating.
- Forgetting `-p` and getting `No such file or directory`.
- Setting `x` on a directory's *file contents* but not on the directory itself, which makes the contents unreachable.
- Spaces in names without quotes (`mv my file.txt dest/` is parsed as two arguments).
- Using `chmod -R 777` to "fix" a permissions error instead of finding the actual cause.

Questions:

1. What mode would give the owner read/write and everyone else read-only?
2. Why does a directory need the `x` bit?
3. What is the difference between `mv a b` when `b` is a file and when `b` is a directory?

---

## What this simulation does NOT cover

- Real users, groups, `chown`, `sudo`, ACLs, or the `umask` that sets default modes.
- Symbolic and hard links, mount points, and special files in `/dev` and `/proc`.
- Shell features beyond this simulator: globbing edge cases, variables, `if`/loops, and job control.
