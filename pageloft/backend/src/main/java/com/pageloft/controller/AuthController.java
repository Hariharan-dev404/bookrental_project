package com.pageloft.controller;

import com.pageloft.entity.User;
import com.pageloft.repository.UserRepository;
import com.pageloft.security.JwtUtil;
import com.pageloft.service.EmailService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final EmailService emailService;

    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder,
                          JwtUtil jwtUtil, EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.emailService = emailService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> req) {
        String email = req.get("email");
        String name = req.get("name");
        String password = req.get("password");

        if (email == null || email.isBlank() || name == null || name.isBlank() || password == null || password.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "Valid name, email, and password (min 6 chars) are required"));
        }
        if (userRepository.existsByEmail(email.trim().toLowerCase())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email is already registered"));
        }

        User user = new User();
        user.setEmail(email.trim().toLowerCase());
        user.setName(name.trim());
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(User.Role.USER);
        user.setIsActive(true);
        userRepository.save(user);

        emailService.sendEmail(
                user.getEmail(),
                "Welcome to PageLoft!",
                "Dear " + user.getName() + ",\n\nThank you for registering with PageLoft Online Bookstore & Book Rental.\n\nHappy Reading!\nPageLoft Team"
        );

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return ResponseEntity.ok(Map.of(
                "token", token,
                "user", Map.of("id", user.getId(), "email", user.getEmail(), "name", user.getName(), "role", user.getRole().name())
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> req) {
        String identifier = req.get("email") != null ? req.get("email") : req.get("username");
        String password = req.get("password");

        if (identifier == null || identifier.isBlank() || password == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Username/Email and password are required"));
        }

        String trimmed = identifier.trim();
        User user = userRepository.findByEmailIgnoreCaseOrNameIgnoreCase(trimmed, trimmed).orElse(null);
        if (user == null || !passwordEncoder.matches(password, user.getPassword())) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid username/email or password"));
        }
        if (!Boolean.TRUE.equals(user.getIsActive())) {
            return ResponseEntity.status(403).body(Map.of("error", "Account is deactivated. Contact support."));
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return ResponseEntity.ok(Map.of(
                "token", token,
                "user", Map.of("id", user.getId(), "email", user.getEmail(), "name", user.getName(), "role", user.getRole().name())
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return ResponseEntity.ok(Map.of(
                "id", user.getId(),
                "email", user.getEmail(),
                "name", user.getName(),
                "role", user.getRole().name(),
                "isActive", user.getIsActive(),
                "createdAt", user.getCreatedAt()
        ));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> req) {
        String email = req.get("email");
        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email is required"));
        }

        User user = userRepository.findByEmail(email.trim().toLowerCase()).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "No account found with this email"));
        }

        String otp = String.format("%06d", new SecureRandom().nextInt(1000000));
        user.setResetOtp(passwordEncoder.encode(otp));
        user.setResetOtpExpiry(LocalDateTime.now().plusMinutes(10));
        userRepository.save(user);

        emailService.sendEmail(
                user.getEmail(),
                "PageLoft Password Reset OTP",
                "Dear " + user.getName() + ",\n\nYour 6-digit OTP for password reset is: " + otp + "\nThis OTP is valid for 10 minutes.\n\nPageLoft Support"
        );

        return ResponseEntity.ok(Map.of("message", "OTP sent to your email"));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> req) {
        String email = req.get("email");
        String otp = req.get("otp");
        String newPassword = req.get("newPassword");

        if (email == null || otp == null || newPassword == null || newPassword.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email, OTP, and new password (min 6 chars) are required"));
        }

        User user = userRepository.findByEmail(email.trim().toLowerCase()).orElse(null);
        if (user == null || user.getResetOtp() == null || user.getResetOtpExpiry() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid or expired OTP"));
        }
        if (LocalDateTime.now().isAfter(user.getResetOtpExpiry())) {
            return ResponseEntity.badRequest().body(Map.of("error", "OTP has expired"));
        }
        if (!passwordEncoder.matches(otp.trim(), user.getResetOtp())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid OTP"));
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setResetOtp(null);
        user.setResetOtpExpiry(null);
        userRepository.save(user);

        emailService.sendEmail(
                user.getEmail(),
                "PageLoft Password Reset Successful",
                "Dear " + user.getName() + ",\n\nYour PageLoft password has been reset successfully.\n\nPageLoft Support"
        );

        return ResponseEntity.ok(Map.of("message", "Password reset successful"));
    }
}
