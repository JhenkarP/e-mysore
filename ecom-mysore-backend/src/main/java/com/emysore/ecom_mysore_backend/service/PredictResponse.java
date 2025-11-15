package com.emysore.ecom_mysore_backend.service;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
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
    private Double emotionConfidence; // <-- use this as final confidenceScore

    @JsonProperty("suggested_deadline_days")
    private Integer suggestedDeadlineDays;

    @JsonProperty("priority_score")
    private Double priorityScore;

    @JsonProperty("should_escalate")
    private Boolean shouldEscalate;

    @JsonProperty("auto_response")
    private String autoResponse;
}
