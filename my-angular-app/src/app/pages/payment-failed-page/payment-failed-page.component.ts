import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-payment-failed-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="payment-failed">
      <div class="container">
        <div class="error-icon">✕</div>
        <h1>Payment Failed!</h1>
        <p>Unfortunately, your payment could not be processed.</p>
        <p class="message">Please check your payment details and try again.</p>
        <div class="actions">
          <a routerLink="/checkout" class="btn">Try Again</a>
          <a routerLink="/cart" class="btn secondary">Back to Cart</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .payment-failed {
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

    .error-icon {
      width: 100px;
      height: 100px;
      background-color: #dc3545;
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
      color: #dc3545;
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
      background-color: #dc3545;
      color: white;
    }

    .btn:hover {
      background-color: #c82333;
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
export class PaymentFailedPageComponent {}
