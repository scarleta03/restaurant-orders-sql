// A small guided tour. tour(steps) opens a card that points at one part of the page at a time.
// Each step: {at: 'css selector', h: 'heading', p: 'text', go: optional function, label: 'button text for go'}
// The page stays usable the whole time, so people can try each step themselves.
export function tour(steps, opener) {
  document.getElementById('tour')?.remove();
  const card = document.createElement('div');
  card.id = 'tour'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Tutorial');
  card.innerHTML = `<style>
#tour{position:fixed;z-index:9;left:16px;right:16px;bottom:16px;max-width:400px;margin-left:auto;padding:16px 18px;border-radius:8px;background:#15171c;color:#fff;box-shadow:0 8px 30px #0006;font-size:16px;line-height:1.45}
#tour h2{font-size:19px;line-height:1.25;margin:0 0 6px;color:#fff}#tour p{margin:0 0 14px}#tour .r0{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#tour small{font-size:14px;color:#c3c7d1;margin-right:auto}
#tour button{min-height:44px;padding:0 14px;border-radius:6px;border:1px solid #ffffff66;background:none;color:#fff;font:inherit;font-weight:600;cursor:pointer}#tour .nx{background:#fff;color:#15171c;border-color:#fff}#tour .do{width:100%;margin-bottom:10px}
.tour-at{outline:4px solid #ff7a1a!important;outline-offset:4px;border-radius:4px;scroll-margin:24px}
</style><div aria-live="polite"><h2></h2><p></p></div><button class="do"></button><div class="r0"><small></small><button class="bk">Back</button><button class="nx"></button><button class="x">Close</button></div>`;
  document.body.append(card);
  const $ = s => card.querySelector(s);
  let i = 0, mark;
  const clear = () => mark?.classList.remove('tour-at');
  function show() {
    const s = steps[i]; clear();
    mark = document.querySelector(s.at); mark?.classList.add('tour-at');
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    // Keep the highlighted part above the card
    if (mark) scrollTo({ top: mark.getBoundingClientRect().top + scrollY - 28, behavior: calm ? 'auto' : 'smooth' });
    $('h2').textContent = s.h; $('p').textContent = s.p; $('small').textContent = `${i + 1} of ${steps.length}`;
    $('.do').hidden = !s.go; $('.do').textContent = s.label || 'Do it for me'; $('.do').onclick = s.go;
    $('.bk').hidden = i === 0; $('.x').hidden = i === steps.length - 1;
    $('.nx').textContent = i === steps.length - 1 ? 'Done' : 'Next';
  }
  function close() { clear(); card.remove(); removeEventListener('keydown', esc); opener?.focus(); }
  const esc = e => { if (e.key === 'Escape') close(); };
  addEventListener('keydown', esc);
  $('.nx').onclick = () => { if (i === steps.length - 1) close(); else { i++; show(); } };
  $('.bk').onclick = () => { i--; show(); };
  $('.x').onclick = close;
  show(); $('.nx').focus({ preventScroll: true });
}
