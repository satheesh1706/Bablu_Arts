package Task;

import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.interactions.Actions;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

public class AutomationTask {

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
        WebElement statictable=driver.findElement(By.xpath("//h2[text()='Static Web Table']"));

        JavascriptExecutor jsp=(JavascriptExecutor)driver;
        jsp.executeScript("arguments[0].scrollIntoView(true);", statictable);

        List<WebElement> BookName = driver.findElements(By.xpath("//table[@name='BookTable']//tr/td[1]"));

        // Store values in a List<String>

        List<String> columnData = new ArrayList<>();
        for (WebElement cell : BookName) {
            columnData.add(cell.getText());
            // System.out.println(cell.getText());
        }

        // Print the collected data
        System.out.println("Data from column 1:");
        for (String data : columnData) {
            System.out.println(data);
        }
        List<WebElement> Author = driver.findElements(By.xpath("//table[@name='BookTable']//tr/td[2]"));
        List<String> AuthorName = new ArrayList<>();
        for (WebElement secondcolumn : Author) {
            AuthorName.add(secondcolumn.getText());
        }
        System.out.println("Data from column 2 : ");
        for (String data : AuthorName) {
            System.out.println(data);
        }


        List<WebElement> dynamicNAme = driver.findElements(By.xpath("//table[@id='taskTable']//tr/td[1]"));
        System.out.println("Dynamic Web page Names");
        List<String> NameDynamic = new ArrayList<>();
        for (WebElement dyname : dynamicNAme) {
            NameDynamic.add(dyname.getText());
            System.out.println(dyname.getText());
        }


        List<WebElement> dynamic = driver.findElements(By.xpath("//table[@id='taskTable']//tr/td[2]"));

        List<String> dyn = new ArrayList<>();
        System.out.println("Dynamic Web Table Memory(MB)");
        for (WebElement coldata : dynamic) {
            dyn.add(coldata.getText());
            System.out.println(coldata.getText());
        }


//table[@id='productTable']//tr/td[1]


        List<String> pagi = new ArrayList<>();
        List<WebElement> pages = driver.findElements(By.xpath("//ul[@id='pagination']/li"));
        for (int i = 1; i <= pages.size(); i++) {
            pages = driver.findElements(By.xpath("//ul[@id='pagination']/li"));
            WebElement link = pages.get(i - 1);
            link.click();
            System.out.println("Pagination Web Table Page Number : " + link.getText());
            Thread.sleep(3000);
            List<WebElement> paginations = driver.findElements(By.xpath("//table[@id='productTable']/tbody/tr/td[2]"));
            for (WebElement ele2 : paginations) {
                pagi.add(ele2.getText());
                System.out.println(ele2.getText());
                String check = ele2.getText();


                //-----Check box-----------
                String verify="Smart";
                List<WebElement>  checkbox = driver.findElements(By.xpath("//table[@id='productTable']//tr/td//input[@type='checkbox']"));
                for (WebElement ele3 : checkbox) {
                //driver.findElements(By.xpath("//table[@id='productTable']//tr/td//input[@type='checkbox']"));
                    if (check.contains(verify)) {
                       /* Actions act=new Actions(driver);
                        act.click(ele3).build().perform();*/
                        ele3.click();
                        Thread.sleep(3000);

                        break;
                    }

                }
            }

        }
        driver.quit();
    }
}
