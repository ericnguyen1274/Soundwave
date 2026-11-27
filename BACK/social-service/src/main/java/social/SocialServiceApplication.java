package social;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Social Service - like/comment/follow (Sprint 4)
 *
 * Sprint 0: skeleton rong, chi co healthcheck (Spring Boot Actuator).
 * Business logic se duoc them dan theo sprint tuong ung trong backlog.
 */
@SpringBootApplication
public class SocialServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(SocialServiceApplication.class, args);
    }
}
