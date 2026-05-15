package Practice_selenium;


import org.Baseclass.BaseClass;
import org.Baseclass.Listners;
import org.openqa.selenium.By;
import org.openqa.selenium.Keys;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.interactions.Actions;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Listeners;
import org.testng.annotations.Test;

import java.security.Key;
import java.time.Duration;
import java.util.List;

@Listeners(Listners.class)
public class Irctc extends BaseClass {
    @BeforeMethod
    public void login()
    {
        ChromeOptions options=new ChromeOptions();
        options.addArguments("--disable-notifications");
        driver=new ChromeDriver(options);
        driver.manage().window().maximize();
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(20));
        driver.get("https://www.irctc.co.in/nget/train-search");

    }
    @Test
    public void destination()
    {
       org.openqa.selenium.WebElement actt =driver.findElement(By.xpath("//button[@type='submit' and @class='btn btn-primary']"));
        Actions act=new Actions(driver);
        act.click(actt).build().perform();
        String startLoc="CTO";


        driver.findElement(By.xpath("//input[@aria-label='Enter From station. Input is Mandatory.']")).sendKeys(startLoc);

        List<WebElement>list1=driver.findElements(By.xpath("//ul[@role='listbox']/li"));
        for(WebElement list:list1)
        {
            String locname=list.getText().trim();
            System.out.println(locname);
                    if(locname.contains("CHITTOOR"))
                    {
                        list.click();
                        break;
                    }
            System.out.println(locname);
        }


      // start.sendKeys("CHITTOOR - CTO"+ Keys.ENTER);

       try{
           Thread.sleep(1000);
       }
       catch (Exception e)
       {
           e.printStackTrace();
       }
        String endloc="RJP";
           org.openqa.selenium.WebElement next =driver.findElement(By.xpath("//input[@aria-label='Enter To station. Input is Mandatory.']"));
           next.sendKeys(endloc);

        List<WebElement>list2=driver.findElements(By.xpath("//ul[@role='listbox']/li"));
        for(WebElement list3:list2)
        {
            String destName=list3.getText().trim();
            System.out.println(destName);
            if(destName.contains("RAZAMPETA"))
            {
                list3.click();
                break;
            }
            System.out.println(destName);
        }
        next.sendKeys(Keys.TAB);

       String mon="March";
       String years="2026";
       String date="13";


       while (true)
       {
           String month=driver.findElement(By.xpath("//span[@class='ui-datepicker-month ng-tns-c69-9 ng-star-inserted']")).getText().trim();
           String year=driver.findElement(By.xpath("//span[@class='ui-datepicker-year ng-tns-c69-9 ng-star-inserted']")).getText().trim();

           if(mon.equalsIgnoreCase(month))
           {
               break;
           }
           else {
               driver.findElement(By.xpath("//span[@class='ui-datepicker-next-icon pi pi-chevron-right ng-tns-c69-9']")).click();
           }
       }
        List<WebElement>dates=driver.findElements(By.xpath("//table[@class='ui-datepicker-calendar ng-tns-c69-9']/tbody/tr/td"));

       for(WebElement dd:dates)
       {
           String selDate=dd.getText().trim();

           if(date.equalsIgnoreCase(selDate))
           {
               dd.click();
               break;
           }
       }
        try{
            Thread.sleep(1000);
        }
        catch (Exception e)
        {
            e.printStackTrace();
        }
       driver.findElement(By.xpath("//button[text()=' Search Trains ']")).click();
    }
}
