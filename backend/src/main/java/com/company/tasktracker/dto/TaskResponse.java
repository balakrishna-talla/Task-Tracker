package com.company.tasktracker.dto;

import com.company.tasktracker.entity.Task;

import java.time.LocalDateTime;

public class TaskResponse {
    private Long id;
    private String title;
    private String description;
    private String status;
    private LocalDateTime dueDate;

    private Long departmentId;
    private String departmentName;

    private Long assignedToId;
    private String assignedToName;

    private Long createdById;
    private String createdByName;

    public static TaskResponse fromEntity(Task task) {
        TaskResponse res = new TaskResponse();
        res.setId(task.getId());
        res.setTitle(task.getTitle());
        res.setDescription(task.getDescription());
        res.setStatus(task.getStatus() != null ? task.getStatus().name() : null);
        res.setDueDate(task.getDueDate());

        if (task.getDepartment() != null) {
            res.setDepartmentId(task.getDepartment().getId());
            res.setDepartmentName(task.getDepartment().getName());
        }
        if (task.getAssignedTo() != null) {
            res.setAssignedToId(task.getAssignedTo().getId());
            res.setAssignedToName(task.getAssignedTo().getName());
        }
        if (task.getCreatedBy() != null) {
            res.setCreatedById(task.getCreatedBy().getId());
            res.setCreatedByName(task.getCreatedBy().getName());
        }
        return res;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getDueDate() { return dueDate; }
    public void setDueDate(LocalDateTime dueDate) { this.dueDate = dueDate; }

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public Long getAssignedToId() { return assignedToId; }
    public void setAssignedToId(Long assignedToId) { this.assignedToId = assignedToId; }

    public String getAssignedToName() { return assignedToName; }
    public void setAssignedToName(String assignedToName) { this.assignedToName = assignedToName; }

    public Long getCreatedById() { return createdById; }
    public void setCreatedById(Long createdById) { this.createdById = createdById; }

    public String getCreatedByName() { return createdByName; }
    public void setCreatedByName(String createdByName) { this.createdByName = createdByName; }
}
