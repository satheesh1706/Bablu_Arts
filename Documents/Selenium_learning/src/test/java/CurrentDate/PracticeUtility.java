package CurrentDate;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public class PracticeUtility {

    //--------------predefined method for today date---------------
    public static String getCurrentDate()
    {
        LocalDate today=LocalDate.now();
        return  today.format(DateTimeFormatter.ofPattern("MM/dd/yyyy"));
    }
    //--------------predefined method for plusdays date---------------
    public static String getFutureDays(int days)
    {
        LocalDate futureDays=LocalDate.now().plusDays(10);
        return futureDays.format(DateTimeFormatter.ofPattern("MM/dd/yyyy"));
    }
    //--------------predefined method for Minusdays date---------------
    public static String getPastDays(int days)
    {
        LocalDate PastDays=LocalDate.now().minusDays(10);
        return PastDays.format(DateTimeFormatter.ofPattern("MM/dd/yyyy"));
    }

}
