package Pom;

import org.Baseclass.BaseClass;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class PageElements extends BaseClass {
   public PageElements (WebDriver driver)
    {

        this.driver=driver;
        PageFactory.initElements(driver,this);
    }
    @FindBy(xpath = "//input[@id='datepicker']")
    private WebElement clicked;

    public WebElement getClicked() {
        return clicked;
    }
}
