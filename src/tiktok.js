// The TikTok feed: TikTok's own profile embed, so the newest videos and the follower count keep themselves up to date.
// It is heavy (about 3 MB), so it only loads when someone scrolls near it, and waits for a tap if she is saving data.
import { smooth } from './kit.js';

const FEED = 'https://www.tiktok.com/embed/@afroheatfitness?lang=en-US', NAME = '__tt_embed__v4210'; // TikTok only reports its height to frames named like this

export function startTikTok(root, { reduced }) {
  const box = root.querySelector('.tok-feed'), wait = root.querySelector('.tok-wait');
  let frame = null;
  const load = () => {
    if (frame) return;
    frame = document.createElement('iframe');
    frame.name = NAME; frame.title = 'Latest videos from @afroheatfitness on TikTok'; frame.src = FEED; frame.allow = 'fullscreen'; frame.referrerPolicy = 'strict-origin-when-cross-origin';
    box.append(frame); wait.textContent = 'Getting our latest videos from TikTok.';
    setTimeout(() => { if (!box.classList.contains('loaded')) wait.innerHTML = 'TikTok is not loading right now. <a target="_blank" rel="noopener" href="https://www.tiktok.com/@afroheatfitness">Watch us there</a>'; }, 12000);
  };
  addEventListener('message', e => {
    if (!frame || e.origin !== 'https://www.tiktok.com' || e.source !== frame.contentWindow) return;
    let d = e.data; if (typeof d === 'string') try { d = JSON.parse(d); } catch { return; }
    if (d?.signalSource !== NAME || !(d.height > 200 && d.height < 1200)) return;
    frame.style.height = `${Math.ceil(d.height)}px`; box.classList.add('loaded');
  });
  if (navigator.connection?.saveData) { wait.innerHTML = '<button type="button" class="btn">Show our latest videos</button>'; wait.firstChild.addEventListener('click', load); }
  else new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: '700px 0px' }).observe(root);

  if (reduced) return;
  const cards = [[root.querySelector('.insta'), -1], [box, 1]]; // the two cards swing in from either side
  const turn = () => { const r = root.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return; for (const [el, side] of cards) { const e = 1 - smooth((innerHeight - el.parentElement.getBoundingClientRect().top) / (innerHeight * .7)); el.style.transform = e < .002 ? 'none' : `translate3d(${(side * e * 90).toFixed(1)}px, 0, ${(-e * 420).toFixed(0)}px) rotateY(${(-side * e * 42).toFixed(2)}deg)`; } };
  addEventListener('scroll', turn, { passive: true }); addEventListener('resize', turn); turn();
}