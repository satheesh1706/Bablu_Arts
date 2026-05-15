package Task;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

public class CheckBoxTask {
    public static void main(String[] args) throws Exception {
        // Set up ChromeDriver (make sure chromedriver is in your PATH)
        WebDriver driver = new ChromeDriver();
        driver.manage().window().maximize();
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(10));

        // Navigate to the page containing the static web table
        driver.get("https://testautomationpractice.blogspot.com/");

        // Example: Extract all values from the 2nd column of the table
        // Adjust the XPath based on your table structure
        Thread.sleep(3000);
        List<String>Contain=new ArrayList<>();
        List<WebElement>pages=driver.findElements(By.xpath("//ul[@id='pagination']/li"));

        for(int i=1;i<= pages.size();i++)
        {
            driver.findElements(By.xpath("//ul[@id='pagination']/li"));
            WebElement link=pages.get(i-1);
            link.click();
            Thread.sleep(3000);
        }
        //---------Rows --------------
        String value="Smart";
        List<WebElement>row=driver.findElements(By.xpath("//table[@id='productTable']/tbody/tr"));
        for(WebElement rows:row) {
            List<WebElement> col = driver.findElements(By.xpath("//table[@id='productTable']/tbody/tr/td[2]"));
            for (WebElement columnData : col) {
                String data = columnData.getText();
                Contain.add(data);
                System.out.println(data);


                WebElement checkbox = rows.findElement(By.xpath(".//input[@type='checkbox']"));

                if (value.contains(data)) {
                    checkbox.click();

                }
            }

        }
        driver.quit();

    }
}
