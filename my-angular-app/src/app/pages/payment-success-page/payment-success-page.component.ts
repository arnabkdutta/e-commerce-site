import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-payment-success-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="payment-success">
      <div class="container">
        <div class="success-icon">✓</div>
        <h1>Payment Successful!</h1>
        <p>Your payment has been processed successfully.</p>
        <p class="message">You will receive an email confirmation shortly.</p>
        <div class="actions">
          <a routerLink="/orders" class="btn">View Your Orders</a>
          <a routerLink="/products" class="btn secondary">Continue Shopping</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .payment-success {
      min-height: calc(100vh - 200px);
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .container {
      background-color: white;
      border-radius: 8px;
      padding: 60px 40px;
      text-align: center;
      max-width: 500px;
    }

    .success-icon {
      width: 100px;
      height: 100px;
      background-color: #28a745;
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 60px;
      margin: 0 auto 20px;
    }

    h1 {
      font-size: 32px;
      color: #333;
      margin: 20px 0 10px;
    }

    p {
      font-size: 16px;
      color: #666;
      margin: 10px 0;
    }

    .message {
      color: #28a745;
      font-weight: bold;
      margin: 20px 0 30px;
    }

    .actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 30px;
    }

    .btn {
      display: inline-block;
      padding: 12px 20px;
      text-decoration: none;
      border-radius: 4px;
      font-size: 16px;
      cursor: pointer;
    }

    .btn {
      background-color: #007bff;
      color: white;
    }

    .btn:hover {
      background-color: #0056b3;
    }

    .btn.secondary {
      background-color: #6c757d;
      color: white;
    }

    .btn.secondary:hover {
      background-color: #5a6268;
    }
  `]
})
export class PaymentSuccessPageComponent {}
