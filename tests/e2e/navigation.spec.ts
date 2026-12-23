import { test, expect } from "@playwright/test";
import { experience, projects } from "../../src/content/site";

test.use({ reducedMotion: "reduce" });
test.beforeEach(async ({ page }) => {
  await page.route("**/_next/image?*", (route) => route.abort());
});

test("keyboard selection moves to Projects and returns from a private project", async ({
  page,
}) => {
  const project = projects.find((p) => p.isPrivate)!;
  await page.goto("/");
  await expect(page.locator('[data-hero-item="title"]')).toHaveAttribute(
    "style",
    /transform: none/,
  );
  await page.keyboard.press("Control+k");
  const search = page.getByRole("textbox", { name: "Search" });
  await expect(search).toBeFocused();
  await search.fill("Jump to");
  await search.press("ArrowDown");
  await search.press("ArrowDown");
  await search.press("ArrowUp");
  await search.press("Enter");
  await expect(search).toBeHidden();
  await expect(page.locator("#projects h2")).toBeInViewport();
  await page.getByRole("link", { name: project.title, exact: true }).click();
  await expect(page).toHaveURL("/projects/" + project.slug);
  const nav = page.getByRole("navigation");
  await expect(nav.getByText("Private repo")).toBeVisible();
  await expect(nav.getByRole("link", { name: /Source/ })).toHaveCount(0);
  await nav.getByRole("link", { name: /All work/ }).click();
  await expect(page).toHaveURL("/#projects");
  await expect(page.locator("#projects h2")).toBeInViewport();
});

test("experience links return to the work section", async ({ page }) => {
  await page.goto("/");
  const role = experience[0];
  await page.getByRole("link", { name: role.project, exact: true }).click();
  await expect(page).toHaveURL("/experience/" + role.id);
  await page
    .getByRole("navigation")
    .getByRole("link", { name: /All work/ })
    .click();
  await expect(page).toHaveURL("/#work");
  await expect(page.locator("#work h2")).toBeInViewport();
});

test("unknown project and experience pages return 404", async ({ request }) => {
  for (const section of ["projects", "experience"]) {
    const response = await request.get("/" + section + "/unknown-test-page");
    expect(response.status()).toBe(404);
  }
});
