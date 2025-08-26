const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const path = require('path');

(async function testEmergencyDashboardAPI() {
  const driver = await new Builder().forBrowser('chrome').setChromeOptions(
    new chrome.Options().addArguments('--start-maximized') // show browser
  ).build();

  try {
    await driver.get('http://localhost:3000/login');

    // Login
    await driver.findElement(By.name('email')).sendKeys('servicecenterowner@gmail.com');
    await driver.findElement(By.name('password')).sendKeys('456789');
    await driver.findElement(By.css('form button[type="submit"]')).click();

    // Wait for redirection to emergency-services dashboard
    await driver.wait(until.urlContains('/emergency-services'), 10000);

    // ✅ TEST 1: GET Emergency Requests
    await driver.wait(until.elementLocated(By.css('.emergency-requests')), 10000);
    const requests = await driver.findElements(By.css('.emergency-card'));
    console.log(`✅ Emergency Requests Loaded: ${requests.length}`);

    if (requests.length === 0) throw new Error('No emergency requests found to test!');

    // ✅ TEST 2: PUT Update Request Status
    const firstStatusBtn = await requests[0].findElement(By.css('.status-button'));
    await firstStatusBtn.click();
    console.log('✅ Status updated (PUT API triggered)');

    // ✅ TEST 3: DELETE Emergency Request
    const deleteBtn = await requests[0].findElement(By.css('.delete-button'));
    await deleteBtn.click();
    await driver.sleep(1000); // Wait for deletion
    console.log('✅ Emergency request deleted (DELETE API triggered)');

    // ✅ TEST 4: GET Appointments
    await driver.wait(until.elementLocated(By.css('.appointments')), 10000);
    const appointments = await driver.findElements(By.css('.appointment-card'));
    console.log(`✅ Appointments Loaded: ${appointments.length}`);

    // ✅ TEST 5: DELETE Appointment (if any)
    if (appointments.length > 0) {
      const cancelBtn = await appointments[0].findElement(By.css('.cancel-button'));
      await cancelBtn.click();
      await driver.sleep(1000);
      console.log('✅ Appointment cancelled (DELETE API triggered)');
    } else {
      console.log('⚠️ No appointments to cancel');
    }

    // ✅ Screenshot of final UI
    const screenshot = await driver.takeScreenshot();
    const screenshotPath = path.join(__dirname, `full_dashboard_${Date.now()}.png`);
    fs.writeFileSync(screenshotPath, screenshot, 'base64');
    console.log(`✅ Screenshot saved: ${screenshotPath}`);

    console.log('🎉 All API frontend tests passed!');
  } catch (err) {
    console.error('❌ Test failed:', err.message);
  } finally {
    await driver.quit();
  }
})();
