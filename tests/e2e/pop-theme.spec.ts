import { test, expect } from "@playwright/test";

const mockAlbums = [
  {
    title: "Sugar Static",
    artist: "The Test Stamp",
    img: "/img/pop.jpg",
    stream_url: "https://example.com/pop.mp3",
    link: "https://example.bandcamp.com/",
    track_count: 10,
    release_date: "2026-09-23",
  },
];

test.describe("Pop dark theme", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("**/api/albums**", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(mockAlbums),
      }),
    );
  });

  test("uses separate dark artwork for new and hot Pop modes", async ({
    page,
  }) => {
    await page.goto("/?genre=indie-pop&mode=new");
    await expect(page.locator("#title")).toContainText("Sugar Static");
    await expect(page.locator("body")).toHaveClass(/genre-theme-pop-new/);

    const lightBackground = await page
      .locator("body")
      .evaluate((body) => window.getComputedStyle(body).backgroundImage);

    await page.locator("#theme-btn").click();
    await expect(page.locator("body")).toHaveClass(/theme-dark/);

    const darkNewBackground = await page
      .locator("body")
      .evaluate((body) => window.getComputedStyle(body).backgroundImage);

    expect(darkNewBackground).not.toBe(lightBackground);
    expect(darkNewBackground).toContain("63, 214, 255");

    await page.locator("#hot-btn").click();
    await expect(page.locator("body")).toHaveClass(/genre-theme-pop-hot/);

    const darkHotBackground = await page
      .locator("body")
      .evaluate((body) => window.getComputedStyle(body).backgroundImage);

    expect(darkHotBackground).not.toBe(darkNewBackground);
    expect(darkHotBackground).toContain("234, 255, 0");
  });
});
