package org.Practice;

import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.testng.annotations.*;

public class LoginBrowser {

    public static  WebDriver driver;
    @BeforeSuite
    public void beforeSuite() {
        System.out.println("Before Suite: Initialize global configurations.");
    }
    @BeforeTest
    public void beforeTest() {
        System.out.println("Before Test: Set up test-specific configurations.");
    }
    @BeforeClass
    public void beforeClass() {
        System.out.println("Before Class: Initialize class-level resources.");
    }
    @BeforeMethod
    public void beforeMethod() {
        System.out.println("Before Method: Launch browser.");

        driver = new ChromeDriver();
    }


    @AfterMethod
    public void afterMethod() {
        System.out.println("After Method: Close browser.");
        driver.quit();
    }
    @AfterClass
    public void afterClass() {
        System.out.println("After Class: Release class-level resources.");
    }
    @AfterTest
    public void afterTest() {
        System.out.println("After Test: Post-test cleanup.");
    }
    @AfterSuite
    public void afterSuite() {
        System.out.println("After Suite: Final cleanup.");
    }

}
