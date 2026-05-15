package Practice_selenium;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.edge.EdgeDriver;
import org.openqa.selenium.support.ui.Select;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

import java.time.Duration;
import java.util.List;

public class DataPickerPrac {
    public static WebDriver driver;


    @BeforeMethod
    public void login() {
        driver = new ChromeDriver();
        driver.manage().window().maximize();
        driver.get("https://testautomationpractice.blogspot.com/");
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(20));
    }

    @Test
    public void datapicking() {
        String year = "2029";
        String month = "October";
        String date = "19";

        driver.findElement(By.xpath("//input[@id='datepicker']")).click();

        try {
            while (true) {
                String years = driver.findElement(By.xpath("//span[@class='ui-datepicker-year']")).getText();
                String months=driver.findElement(By.xpath("//span[@class='ui-datepicker-month']")).getText();

                if(years.equals(year) && months.equals(month))
                {
                    break;
                }
                else {
                    driver.findElement(By.xpath("//span[text()='Next']")).click();
                }
            }

            List<WebElement> dd=driver.findElements(By.xpath("//table[@class='ui-datepicker-calendar']/tbody/tr/td"));

            for(WebElement ddtm : dd)
                    {
                        String dt=ddtm.getText();
                        System.out.println(dt);
                        if(dt.equals(date))
                        {
                            ddtm.click();
                            break;
                        }
                    }


        }catch (Exception e)
        {
            e.printStackTrace();
        }


    }
    @Test(priority = 2)
    public void datepickertwo()
    {
    //String mon="Jun";
        driver.findElement(By.xpath("//input[@name='SelectedDate']")).click();

       // WebElement ele=driver.findElement(By.xpath("//select[@class='ui-datepicker-month']"));
//        ele.click();

        DataPickerPrac ele2=new DataPickerPrac();

       ele2.month("Jul");
       ele2.year("2016");
       ele2.date("24");

//        List<WebElement>Mon=sel.getOptions();
//        for(WebElement ele1 : Mon)
//        {
//            String mm=ele1.getText();
//            if(mm.equals(mon))
//            {
//                ele1.click();
//                System.out.println(mm);
//                break;
//            }
//
//        }
       // sel.selectByVisibleText("April");


    }
    public void month(String monthName)
    {
      WebElement month=driver.findElement(By.xpath("//select[@class='ui-datepicker-month']"));
        Select sel=new Select(month);
        sel.selectByVisibleText(monthName);
    }
    public void year(String yearName)
    {
        WebElement year=driver.findElement(By.xpath("//select[@class='ui-datepicker-year']"));
        Select sel=new Select(year);
        sel.selectByVisibleText(yearName);

    }
    public void date(String dateName)
    {
        List<WebElement> dates=driver.findElements(By.xpath("//table[@class='ui-datepicker-calendar']/tbody/tr/td"));
        for(WebElement dd : dates)
        {
            String dt=dd.getText();
            if(dt.equals(dateName))
            {
                dd.click();
                System.out.println(dd);
            }
        }

    }

}
