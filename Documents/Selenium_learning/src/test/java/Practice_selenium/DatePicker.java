package Practice_selenium;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

import java.sql.SQLOutput;
import java.time.Duration;
import java.util.List;

public class DatePicker {


public static WebDriver driver;
@BeforeMethod
public void browser()
{
    driver=new ChromeDriver();
    driver.get("https://testautomationpractice.blogspot.com/");
}
@Test
    public void login1(){
       // driver.get("https://testautomationpractice.blogspot.com/");
        driver.manage().window().maximize();
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(20));
        String yesr="2027";
        String month="March";
        String date="20";
        driver.findElement(By.xpath("//input[@id='datepicker']")).click();
        try{
            while (true){

            String crtYear= driver.findElement(By.xpath("//span[@class='ui-datepicker-year']")).getText();
               String crtMonth= driver.findElement(By.xpath("//span[@class='ui-datepicker-month']")).getText();
                if(crtYear.equals(yesr) && crtMonth.equals(month)){
                    break;
                }
                else {
                    driver.findElement(By.xpath("//span[text()='Next']")).click();
                }



            }

            List<WebElement> dates=driver.findElements(By.xpath("//table[@class='ui-datepicker-calendar']/tbody/tr/td"));
for(WebElement dttm:dates)
{
    String dt=dttm.getText();
    System.out.println(dt);
    if(dt.equals(date))
    {
       dttm.click();
       break;
    }
}


        }catch (Exception e){
            e.printStackTrace();
        }
    }
}
