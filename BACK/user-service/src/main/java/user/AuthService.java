package user;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new ApiException("Email nay da duoc dang ky.");
        }
        User user = new User(email, passwordEncoder.encode(req.password()), req.name().trim());
        user = userRepository.save(user);
        return issueTokens(user);
    }

    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException("Email hoac mat khau khong dung."));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException("Email hoac mat khau khong dung.");
        }
        return issueTokens(user);
    }

    public UserResponse getUser(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException("Khong tim thay user."));
        return UserResponse.from(user);
    }

    public AuthResponse refreshToken(String refreshToken) {
        if (!jwtService.isValid(refreshToken)) {
            throw new ApiException("Refresh token khong hop le hoac da het han.");
        }
        UUID userId = jwtService.extractUserId(refreshToken);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException("Khong tim thay user."));
        return issueTokens(user);
    }

    private AuthResponse issueTokens(User user) {
        String access = jwtService.generateAccessToken(user);
        String refresh = jwtService.generateRefreshToken(user);
        return new AuthResponse(access, refresh, UserResponse.from(user));
    }
}
