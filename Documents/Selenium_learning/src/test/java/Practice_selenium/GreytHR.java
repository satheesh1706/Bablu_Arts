package Practice_selenium;

import org.Baseclass.BaseClass;
import org.Baseclass.Listners;
import org.openqa.selenium.*;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.interactions.Action;
import org.openqa.selenium.interactions.Actions;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Listeners;
import org.testng.annotations.Parameters;
import org.testng.annotations.Test;

import java.time.Duration;
import java.util.List;
@Listeners(Listners.class)
public class GreytHR extends BaseClass  {

    @BeforeMethod
    public void login() {
        driver = new ChromeDriver();
        driver.get("https:");
        driver.manage().window().maximize();
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(20));
    }

    @Test
    public void leave() {
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(20));
        driver.findElement(By.id("username")).sendKeys("@@" + Keys.TAB + "@@" + Keys.ENTER);

        //<---------Leave------->
        SearchContext shadow = driver.findElement(By.cssSelector("body > app:nth-child(2) > ng-component:nth-child(2) > div:nth-child(1) > div:nth-child(2) > gt-sidebar:nth-child(1) > aside:nth-child(1) > div:nth-child(2) > gt-ess-menu:nth-child(1)")).getShadowRoot();
        /*try {
            Thread.sleep(1000);
        } catch (Exception e) {
            e.printStackTrace();
        }*/
        shadow.findElement(By.cssSelector(" nav:nth-child(1) > ul:nth-child(1) > span:nth-child(6) > li:nth-child(1) > a:nth-child(1) > span:nth-child(2)")).click();
        //<---------ApplyLeave------->
        SearchContext applyleave = driver.findElement(By.cssSelector("body > app:nth-child(2) > ng-component:nth-child(2) > div:nth-child(1) > div:nth-child(2) > gt-sidebar:nth-child(1) > aside:nth-child(1) > div:nth-child(2) > gt-ess-menu:nth-child(1)")).getShadowRoot();
       /* try {
            Thread.sleep(1000);
        } catch (Exception e) {
            e.printStackTrace();
        }*/

        applyleave.findElement(By.cssSelector(" nav:nth-child(1) > ul:nth-child(1) > span:nth-child(6) > ul:nth-child(2) > li:nth-child(1) > a:nth-child(1)")).click();
        //------select button click----
        /*try {
            Thread.sleep(1000);
        } catch (Exception e) {
            e.printStackTrace();
        }*/
        driver.findElement(By.xpath("//span[text()=' Select type ']")).click();
        List<WebElement> element = driver.findElements(By.xpath("//ul[@class='dropdown-menu show ng-star-inserted']/li"));
        String type = "Work from home";
        for (WebElement leavetype : element) {
            String leavetypes = leavetype.getText().trim();
            System.out.println(leavetypes);
            if (leavetypes.equalsIgnoreCase(type)) {
                leavetype.click();
                break;
            }
        }
        //----------select month and year------
        driver.findElement(By.xpath("(//span[@class='text-4'])[2]")).click();

        /*try {
            Thread.sleep(1000);
        } catch (Exception e) {
            e.printStackTrace();
        }*/

        WebElement year = driver.findElement(By.xpath("//span[@class='text-3']"));
        String Years = year.getText().trim();

        String mmyy = "June 2026";
        String date = "12";
        // String tommyy="June 2026";
        try {
            while (true) {
                if (mmyy.equalsIgnoreCase(year.getText().trim())) {

                    break;
                } else {
                    driver.findElement(By.xpath("//a[text()=' Next ']")).click();
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
//--------select date--------
        List<WebElement> startdate = driver.findElements(By.xpath("//tbody[@class='gt-calendar-body']/tr/td"));
        try {
            while (true) {
                for (WebElement ele : startdate) {
                    String dates = ele.getText();

                    if (date.equalsIgnoreCase(dates)) {
                        ele.click();

                    }
                }
                break;
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

/*
   org.openqa.selenium.WebElement session =driver.findElement(By.xpath("(//span[@title='Session 1'])"));
    String ss=session.getText();
        System.out.println(ss);

        String rev=new StringBuilder(ss).reverse().toString();
        System.out.println(rev);*/


//-----To year-----
        // driver.navigate().refresh();


        WebElement ele = driver.findElement(By.xpath("(//span[@class='text-4'])[3]"));
        Actions act = new Actions(driver);
        act.click(ele).build().perform();

        WebElement toYear = driver.findElement(By.xpath("(//span[@class='text-3'])[2]"));
       /* String current = toYear.getText().trim();
        System.out.println(current);*/
        String toMmyy = "july 2026";
        try {
            while (true) {
                if (toMmyy.equalsIgnoreCase(toYear.getText().trim())) {
                    break;
                } else {
                    driver.findElement(By.xpath("(//button[@type='button'])[4]/following-sibling::div/gt-emp-leave-calendar/div/gt-calendar/div/div/div/following-sibling::div/a")).click();


                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        List<WebElement> todd = driver.findElements(By.xpath("//tbody[@class='gt-calendar-body']/tr/td"));
        String endDate = "11";
        for (WebElement ele3 : todd) {
            String todt = ele3.getText().trim();
            if (endDate.equalsIgnoreCase(todt)) {
                ele3.click();
                break;
            }
        }
        //driver.findElement(By.xpath("//a[@class='text-3 text-secondary control']")).click();
//driver.findElement(By.xpath("//input[@type='text']")).sendKeys("Bend")
        driver.findElement(By.id("contactDetailsField")).sendKeys("00000000000" + Keys.TAB + "Due to health issue");
        try {
            Thread.sleep(2000);
        }
        catch (Exception e)
        {
            e.printStackTrace();
        }
//-----Listners------
       JavascriptExecutor js = (JavascriptExecutor) driver;
       js.executeScript("window.scrollBy(0,-500)");

        //------Pending------

        try {
            Thread.sleep(2000);
        }
        catch (Exception e)
        {
            e.printStackTrace();
        }
        driver.findElement(By.xpath("//button[text()='Pending']")).click();

        try {
            Thread.sleep(2000);
        }
        catch (Exception e)
        {
            e.printStackTrace();
        }
driver.findElement(By.xpath("//button[text()='History']")).click();
    }

}

