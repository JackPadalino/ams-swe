Everything from **Browser DevTools** on one page. Read it over before your quiz, then test yourself with the questions at the bottom.

## Key words

| Word | What it means |
| --- | --- |
| **DevTools** | Developer Tools: built into every browser, for looking inside any web page. |
| **Inspect** | Right-click something on a page → **Inspect** to see its HTML and styles. |
| **Elements panel** | Shows the page's HTML, the way the browser understood it. |
| **Styles pane** | Shows the styles of the selected element. Inline styles are under `element.style`. |
| **Computed tab** | Shows the element's final size, plus a diagram of its padding, border and margin. |
| **Console** | Where you type JavaScript and get an answer back. Also shows errors. |
| **Bug** | Anything that makes a page do something you didn't mean. |
| **Debugging** | Finding and fixing bugs. |

## Open DevTools

| Computer | How |
| --- | --- |
| Any | Right-click → **Inspect** |
| Mac (Chrome) | <kbd>⌘</kbd> <kbd>⌥</kbd> <kbd>I</kbd> |
| Windows or Chromebook | <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>I</kbd> or <kbd>F12</kbd> |

## The Elements panel

- **Hover** a line: that element lights up on the page.
- Click the **▸ arrows** to see what's nested inside.
- **Click** a line to select it and see its styles.
- Elements can be in the HTML but hidden from the page. DevTools still shows them.

## Editing live

- Click a value under `element.style` to change it. ↑ and ↓ nudge numbers.
- Click inside `element.style { }` to add a new property.
- Click the little color square for a color picker.
- **DevTools changes aren't saved.** Refresh and they're gone. When you like something, copy it into your code.

## Shadows

```
box-shadow: 8px 8px 0 black;      right, down, blur, color: a hard shadow
box-shadow: 0 4px 20px gray;      a soft, blurry shadow
```

## Console commands

| Type this | You get |
| --- | --- |
| `document.title` | The page's title |
| `document.querySelectorAll("li").length` | How many list items are on the page |

Use the console on your page in its own tab (**Open in new tab ↗**), not in the small preview.

## How to debug

1. **Look at the symptom.** What exactly looks wrong? Where?
2. **Find where it comes from.** Right-click it → **Inspect**.
3. **Read carefully.** Compare with code you know works. Bugs hide in tiny details.
4. **Change one thing at a time,** then check again.

## Common bugs and their clues

| Symptom | Likely bug |
| --- | --- |
| A style does nothing, crossed out with ⚠️ in Styles | Missing colon or semicolon, or a misspelled property (`colour`) |
| A broken picture | The `src` doesn't match the file name. Capital letters count! |
| Everything after some words turned bold | A `<b>` that was never closed |
| A list has no bullets | The list uses the wrong tag, or `<li>`s aren't inside a `<ul>` |
| A link goes to the wrong place | A typo in the `href` |
| Elements nested in strange places in the Elements panel | A tag that isn't closed |

## Watch out for

- Thinking DevTools saved your changes. It didn't!
- Changing five things at once. You won't know which one fixed it.
- Guessing instead of inspecting. Let DevTools show you what the browser actually did.

## Quiz yourself

Try to answer each one before you open it.

<details>
<summary>1. What's the fastest way to see the HTML for something on a page?</summary>

Right-click it and choose **Inspect**.
</details>

<details>
<summary>2. Which DevTools panel shows a page's HTML?</summary>

The **Elements** panel.
</details>

<details>
<summary>3. Where do you find an element's final width in pixels?</summary>

The **Computed** tab.
</details>

<details>
<summary>4. You changed a color in DevTools and refreshed. What happens? Why?</summary>

The change is gone. DevTools changes aren't saved. Copy what you like into your code.
</details>

<details>
<summary>5. In box-shadow: 8px 8px 0 black, what do the four values mean?</summary>

How far right (`8px`), how far down (`8px`), how blurry (`0`), and the color (`black`).
</details>

<details>
<summary>6. What does document.title show in the Console?</summary>

The page's title, the words inside `<title>`.
</details>

<details>
<summary>7. A style is crossed out in the Styles pane. What should you check?</summary>

The colon and semicolon, and the property's spelling.
</details>

<details>
<summary>8. A picture is broken. How do you find the bug?</summary>

Inspect it and compare its `src` with the real file name, letter by letter, capitals included.
</details>

<details>
<summary>9. After one word, everything on the page turned bold. What's the likely bug?</summary>

A `<b>` that was opened but never closed.
</details>

<details>
<summary>10. Why should you change only one thing at a time when debugging?</summary>

So you know which change fixed the problem (or which one made it worse).
</details>
