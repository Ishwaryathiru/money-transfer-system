import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { AccountService } from '../services/account.service';
import { AccountResponse } from '../models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dashboard-container">
      <!-- Navbar -->
      <nav class="navbar">
        <div class="navbar-content">
          <h1>Money Transfer System</h1>
          <div class="navbar-actions">
            <span class="user-info">{{ account?.holderName }}</span>
            <button (click)="logout()" class="btn btn-outline-danger">Logout</button>
          </div>
        </div>
      </nav>

      <!-- Main Content -->
      <div class="main-content">
        <div class="welcome-section">
          <h2>Welcome, {{ account?.holderName }}!</h2>
          <p>Account ID: {{ account?.accountId }}</p>
        </div>

        <!-- Balance Card -->
        <div class="balance-card">
          <div class="card-header">
            <h3>Current Balance</h3>
          </div>
          <div class="card-body">
            <div class="balance-amount">{{ account?.balance | currency:'INR':'₹' }}</div>
            <div class="account-status" [ngClass]="'status-' + (account?.status | lowercase)">
              Status: {{ account?.status }}
            </div>
            <div class="reward-points" *ngIf="account">
              <span>Reward Points: </span>
              <strong>{{ account.rewardPoints }}</strong>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="action-buttons">
          <button (click)="navigateTo('/transfer')" class="btn btn-primary btn-lg">
            💸 Transfer Money
          </button>
          <button (click)="navigateTo('/history')" class="btn btn-info btn-lg">
            📊 Transaction History
          </button>
          <button (click)="navigateTo('/rewards')" class="btn btn-success btn-lg">
            🎁 Rewards
          </button>
        </div>

        <!-- Loading State -->
        <div class="loading" *ngIf="isLoading">
          <div class="spinner"></div>
          <p>Loading your account details...</p>
        </div>

        <!-- Error State -->
        <div class="alert alert-danger" *ngIf="errorMessage">
          {{ errorMessage }}
          <button (click)="loadAccountDetails()" class="btn btn-sm btn-outline-danger">
            Retry
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background-color: #f5f7fa;
    }

    .navbar {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 1rem 0;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .navbar-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .navbar h1 {
      margin: 0;
      font-size: 1.5rem;
    }

    .navbar-actions {
      display: flex;
      gap: 1rem;
      align-items: center;
    }

    .user-info {
      font-weight: 500;
    }

    .main-content {
      flex: 1;
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem 1rem;
      width: 100%;
    }

    .welcome-section {
      margin-bottom: 2rem;
    }

    .welcome-section h2 {
      color: #333;
      margin: 0 0 0.5rem 0;
      font-size: 2rem;
    }

    .welcome-section p {
      color: #666;
      margin: 0;
      font-size: 1rem;
    }

    .balance-card {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      margin-bottom: 2rem;
      overflow: hidden;
    }

    .card-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 1.5rem;
    }

    .card-header h3 {
      margin: 0;
      font-size: 1.25rem;
    }

    .card-body {
      padding: 2rem;
    }

    .balance-amount {
      font-size: 3rem;
      font-weight: bold;
      color: #667eea;
      margin-bottom: 1rem;
    }

    .account-status {
      display: inline-block;
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.875rem;
      font-weight: 600;
      margin-bottom: 1rem;
    }

    .status-active {
      background-color: #d4edda;
      color: #155724;
    }

    .status-locked {
      background-color: #fff3cd;
      color: #856404;
    }

    .status-closed {
      background-color: #f8d7da;
      color: #721c24;
    }

    .reward-points {
      font-size: 1.1rem;
      color: #666;
      margin-top: 1rem;
    }

    .reward-points strong {
      color: #ffc107;
      font-size: 1.3rem;
    }

    .action-buttons {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .btn {
      padding: 1rem;
      border: none;
      border-radius: 4px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
    }

    .btn-lg {
      padding: 1.5rem;
      font-size: 1.1rem;
    }

    .btn-primary {
      background-color: #667eea;
      color: white;
    }

    .btn-primary:hover {
      background-color: #5568d3;
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(102, 126, 234, 0.3);
    }

    .btn-info {
      background-color: #17a2b8;
      color: white;
    }

    .btn-info:hover {
      background-color: #138496;
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(23, 162, 184, 0.3);
    }

    .btn-success {
      background-color: #28a745;
      color: white;
    }

    .btn-success:hover {
      background-color: #218838;
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(40, 167, 69, 0.3);
    }

    .btn-outline-danger {
      border: 2px solid #e74c3c;
      color: #e74c3c;
      background: transparent;
    }

    .btn-outline-danger:hover {
      background-color: #e74c3c;
      color: white;
    }

    .btn-sm {
      padding: 0.5rem 1rem;
      font-size: 0.875rem;
    }

    .loading {
      text-align: center;
      padding: 2rem;
    }

    .spinner {
      display: inline-block;
      width: 40px;
      height: 40px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .alert {
      padding: 1rem;
      border-radius: 4px;
      margin-bottom: 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .alert-danger {
      background-color: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    @media (max-width: 768px) {
      .main-content {
        padding: 1rem;
      }

      .welcome-section h2 {
        font-size: 1.5rem;
      }

      .balance-amount {
        font-size: 2rem;
      }

      .action-buttons {
        grid-template-columns: 1fr;
      }

      .navbar-content {
        flex-direction: column;
        gap: 1rem;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  account: AccountResponse | null = null;
  currentUser: any = null;
  isLoading = true;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private accountService: AccountService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    console.log('Dashboard: Current user:', this.currentUser);
    if (!this.currentUser) {
      console.log('Dashboard: No current user, redirecting to login');
      this.router.navigate(['/login']);
      return;
    }
    this.cdr.markForCheck();
    this.loadAccountDetails();
  }

  loadAccountDetails(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    console.log('Dashboard: Loading account details for ID:', this.currentUser?.accountId);
    this.accountService.getAccount(this.currentUser.accountId).subscribe({
      next: (account) => {
        console.log('Dashboard: Received account data:', account);
        this.account = account;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Dashboard: Failed to load account details:', error);
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Failed to load account details.';
        this.cdr.markForCheck();
      },
    });
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  logout(): void {
    this.authService.logout();
    this.cdr.markForCheck();
    this.router.navigate(['/login']);
  }
}
