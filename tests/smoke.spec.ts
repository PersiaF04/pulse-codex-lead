import { expect, test } from "@playwright/test";

const NAME = "Zed Smoke 7431";

test("add a blocked check-in, persist it, help, filter history, run Standup", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  // Seeded board.
  const cards = page.getByRole("list").first().getByRole("listitem");
  await expect(page.getByRole("heading", { name: "Maya Chen" })).toBeVisible();
  await expect(cards).toHaveCount(3);
  await expect(page.getByLabel("Summary")).toContainText("3 check-ins today");
  await expect(page.getByLabel("Summary")).toContainText("1 open blocker");

  // Add a blocked check-in with mood 5.
  await page.getByRole("button", { name: "Add my check-in" }).first().click();
  const form = page.locator("form").first();
  await form.getByLabel("Name").fill(NAME);
  await form.getByLabel("What I did").fill("Wrote the smoke test");
  await form.getByLabel("What's next").fill("Ship it");
  await form.getByLabel("I'm blocked").check();
  await form.getByLabel("5", { exact: true }).check();
  await form.getByRole("button", { name: "Add my check-in" }).click();

  const card = page.getByLabel(`Check-in from ${NAME}`);
  await expect(card).toContainText("Blocked: Blocked");
  await expect(card).toContainText("Mood 5 of 5");
  await expect(card).toContainText("Wrote the smoke test");
  await expect(page.getByLabel("Summary")).toContainText("4 check-ins today");
  await expect(page.getByLabel("Summary")).toContainText("2 open blockers");
  // Blockers float to the top: seeded blocker, then the new one, then unblocked cards.
  await expect(cards.nth(0)).toContainText("Jon Okafor");
  await expect(cards.nth(1)).toContainText(NAME);

  // Persistence across reload.
  await page.reload();
  await expect(page.getByLabel(`Check-in from ${NAME}`)).toBeVisible();
  await expect(page.getByLabel("Summary")).toContainText("4 check-ins today");

  // Mark helping.
  await page.getByLabel(`Your name, to help ${NAME}`).fill("Helper Hana");
  await page.getByLabel(`Check-in from ${NAME}`).getByRole("button", { name: "I'm helping" }).click();
  await expect(page.getByLabel(`Check-in from ${NAME}`)).toContainText("Helping: Helper Hana");

  // History filter.
  await page.getByRole("button", { name: "History" }).click();
  await page.getByLabel("Person").selectOption(NAME);
  await expect(page.getByText("1 check-in in the last 7 days")).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Maya Chen" })).toHaveCount(0);
  await page.getByRole("button", { name: "Today" }).click();

  // Standup mode.
  const opener = page.getByRole("button", { name: "Standup mode" });
  await opener.focus();
  await opener.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Standup mode" });
  await expect(dialog).toBeFocused();
  await expect(dialog).toContainText("Person 1 of 4");
  await expect(dialog.getByRole("heading", { name: "Jon Okafor" })).toBeVisible();
  const timer = dialog.getByRole("timer");
  await expect(timer).not.toHaveText("0:00"); // timer runs
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toContainText("Person 2 of 4");
  await expect(dialog.getByRole("heading", { name: NAME })).toBeVisible();
  await expect(timer).toHaveText("0:00"); // reset on navigation
  await page.keyboard.press("ArrowLeft");
  await expect(dialog).toContainText("Person 1 of 4");

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});
