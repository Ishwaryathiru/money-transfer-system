# Money Transfer System - Quick Start Guide

## Getting Started

### 1. Start the Backend Server
```bash
# Navigate to backend directory
cd C:\Users\user\IdeaProjects\MoneyTransferSystem

# Build and run the backend (Spring Boot)
# The server should start on http://localhost:8080
```

### 2. Install Angular Dependencies
```bash
# Navigate to frontend directory
cd C:\Users\user\IdeaProjects\mts-front-end

# Install dependencies
npm install
```

### 3. Start the Angular Development Server
```bash
# Start the development server
npm start

# The app will be available at http://localhost:4200
```

### 4. Login to the Application
- **URL**: http://localhost:4200
- **Username**: `ishu`
- **Password**: `ishu@123`
- Click "Login" button

## Application Features Overview

### Dashboard
After login, you'll see your:
- Welcome message with your name
- Current account balance (large display)
- Account status (ACTIVE/LOCKED/CLOSED)
- Reward points count
- Quick action buttons

### Transfer Money
1. Click "Transfer Money" button from Dashboard
2. Enter destination account ID
3. Enter transfer amount
4. Click "Proceed to Confirmation"
5. Review the transfer details
6. Click "Confirm Transfer"
7. View transfer result with transaction ID

**Key Points:**
- Transfers include automatic reward points calculation
- Amount must be > 0
- Both accounts must be ACTIVE
- Source and destination cannot be the same

### View Transaction History
1. Click "Transaction History" button from Dashboard
2. View all your transactions (debits and credits)
3. Transactions are color-coded:
   - DEBIT (Red) - Money sent out
   - CREDIT (Green) - Money received
4. Status badges show Success or Failed

**Features:**
- Sorted by date (newest first)
- Formatted dates and times
- Currency formatting
- Summary statistics

### View Rewards
1. Click "Rewards" button from Dashboard
2. See total reward points earned
3. View reward history with details:
   - Transaction ID linked to reward
   - Points earned for each transaction
   - Description of reward

**Reward Calculation:**
- 1 point per $100 transferred (rounded down)
- Example: $250 transfer = 2 points
- Only on successful transfers
- Not on transfers under $100

## File Structure

```
mts-front-end/
├── src/
│   ├── app/
│   │   ├── components/          # All UI components
│   │   │   ├── login.component.ts
│   │   │   ├── dashboard.component.ts
│   │   │   ├── transfer.component.ts
│   │   │   ├── history.component.ts
│   │   │   └── reward.component.ts
│   │   ├── services/            # API services
│   │   │   ├── auth.service.ts
│   │   │   ├── account.service.ts
│   │   │   ├── transfer.service.ts
│   │   │   └── reward.service.ts
│   │   ├── interceptors/        # HTTP interceptors
│   │   │   ├── auth.interceptor.ts
│   │   │   └── auth.guard.ts
│   │   ├── models/              # TypeScript interfaces
│   │   │   └── index.ts
│   │   ├── app.ts               # Root component
│   │   ├── app.routes.ts        # Route configuration
│   │   ├── app.config.ts        # App configuration
│   │   └── app.html
│   ├── main.ts
│   ├── styles.css               # Global styles
│   └── index.html
├── package.json
├── angular.json
├── tsconfig.json
└── README.md
```

## API Endpoints Used

### Authentication
- Basic HTTP Authentication
- Credentials sent with every request via interceptor

### Endpoints
- `GET /api/v1/accounts/{id}` - Get account info
- `GET /api/v1/accounts/{id}/balance` - Get balance
- `GET /api/v1/accounts/{id}/transactions` - Get transactions
- `POST /api/v1/transfers` - Create transfer
- `GET /api/v1/rewards/{accountId}/history` - Get rewards
- `GET /api/v1/rewards/{accountId}/total` - Total rewards

## Troubleshooting

### Backend Connection Error
**Problem**: Cannot connect to backend
**Solution**:
1. Verify backend is running: `http://localhost:8080`
2. Check if port 8080 is available
3. Ensure no firewall is blocking the connection

### Login Failed
**Problem**: "Login failed. Please check your credentials."
**Solution**:
1. Verify you're using: `ishu` / `ishu@123`
2. Check backend logs for errors
3. Ensure backend is responding

### Transfers Not Working
**Problem**: Transfer request fails
**Solution**:
1. Check you have sufficient balance
2. Verify destination account ID is valid
3. Ensure both accounts are ACTIVE
4. Check browser console for specific error

### Components Not Rendering
**Problem**: Blank page or missing content
**Solution**:
1. Open browser DevTools (F12)
2. Check Console tab for errors
3. Verify all routes are configured
4. Check if you're logged in

## Development Commands

```bash
# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test

# Serve SSR build
npm run serve:ssr:mts-front-end

# Watch and rebuild
npm run watch
```

## Browser Console Tips

1. **Check Authentication Status**: 
   ```javascript
   localStorage.getItem('authToken')
   localStorage.getItem('currentUser')
   ```

2. **Clear Session**:
   ```javascript
   localStorage.clear()
   ```

3. **Check Network Requests**: Open DevTools → Network tab to see API calls

## Next Steps

1. Test all features with demo account
2. Try different transfer scenarios
3. Check reward calculations
4. Review transaction history
5. Test logout and re-login

## Support

For issues:
1. Check browser Console for errors (F12)
2. Check Network tab for failed requests
3. Verify backend is running
4. Refer to SETUP_GUIDE.md for detailed configuration

Enjoy using the Money Transfer System! 💰
