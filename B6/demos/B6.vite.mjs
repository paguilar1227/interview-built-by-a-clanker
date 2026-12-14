import path from "node:path";
export default {
  resolve: { alias: { "@acme/shared": path.resolve(process.cwd(), "packages/shared/src/index.ts") } },
};
