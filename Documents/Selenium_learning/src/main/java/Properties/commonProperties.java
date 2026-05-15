package Properties;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;

import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Properties;

public class commonProperties {
    public static void main(String[] args) {
        // Set up WebDriver (make sure chromedriver is in PATH)
        WebDriver driver = new ChromeDriver();
        driver.get("https://testautomationpractice.blogspot.com/"); // Example site with calendar

        // Get today's date
        LocalDate today = LocalDate.now();
        LocalDate plusTen = today.plusDays(10);
        LocalDate minusTen = today.minusDays(10);

        // Format dates according to calendar input (yyyy-MM-dd is common)
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MM/dd/yyyy");
        String todayStr = today.format(formatter);
        String plusTenStr = plusTen.format(formatter);
        String minusTenStr = minusTen.format(formatter);

        // Locate calendar input field (adjust locator as per your site)
        WebElement calendarInput = driver.findElement(By.id("datepicker"));

        // Select current date
        calendarInput.clear();
        calendarInput.sendKeys(todayStr);

        // Select +10 days
        calendarInput.clear();
        calendarInput.sendKeys(plusTenStr);

        // Select -10 days
        calendarInput.clear();
        calendarInput.sendKeys(minusTenStr);
    }
}
