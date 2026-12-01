import { join } from "node:path";
import { loadMenuModel } from "../src/lib/core/menu-model";
import { loadMenu } from "../src/lib/core/menu-source";

export const FIXTURES = join(__dirname, "fixtures");
// `npm test` runs the suite twice: against the 0.7.x model and, with
// MAITRI_MODEL=0.8, against the vendored 0.8.0 model. MAITRI_PATH overrides both.
export const OLD_MODEL_PATH = join(FIXTURES, "MenuModel.js");
export const NEW_MODEL_PATH = join(FIXTURES, "MenuModel.0.8.js");
export const MODEL_PATH = process.env.MAITRI_PATH
  ? join(process.env.MAITRI_PATH, "shell/plugins/menu/MenuModel.js")
  : process.env.MAITRI_MODEL === "0.8" ? NEW_MODEL_PATH : OLD_MODEL_PATH;

export function model(path = MODEL_PATH) {
  return loadMenuModel(path);
}

export function menu(overlay = "user-overlay.jsonc", base = "default-menu.jsonc", modelPath = MODEL_PATH) {
  const m = model(modelPath);
  return { model: m, menu: loadMenu(m, join(FIXTURES, base), join(FIXTURES, overlay)) };
}
