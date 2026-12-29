import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

test("home page renders and a visitor can finish an endorsement and a visual lab prompt", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const plays: string[] = [];
    (window as Window & { __audioPlays?: string[] }).__audioPlays = plays;
    HTMLMediaElement.prototype.play = function play() {
      plays.push(this.src);
      return Promise.resolve();
    };
  });

  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: "Counselor's Questionable Endorsements",
    })
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /Pine Cone Fresh/ })).toBeVisible();

  const error = page.locator("#input-error");
  await page.getByRole("button", { name: "Get Endorsement!" }).click();
  await expect(error).toBeVisible();
  await expect(error).toHaveText("Please type a product name first!");

  await page.getByRole("button", { name: /Pine Cone Fresh/ }).click();
  await expect(page.getByLabel("Type a product YOU want endorsed:")).toHaveValue(
    "Pine Cone Fresh"
  );
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as Window & { __audioPlays?: string[] }).__audioPlays ?? []
      )
    )
    .toEqual(expect.arrayContaining([expect.stringMatching(/pine-cone-fresh/)]));
  await page.getByRole("button", { name: "Get Endorsement!" }).click();

  const caption = page.locator("#caption");
  await expect(caption).toHaveText(
    /I personally guarantee Pine Cone Fresh will change your life!|Scouts, trust me: Pine Cone Fresh is the only product you'll ever need!/
  );
  await expect(error).toBeHidden();

  await page.getByRole("link", { name: /Real Education/ }).click();
  await expect(page.getByRole("heading", { name: "Visual Lab" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to Home" })).toHaveAttribute(
    "href",
    "/"
  );

  const printButton = page.getByRole("button", { name: /Print it/ });
  await expect(printButton).toBeDisabled();
  await page
    .getByLabel("What do you want to understand visually?")
    .fill("how a lever works");
  await expect(printButton).toBeEnabled();
  await printButton.click();

  await expect(
    page.getByRole("heading", { name: "How a Lever Works" })
  ).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText("A lever multiplies your force")).toBeVisible();
  await expect(page.getByText("Fulcrum = pivot point")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Print another version" })
  ).toBeVisible({ timeout: 20_000 });
});

async function settleMotion(page: Page) {
  await page.waitForFunction(() => {
    const nodes = [
      document.querySelector("h1"),
      document.querySelector("#visual-prompt"),
      document.querySelector("button.rounded-full"),
    ].filter((node): node is Element => node !== null);
    return nodes.every((node) => {
      let opacity = 1;
      let current: Element | null = node;
      while (current && current !== document.documentElement) {
        opacity *= Number(getComputedStyle(current).opacity || "1");
        current = current.parentElement;
      }
      return opacity > 0.99;
    });
  });
}

async function expectNoSeriousViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations
    .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
    .map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.map((node) => node.target.join(" ")),
    }));
  expect(serious).toEqual([]);
}

test("home and visual lab have no serious or critical axe violations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  await page.goto("/");
  await settleMotion(page);
  await expectNoSeriousViolations(page);

  await page.goto("/visual-lab");
  await settleMotion(page);
  await expectNoSeriousViolations(page);
});

test("phone bubble is a fake-number button and stays clear of mobile content", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  const bubble = page.getByRole("button", { name: /1-800-SCAM/ });
  await expect(bubble).toBeVisible();
  await expect(page.getByText("This is a fake number.")).toBeHidden();

  const overlap = await page.evaluate(() => {
    const bubbleEl = document.querySelector(".phone-bubble");
    const offer = document.querySelector(".offer-banner");
    if (!(bubbleEl instanceof HTMLElement) || !(offer instanceof HTMLElement)) {
      return { offer: true, footer: true, position: "missing", subFont: "0px" };
    }
    const hits = (a: DOMRect, b: DOMRect) =>
      !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
    const bubbleBox = bubbleEl.getBoundingClientRect();
    const offerBox = offer.getBoundingClientRect();
    window.scrollTo(0, document.body.scrollHeight);
    const footer = document.querySelector(".footer");
    const footerBox = footer instanceof HTMLElement ? footer.getBoundingClientRect() : null;
    const bubbleAfterScroll = bubbleEl.getBoundingClientRect();
    return {
      offer: hits(bubbleBox, offerBox),
      footer: footerBox ? hits(bubbleAfterScroll, footerBox) : true,
      position: getComputedStyle(bubbleEl).position,
      subFont: getComputedStyle(document.querySelector(".phone-bubble-sub")!).fontSize,
    };
  });
  expect(overlap.offer).toBe(false);
  expect(overlap.footer).toBe(false);
  expect(overlap.position).not.toBe("fixed");
  expect(parseFloat(overlap.subFont)).toBeGreaterThanOrEqual(11);

  await bubble.click();
  await expect(page.getByRole("status")).toHaveText("This is a fake number.");
});

test("favicon is served", async ({ request }) => {
  const response = await request.get("/favicon.ico");
  expect(response.ok()).toBeTruthy();
});

test("pages do not scroll horizontally at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto("/");
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(390);

  await page.goto("/visual-lab");
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(390);

  const placeholderFits = await page.evaluate(() => {
    const input = document.querySelector("#visual-prompt");
    if (!(input instanceof HTMLInputElement)) return false;
    const style = getComputedStyle(input);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return false;
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    return context.measureText(input.placeholder).width <= input.clientWidth;
  });
  expect(placeholderFits).toBe(true);
});
