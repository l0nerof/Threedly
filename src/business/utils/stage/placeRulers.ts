import type { StageRuler } from "./modelStage";

/** Between a ruler and the middle of its label (px). */
const LABEL_GAP = 18;

/**
 * Moves the lines and the labels inside `root` to where the sides of the model
 * are in this frame. Both carry the name of their side in `data-side`.
 */
export function placeRulers(root: HTMLElement, rulers: StageRuler[]) {
  const middle = { x: root.clientWidth / 2, y: root.clientHeight / 2 };

  for (const { side, from, to } of rulers) {
    const line = root.querySelector(`line[data-side="${side}"]`);
    line?.setAttribute("x1", from.x.toFixed(1));
    line?.setAttribute("y1", from.y.toFixed(1));
    line?.setAttribute("x2", to.x.toFixed(1));
    line?.setAttribute("y2", to.y.toFixed(1));

    const label = root.querySelector<HTMLElement>(`span[data-side="${side}"]`);
    if (!label) continue;
    const x = (from.x + to.x) / 2;
    const y = (from.y + to.y) / 2;
    // Off the ruler, away from the model.
    const away = Math.hypot(x - middle.x, y - middle.y) || 1;
    const left = x + ((x - middle.x) / away) * LABEL_GAP;
    const top = y + ((y - middle.y) / away) * LABEL_GAP;
    label.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px) translate(-50%, -50%)`;
  }
}
