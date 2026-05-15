package checkboxes;

import Pom.WebElements;
import Practice_selenium.DataPickerPrac;
import org.Baseclass.BaseClass;
import org.Baseclass.Listners;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.Select;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Listeners;
import org.testng.annotations.Test;

import java.time.Duration;
import java.util.Collections;
import java.util.List;

//@Listeners(Listners.class)
public class Checkbox extends BaseClass {
    //BaseClass base=new BaseClass();
    WebElements elem;

    @BeforeMethod
    public void log() {
        browsery("Chrome");
        driver.manage().window().maximize();
        driver.get("https://testautomationpractice.blogspot.com/");
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(20));
        elem = new WebElements(driver);
    }

    @Test
    public void app() {
        elem.getName().sendKeys("hello");
        elem.getEmail().sendKeys("Hello121@gmail.com");
        elem.getPhone().sendKeys("78747838487");
        elem.getTextarea().sendKeys("hdjsakeytuhfdjsorihefbdnaoiurfhdjnurhfdjjruhfdjniruhfdjnhufdjnwerufhdufhdn");
        elem.getMale().click();
        try {
            Thread.sleep(2000);
        } catch (Exception e) {
            e.printStackTrace();
        }
        elem.getFemale().click();
    }

    @Test(priority = 2)
    public void selectDays() {
        String[] dayss = {"Sunday", "Monday", "Tuesday", "Wednesday", "Saturday"};
        List<WebElement> day = elem.getDays();
        for (WebElement dd : day) {
            //   String lable=dd.getAttribute("value");
            for (String dayy : dayss) {
                // if (lable.equalsIgnoreCase(dayy))
                if (dd.getText().equalsIgnoreCase(dayy))
                //if(dd.equals(dayss))
                {
                    //if(!dd.isSelected())
                    dd.click();
                    break;
                }
            }
        }


    }

    @Test(priority = 3)
    public void country() {
        try {
            Thread.sleep(3000);
        } catch (Exception e) {
            e.printStackTrace();
        }
        WebElement cc = elem.getCountry();
        // WebElement cc=driver.findElement(By.id("country"));
        String data = cc.getText();
        System.out.println(data);
        Select sel = new Select(cc);
        sel.selectByVisibleText("Australia");
    }

    @Test(priority = 4)
    public void color() {
        WebElement col = elem.getColours();
        // WebElement col=driver.findElement(By.xpath("//select[@id='colors']"));
        String colo = col.getText();
        System.out.println(colo);
        Select selcolo = new Select(col);
        if (selcolo.isMultiple()) {
            selcolo.selectByVisibleText("Red");
            selcolo.selectByVisibleText("Green");
            selcolo.selectByVisibleText("Yellow");
        } else {
            selcolo.selectByVisibleText("Green");

        }
    }

    @Test(priority = 5)
    public void datapicking() {
        String year = "2029";
        String month = "October";
        String date = "19";

        driver.findElement(By.xpath("//input[@id='datepicker']")).click();

        try {
            while (true) {
                String years = driver.findElement(By.xpath("//span[@class='ui-datepicker-year']")).getText();
                String months = driver.findElement(By.xpath("//span[@class='ui-datepicker-month']")).getText();

                if (years.equals(year) && months.equals(month)) {
                    break;
                } else {
                    driver.findElement(By.xpath("//span[text()='Next']")).click();
                }
            }

            List<WebElement> dd = driver.findElements(By.xpath("//table[@class='ui-datepicker-calendar']/tbody/tr/td"));

            for (WebElement ddtm : dd) {
                String dt = ddtm.getText();
                System.out.println(dt);
                if (dt.equals(date)) {
                    ddtm.click();
                    break;
                }
            }


        } catch (Exception e) {
            e.printStackTrace();
        }

    }
}



