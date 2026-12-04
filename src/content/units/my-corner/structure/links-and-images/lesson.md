> As you read each part below, find its example in the code on the right and in the preview. Try changing the examples to see what happens!

## Attributes

Some tags need extra information to do their job. A link needs to know **where to go**. A picture needs to know **which picture**. That extra information goes in **attributes**, inside the opening tag, written as `name="value"`:

```html
<a href="https://www.nasa.gov">NASA's website</a>
```

Here `href` is the attribute's name and `https://www.nasa.gov` is its value, always in quotes.

## Links

A link is an `<a>` (**a**nchor) element. Its `href` attribute is where it goes:

```html
<a href="https://www.nasa.gov">NASA's website</a>
```

The words between the tags are what people click, so make them **describe where the link goes**. "NASA's website" is great. "Click here" doesn't tell anyone anything, especially people using screen readers.

A link to another website needs the full address, starting with `https://`.

## Images

Pictures use `<img>`. It's an **empty element** (no closing tag), and it needs two attributes:

```html
<img src="avatars/cat.svg" alt="A cartoon orange cat">
```

- `src` (**source**) is the picture's address.
- `alt` (**alternative text**) describes the picture for people who can't see it. It also shows up if the picture fails to load.

## Pick a profile picture

These avatars are built into AMS SWE. Use any of them:

| Address | Picture |
| --- | --- |
| `avatars/cat.svg` | orange cat |
| `avatars/robot.svg` | friendly robot |
| `avatars/ghost.svg` | little ghost |
| `avatars/alien.svg` | green alien |
| `avatars/frog.svg` | smiling frog |
| `avatars/star.svg` | yellow star |

> **Your turn:**
>
> 1. Below `<h2>My Profile</h2>`, add a profile picture with good alt text.
> 2. Add a link to a website you like (a game, a band, a favorite show) with words that describe it.
