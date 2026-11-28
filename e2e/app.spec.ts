import { expect, test } from "@playwright/test";

const movie = {
  id: 101,
  title: "Test Movie",
  overview: "A test movie with a surprising story.",
  poster_path: null,
  vote_average: 8.2,
  release_date: "2026-01-02",
};

test.beforeEach(async ({ page }) => {
  await page.route("http://127.0.0.1:3000/api/movies", (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify([movie]),
    }),
  );
  await page.route("http://127.0.0.1:3000/api/favorites", async (route) => {
    if (route.request().method() === "POST") {
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({ favorite: true }),
      });
    } else {
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({ favorites: [] }),
      });
    }
  });
});

test("renders the grid and toggles a favorite", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Test Movie" })).toBeVisible();
  await page
    .getByRole("button", { name: "Add Test Movie to favorites" })
    .click();
  await expect(
    page.getByRole("button", { name: "Remove Test Movie from favorites" }),
  ).toBeVisible();
});

test("searches and shows the movie tooltip", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Search movies" }).fill("Test");
  await expect(page.getByRole("heading", { name: "Test Movie" })).toBeVisible();
  await page.getByRole("article").hover();
  await expect(page.getByRole("tooltip", { name: "Did you know?" })).toBeVisible();
});
