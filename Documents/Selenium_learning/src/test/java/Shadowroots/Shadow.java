package Shadowroots;

import org.openqa.selenium.By;
import org.openqa.selenium.SearchContext;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;

import java.time.Duration;

public class Shadow {

    public static void main(String[] args)
    {
        WebDriver driver=new ChromeDriver();
        driver.get("chrome://settings/appearance");
        driver.manage().window().maximize();
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(20));

        org.openqa.selenium.WebElement ele =driver.findElement(By.xpath("//body/settings-ui"))
//        SearchContext shadowroot1= ele.getShadowRoot();
//        shadowroot1.findElement(By.xpath("//div[@id='maskedImage']")).click();
                .getShadowRoot().findElement(By.cssSelector("settings-main#main")).
                getShadowRoot().findElement(By.cssSelector("cr-view-manager#switcher")).
                getShadowRoot().findElement(By.cssSelector("div#appearance")).
                getShadowRoot().findElement(By.cssSelector("cr-view-manager#switcher")).
                getShadowRoot().findElement(By.cssSelector("settings-appearance-page#parent")).
                getShadowRoot().findElement(By.cssSelector("settings-section")).
                getShadowRoot().findElement(By.cssSelector("cr-link-row[id='openTheme']")).
                getShadowRoot().findElement(By.cssSelector(""));

                driver.close();

    }
}
