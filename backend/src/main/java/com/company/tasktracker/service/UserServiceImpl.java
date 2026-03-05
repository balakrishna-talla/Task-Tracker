package com.company.tasktracker.service;

import com.company.tasktracker.entity.Role;
import com.company.tasktracker.entity.User;
import com.company.tasktracker.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    public UserServiceImpl(UserRepository userRepository,
                           PasswordEncoder passwordEncoder,
                           EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    @Override
    public User registerUser(User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));

        if (user.getRole() == null) {
            user.setRole(Role.EMPLOYEE);
        }
        
        user.setApproved(false);

        return userRepository.save(user);
    }

    @Override
    public java.util.List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Override
    public User updateUserRole(Long id, Role role) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole(role);
        return userRepository.save(user);
    }

    @Override
    public User approveUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setApproved(true);
        User savedUser = userRepository.save(user);

        // Send welcome email after approval
        try {
            if (user.getEmail() != null && !user.getEmail().isEmpty()) {
                emailService.sendApprovalEmail(user.getEmail());
            }
        } catch (Exception e) {
            System.err.println("Non-blocking error: failed to trigger email service: " + e.getMessage());
        }

        return savedUser;
    }

    @Override
    public void rejectUser(Long id) {
        userRepository.deleteById(id);
    }
}
