import { normalize, textOf } from "@/lib/checkHelpers";

export default [
  {
    label: "Your title is your own (like \"Ava's Corner\")",
    hint: "Change the words between <title> and </title> in the head.",
    test: ({ doc }) => {
      const title = textOf(doc.querySelector("title"));
      return title !== "" && title !== "My Page";
    },
  },
  {
    label: "Your big heading shows your name",
    hint: "Replace \"Your Name Here\" inside the <h1> with your first name.",
    test: ({ doc }) => {
      const h1 = textOf(doc.querySelector("h1"));
      return h1 !== "" && h1 !== "Your Name Here";
    },
  },
  {
    label: "Your file still has a <head> and a <body>",
    hint: "Did a tag get deleted by accident? Compare your file with the example in the lesson.",
    test: ({ html }) => /<head[\s>]/i.test(html) && /<\/head>/i.test(html) && /<body[\s>]/i.test(html) && /<\/body>/i.test(html),
  },
  {
    question: "extension",
    label: "You know how HTML file names end",
    hint: "It's the part after the dot in index.html.",
    test: ({ answers }) => ["html", "htm"].includes(normalize(answers.extension)),
  },
];
