/**
 * Boop: a mark that answers the pointer with a small push on a spring and comes back by itself (Josh Comeau's
 * "boop"; the numbers are his, measured on his site: a 150 ms push, springy 300 / 10, pushes of 2-3 px). The
 * spring keeps its velocity when its target changes, so a mark flies on, turns by itself and passes zero; a CSS
 * transition starts a new curve from rest there and the mark hits a wall. Recipe: `_гайды-паттерны/animations/
 * boop-icons.md` (our code, after the React Spring model).
 *
 * Every mark does what it names: an arrow forward steps forward, an arrow out steps out, a chevron dips, the globe
 * turns, the logo's three lines run as a wave. Written straight to the element's `translate` / `rotate`, not
 * through a custom property. From the keyboard nothing moves (`pointerenter` does not fire on Tab), a touch does not
 * boop (no hover there; the press answers), and under reduced motion the push is skipped: the hover's colour answers.
 */

type SpringConfig = { tension: number; friction: number };

const SPRINGY: SpringConfig = { tension: 300, friction: 10 };
const LIGHT: SpringConfig = { tension: 170, friction: 18 };
const BOOP_MS = 150;

type Spring = {
  value: number;
  velocity: number;
  target: number;
  config: SpringConfig;
  onChange: (value: number) => void;
};

const active = new Set<Spring>();
let lastTime: number | null = null;

const tick = (now: number): void => {
  const ms = Math.min(lastTime === null ? 16 : now - lastTime, 64);
  lastTime = now;
  active.forEach((spring) => {
    const { tension, friction } = spring.config;
    // One step a millisecond inside the frame, so the motion is the same at 60 and 120 Hz.
    for (let i = 0; i < ms; i += 1) {
      const force = -tension * (spring.value - spring.target) - friction * spring.velocity;
      spring.velocity += force * 0.001;
      spring.value += spring.velocity * 0.001;
    }
    if (Math.abs(spring.velocity) < 0.01 && Math.abs(spring.value - spring.target) < 0.001) {
      spring.value = spring.target;
      spring.velocity = 0;
      active.delete(spring);
    }
    spring.onChange(spring.value);
  });
  if (active.size > 0) requestAnimationFrame(tick);
  else lastTime = null;
};

const setTarget = (spring: Spring, target: number): void => {
  spring.target = target;
  active.add(spring);
  if (lastTime === null) requestAnimationFrame(tick);
};

type Kind = "forward" | "nudge" | "down" | "turn" | "wave";

/** How each kind of mark moves at the push's full height (t = 1); t overshoots past 1 and under 0 on the spring. */
const MOVES: Record<Exclude<Kind, "wave">, { config: SpringConfig; apply: (el: HTMLElement | SVGElement, t: number) => void }> = {
  forward: { config: SPRINGY, apply: (el, t) => { el.style.translate = `${3 * t}px 0`; } },
  // A soft push for the arrow in a card's round button: 2 px on the light spring, nearly no overshoot (Olga,
  // 11.12.2026: the springy push was too much in a 32 px button).
  nudge: { config: LIGHT, apply: (el, t) => { el.style.translate = `${2 * t}px 0`; } },
  down: { config: SPRINGY, apply: (el, t) => { el.style.translate = `0 ${2.5 * t}px`; } },
  turn: { config: LIGHT, apply: (el, t) => { el.style.rotate = `${14 * t}deg`; } },
};

/** Where the marks are and what kind each is; the trigger is the control around the mark. */
const MARKS: [selector: string, kind: Kind][] = [
  [".link-mark svg", "forward"], // the icon, not its span: theme A fades the span in by translate (themes.css)
  [":is(.card__go, .chapter-list__go) svg", "nudge"],
  // The video's play button does not move: its hover is the deeper shadow (Olga, 11.12.2026: the triangle twitched).
  [".button--primary:not(.hero__to-list) svg", "forward"],
  [":is(.site-footer__out, .header-menu__out, .mobile-menu__out)", "forward"], // one arrow for every link, out of the site too (Olga, 11.12.2026)
  [":is(.header-menu__chevron, .lang-menu__chevron)", "down"],
  [".hero__to-list svg", "down"],
  [".lang-menu__button > svg", "turn"],
  [".site-header__mark path", "wave"],
];

type Part = { spring: Spring; delay: number };

const motionOK = window.matchMedia("(prefers-reduced-motion: no-preference)");

const attach = (trigger: Element, parts: Part[]): void => {
  let isBooped = false;
  trigger.addEventListener("pointerenter", (event) => {
    // A boop answers hovering. A finger has no hover: on a touch screen pointerenter comes with the tap, and the push
    // under the finger doubled the button's own press (Olga, 11.12.2026). Mouse and pen only.
    if ((event as PointerEvent).pointerType === "touch") return;
    if (!motionOK.matches || isBooped) return;
    isBooped = true;
    parts.forEach(({ spring, delay }) => window.setTimeout(() => setTarget(spring, 1), delay));
    window.setTimeout(() => {
      isBooped = false;
      parts.forEach(({ spring, delay }) => window.setTimeout(() => setTarget(spring, 0), delay));
    }, BOOP_MS);
  });
};

/** Finds every mark on the page and gives its control a boop. Call once per page. */
export const mountBoops = (): void => {
  const byTrigger = new Map<Element, Part[]>();
  MARKS.forEach(([selector, kind]) => {
    document.querySelectorAll<HTMLElement | SVGElement>(selector).forEach((el) => {
      const trigger = el.closest("a, button, summary, [data-press]"); // a card whose link covers it answers as a whole
      if (!trigger) return;
      const parts = byTrigger.get(trigger) ?? [];
      if (kind === "wave") {
        // The logo's lines one after another, 40 ms apart, each 2 px along: a wave across the mark.
        const spring: Spring = { value: 0, velocity: 0, target: 0, config: SPRINGY, onChange: (t) => { el.style.translate = `${2 * t}px 0`; } };
        parts.push({ spring, delay: parts.length * 40 });
      } else {
        const { config, apply } = MOVES[kind];
        parts.push({ spring: { value: 0, velocity: 0, target: 0, config, onChange: (t) => apply(el, t) }, delay: 0 });
      }
      byTrigger.set(trigger, parts);
    });
  });
  byTrigger.forEach((parts, trigger) => attach(trigger, parts));
};
