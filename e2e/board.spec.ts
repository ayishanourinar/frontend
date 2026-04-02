import { test, expect, Page, Locator } from "@playwright/test";

async function dragByPointer(page: Page, source: Locator, target: Locator) {
  const sourceBBox = await source.boundingBox();
  const targetBBox = await target.boundingBox();
  if (!sourceBBox || !targetBBox) throw new Error("Could not get bounding box");

  const startX = sourceBBox.x + sourceBBox.width / 2;
  const startY = sourceBBox.y + sourceBBox.height / 2;
  const endX = targetBBox.x + targetBBox.width / 2;
  const endY = targetBBox.y + targetBBox.height / 2;

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  // Move slightly first to pass dnd-kit's 8px activation constraint
  await page.mouse.move(startX + 5, startY + 5, { steps: 3 });
  await page.mouse.move(startX + 10, startY + 10, { steps: 3 });
  // Move to target
  await page.mouse.move(endX, endY, { steps: 30 });
  await page.waitForTimeout(100);
  await page.mouse.up();
  await page.waitForTimeout(200);
}

test.describe("Kanban Board", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.waitForSelector('[data-testid="column-col-1"]');
  });

  test("smoke test: page loads with 5 columns and seed cards", async ({ page }) => {
    const columns = page.locator('[data-testid^="column-col-"]');
    await expect(columns).toHaveCount(5);

    await expect(page.getByTestId("column-name-col-1")).toHaveText("Backlog");
    await expect(page.getByTestId("column-name-col-2")).toHaveText("To Do");
    await expect(page.getByTestId("column-name-col-3")).toHaveText("In Progress");
    await expect(page.getByTestId("column-name-col-4")).toHaveText("Review");
    await expect(page.getByTestId("column-name-col-5")).toHaveText("Done");

    await expect(page.getByText("Set up CI/CD pipeline")).toBeVisible();
    await expect(page.getByText("Authentication module")).toBeVisible();
  });

  test("rename column: click header, type new name, verify update", async ({ page }) => {
    await page.getByTestId("column-name-col-1").click();
    const input = page.getByTestId("column-rename-input-col-1");
    await expect(input).toBeVisible();
    await input.fill("Ideas");
    await input.press("Enter");
    await expect(page.getByTestId("column-name-col-1")).toHaveText("Ideas");
  });

  test("rename column: Escape cancels rename without saving", async ({ page }) => {
    await page.getByTestId("column-name-col-1").click();
    const input = page.getByTestId("column-rename-input-col-1");
    await input.fill("Discarded Name");
    await input.press("Escape");
    await expect(page.getByTestId("column-name-col-1")).toHaveText("Backlog");
  });

  test("add card: fills modal and card appears in column", async ({ page }) => {
    const countBefore = await page.getByTestId("column-count-col-1").textContent();
    await page.getByTestId("add-card-btn-col-1").click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByPlaceholder("Card title").fill("My New Task");
    await dialog.getByPlaceholder("Optional details...").fill("Some details here");
    await dialog.getByRole("button", { name: "Add" }).click();

    await expect(dialog).not.toBeVisible();
    await expect(page.getByText("My New Task")).toBeVisible();

    const countAfter = await page.getByTestId("column-count-col-1").textContent();
    expect(parseInt(countAfter ?? "0")).toBe(parseInt(countBefore ?? "0") + 1);
  });

  test("add card validation: empty title keeps Add button disabled", async ({ page }) => {
    await page.getByTestId("add-card-btn-col-1").click();
    const dialog = page.getByRole("dialog");
    const addBtn = dialog.getByRole("button", { name: "Add" });
    await expect(addBtn).toBeDisabled();
    await dialog.getByPlaceholder("Card title").fill("x");
    await expect(addBtn).toBeEnabled();
    await dialog.getByPlaceholder("Card title").fill("");
    await expect(addBtn).toBeDisabled();
  });

  test("edit card: opens modal, saves updated title and details", async ({ page }) => {
    await page.getByTestId("card-card-001").getByText("Set up CI/CD pipeline").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const titleInput = dialog.getByPlaceholder("Card title");
    await titleInput.fill("Updated CI Pipeline");
    await dialog.getByRole("button", { name: "Save" }).click();

    await expect(dialog).not.toBeVisible();
    await expect(page.getByText("Updated CI Pipeline")).toBeVisible();
    await expect(page.getByText("Set up CI/CD pipeline")).not.toBeVisible();
  });

  test("edit card: Escape closes modal without saving", async ({ page }) => {
    await page.getByTestId("card-card-001").getByText("Set up CI/CD pipeline").click();
    const dialog = page.getByRole("dialog");
    await dialog.getByPlaceholder("Card title").fill("Should Not Save");
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(page.getByText("Set up CI/CD pipeline")).toBeVisible();
  });

  test("delete card: hover card, click delete, card is removed", async ({ page }) => {
    const card = page.getByTestId("card-card-001");
    await expect(card).toBeVisible();
    const countBefore = await page.getByTestId("column-count-col-1").textContent();

    await card.hover();
    await card.getByRole("button", { name: /delete card/i }).click();

    await expect(card).not.toBeVisible();
    const countAfter = await page.getByTestId("column-count-col-1").textContent();
    expect(parseInt(countAfter ?? "0")).toBe(parseInt(countBefore ?? "0") - 1);
  });

  test("drag card within same column reorders correctly", async ({ page }) => {
    const col3Cards = page.getByTestId("column-cards-col-3");
    const cards = col3Cards.locator('[data-testid^="card-"]');

    const firstCardTitle = await cards.nth(0).locator("p.font-semibold").textContent();
    const secondCardTitle = await cards.nth(1).locator("p.font-semibold").textContent();

    // Drag first card below the second
    await dragByPointer(page, cards.nth(0), cards.nth(1));

    const newFirstTitle = await cards.nth(0).locator("p.font-semibold").textContent();
    const newSecondTitle = await cards.nth(1).locator("p.font-semibold").textContent();

    expect(newFirstTitle).toBe(secondCardTitle);
    expect(newSecondTitle).toBe(firstCardTitle);
  });

  test("drag card to different column: card moves from Backlog to Done", async ({ page }) => {
    const cardInBacklog = page.getByTestId("card-card-001");
    const doneCardsArea = page.getByTestId("column-cards-col-5");

    const backlogCountBefore = parseInt(
      (await page.getByTestId("column-count-col-1").textContent()) ?? "0"
    );
    const doneCountBefore = parseInt(
      (await page.getByTestId("column-count-col-5").textContent()) ?? "0"
    );

    await dragByPointer(page, cardInBacklog, doneCardsArea);

    await expect(page.getByTestId("column-count-col-1")).toHaveText(
      String(backlogCountBefore - 1)
    );
    await expect(page.getByTestId("column-count-col-5")).toHaveText(
      String(doneCountBefore + 1)
    );
  });

  test("drag to empty column: card lands in the empty column", async ({ page }) => {
    // Delete all cards from Review (col-4)
    const reviewColumn = page.getByTestId("column-col-4");
    const reviewCards = reviewColumn.locator('[data-testid^="card-"]');
    let count = await reviewCards.count();
    while (count > 0) {
      const card = reviewCards.first();
      await card.hover();
      await card.getByRole("button", { name: /delete card/i }).click();
      await page.waitForTimeout(100);
      count = await reviewCards.count();
    }
    await expect(page.getByTestId("column-count-col-4")).toHaveText("0");

    // Drag a card from Backlog to Review
    const cardToMove = page.getByTestId("card-card-002");
    const reviewCardsArea = page.getByTestId("column-cards-col-4");
    await dragByPointer(page, cardToMove, reviewCardsArea);

    await expect(page.getByTestId("column-count-col-4")).toHaveText("1");
  });
});
