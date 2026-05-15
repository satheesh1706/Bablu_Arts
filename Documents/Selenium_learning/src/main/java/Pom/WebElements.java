package Pom;

import org.Baseclass.BaseClass;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindAll;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

import java.util.List;

public class WebElements extends BaseClass {
    public WebElements(WebDriver driver) {
        this.driver = driver;
        PageFactory.initElements(driver, this);
    }

    @FindBy(id = "name")
    private WebElement name;

    @FindBy(id = "email")
    private WebElement email;
    @FindBy(id = "phone")
    private WebElement phone;
    @FindBy(id = "textarea")
    private WebElement textarea;
    @FindBy(id = "male")
    private WebElement male;
    @FindBy(id = "female")
    private WebElement female;
    @FindBy(xpath = "//label[text()='Days:']/../div")
    private List<WebElement> days;
    @FindBy(id = "country")
    private WebElement country;
    @FindBy(xpath = "//select[@id='colors']")
    private WebElement colours;
    @FindBy(xpath = "//input[@id='datepicker']")
    private WebElement click;

    public WebElement getName() {
        return name;
    }

    public WebElement getEmail() {
        return email;
    }

    public WebElement getPhone() {
        return phone;
    }

    public WebElement getTextarea() {
        return textarea;
    }

    public WebElement getMale() {
        return male;
    }

    public WebElement getFemale() {
        return female;
    }

    public List<WebElement> getDays() {
        return days;
    }

    public WebElement getCountry() {
        return country;
    }

    public WebElement getColours() {
        return colours;
    }
    public WebElement getClick(){
        return click;
    }
}
