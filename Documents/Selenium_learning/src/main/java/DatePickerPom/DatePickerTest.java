package DatePickerPom;


import Base.BaseClass;
import org.openqa.selenium.By;
import org.openqa.selenium.Keys;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;


public class DatePickerTest extends BaseClass {
    //--------------need to create object for Webdriver when we are not extends BaseClass-------------
    //WebDriver driver;


  //------------------Using By class------------------------------------
    /*  public DatePickerTest(WebDriver driver) {
        this.driver = driver;
    }
        */
     /*  By dateInput = By.id("datepicker");
       public void selectDate(String date){
           driver.findElement(dateInput).clear();
           driver.findElement(dateInput).sendKeys(date);

       }*/

//-------------------Using FindBy ---------------------------------

    // WebDriver driver;
    public DatePickerTest(WebDriver driver) {
        this.driver = driver;
        PageFactory.initElements(driver, this);
    }
        @FindBy(id="datepicker")
        private  WebElement dateInput;

        public WebElement getDateInput(){
            return dateInput;
        }

        //------------method for sendkeys and clear data in input filed-------------
        public void selectDate(String date) {
       dateInput.clear();
        dateInput.sendKeys(date+ Keys.ENTER);

    }

}