package com.fidelity.mts.repositry;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fidelity.mts.entity.Reward;

@Repository
public interface RewardRepository extends JpaRepository<Reward, Long> {

    List<Reward> findByAccountId(Long accountId);

    List<Reward> findByTransactionId(Long transactionId);
}
