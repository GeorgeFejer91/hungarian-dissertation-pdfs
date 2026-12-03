import { measureLineStats, measureNaturalWidth, prepareWithSegments, setLocale } from './pretext-0.0.9/layout.js';

await document.fonts.ready;

const labels = document.querySelectorAll('[data-measure]');
const cache = new WeakMap();

function measure(label) {
  const style = getComputedStyle(label);
  const text = label.textContent.trim();
  const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const locale = label.closest('[lang]')?.lang ?? document.documentElement.lang;
  const key = `${locale}|${font}|${text}`;
  const width = label.clientWidth - 2;
  if (width <= 0 || !['normal', '0px'].includes(style.letterSpacing) ||
      !['normal', '0px'].includes(style.wordSpacing)) {
    label.dataset.labelFit = 'wrap';
    return;
  }
  if (cache.get(label)?.key !== key) {
    setLocale(locale);
    cache.set(label, { key, prepared: prepareWithSegments(text, font) });
  }
  const { prepared } = cache.get(label);
  label.dataset.labelFit = measureNaturalWidth(prepared) <= width &&
    measureLineStats(prepared, width).lineCount === 1 ? 'single-line' : 'wrap';
}

const observer = new ResizeObserver(entries => {
  for (const { target } of entries) measure(target);
});
for (const label of labels) observer.observe(label);
window.addEventListener('resize', () => labels.forEach(measure));
