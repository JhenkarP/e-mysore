package com.emysore.ecom_mysore_backend.controller;

import com.emysore.ecom_mysore_backend.model.User;
import com.emysore.ecom_mysore_backend.repository.UserRepository;
import com.emysore.ecom_mysore_backend.model.ApiResponse;
import com.emysore.ecom_mysore_backend.model.LoginRequest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserRepository userRepo;

    @PostMapping("/register")
    public ApiResponse register(@RequestBody LoginRequest req) {
        if (userRepo.findByUsername(req.getUsername()) != null) {
            return new ApiResponse("Username already taken", null, null, null, null);
        }

        User user = new User();
        user.setUsername(req.getUsername());
        user.setPassword(req.getPassword());
        user.setRole("USER");

        userRepo.save(user);

        return new ApiResponse(
                null,
                user.getId(),
                user.getUsername(),
                user.getRole(),
                "dummy-token");
    }

    @PostMapping("/login")
    public ApiResponse login(@RequestBody LoginRequest req) {

        User user = userRepo.findByUsername(req.getUsername());
        if (user == null || !user.getPassword().equals(req.getPassword())) {
            return new ApiResponse("Invalid credentials", null, null, null, null);
        }

        return new ApiResponse(
                null,
                user.getId(),
                user.getUsername(),
                user.getRole(),
                "dummy-token");
    }
}
