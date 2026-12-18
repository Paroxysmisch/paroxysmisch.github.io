// Phone progress strip as a section scrubber: press a segment and the strip pops out (the pressed segment biggest,
// with a tag naming its section); slide along it to cut between sections live; let go to stay. A plain tap glides to
// the tapped section.
import { isPhone } from "./phoneLayout";
import { jumpTo } from "./snap";

const strip = document.getElementById("progress-strip");
if (strip) {
  const segs = [...strip.querySelectorAll<HTMLElement>(":scope > span")];
  const n = segs.length;
  // section names come from the (desktop) rail, which lists every section in the same order as the strip
  const names = [...document.querySelectorAll<HTMLElement>("#rail .tag-label")].map((t) => ({
    num: t.querySelector(".n")?.textContent ?? "",
    label: (t.textContent ?? "").replace(t.querySelector(".n")?.textContent ?? "", "").trim(),
  }));
  const tip = document.createElement("div");
  tip.className = "strip-tip";
  tip.setAttribute("aria-hidden", "true");
  strip.appendChild(tip);

  let pid: number | null = null;
  let hot = -1;
  let moved = false;

  const indexAt = (x: number) => {
    const r = strip.getBoundingClientRect();
    return Math.min(n - 1, Math.max(0, Math.floor(((x - r.left) / r.width) * n)));
  };
  const setHot = (k: number) => {
    if (k === hot) return;
    segs[hot]?.classList.remove("hot");
    hot = k;
    const seg = segs[k] as HTMLElement;
    seg.classList.add("hot");
    const nm = names[k];
    tip.innerHTML = `<span class="n">${nm?.num ?? ""}</span> ${nm?.label ?? ""}`;
    tip.style.setProperty("--tc", seg.style.getPropertyValue("--c") || "var(--accent)");
    // centre the tag under the segment, kept on screen
    const r = strip.getBoundingClientRect();
    const centre = r.width * ((k + 0.5) / n);
    const w = tip.offsetWidth;
    const x = Math.min(r.width - w - 10, Math.max(10, centre - w / 2));
    tip.style.setProperty("--x", `${x.toFixed(1)}px`);
  };
  const end = () => {
    if (pid !== null && strip.hasPointerCapture(pid)) strip.releasePointerCapture(pid);
    pid = null;
    strip.classList.remove("scrub");
    segs[hot]?.classList.remove("hot");
    hot = -1;
  };

  strip.addEventListener("pointerdown", (e) => {
    if (!isPhone() || pid !== null || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    pid = e.pointerId;
    strip.setPointerCapture(pid);
    moved = false;
    setHot(indexAt(e.clientX));
    // first frame: tag placed; next frame: pop out (so the tag doesn't fly in from the last position)
    requestAnimationFrame(() => pid !== null && strip.classList.add("scrub"));
  });
  strip.addEventListener("pointermove", (e) => {
    if (e.pointerId !== pid) return;
    const k = indexAt(e.clientX);
    if (k === hot) return;
    setHot(k);
    moved = true;
    jumpTo(k, false); // scrubbing: cut straight to the section under the finger
  });
  strip.addEventListener("pointerup", (e) => {
    if (e.pointerId !== pid) return;
    const k = hot;
    end();
    if (!moved) jumpTo(k); // a tap: glide there
  });
  strip.addEventListener("pointercancel", end);
  strip.addEventListener("lostpointercapture", () => pid !== null && end());
  // no long-press callout / context menu on the strip
  strip.addEventListener("contextmenu", (e) => e.preventDefault());
}
