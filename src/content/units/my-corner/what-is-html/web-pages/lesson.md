Every website you've ever visited (YouTube, Google, your school's site) starts as plain text files stored on another computer. So how do those files get to *your* screen?

## One computer asks, another answers

When you type a website's address, your **browser** sends a message across the internet to another computer. That message is called a **request**: *"Can I have the page, please?"*

The other computer finds the file and sends it back. That's the **response**. Your browser reads the file and draws the page.

![A laptop sends a request to a server, and the server sends an HTML file back](request-response.svg "Every web page you visit starts with a request and a response.")

The computer asking is called the **client**. The computer answering is called the **server**. This happens every time you open a page, click a link, or refresh, often dozens of times for one page (one for the HTML, more for each picture).

## Servers are just computers

There's nothing magic about a server. It's a computer whose job is to **wait for requests and send back files**. It could be:

- a laptop (you could turn yours into a server!)
- a computer sitting in a closet at school, running the school's website
- a giant building called a **data center**, packed with thousands of servers, for sites like YouTube that millions of people use at once

![A laptop, a school computer, and a data center full of servers](servers-are-computers.svg "Small or huge, every server does the same job: answer requests.")

## Across the world in less than a second

The server you're talking to might be in the next room or on the other side of the planet. The internet connects computers everywhere through Wi-Fi, cell towers, and cables, including cables that run along the bottom of the ocean.

![Requests travel from the Bronx to servers in Europe and Asia, and responses come back](around-the-world.svg "A request can cross an ocean and come back faster than you can blink.")

Your request doesn't travel in one straight line. It hops from computer to computer, each one passing it a little closer to the server, and the response hops its way back.

## Why HTML was invented

When the internet was young, scientists at a research lab wanted to share their papers with each other. There was a problem: everyone used different computers and different programs, so a document made on one computer often couldn't be opened on another.

The fix was a **simple, shared way to write documents** that any computer could display, plus **links** that let you jump from one document to another, even if it was stored on a computer in a different country. That shared format was HTML, and all those linked documents together became the **World Wide Web**.

The first version of HTML only had a handful of tags: headings, paragraphs, lists and links. Over the years people added images, tables, video and much more. Browser makers agree on the rules of HTML, which is why the same page works in Chrome, Safari, Firefox or any other browser.

## HTML = HyperText Markup Language

- **HyperText** is text with links that jump you to other pages.
- **Markup** means labels. HTML labels each piece of content so the browser knows what it is: *this is a heading*, *this is a paragraph*, *this is a picture*.
- **Language** is a set of rules everyone agrees on, so every browser understands it the same way.

> As you read each part below, find its example in the code on the right and in the preview. Try changing the examples to see what happens!

Here's a tiny bit of HTML:

```html
<h1>Hi, I'm Ava</h1>
<p>I like drawing and soccer.</p>
```

`<h1>` labels a big heading. `<p>` labels a paragraph. That's it! HTML doesn't make anything *happen*. It describes what's on the page.

## The three languages of the web

| Language | Its job | Think of it as… |
| --- | --- | --- |
| HTML | What's on the page | The skeleton |
| CSS | How it looks | The clothes |
| JavaScript | What it does when you click | The muscles |

This unit is all about HTML (plus a little styling).

## Look to your right

The top half is **`index.html`**, an HTML file. The bottom half is a little **browser** showing what that file looks like. Change the file and the page changes.

> **Try it:** Find the words `Welcome to my corner of the web!` in the code. Change them to say hello in your own words, and watch the preview update.

Every lesson gives you **its own practice file** like this one, so you can try things as you read. After the last lesson comes the **capstone**: you'll use everything you learned to build your own personal web page from scratch, kind of like the profile pages people made on MySpace.
