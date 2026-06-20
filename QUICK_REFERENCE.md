# Money Transfer System - Quick Reference Guide

## 🎯 What the App Does (In One Sentence)
A banking system where users transfer money between accounts and earn reward points for successful transfers above $100.

---

## 🏃 Quick Flow (How a Transfer Works)

```
User wants to transfer $250 from Account 1 to Account 2
         ↓
User calls: POST /api/v1/transfers
         ↓
TransferController receives request
         ↓
TransferService does:
  ✓ Validate amount > 0
  ✓ Check no duplicate (idempotency key)
  ✓ Check accounts exist
  ✓ Check sender account is ACTIVE
  ✓ Check sender has enough balance
  ✓ Deduct $250 from sender
  ✓ Add $250 to receiver
  ✓ Save changes to database
  ✓ Create TransactionLog record
  ✓ Check if eligible for reward (amount > 100 ✓)
  ✓ Grant 2 reward points (250 / 100 = 2)
  ✓ Save reward record
         ↓
Send back response:
{
  "transactionId": 100,
  "fromAccountId": 1,
  "toAccountId": 2,
  "amount": 250.00,
  "status": "SUCCESS",
  "rewardPointsEarned": 2  ← Points earned!
}
```

---

## 🗂️ File Organization (What Each Folder Does)

| Folder | Purpose | Key Files |
|--------|---------|-----------|
| **controller/** | Receives HTTP requests | AccountController, TransferController, RewardController |
| **service/** | Business logic & calculations | AccountService, TransferService, RewardService |
| **repositry/** | Database queries | AccountRepository, TransactionLogRepository, RewardRepository |
| **entity/** | Database table definitions | Account, TransactionLog, Reward |
| **dto/** | Data envelopes for requests/responses | TransferRequest, TransferResponse, AccountResponse |
| **exception/** | Custom error handling | GlobalExceptionHandler, custom exception classes |
| **enums/** | Fixed values | AccountStatus (ACTIVE/INACTIVE), TransactionStatus (SUCCESS/FAILED/PENDING) |
| **config/** | Configuration | SecurityConfig (login setup) |
| **aspect/** | Cross-cutting concerns | LoggingAspect (execution time logging) |

---

## 📚 Key Concepts in Plain English

### 1. **REST API**
Think of it as a menu at a restaurant:
- **GET** = "Show me" (Get data)
- **POST** = "Make me" (Create data)
- **PUT** = "Update me" (Modify data)
- **DELETE** = "Remove" (Delete data)

```
GET /api/v1/accounts/1         → Show account #1
POST /api/v1/transfers         → Process a transfer
GET /api/v1/rewards/1/total    → Show total rewards for account #1
```

### 2. **DTO (Data Transfer Object)**
Think of it as a letter envelope:
- Database has full person info (ID, name, balance, version, lastUpdated, etc.)
- We don't send all of it to user
- We pick only what user needs and put in DTO
- User gets clean, readable response

```
Database Account:  {id, name, balance, status, version, lastUpdated, rewardPoints, ...}
                            ↓ (filtered through DTO)
API Response:      {id, name, balance, status, rewardPoints}
```

### 3. **@Transactional**
Think of it as "all or nothing":
```
If transfer has 4 steps:
  1. Check balance
  2. Deduct money
  3. Add money to receiver
  4. Log transaction

If step 3 fails → All 4 steps are UNDONE (rollback)
If all succeed → All 4 steps are SAVED (commit)
```

### 4. **Repository Pattern**
Think of it as a librarian:
- You ask for data: `findByAccountId(1)`
- Librarian (Repository) queries database
- Returns data to you
- You never touch database directly

### 5. **Exception Handling**
Think of it as traffic signs:
```
✅ Transaction succeeds → HTTP 200 (OK)
❌ Account not found → HTTP 404 (Not Found)
❌ Not enough money → HTTP 400 (Bad Request)
❌ Duplicate transfer → HTTP 409 (Conflict)
❌ Unknown error → HTTP 500 (Server Error)
```

---

## 🔌 API Endpoints (What You Can Call)

### Account Endpoints
```
GET /api/v1/accounts/1
  Returns: Account details with balance and reward points

GET /api/v1/accounts/1/balance
  Returns: Just the balance (e.g., 5000.00)

GET /api/v1/accounts/1/transactions
  Returns: List of all transactions (sent and received)
```

### Transfer Endpoint
```
POST /api/v1/transfers
  Input: {fromAccountId, toAccountId, amount, idempotencyKey}
  Returns: Transaction details with reward points earned
  Status: 201 Created (on success) or 400/409/500 (on error)
```

### Reward Endpoints
```
GET /api/v1/rewards/1/history
  Returns: List of all reward transactions for account

GET /api/v1/rewards/1/total
  Returns: Total reward points accumulated
```

---

## 💾 Database Tables (What's Stored)

### accounts table
```
+------+-----------+--------+--------+---------+--------+------+
| id   | name      | balance| status | version | updated|points|
+------+-----------+--------+--------+---------+--------+------+
| 1    | Alice     | 5000.00| ACTIVE | 2       | 2024...|  25  |
| 2    | Bob       | 3000.00| ACTIVE | 1       | 2024...|  15  |
+------+-----------+--------+--------+---------+--------+------+
```

### transaction_log table
```
+---+---+---+--------+--------+-----------+-----------+-------+
|id |from|to |amount  | status | failure   |idempotency|date   |
+---+---+---+--------+--------+-----------+-----------+-------+
|100| 1  | 2 | 250.00 |SUCCESS | null      | key123    |2024...|
|101| 2  | 1 | 100.00 |SUCCESS | null      | key124    |2024...|
+---+---+---+--------+--------+-----------+-----------+-------+
```

### rewards table
```
+---+-------+----+-------+-----------+
|id |txn_id |acc | points| created   |
+---+-------+----+-------+-----------+
|50 | 100   | 1  | 2     | 2024..    |
|51 | 101   | 2  | 1     | 2024..    |
+---+-------+----+-------+-----------+
```

---

## 🎁 Reward Rules (Plain English)

### When Do You Get Rewards?
1. Transfer must be **successful** ✓
2. Amount must be **more than $100** ✓
3. Can't transfer to **yourself** ✓
4. Automatically applied **immediately** ✓

### How Many Points?
- **Formula**: Transfer Amount ÷ 100 = Points (rounded down)
- **Examples**:
  - $100 transfer = 1 point
  - $250 transfer = 2 points
  - $99 transfer = 0 points (not enough)
  - $1000 transfer = 10 points

---

## 🔒 Security (Login)

```
Username: 1
Password: ishu@123

Every API call needs this authorization
(Set Authorization header: Basic base64(username:password))
```

---

## 🧪 Test Scenario (Step by Step)

**Initial Setup:**
- Account 1 (Alice): $5000
- Account 2 (Bob): $3000

**Step 1: Transfer $250 from Alice to Bob**
```
POST /api/v1/transfers
{
  "fromAccountId": 1,
  "toAccountId": 2,
  "amount": 250.00,
  "idempotencyKey": "transfer-1"
}

Expected Response:
✓ Transaction succeeds
✓ Alice now has $4750
✓ Bob now has $3250
✓ 2 reward points granted to Alice (250/100 = 2)
✓ Alice total rewards: 2 points
```

**Step 2: Check Account Balance**
```
GET /api/v1/accounts/1

Expected Response:
{
  "id": 1,
  "holderName": "Alice",
  "balance": 4750.00,      ← Reduced by $250
  "status": "ACTIVE",
  "rewardPoints": 2        ← Increased by 2
}
```

**Step 3: Check Reward History**
```
GET /api/v1/rewards/1/history

Expected Response:
[
  {
    "rewardId": 1,
    "transactionId": 100,
    "accountId": 1,
    "pointsEarned": 2,
    "createdOn": "2024-01-15T..."
  }
]
```

**Step 4: Try Duplicate Transfer (Should Fail)**
```
POST /api/v1/transfers
{
  "fromAccountId": 1,
  "toAccountId": 2,
  "amount": 250.00,
  "idempotencyKey": "transfer-1"  ← Same key!
}

Expected Response:
❌ HTTP 409 Conflict
{
  "errorCode": "DUPLICATE_TRANSFER",
  "message": "This transfer has already been processed"
}
```

---

## 🛠️ Common Error Scenarios

| Error | Cause | Solution |
|-------|-------|----------|
| `ACCOUNT_NOT_FOUND` | Account doesn't exist | Check account ID |
| `INSUFFICIENT_BALANCE` | Not enough money | Transfer smaller amount |
| `ACCOUNT_NOT_ACTIVE` | Sender account inactive | Activate account first |
| `DUPLICATE_TRANSFER` | Same transfer twice | Use different idempotencyKey |
| `INVALID_REQUEST` | Amount ≤ 0 or self-transfer | Check input values |
| `VALIDATION_ERROR` | Missing required fields | Include all fields |
| `INTERNAL_SERVER_ERROR` | Unexpected error | Check server logs |

---

## 📊 Code Organization Pattern (MVC)

```
REQUEST
   ↓
[CONTROLLER]  ← Receives HTTP request
   ↓ calls
[SERVICE]     ← Does business logic
   ↓ uses
[REPOSITORY]  ← Queries database
   ↓ reads/writes
[DATABASE]    ← MySQL
   ↓
[REPOSITORY]  ← Returns data
   ↓
[SERVICE]     ← Formats data
   ↓
[CONTROLLER]  ← Sends HTTP response
   ↓
RESPONSE
```

---

## 💡 Key Principles Used

1. **Separation of Concerns** - Each class has ONE job
   - Controller = Handle HTTP
   - Service = Business logic
   - Repository = Database queries

2. **DRY** (Don't Repeat Yourself)
   - Common error handling in GlobalExceptionHandler
   - Reward logic in RewardService
   - No duplicate code

3. **SOLID Principles**
   - Single Responsibility
   - Open/Closed
   - Liskov Substitution
   - Interface Segregation
   - Dependency Inversion

4. **Transaction Safety**
   - @Transactional ensures atomicity
   - All or nothing approach

---

## ✅ Checklist for Understanding

- [ ] I understand what REST API means
- [ ] I know what Controller, Service, Repository do
- [ ] I understand how a transfer works
- [ ] I know when rewards are granted
- [ ] I understand DTO pattern
- [ ] I know database structure
- [ ] I understand error handling
- [ ] I can make API calls (GET, POST)
- [ ] I understand @Transactional
- [ ] I know the reward calculation formula

---

## 🎓 Next Steps to Learn

1. **Run the application** - See it work
2. **Make API calls** - Use Postman/cURL
3. **Check database** - See changes with MySQL Workbench
4. **Read the code** - Follow the flow in IDE
5. **Modify something small** - Add a new field to response
6. **Add a test case** - Write a unit test
7. **Deploy it** - Push to cloud

---

## 📞 Quick Reference

| What | Where | Key Classes |
|-----|-------|------------|
| Receive requests | controller/ | AccountController, TransferController, RewardController |
| Process logic | service/ | AccountService, TransferService, RewardService |
| Query DB | repositry/ | AccountRepository, TransactionLogRepository, RewardRepository |
| Define DB tables | entity/ | Account, TransactionLog, Reward |
| Data format | dto/ | TransferRequest, TransferResponse, AccountResponse, RewardResponse |
| Error handling | exception/ | GlobalExceptionHandler, custom exceptions |
| Fixed values | enums/ | AccountStatus, TransactionStatus |

---

**You're now ready to understand and work with this Money Transfer System! 🎉**

Check the `UNDERSTANDING_THE_APPLICATION.md` file for detailed explanations.
