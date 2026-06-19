package com.fidelity.mts;

import static org.junit.jupiter.api.Assertions.*;

import java.math.BigDecimal;
import java.util.Set;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import jakarta.validation.*;

import com.fidelity.mts.dto.TransferRequest;

public class TransferRequestValidationTest {

    private static Validator validator;

    @BeforeAll
    static void setup(){
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @Test
    void testValidRequest() {

        TransferRequest req = new TransferRequest();
        req.setFromAccountId(1L);
        req.setToAccountId(2L);
        req.setAmount(new BigDecimal("100"));
        req.setIdempotencyKey("TXN123");

        Set<ConstraintViolation<TransferRequest>> violations =
                validator.validate(req);

        assertTrue(violations.isEmpty());
    }

    @Test
    void testInvalidAmount() {

        TransferRequest req = new TransferRequest();
        req.setFromAccountId(1L);
        req.setToAccountId(2L);
        req.setAmount(new BigDecimal("0")); // invalid
        req.setIdempotencyKey("TXN123");

        Set<ConstraintViolation<TransferRequest>> violations =
                validator.validate(req);

        assertFalse(violations.isEmpty());
    }

    @Test
    void testNullFields() {

        TransferRequest req = new TransferRequest();

        Set<ConstraintViolation<TransferRequest>> violations =
                validator.validate(req);

        assertEquals(4, violations.size());
    }
}