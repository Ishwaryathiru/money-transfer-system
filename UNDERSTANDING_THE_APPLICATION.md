# Money Transfer System - Complete Understanding Guide

## 📚 Table of Contents
1. [What This Application Does](#what-this-application-does)
2. [Architecture Overview](#architecture-overview)
3. [Component Breakdown](#component-breakdown)
4. [How It All Works Together](#how-it-all-works-together)
5. [Key Concepts Explained](#key-concepts-explained)
6. [Request & Response Flow](#request--response-flow)
7. [Testing Guide](#testing-guide)

---

## 🎯 What This Application Does

Your Money Transfer System is a **RESTful web application** that allows users to:
- ✅ View account information and balance
- ✅ Transfer money between accounts
- ✅ Earn reward points for transfers
- ✅ Track transaction history
- ✅ View reward history and totals

Think of it like a **simplified banking system** where:
- Each person has an **Account** with a balance
- They can **Transfer** money to other accounts
- They earn **Reward Points** for successful large transfers
- All transactions are **logged** and tracked

---

## 🏛️ Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    USER/CLIENT                          │
└──────────────┬──────────────────────────────────────────┘
               │ HTTP Requests (REST API)
               ▼
┌─────────────────────────────────────────────────────────┐
│              CONTROLLERS (Entry Points)                  │
│  • AccountController      • TransferController          │
│  • RewardController                                      │
└──────────────┬──────────────────────────────────────────┘
               │ Calls
               ▼
┌─────────────────────────────────────────────────────────┐
│               SERVICES (Business Logic)                  │
│  • AccountService    • TransferService   • RewardService│
│  (Handles all calculations and validations)             │
└──────────────┬──────────────────────────────────────────┘
               │ Uses
               ▼
┌─────────────────────────────────────────────────────────┐
│              REPOSITORIES (Database Access)              │
│  • AccountRepository     • TransactionLogRepository      │
│  • RewardRepository                                      │
│  (Queries the database)                                  │
└──────────────┬──────────────────────────────────────────┘
               │ Reads/Writes
               ▼
┌─────────────────────────────────────────────────────────┐
│                   DATABASE (MySQL)                       │
│  Tables: accounts, transaction_log, rewards             │
└─────────────────────────────────────────────────────────┘
```

### 📂 Folder Structure

```
src/main/java/com/fidelity/mts/
├── Main.java                          # Old entry point (not used)
├── MoneyTransferApplication.java      # ⭐ MAIN APPLICATION (runs here)
│
├── controller/                        # ⭐ RECEIVES REQUESTS
│   ├── AccountController.java         # Account info endpoints
│   ├── TransferController.java        # Money transfer endpoint
│   └── RewardController.java          # Reward endpoints
│
├── service/                           # ⭐ BUSINESS LOGIC
│   ├── AccountService.java            # Account operations
│   ├── TransferService.java           # Transfer logic
│   └── RewardService.java             # Reward calculations
│
├── repositry/                         # ⭐ DATABASE QUERIES
│   ├── AccountRepository.java         # Query accounts
│   ├── TransactionLogRepository.java  # Query transactions
│   └── RewardRepository.java          # Query rewards
│
├── entity/                            # ⭐ DATABASE TABLES
│   ├── Account.java                   # User account
│   ├── TransactionLog.java            # Transaction record
│   └── Reward.java                    # Reward record
│
├── dto/                               # DATA TRANSFER OBJECTS
│   ├── AccountResponse.java           # What we send back for accounts
│   ├── TransferRequest.java           # What we receive for transfers
│   ├── TransferResponse.java          # What we send back for transfers
│   ├── RewardResponse.java            # What we send back for rewards
│   └── ErrorResponse.java             # Error messages
│
├── exception/                         # CUSTOM ERRORS
│   ├── AccountNotFoundException.java
│   ├── InsufficientBalanceException.java
│   ├── AccountNotActiveException.java
│   ├── DuplicateTransferException.java
│   └── GlobalExceptionHandler.java    # Catches all errors
│
├── enums/                             # FIXED VALUES
│   ├── AccountStatus.java             # ACTIVE, INACTIVE
│   └── TransactionStatus.java         # PENDING, SUCCESS, FAILED
│
├── aspect/                            # CROSS-CUTTING
│   └── LoggingAspect.java             # Logs execution time
│
└── config/                            # CONFIGURATION
    └── SecurityConfig.java            # Login setup
```

---

## 🔧 Component Breakdown

### 1️⃣ **Entities** (Database Tables)

#### 📋 Account.java
```
Represents a user's bank account

Database Table: accounts
┌────────────────────────────────┐
│ Field          │ Type          │
├────────────────┼───────────────┤
│ id (PK)        │ Long          │ ← Auto-generated ID
│ holderName     │ String        │ ← Person's name
│ balance        │ BigDecimal    │ ← Money they have
│ status         │ ACTIVE/...    │ ← Account active?
│ version        │ Long          │ ← For concurrency
│ lastUpdated    │ LocalDateTime │ ← Last change time
│ rewardPoints   │ Long          │ ← Reward points earned
└────────────────────────────────┘

KEY CONCEPT: BigDecimal is used for money (not double)
Why? Double has precision issues. Example:
  0.1 + 0.2 = 0.30000000000000004 (WRONG!)
  BigDecimal("0.1") + BigDecimal("0.2") = 0.3 (CORRECT!)
```

#### 🔄 TransactionLog.java
```
Records every money transfer

Database Table: transaction_log
┌────────────────────────────────┐
│ Field              │ Type        │
├────────────────────┼─────────────┤
│ id (PK)            │ Long        │
│ fromAccountId (FK) │ Long        │ ← Sender's account
│ toAccountId (FK)   │ Long        │ ← Receiver's account
│ amount             │ BigDecimal  │ ← Amount transferred
│ status             │ SUCCESS/... │ ← Did it work?
│ failureReason      │ String      │ ← Why did it fail?
│ idempotencyKey     │ String      │ ← Prevent duplicates
│ createdOn          │ LocalDateTime│ ← When did it happen?
└────────────────────────────────┘

Idempotency Key: Unique identifier to prevent duplicate transfers
If you send same request twice with same key → happens only once
```

#### 🏆 Reward.java
```
Tracks reward points earned

Database Table: rewards
┌────────────────────────────────┐
│ Field          │ Type          │
├────────────────┼───────────────┤
│ id (PK)        │ Long          │
│ transactionId  │ Long          │ ← Which transfer?
│ accountId      │ Long          │ ← Who earned it?
│ pointsEarned   │ Long          │ ← How many points?
│ createdOn      │ LocalDateTime │ ← When earned?
│ description    │ String        │ ← Why earned?
└────────────────────────────────┘
```

---

### 2️⃣ **DTOs** (Data Transfer Objects)

DTOs are like **envelopes** that carry data between client and server.

```java
// ❌ WITHOUT DTO - Expose database directly
@GetMapping("/accounts/{id}")
public Account getAccount(Long id) {
    return account; // Entire database record sent!
}

// ✅ WITH DTO - Control what's sent
@GetMapping("/accounts/{id}")
public ResponseEntity<AccountResponse> getAccount(Long id) {
    return ResponseEntity.ok(new AccountResponse(...)); // Only needed fields
}
```

#### AccountResponse.java
```java
public class AccountResponse {
    private Long id;
    private String holderName;
    private BigDecimal balance;
    private String status;
    private Long rewardPoints; // ← New field!
}
```

#### TransferRequest.java
```java
public class TransferRequest {
    @NotNull
    private Long fromAccountId;      // ← Which account sends?
    
    @NotNull
    private Long toAccountId;        // ← Which account receives?
    
    @DecimalMin("0.01")
    private BigDecimal amount;       // ← How much to transfer?
    
    @NotBlank
    private String idempotencyKey;   // ← Prevent duplicates
}
```

#### TransferResponse.java
```java
public class TransferResponse {
    private Long transactionId;           // ← Database record ID
    private Long fromAccountId;
    private Long toAccountId;
    private BigDecimal amount;
    private String status;                // ← SUCCESS or FAILED
    private Long rewardPointsEarned;      // ← Bonus points!
}
```

---

### 3️⃣ **Services** (Business Logic)

Services contain the **brain** of the application. They handle all calculations and decisions.

#### AccountService.java
```java
@Service  // ← Marked as service for Spring to manage it
public class AccountService {
    
    private final AccountRepository accountRepository;
    private final TransactionLogRepository transactionLogRepository;
    
    // GETS ACCOUNT DETAILS
    public AccountResponse getAccount(Long id) {
        // 1. Query database
        Account account = accountRepository.findById(id)
            .orElseThrow(() -> new AccountNotFoundException("Account not found"));
        
        // 2. Convert to DTO
        return new AccountResponse(
            account.getId(),
            account.getHolderName(),
            account.getBalance(),
            account.getStatus().toString(),
            account.getRewardPoints()
        );
    }
    
    // GETS ACCOUNT BALANCE
    public BigDecimal getBalance(Long id) {
        Account account = accountRepository.findById(id)
            .orElseThrow(() -> new AccountNotFoundException(...));
        return account.getBalance();
    }
    
    // GETS TRANSACTION HISTORY
    public List<TransactionLog> getTransactions(Long id) {
        // Query: Get all transactions where I'm sender OR receiver
        return transactionLogRepository
            .findByFromAccountIdOrToAccountId(id, id);
    }
}
```

#### TransferService.java (Most Important!)
```java
@Service
@Transactional  // ← Either ALL succeed or ALL fail (atomic)
public class TransferService {
    
    private final AccountRepository accountRepository;
    private final TransactionLogRepository transactionLogRepository;
    private final RewardService rewardService;
    
    public TransferResponse transfer(TransferRequest request) {
        // STEP 1: VALIDATE REQUEST
        validateTransfer(request);
        
        // STEP 2: CHECK FOR DUPLICATE
        transactionLogRepository
            .findByIdempotencyKey(request.getIdempotencyKey())
            .ifPresent(t -> { throw new DuplicateTransferException(...); });
        
        // STEP 3: GET BOTH ACCOUNTS
        Account fromAccount = accountRepository
            .findById(request.getFromAccountId())
            .orElseThrow(() -> new AccountNotFoundException(...));
        
        Account toAccount = accountRepository
            .findById(request.getToAccountId())
            .orElseThrow(() -> new AccountNotFoundException(...));
        
        // STEP 4: VALIDATE ACCOUNTS
        if (!fromAccount.getStatus().equals(AccountStatus.ACTIVE)) {
            throw new AccountNotActiveException("Sender account not active");
        }
        
        if (fromAccount.getBalance().compareTo(request.getAmount()) < 0) {
            throw new InsufficientBalanceException("Not enough balance");
        }
        
        // STEP 5: PERFORM TRANSFER (Update balances)
        fromAccount.setBalance(
            fromAccount.getBalance().subtract(request.getAmount())
        );
        toAccount.setBalance(
            toAccount.getBalance().add(request.getAmount())
        );
        
        // STEP 6: SAVE UPDATED ACCOUNTS
        accountRepository.save(fromAccount);
        accountRepository.save(toAccount);
        
        // STEP 7: LOG TRANSACTION
        TransactionLog log = new TransactionLog(
            request.getFromAccountId(),
            request.getToAccountId(),
            request.getAmount(),
            TransactionStatus.SUCCESS,
            request.getIdempotencyKey()
        );
        transactionLogRepository.save(log);
        
        // STEP 8: CHECK FOR REWARD
        Long pointsEarned = 0L;
        if (rewardService.isEligibleForReward(log)) {
            pointsEarned = rewardService.calculateRewardPoints(request.getAmount());
            rewardService.grantReward(log, pointsEarned);
        }
        
        // STEP 9: RETURN RESPONSE
        return new TransferResponse(
            log.getId(),
            request.getFromAccountId(),
            request.getToAccountId(),
            request.getAmount(),
            "SUCCESS",
            pointsEarned
        );
    }
    
    // VALIDATION LOGIC
    private void validateTransfer(TransferRequest request) {
        if (request.getAmount().doubleValue() <= 0) {
            throw new IllegalArgumentException("Amount must be > 0");
        }
        
        if (request.getFromAccountId().equals(request.getToAccountId())) {
            throw new IllegalArgumentException("Cannot transfer to yourself");
        }
    }
}
```

#### RewardService.java
```java
@Service
public class RewardService {
    
    // CONSTANTS
    private static final BigDecimal REWARD_THRESHOLD = new BigDecimal("100");
    private static final BigDecimal POINTS_DIVISOR = new BigDecimal("100");
    
    // ELIGIBILITY RULES
    public boolean isEligibleForReward(TransactionLog transaction) {
        // ✅ Must be successful
        if (!transaction.getStatus().equals(TransactionStatus.SUCCESS)) {
            return false;
        }
        
        // ✅ Must be > 100
        if (transaction.getAmount().compareTo(REWARD_THRESHOLD) <= 0) {
            return false;
        }
        
        // ✅ Must not be self-transfer
        if (transaction.getFromAccountId().equals(transaction.getToAccountId())) {
            return false;
        }
        
        return true; // ✅ Eligible!
    }
    
    // POINTS CALCULATION
    public Long calculateRewardPoints(BigDecimal amount) {
        // Formula: 1 point per 100 transferred (rounded down)
        // Examples:
        //   100 → 1 point
        //   250 → 2 points
        //   99  → 0 points
        //   1000 → 10 points
        
        return amount
            .divide(POINTS_DIVISOR, BigDecimal.ROUND_DOWN)
            .longValue();
    }
    
    // GRANT REWARD
    public void grantReward(TransactionLog transaction, Long points) {
        // 1. Update account's reward points
        Account account = accountRepository
            .findById(transaction.getFromAccountId())
            .orElseThrow(...);
        
        account.setRewardPoints(account.getRewardPoints() + points);
        accountRepository.save(account);
        
        // 2. Log reward in database
        Reward reward = new Reward(
            transaction.getId(),
            transaction.getFromAccountId(),
            points,
            "Points earned for transfer"
        );
        rewardRepository.save(reward);
    }
    
    // GET ACCOUNT REWARD HISTORY
    public List<RewardResponse> getAccountRewardHistory(Long accountId) {
        return rewardRepository
            .findByAccountId(accountId)
            .stream()
            .map(r -> new RewardResponse(
                r.getId(),
                r.getTransactionId(),
                r.getAccountId(),
                r.getPointsEarned(),
                r.getDescription(),
                r.getCreatedOn()
            ))
            .collect(Collectors.toList());
    }
    
    // GET TOTAL POINTS
    public Long getTotalRewardPoints(Long accountId) {
        return rewardRepository
            .findByAccountId(accountId)
            .stream()
            .mapToLong(Reward::getPointsEarned)
            .sum();
    }
}
```

---

### 4️⃣ **Controllers** (Entry Points / Endpoints)

Controllers receive HTTP requests and send responses. Think of them as **doormen** at a hotel.

#### AccountController.java
```java
@RestController                    // ← This is an API endpoint
@RequestMapping("/api/v1/accounts") // ← Base URL
public class AccountController {
    
    private final AccountService accountService;
    
    /**
     * Get account details
     * 
     * Request: GET /api/v1/accounts/1
     * Response: {
     *     "id": 1,
     *     "holderName": "John",
     *     "balance": 5000.00,
     *     "status": "ACTIVE",
     *     "rewardPoints": 25
     * }
     */
    @GetMapping("/{id}")
    public ResponseEntity<AccountResponse> getAccount(@PathVariable Long id) {
        return ResponseEntity.ok(accountService.getAccount(id));
    }
    
    /**
     * Get balance
     * 
     * Request: GET /api/v1/accounts/1/balance
     * Response: 5000.00
     */
    @GetMapping("/{id}/balance")
    public ResponseEntity<BigDecimal> getBalance(@PathVariable Long id) {
        return ResponseEntity.ok(accountService.getBalance(id));
    }
    
    /**
     * Get all transactions
     * 
     * Request: GET /api/v1/accounts/1/transactions
     * Response: [
     *     {
     *         "id": 100,
     *         "fromAccountId": 1,
     *         "toAccountId": 2,
     *         "amount": 250.00,
     *         "status": "SUCCESS"
     *     }
     * ]
     */
    @GetMapping("/{id}/transactions")
    public ResponseEntity<List<TransactionLog>> getTransactions(@PathVariable Long id) {
        return ResponseEntity.ok(accountService.getTransactions(id));
    }
}
```

#### TransferController.java
```java
@RestController
@RequestMapping("/api/v1/transfers")
public class TransferController {
    
    private final TransferService transferService;
    
    /**
     * Transfer money
     * 
     * Request: POST /api/v1/transfers
     * Body: {
     *     "fromAccountId": 1,
     *     "toAccountId": 2,
     *     "amount": 250.00,
     *     "idempotencyKey": "unique-123"
     * }
     * 
     * Response: HTTP 201 Created
     * {
     *     "transactionId": 100,
     *     "fromAccountId": 1,
     *     "toAccountId": 2,
     *     "amount": 250.00,
     *     "status": "SUCCESS",
     *     "rewardPointsEarned": 2
     * }
     */
    @PostMapping
    public ResponseEntity<TransferResponse> transfer(
        @Valid @RequestBody TransferRequest request
    ) {
        TransferResponse response = transferService.transfer(request);
        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(response);
    }
}
```

#### RewardController.java
```java
@RestController
@RequestMapping("/api/v1/rewards")
public class RewardController {
    
    private final RewardService rewardService;
    
    /**
     * Get reward history
     * 
     * Request: GET /api/v1/rewards/1/history
     * Response: [
     *     {
     *         "rewardId": 50,
     *         "transactionId": 100,
     *         "accountId": 1,
     *         "pointsEarned": 2,
     *         "description": "Points earned for transfer",
     *         "createdOn": "2024-01-15T10:30:00"
     *     }
     * ]
     */
    @GetMapping("/{accountId}/history")
    public ResponseEntity<List<RewardResponse>> getRewardHistory(
        @PathVariable Long accountId
    ) {
        return ResponseEntity.ok(
            rewardService.getAccountRewardHistory(accountId)
        );
    }
    
    /**
     * Get total reward points
     * 
     * Request: GET /api/v1/rewards/1/total
     * Response: 25
     */
    @GetMapping("/{accountId}/total")
    public ResponseEntity<Long> getTotalRewardPoints(
        @PathVariable Long accountId
    ) {
        return ResponseEntity.ok(
            rewardService.getTotalRewardPoints(accountId)
        );
    }
}
```

---

### 5️⃣ **Repositories** (Database Access)

Repositories are like **librarians** - they fetch and store data from the database.

```java
@Repository  // ← Spring marks this as data access layer
public interface AccountRepository extends JpaRepository<Account, Long> {
    // JpaRepository gives us 20+ built-in methods:
    // findById(Long id)           ← Get by primary key
    // findAll()                   ← Get all records
    // save(Account)               ← Insert or update
    // delete(Account)             ← Delete record
    // deleteById(Long id)         ← Delete by ID
    // existsById(Long id)         ← Check if exists
    // etc...
    
    // You can add custom queries:
    List<Account> findByHolderName(String name);
    List<Account> findByStatus(AccountStatus status);
}

@Repository
public interface TransactionLogRepository 
    extends JpaRepository<TransactionLog, Long> {
    
    // Find all transactions where person is sender OR receiver
    List<TransactionLog> findByFromAccountIdOrToAccountId(
        Long fromAccountId, 
        Long toAccountId
    );
    
    // Find transaction by idempotency key (prevent duplicates)
    Optional<TransactionLog> findByIdempotencyKey(String key);
}

@Repository
public interface RewardRepository extends JpaRepository<Reward, Long> {
    
    // Find all rewards earned by an account
    List<Reward> findByAccountId(Long accountId);
    
    // Find rewards from a specific transaction
    List<Reward> findByTransactionId(Long transactionId);
}
```

---

### 6️⃣ **Exception Handling** (Error Management)

```java
@ControllerAdvice  // ← Catches exceptions from ALL controllers
public class GlobalExceptionHandler {
    
    @ExceptionHandler(AccountNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleAccountNotFound(
        AccountNotFoundException ex
    ) {
        ErrorResponse error = new ErrorResponse();
        error.setErrorCode("ACCOUNT_NOT_FOUND");
        error.setMessage(ex.getMessage());
        
        // Returns HTTP 404 (Not Found)
        return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
    }
    
    @ExceptionHandler(InsufficientBalanceException.class)
    public ResponseEntity<ErrorResponse> handleInsufficientBalance(
        InsufficientBalanceException ex
    ) {
        ErrorResponse error = new ErrorResponse();
        error.setErrorCode("INSUFFICIENT_BALANCE");
        error.setMessage(ex.getMessage());
        
        // Returns HTTP 400 (Bad Request)
        return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
    }
    
    @ExceptionHandler(DuplicateTransferException.class)
    public ResponseEntity<ErrorResponse> handleDuplicateTransfer(
        DuplicateTransferException ex
    ) {
        ErrorResponse error = new ErrorResponse();
        error.setErrorCode("DUPLICATE_TRANSFER");
        error.setMessage(ex.getMessage());
        
        // Returns HTTP 409 (Conflict)
        return new ResponseEntity<>(error, HttpStatus.CONFLICT);
    }
    
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericException(
        Exception ex
    ) {
        ErrorResponse error = new ErrorResponse();
        error.setErrorCode("INTERNAL_SERVER_ERROR");
        error.setMessage("An unexpected error occurred");
        
        // Returns HTTP 500 (Internal Server Error)
        return new ResponseEntity<>(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
```

---

## 🔄 How It All Works Together

### Complete Money Transfer Flow

```
USER SENDS REQUEST
    ↓
POST /api/v1/transfers
{
    "fromAccountId": 1,
    "toAccountId": 2,
    "amount": 250.00,
    "idempotencyKey": "key123"
}
    ↓
CONTROLLER RECEIVES
    (TransferController.java)
    ↓
SERVICE PROCESSES
    (TransferService.java)
    ├─ 1. Validate input (positive amount, not same account)
    ├─ 2. Check for duplicate (idempotency key)
    ├─ 3. Fetch sender account
    ├─ 4. Fetch receiver account
    ├─ 5. Validate sender (active status)
    ├─ 6. Validate sender (enough balance)
    ├─ 7. Deduct money from sender
    ├─ 8. Add money to receiver
    ├─ 9. Save both accounts
    ├─ 10. Log transaction
    ├─ 11. Check if eligible for reward
    └─ 12. Grant reward if eligible
    ↓
REPOSITORY QUERIES
    (TransactionLogRepository.save())
    ↓
DATABASE UPDATES
    MySQL Table: transaction_log
    MySQL Table: accounts
    MySQL Table: rewards
    ↓
RESPONSE SENT BACK
{
    "transactionId": 100,
    "fromAccountId": 1,
    "toAccountId": 2,
    "amount": 250.00,
    "status": "SUCCESS",
    "rewardPointsEarned": 2
}
    ↓
USER RECEIVES RESPONSE
```

### Reward Logic Flow

```
TRANSFER COMPLETED
    ↓
Check Eligibility
├─ Is status SUCCESS? → YES
├─ Is amount > 100? → YES  
├─ Is fromAccountId ≠ toAccountId? → YES
    ↓
ALL CHECKS PASS → ELIGIBLE
    ↓
Calculate Points
    Amount: 250
    Formula: 250 / 100 = 2.5 → Round down → 2 points
    ↓
Grant Reward
├─ Add 2 points to account.rewardPoints
├─ Save account
├─ Create Reward record
├─ Save to rewards table
    ↓
REWARD GRANTED ✅
```

---

## 🔑 Key Concepts Explained

### 1. **@Transactional**
```java
@Transactional  // ← ALL OR NOTHING
public TransferResponse transfer(TransferRequest request) {
    // If ANY step fails → Entire transaction rolls back
    // If ALL steps succeed → Transaction commits
    
    // Example: If reward save fails → account balances also revert
}
```

### 2. **@PathVariable vs @RequestBody**
```java
// @PathVariable - Gets from URL
GET /api/v1/accounts/1  ← "1" is pathVariable
@GetMapping("/{id}")
public void getAccount(@PathVariable Long id) { }

// @RequestBody - Gets from request body (JSON)
POST /api/v1/transfers
{"fromAccountId": 1, "toAccountId": 2, "amount": 250.00}
@PostMapping
public void transfer(@RequestBody TransferRequest request) { }
```

### 3. **ResponseEntity**
```java
// Low-level control over HTTP response
ResponseEntity.ok(data)                    // HTTP 200
ResponseEntity.status(HttpStatus.CREATED)  // HTTP 201
ResponseEntity.status(HttpStatus.NOT_FOUND)// HTTP 404
ResponseEntity.status(HttpStatus.CONFLICT) // HTTP 409

// Combines status + body
return ResponseEntity
    .status(HttpStatus.CREATED)
    .body(transferResponse);
```

### 4. **Optional<T>**
```java
// Instead of null checks:
// ❌ BAD
Account account = accountRepository.findById(1);
if (account == null) { ... }

// ✅ GOOD
Optional<Account> account = accountRepository.findById(1);
account.ifPresentOrElse(
    acc -> { ... },  // If found
    () -> { ... }    // If not found
);

// ✅ EVEN BETTER (In service layer)
Account account = accountRepository
    .findById(1)
    .orElseThrow(() -> new AccountNotFoundException(...));
```

### 5. **Stream API** (Functional Programming)
```java
// Get total reward points
List<Reward> rewards = rewardRepository.findByAccountId(1);

// ❌ Old way (imperative)
Long total = 0L;
for (Reward r : rewards) {
    total += r.getPointsEarned();
}

// ✅ New way (declarative)
Long total = rewards
    .stream()                         // Convert to stream
    .mapToLong(Reward::getPointsEarned)  // Extract points
    .sum();                           // Sum them up
```

---

## 📡 Request & Response Flow

### Example 1: Get Account Details

```
REQUEST:
--------
GET /api/v1/accounts/1
Authorization: Basic base64(username:password)

RESPONSE:
--------
HTTP 200 OK
Content-Type: application/json

{
    "id": 1,
    "holderName": "Alice",
    "balance": 5000.00,
    "status": "ACTIVE",
    "rewardPoints": 25
}
```

### Example 2: Transfer Money

```
REQUEST:
--------
POST /api/v1/transfers
Content-Type: application/json
Authorization: Basic base64(username:password)

{
    "fromAccountId": 1,
    "toAccountId": 2,
    "amount": 250.00,
    "idempotencyKey": "txn-20240115-001"
}

RESPONSE (SUCCESS):
--------
HTTP 201 Created
Content-Type: application/json

{
    "transactionId": 105,
    "fromAccountId": 1,
    "toAccountId": 2,
    "amount": 250.00,
    "status": "SUCCESS",
    "rewardPointsEarned": 2
}

RESPONSE (ERROR - Duplicate):
--------
HTTP 409 Conflict
Content-Type: application/json

{
    "errorCode": "DUPLICATE_TRANSFER",
    "message": "This transfer has already been processed",
    "timestamp": "2024-01-15T10:30:00"
}

RESPONSE (ERROR - Insufficient Balance):
--------
HTTP 400 Bad Request
Content-Type: application/json

{
    "errorCode": "INSUFFICIENT_BALANCE",
    "message": "Not enough balance to transfer",
    "timestamp": "2024-01-15T10:30:00"
}
```

### Example 3: Get Reward History

```
REQUEST:
--------
GET /api/v1/rewards/1/history
Authorization: Basic base64(username:password)

RESPONSE:
--------
HTTP 200 OK
Content-Type: application/json

[
    {
        "rewardId": 50,
        "transactionId": 105,
        "accountId": 1,
        "pointsEarned": 2,
        "description": "Points earned for transfer",
        "createdOn": "2024-01-15T10:30:00"
    },
    {
        "rewardId": 49,
        "transactionId": 102,
        "accountId": 1,
        "pointsEarned": 3,
        "description": "Points earned for transfer",
        "createdOn": "2024-01-14T15:45:00"
    }
]
```

---

## 🧪 Testing Guide

### Using Postman or cURL

#### 1. Get Account
```bash
curl -X GET http://localhost:8080/api/v1/accounts/1 \
  -H "Authorization: Basic MToaXNoZ0AxMjM="
```

#### 2. Transfer Money
```bash
curl -X POST http://localhost:8080/api/v1/transfers \
  -H "Content-Type: application/json" \
  -H "Authorization: Basic MToaXNoZ0AxMjM=" \
  -d '{
    "fromAccountId": 1,
    "toAccountId": 2,
    "amount": 250.00,
    "idempotencyKey": "unique-123"
  }'
```

#### 3. Get Reward History
```bash
curl -X GET http://localhost:8080/api/v1/rewards/1/history \
  -H "Authorization: Basic MToaXNoZ0AxMjM="
```

#### 4. Get Total Reward Points
```bash
curl -X GET http://localhost:8080/api/v1/rewards/1/total \
  -H "Authorization: Basic MToaXNoZ0AxMjM="
```

### Credentials (from SecurityConfig.java)
```
Username: 1
Password: ishu@123
```

---

## 📊 Database Schema

```sql
-- Accounts table
CREATE TABLE accounts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    holder_name VARCHAR(255),
    balance DECIMAL(19,2),
    status VARCHAR(50),
    version BIGINT,
    last_updated DATETIME,
    reward_points BIGINT DEFAULT 0
);

-- Transaction Log table
CREATE TABLE transaction_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    from_account_id BIGINT,
    to_account_id BIGINT,
    amount DECIMAL(19,2),
    status VARCHAR(50),
    failure_reason VARCHAR(255),
    idempotency_key VARCHAR(255) UNIQUE,
    created_on DATETIME,
    FOREIGN KEY (from_account_id) REFERENCES accounts(id),
    FOREIGN KEY (to_account_id) REFERENCES accounts(id)
);

-- Rewards table
CREATE TABLE rewards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    transaction_id BIGINT,
    account_id BIGINT,
    points_earned BIGINT,
    created_on DATETIME,
    description VARCHAR(255),
    FOREIGN KEY (transaction_id) REFERENCES transaction_log(id),
    FOREIGN KEY (account_id) REFERENCES accounts(id)
);
```

---

## ✅ What's Been Completed

- ✅ **Entities** - Account, TransactionLog, Reward properly mapped to database
- ✅ **Repositories** - Database queries implemented
- ✅ **Services** - All business logic working (transfers, rewards)
- ✅ **Controllers** - All endpoints exposed
- ✅ **Exception Handling** - Global exception handler catches all errors
- ✅ **Validation** - Input validation on transfers
- ✅ **Reward System** - Auto-granting rewards with eligibility rules
- ✅ **Idempotency** - Duplicate transfer prevention
- ✅ **Security** - Basic authentication configured

---

## 🎓 Learning Path

### If you want to understand more:

1. **Spring Framework Basics** → Controllers, Services, Repositories
2. **REST API Design** → Request/Response, HTTP methods
3. **Database Design** → Tables, relationships, SQL
4. **Exception Handling** → Try-catch, custom exceptions
5. **Transactions** → ACID properties, rollback concepts

---

## 📝 Notes

- **BigDecimal**: Always used for money (precision matters!)
- **@Transactional**: Ensures data consistency (all or nothing)
- **DTO Pattern**: Keep internal data model separate from API response
- **Repositories**: Never write SQL directly in services
- **Services**: Place all business logic here
- **Controllers**: Just orchestrate, don't do business logic

---

End of Guide ✅
