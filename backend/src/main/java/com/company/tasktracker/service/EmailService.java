package com.company.tasktracker.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender emailSender;

    public void sendApprovalEmail(String toAddress) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("tasktracker.noreply@example.com"); // Ideally matches application.properties username
            message.setTo(toAddress);
            message.setSubject("Task Tracker - Profile Approved");
            message.setText("Congratulations! Your profile has been successfully created and approved in the Task Tracker platform.");
            
            emailSender.send(message);
            System.out.println("Email successfully sent to " + toAddress);
        } catch (Exception e) {
            System.err.println("Failed to send email to " + toAddress + ": " + e.getMessage());
        }
    }
}
