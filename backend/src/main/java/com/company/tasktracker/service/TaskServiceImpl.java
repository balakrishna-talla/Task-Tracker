package com.company.tasktracker.service;

import com.company.tasktracker.dto.TaskRequest;
import com.company.tasktracker.dto.TaskResponse;
import com.company.tasktracker.entity.Department;
import com.company.tasktracker.entity.Task;
import com.company.tasktracker.entity.TaskStatus;
import com.company.tasktracker.entity.User;
import com.company.tasktracker.repository.DepartmentRepository;
import com.company.tasktracker.repository.TaskRepository;
import com.company.tasktracker.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import com.company.tasktracker.entity.Role;

@Service
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;

    public TaskServiceImpl(TaskRepository taskRepository,
                           DepartmentRepository departmentRepository,
                           UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
    }

    @Override
    public TaskResponse createTask(TaskRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User currentUser = (User) auth.getPrincipal();

        if (currentUser.getRole() != com.company.tasktracker.entity.Role.HR) {
            throw new RuntimeException("Unauthorized: Only HR can create and assign tasks.");
        }

        Task task = new Task();
        task.setCreatedBy(currentUser);
        applyRequestToTask(task, request);
        Task saved = taskRepository.save(task);
        return TaskResponse.fromEntity(saved);
    }

    @Override
    public Page<TaskResponse> getAllTasks(int page, int size, String status, Long departmentId, Long assignedToId) {
        PageRequest pageable = PageRequest.of(page, size);

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User currentUser = (User) auth.getPrincipal();

        if (currentUser.getRole() == Role.ADMIN) {
            throw new RuntimeException("Unauthorized: Admins cannot access tasks.");
        }

        Long filterAssignedToId = assignedToId;
        if (currentUser.getRole() == Role.EMPLOYEE) {
            filterAssignedToId = currentUser.getId(); // Employees can ONLY see their own tasks
        }
        final Long finalAssignedToId = filterAssignedToId;

        Specification<Task> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (status != null && !status.isBlank()) {
                TaskStatus s = TaskStatus.valueOf(status);
                predicates.add(cb.equal(root.get("status"), s));
            }

            if (departmentId != null) {
                predicates.add(cb.equal(root.get("department").get("id"), departmentId));
            }

            if (finalAssignedToId != null) {
                predicates.add(cb.equal(root.get("assignedTo").get("id"), finalAssignedToId));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return taskRepository.findAll(spec, pageable).map(TaskResponse::fromEntity);
    }

    @Override
    public TaskResponse getTaskById(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        return TaskResponse.fromEntity(task);
    }

    @Override
    public TaskResponse updateTask(Long id, TaskRequest request) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        applyRequestToTask(task, request);
        Task saved = taskRepository.save(task);
        return TaskResponse.fromEntity(saved);
    }

    @Override
    public TaskResponse updateTaskStatus(Long id, TaskStatus status) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User currentUser = (User) auth.getPrincipal();

        if (currentUser.getRole() != Role.EMPLOYEE) {
            throw new RuntimeException("Unauthorized modification: Only an Employee can update task status.");
        }
        
        if (task.getAssignedTo() == null || !task.getAssignedTo().getId().equals(currentUser.getId())) {
            throw new RuntimeException("Unauthorized modification: You can only edit your own tasks.");
        }

        task.setStatus(status);
        Task saved = taskRepository.save(task);
        return TaskResponse.fromEntity(saved);
    }

    @Override
    public void deleteTask(Long id) {
        if (!taskRepository.existsById(id)) {
            throw new RuntimeException("Task not found");
        }
        taskRepository.deleteById(id);
    }

    private void applyRequestToTask(Task task, TaskRequest request) {
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            task.setStatus(TaskStatus.valueOf(request.getStatus()));
        } else if (task.getStatus() == null) {
            task.setStatus(TaskStatus.IN_PROGRESS);
        }

        task.setDueDate(request.getDueDate());

        if (request.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new RuntimeException("Department not found"));
            task.setDepartment(dept);
        }

        if (request.getAssignedToId() != null) {
            User user = userRepository.findById(request.getAssignedToId())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            task.setAssignedTo(user);
        }
    }
}
