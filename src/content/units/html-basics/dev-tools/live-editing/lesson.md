## Edit styles live

In the **Styles** pane you can change any style and see it right away:

- Click a value under `element.style` and type a new one. Use the ↑ and ↓ arrow keys to nudge numbers.
- Click the empty space inside `element.style { }` to add a new property.
- Click the little color square to open a color picker.

**Here's the catch:** DevTools changes aren't saved. Refresh the page and they're gone. DevTools is a **sandbox** for trying ideas. When you find something you like, copy it into your code.

## Shadows

A `box-shadow` makes things pop off the page. Its values are: how far right, how far down, how blurry, and what color.

```
box-shadow: 8px 8px 0 black;          a hard shadow, like the buttons in this app
box-shadow: 0 4px 20px gray;          a soft, blurry shadow
```

## The Console

The **Console** tab lets you type JavaScript and get an answer back. You'll do a lot more with it later. For now, use it to ask your page questions.

1. Click **Open in new tab ↗** above the preview. (In the small preview, the console would talk to AMS SWE instead of your page.)
2. Open DevTools in that new tab and click **Console**.
3. Type each line below and press <kbd>Enter</kbd>:

```
document.title
document.querySelectorAll("li").length
```

The first shows your page's title. The second counts the list items on your page.

> **Your turn:** In DevTools, try out a `box-shadow` on the profile card (the white box with the picture) until you like it, then add it to your code. Then answer the console questions below.
