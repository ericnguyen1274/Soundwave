package analytics;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Analytics Service - dashboard thong ke (Sprint 6)
 *
 * Sprint 0: skeleton rong, chi co healthcheck (Spring Boot Actuator).
 * Business logic se duoc them dan theo sprint tuong ung trong backlog.
 */
@SpringBootApplication
public class AnalyticsServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(AnalyticsServiceApplication.class, args);
    }
}
