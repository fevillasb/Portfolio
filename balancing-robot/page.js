// Case study page behavior: equations, code highlighting, contents, image viewer, appendix.

// Equations (KaTeX). Falls back to the raw TeX text if the CDN script did not load.
if (window.katex) {
  document.querySelectorAll('.math').forEach(el => {
    const tex = el.textContent;
    try {
      window.katex.render(tex, el, {
        displayMode: el.classList.contains('display'),
        throwOnError: false
      });
    } catch (err) { /* leave the TeX text in place */ }
  });
}

// MATLAB syntax highlighting (highlight.js only adds <span>s; the code text is unchanged)
if (window.hljs) {
  document.querySelectorAll('pre.code code').forEach(el => window.hljs.highlightElement(el));
}

// Contents: always open on desktop, collapsed on mobile
const toc = document.querySelector('details.toc');
const desktop = window.matchMedia('(min-width: 961px)');
function syncToc() { if (toc) toc.open = desktop.matches; }
syncToc();
desktop.addEventListener('change', syncToc);
if (toc) {
  // on mobile, close the contents after choosing a section
  toc.addEventListener('click', e => {
    if (!desktop.matches && e.target.closest('a')) toc.open = false;
  });
}

// Highlight the current section in the contents
const tocLinks = new Map();
document.querySelectorAll('.toc a[href^="#"]').forEach(a => tocLinks.set(a.getAttribute('href').slice(1), a));
const spyEls = Array.from(document.querySelectorAll('.cs-body > section, .cs-body > details'));
let spyQueued = false;
function updateSpy() {
  spyQueued = false;
  const line = window.innerHeight * 0.3;
  let current = spyEls[0];
  spyEls.forEach(s => { if (s.getBoundingClientRect().top <= line) current = s; });
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  if (atBottom) current = spyEls[spyEls.length - 1];
  tocLinks.forEach(a => a.removeAttribute('aria-current'));
  const a = current && tocLinks.get(current.id);
  if (a) a.setAttribute('aria-current', 'true');
}
function queueSpy() { if (!spyQueued) { spyQueued = true; setTimeout(updateSpy, 60); } }
window.addEventListener('scroll', queueSpy, { passive: true });
window.addEventListener('resize', queueSpy);
updateSpy();

// Appendix: open it when linked to
const appendix = document.getElementById('appendix');
function openForHash() {
  if (!appendix) return;
  const t = location.hash && document.getElementById(location.hash.slice(1));
  if (t && (t === appendix || appendix.contains(t))) appendix.open = true;
}
openForHash();
window.addEventListener('hashchange', openForHash);
document.querySelectorAll('.toc a[href="#appendix"]').forEach(a =>
  a.addEventListener('click', () => { appendix.open = true; }));

// Click any plot or handwritten page to enlarge it
const box = document.getElementById('lightbox');
if (box && box.showModal) {
  const big = box.querySelector('img');
  const cap = box.querySelector('.lb-cap');
  document.addEventListener('click', e => {
    const b = e.target.closest('button.zoom');
    if (!b) return;
    const img = b.querySelector('img');
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    const fc = b.closest('figure').querySelector('figcaption');
    cap.replaceChildren(...Array.from(fc.childNodes).map(n => n.cloneNode(true)));
    box.showModal();
  });
  // clicking the dark backdrop or the image closes it
  box.addEventListener('click', e => { if (e.target === box || e.target === big) box.close(); });
}
