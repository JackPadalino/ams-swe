// NinetiesExtras.jsx: bits of a 1998 home page, shown only in the Retro theme.
//
// Exports:
//   Marquee     a scrolling banner under the top bar
//   GeoFilters  a hidden SVG filter that limits pictures to the 216 web-safe colors
//   GeoFooter   an under-construction sign, a visit counter and 88x31 badges
// Variables:
//   VISITS_KEY       where this browser's visit count is kept
//   visitsThisLoad   the count for this page load (so it only goes up once)
//   BADGES           the 88x31 badges' text and colors

import { useState } from "react";
import { useTheme } from "../../context/ThemeContext";

// Bits of a 1998 home page, shown only in the 90s GeoCities theme.

// A scrolling banner under the top bar.
export function Marquee() {
  const { theme } = useTheme();
  if (theme !== "geocities") return null;
  return (
    <div className="geo-marquee" aria-hidden="true">
      <span>
        ★ Welcome to AMS SWE!!! ★ You are now surfing the Information Superhighway ★ Learn HTML like it's 1999 ★ This site is under construction 🚧 ★ Don't forget to save your work!! ★
      </span>
    </div>
  );
}

// A hidden SVG filter that squeezes pictures into the 216 "web-safe" colors
// (6 shades each of red, green and blue), like a GIF in 1998. The theme's
// CSS applies it with filter: url(#geo-websafe).
export function GeoFilters() {
  const { theme } = useTheme();
  if (theme !== "geocities") return null;
  const steps = "0 0.2 0.4 0.6 0.8 1";
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <filter id="geo-websafe" colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          <feFuncR type="discrete" tableValues={steps} />
          <feFuncG type="discrete" tableValues={steps} />
          <feFuncB type="discrete" tableValues={steps} />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}

const VISITS_KEY = "ams-swe:visits";

// How many times this browser has loaded the app, counted once per page load.
function countVisit() {
  try {
    const visits = Number(localStorage.getItem(VISITS_KEY) ?? 0) + 1;
    localStorage.setItem(VISITS_KEY, String(visits));
    return visits;
  } catch {
    return 1;
  }
}
let visitsThisLoad = null;

const BADGES = [
  { text: "Best viewed with NETSCAPE NAVIGATOR", bg: "#008080" },
  { text: "800 × 600 resolution", bg: "#000080" },
  { text: "Made with NOTEPAD", bg: "#800000" },
  { text: "HTML 3.2 ✓", bg: "#008000" },
];

// Under construction sign, a visit counter and 88×31 badges, at the bottom of pages.
export function GeoFooter() {
  const { theme } = useTheme();
  const [visits] = useState(() => (visitsThisLoad ??= countVisit()));
  if (theme !== "geocities") return null;

  return (
    <footer className="geo-footer">
      <hr />
      <div className="geo-construction"><b>🚧 UNDER CONSTRUCTION 🚧</b></div>
      <div className="geo-counter">
        You have visited this page
        <span className="geo-counter-digits" aria-label={`${visits} times`}>
          {String(visits).padStart(6, "0").split("").map((d, i) => <i key={i}>{d}</i>)}
        </span>
        {" "}times! <span className="geo-blink">NEW!</span>
      </div>
      <div className="geo-badges">
        {BADGES.map((b) => (
          <span key={b.text} className="geo-badge" style={{ background: b.bg }}>{b.text}</span>
        ))}
      </div>
      <a className="geo-email" href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo(0, 0); }}>↑ Back to the top ↑</a>
    </footer>
  );
}
