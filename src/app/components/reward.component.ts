import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { RewardService } from '../services/reward.service';
import { RewardResponse } from '../models';

@Component({
  selector: 'app-reward',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="reward-container">
      <!-- Navigation -->
      <div class="navigation">
        <button (click)="goBack()" class="btn btn-outline-secondary">← Back to Dashboard</button>
      </div>

      <div class="reward-content">
        <h1>🎁 Reward History</h1>

        <!-- Loading State -->
        <div class="loading" *ngIf="isLoading">
          <div class="spinner"></div>
          <p>Loading rewards...</p>
        </div>

        <!-- Error State -->
        <div class="alert alert-danger" *ngIf="errorMessage">
          {{ errorMessage }}
          <button (click)="loadRewards()" class="btn btn-sm btn-outline-danger">
            Retry
          </button>
        </div>

        <!-- Total Rewards Card -->
        <div class="total-rewards-card" *ngIf="!isLoading && totalRewards !== null">
          <div class="card-content">
            <span class="label">Total Reward Points</span>
            <div class="total-amount">{{ totalRewards }}</div>
          </div>
        </div>

        <!-- Empty State -->
        <div class="empty-state" *ngIf="!isLoading && !errorMessage && rewards.length === 0">
          <p>🎯 No rewards yet. Start transferring money to earn points!</p>
        </div>

        <!-- Rewards Table -->
        <div class="table-responsive" *ngIf="!isLoading && rewards.length > 0">
          <table class="rewards-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Points Earned</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let reward of rewards">
                <td class="date-cell">
                  {{ formatDate(reward.createdOn) }}
                </td>
                <td class="points-cell">
                  <span class="points-badge">{{ reward.pointsEarned }}</span>
                </td>
                <td class="description-cell">
                  {{ reward.description }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Reward Information -->
        <div class="info-section" style="display:none;">
          <h3>💡 How Rewards Work</h3>
          <div class="info-content">
            <p>You earn reward points on successful money transfers:</p>
            <ul>
              <li><strong>1 point</strong> per $100 transferred (rounded down)</li>
              <li>Example: Transfer $250 → Earn <strong>2 points</strong></li>
              <li>Transfers under $100 → <strong>0 points</strong></li>
              <li>Failed transfers → <strong>No points</strong></li>
              <li>Self-transfers → <strong>No points</strong></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .reward-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      padding: 2rem 1rem;
    }

    .navigation {
      max-width: 1200px;
      margin: 0 auto 2rem;
    }

    .reward-content {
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
      border-top: 4px solid #ffc107;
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

    .total-rewards-card {
      background: linear-gradient(135deg, #ffc107 0%, #ff9800 100%);
      color: white;
      border-radius: 8px;
      padding: 2rem;
      box-shadow: 0 4px 12px rgba(255, 193, 7, 0.3);
      margin-bottom: 2rem;
    }

    .card-content {
      text-align: center;
    }

    .label {
      display: block;
      font-size: 1rem;
      opacity: 0.9;
      margin-bottom: 0.5rem;
    }

    .total-amount {
      font-size: 3.5rem;
      font-weight: bold;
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
      margin-bottom: 2rem;
    }

    .rewards-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.95rem;
    }

    .rewards-table thead {
      background: linear-gradient(135deg, #ffc107 0%, #ff9800 100%);
      color: white;
    }

    .rewards-table th {
      padding: 1rem;
      text-align: left;
      font-weight: 600;
    }

    .rewards-table td {
      padding: 1rem;
      border-bottom: 1px solid #eee;
    }

    .rewards-table tbody tr:hover {
      background-color: #fffbf0;
    }

    .date-cell {
      font-size: 0.9rem;
      color: #666;
      font-family: monospace;
    }

    .points-cell {
      text-align: center;
    }

    .points-badge {
      background-color: #ffc107;
      color: white;
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-weight: bold;
      font-size: 1.1rem;
    }

    .description-cell {
      color: #666;
      font-size: 0.9rem;
    }

    .details-section {
      background: white;
      border-radius: 8px;
      padding: 2rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      margin-bottom: 2rem;
    }

    .summary-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1rem;
    }

    .stat {
      background: linear-gradient(135deg, #ffc107 0%, #ff9800 100%);
      color: white;
      padding: 1.5rem;
      border-radius: 8px;
      text-align: center;
      box-shadow: 0 2px 4px rgba(255, 193, 7, 0.2);
    }

    .stat .label {
      font-size: 0.9rem;
      opacity: 0.9;
      margin-bottom: 0.5rem;
    }

    .stat .value {
      display: block;
      font-size: 1.8rem;
      font-weight: bold;
    }

    .stat .value.highlight {
      font-size: 2.2rem;
    }

    .info-section {
      background: white;
      border-radius: 8px;
      padding: 2rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      border-left: 4px solid #ffc107;
    }

    .info-content {
      color: #666;
      line-height: 1.8;
    }

    .info-content p {
      margin-bottom: 1rem;
    }

    .info-content ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .info-content li {
      padding: 0.5rem 0;
      padding-left: 1.5rem;
      position: relative;
    }

    .info-content li:before {
      content: '✓';
      position: absolute;
      left: 0;
      color: #ffc107;
      font-weight: bold;
    }

    @media (max-width: 768px) {
      .reward-container {
        padding: 1rem;
      }

      h1 {
        font-size: 1.5rem;
      }

      .table-responsive {
        font-size: 0.85rem;
      }

      .rewards-table th,
      .rewards-table td {
        padding: 0.75rem 0.5rem;
      }

      .summary-stats {
        grid-template-columns: 1fr;
      }

      .total-amount {
        font-size: 2.5rem;
      }
    }
  `]
})
export class RewardComponent implements OnInit {
  rewards: RewardResponse[] = [];
  totalRewards: number | null = null;
  currentUser: any = null;
  isLoading = true;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private rewardService: RewardService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadRewards();
  }

  loadRewards(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.rewardService.getRewardHistory(this.currentUser.accountId).subscribe({
      next: (rewards) => {
        this.rewards = rewards.sort((a, b) => {
          return new Date(b.createdOn).getTime() - new Date(a.createdOn).getTime();
        });
        this.loadTotalRewards();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Failed to load reward history.';
        this.cdr.markForCheck();
      },
    });
  }

  loadTotalRewards(): void {
    this.rewardService.getTotalRewards(this.currentUser.accountId).subscribe({
      next: (total) => {
        this.totalRewards = total;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Failed to load total rewards.';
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
    });
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
