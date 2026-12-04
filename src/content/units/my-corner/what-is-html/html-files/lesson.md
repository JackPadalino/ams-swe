> As you read each part below, find its example in the code on the right and in the preview. Try changing the examples to see what happens!

An HTML file is just a **text file**. You could write one in Notepad, TextEdit or VS Code. What makes it HTML is:

1. Its name ends in **`.html`**, so your computer knows to open it in a browser.
2. What's inside follows HTML's rules.

The file you're editing is called `index.html`. "index" is special: when you visit a website's address without naming a page, the server sends back `index.html`. It's the home page.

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
| `<!DOCTYPE html>` | Tells the browser "this is a modern HTML page." Always the first line. |
| `<html>` | Wraps the whole page. |
| `<head>` | Information **about** the page. Nothing in here shows up on the page itself. |
| `<title>` | The name in the browser tab and in search results. It lives in the head. |
| `<body>` | Everything people actually **see** on the page. |

Lines between `<!--` and `-->` are **comments**: notes for people reading the code. The browser skips them, so they never show on the page. Your practice file uses comments to label each part.

The spaces at the start of each line (the **indentation**) don't change how the page looks. They show which parts are inside which, so people can read the code.

> **Try it:** Change the title, then click **Open in new tab ↗** above the preview. Look at the name on the browser tab!
