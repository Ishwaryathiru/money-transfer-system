package com.fidelity.mts.dto;

import java.time.LocalDateTime;

public class RewardResponse {

    private Long rewardId;
    private Long transactionId;
    private Long accountId;
    private Long pointsEarned;
    private String description;
    private LocalDateTime createdOn;

    public RewardResponse() {
    }

    public RewardResponse(Long rewardId, Long transactionId, Long accountId, 
                        Long pointsEarned, String description, LocalDateTime createdOn) {
        this.rewardId = rewardId;
        this.transactionId = transactionId;
        this.accountId = accountId;
        this.pointsEarned = pointsEarned;
        this.description = description;
        this.createdOn = createdOn;
    }

    // Getters and Setters
    public Long getRewardId() {
        return rewardId;
    }

    public void setRewardId(Long rewardId) {
        this.rewardId = rewardId;
    }

    public Long getTransactionId() {
        return transactionId;
    }

    public void setTransactionId(Long transactionId) {
        this.transactionId = transactionId;
    }

    public Long getAccountId() {
        return accountId;
    }

    public void setAccountId(Long accountId) {
        this.accountId = accountId;
    }

    public Long getPointsEarned() {
        return pointsEarned;
    }

    public void setPointsEarned(Long pointsEarned) {
        this.pointsEarned = pointsEarned;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getCreatedOn() {
        return createdOn;
    }

    public void setCreatedOn(LocalDateTime createdOn) {
        this.createdOn = createdOn;
    }
}
