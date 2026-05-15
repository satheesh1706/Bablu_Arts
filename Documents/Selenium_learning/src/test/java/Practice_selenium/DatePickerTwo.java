package Practice_selenium;

import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.edge.EdgeDriver;
import org.openqa.selenium.firefox.FirefoxDriver;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Parameters;
import org.testng.annotations.Test;

public class DatePickerTwo {
    public static WebDriver driver;

/*@Parameters("browser")
    public  void browserLaunching(String browser) {
        switch (browser) {
            case "chrome":
                driver=new ChromeDriver();
                break;
            case "edge":
                driver=new EdgeDriver();
                break;
            case "firefox":
                driver=new FirefoxDriver();
                break;
            default:
                System.out.println("wring browser");
        }
    }*/

    public   void datePicker()
    {
DatePickerTwo vv= new DatePickerTwo();
//vv.browserLaunching("chrome");
        driver.get("https://testautomationpractice.blogspot.com/");

    }
}
