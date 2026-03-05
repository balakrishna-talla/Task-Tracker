package com.company.tasktracker.service;

import com.company.tasktracker.dto.TaskAuditResponse;

import java.util.List;

public interface TaskAuditService {
    List<TaskAuditResponse> getAuditsForTask(Long taskId);
}
