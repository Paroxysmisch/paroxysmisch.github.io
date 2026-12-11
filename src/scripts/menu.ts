// Mobile menu (<details class="menu-mobile">): animated close. A <details> normally vanishes the moment it
// closes, so closing first plays the CSS `mm-out` animation (via .closing) and only then removes [open].
// Every way of closing (summary tap, tap outside, Escape, choosing a section) goes through closeMenu().
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const menu = document.querySelector<HTMLDetailsElement>(".menu-mobile");
let timer = 0;

function finish(m: HTMLDetailsElement) {
  clearTimeout(timer);
  m.classList.remove("closing");
  m.open = false;
}

export function closeMenu(m: HTMLDetailsElement | null = menu) {
  if (!m?.open || m.classList.contains("closing")) return;
  const nav = m.querySelector("nav");
  // the animation only exists in the phone layout with motion allowed
  if (reduce.matches || !nav || innerWidth > 1024) {
    m.open = false;
    return;
  }
  m.classList.add("closing");
  const onEnd = (e: AnimationEvent) => {
    if (e.target !== nav || e.animationName !== "mm-out") return;
    nav.removeEventListener("animationend", onEnd);
    finish(m);
  };
  nav.addEventListener("animationend", onEnd);
  timer = window.setTimeout(() => {
    nav.removeEventListener("animationend", onEnd);
    if (m.classList.contains("closing")) finish(m);
  }, 320); // fallback if animationend never fires
}

if (menu) {
  const summary = menu.querySelector("summary");
  summary?.addEventListener("click", (e) => {
    if (menu.classList.contains("closing")) {
      // tapped again mid-close: stay open
      e.preventDefault();
      clearTimeout(timer);
      menu.classList.remove("closing");
    } else if (menu.open) {
      e.preventDefault();
      closeMenu(menu);
    }
  });
  document.addEventListener("click", (e) => {
    if (menu.open && !menu.contains(e.target as Node)) closeMenu(menu);
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.open) {
      closeMenu(menu);
      summary?.focus();
    }
  });
}
