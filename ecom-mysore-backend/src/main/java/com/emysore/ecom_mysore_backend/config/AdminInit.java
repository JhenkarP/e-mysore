package com.emysore.ecom_mysore_backend.config;

import com.emysore.ecom_mysore_backend.model.User;
import com.emysore.ecom_mysore_backend.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class AdminInit {

    @Autowired
    private UserRepository userRepo;

    @PostConstruct
    public void createAdmin() {
        if (userRepo.findByUsername("admin") == null) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setPassword("admin123");
            admin.setRole("ADMIN");

            userRepo.save(admin);
            System.out.println("Admin created: admin / admin123");
        }
    }
}
