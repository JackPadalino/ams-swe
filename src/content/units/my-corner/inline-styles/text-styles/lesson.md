> As you read each part below, find its example in the code on the right and in the preview. Try changing the examples to see what happens!

Some properties for text:

| Property | Example values |
| --- | --- |
| `font-family` | `Georgia, serif` · `"Comic Sans MS", cursive` · `"Courier New", monospace` |
| `font-size` | `48px` · `18px` |
| `text-align` | `left` · `center` · `right` |
| `font-weight` | `normal` · `bold` |
| `font-style` | `normal` · `italic` |

```html
<h1 style="color: gold; font-size: 56px; text-align: center;">Ava's Corner</h1>
```

## Font lists

`font-family` takes a **list**, separated by commas. The browser uses the first font your computer has. Always end with a general family like `serif`, `sans-serif`, `monospace` or `cursive`, so there's a backup. Font names with spaces go in quotes, and since the style attribute already uses double quotes, use **single quotes** inside it:

```html
<body style="font-family: 'Comic Sans MS', cursive;">
```

## Sizes

`px` means **pixels**. Normal text is about `16px`.

> **Your turn:** Below the YOUR TURN comment, make the My Profile heading bigger with `font-size` and center something with `text-align`. Then choose a `font-family` for your page. Putting it on `<body>` changes everything, examples included.
