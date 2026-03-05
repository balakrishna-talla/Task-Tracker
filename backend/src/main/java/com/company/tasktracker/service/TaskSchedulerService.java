package com.company.tasktracker.service;

import com.company.tasktracker.entity.Task;
import com.company.tasktracker.entity.TaskStatus;
import com.company.tasktracker.repository.TaskRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TaskSchedulerService {

    private final TaskRepository taskRepository;

    public TaskSchedulerService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    // Check every 60 seconds
    @Scheduled(fixedRate = 60000)
    public void updateOverdueTasks() {
        System.out.println("Running scheduled task to check for overdue tasks...");
        LocalDateTime now = LocalDateTime.now();

        // Find all tasks that are currently IN_PROGRESS
        List<Task> inProgressTasks = taskRepository.findAll().stream()
                .filter(task -> task.getStatus() == TaskStatus.IN_PROGRESS)
                .filter(task -> task.getDueDate() != null && task.getDueDate().isBefore(now))
                .toList();

        if (!inProgressTasks.isEmpty()) {
            for (Task task : inProgressTasks) {
                task.setStatus(TaskStatus.PENDING);
                System.out.println("Marking Task ID: " + task.getId() + " as PENDING (Deadline missed)");
            }
            taskRepository.saveAll(inProgressTasks);
        }
    }
}
