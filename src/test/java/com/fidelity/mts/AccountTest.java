package com.fidelity.mts;

import static org.junit.jupiter.api.Assertions.*;

import java.math.BigDecimal;

import org.junit.jupiter.api.Test;

import com.fidelity.mts.entity.Account;
import com.fidelity.mts.enums.AccountStatus;
import com.fidelity.mts.exception.InsufficientBalanceException;

public class AccountTest {

    @Test
    void testDebit_Success() {

        Account acc = new Account();
        acc.setBalance(new BigDecimal("1000"));

        acc.debit(new BigDecimal("200"));

        assertEquals(new BigDecimal("800"), acc.getBalance());
    }

    @Test
    void testDebit_InsufficientBalance() {

        Account acc = new Account();
        acc.setBalance(new BigDecimal("100"));

        assertThrows(RuntimeException.class, () -> {
            acc.debit(new BigDecimal("200"));
        });
    }

    @Test
    void testCredit_Success() {

        Account acc = new Account();
        acc.setBalance(new BigDecimal("500"));

        acc.credit(new BigDecimal("200"));

        assertEquals(new BigDecimal("700"), acc.getBalance());
    }
}