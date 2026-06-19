package com.fidelity.mts.dto;

import java.math.BigDecimal;

import com.fidelity.mts.enums.TransactionStatus;

public class TransferResponse {

    private String transactionId;
    private TransactionStatus status;
    private BigDecimal amount;
    private String message;

    // getters and setters

    public String getTransactionId() {
        return transactionId;
    }

    public void setTransactionId(String transactionId) {
        this.transactionId = transactionId;
    }

    public TransactionStatus getStatus() {
        return status;
    }

    public void setStatus(TransactionStatus status) {
        this.status = status;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}