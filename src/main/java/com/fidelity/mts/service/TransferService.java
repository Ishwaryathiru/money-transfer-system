package com.fidelity.mts.service;

import com.fidelity.mts.dto.TransferRequest;
import com.fidelity.mts.dto.TransferResponse;
import com.fidelity.mts.entity.Account;
import com.fidelity.mts.entity.TransactionLog;
import com.fidelity.mts.enums.TransactionStatus;
import com.fidelity.mts.exception.AccountNotActiveException;
import com.fidelity.mts.exception.AccountNotFoundException;
import com.fidelity.mts.exception.DuplicateTransferException;
import com.fidelity.mts.exception.InsufficientBalanceException;
import com.fidelity.mts.repositry.AccountRepository;
import com.fidelity.mts.repositry.TransactionLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Transactional
@Service
public class TransferService {

    private final AccountRepository accountRepository;
    private final TransactionLogRepository transactionLogRepository;
    private final RewardService rewardService;

    public TransferService(AccountRepository accountRepository,
                          TransactionLogRepository transactionLogRepository,
                          RewardService rewardService) {
        this.accountRepository = accountRepository;
        this.transactionLogRepository = transactionLogRepository;
        this.rewardService = rewardService;
    }

    public TransferResponse transfer(TransferRequest request) {
        
        // Check for duplicate transfer using idempotency key
        var existingTransfer = transactionLogRepository.findByIdempotencyKey(request.getIdempotencyKey());
        if (existingTransfer.isPresent()) {
            throw new DuplicateTransferException("Transfer with idempotency key already exists: " + request.getIdempotencyKey());
        }

        // Validate transfer
        validateTransfer(request);

        // Execute transfer and log transaction
        return executeTransfer(request);
    }

    public void validateTransfer(TransferRequest request) {
        if (request.getAmount().doubleValue() <= 0) {
            throw new IllegalArgumentException("Invalid amount: Amount must be greater than 0");
        }

        if (request.getFromAccountId().equals(request.getToAccountId())) {
            throw new IllegalArgumentException("Invalid transfer: Source and destination accounts cannot be the same");
        }
    }

    public TransferResponse executeTransfer(TransferRequest request) {
        // Fetch accounts
        Account fromAccount = accountRepository.findById(request.getFromAccountId())
                .orElseThrow(() -> new AccountNotFoundException("Sender account not found with id: " + request.getFromAccountId()));

        Account toAccount = accountRepository.findById(request.getToAccountId())
                .orElseThrow(() -> new AccountNotFoundException("Receiver account not found with id: " + request.getToAccountId()));

        // Validate accounts are active
        if (!fromAccount.isActive()) {
            throw new AccountNotActiveException("Sender account is not active");
        }

        if (!toAccount.isActive()) {
            throw new AccountNotActiveException("Receiver account is not active");
        }

        // Check sufficient balance
        if (fromAccount.getBalance().compareTo(request.getAmount()) < 0) {
            throw new InsufficientBalanceException("Insufficient balance in sender account");
        }

        // Perform debit and credit
        fromAccount.debit(request.getAmount());
        toAccount.credit(request.getAmount());

        // Update last modified timestamp
        fromAccount.setLastUpdated(java.time.LocalDateTime.now());
        toAccount.setLastUpdated(java.time.LocalDateTime.now());

        // Save accounts
        accountRepository.save(fromAccount);
        accountRepository.save(toAccount);

        // Log transaction
        TransactionLog transactionLog = new TransactionLog(
                request.getFromAccountId(),
                request.getToAccountId(),
                request.getAmount(),
                TransactionStatus.SUCCESS,
                request.getIdempotencyKey()
        );
        transactionLogRepository.save(transactionLog);

        // Grant rewards if transaction is eligible
        try {
            rewardService.grantReward(transactionLog);
        } catch (Exception e) {
            // Log reward error but don't fail the transfer
            System.err.println("Error granting rewards: " + e.getMessage());
        }

        // Build response
        TransferResponse response = new TransferResponse();
        response.setTransactionId(transactionLog.getId().toString());
        response.setStatus(TransactionStatus.SUCCESS);
        response.setAmount(request.getAmount());
        response.setMessage("Transfer completed successfully");

        return response;
    }
}