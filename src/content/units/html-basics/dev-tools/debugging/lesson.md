Every developer writes bugs, every single day. A **bug** is anything that makes a program or page do something you didn't mean. **Debugging** is finding and fixing bugs, and it's one of the most important skills a developer has. Good developers don't write perfect code. They're good at finding what's wrong.

## How to debug

1. **Look at the symptom.** What exactly looks wrong? Where on the page?
2. **Find where it comes from.** Right-click the broken thing and choose **Inspect**.
3. **Read carefully.** Compare the code with code you know works. Bugs hide in tiny details: a missing colon, a capital letter, a typo in a tag name.
4. **Change one thing at a time,** then check again. If you change five things at once, you won't know which one fixed it.

## DevTools clues

- **Elements panel:** shows how the browser *understood* your HTML. If a tag isn't closed, things show up nested in surprising places.
- **Styles pane:** a style the browser can't understand is **crossed out**, usually with a ⚠️ warning icon.
- **Broken picture:** inspect it and compare its `src` with the real file name, letter by letter. Capital letters count!
- **Console:** shows errors, like a picture that couldn't be found.

In this lesson there's no "Fix your HTML first" helper. Finding the problems is the point.

## Jordan's bug report

Your classmate Jordan built a page, and lots of things are going wrong. The page is on the right. Here's what Jordan says:

> 🐛 "My background is supposed to be light purple, and my font isn't working either."
>
> 🐛 "My big title at the top should be purple, but it's black."
>
> 🐛 "My robot picture is broken!"
>
> 🐛 "After the words *video games*, EVERYTHING on my page turned bold."
>
> 🐛 "My games list doesn't have any bullets."
>
> 🐛 "My NASA link doesn't go to NASA."

> **Your turn:** Answer the two questions below. Then fix every bug on Jordan's page, one at a time, checking your work as you go.
