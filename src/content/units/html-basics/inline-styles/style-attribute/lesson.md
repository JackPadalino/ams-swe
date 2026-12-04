> As you read each part below, find its example in the code on the right and in the preview. Try changing the examples to see what happens!

Time to make it colorful. Any element can have a `style` attribute that changes how it looks:

```html
<h1 style="color: hotpink;">Ava's Corner</h1>
```

Inside the quotes is a **property**, a colon, a **value**, and a semicolon:

```
property: value;
```

You can give it as many as you want, one after another:

```html
<body style="background-color: black; color: white;">
```

| Property | What it changes |
| --- | --- |
| `color` | the text color |
| `background-color` | the color behind the element |

## Colors

- **Names**: `tomato`, `hotpink`, `gold`, `navy`, `lime`, `rebeccapurple`… there are 140 of them.
- **Hex codes**: a `#` and six digits/letters, like `#ff4fa3`. Search "color picker" to find any color's hex code.

Styling `<body>` changes the whole page, because everything is inside it.

> **Watch out:** The most common mistakes are a missing **colon** or **semicolon**, or a misspelled property (`colour` won't work). If a style does nothing, check those first.

> **Your turn:** Give the `<body>` a background color. Then, below the YOUR TURN comment, give the My Profile heading a text color and style at least two more things.
