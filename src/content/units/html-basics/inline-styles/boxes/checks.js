// checks.js for "Boxes, borders and cards" (Style It Inline).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.

import { brokenStyles, inlineStyle, inYourTurn } from "@/lib/checkHelpers";

// Only the YOUR TURN part counts, so the example card and picture can't pass these.

// The student's card: the <div> in YOUR TURN that has a picture in it.
const cardOf = (doc) => inYourTurn(doc, "div").find((div) => div.querySelector("img"));

export default [
  {
    label: "A <div> wraps your profile picture",
    hint: "Put <div> before the robot <img> and </div> after the About Me paragraph.",
    test: ({ doc }) => cardOf(doc) !== undefined,
  },
  {
    label: "Your card has a border",
    hint: "A border needs three things: a width, a style and a color, like border: 3px solid black;",
    test: ({ doc }) => !["", "none"].includes(inlineStyle(cardOf(doc), "border-top-style")),
  },
  {
    label: "Your card has padding",
    hint: "padding adds space inside the border so your content isn't squished against it.",
    test: ({ doc }) => inlineStyle(cardOf(doc), "padding-top") !== "",
  },
  {
    label: "Your card has a background color",
    hint: "Give the div its own background-color so it stands out from the page.",
    test: ({ doc }) => inlineStyle(cardOf(doc), "background-color") !== "" || inlineStyle(cardOf(doc), "background") !== "",
  },
  {
    label: "Your picture has rounded corners",
    hint: "Add border-radius to the robot <img>. Try 50% for a circle, like the star example.",
    test: ({ doc }) => inYourTurn(doc, "img").some((img) => inlineStyle(img, "border-top-left-radius") !== ""),
  },
  {
    label: "The browser understands all of your styles",
    hint: "One of your style attributes isn't working. Check colons, semicolons and spelling.",
    test: ({ doc }) => brokenStyles(doc).length === 0,
  },
];
