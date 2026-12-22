import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { types } from "./schema.js";

export default defineConfig({
  name: "portfolio",
  title: "Portfolio",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID,
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [
    structureTool({
      structure: (S) =>
        S.document().schemaType("portfolio").documentId("portfolio").title("Portfolio"),
    }),
  ],
  document: {
    actions: (actions) =>
      actions.filter(
        ({ action }) => !["delete", "duplicate", "unpublish"].includes(action),
      ),
  },
  schema: { types, templates: () => [] },
});
