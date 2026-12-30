package com.esec.alumni.repository;

import com.esec.alumni.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    List<User> findByRoleAndVerifiedFalse(User.Role role);
    List<User> findByRole(User.Role role);
    List<User> findByRoleAndVerifiedTrue(User.Role role);
    List<User> findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(String name, String email);
}
