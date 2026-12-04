> As you read each part below, find its example in the code on the right and in the preview. Try changing the examples to see what happens!

Let's zoom in on one line of HTML:

```html
<p>I like <b>pizza</b></p>
```

- `<p>` is an **opening tag**. It says "a paragraph starts here."
- `</p>` is a **closing tag**. It has a **slash** and says "the paragraph ends here."
- Everything between them is the **content**.
- The whole thing (opening tag, content, closing tag) is called an **element**.

## Nesting

Elements can go inside other elements, like boxes inside boxes. Above, `<b>` is **nested** inside `<p>`. Always close the inside box first:

```html
<p>I like <b>pizza</b></p>     ✅ b closes first
<p>I like <b>pizza</p></b>     ❌ tangled
```

`<b>` makes words **bold**. `<em>` adds *emphasis* (italics).

## Empty elements

A few elements have no content, so they have **no closing tag**:

```html
<hr>   a line across the page
<br>   a line break inside text
```

> **Your turn:** Scroll to the bottom of the file, below `<h2>My Profile</h2>`. Add a "mood" line, MySpace style:
>
> 1. A paragraph that starts with `Mood:`
> 2. One word in it wrapped in `<b>`, and another in `<em>`
> 3. An `<hr>` under it
