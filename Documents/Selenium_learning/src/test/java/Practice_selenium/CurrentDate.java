package Practice_selenium;

import Pom.PageElements;
import Pom.WebElements;
import org.Baseclass.BaseClass;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.interactions.Actions;
import org.testng.annotations.BeforeTest;
import org.testng.annotations.Test;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public class CurrentDate extends BaseClass {

    BaseClass base = new BaseClass();

    @BeforeTest
    public void browserlaunch() {

        base.browsery("Chrome");

    }
        @Test
        public void calaneder()
        {
            CurrentDate dd=new CurrentDate();
            PageElements elements=new PageElements(driver);
            try{
                Thread.sleep(2000);
            }
            catch (Exception e)
            {
                e.printStackTrace();
            }
           elements.getClicked().click();
            LocalDate today=LocalDate.now();
            try {
                Thread.sleep(3000);
            }
            catch(Exception e)
            {
                e.printStackTrace();
            }

            LocalDate plusten=today.plusDays(10);

            DateTimeFormatter foramt=DateTimeFormatter.ofPattern("mm/dd/yyyy");
            String todayStr = today.format(foramt);
            String plusTenStr = plusten.format(foramt);


          //  CurrentDate cur=new CurrentDate();
            //cur.currentdate();
         /*  WebElement ele=  driver.findElement(By.xpath("//input[@id='datepicker']"));
            JavascriptExecutor scroll=(JavascriptExecutor)driver;
            scroll.executeScript("arguments[0].scrollIntoView(true);",ele);
            Actions act=new Actions(driver);
            act.click(ele).build().perform();*/

          //  page.getClick().click();
            //dd.currentdate();
        }

        public void currentdate()
        {
            LocalDate today=LocalDate.now();

            LocalDate plusten=today.plusDays(10);

            DateTimeFormatter foramt=DateTimeFormatter.ofPattern("mm/dd/yyyy");
            String todayStr = today.format(foramt);
            String plusTenStr = plusten.format(foramt);

            System.out.println(today);
        }
    }

