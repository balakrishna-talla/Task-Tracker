package com.company.tasktracker.repository;

import com.company.tasktracker.entity.TaskAudit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskAuditRepository extends JpaRepository<TaskAudit, Long> {

    List<TaskAudit> findByTaskIdOrderByChangedAtDesc(Long taskId);
}
