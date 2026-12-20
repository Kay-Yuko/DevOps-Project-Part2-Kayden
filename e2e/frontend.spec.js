import './playwright-coverage.js'
import { test, expect } from '@playwright/test';
import fs from 'fs/promises';
import path from 'path';
const BASE_URL = 'http://localhost:5050';
const RESOURCES_FILE = path.resolve('utils/students.json');

test.beforeEach(async () => {
  // sample data that matches to my database
  const initialData = [
    {
      "name": "Cliff",
      "age": "child",
      "description": "Cliff is an affectionate, curious senior boy who enjoys taking his time to investigate the world around him.\n\nHaving spent much of his earlier life in a shelter environment, some everyday experiences have taken time for Cliff to become familiar with. His foster experience has given us valuable insight into how he manages life in a home and has shown that he can settle into many of the routines that come with living alongside a family.",
      "image": "images/gold.png",
      "gender": "male",
      "status": "available",
      "species": "dog",
      "breed": "Golden retriever",
      "id": "ef4bd853-9876-4ba7-986d-b5ef31a5e99e"
    },
    {
      "name": "Keiji",
      "age": "teen",
      "description": "Keiji is a bright, active boy who has built an impressive set of skills through positive-reinforcement training.\n\nHe is an exceptionally quick learner, loves working with his handlers and has even learned to voluntarily participate in several aspects of his own care. Once you've earned his trust, there's also a wonderfully affectionate and goofy side waiting underneath all those brains.",
      "image": "images/corgi.png",
      "gender": "male",
      "status": "adopted",
      "species": "dog",
      "breed": "Corgi",
      "id": "ec22fee4-8005-4f2e-a89f-0827afd24729"
    },
    {
      "name": "Hazel",
      "age": "adult",
      "description": "Hazel was originally adopted from SPCA as a puppy and spent many years living in a home before returning to our care after her owner passed away.\n\nHaving known home life for most of her years, Hazel is now looking for another family to share her familiar routines with.",
      "image": "images/poodle.png",
      "gender": "female",
      "status": "reserved",
      "species": "dog",
      "breed": "Poodle",
      "id": "69d9a88d-3af3-46d0-90e5-a5691b49e1f0"
    },
    {
      "name": "Churro",
      "age": "teen",
      "description": "Churro is a sweet and affectionate girl who has shown incredible resilience. She is very comfortable with human touch and loves being around people. Despite the medical challenges she has faced, she remains a loving companion who simply needs a family willing to provide a little extra care and attention.\n\nDaily Life: Churro is looking for a forever home where she can lead a happy and comfortable life. Adopters should be prepared for a companion who is sweet and loving but requires a consistent medical routine. Because she has been inconsistent with her litter box usage, her new family should be prepared for some occasional mess while she settles into her stable routine.",
      "image": "images/siamese.png",
      "gender": "female",
      "status": "adopted",
      "species": "cat",
      "breed": "Siamese",
      "id": "f6b8713d-3bdf-4b0b-bc44-241afb1ddcd5"
    },
  ];

  await fs.writeFile(
    RESOURCES_FILE,
    JSON.stringify(initialData, null, 2),
    'utf-8',
  );
  console.log('resources.json initialized');
});

test.describe('SJK Animal Adoption Frontend Tests', () => {

  test('Edit Animal', async ({ page }) => {
    // open home
    await page.goto(BASE_URL);
    // switch to admin
    await page.locator('#roleSwitch').click();
    // locate animal
    const testAnimal = page.locator('.animal', {
      hasText: 'Cliff',
    });
    // wait for animal to appear
    await expect(testAnimal).toBeVisible();

    await testAnimal.click();
    await expect(page.locator('#editButton')).toBeVisible();

    // Open the edit popup
    await page.locator('#editButton').click();

    // Check that the popup is visible
    await expect(page.locator('#Popup')).toBeVisible();

    // Checking pre-filled information
    await expect(page.locator('#name')).toHaveValue('Cliff');
    await expect(page.locator('#image')).toHaveValue('images/gold.png');
    await expect(page.locator('#description')).toHaveValue(
      'Cliff is an affectionate, curious senior boy who enjoys taking his time to investigate the world around him.\n\nHaving spent much of his earlier life in a shelter environment, some everyday experiences have taken time for Cliff to become familiar with. His foster experience has given us valuable insight into how he manages life in a home and has shown that he can settle into many of the routines that come with living alongside a family.'
    );

    // updating the animal
    // .fill replaces the entire value
    await page.locator('#name').fill('Cliff Updated');

    // dialog before the button,
    // as playwright needs to be ready to accept the alert  
    page.once('dialog', dialog => dialog.accept());
    await page.locator('#updateButton').click();

    // checks whether displayed name appears after popup disappears
    await expect(page.locator('#Popup')).toBeHidden();
    await expect(page.locator('.animalName')).toHaveText('Cliff Updated');
  });

  // for edit resource function, popup should close if user
  // had to change checkAdminRole -> checkEditAdminRole
  // because mine and samuels functions were overlapping as it was a global function
  test('Reject non-admin access when editing', async ({ page }) => {
    await page.goto(BASE_URL);

    const testAnimal = page.locator('.animal', {
      hasText: 'Cliff',
    });

    await expect(testAnimal).toBeVisible();
    await testAnimal.click();

    // Set role to normal user
    await page.evaluate(() => {
      sessionStorage.setItem('role', JSON.stringify({ id: 1 }));
    });

    // Open edit function directly
    page.once('dialog', dialog => dialog.accept());
    await page.evaluate(() => editResource());

    // Check popup remains closed
    await expect(page.locator('#Popup')).toBeHidden();
  });

  // for update resource function, should reject if user tries to send put data to database
  test('Reject non-admin access when updating', async ({ page }) => {
    // Open home page
    await page.goto(BASE_URL);

    // Find and click Cliff
    const testAnimal = page.locator('.animal', {
      hasText: 'Cliff',
    });

    await expect(testAnimal).toBeVisible();
    await testAnimal.click();

    // Set role to normal user
    await page.evaluate(() => {
      sessionStorage.setItem('role', JSON.stringify({ id: 1 }));
    });

    // Expect access denied alert
    page.once('dialog', dialog => dialog.accept());

    // Attempt to update
    await page.evaluate(() => window.updateResource('test'));
  });

  test('Reject update when required data is missing', async ({ page }) => {
    await page.goto(BASE_URL);

    // Switch to admin
    await page.locator('#roleSwitch').click();

    // Open Cliff's details
    const testAnimal = page.locator('.animal', {
      hasText: 'Cliff',
    });

    await expect(testAnimal).toBeVisible();
    await testAnimal.click();

    // Open edit popup
    await page.locator('#editButton').click();
    await expect(page.locator('#Popup')).toBeVisible();

    // Empty the name field
    await page.locator('#name').fill('');

    // Expect validation alert
    page.once('dialog', dialog => dialog.accept());

    // Attempt to update
    await page.locator('#updateButton').click();

    // Popup should remain open because update was rejected
    await expect(page.locator('#Popup')).toBeVisible();
  });

  test('Handle failed animal update request', async ({ page }) => {
    await page.goto(BASE_URL);

    // Switch to admin
    await page.locator('#roleSwitch').click();

    // Open Cliff's details
    const testAnimal = page.locator('.animal', {
      hasText: 'Cliff',
    });

    await expect(testAnimal).toBeVisible();
    await testAnimal.click();

    // Open edit popup
    await page.locator('#editButton').click();

    // Simulate an unsuccessful PUT response
    await page.route('**/edit-resource/**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          message: 'Update failed'
        })
      });
    });

    // Wait for the PUT response from the edit-resource endpoint
    // This ensures the test does not continue before the response arrives.
    const responsePromise = page.waitForResponse(response =>
      response.request().method() === 'PUT' &&
      response.url().includes('/edit-resource/')
    );

    const dialogPromise = page.waitForEvent('dialog');
    await page.locator('#updateButton').click();

    // Retrieve the alert displayed by the frontend
    const response = await responsePromise;
    expect(response.status()).toBe(200);
    const dialog = await dialogPromise;
    expect(dialog.message()).toBe('Unable to edit animal!');
    await dialog.accept();

    await expect(page.locator('#Popup')).toBeVisible();
  });
});