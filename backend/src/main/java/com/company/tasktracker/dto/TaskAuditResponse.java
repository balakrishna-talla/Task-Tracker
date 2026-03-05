package com.company.tasktracker.dto;

import com.company.tasktracker.entity.TaskAudit;

import java.time.LocalDateTime;

public class TaskAuditResponse {

    private Long id;
    private Long taskId;
    private Long changedByUserId;
    private String changedByName;

    private String oldStatus;
    private String newStatus;
    private LocalDateTime changedAt;

    public static TaskAuditResponse fromEntity(TaskAudit audit) {
        TaskAuditResponse res = new TaskAuditResponse();
        res.setId(audit.getId());
        res.setTaskId(audit.getTask().getId());
        res.setChangedByUserId(audit.getChangedBy().getId());
        res.setChangedByName(audit.getChangedBy().getName());
        res.setOldStatus(audit.getOldStatus().name());
        res.setNewStatus(audit.getNewStatus().name());
        res.setChangedAt(audit.getChangedAt());
        return res;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getTaskId() { return taskId; }
    public void setTaskId(Long taskId) { this.taskId = taskId; }

    public Long getChangedByUserId() { return changedByUserId; }
    public void setChangedByUserId(Long changedByUserId) { this.changedByUserId = changedByUserId; }

    public String getChangedByName() { return changedByName; }
    public void setChangedByName(String changedByName) { this.changedByName = changedByName; }

    public String getOldStatus() { return oldStatus; }
    public void setOldStatus(String oldStatus) { this.oldStatus = oldStatus; }

    public String getNewStatus() { return newStatus; }
    public void setNewStatus(String newStatus) { this.newStatus = newStatus; }

    public LocalDateTime getChangedAt() { return changedAt; }
    public void setChangedAt(LocalDateTime changedAt) { this.changedAt = changedAt; }
}
