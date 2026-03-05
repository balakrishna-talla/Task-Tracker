package com.company.tasktracker.controller;

import com.company.tasktracker.dto.TaskAuditResponse;
import com.company.tasktracker.service.TaskAuditService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskAuditController {

    private final TaskAuditService taskAuditService;

    public TaskAuditController(TaskAuditService taskAuditService) {
        this.taskAuditService = taskAuditService;
    }

    @GetMapping("/{id}/audits")
    public List<TaskAuditResponse> getTaskAudits(@PathVariable Long id) {
        return taskAuditService.getAuditsForTask(id);
    }
}
