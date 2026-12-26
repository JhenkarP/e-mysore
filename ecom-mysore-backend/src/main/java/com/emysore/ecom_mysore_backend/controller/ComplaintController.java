package com.emysore.ecom_mysore_backend.controller;

import com.emysore.ecom_mysore_backend.model.Complaint;
import com.emysore.ecom_mysore_backend.service.ComplaintService;
import com.emysore.ecom_mysore_backend.service.FileStorageService;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/complaints")
@CrossOrigin(origins = "*")
public class ComplaintController {

    @Autowired
    private ComplaintService complaintService;

    @Autowired
    private FileStorageService fileStorageService;

    @PostMapping
    public Complaint registerComplaint(@RequestBody Complaint complaint) {
        return complaintService.createComplaint(complaint);
    }

    @PostMapping("/with-image")
    public Complaint registerComplaintWithImage(
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("location") String location,
            @RequestParam("category") String category,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @RequestParam(value = "userId", required = false) Long userId) throws IOException {

        Complaint complaint = new Complaint();
        complaint.setTitle(title);
        complaint.setDescription(description);
        complaint.setLocation(location);
        complaint.setCategory(category);
        complaint.setUserId(userId);

        if (image != null && !image.isEmpty()) {
            String imageUrl = fileStorageService.uploadFile(image);
            complaint.setImageUrl(imageUrl);
        }

        return complaintService.createComplaint(complaint);
    }

    @GetMapping
    public List<Complaint> getAllComplaints() {
        return complaintService.getAllComplaints();
    }

    @PatchMapping("/{id}/toggle-escalation")
    public Complaint toggleEscalation(@PathVariable Long id) {
        return complaintService.toggleEscalation(id);
    }

    @GetMapping("/{id}")
    public Complaint getComplaintById(@PathVariable Long id) {
        return complaintService.getComplaintById(id);
    }

    @PatchMapping("/{id}/status")
    public Complaint updateStatus(
            @PathVariable Long id,
            @RequestBody StatusUpdateRequest body) {

        String status = body.getStatus();
        if ("New".equalsIgnoreCase(status)) {
            status = Complaint.Status.PENDING;
        }

        return complaintService.updateComplaintStatus(id, status, body.getRemarks());
    }

    @DeleteMapping("/delete-all")
    public String deleteAllComplaints() {
        complaintService.deleteAllComplaints();
        return "All complaints have been deleted successfully.";
    }

    @Data
    public static class StatusUpdateRequest {
        private String status;
        private String remarks;
    }

}
