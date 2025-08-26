const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');

(async function runSignupTest() {
  let driver = await new Builder()
    .forBrowser('chrome')
    .setChromeOptions(new chrome.Options())
    .build();

  try {
    console.log('🚀 Navigating to signup page...');
    await driver.get('http://localhost:3000/signup');

    console.log('📝 Filling out the form...');
    await driver.findElement(By.name('fullName')).sendKeys('Test User');
    await driver.findElement(By.name('email')).sendKeys(`test${Date.now()}@email.com`);
    await driver.findElement(By.name('phoneNumber')).sendKeys('0771234567');
    await driver.findElement(By.name('role')).sendKeys('Vehicle Owner');
    await driver.findElement(By.name('password')).sendKeys('Test@1234');
    await driver.findElement(By.name('confirmPassword')).sendKeys('Test@1234');

    console.log('📤 Preparing to submit the form...');
    const submitButton = await driver.findElement(By.css('button[type="submit"]'));

    // Scroll to the button to ensure it's clickable
    await driver.executeScript("arguments[0].scrollIntoView({ behavior: 'smooth', block: 'center' });", submitButton);

    // Wait for any potential animations/overlays to complete
    await driver.sleep(1000);

    // Ensure button is visible and enabled
    await driver.wait(until.elementIsVisible(submitButton), 5000);
    await driver.wait(until.elementIsEnabled(submitButton), 5000);

    // Optional debug screenshot before click
    const beforeClick = await driver.takeScreenshot();
    fs.writeFileSync('before_click.png', beforeClick, 'base64');

    console.log('✅ Clicking the submit button...');
    await submitButton.click();

    // Wait for alert to appear and handle it
    await driver.wait(until.alertIsPresent(), 5000);
    let alert = await driver.switchTo().alert();
    console.log('🔔 Alert text:', await alert.getText());
    await alert.accept();

    // Wait for redirection to /login after alert is accepted
    console.log('⏳ Waiting for redirection...');
    await driver.wait(until.urlContains('/login'), 10000);

    const url = await driver.getCurrentUrl();
    console.log('🔁 Redirected to:', url);

    // Final screenshot
    const screenshot = await driver.takeScreenshot();
    fs.writeFileSync('signup_test_result.png', screenshot, 'base64');

    console.log('🎉 Test completed successfully! Screenshot saved as signup_test_result.png');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await driver.quit();
  }
})();
