package com.company.tasktracker.service;

import com.company.tasktracker.dto.TaskRequest;
import com.company.tasktracker.dto.TaskResponse;
import com.company.tasktracker.entity.TaskStatus;
import org.springframework.data.domain.Page;

public interface TaskService {
    TaskResponse createTask(TaskRequest request);

    Page<TaskResponse> getAllTasks(int page, int size, String status, Long departmentId, Long assignedToId);

    TaskResponse getTaskById(Long id);
    TaskResponse updateTask(Long id, TaskRequest request);
    TaskResponse updateTaskStatus(Long id, TaskStatus status);
    void deleteTask(Long id);
}
