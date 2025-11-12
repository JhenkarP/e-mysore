package com.emysore.ecom_mysore_backend.service;

import com.emysore.ecom_mysore_backend.model.Complaint;
import com.emysore.ecom_mysore_backend.repository.ComplaintRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ComplaintService {

    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private AIService aiService;

    public Complaint createComplaint(Complaint complaint) {
        String text = (complaint.getTitle() != null ? complaint.getTitle() + ". " : "")
                + (complaint.getDescription() != null ? complaint.getDescription() + ". " : "")
                + (complaint.getLocation() != null ? "Location: " + complaint.getLocation() : "");

        PredictResponse ai = aiService.predict(text);

        complaint.setCategory(ai.getPredictedCategory());
        complaint.setUrgency(ai.getUrgency());
        complaint.setSentiment(ai.getSentiment());
        complaint.setConfidenceScore(ai.getConfidenceScore());
        complaint.setPriorityScore(ai.getPriorityScore());
        complaint.setShouldEscalate(ai.getShouldEscalate());
        complaint.setAutoResponse(ai.getAutoResponse());
        complaint.setRemarks(ai.getAutoResponse());

        System.out.println("🧠 AI Prediction:");
        System.out.println("Category: " + ai.getPredictedCategory());
        System.out.println("Urgency: " + ai.getUrgency());
        System.out.println("Sentiment: " + ai.getSentiment());
        System.out.println("Priority Score: " + ai.getPriorityScore());
        System.out.println("Escalate: " + ai.getShouldEscalate());
        System.out.println("Response: " + ai.getAutoResponse());

        if (ai.getSuggestedDeadlineDays() != null) {
            complaint.setDeadline(java.time.LocalDateTime.now().plusDays(ai.getSuggestedDeadlineDays()));
        }

        if (complaint.getStatus() == null) {
            complaint.setStatus("Pending");
        }

        // Check for repeated complaints (same category + location)
        long repeatCount = complaintRepository.countByCategoryAndLocation(
                complaint.getCategory(), complaint.getLocation());

        if (repeatCount >= 3 || Boolean.TRUE.equals(complaint.getShouldEscalate())) {
            complaint.setEscalated(true);
            complaint.setRemarks(complaint.getRemarks() + " [Auto-escalated due to emotion or repetition]");
        }

        return complaintRepository.save(complaint);
    }

    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAll();
    }

    public Complaint getComplaintById(Long id) {
        return complaintRepository.findById(id).orElse(null);
    }
}
