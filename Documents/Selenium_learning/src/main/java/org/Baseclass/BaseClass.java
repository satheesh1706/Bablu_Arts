package org.Baseclass;

import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.edge.EdgeDriver;
import org.openqa.selenium.firefox.FirefoxDriver;
import org.openqa.selenium.support.PageFactory;

import java.util.Scanner;

public class BaseClass {
    public static WebDriver driver = null;
    public void browsery(String browser) {
        if (browser.equals("Chrome")) {
            driver = new ChromeDriver();
            driver.manage().window().maximize();
            driver.get("https://testautomationpractice.blogspot.com/");

        } else if (browser.equals("Edge")) {
            driver = new EdgeDriver();

        } else if (browser.equals("Firefox")) {
            driver = new FirefoxDriver();
        } else {
            driver = new ChromeDriver();
        }
    }
}
