import { createApplication as createPlatform } from "../../server/index.mjs";
import { seed } from "./seed.mjs";

export function createApplication(options) {
  options.store.transaction(() => seed(options.store));
  return createPlatform(options);
}
