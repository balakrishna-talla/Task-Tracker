package com.company.tasktracker.service;

import com.company.tasktracker.entity.User;

import java.util.List;

public interface UserService {
    User registerUser(User user);
    List<User> getAllUsers();
    User updateUserRole(Long id, com.company.tasktracker.entity.Role role);
    User approveUser(Long id);
    void rejectUser(Long id);
}
