import { expect, test } from "@playwright/test";
import { experience, projects, site } from "../../src/content/site";
import { caseStudies } from "../../src/content/details";

test("the search sitemap includes every portfolio page", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.ok()).toBeTruthy();
  const xml = await response.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => new URL(match[1]),
  );
  expect(urls.map((url) => url.pathname)).toEqual([
    "/",
    ...experience.map((item) => "/experience/" + item.id),
    ...projects.map((item) => "/projects/" + item.slug),
  ]);
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Sitemap: " + urls[0].origin + "/sitemap.xml");
});

test.beforeEach(async ({ page }) => {
  // Keep remote artwork and the image optimizer out of layout comparisons.
  await page.route("https://res.cloudinary.com/**", (route) => route.abort());
  await page.route("**/_next/image?*", (route) =>
    route.request().url().includes("cloudinary.com") ? route.abort() : route.continue(),
  );
});

test("hero and scroll-triggered metrics finish with motion enabled", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('[data-hero-item="loc"]')).toHaveAttribute(
    "style",
    /opacity: 1;/,
  );
  const metric = page.locator("#work dd").first();
  await expect(metric).toHaveText("0");
  await metric.scrollIntoViewIfNeeded();
  await expect(metric).toHaveText(experience[0].metrics[0].value);
  await expect(page.locator("#work article").first()).toHaveCSS("opacity", "1");
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("homepage layout, section order and project links", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(site.name);
    await expect(page.locator("#work dd").first()).toHaveText(
      experience[0].metrics[0].value,
    );
    expect(
      await page.locator("main > section").evaluateAll((nodes) => nodes.map((n) => n.id)),
    ).toEqual(["top", "education", "work", "projects", "services", "stack", "contact"]);
    for (const project of projects) {
      await expect(
        page.getByRole("link", { name: project.title, exact: true }),
      ).toHaveAttribute("href", "/projects/" + project.slug);
    }
    await expect(page.locator("#top img")).toHaveJSProperty("complete", true);
    await page.evaluate(() => document.fonts.ready);
    if (process.platform === "win32") {
      await expect(page.locator("#top")).toHaveScreenshot("hero.png");
    }
  });

  test("command palette resets, filters and opens a project", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-hero-item="title"]')).toHaveAttribute(
      "style",
      /transform: none;/,
    );
    await page.getByRole("button", { name: /Search/ }).click();
    const search = page.getByRole("textbox", { name: "Search" });
    await search.fill("no-matches-for-this");
    await expect(page.getByText("No matches")).toBeVisible();
    await search.press("Escape");
    await expect(search).toBeHidden();
    await page.keyboard.press("Control+k");
    await expect(search).toHaveValue("");
    await search.press("ArrowDown");
    await search.fill(projects[0].title);
    await search.press("Enter");
    await expect(page).toHaveURL("/projects/" + projects[0].slug);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(projects[0].title);
  });

  for (const { path, title, key } of [
    ...experience.map((e) => ({
      path: "/experience/" + e.id,
      title: e.project,
      key: e.id,
    })),
    ...projects.map((p) => ({
      path: "/projects/" + p.slug,
      title: p.title,
      key: p.slug,
    })),
  ]) {
    test(path, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
      const study = caseStudies[key];
      if (study)
        await expect(page.getByText(study.problem, { exact: true })).toBeVisible();
      const stage = study?.architecture?.nodes[1];
      if (stage) {
        await page.getByRole("button", { name: stage.label, exact: true }).click();
        await expect(page.getByText(stage.detail, { exact: true })).toBeVisible();
      }
    });
  }
});
