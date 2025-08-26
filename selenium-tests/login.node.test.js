const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');

(async function runLoginTest() {
  let driver = await new Builder()
    .forBrowser('chrome')
    .setChromeOptions(new chrome.Options())
    .build();

  try {
    console.log('🚀 Navigating to login page...');
    await driver.get('http://localhost:3000/login');

    console.log('📝 Filling out the login form...');
    await driver.findElement(By.name('email')).sendKeys('test1753115892552@email.com'); // Replace with valid test email
    await driver.findElement(By.name('password')).sendKeys('Test@1234'); // Replace with valid test password

    const submitButton = await driver.findElement(By.css('button[type="submit"]'));

    // Scroll button into view
    await driver.executeScript("arguments[0].scrollIntoView({ behavior: 'smooth', block: 'center' });", submitButton);

    // Wait for possible animations to settle
    await driver.sleep(1000);

    // Wait until button visible and enabled
    await driver.wait(until.elementIsVisible(submitButton), 5000);
    await driver.wait(until.elementIsEnabled(submitButton), 5000);

    // Screenshot before click
    const beforeClick = await driver.takeScreenshot();
    fs.writeFileSync('login_before_click.png', beforeClick, 'base64');

    console.log('✅ Clicking the sign-in button...');
    await submitButton.click();

    // Optional: if your app shows alert on login success/failure, handle here:
    // try {
    //   await driver.wait(until.alertIsPresent(), 3000);
    //   let alert = await driver.switchTo().alert();
    //   console.log('🔔 Alert text:', await alert.getText());
    //   await alert.accept();
    // } catch {}

    // Wait for URL redirect to /home (assuming Vehicle Owner test user)
    console.log('⏳ Waiting for redirection...');
    await driver.wait(until.urlContains('/home'), 10000);

    const url = await driver.getCurrentUrl();
    console.log('🔁 Redirected to:', url);

    // Screenshot after successful login
    const screenshot = await driver.takeScreenshot();
    fs.writeFileSync('login_test_result.png', screenshot, 'base64');

    console.log('🎉 Login test completed successfully! Screenshot saved as login_test_result.png');

  } catch (error) {
    console.error('❌ Login test failed:', error.message);
  } finally {
    await driver.quit();
  }
})();
