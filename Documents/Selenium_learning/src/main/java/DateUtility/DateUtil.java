package DateUtility;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public class DateUtil {

        public static String getCurrentDate() {
            LocalDate today = LocalDate.now();
            return today.format(DateTimeFormatter.ofPattern("MM/dd/yyyy"));
        }

        public static String getFutureDate(int days) {
            LocalDate future = LocalDate.now().plusDays(days);
            return future.format(DateTimeFormatter.ofPattern("MM/dd/yyyy"));
        }

        public static String getPastDate(int days) {
            LocalDate past = LocalDate.now().minusDays(days);
            return past.format(DateTimeFormatter.ofPattern("MM/dd/yyyy"));
        }
    }


