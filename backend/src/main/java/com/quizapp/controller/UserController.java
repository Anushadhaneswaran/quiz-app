package com.quizapp.controller;

import com.quizapp.entity.User;
import com.quizapp.repository.UserRepository;
import com.quizapp.repository.QuizSessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired private UserRepository userRepository;
    @Autowired private QuizSessionRepository sessionRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    // Get current user's profile
    @GetMapping("/me")
    public ResponseEntity<?> getProfile(Authentication auth) {
        return userRepository.findByUsername(auth.getName())
            .map(user -> {
                Map<String, Object> profile = new HashMap<>();
                profile.put("id", user.getId());
                profile.put("username", user.getUsername());
                profile.put("email", user.getEmail());
                profile.put("role", user.getRole());
                profile.put("createdAt", user.getCreatedAt());
                profile.put("totalQuizzes", sessionRepository.countByUserId(user.getId()));
                profile.put("averageScore", sessionRepository.findAverageScoreByUserId(user.getId()));
                return ResponseEntity.ok(profile);
            })
            .orElse(ResponseEntity.notFound().build());
    }

    // Update current user's profile
    @PutMapping("/me")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> request, Authentication auth) {
        return userRepository.findByUsername(auth.getName())
            .map(user -> {
                if (request.containsKey("email")) {
                    String newEmail = request.get("email");
                    if (!newEmail.equals(user.getEmail()) && userRepository.existsByEmail(newEmail))
                        return ResponseEntity.badRequest().body("Email already in use");
                    user.setEmail(newEmail);
                }
                if (request.containsKey("password") && !request.get("password").isBlank()) {
                    if (request.get("password").length() < 6)
                        return ResponseEntity.badRequest().body("Password too short");
                    user.setPassword(passwordEncoder.encode(request.get("password")));
                }
                userRepository.save(user);
                return ResponseEntity.ok("Profile updated successfully");
            })
            .orElse(ResponseEntity.notFound().build());
    }

    // Admin: list all users
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAllUsers() {
        List<Map<String, Object>> users = userRepository.findAll().stream()
            .map(user -> {
                Map<String, Object> map = new HashMap<>();
                map.put("id", user.getId());
                map.put("username", user.getUsername());
                map.put("email", user.getEmail());
                map.put("role", user.getRole());
                map.put("createdAt", user.getCreatedAt());
                map.put("totalQuizzes", sessionRepository.countByUserId(user.getId()));
                map.put("averageScore", sessionRepository.findAverageScoreByUserId(user.getId()));
                return map;
            })
            .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    // Admin: promote user to admin
    @PutMapping("/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateRole(@PathVariable Long id, @RequestBody Map<String, String> request) {
        return userRepository.findById(id)
            .map(user -> {
                try {
                    user.setRole(User.Role.valueOf(request.get("role").toUpperCase()));
                    userRepository.save(user);
                    return ResponseEntity.ok("Role updated");
                } catch (IllegalArgumentException e) {
                    return ResponseEntity.badRequest().body("Invalid role");
                }
            })
            .orElse(ResponseEntity.notFound().build());
    }

    // Admin: delete user
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUser(@PathVariable Long id, Authentication auth) {
        User requester = userRepository.findByUsername(auth.getName()).orElseThrow();
        if (requester.getId().equals(id))
            return ResponseEntity.badRequest().body("Cannot delete yourself");
        if (!userRepository.existsById(id))
            return ResponseEntity.notFound().build();
        userRepository.deleteById(id);
        return ResponseEntity.ok("User deleted");
    }
}
