package com.pageloft.repository;

import com.pageloft.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByEmailIgnoreCaseOrNameIgnoreCase(String email, String name);
    boolean existsByEmail(String email);
    long countByRole(User.Role role);
}
