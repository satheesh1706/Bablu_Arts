package org.Baseclass;

import org.openqa.selenium.By;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.io.FileHandler;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.testng.ITestContext;
import org.testng.ITestListener;
import org.testng.ITestResult;
import org.testng.Reporter;

import java.io.File;
import java.text.SimpleDateFormat;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Date;
import java.util.Random;

public class Listners extends  BaseClass implements ITestListener {
    @Override
    public void onTestStart(ITestResult result) {
        ITestListener.super.onTestStart(result);

    }

    @Override
    public void onTestSuccess(ITestResult result) {
        ITestListener.super.onTestSuccess(result);
        String timestamp = new SimpleDateFormat("yyyy-MM-dd_HH-mm-ss").format(new Date());


        ITestListener.super.onTestFailure(result);
        TakesScreenshot shot=(TakesScreenshot)driver;
        String destPath = "C:/Users/Admin/Documents/Selenium_learning/src/main/Screenshots/" + timestamp + ".png";
        File file=shot.getScreenshotAs(OutputType.FILE);
        File per=new File(destPath);
        try{
            FileHandler.copy(file,per);
        }
        catch (Exception e)
        {
            e.printStackTrace();
        }
        System.out.println("completed noramlly hehe");

    }

    @Override
    public void onTestFailure(ITestResult result) {
      /*  Random ran=new Random();
        int randrom=ran.nextInt(100); */

       /* DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss");
        String timestamp = LocalDateTime.now().format(formatter); */

        String timestamp = new SimpleDateFormat("yyyy-MM-dd_HH-mm-ss").format(new Date());


        ITestListener.super.onTestFailure(result);
        TakesScreenshot shot=(TakesScreenshot)driver;
        String destPath = "C:/Users/Admin/Documents/Selenium_learning/src/main/Screenshots/" + timestamp + ".png";
        File file=shot.getScreenshotAs(OutputType.FILE);
        File per=new File(destPath);
        try{
            FileHandler.copy(file,per);
        }
        catch (Exception e)
        {
            e.printStackTrace();
        }
        System.out.println(" Taking screenshot completed HEHEHE");

    }

    @Override
    public void onTestSkipped(ITestResult result) {
        ITestListener.super.onTestSkipped(result);
    }

    @Override
    public void onTestFailedButWithinSuccessPercentage(ITestResult result) {
        ITestListener.super.onTestFailedButWithinSuccessPercentage(result);
    }

    @Override
    public void onTestFailedWithTimeout(ITestResult result) {
        ITestListener.super.onTestFailedWithTimeout(result);
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(20));

        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
        WebElement element = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("username")));

    }

    @Override
    public void onStart(ITestContext context) {
        ITestListener.super.onStart(context);
    }

    @Override
    public void onFinish(ITestContext context) {
        ITestListener.super.onFinish(context);
    }
}
