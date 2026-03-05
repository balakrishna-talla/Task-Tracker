package com.company.tasktracker.controller;

import com.company.tasktracker.dto.TaskRequest;
import com.company.tasktracker.dto.TaskResponse;
import com.company.tasktracker.dto.TaskStatusUpdateRequest;
import com.company.tasktracker.entity.TaskStatus;
import com.company.tasktracker.service.TaskService;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public TaskResponse create(@RequestBody TaskRequest request) {
        return taskService.createTask(request);
    }

    // ✅ PAGINATION + FILTERING
    // Examples:
    // /api/tasks?page=0&size=10
    // /api/tasks?page=0&size=10&status=DONE
    // /api/tasks?page=0&size=10&departmentId=2
    // /api/tasks?page=0&size=10&assignedToId=9
    @GetMapping
    public Page<TaskResponse> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long assignedToId
    ) {
        return taskService.getAllTasks(page, size, status, departmentId, assignedToId);
    }

    @GetMapping("/{id}")
    public TaskResponse getById(@PathVariable Long id) {
        return taskService.getTaskById(id);
    }

    @PutMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('HR')")
    public TaskResponse update(@PathVariable Long id, @RequestBody TaskRequest request) {
        return taskService.updateTask(id, request);
    }

    @PatchMapping("/{id}/status")
    public TaskResponse updateStatus(@PathVariable Long id, @RequestBody TaskStatusUpdateRequest request) {
        TaskStatus status = TaskStatus.valueOf(request.getStatus());
        return taskService.updateTaskStatus(id, status);
    }

    @DeleteMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('HR')")
    public String delete(@PathVariable Long id) {
        taskService.deleteTask(id);
        return "Task deleted successfully";
    }
}
