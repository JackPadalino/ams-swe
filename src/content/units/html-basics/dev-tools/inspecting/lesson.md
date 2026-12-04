Every browser has **Developer Tools** (DevTools for short). They let you look inside **any** web page and see the HTML and styles that make it. Professional developers have DevTools open all day.

## Open DevTools

**Right-click** anything in the preview and choose **Inspect**. Or use the keyboard:

| Computer | Shortcut |
| --- | --- |
| Mac (Chrome) | <kbd>⌘</kbd> <kbd>⌥</kbd> <kbd>I</kbd> |
| Windows or Chromebook | <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>I</kbd> (or <kbd>F12</kbd>) |

## The Elements panel

The **Elements** panel shows your page's HTML, the way the browser understood it.

- **Hover** over a line, and that element lights up on the page.
- Click the **▸ arrows** to open elements and see what's nested inside.
- Click a line to select it. The **Styles** pane shows its styles. Your inline styles are listed under `element.style`.
- The **Computed** tab shows the final size of the selected element, plus a diagram of its padding, border and margin.

## Your page has a secret 🕵️

For this lesson only, there's a **hidden paragraph** on your page. You can't see it in the preview, but it's in the HTML. Hunt for it in the Elements panel near the bottom of `<body>`.

> **Your turn:** Use DevTools to answer both questions below. Right-click the alien picture → **Inspect**, then look in the **Computed** tab for its width.
