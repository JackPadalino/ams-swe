Everything from **Style It Inline** on one page. Read it over before your quiz, then test yourself with the questions at the bottom.

## Key words

| Word | What it means |
| --- | --- |
| **style attribute** | Changes how one element looks: `style="color: red;"` |
| **Property** | What you're changing, like `color` or `font-size`. |
| **Value** | What you're changing it to, like `red` or `24px`. |
| **Hex code** | A color written as `#` and six digits/letters, like `#ff4fa3`. |
| **Pixel (px)** | A tiny dot on the screen. Normal text is about `16px`. |
| **`<div>`** | An invisible box that groups other elements, so you can style them together. |
| **Documentation (docs)** | The official explanation of how something works. For the web: MDN. |

## How to write a style

```html
<h1 style="color: hotpink; font-size: 48px;">Ava's Corner</h1>
```

```
property: value;
```

- A **colon** between the property and the value.
- A **semicolon** after each one.
- As many as you want, one after another, inside the quotes.
- Styling `<body>` changes the whole page, because everything is inside it.

## Colors

| Property | What it changes |
| --- | --- |
| `color` | The text color |
| `background-color` | The color behind the element |

- **Names:** `tomato`, `hotpink`, `gold`, `navy`, `lime`, `rebeccapurple`… (140 of them)
- **Hex codes:** `#ff4fa3`. Search "color picker" to find any color's code.

## Text

| Property | Example values |
| --- | --- |
| `font-family` | `Georgia, serif` · `'Comic Sans MS', cursive` · `'Courier New', monospace` |
| `font-size` | `48px` · `18px` |
| `text-align` | `left` · `center` · `right` |
| `font-weight` | `normal` · `bold` |
| `font-style` | `normal` · `italic` |
| `text-transform` | `uppercase` makes every letter a capital |
| `letter-spacing` | `3px` · `0.3em` spreads letters out |

**Font lists:** the browser uses the first font your computer has. End with a general family (`serif`, `sans-serif`, `monospace`, `cursive`) as a backup. Font names with spaces go in **single quotes** inside the style attribute.

## Boxes

Every element is a box.

| Property | Example | What it does |
| --- | --- | --- |
| `border` | `3px solid black` | A line around the box: width, style, color |
| `padding` | `20px` | Space **inside** the border |
| `margin` | `20px` | Space **outside** the border |
| `width` | `400px` | How wide the box is |
| `border-radius` | `12px` or `50%` | Rounded corners. `50%` makes a circle. |

```html
<div style="background-color: white; border: 3px solid black; padding: 20px;">
  <img src="avatars/robot.svg" alt="A friendly robot" style="border-radius: 50%;">
  <h2>About Me</h2>
</div>
```

## Reading an MDN page

| Part | What it gives you |
| --- | --- |
| **Top paragraph** | What the property does. Read this first. |
| **Try it** | A live example to click through. |
| **Syntax** | How to write it, and **every value** it can have. |
| **Examples** | Small, complete examples. |
| **Browser compatibility** | Which browsers support it. Green means it works. |

## Watch out for

- A missing **colon** or **semicolon**: `color red` ❌, `color: red;` ✅.
- Misspelled properties: `colour` and `background-colour` don't work.
- Double quotes inside the style attribute. Use single quotes: `font-family: 'Comic Sans MS', cursive;`.
- Mixing up **padding** (inside the border) and **margin** (outside).
- Typing words in capitals instead of using `text-transform: uppercase`.

## Quiz yourself

Try to answer each one before you open it.

<details>
<summary>1. In color: navy; which part is the property and which is the value?</summary>

`color` is the property and `navy` is the value.
</details>

<details>
<summary>2. Find the mistake: &lt;p style="color red"&gt;</summary>

It's missing the colon (and semicolon): `style="color: red;"`.
</details>

<details>
<summary>3. What's the difference between color and background-color?</summary>

`color` changes the text. `background-color` changes the color behind the element.
</details>

<details>
<summary>4. What's a hex code? Give an example.</summary>

A color written as `#` plus six digits or letters, like `#ff4fa3`.
</details>

<details>
<summary>5. How would you center a heading?</summary>

`<h1 style="text-align: center;">`
</details>

<details>
<summary>6. Why end a font list with something like serif or cursive?</summary>

It's a backup. If the computer doesn't have the first font, the browser still uses a font of that general kind.
</details>

<details>
<summary>7. What's the difference between padding and margin?</summary>

Padding is space **inside** the border. Margin is space **outside** it.
</details>

<details>
<summary>8. What do the three parts of border: 3px solid black mean?</summary>

Width (`3px`), style (`solid`) and color (`black`).
</details>

<details>
<summary>9. How do you make a square picture into a circle?</summary>

`border-radius: 50%;`
</details>

<details>
<summary>10. What is a &lt;div&gt; for?</summary>

It's an invisible box that groups elements, so you can style them together, like a profile card.
</details>

<details>
<summary>11. On an MDN page, which section lists every value a property can have?</summary>

The **Syntax** section.
</details>

<details>
<summary>12. Which value of text-transform makes every letter a capital?</summary>

`uppercase`.
</details>
