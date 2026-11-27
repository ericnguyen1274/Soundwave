package user;

public record AuthResponse(String accessToken, String refreshToken, UserResponse user) {}
