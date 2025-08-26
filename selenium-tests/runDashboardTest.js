const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const path = require('path');

(async function emergencyDashboardUITest() {
  const options = new chrome.Options();
  // Remove headless so you can see the browser
  options.addArguments('--start-maximized');

  const driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();

  try {
    // 1. Go to login page
    await driver.get('http://localhost:3000/login');

    // 2. Login
    await driver.findElement(By.name('email')).sendKeys('servicecenterowner@gmail.com');
    await driver.findElement(By.name('password')).sendKeys('456789');
    await driver.findElement(By.css('form button[type="submit"]')).click();

    // 3. Wait for emergency dashboard page
    await driver.wait(until.urlContains('/emergency-services'), 10000);

    // 4. Check for header
    const logoText = await driver.findElement(By.css('.logo h1')).getText();
    if (logoText !== 'RoadGuard') {
      throw new Error(`Logo text mismatch: got "${logoText}"`);
    }

    // 5. Wait for emergency section
    await driver.wait(until.elementLocated(By.css('.emergency-requests h2')), 10000);

    // 6. Validate stats section
    const stats = await driver.findElements(By.css('.stat-card'));
    if (stats.length < 3) {
      throw new Error('Expected at least 3 stat cards, found ' + stats.length);
    }

    // 7. Screenshot
    const screenshot = await driver.takeScreenshot();
    const screenshotPath = path.join(__dirname, `dashboard_${Date.now()}.png`);
    fs.writeFileSync(screenshotPath, screenshot, 'base64');
    console.log(`✅ Screenshot saved at: ${screenshotPath}`);

    console.log('✅ Dashboard test passed.');
  } catch (err) {
    console.error('❌ Test failed:', err.message);
  } finally {
    await driver.quit();
  }
})();
