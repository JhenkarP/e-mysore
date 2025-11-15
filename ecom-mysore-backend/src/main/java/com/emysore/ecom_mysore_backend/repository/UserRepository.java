package com.emysore.ecom_mysore_backend.repository;

import com.emysore.ecom_mysore_backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    User findByUsername(String username);
}
