package com.emysore.ecom_mysore_backend.model;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "complaints")
public class Complaint {

    public static class Status {
        public static final String PENDING = "PENDING";
        public static final String OPEN = "OPEN";
        public static final String IN_PROGRESS = "IN_PROGRESS";
        public static final String RESOLVED = "RESOLVED";
        public static final String CLOSED = "CLOSED";

        public static boolean isValid(String s) {
            if (s == null)
                return false;

            String normalized = s.trim().toUpperCase();

            return normalized.equals(PENDING) ||
                    normalized.equals(OPEN) ||
                    normalized.equals(IN_PROGRESS) ||
                    normalized.equals(RESOLVED) ||
                    normalized.equals(CLOSED);
        }
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String category;

    private String status = Status.PENDING;

    private String urgency = "Standard";
    private String location;
    private String imageUrl;

    @Column(columnDefinition = "TEXT")
    private String assignedDept;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    private LocalDateTime deadline;

    private Long userId;
    private boolean escalated = false;

    @Column(columnDefinition = "TEXT")
    private String sentiment;

    private Double confidenceScore;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    private Double priorityScore;
    private Boolean shouldEscalate;

    @Column(columnDefinition = "TEXT")
    private String autoResponse;

    @Column(columnDefinition = "TEXT")
    private String authorityPath;
}
