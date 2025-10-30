import puppeteer from 'puppeteer';
// Or import puppeteer from 'puppeteer-core';

async function main() {
  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    // headless: false, // Uncomment for visual debugging
  });
  const page = await browser.newPage();
  page.setDefaultTimeout(60000); // Increase default timeout for selectors

  try {
    // Navigate to the page and wait for it to finish loading
    console.log('Navigating to developer.chrome.com...');
    await page.goto('https://developer.chrome.com/', {
      waitUntil: 'networkidle2',
      timeout: 60000,
    });

    // Optional: set viewport size
    await page.setViewport({ width: 1080, height: 1024 });

    // Take an initial screenshot for debugging
    await page.screenshot({ path: 'example-before.png' });
    
    // Open the search menu using the keyboard (wait to ensure page is ready)
    console.log('Sending "/" keyboard shortcut...');
    await page.keyboard.press('/');

    // Wait for search box to appear and fill
    console.log('Filling search box...');
    await page.locator('::-p-aria(Search)').fill('automate beyond recorder');

    // Wait for first search result link with a timeout
    console.log('Waiting for first search result to appear...');
    await page.waitForSelector('.devsite-result-item-link', { timeout: 60000 });

    // Click the first search result
    console.log('Clicking on first result...');
    await page.locator('.devsite-result-item-link').click();

    // Wait for the target text to appear
    console.log('Waiting for full title to appear...');
    const textSelector = await page
      .locator('::-p-text(Customize and automate)')
      .waitHandle({ timeout: 60000 });
    const fullTitle = await textSelector?.evaluate(el => el.textContent);
    console.log('The title of this blog post is "%s".', fullTitle);
    
    // Take final screenshot
    await page.screenshot({ path: 'example-after.png' });
  } catch (err) {
    console.error('Error during puppeteer test:', err);
    await page.screenshot({ path: 'example-error.png' });
  } finally {
    await browser.close();
  }
}

main();