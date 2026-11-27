package gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * API Gateway - routing/auth/rate-limit tap trung (routing that se them o sprint sau)
 *
 * Sprint 0: skeleton rong, chi co healthcheck (Spring Boot Actuator).
 * Business logic se duoc them dan theo sprint tuong ung trong backlog.
 */
@SpringBootApplication
public class GatewayServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(GatewayServiceApplication.class, args);
    }
}
