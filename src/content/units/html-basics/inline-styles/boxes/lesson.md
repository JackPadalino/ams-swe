> As you read each part below, find its example in the code on the right and in the preview. Try changing the examples to see what happens!

Here's a secret about web pages: **every element is a box**. Even a single word in `<b>` is a box. You can give boxes borders, space and rounded corners.

| Property | Example | What it does |
| --- | --- | --- |
| `border` | `3px solid black` | a line around the box (width, style, color) |
| `padding` | `20px` | space **inside** the border |
| `margin` | `20px` | space **outside** the border |
| `width` | `400px` | how wide the box is |
| `border-radius` | `12px` or `50%` | rounded corners (`50%` makes a circle) |

## Grouping with `<div>`

A `<div>` is an invisible box that groups other elements. On its own it doesn't mean anything, which makes it perfect for styling a group:

```html
<div style="background-color: white; border: 3px solid black; padding: 20px;">
  <img src="avatars/robot.svg" alt="A friendly robot" style="border-radius: 50%;">
  <h2>About Me</h2>
  <p>…</p>
</div>
```

> **Your turn:** Below the YOUR TURN comment, make a **profile card**. Put a `<div>` around the robot picture and the About Me section. Give the div a background color, a border and padding, and round your picture's corners.
