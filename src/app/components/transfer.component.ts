import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { AccountService } from '../services/account.service';
import { TransferService } from '../services/transfer.service';
import { TransferResponse, AccountResponse } from '../models';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="transfer-container">
      <!-- Navigation -->
      <div class="navigation">
        <button (click)="goBack()" class="btn btn-outline-secondary">← Back to Dashboard</button>
      </div>

      <div class="transfer-content">
        <h1>Money Transfer</h1>

        <!-- Transfer Form -->
        <div class="transfer-card">
          <form [formGroup]="transferForm" (ngSubmit)="onSubmit()">
            <!-- From Account (Read-only) -->
            <div class="form-group">
              <label for="fromAccount">From Account</label>
              <input
                id="fromAccount"
                type="text"
                [value]="
                  (account?.accountId || '') +
                  ' - ' +
                  (account?.holderName || '') +
                  ' (' +
                  (account?.balance | currency:'INR':'₹') +
                  ')'
                "
                readonly
                class="form-control readonly"
              />
              <small class="form-text">Your current account</small>
            </div>

            <!-- To Account -->
            <div class="form-group">
              <label for="toAccountId">To Account ID</label>
              <input
                id="toAccountId"
                type="number"
                formControlName="toAccountId"
                placeholder="Enter destination account ID"
                class="form-control"
              />
              <span class="error" *ngIf="isFieldInvalid('toAccountId')">
                Destination account ID is required
              </span>
            </div>

            <!-- Amount -->
            <div class="form-group">
              <label for="amount">Amount</label>
              <div class="input-group">
                <span class="input-group-text">$</span>
                <input
                  id="amount"
                  type="number"
                  formControlName="amount"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  class="form-control"
                />
              </div>
              <span class="error" *ngIf="isFieldInvalid('amount')">
                {{ getAmountError() }}
              </span>
            </div>

            <!-- Error Alert -->
            <div class="alert alert-danger" *ngIf="errorMessage">
              {{ errorMessage }}
            </div>

            <!-- Form Actions -->
            <div class="form-actions">
              <button
                type="button"
                (click)="resetForm()"
                class="btn btn-outline-secondary"
              >
                Clear
              </button>
              <button
                type="submit"
                [disabled]="!transferForm.valid || isLoading"
                class="btn btn-primary"
              >
                {{ isLoading ? 'Processing...' : 'Proceed to Confirmation' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Confirmation Modal -->
      <div class="modal-overlay" *ngIf="showConfirmation && transferResponse">
        <div class="modal-content">
          <div [ngClass]="'modal-' + transferResponse.status.toLowerCase()">
            <div class="modal-header">
              <h2>
                {{
                  transferResponse.status === 'SUCCESS'
                    ? '✓ Transfer Successful'
                    : '✗ Transfer Failed'
                }}
              </h2>
            </div>
            <div class="modal-body">
              <p class="message">{{ transferResponse.message }}</p>
              <div class="transfer-details">
                <div class="detail-row">
                  <span>Transaction ID:</span>
                  <strong>{{ transferResponse.transactionId }}</strong>
                </div>
                <div class="detail-row">
                  <span>Amount:</span>
                  <strong>{{ transferResponse.amount | currency:'INR':'₹' }}</strong>
                </div>
                <div class="detail-row">
                  <span>Status:</span>
                  <strong
                    [ngClass]="
                      'status-' + transferResponse.status.toLowerCase()
                    "
                  >
                    {{ transferResponse.status }}
                  </strong>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button
                (click)="closeConfirmation()"
                class="btn btn-primary"
              >
                Done
              </button>
              <button
                *ngIf="transferResponse.status === 'SUCCESS'"
                (click)="startNewTransfer()"
                class="btn btn-outline-primary"
              >
                New Transfer
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Confirmation Dialog -->
      <div class="modal-overlay" *ngIf="showConfirmationDialog">
        <div class="modal-content confirmation-dialog">
          <div class="modal-header">
            <h2>Confirm Transfer</h2>
          </div>
          <div class="modal-body">
            <p>Please confirm the following transfer:</p>
            <div class="confirmation-details">
              <div class="detail-row">
                <span>From Account:</span>
                <strong>{{ account?.accountId }} - {{ account?.holderName }}</strong>
              </div>
              <div class="detail-row">
                <span>To Account ID:</span>
                <strong>{{ transferForm.get('toAccountId')?.value }}</strong>
              </div>
              <div class="detail-row">
                <span>Amount:</span>
                <strong class="amount">
                  {{ transferForm.get('amount')?.value | currency:'INR':'₹' }}
                </strong>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button
              (click)="cancelConfirmation()"
              class="btn btn-outline-secondary"
            >
              Cancel
            </button>
            <button
              (click)="confirmTransfer()"
              [disabled]="isLoading"
              class="btn btn-success"
            >
              {{ isLoading ? 'Processing...' : 'Confirm Transfer' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .transfer-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      padding: 2rem 1rem;
    }

    .navigation {
      max-width: 800px;
      margin: 0 auto 2rem;
    }

    .transfer-content {
      max-width: 800px;
      margin: 0 auto;
    }

    h1 {
      color: #333;
      margin-bottom: 2rem;
      font-size: 2rem;
      text-align: center;
    }

    .transfer-card {
      background: white;
      border-radius: 8px;
      padding: 2rem;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    label {
      display: block;
      margin-bottom: 0.5rem;
      color: #333;
      font-weight: 600;
    }

    .form-control {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 1rem;
      box-sizing: border-box;
      font-family: inherit;
    }

    .form-control:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .form-control.readonly {
      background-color: #f5f5f5;
      cursor: not-allowed;
    }

    .form-text {
      display: block;
      margin-top: 0.25rem;
      font-size: 0.875rem;
      color: #666;
    }

    .input-group {
      display: flex;
      align-items: center;
    }

    .input-group-text {
      padding: 0.75rem;
      background-color: #f5f5f5;
      border: 1px solid #ddd;
      border-right: none;
      border-radius: 4px 0 0 4px;
      font-weight: 600;
    }

    .input-group .form-control {
      border-radius: 0 4px 4px 0;
    }

    .error {
      color: #e74c3c;
      font-size: 0.875rem;
      margin-top: 0.25rem;
      display: block;
    }

    .alert {
      padding: 1rem;
      border-radius: 4px;
      margin-bottom: 1.5rem;
    }

    .alert-danger {
      background-color: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 2rem;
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

    .btn-primary {
      background-color: #667eea;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #5568d3;
      box-shadow: 0 4px 8px rgba(102, 126, 234, 0.3);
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

    .btn-success {
      background-color: #28a745;
      color: white;
    }

    .btn-success:hover:not(:disabled) {
      background-color: #218838;
    }

    .btn-outline-primary {
      border: 2px solid #667eea;
      color: #667eea;
      background: transparent;
    }

    .btn-outline-primary:hover {
      background-color: #667eea;
      color: white;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    /* Modal Styles */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
      max-width: 500px;
      width: 90%;
      animation: slideIn 0.3s ease-out;
    }

    @keyframes slideIn {
      from {
        transform: translateY(-50px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    .modal-header {
      padding: 1.5rem;
      border-bottom: 1px solid #eee;
    }

    .modal-header h2 {
      margin: 0;
      font-size: 1.25rem;
    }

    .modal-success .modal-header {
      background-color: #d4edda;
      color: #155724;
    }

    .modal-failed .modal-header {
      background-color: #f8d7da;
      color: #721c24;
    }

    .modal-body {
      padding: 1.5rem;
    }

    .message {
      margin: 0 0 1rem 0;
      font-size: 1rem;
      line-height: 1.5;
    }

    .transfer-details,
    .confirmation-details {
      background-color: #f9f9f9;
      border-radius: 4px;
      padding: 1rem;
      margin: 1rem 0;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      padding: 0.75rem 0;
      border-bottom: 1px solid #eee;
    }

    .detail-row:last-child {
      border-bottom: none;
    }

    .detail-row span {
      color: #666;
      font-weight: 500;
    }

    .detail-row strong {
      color: #333;
      word-break: break-all;
    }

    .amount {
      color: #667eea;
      font-size: 1.2rem;
    }

    .status-success {
      color: #28a745;
      background-color: #d4edda;
      padding: 0.25rem 0.5rem;
      border-radius: 3px;
    }

    .status-failed {
      color: #e74c3c;
      background-color: #f8d7da;
      padding: 0.25rem 0.5rem;
      border-radius: 3px;
    }

    .modal-footer {
      padding: 1.5rem;
      border-top: 1px solid #eee;
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
    }

    .confirmation-dialog {
      max-width: 400px;
    }

    @media (max-width: 768px) {
      .transfer-container {
        padding: 1rem;
      }

      .transfer-card {
        padding: 1.5rem;
      }

      h1 {
        font-size: 1.5rem;
      }

      .form-actions {
        flex-direction: column;
      }

      .btn {
        width: 100%;
      }

      .modal-footer {
        flex-direction: column;
      }
    }
  `]
})
export class TransferComponent implements OnInit {
  transferForm!: FormGroup;
  account: AccountResponse | null = null;
  currentUser: any = null;
  isLoading = false;
  errorMessage = '';
  showConfirmationDialog = false;
  showConfirmation = false;
  transferResponse: TransferResponse | null = null;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private accountService: AccountService,
    private transferService: TransferService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser) {
      this.router.navigate(['/login']);
      return;
    }

    this.transferForm = this.formBuilder.group({
      toAccountId: ['', [Validators.required, Validators.min(1)]],
      amount: ['', [Validators.required, Validators.min(0.01)]],
    });

    this.loadAccountDetails();
  }

  loadAccountDetails(): void {
    this.accountService.getAccount(this.currentUser.accountId).subscribe({
      next: (account) => {
        this.account = account;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage = 'Failed to load account details.';
        this.cdr.markForCheck();
      },
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.transferForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getAmountError(): string {
    const control = this.transferForm.get('amount');
    if (control?.hasError('required')) {
      return 'Amount is required';
    }
    if (control?.hasError('min')) {
      return 'Amount must be greater than 0';
    }
    return '';
  }

  resetForm(): void {
    this.transferForm.reset();
    this.errorMessage = '';
    this.cdr.markForCheck();
  }

  onSubmit(): void {
    if (this.transferForm.invalid) {
      return;
    }

    this.showConfirmationDialog = true;
    this.cdr.markForCheck();
  }

  cancelConfirmation(): void {
    this.showConfirmationDialog = false;
    this.cdr.markForCheck();
  }

  confirmTransfer(): void {
    if (this.transferForm.invalid) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    const transferRequest = {
      fromAccountId: this.currentUser.accountId,
      toAccountId: this.transferForm.get('toAccountId')?.value,
      amount: this.transferForm.get('amount')?.value,
      idempotencyKey: this.transferService.generateIdempotencyKey(),
    };

    this.transferService.transfer(transferRequest).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.transferResponse = response;
        this.showConfirmationDialog = false;
        this.showConfirmation = true;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Transfer failed. Please try again.';
        this.cdr.markForCheck();
      },
    });
  }

  closeConfirmation(): void {
    this.showConfirmation = false;
    this.transferResponse = null;
    this.cdr.markForCheck();
    this.goBack();
  }

  startNewTransfer(): void {
    this.showConfirmation = false;
    this.transferResponse = null;
    this.resetForm();
    this.loadAccountDetails();
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
