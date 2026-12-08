Everything from **What is HTML?** on one page. Read it over before your quiz, then test yourself with the questions at the bottom.

## Key words

| Word | What it means |
| --- | --- |
| **Browser** | The program that reads HTML and draws the page (Chrome, Safari, Firefox). |
| **Request** | The message your browser sends: "Can I have the page, please?" |
| **Response** | What the server sends back: the file you asked for. |
| **Client** | The computer that **asks** for a page (yours). |
| **Server** | The computer that **answers**: it waits for requests and sends back files. It's just a computer. |
| **Data center** | A building full of thousands of servers, for huge sites like YouTube. |
| **HTML** | **H**yper**T**ext **M**arkup **L**anguage. It describes what's on a page. |
| **HyperText** | Text with links that jump to other pages. |
| **Markup** | Labels. HTML labels each piece of content: *this is a heading*, *this is a paragraph*. |
| **World Wide Web** | All the linked HTML documents on the internet together. |
| **Tag** | A label in angle brackets, like `<p>` or `</p>`. |
| **Element** | Opening tag + content + closing tag, all together. |
| **Nesting** | Putting elements inside other elements, like boxes inside boxes. |
| **Comment** | A note for people, between `<!--` and `-->`. The browser skips it. |
| **Indentation** | Spaces at the start of a line. They show what's inside what. They don't change the page. |

## The three languages of the web

| Language | Its job | Think of it as… |
| --- | --- | --- |
| HTML | What's on the page | The skeleton |
| CSS | How it looks | The clothes |
| JavaScript | What it does when you click | The muscles |

## The parts of every HTML file

```html
<!DOCTYPE html>
<html>
  <head>
    <title>My Page</title>
  </head>
  <body>
    <h1>Your Name Here</h1>
  </body>
</html>
```

| Part | What it does |
| --- | --- |
| `<!DOCTYPE html>` | "This is a modern HTML page." Always the first line. |
| `<html>` | Wraps the whole page. |
| `<head>` | Information **about** the page. Nothing here shows on the page. |
| `<title>` | The name on the browser tab. Lives in the head. |
| `<body>` | Everything people **see**. |

- HTML files are plain **text files** whose names end in **`.html`**.
- **`index.html`** is the home page: the file a server sends when you don't name a page.

## Anatomy of an element

```html
<p>I like <b>pizza</b></p>
```

- `<p>` is the **opening tag**. `</p>` is the **closing tag** (it has a **slash**).
- `I like <b>pizza</b>` is the **content**.
- `<b>` is **nested** inside `<p>`, so it closes **first**.

## Tags from this module

| Tag | What it does | Closing tag? |
| --- | --- | --- |
| `<h1>` | A big heading | Yes |
| `<p>` | A paragraph | Yes |
| `<b>` | **Bold** words | Yes |
| `<em>` | *Emphasis* (italics) | Yes |
| `<hr>` | A line across the page | **No** (empty element) |
| `<br>` | A line break inside text | **No** (empty element) |

## Readable code: three habits

1. **One element per line.**
2. **Indent what's inside**, two spaces per level.
3. **Label sections with comments**, like `<!-- About me -->`.

## Watch out for

- **Tangled tags:** `<p>I like <b>pizza</p></b>` ❌. Close the inside one first: `<b>pizza</b></p>` ✅.
- **Forgetting the slash:** `<p>Hi<p>` doesn't close anything. It should be `<p>Hi</p>`.
- **Closing empty elements:** `<hr>` and `<br>` never get a closing tag.
- **Things in `<head>` don't show on the page.** Visible content goes in `<body>`.

## Quiz yourself

Try to answer each one before you open it.

<details>
<summary>1. What does HTML stand for?</summary>

HyperText Markup Language.
</details>

<details>
<summary>2. What's the difference between a client and a server?</summary>

The client **asks** for a page (sends a request). The server **answers** (sends a response with the file).
</details>

<details>
<summary>3. Which part of an HTML file holds what people see?</summary>

`<body>`. The `<head>` holds information about the page, like the `<title>`.
</details>

<details>
<summary>4. Where does the &lt;title&gt; show up?</summary>

On the browser tab (and in search results). Not on the page itself.
</details>

<details>
<summary>5. In &lt;em&gt;wow&lt;/em&gt;, which part is the closing tag? What's the whole thing called?</summary>

`</em>` is the closing tag. The whole thing is an **element**.
</details>

<details>
<summary>6. What's wrong with this? &lt;p&gt;So &lt;b&gt;cool&lt;/p&gt;&lt;/b&gt;</summary>

The tags are tangled. `<b>` is inside `<p>`, so it must close first: `<p>So <b>cool</b></p>`.
</details>

<details>
<summary>7. Name two empty elements. What makes them different?</summary>

`<hr>` and `<br>`. They have no content, so they have no closing tag.
</details>

<details>
<summary>8. What does the browser do with comments? Why write them?</summary>

It skips them, so they never show on the page. They're notes that help people read the code.
</details>

<details>
<summary>9. Does indenting your code change how the page looks?</summary>

No. Indentation is for people: it shows which elements are inside which.
</details>

<details>
<summary>10. Which language is "the clothes" of a web page?</summary>

CSS: how the page looks. HTML is the skeleton and JavaScript is the muscles.
</details>
