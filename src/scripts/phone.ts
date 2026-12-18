// Phone only: scroll position drives the animation opacity and which chapter the 3D scene shows.
import { isPhone, phoneState } from "./phoneLayout";

const secs = [...document.querySelectorAll<HTMLElement>("section[data-chapter]")];
const root = document.documentElement;
// --anim is only read by #stage and #info: writing it on <html> would restyle the whole document every scroll frame
const targets = () =>
  [document.getElementById("stage"), document.getElementById("info")].filter(
    Boolean,
  ) as HTMLElement[];
let lastAnim = "";
const setAnim = (v: string | null) => {
  if (v === lastAnim) return;
  lastAnim = v ?? "";
  for (const el of targets()) {
    if (v === null) el.style.removeProperty("--anim");
    else el.style.setProperty("--anim", v);
  }
};
// the blur filter only exists while the text is covering the animation: a filter on the live WebGL stage costs an
// offscreen copy + blur every frame, so it must never sit on the visible, 60 fps animation (it switches on/off at a
// ~0.05 px radius, which is invisible)
let lastBlur = "";
const setBlur = (v: string | null) => {
  if (v === lastBlur) return;
  lastBlur = v ?? "";
  const stage = document.getElementById("stage");
  if (!stage) return;
  stage.style.setProperty("--blur", v ?? "0");
  stage.classList.toggle("blurred", v !== null && Number(v) > 0.008);
};
let raf = 0;

export const sectionTops = () =>
  secs.map((el) => Math.round(el.getBoundingClientRect().top + scrollY));

function update() {
  if (!isPhone()) {
    setAnim(null);
    setBlur(null);
    (window as unknown as { __anim?: number }).__anim = 1;
    delete root.dataset.phoneChapter;
    return;
  }
  const st = phoneState(sectionTops(), scrollY);
  setAnim(st.anim.toFixed(3));
  setBlur(st.blur.toFixed(3));
  (window as unknown as { __anim?: number }).__anim = st.anim;
  const ch = String(st.chapter);
  if (root.dataset.phoneChapter !== ch) root.dataset.phoneChapter = ch;
}
const onScroll = () => {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(update);
};
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
update();
