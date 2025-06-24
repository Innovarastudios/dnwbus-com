import { chromium } from '@playwright/test';

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('Navigating to login page...');
  await page.goto('http://localhost:3000/login');
  await page.waitForLoadState('networkidle');
  
  console.log('Current URL:', page.url());
  console.log('Page title:', await page.title());
  
  // Find all links
  const links = await page.$$eval('a', elements => 
    elements.map(el => ({
      text: el.textContent?.trim(),
      href: el.getAttribute('href')
    }))
  );
  
  console.log('\nLinks found:');
  links.forEach(link => {
    console.log(`- "${link.text}" -> ${link.href}`);
  });
  
  // Find all buttons
  const buttons = await page.$$eval('button', elements =>
    elements.map(el => el.textContent?.trim())
  );
  
  console.log('\nButtons found:');
  buttons.forEach(btn => {
    console.log(`- "${btn}"`);
  });
  
  console.log('\nKeeping browser open for manual inspection...');
  console.log('Press Ctrl+C to close');
  
  await new Promise(() => {});
})();