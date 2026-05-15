package Practice_selenium;

import org.Practice.LoginBrowser;
import org.testng.annotations.Test;

import java.sql.SQLOutput;

public class Annotations_Test extends LoginBrowser {
    @Test(priority = 2)
    public void login()
    {
        System.out.println("log in done");
    }
    @Test
    public void log()
    {
        System.out.println("log");
    }

}
