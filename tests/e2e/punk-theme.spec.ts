import { test, expect } from "@playwright/test";

const mockAlbums = [
  {
    title: "Staple Gun Hymn",
    artist: "The Test Stamp",
    img: "/img/punk.jpg",
    stream_url: "https://example.com/punk.mp3",
    link: "https://example.bandcamp.com/",
    track_count: 12,
    release_date: "2026-09-23",
  },
];

test.describe("Punk dark theme", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("/api/albums", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(mockAlbums),
      }),
    );
  });

  test("uses separate dark artwork for new and hot Punk modes", async ({
    page,
  }) => {
    await page.goto("/?genre=punk-rock&mode=new");
    await expect(page.locator("#title")).toContainText("Staple Gun Hymn");
    await expect(page.locator("body")).toHaveClass(/genre-theme-punk-new/);

    const lightBackground = await page
      .locator("body")
      .evaluate((body) => window.getComputedStyle(body).backgroundImage);

    await page.locator("#theme-btn").click();
    await expect(page.locator("body")).toHaveClass(/theme-dark/);

    const darkNewBackground = await page
      .locator("body")
      .evaluate((body) => window.getComputedStyle(body).backgroundImage);

    expect(darkNewBackground).not.toBe(lightBackground);
    expect(darkNewBackground).toContain("155, 224, 58");

    await page.locator("#hot-btn").click();
    await expect(page.locator("body")).toHaveClass(/genre-theme-punk-hot/);

    const darkHotBackground = await page
      .locator("body")
      .evaluate((body) => window.getComputedStyle(body).backgroundImage);

    expect(darkHotBackground).not.toBe(darkNewBackground);
    expect(darkHotBackground).toContain("255, 106, 42");
  });
});
