package search;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Search Service - Elasticsearch integration (Sprint 8)
 *
 * Sprint 0: skeleton rong, chi co healthcheck (Spring Boot Actuator).
 * Business logic se duoc them dan theo sprint tuong ung trong backlog.
 */
@SpringBootApplication
public class SearchServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(SearchServiceApplication.class, args);
    }
}
