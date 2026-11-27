package audioprocessing;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Audio Processing Service - transcode, waveform, normalize (Sprint 3)
 *
 * Sprint 0: skeleton rong, chi co healthcheck (Spring Boot Actuator).
 * Business logic se duoc them dan theo sprint tuong ung trong backlog.
 */
@SpringBootApplication
public class AudioProcessingServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(AudioProcessingServiceApplication.class, args);
    }
}
