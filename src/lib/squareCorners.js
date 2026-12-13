// squareCorners.js: square-cornered copies of SVG pictures, for the Retro theme.
//
// Exports:
//   squareCorners(svg)     the SVG code with square corners
//   squareCornersUrl(svg)  the same, as a data: URL for an <img>

// For the 90s theme: a copy of an SVG picture with square corners, like
// 1998 clip art. Rectangles lose their rounded corners (rx/ry), and rounded
// line ends and joins become square. Circles and ellipses stay round (their
// rx/ry is their size, not a corner).
export function squareCorners(svg) {
  return svg
    .replace(/<rect\b[^>]*>/g, (tag) => tag.replace(/\s(rx|ry)="[^"]*"/g, ""))
    .replace(/stroke-linejoin="round"/g, 'stroke-linejoin="miter"')
    .replace(/stroke-linecap="round"/g, 'stroke-linecap="square"');
}

// The squared copy as a URL an <img> can show.
export const squareCornersUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(squareCorners(svg))}`;
