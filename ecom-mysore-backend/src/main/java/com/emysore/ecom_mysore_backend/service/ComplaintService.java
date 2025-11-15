package com.emysore.ecom_mysore_backend.service;

import com.emysore.ecom_mysore_backend.model.Complaint;
import com.emysore.ecom_mysore_backend.repository.ComplaintRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ComplaintService {

    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private AIService aiService;

    @Autowired
    private AuthorityMapper authorityMapper;

    public Complaint createComplaint(Complaint complaint) {

        String text = (complaint.getTitle() != null ? complaint.getTitle() + ". " : "")
                + (complaint.getDescription() != null ? complaint.getDescription() + ". " : "")
                + (complaint.getLocation() != null ? "Location: " + complaint.getLocation() : "");

        PredictResponse ai = aiService.predict(text);

        complaint.setCategory(ai.getPredictedCategory());
        complaint.setUrgency(ai.getUrgency());
        complaint.setSentiment(ai.getSentiment());
        complaint.setConfidenceScore(ai.getEmotionConfidence());
        complaint.setPriorityScore(ai.getPriorityScore());
        complaint.setShouldEscalate(ai.getShouldEscalate());
        complaint.setAutoResponse(ai.getAutoResponse());
        complaint.setRemarks(ai.getAutoResponse());

        if (ai.getSuggestedDeadlineDays() != null) {
            complaint.setDeadline(LocalDateTime.now().plusDays(ai.getSuggestedDeadlineDays()));
        }

        if (complaint.getStatus() == null) {
            complaint.setStatus(Complaint.Status.PENDING);
        }

        long repeatCount = complaintRepository.countByCategoryAndLocation(
                complaint.getCategory(), complaint.getLocation());

        if (repeatCount >= 3 || Boolean.TRUE.equals(complaint.getShouldEscalate())) {
            complaint.setEscalated(true);
            complaint.setRemarks(
                    complaint.getRemarks() + " [Auto-escalated due to emotion or repetition]");
        }

        String path = authorityMapper.buildAuthorityPath(
                complaint.getCategory(),
                complaint.isEscalated());
        complaint.setAuthorityPath(path);

        return complaintRepository.save(complaint);
    }

    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAll();
    }

    public Complaint toggleEscalation(Long id) {
        Complaint c = getComplaintById(id);

        // Flip the flag
        c.setEscalated(!c.isEscalated());

        // Recompute authority path
        c.setAuthorityPath(
                authorityMapper.buildAuthorityPath(
                        c.getCategory(),
                        c.isEscalated()));

        return complaintRepository.save(c);
    }

    public Complaint getComplaintById(Long id) {
        return complaintRepository.findById(id).orElse(null);
    }

    public Complaint updateComplaintStatus(Long id, String status, String remarks) {

        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        String normalized = status.trim().toUpperCase();

        switch (normalized) {
            case "NEW":
                normalized = Complaint.Status.PENDING;
                break;
            case "IN_PROGRESS":
                normalized = Complaint.Status.IN_PROGRESS;
                break;
            case "RESOLVED":
                normalized = Complaint.Status.RESOLVED;
                break;
            case "CLOSED":
                normalized = Complaint.Status.CLOSED;
                break;
            case "OPEN":
                normalized = Complaint.Status.OPEN;
                break;
        }

        if (!Complaint.Status.isValid(normalized)) {
            throw new IllegalArgumentException("Invalid status: " + normalized);
        }

        complaint.setStatus(normalized);
        complaint.setRemarks(remarks);
        complaint.setUpdatedAt(LocalDateTime.now());

        return complaintRepository.save(complaint);
    }

    public void deleteAllComplaints() {
        complaintRepository.deleteAll();
    }
}
