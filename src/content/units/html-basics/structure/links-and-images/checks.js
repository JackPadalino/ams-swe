// checks.js for "Links and images" (Structure & Text).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.

import { inYourTurn, tagCounts, textOf } from "@/lib/checkHelpers";

// Only the YOUR TURN part counts, so the example link and picture can't pass these.

// Link text that doesn't say where the link goes.
const VAGUE = ["click here", "here", "link", "this", "click"];

export default [
  {
    label: "You added an image with a src",
    hint: "Below My Profile, add an <img> with a src attribute, like src=\"avatars/frog.svg\".",
    test: ({ doc }) => inYourTurn(doc, "img").some((img) => img.getAttribute("src")?.trim()),
  },
  {
    label: "Your image shows up in the preview",
    hint: "If you see a broken picture, check the spelling of the address in src. It's case-sensitive.",
    test: ({ preview }) => inYourTurn(preview, "img").some((img) => img.complete && img.naturalWidth > 0),
  },
  {
    label: "Your image has alt text that describes it",
    hint: "Add alt=\"...\" with a few words describing the picture.",
    test: ({ doc }) => inYourTurn(doc, "img").some((img) => (img.getAttribute("alt") ?? "").trim().length >= 3),
  },
  {
    label: "You link to another website",
    hint: "Add an <a> whose href starts with https://",
    test: ({ doc }) => inYourTurn(doc, "a[href]").some((a) => /^https?:\/\//i.test(a.getAttribute("href").trim())),
  },
  {
    label: "Your link's words describe where it goes",
    hint: "Instead of \"click here\" or the web address, name the place, like \"My favorite band's website\".",
    test: ({ doc }) => inYourTurn(doc, "a[href]").some((a) => {
      const text = textOf(a).toLowerCase();
      return text.length >= 3 && !VAGUE.includes(text) && !/^https?:|^www\./.test(text);
    }),
  },
  {
    label: "Every <a> has a closing </a>",
    hint: "Unlike <img>, links need a closing tag after the clickable words.",
    test: ({ html }) => {
      const { open, close } = tagCounts(html, "a");
      return open === close;
    },
  },
];
