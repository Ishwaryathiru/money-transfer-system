package com.fidelity.mts.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

import com.fidelity.mts.dto.RewardResponse;
import com.fidelity.mts.entity.Account;
import com.fidelity.mts.entity.Reward;
import com.fidelity.mts.entity.TransactionLog;
import com.fidelity.mts.enums.TransactionStatus;
import com.fidelity.mts.repositry.AccountRepository;
import com.fidelity.mts.repositry.RewardRepository;
import org.springframework.stereotype.Service;

@Service
public class RewardService {

    private static final BigDecimal REWARD_THRESHOLD = new BigDecimal("100");
    private static final BigDecimal POINTS_DIVISOR = new BigDecimal("100");

    private final RewardRepository rewardRepository;
    private final AccountRepository accountRepository;

    public RewardService(RewardRepository rewardRepository, AccountRepository accountRepository) {
        this.rewardRepository = rewardRepository;
        this.accountRepository = accountRepository;
    }

    /**
     * Checks if a transaction is eligible for rewards
     * 
     * Eligibility Criteria:
     * 1. Transaction status is SUCCESS
     * 2. Transaction amount is greater than 100
     * 3. Sender and receiver are different users
     * 4. Transaction is not self-transfer
     */
    public boolean isEligibleForReward(TransactionLog transaction) {
        // Condition 1: Transaction status must be SUCCESS
        if (transaction.getStatus() != TransactionStatus.SUCCESS) {
            return false;
        }

        // Condition 2: Amount must be greater than 100
        if (transaction.getAmount().compareTo(REWARD_THRESHOLD) <= 0) {
            return false;
        }

        // Condition 3 & 4: Sender and receiver must be different (prevents self-transfer)
        if (transaction.getFromAccountId().equals(transaction.getToAccountId())) {
            return false;
        }

        return true;
    }

    /**
     * Calculate reward points based on transaction amount
     * 
     * Calculation Logic:
     * - 1 reward point per 100 transferred
     * - Points are rounded down
     * - Example: 250 → 2 points, 99 → 0 points
     */
    public Long calculateRewardPoints(BigDecimal amount) {
        // Divide amount by 100 and round down (integer division)
        return amount.divide(POINTS_DIVISOR).longValue();
    }

    /**
     * Grant rewards to the sender for an eligible transaction
     */
    public Reward grantReward(TransactionLog transaction) {
        if (!isEligibleForReward(transaction)) {
            return null;
        }

        // Calculate points
        Long points = calculateRewardPoints(transaction.getAmount());

        if (points <= 0) {
            return null;
        }

        // Create and save reward
        String description = String.format("Reward for transfer of %.2f to account %d", 
                                          transaction.getAmount(), 
                                          transaction.getToAccountId());
        
        Reward reward = new Reward(
                transaction.getId(),
                transaction.getFromAccountId(),
                points,
                description
        );

        reward = rewardRepository.save(reward);

        // Update account reward points
        Account sender = accountRepository.findById(transaction.getFromAccountId())
                .orElseThrow(() -> new RuntimeException("Account not found"));
        
        sender.addRewardPoints(points);
        accountRepository.save(sender);

        return reward;
    }

    /**
     * Get reward history for an account
     */
    public List<RewardResponse> getAccountRewardHistory(Long accountId) {
        List<Reward> rewards = rewardRepository.findByAccountId(accountId);
        
        return rewards.stream()
                .map(this::convertToRewardResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get total reward points for an account
     */
    public Long getTotalRewardPoints(Long accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        
        return account.getRewardPoints();
    }

    /**
     * Convert Reward entity to RewardResponse DTO
     */
    private RewardResponse convertToRewardResponse(Reward reward) {
        return new RewardResponse(
                reward.getId(),
                reward.getTransactionId(),
                reward.getAccountId(),
                reward.getPointsEarned(),
                reward.getDescription(),
                reward.getCreatedOn()
        );
    }
}
