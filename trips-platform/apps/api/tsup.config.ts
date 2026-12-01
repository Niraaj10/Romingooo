import { defineConfig } from "tsup";

// Bundle our own workspace packages (they ship TypeScript source); keep npm packages external.
export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  target: "node20",
  clean: true,
  sourcemap: true,
  noExternal: [/^@trips\//],
});
