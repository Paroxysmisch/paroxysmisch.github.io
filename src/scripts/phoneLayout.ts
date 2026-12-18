/** Phone layout constants shared by the scroll behaviours (mirrors the CSS in global.css). */
export const isPhone = () => innerWidth <= 1024;
export const headerH = 54;
// the animation band's height is the CSS --stage-h (clamped svh); read it from a probe so JS and CSS always agree
let probe: HTMLDivElement | null = null;
export const animH = () => {
  if (!probe) {
    probe = document.createElement("div");
    probe.style.cssText =
      "position:fixed;top:0;left:0;width:0;height:var(--stage-h);visibility:hidden;pointer-events:none";
    document.body.appendChild(probe);
  }
  return probe.offsetHeight || Math.min(460, Math.max(320, 0.48 * innerHeight));
};
/** viewport y where the settled section title sits (just below the animation) */
export const animBottom = () => headerH + animH();
/** top of the framed animation (mirrors PHONE_TOP in scene/camera.ts) */
export const animTop = 54 + 62;
/** scroll distance after a section title in which the animation stays fully sharp and visible (the text is only
 * starting to slide over its lower part), so reading the start of a section never shows a blurry animation */
export const hold = () => 0.4 * Math.max(0, animBottom() - animTop);
/** scroll distance (after the hold) over which text takes over the screen */
export const takeover = () => Math.min(0.62 * innerHeight, animBottom());
/** scroll distance (blank gap after a section's text) in which the next animation reveals itself */
export const gap = () => 0.55 * innerHeight;
export const LOW = 0.07; // animation opacity while text owns the screen

export const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

export interface PhoneState {
  /** chapter the scene should show */
  chapter: number;
  /** animation opacity 0..1 */
  anim: number;
  /** animation blur 0..1: starts well after the fade, so a mostly visible animation is never blurry */
  blur: number;
}

/** Windows-Phone-style: text takes over, then the next animation reveals before we land on its title. */
export function phoneState(tops: number[], y: number): PhoneState {
  let i = 0;
  tops.forEach((t, k) => {
    if (t <= y + 1) i = k;
  });
  const dPrev = y - (tops[i] as number);
  const next = tops[i + 1];
  // cover: 0 = animation fully on show, 1 = text owns the screen
  let cover = Math.min(1, Math.max(0, (dPrev - hold()) / takeover()));
  let chapter = i;
  if (next !== undefined) {
    const toNext = next - y;
    // the scene switches chapter earlier than the reveal, while it is hidden by the text
    if (toNext <= gap() + 0.5 * innerHeight) chapter = i + 1;
    // in the blank gap before the next section the text has gone, so its animation reveals itself, and is fully
    // on show (sharp, opaque) by the time the next title comes up from the bottom of the screen, i.e. before the snap
    // (this also keeps it sharp when nudging back up from a title)
    const full = Math.max(0, innerHeight - animBottom() - 36); // next title's top reaches the screen's bottom edge
    const len = 0.35 * innerHeight;
    if (toNext <= full + len) cover = Math.min(cover, Math.max(0, (toNext - full) / len));
  }
  const anim = 1 - (1 - LOW) * smooth(cover);
  const blur = smooth((cover - 0.35) / 0.65);
  return { chapter, anim, blur };
}
