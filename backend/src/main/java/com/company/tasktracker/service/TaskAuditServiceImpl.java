package com.company.tasktracker.service;

import com.company.tasktracker.dto.TaskAuditResponse;
import com.company.tasktracker.repository.TaskAuditRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TaskAuditServiceImpl implements TaskAuditService {

    private final TaskAuditRepository taskAuditRepository;

    public TaskAuditServiceImpl(TaskAuditRepository taskAuditRepository) {
        this.taskAuditRepository = taskAuditRepository;
    }

    @Override
    public List<TaskAuditResponse> getAuditsForTask(Long taskId) {
        return taskAuditRepository.findByTaskIdOrderByChangedAtDesc(taskId)
                .stream()
                .map(TaskAuditResponse::fromEntity)
                .toList();
    }
}
