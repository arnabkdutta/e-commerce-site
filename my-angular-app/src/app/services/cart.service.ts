import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartSubject: BehaviorSubject<CartItem[]>;
  public cart: Observable<CartItem[]>;

  constructor() {
    const savedCart = localStorage.getItem('cart');
    this.cartSubject = new BehaviorSubject<CartItem[]>(
      savedCart ? JSON.parse(savedCart) : []
    );
    this.cart = this.cartSubject.asObservable();
  }

  public get cartValue(): CartItem[] {
    return this.cartSubject.value;
  }

  addToCart(item: CartItem) {
    const cart = this.cartValue;
    const existingItem = cart.find(c => c.id === item.id);

    if (existingItem) {
      existingItem.quantity += item.quantity;
    } else {
      cart.push(item);
    }

    this.updateCart(cart);
  }

  removeFromCart(itemId: string) {
    const cart = this.cartValue.filter(c => c.id !== itemId);
    this.updateCart(cart);
  }

  updateQuantity(itemId: string, quantity: number) {
    const cart = this.cartValue;
    const item = cart.find(c => c.id === itemId);

    if (item) {
      if (quantity <= 0) {
        this.removeFromCart(itemId);
      } else {
        item.quantity = quantity;
        this.updateCart(cart);
      }
    }
  }

  clearCart() {
    this.updateCart([]);
  }

  getTotalPrice(): number {
    return this.cartValue.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  private updateCart(cart: CartItem[]) {
    localStorage.setItem('cart', JSON.stringify(cart));
    this.cartSubject.next(cart);
  }
}
