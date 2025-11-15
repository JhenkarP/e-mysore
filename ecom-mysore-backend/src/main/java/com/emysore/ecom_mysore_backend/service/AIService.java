package com.emysore.ecom_mysore_backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Service
public class AIService {

    private final RestTemplate restTemplate;
    private final String aiUrl;

    public AIService(@Value("${ai.service.url}") String aiUrl) {
        this.restTemplate = new RestTemplate();
        this.aiUrl = aiUrl.endsWith("/predict") ? aiUrl : aiUrl + "/predict";
    }

    public PredictResponse predict(String text) {
        Map<String, String> requestBody = new HashMap<>();
        requestBody.put("text", text);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, String>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<PredictResponse> response = restTemplate.postForEntity(aiUrl, entity, PredictResponse.class);

            return response.getBody();

        } catch (Exception e) {
            System.err.println("AI Service Error: " + e.getMessage());

            // SAFE FALLBACK
            PredictResponse fallback = new PredictResponse();
            fallback.setPredictedCategory("General");
            fallback.setUrgency("Standard");
            fallback.setSentiment("neutral");
            fallback.setEmotionConfidence(0.0); // FIXED
            fallback.setSuggestedDeadlineDays(7);
            fallback.setPriorityScore(0.3);
            fallback.setShouldEscalate(false);
            fallback.setAutoResponse("Your complaint has been recorded.");

            return fallback;
        }
    }
}
