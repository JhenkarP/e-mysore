package com.emysore.ecom_mysore_backend.service;

import com.fasterxml.jackson.annotation.JsonProperty;

public class PredictResponse {

    @JsonProperty("predicted_category")
    private String predictedCategory;

    @JsonProperty("category_confidence")
    private Double categoryConfidence;

    @JsonProperty("sentiment")
    private String sentiment;

    @JsonProperty("urgency")
    private String urgency;

    @JsonProperty("urgency_confidence")
    private Double urgencyConfidence;

    @JsonProperty("emotion_confidence")
    private Double emotionConfidence;

    @JsonProperty("confidence_score")
    private Double confidenceScore;

    @JsonProperty("suggested_deadline_days")
    private Integer suggestedDeadlineDays;

    @JsonProperty("priority_score")
    private Double priorityScore;

    @JsonProperty("should_escalate")
    private Boolean shouldEscalate;

    @JsonProperty("auto_response")
    private String autoResponse;

    // Getters & Setters
    public String getPredictedCategory() {
        return predictedCategory;
    }

    public void setPredictedCategory(String predictedCategory) {
        this.predictedCategory = predictedCategory;
    }

    public Double getCategoryConfidence() {
        return categoryConfidence;
    }

    public void setCategoryConfidence(Double categoryConfidence) {
        this.categoryConfidence = categoryConfidence;
    }

    public String getSentiment() {
        return sentiment;
    }

    public void setSentiment(String sentiment) {
        this.sentiment = sentiment;
    }

    public String getUrgency() {
        return urgency;
    }

    public void setUrgency(String urgency) {
        this.urgency = urgency;
    }

    public Double getUrgencyConfidence() {
        return urgencyConfidence;
    }

    public void setUrgencyConfidence(Double urgencyConfidence) {
        this.urgencyConfidence = urgencyConfidence;
    }

    public Double getEmotionConfidence() {
        return emotionConfidence;
    }

    public void setEmotionConfidence(Double emotionConfidence) {
        this.emotionConfidence = emotionConfidence;
    }

    public Double getConfidenceScore() {
        return confidenceScore;
    }

    public void setConfidenceScore(Double confidenceScore) {
        this.confidenceScore = confidenceScore;
    }

    public Integer getSuggestedDeadlineDays() {
        return suggestedDeadlineDays;
    }

    public void setSuggestedDeadlineDays(Integer suggestedDeadlineDays) {
        this.suggestedDeadlineDays = suggestedDeadlineDays;
    }

    public Double getPriorityScore() {
        return priorityScore;
    }

    public void setPriorityScore(Double priorityScore) {
        this.priorityScore = priorityScore;
    }

    public Boolean getShouldEscalate() {
        return shouldEscalate;
    }

    public void setShouldEscalate(Boolean shouldEscalate) {
        this.shouldEscalate = shouldEscalate;
    }

    public String getAutoResponse() {
        return autoResponse;
    }

    public void setAutoResponse(String autoResponse) {
        this.autoResponse = autoResponse;
    }
}
