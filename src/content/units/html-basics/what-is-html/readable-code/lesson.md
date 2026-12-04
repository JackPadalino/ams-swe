Code isn't only for computers. **People read it too:** your teammates, your teacher, and you, next week, when you've forgotten what you were thinking. The browser doesn't care if your code is messy, but people do. Writing **readable code** is a habit every good developer has.

## Three habits of readable HTML

**1. One element per line.** Squashing everything onto one line makes it hard to see where things start and end.

```html
<h1>Hi</h1><p>Welcome!</p><hr>        ❌ hard to read

<h1>Hi</h1>                            ✅ easy to read
<p>Welcome!</p>
<hr>
```

**2. Indent what's inside.** When an element is inside another, move it in two spaces. Then you can *see* the nesting at a glance.

```html
<body>
  <h1>Hi</h1>       ✅ inside <body>, so it's indented
</body>
```

**3. Label sections with comments.** A short comment says what the next part of the page is. The browser skips comments, so they never show on the page.

```html
<!-- About me -->
<p>I like skateboarding.</p>
```

## Sam's messy page

Your classmate Sam's page *works*. It looks fine in the preview. But the code is a mess: things are squashed onto one line and nothing is indented. Clean it up so another person could read it easily, **without changing what the page shows**.

> **Your turn:** Answer the two questions below. Then clean up Sam's page:
>
> 1. Put every element on its own line.
> 2. Indent everything inside `<html>`, `<head>` and `<body>` (two spaces per level).
> 3. Add at least **two comments** inside `<body>` that label parts of the page.
> 4. Don't delete anything. The page should look exactly the same when you're done.
