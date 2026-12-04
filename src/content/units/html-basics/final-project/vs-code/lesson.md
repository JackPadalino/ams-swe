You built your first web page right here in AMS SWE. Real web developers build pages in an **IDE**, an app made for writing code. In this lesson you'll set up the most popular one, **VS Code**, make your page there, and hand it in by uploading its folder.

## What's an IDE?

IDE stands for **Integrated Development Environment**. "Integrated" means everything you need is in one place:

| | AMS SWE editor | VS Code |
| --- | --- | --- |
| Your files live… | inside this website | in a folder on your computer |
| Making new files | already made for you | you create and name them |
| Seeing your page | the preview on the right | open the file in a browser |
| Help while typing | none, on purpose | suggestions and auto-closing tags |

VS Code is free, made by Microsoft, and used by most web developers in the world.

## Step 1: Install VS Code

1. Go to **code.visualstudio.com** and click **Download**.
2. **Mac:** open the download and drag **Visual Studio Code** into your Applications folder. **Windows:** run the installer and click through with the normal choices.
3. Open VS Code. If a computer asks for an administrator password, ask your teacher.

## Step 2: Make a project folder

A website is a **folder** of files. Make one for your page:

1. Make a new folder on your Desktop or in Documents called `my-first-web-page`. Lowercase, with dashes instead of spaces.
2. In VS Code, choose **File → Open Folder…** and pick that folder.
3. If VS Code asks whether you trust the authors, click **Yes, I trust the authors**. You're the author!

## Step 3: Create your files inside VS Code

The **Explorer** is the sidebar on the left that shows the files in your folder. Hover over it to see small buttons at the top:

- 📄 **New File**: click it, type `index.html`, and press <kbd>Enter</kbd>. The name matters: `index.html` is the home page of every website.
- 📁 **New Folder**: make a folder called `images` for your pictures.

To add a picture, drag an image file from your computer into the `images` folder in the Explorer. Then use it with a path that starts from your project folder:

```html
<img src="images/me.png" alt="A drawing of me">
```

Paths are **case-sensitive**: `images/Me.png` and `images/me.png` are different files. You can also use the avatars from the **My project so far** download on the module page. They're in its `avatars` folder.

## Step 4: Build your page

Rebuild your "My first web page" capstone in `index.html`. You can type it again, or copy your code from the capstone and paste it in. Either way, watch what VS Code does as you type:

- It **suggests** tag names as you type.
- It **closes tags** for you: type `<p>` and `</p>` appears.
- Type `!` in an empty file and press <kbd>Tab</kbd>: VS Code writes the whole HTML skeleton for you.

## Step 5: Save

Press <kbd>⌘</kbd> <kbd>S</kbd> (Mac) or <kbd>Ctrl</kbd> <kbd>S</kbd> (Windows). A **white dot** on a file's tab means it has changes that aren't saved yet. Your page only changes in the browser after you save.

## Step 6: See it in a browser

**Live Server** shows your page and refreshes it every time you save:

1. Click the **Extensions** icon on the left side of VS Code (four squares).
2. Search for **Live Server** (by Ritwick Dey) and click **Install**.
3. Right-click `index.html` in the Explorer and choose **Open with Live Server**.

Your page opens in your browser. DevTools works here too: right-click → **Inspect**.

## Step 7: Upload your folder

1. Click **Choose your project folder** on the right.
2. Pick your `my-first-web-page` folder, the one that has `index.html` in it.
3. Your browser asks to upload the files. Click **Upload**.

Your page shows up on the right, and that's it: you've handed it in. Your teacher downloads your folder and checks it. Want to change something? Fix it in VS Code, save, and upload the folder again. Your teacher always gets your latest upload.
