package user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
    @NotBlank @Email(message = "Email khong hop le") String email,
    @NotBlank(message = "Mat khau khong duoc de trong") String password
) {}
