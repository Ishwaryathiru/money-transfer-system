import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { AccountService } from '../services/account.service';
import { TransactionLog } from '../models';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="history-container">
      <!-- Navigation -->
      <div class="navigation">
        <button (click)="goBack()" class="btn btn-outline-secondary">← Back to Dashboard</button>
      </div>

      <div class="history-content">
        <h1>Transaction History</h1>

        <!-- Loading State -->
        <div class="loading" *ngIf="isLoading">
          <div class="spinner"></div>
          <p>Loading transactions...</p>
        </div>

        <!-- Error State -->
        <div class="alert alert-danger" *ngIf="errorMessage">
          {{ errorMessage }}
          <button (click)="loadTransactions()" class="btn btn-sm btn-outline-danger">
            Retry
          </button>
        </div>

        <!-- Empty State -->
        <div class="empty-state" *ngIf="!isLoading && !errorMessage && transactions.length === 0">
          <p>📊 No transactions yet</p>
        </div>

        <!-- Transactions Table -->
        <div class="table-responsive" *ngIf="!isLoading && transactions.length > 0">
          <table class="transactions-table">
            <thead>
              <tr>
                <th>Date/Time</th>
                <th>From</th>
                <th>To</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let transaction of transactions" [ngClass]="'row-' + transaction.status.toLowerCase()">
                <td class="date-cell">
                  {{ formatDate(transaction.createdOn) }}
                </td>
                <td class="account-cell">
                  {{ transaction.fromAccountId }}
                </td>
                <td class="account-cell">
                  {{ transaction.toAccountId }}
                </td>
                <td class="type-cell">
                  <span [ngClass]="getTypeClass(transaction)">
                    {{ getTransactionType(transaction) }}
                  </span>
                </td>
                <td class="amount-cell">
                  {{ transaction.amount | currency:'INR':'₹' }}
                </td>
                <td class="status-cell">
                  <span [ngClass]="getStatusClass(transaction.status)">
                    {{ transaction.status }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>


      </div>
    </div>
  `,
  styles: [`
    .history-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      padding: 2rem 1rem;
    }

    .navigation {
      max-width: 1200px;
      margin: 0 auto 2rem;
    }

    .history-content {
      max-width: 1200px;
      margin: 0 auto;
    }

    h1 {
      color: #333;
      margin-bottom: 2rem;
      font-size: 2rem;
      text-align: center;
    }

    h3 {
      color: #333;
      font-size: 1.25rem;
      margin-bottom: 1rem;
    }

    .btn {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 4px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
    }

    .btn-outline-secondary {
      border: 2px solid #6c757d;
      color: #6c757d;
      background: transparent;
    }

    .btn-outline-secondary:hover {
      background-color: #6c757d;
      color: white;
    }

    .btn-sm {
      padding: 0.5rem 1rem;
      font-size: 0.875rem;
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

    .loading {
      text-align: center;
      padding: 3rem 1rem;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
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
      margin-bottom: 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .alert-danger {
      background-color: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    .empty-state {
      text-align: center;
      padding: 3rem 1rem;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      color: #666;
      font-size: 1.1rem;
    }

    .table-responsive {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      overflow: auto;
    }

    .transactions-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.95rem;
    }

    .transactions-table thead {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .transactions-table th {
      padding: 1rem;
      text-align: left;
      font-weight: 600;
    }

    .transactions-table td {
      padding: 1rem;
      border-bottom: 1px solid #eee;
    }

    .transactions-table tbody tr:hover {
      background-color: #f9f9f9;
    }

    .transactions-table tbody tr.row-success:hover {
      background-color: #f0f8f5;
    }

    .transactions-table tbody tr.row-failed:hover {
      background-color: #faf7f5;
    }

    .date-cell {
      font-size: 0.9rem;
      color: #666;
      font-family: monospace;
    }

    .account-cell {
      font-weight: 500;
      color: #333;
    }

    .type-cell {
      text-align: center;
    }

    .amount-cell {
      font-weight: 600;
      font-size: 1.05rem;
    }

    .status-cell {
      text-align: center;
    }

    .debit {
      color: #e74c3c;
      background-color: #ffe6e6;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-weight: 600;
      font-size: 0.85rem;
    }

    .credit {
      color: #28a745;
      background-color: #e6ffe6;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-weight: 600;
      font-size: 0.85rem;
    }

    .success {
      background-color: #d4edda;
      color: #155724;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-weight: 600;
      font-size: 0.85rem;
    }

    .failed {
      background-color: #f8d7da;
      color: #721c24;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-weight: 600;
      font-size: 0.85rem;
    }

    .details-section {
      background: white;
      border-radius: 8px;
      padding: 2rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      margin-top: 2rem;
    }

    .summary-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1rem;
    }

    .stat {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 1.5rem;
      border-radius: 8px;
      text-align: center;
      box-shadow: 0 2px 4px rgba(102, 126, 234, 0.2);
    }

    .stat .label {
      display: block;
      font-size: 0.9rem;
      opacity: 0.9;
      margin-bottom: 0.5rem;
    }

    .stat .value {
      display: block;
      font-size: 1.8rem;
      font-weight: bold;
    }

    .stat .value.success {
      color: #28a745;
    }

    .stat .value.error {
      color: #e74c3c;
    }

    .stat .value.highlight {
      color: #ffc107;
    }

    @media (max-width: 768px) {
      .history-container {
        padding: 1rem;
      }

      h1 {
        font-size: 1.5rem;
      }

      .table-responsive {
        font-size: 0.85rem;
      }

      .transactions-table th,
      .transactions-table td {
        padding: 0.75rem 0.5rem;
      }

      .summary-stats {
        grid-template-columns: 1fr 1fr;
      }
    }
  `]
})
export class HistoryComponent implements OnInit {
  transactions: TransactionLog[] = [];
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
    if (!this.currentUser) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadTransactions();
  }

  loadTransactions(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.accountService.getTransactions(this.currentUser.accountId).subscribe({
      next: (transactions) => {
        this.transactions = transactions.sort((a, b) => {
          return new Date(b.createdOn).getTime() - new Date(a.createdOn).getTime();
        });
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Failed to load transactions.';
        this.cdr.markForCheck();
      },
    });
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }

  getTransactionType(transaction: TransactionLog): string {
    if (transaction.fromAccountId === this.currentUser.accountId) {
      return 'DEBIT';
    } else {
      return 'CREDIT';
    }
  }

  getTypeClass(transaction: TransactionLog): string {
    if (transaction.fromAccountId === this.currentUser.accountId) {
      return 'debit';
    } else {
      return 'credit';
    }
  }

  getStatusClass(status: string): string {
    return status.toLowerCase();
  }

  countSuccessful(): number {
    return this.transactions.filter((t) => t.status === 'SUCCESS').length;
  }

  countFailed(): number {
    return this.transactions.filter((t) => t.status === 'FAILED').length;
  }

  calculateTotalAmount(): number {
    return this.transactions
      .filter((t) => t.status === 'SUCCESS')
      .reduce((sum, t) => sum + t.amount, 0);
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
