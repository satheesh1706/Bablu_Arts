package Practice_selenium;

import Base.BaseClass;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.Wait;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

import java.awt.*;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import static org.Baseclass.BaseClass.driver;

public class Headers extends BaseClass {

    @BeforeMethod
    public void login() {
        driver = new ChromeDriver();
        driver.manage().window().maximize();
        driver.get("https://testautomationpractice.blogspot.com/");
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(10));
    }

    @Test(priority = 1)
    public void testdata() {
        List<WebElement> data = driver.findElements(By.xpath("//div[@id='PageList2']//div[@class='widget-content']/ul/li//a"));
        String[] visibletext = {"Home", "Udemy Courses", "Online Trainings", "Blog", "PlaywrightPractice"};

//        String[]storing=driver.findElements(By.xpath("//div[@id='PageList2']//div[@class='widget-content']/ul/li//a"));
        List<String> tabTexts = new ArrayList<>();

        for (WebElement convert : data) {
            data = driver.findElements(By.xpath("//div[@id='PageList2']//div[@class='widget-content']/ul/li//a"));
            tabTexts.add(convert.getText());
        }
        for (String stringdata : visibletext) {
            boolean found = false;
            for (String actual : tabTexts) {
                if (actual.equalsIgnoreCase(stringdata)) ;
                {
                    found = true;
                    System.out.println("presented values" + stringdata);
                    break;
                }
            }
            if (!found) {
                System.out.println("Not presented " + stringdata);
            }
        }
    }


    @Test(priority = 2)
    public void clicked() {
        List<WebElement> data = driver.findElements(By.xpath("//div[@id='PageList2']//div[@class='widget-content']/ul/li//a"));
        List<String> tabText = new ArrayList<>();
        for (WebElement convert : data) {
            tabText.add(convert.getText());
        }

        List<String> loop =Arrays.asList("Home","Udemy Courses","Online Trainings","Blog","PlaywrightPractice");
        String udemey="Udemy Courses";
        for (WebElement elee : data) {
            String looping=elee.getText();
           if(udemey.contains(looping)) {
               elee.click();
               break;
           }

//            List<WebElement> dataa = driver.findElements( By.xpath("//div[@id='PageList2']//div[@class='widget-content']/ul/li//a") );
//
//           for(WebElement elee:dataa) {
//               String values = elee.getText();
//               if (loop.contains(values.trim())) {
//                   elee.click();
//                    new WebDriverWait(driver, Duration.ofSeconds(5)) .until(ExpectedConditions.titleContains(values));
//                     driver.navigate().back();
//                     new WebDriverWait(driver, Duration.ofSeconds(5)) .until(ExpectedConditions.visibilityOfElementLocated( By.xpath("//div[@id='PageList2']//div[@class='widget-content']/ul/li//a") ));
//                    break;

               }
           }
        }





