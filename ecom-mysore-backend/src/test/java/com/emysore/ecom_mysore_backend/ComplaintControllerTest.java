package com.emysore.ecom_mysore_backend;

import com.emysore.ecom_mysore_backend.controller.ComplaintController;
import com.emysore.ecom_mysore_backend.model.Complaint;
import com.emysore.ecom_mysore_backend.service.ComplaintService;
import com.emysore.ecom_mysore_backend.service.FileStorageService;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ComplaintController.class)
class ComplaintControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ComplaintService complaintService;

    @MockBean
    private FileStorageService fileStorageService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void testRegisterComplaint() throws Exception {
        Complaint complaint = new Complaint();
        complaint.setId(1L);
        complaint.setTitle("Garbage issue");
        complaint.setDescription("Garbage not collected in area");
        complaint.setLocation("Mysore");

        Mockito.when(complaintService.createComplaint(any(Complaint.class)))
                .thenReturn(complaint);

        mockMvc.perform(post("/api/complaints")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(complaint)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Garbage issue"));
    }

    @Test
    void testRegisterComplaintWithImage() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "image", "test.jpg", MediaType.IMAGE_JPEG_VALUE, "fake image bytes".getBytes());

        Complaint complaint = new Complaint();
        complaint.setId(2L);
        complaint.setTitle("Road Damage");
        complaint.setImageUrl("https://cdn.com/road.jpg");

        Mockito.when(fileStorageService.uploadFile(any())).thenReturn("https://cdn.com/road.jpg");
        Mockito.when(complaintService.createComplaint(any(Complaint.class))).thenReturn(complaint);

        mockMvc.perform(multipart("/api/complaints/with-image")
                .file(file)
                .param("title", "Road Damage")
                .param("description", "Huge potholes")
                .param("location", "Mysore Road")
                .param("category", "Road")
                .param("userId", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Road Damage"))
                .andExpect(jsonPath("$.imageUrl").value("https://cdn.com/road.jpg"));
    }

    @Test
    void testGetAllComplaints() throws Exception {
        Complaint c1 = new Complaint();
        c1.setId(1L);
        c1.setTitle("Issue 1");

        Complaint c2 = new Complaint();
        c2.setId(2L);
        c2.setTitle("Issue 2");

        List<Complaint> complaints = Arrays.asList(c1, c2);

        Mockito.when(complaintService.getAllComplaints()).thenReturn(complaints);

        mockMvc.perform(get("/api/complaints"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    void testGetComplaintById() throws Exception {
        Complaint complaint = new Complaint();
        complaint.setId(1L);
        complaint.setTitle("Water supply issue");

        Mockito.when(complaintService.getComplaintById(1L)).thenReturn(complaint);

        mockMvc.perform(get("/api/complaints/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Water supply issue"));
    }

    @Test
    void testToggleEscalation() throws Exception {
        Complaint complaint = new Complaint();
        complaint.setId(1L);
        complaint.setEscalated(true);

        Mockito.when(complaintService.toggleEscalation(1L)).thenReturn(complaint);

        mockMvc.perform(patch("/api/complaints/1/toggle-escalation"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.escalated").value(true));
    }

    @Test
    void testUpdateStatus() throws Exception {
        ComplaintController.StatusUpdateRequest request = new ComplaintController.StatusUpdateRequest();
        request.setStatus("Resolved");
        request.setRemarks("Fixed by authority");

        Complaint updated = new Complaint();
        updated.setId(1L);
        updated.setStatus("Resolved");

        Mockito.when(complaintService.updateComplaintStatus(eq(1L), eq("Resolved"), eq("Fixed by authority")))
                .thenReturn(updated);

        mockMvc.perform(patch("/api/complaints/1/status")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Resolved"));
    }

    @Test
    void testDeleteAllComplaints() throws Exception {
        mockMvc.perform(delete("/api/complaints/delete-all"))
                .andExpect(status().isOk())
                .andExpect(content().string("All complaints have been deleted successfully."));
    }
}
