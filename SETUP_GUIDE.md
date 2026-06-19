# Money Transfer System - Angular Frontend

A complete Angular application for managing money transfers, built with Angular 22 and featuring secure authentication, account management, and transaction history.

## Features

### 1. **Authentication**
- Secure login with Basic Auth
- Session management
- Token-based API authentication
- Auto-redirect to login for unauthorized access

### 2. **Dashboard**
- Welcome message with user's name
- Current account balance display
- Account status indicator
- Reward points display
- Quick navigation to Transfer, History, and Rewards

### 3. **Money Transfer**
- Form with validation
- From/To account selection
- Amount input with currency formatting
- Confirmation dialog before transfer
- Real-time transfer status with transaction ID
- Success/Failure messaging

### 4. **Transaction History**
- List of all transactions (debits and credits)
- Date/Time formatting
- Transaction type indicators (DEBIT/CREDIT)
- Color-coded status badges (Success/Failed)
- Summary statistics
- Formatted currency display

### 5. **Rewards System**
- Track reward points earned
- View reward history
- Transaction details tied to rewards
- Reward calculation information
- Total points display

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── login.component.ts
│   │   ├── dashboard.component.ts
│   │   ├── transfer.component.ts
│   │   ├── history.component.ts
│   │   └── reward.component.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── account.service.ts
│   │   ├── transfer.service.ts
│   │   └── reward.service.ts
│   ├── interceptors/
│   │   ├── auth.interceptor.ts
│   │   └── auth.guard.ts
│   ├── models/
│   │   └── index.ts
│   ├── app.ts
│   ├── app.routes.ts
│   ├── app.config.ts
│   └── app.html
├── styles.css
├── main.ts
└── index.html
```

## Setup & Configuration

### Prerequisites
- Node.js 18+
- npm 9+
- Angular CLI 22

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm start
```

The application will be available at `http://localhost:4200`

### Backend Configuration

By default, the app connects to:
- **API Base URL**: `http://localhost:8080/api/v1`
- **Authentication**: HTTP Basic Auth

To change the backend URL, update the `apiUrl` in:
- [src/app/services/auth.service.ts](src/app/services/auth.service.ts)
- [src/app/services/account.service.ts](src/app/services/account.service.ts)
- [src/app/services/transfer.service.ts](src/app/services/transfer.service.ts)
- [src/app/services/reward.service.ts](src/app/services/reward.service.ts)

## Demo Credentials

**Username:** `ishu`  
**Password:** `ishu@123`

## API Integration

The application connects to the following backend endpoints:

### Accounts API
- `GET /api/v1/accounts/{id}` - Get account details
- `GET /api/v1/accounts/{id}/balance` - Get account balance
- `GET /api/v1/accounts/{id}/transactions` - Get transaction history

### Transfer API
- `POST /api/v1/transfers` - Create a money transfer

### Rewards API
- `GET /api/v1/rewards/{accountId}/history` - Get reward history
- `GET /api/v1/rewards/{accountId}/total` - Get total reward points

## Authentication Flow

1. User logs in with username and password
2. Credentials are sent with Basic Auth header
3. Backend validates and returns account details
4. Token is stored in localStorage
5. All subsequent requests include the Authorization header via interceptor
6. If authentication fails, user is redirected to login page

## Security Features

- HTTP interceptor automatically attaches auth token to all requests
- Route guards prevent unauthorized access to protected pages
- Session storage for auth state
- Automatic logout on session expiration

## Building for Production

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## Key Components

### LoginComponent
- Form validation with error messages
- Demo credentials display
- Error handling and loading states

### DashboardComponent
- Displays current account information
- Shows balance and reward points
- Provides navigation to all features

### TransferComponent
- Two-step transfer process (form + confirmation)
- Input validation
- Real-time feedback
- Automatic idempotency key generation

### HistoryComponent
- Sortable transaction table
- Color-coded transaction types
- Summary statistics
- Date formatting

### RewardComponent
- Total points display
- Reward history table
- Reward calculation explanation
- Average points per transaction

## Services

### AuthService
- Manages user authentication
- Stores and retrieves auth token
- Provides authentication state stream

### AccountService
- Fetches account details
- Retrieves balance
- Loads transaction history

### TransferService
- Initiates money transfers
- Generates unique idempotency keys

### RewardService
- Retrieves reward history
- Gets total reward points

## Error Handling

The application handles various error scenarios:
- Network errors
- Validation errors
- Authentication failures
- Authorization failures
- Account not found
- Insufficient balance
- Duplicate transfers

All errors are displayed to the user with actionable messages.

## Styling

The application uses:
- CSS-in-JS for component styles
- Global styles in `src/styles.css`
- Responsive design (mobile-friendly)
- Color gradients for modern UI
- Smooth animations and transitions

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### Cannot connect to backend
- Verify backend is running on `http://localhost:8080`
- Check CORS configuration on backend
- Ensure authentication credentials are correct

### Login fails
- Verify username and password are correct
- Check backend is running and accessible
- Check browser console for error details

### Transfers fail
- Ensure sufficient balance
- Verify destination account exists
- Check if both accounts are active

## Development

```bash
# Start dev server with hot reload
npm start

# Run tests
npm test

# Build for production
npm run build

# Serve SSR build
npm run serve:ssr:mts-front-end
```

## License

© 2024 Money Transfer System. All rights reserved.

## Support

For issues and questions, please refer to the backend API documentation or contact the development team.
