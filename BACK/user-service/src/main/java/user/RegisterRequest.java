package user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
    @NotBlank @Email(message = "Email khong hop le") String email,
    @NotBlank @Size(min = 6, message = "Mat khau phai tu 6 ky tu tro len") String password,
    @NotBlank(message = "Ten khong duoc de trong") String name
) {}
