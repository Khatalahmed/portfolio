import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { projects, experience } from "../../src/content/site";

test.use({ reducedMotion: "reduce" });

// Allow improvements without exempting a whole rule, page or component.
const demo = { ".text-red-400\\/70": 3.83 };
const contrastFloor: Record<string, Record<string, number>> = {
  "/": demo,
  "/projects/acme-support": demo,
  "command palette": {
    ".bg-accent-dim\\/30 > .min-w-0 > .block.truncate.text-\\[11px\\]": 4.2,
    ".bg-accent-dim\\/30 > .text-\\[10px\\].shrink-0.tracking-wide": 4.2,
  },
};

const paths = [
  "/",
  ...projects.map((p) => "/projects/" + p.slug),
  ...experience.map((e) => "/experience/" + e.id),
];
for (const path of [...paths, "command palette"]) {
  test("accessibility " + path, async ({ page }, info) => {
    const dialog = path === "command palette";
    await page.route("**/_next/image?*", (route) => route.abort());
    const response = await page.goto(dialog ? "/" : path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const scan = new AxeBuilder({ page }).withTags([
      "wcag2a",
      "wcag2aa",
      "wcag21a",
      "wcag21aa",
      "wcag22aa",
    ]);
    if (dialog) {
      await page.getByRole("button", { name: /Search/ }).click();
      await expect(page.getByRole("textbox", { name: "Search" })).toBeFocused();
      scan.include('[role="dialog"]');
    }
    const { violations, incomplete } = await scan.analyze();
    const remaining = new Map(Object.entries(contrastFloor[path] ?? {}));
    const issues = violations.flatMap(({ id, nodes }) =>
      nodes.flatMap((node) => {
        const selector = node.target.join(" ");
        const floor = remaining.get(selector);
        const ratio = Number(
          node.any.find((check) => check.id === "color-contrast")?.data?.contrastRatio,
        );
        if (id === "color-contrast" && floor !== undefined && ratio >= floor) {
          remaining.delete(selector);
          info.annotations.push({
            type: "existing contrast",
            description: selector + " at " + ratio,
          });
          return [];
        }
        return [{ id, selector, reason: node.failureSummary }];
      }),
    );
    if (violations.length || incomplete.length)
      await info.attach("accessibility", {
        body: JSON.stringify({ violations, incomplete }, null, 2),
        contentType: "application/json",
      });
    expect(issues).toEqual([]);
  });
}
