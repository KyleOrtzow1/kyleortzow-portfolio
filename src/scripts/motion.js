// One switch for all motion on the site. It starts from the visitor's system setting,
// and remembers a choice made with the "Pause motion" button.
const KEY = 'atlas-motion';
const query = matchMedia('(prefers-reduced-motion: reduce)');
const listeners = new Set();

function stored() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

const saved = stored();
let still = saved ? saved === 'still' : query.matches;

export const isStill = () => still;

export function setStill(value) {
  still = value;
  try {
    localStorage.setItem(KEY, value ? 'still' : 'moving');
  } catch {
    // Private browsing: the choice lasts for this page only.
  }
  listeners.forEach((fn) => fn(still));
}

export function onStillChange(fn) {
  listeners.add(fn);
}

query.addEventListener('change', () => {
  if (stored()) return;
  still = query.matches;
  listeners.forEach((fn) => fn(still));
});

/** Runs `fn` once, the first time most of `el` is on screen. */
export function whenSeen(el, fn) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      fn();
    },
    { threshold: 0.6 },
  );
  observer.observe(el);
}
