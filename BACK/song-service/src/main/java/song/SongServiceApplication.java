package song;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Song Service - upload, metadata, outbox event (Sprint 2)
 *
 * Sprint 0: skeleton rong, chi co healthcheck (Spring Boot Actuator).
 * Business logic se duoc them dan theo sprint tuong ung trong backlog.
 */
@SpringBootApplication
public class SongServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(SongServiceApplication.class, args);
    }
}
