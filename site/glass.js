// Liquid refraction on the header. Chromium bends what is behind it; Safari and Firefox get frosted blur.
(() => {
  const bar = document.querySelector(".site-header");
  if (bar && window.liquidGlass) liquidGlass(bar, { scale: -90, chroma: 7, border: 0.2, mapBlur: 9, blur: 3, saturate: 2, radius: 0, fallbackBlur: 20 });
})();
