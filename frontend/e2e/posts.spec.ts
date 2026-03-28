import { test, expect } from '@playwright/test';

test.describe('Posts', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for the initial API call to complete
    await page.waitForLoadState('networkidle');
  });

  test('lista todos los posts al cargar la página', async ({ page }) => {
    // The Ant Design table should be visible on desktop viewport
    const table = page.getByRole('table');
    await expect(table).toBeVisible();
  });

  test('crea un nuevo post y aparece en la lista', async ({ page }) => {
    const name = `Post E2E ${Date.now()}`;
    const description = 'Descripción creada en test E2E';

    // Fill in the form (use role to avoid matching the filter search input)
    await page.getByRole('textbox', { name: 'Nombre' }).fill(name);
    await page.getByRole('textbox', { name: 'Descripción' }).fill(description);

    // The create button should be enabled once both fields have content
    const createBtn = page.getByRole('button', { name: /crear/i });
    await expect(createBtn).toBeEnabled();
    await createBtn.click();

    // Wait for the POST request to finish and the new row to appear
    await expect(page.getByText(name)).toBeVisible();
  });

  test('elimina un post y desaparece de la lista', async ({ page }) => {
    // Create a disposable post first
    const name = `Para Eliminar ${Date.now()}`;
    const description = 'Este post será eliminado por el test E2E';

    await page.getByRole('textbox', { name: 'Nombre' }).fill(name);
    await page.getByRole('textbox', { name: 'Descripción' }).fill(description);
    await page.getByRole('button', { name: /crear/i }).click();

    // Confirm the post appeared
    await expect(page.getByText(name)).toBeVisible();

    // Find the table row that contains this post and click its delete button
    const row = page.locator('tr').filter({ hasText: name });
    await row.getByRole('button', { name: /eliminar/i }).click();

    // The post should no longer appear in the list
    await expect(page.getByText(name)).not.toBeVisible();
  });
});
