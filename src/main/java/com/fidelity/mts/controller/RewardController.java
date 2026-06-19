package com.fidelity.mts.controller;

import java.util.List;

import com.fidelity.mts.dto.RewardResponse;
import com.fidelity.mts.service.RewardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/rewards")
public class RewardController {

    private final RewardService rewardService;

    public RewardController(RewardService rewardService) {
        this.rewardService = rewardService;
    }

    /**
     * Get reward history for a specific account
     * GET /api/v1/rewards/{accountId}/history
     */
    @GetMapping("/{accountId}/history")
    public ResponseEntity<List<RewardResponse>> getRewardHistory(@PathVariable Long accountId) {
        return ResponseEntity.ok(rewardService.getAccountRewardHistory(accountId));
    }

    /**
     * Get total reward points for a specific account
     * GET /api/v1/rewards/{accountId}/total
     */
    @GetMapping("/{accountId}/total")
    public ResponseEntity<Long> getTotalRewardPoints(@PathVariable Long accountId) {
        return ResponseEntity.ok(rewardService.getTotalRewardPoints(accountId));
    }
}
