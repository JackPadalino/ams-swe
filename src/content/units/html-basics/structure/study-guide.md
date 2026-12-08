Everything from **Structure & Text** on one page. Read it over before your quiz, then test yourself with the questions at the bottom.

## Key words

| Word | What it means |
| --- | --- |
| **Heading** | A title for the page or a section, from `<h1>` (most important) to `<h6>` (least). |
| **Screen reader** | A program that reads pages out loud for people who can't see them. It uses headings and alt text. |
| **Unordered list** | A bulleted list, for when order doesn't matter. |
| **Ordered list** | A numbered list, for when order matters. |
| **Attribute** | Extra information in an opening tag, written `name="value"`. |
| **Link** | An `<a>` element. Clicking it goes to another page. |
| **Alt text** | A description of a picture for people who can't see it. Also shows if the picture doesn't load. |
| **Search question** | A clear question for a search engine, like "How do I make text bold in HTML?" |
| **MDN Web Docs** | developer.mozilla.org: web docs written by the people who build browsers. |

## Headings

```html
<h1>Ava's Corner</h1>        the page's main title (only one per page)
<h2>About Me</h2>            a section
<h3>Favorite Books</h3>      a smaller part inside a section
```

Pick a heading for its **meaning**, not its size. Headings work like an outline of your page.

## Lists

```html
<ul>                <ol>
  <li>Drawing</li>    <li>Jordan</li>
  <li>Soccer</li>     <li>Sam</li>
</ul>               </ol>
```

| Tag | What it is |
| --- | --- |
| `<ul>` | **U**nordered (bulleted) list |
| `<ol>` | **O**rdered (numbered) list |
| `<li>` | **L**ist **i**tem. Lives directly inside a `<ul>` or `<ol>`, never on its own. |

## Attributes, links and images

```html
<a href="https://www.nasa.gov">NASA's website</a>
<img src="avatars/cat.svg" alt="A cartoon orange cat">
```

| Piece | What it does |
| --- | --- |
| `<a>` | An **a**nchor: a link. |
| `href` | Where the link goes. Other websites need the full address starting with `https://`. |
| `<img>` | A picture. An **empty element**: no closing tag. |
| `src` | The picture's address (**source**). |
| `alt` | Describes the picture (**alternative text**). |

- Attribute values always go **in quotes**.
- Link words should **describe where the link goes**. "NASA's website" ✅, "click here" ❌.

## Tags you researched

| Tag | What it does |
| --- | --- |
| `<mark>` | Highlights text, like a highlighter pen |
| `<blockquote>` | A long quote, set apart in its own block |
| `<sup>` | Small raised text, like the "st" in 1st or the 2 in x² |

## Asking a good search question

> **How do I** *[what you want to do]* **in** *[HTML or CSS]***?**

A good search question:

- starts with a **question word** (How, What, Which)
- says **exactly what you want to do**
- says **which language**: in HTML or in CSS
- **doesn't already include the answer**

Good places to look: **MDN Web Docs** and **W3Schools**. Skim two or three results, look for the example code, then type it yourself.

## Watch out for

- An `<li>` outside of a `<ul>` or `<ol>`.
- Mixing up `<ul>` (bullets) and `<ol>` (numbers).
- Missing quotes: `href=https://nasa.gov` ❌, `href="https://nasa.gov"` ✅.
- A link to another site without `https://`.
- Pictures without alt text, or alt text that just says "picture".
- More than one `<h1>` on a page.
- Private information on your page: first names only!

## Quiz yourself

Try to answer each one before you open it.

<details>
<summary>1. Which heading is the most important? How many should a page have?</summary>

`<h1>`. One per page: it's the page's main title.
</details>

<details>
<summary>2. You're listing the steps of a recipe. &lt;ul&gt; or &lt;ol&gt;? Why?</summary>

`<ol>`, because the order of the steps matters, so they should be numbered.
</details>

<details>
<summary>3. What tag goes directly inside a &lt;ul&gt;?</summary>

`<li>`, a list item.
</details>

<details>
<summary>4. In &lt;a href="https://www.nasa.gov"&gt;NASA&lt;/a&gt;, what's the attribute's name and its value?</summary>

The name is `href` and the value is `https://www.nasa.gov`.
</details>

<details>
<summary>5. What are the two attributes every &lt;img&gt; needs?</summary>

`src` (which picture) and `alt` (a description of it).
</details>

<details>
<summary>6. Why does alt text matter?</summary>

Screen readers read it to people who can't see the picture, and it shows up if the picture doesn't load.
</details>

<details>
<summary>7. Why is "click here" bad link text?</summary>

It doesn't say where the link goes. Good link text describes it, like "NASA's website".
</details>

<details>
<summary>8. Does &lt;img&gt; have a closing tag?</summary>

No. It's an empty element.
</details>

<details>
<summary>9. Make this a good search question: "bold"</summary>

Something like: "How do I make text bold in HTML?"
</details>

<details>
<summary>10. Which tag highlights text? Which shows a long quote? Which makes raised text?</summary>

`<mark>` highlights, `<blockquote>` shows a long quote, `<sup>` makes raised text.
</details>
