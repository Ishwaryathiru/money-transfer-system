package com.fidelity.mts.repositry;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fidelity.mts.entity.TransactionLog;

@Repository
public interface TransactionLogRepository extends JpaRepository<TransactionLog, Long> {

    List<TransactionLog> findByFromAccountIdOrToAccountId(Long fromAccountId, Long toAccountId);

    Optional<TransactionLog> findByIdempotencyKey(String idempotencyKey);
}
