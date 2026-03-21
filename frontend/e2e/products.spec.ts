import { test, expect } from '@playwright/test';

const mockProducts = [
  { code: 'ABC-001', name: 'Produkt testowy', price: 99.99 },
  { code: 'ABC-002', name: 'Drugi produkt',   price: 149.00 },
];

const mockPage = (totalCount = 2) => ({
  products: mockProducts,
  totalCount,
  pageNumber: 1,
  pageSize: 10,
});

test.beforeEach(async ({ page }) => {
  await page.route('**/api/products**', route =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockPage()),
    })
  );

  await page.goto('/');
});

test.describe('Product list', () => {
  test('renders products returned by the API', async ({ page }) => {
    await expect(page.getByText('ABC-001')).toBeVisible();
    await expect(page.getByText('Produkt testowy')).toBeVisible();
    await expect(page.getByText('99.99 PLN')).toBeVisible();
  });

  test('shows empty state when product list is empty', async ({ page }) => {
    await page.route('**/api/products**', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ products: [], totalCount: 0, pageNumber: 1, pageSize: 10 }),
      })
    );

    await page.goto('/');
    await expect(page.getByText('Brak produktów')).toBeVisible();
  });

  test('shows an error message when the API returns 500', async ({ page }) => {
    await page.route('**/api/products**', route =>
      route.fulfill({ status: 500 })
    );

    await page.goto('/');
    await expect(page.getByText('Nie udało się załadować produktów')).toBeVisible();
  });
});

test.describe('Add product form', () => {
  test('opens the form when "Dodaj produkt" is clicked', async ({ page }) => {
    await page.getByRole('button', { name: 'Dodaj produkt' }).click();
    await expect(page.locator('app-product-form')).toBeVisible();
  });

  test('closes the form when "Anuluj" is clicked', async ({ page }) => {
    await page.getByRole('button', { name: 'Dodaj produkt' }).click();
    await page.getByRole('button', { name: 'Anuluj' }).click();
    await expect(page.locator('app-product-form')).not.toBeVisible();
  });
});

test.describe('Pagination', () => {
  test('does not render pagination when all products fit on one page', async ({ page }) => {
    await expect(page.locator('button[aria-label]')).toHaveCount(0);
  });

  test('renders pagination when there are multiple pages', async ({ page }) => {
    await page.route('**/api/products**', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockPage(25)), // 25 items → 3 pages at pageSize 10
      })
    );

    await page.goto('/');

    await expect(page.getByRole('button', { name: '1' })).toBeVisible();
    await expect(page.getByRole('button', { name: '2' })).toBeVisible();
    await expect(page.getByRole('button', { name: '3' })).toBeVisible();
  });

  test('navigates to the next page when a page button is clicked', async ({ page }) => {
    await page.route('**/api/products**', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockPage(25)),
      })
    );

    await page.goto('/');
    await page.getByRole('button', { name: '2' }).click();

    await expect(page.getByRole('button', { name: '2' })).toHaveClass(/bg-indigo-600/);
  });
});