# Progress

My notes as I learn. What I built, what was hard, what's still fuzzy.

---

## Stage 1 — HTML

Built a plain `.html` page with a table of employees. No framework, no server — just a file
the browser opens.

- Tags come in pairs: `<h1>` opens, `</h1>` closes
- `head` = info about the page, `body` = what you see
- A table row is `<tr>`, a cell is `<td>`, a header cell is `<th>`

**Git:** a commit is a save point. `git add` picks what goes in, `git commit` saves it.
`git diff` shows nothing for a brand-new file, because git has never seen it before.

---

## Stage 2 — CSS

- HTML is the stuff, CSS is how it looks
- `<link rel="stylesheet" href="style.css" />` connects them
- Every rule is `selector { property: value; }`
- `padding` is space inside a box — the usual reason something looks cramped

---

## Stage 3 — JavaScript

Made the page *do* things. Three boxes, a button, and rows that appear when clicked.

- `querySelector("#id")` finds by id, `querySelector("tbody")` finds by tag — same rules as CSS
- `addEventListener("click", ...)` = wait for a click, then run this
- `.value` = what's in a box. Read it, or set it (`= ""` clears it)
- `innerHTML` = the stuff inside an element
- `=` puts a value in. `===` asks if two things are the same
- `if (...) { }` only runs when the answer is true

**Debugging lesson:** when JavaScript does *nothing at all* — no error, no reaction — check the
`<script>` tag first. An error means the code ran and broke. Silence usually means it never ran.

---

## Stage 4 — React (in progress)

Same table, but generated from a list instead of typed out seven times.

- An **array** `[ ]` is a list. An **object** `{ }` is one thing with labelled parts
- `.map()` = go through a list, and for each item give back something new
  - `[1,2,3].map(n => n * 2)` → `[2,4,6]`
  - Same list + different rule = different output
- In JSX, `{ }` means "pause the HTML, run JavaScript here"
- `key` is a name tag so React can tell rows apart. Needs to be unique — a name works, an id is better

### State — the four things that matter

1. **React watches; plain JavaScript doesn't.** In Stage 3 I updated the screen myself.
   In React I change the data and the screen follows.
2. **State is a variable React watches.** `useState` makes one.
3. **`setEmployees` is the only way to change it.** Changing the list directly won't redraw
   the page. This is the rule people break most often.
4. **`"use client"`** is needed on any page that reacts to clicks.

**Still fuzzy:** _(fill this in as I go)_

---

## Stage 6 — Database

The problem: rows vanished on refresh because they only lived in the browser's memory.

MongoDB Atlas = a database on the internet instead of my laptop, so my phone and
my live site can reach it too.

The connection string holds the address AND the password, so it goes in `.env.local`,
never in the code. `.gitignore` blocks `.env*` so it can't reach GitHub.

**Still fuzzy:** 

---

## Stage 7 — Delete and Edit (CRUD finished)

### Deleting

A `deleteEmployee(id)` server action in `actions.js`, and a Delete button in each row that
calls it then drops the row from the screen with `.filter()`.

### Editing

Click **Edit** on a row → the three boxes fill with that person's details → the button changes
to **Save Changes** → edit and save → the row updates.

**`editingId` is a sticky note saying which employee I'm working on.**

```js
const [editingId, setEditingId] = useState(null);
```

`null` = not editing anyone.

**Why I need it:** the boxes only hold text. When I hit Save, the app has to know *which*
employee to change — and two people could share a name. The only thing that identifies one
employee is their `_id`, and the boxes don't hold it. So I store it separately.

**It does two jobs:**

1. **Carries the id**, so Save knows who to update
2. **Acts as a switch** — "are we editing?" is answered by checking it, both for which path
   runs and which label the button shows

**`setEditingId(null)` at the end is not cosmetic.** The label flipping back is just the
visible part. The real effect is that the *next* click creates instead of updates. Without it,
the next person I typed would overwrite the one I'd just edited, forever.

### One button, two jobs

```js
if (editingId) {
  // update: save, swap the row, setEditingId(null)
} else {
  // add: create, append to the list
}
```

`createEmployee` only in the `else`. `updateEmployee` only in the `if`. **Never both** — running
both is what was creating duplicates.

### Two new ideas

**The ternary** — a compact if/else that *produces a value*:

```jsx
{editingId ? "Save Changes" : "Add Employee"}
```

JSX needs something that hands back a value. A normal `if` doesn't hand anything back.

**`.map()` to change one item:** go through the list, swap the one being edited, leave everyone
else exactly as they were.

### The full set

All three hand `setEmployees` a **brand new list** — React only notices a change when it's
given a *different* list, not a modified one.

| Add | `[...employees, saved]` | list plus one |
| Delete | `.filter()` | list minus one |
| Update | `.map()` | list with one swapped |

### Bugs I hit

- **Pasted the pieces in a line instead of branching them.** Both paths ran, so editing created
  a duplicate *and* updated the original.
- **Deleted the wrong `createEmployee`** — there were two identical lines.
- **Forgot the import.** `updateEmployee is not defined` — the function existed, it just wasn't
  in the import line. **"X is not defined" → check the top of the file first.**
- **Thought the fix hadn't worked.** The table still showed ten junk rows the bug had written.
  **Fixing the code doesn't clean up the data it already wrote.**
- **Said "it's not working" instead of pasting the error.** The error named the file, the line
  and the problem — solved in seconds once I shared it.

**Still fuzzy:** 

---

## Stage 8 — Don't let it break

### The problem

My app had **one** state: working. Real apps have four.

| State | What it means |
|---|---|
| Working | doing its job |
| Loading | busy, hold on |
| Empty | nothing here yet |
| Error | something went wrong |

The other three were all silent. Click with an empty box → nothing. Click Add → a pause with no
sign of life. Database down → nothing.

**Silence is the worst thing an app can do**, because the user can't tell the difference between
broken, slow, and their own mistake.

### 1. Error messages

```js
const [error, setError] = useState("");
```
```jsx
{error && <p className="mt-2 text-red-600">{error}</p>}
```

**`&&` means "only show this if there's something to show."** Empty `error` → nothing appears.

### 2. Empty state

```jsx
{employees.length === 0 && <p>No employees yet. Add one above.</p>}
```

**Why it matters:** an empty table and a broken table look identical. Without this, a user can't
tell whether the database failed, their data got wiped, or there's simply nothing there yet.
It also tells a first-time user what to do — their table is *always* empty on day one.

### 3. Loading state

```js
const [saving, setSaving] = useState(false);
```
```jsx
disabled={saving}
{saving ? "Saving..." : editingId ? "Save Changes" : "Add Employee"}
```

`saving` is just a switch holding true or false. The setter doesn't change the button directly —
it changes the variable, the button reads the variable, React redraws. Same chain as everything else.

Two separate jobs: **the label** tells the user something is happening, **`disabled`** makes the
button ignore clicks. Without `disabled`, an impatient user clicks twice and gets **two employees**
in the database — which they can't undo.

**The order matters: the slow thing has to sit between the two.**

```
ON  →  [ the slow thing ]  →  OFF
```

Flip it off before the `await` and the switch goes on and off too fast to see. Flip it on after and
the wait has already happened. Either way it's useless.

### 4. Error handling

```js
try {
  // the risky stuff — anything touching the database
} catch {
  setError("An error occurred while saving. Please try again.");
}
```

When something fails, JavaScript **throws an error** — it stops the function dead and jumps out,
like a trapdoor. Everything below gets skipped.

Without `catch`, a failed save means: button stuck on "Saving...", disabled, no message, forever.
Only a refresh fixes it. **The worst kind of failure — looks like it's still working, but it's dead.**

---

## The one idea behind this whole stage

> **When code can exit early, anything after that point doesn't run.**

Two ways out of a function early:
- **`return`** — I wrote this one myself
- **an error being thrown** — happens to me

That single idea explains every placement decision here:

**`setSaving(true)` goes *below* the validation.** Above it, an empty click would `return` before
reaching `setSaving(false)` — leaving the button saying "Saving..." and disabled. The app would tell
the user how to fix their mistake and then lock the door.

**`setSaving(false)` goes *outside* the `try`.** Inside, a failed save would skip it — same stuck
button, different cause.

**The clearing lines go *inside* the `try`.** If the save failed, I don't want to wipe what they
typed — they'd lose it and have to start again.

**The shape to remember:**

```
set up   →  turn the loading state on
try      →  do the risky thing
catch    →  say what went wrong
clean up →  turn the loading state off, no matter what
```

That pattern shows up everywhere you touch a network.

### Gotchas I hit

- **Pasted a skeleton containing `...your code here...`** — those were placeholders, not code. It
  overwrote my real logic and broke the file.
- **Pasted a new version below the old one** instead of replacing it, so the if/else ran twice and
  every save hit the database twice.
- **Lesson for both:** after any paste, check whether it *replaced* the old code or landed *next to* it.

**Still fuzzy:** 

---

## Still to come

Stage 9 — search and filter · Stage 10 — accounts and login
Stage 11 — polish, photos, a custom domain