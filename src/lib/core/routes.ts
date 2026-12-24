import type { Items, MenuModel } from "./menu-model";

export type ViewName = "theme-picker" | "background-picker" | "unlock-picker" | "keybindings";

// Rows the extension renders itself instead of running the shell command the
// JSONC names (those commands drive the Quickshell image grid).
//
// Match rows in the installed menu. Older releases use `style.*`, and
// maitri 0.8.0 moved them to `appearance.*`. maitri 4.6 still uses
// `appearance.*` for theme and background but omits the Plymouth unlock row.
export const VIEW_OVERRIDES: Record<string, ViewName> = {
  "appearance.theme": "theme-picker",
  "appearance.background": "background-picker",
  "learn.keybindings": "keybindings",
  "style.theme": "theme-picker",
  "style.background": "background-picker",
  "style.unlock": "unlock-picker",
  "appearance.unlock": "unlock-picker",
};

export type Resolved =
  | { kind: "root" }
  | { kind: "apps" }
  | { kind: "menu"; id: string }
  | { kind: "action"; id: string; action: string }
  | { kind: "view"; view: ViewName; id: string }
  | { kind: "unknown"; query: string };

// maitri 0.8.0 renamed the top-level `style` row to `appearance` and kept
// `style` as its alias, so `style.theme` (the documented 0.7.x route) is no id
// there. When an unknown id's first segment is the alias of a top-level row,
// swap in that row's id and resolve again.
function renamedSection(model: MenuModel, items: Items, itemOrder: string[], id: string): string {
  const dot = id.indexOf(".");
  if (dot < 0) return id;
  const head = model.resolveRoute(items, itemOrder, id.slice(0, dot));
  const section = items[head];
  if (!section || section.parent !== "root" || head === id.slice(0, dot)) return id;
  const swapped = `${head}${id.slice(dot)}`;
  return items[swapped] ? swapped : id;
}

export function resolve(model: MenuModel, items: Items, itemOrder: string[], input: string): Resolved {
  let id = model.resolveRoute(items, itemOrder, input);
  if (id === "root") return { kind: "root" };
  if (id === "apps") return { kind: "apps" };
  if (!items[id]) id = renamedSection(model, items, itemOrder, id);
  const entry = items[id];
  if (!entry) return { kind: "unknown", query: String(input || "") };
  const view = VIEW_OVERRIDES[entry.id];
  if (view) return { kind: "view", view, id: entry.id };
  if (entry.kind === "action") return { kind: "action", id: entry.id, action: entry.action };
  if (entry.kind === "link") {
    const target = items[entry.target];
    if (!target) return { kind: "unknown", query: entry.target };
    if (target.provider === "apps") return { kind: "apps" };
    return { kind: "menu", id: target.id };
  }
  if (entry.provider === "apps") return { kind: "apps" };
  return { kind: "menu", id: entry.id };
}
