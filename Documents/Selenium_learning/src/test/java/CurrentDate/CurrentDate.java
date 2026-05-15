package CurrentDate;

import Base.BaseClass;
import DatePickerPom.DatePickerTest;
import DateUtility.DateUtil;
import org.Baseclass.Listners;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Listeners;
import org.testng.annotations.Test;
//@Listeners(Listners.class)
public class CurrentDate extends BaseClass {
    DatePickerTest datePicker;

    @BeforeClass
    public void init() {
        setUp();
        datePicker = new DatePickerTest(driver);
    }

    @Test(priority = 2)
    public void selectCurrentDate() throws Exception {
        String currentDate = DateUtil.getCurrentDate();

//                DateUtil.getCurrentDate();
        datePicker.selectDate(currentDate);
        System.out.println("Selected Current Date: " + currentDate);
            Thread.sleep(3000);
    }

    @Test(priority = 1)
    public void selectFutureDate() throws Exception {
        String futureDate = DateUtil.getFutureDate(10);

                //DateUtil.getFutureDate(10);
        datePicker.selectDate(futureDate);
        System.out.println("Selected Future Date (+10 days): " + futureDate);
        Thread.sleep(3000);
    }

    @Test(priority = 3)
    public void selectPastDate() throws  Exception{
        String pastDate = DateUtil.getPastDate(10);
                //DateUtil.getPastDate(10);
        datePicker.selectDate(pastDate);
        System.out.println("Selected Past Date (-10 days): " + pastDate);
        Thread.sleep(3000);
    }

    @AfterClass
    public void driverclose() {
        //driver.quit();
        tearDown();
    }
}
