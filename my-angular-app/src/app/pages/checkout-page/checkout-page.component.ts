import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-checkout-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './checkout-page.component.html',
  styleUrl: './checkout-page.component.css'
})
export class CheckoutPageComponent implements OnInit {
  cartItems: any[] = [];
  totalPrice = 0;
  paymentMethod = 'credit-card';
  formData = {
    fullName: '',
    email: '',
    address: '',
    city: '',
    postalCode: '',
    cardNumber: '',
    expiry: '',
    cvv: ''
  };
  loading = false;

  constructor(
    private cartService: CartService,
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    this.cartService.cart.subscribe(items => {
      this.cartItems = items;
      this.totalPrice = this.cartService.getTotalPrice();
    });
  }

  submitOrder() {
    this.loading = true;
    const orderData = {
      items: this.cartItems,
      totalPrice: this.totalPrice,
      shippingInfo: {
        fullName: this.formData.fullName,
        email: this.formData.email,
        address: this.formData.address,
        city: this.formData.city,
        postalCode: this.formData.postalCode
      },
      paymentMethod: this.paymentMethod
    };

    this.apiService.createOrder(orderData).subscribe({
      next: (response) => {
        this.cartService.clearCart();
        this.router.navigate(['/order-confirmation', response.orderId]);
      },
      error: (err) => {
        this.loading = false;
        alert('Error creating order: ' + err.message);
      }
    });
  }
}
