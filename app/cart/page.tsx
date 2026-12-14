'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import { useCart } from '@/store/useCart';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function CartPage() {
  const { items, removeItem, updateQuantity } = useCart();
  const { user } = useUser();
  const [isProcessing, setIsProcessing] = useState(false);

  const cartTotal = items.reduce((total, item) => total + (item.price * item.quantity), 0);

  const handleCheckout = async () => {
    setIsProcessing(true);

    const isLoaded = await loadRazorpayScript();
    if (!isLoaded) {
      alert("Payment system failed to load. Please check your internet connection.");
      setIsProcessing(false);
      return;
    }

    try {
      const response = await fetch('/api/razorpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: cartTotal }),
      });
      const data = await response.json();

      if (!data.success) {
        alert("Failed to create secure order. Please try again.");
        setIsProcessing(false);
        return;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "AVURAA ESSENTIALS",
        description: "Premium Modest Wear",
        order_id: data.order.id, 
        handler: function (response: any) {
          console.log("Payment Success!", response);
          alert("Payment Successful! Your order has been placed.");
        },
        prefill: {
          name: user?.fullName || "",
          email: user?.primaryEmailAddress?.emailAddress || "",
        },
        theme: {
          color: "#000000", 
        },
      };

      const paymentObject = new (window as any).Razorpay(options);
      paymentObject.open();

    } catch (error) {
      console.error(error);
      alert("Something went wrong with the payment gateway.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FDFCF8] flex flex-col font-sans text-stone-900">
      <div className="w-full bg-black text-white text-[8px] md:text-[9px] tracking-[0.2em] uppercase text-center py-2">
        Free shipping on all orders over ₹5000 • Worldwide Delivery Available
      </div>
      
      <Navbar />

      <div className="w-full max-w-[1400px] mx-auto px-4 md:px-8 py-16 md:py-24 flex-1">
        <h1 className="text-3xl md:text-5xl font-serif uppercase tracking-widest text-center mb-16">
          Your Shopping Bag
        </h1>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border-t border-b border-stone-200 my-10">
            <p className="text-sm tracking-widest uppercase text-stone-500 mb-8">Your bag is currently empty.</p>
            <Link href="/shop" className="bg-black text-white px-10 py-5 text-[10px] tracking-[0.2em] uppercase hover:bg-stone-800 transition-colors">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-24">
            
            {/* Left Side: Cart Items */}
            <div className="w-full lg:w-2/3 flex flex-col gap-10">
              <div className="hidden md:grid grid-cols-12 gap-4 border-b border-stone-200 pb-4 text-[10px] tracking-widest uppercase text-stone-400">
                <div className="col-span-6">Product</div>
                <div className="col-span-3 text-center">Quantity</div>
                <div className="col-span-3 text-right">Total</div>
              </div>

              {items.map((item) => (
                // 🔥 We use both ID and Size for the unique key to prevent React rendering bugs!
                <div key={`${item._id}-${item.size}`} className="flex flex-col md:grid md:grid-cols-12 gap-6 items-center border-b border-stone-200 pb-8">
                  
                  {/* Image & Title */}
                  <div className="col-span-6 flex gap-6 w-full">
                    <Link href={`/product/${item.slug}`} className="w-24 md:w-32 aspect-[3/4] bg-stone-100 overflow-hidden shrink-0 group">
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    </Link>
                    <div className="flex flex-col justify-center py-2">
                      <h3 className="text-xs md:text-sm tracking-widest uppercase mb-1">{item.name}</h3>
                      <p className="text-[10px] text-stone-500 tracking-widest uppercase mb-1">Size: {item.size}</p>
                      <p className="text-[10px] text-stone-500 tracking-widest uppercase mb-3">₹{item.price.toLocaleString('en-IN')} INR</p>
                      <button 
                        onClick={() => removeItem(item._id, item.size)}
                        className="text-[9px] tracking-[0.1em] text-stone-400 uppercase hover:text-black w-fit border-b border-transparent hover:border-black transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Quantity Controls (Now using size!) */}
                  <div className="col-span-3 w-full md:w-auto flex justify-between md:justify-center items-center">
                    <span className="md:hidden text-[10px] tracking-widest uppercase text-stone-500">Qty:</span>
                    <div className="flex items-center border border-stone-300 w-fit">
                      <button 
                        onClick={() => updateQuantity(item._id, item.size, item.quantity - 1)}
                        className="px-3 py-1.5 text-stone-500 hover:text-black hover:bg-stone-50 transition-colors"
                      >
                        −
                      </button>
                      <span className="px-3 py-1.5 text-xs w-8 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item._id, item.size, item.quantity + 1)}
                        className="px-3 py-1.5 text-stone-500 hover:text-black hover:bg-stone-50 transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="col-span-3 w-full md:w-auto flex justify-between md:justify-end items-center">
                    <span className="md:hidden text-[10px] tracking-widest uppercase text-stone-500">Total:</span>
                    <span className="text-sm">₹{(item.price * item.quantity).toLocaleString('en-IN')} INR</span>
                  </div>

                </div>
              ))}
            </div>

            {/* Right Side: Order Summary & Payment */}
            <div className="w-full lg:w-1/3">
              <div className="bg-stone-50 p-8 md:p-10 flex flex-col gap-6 sticky top-32">
                <h2 className="text-xs tracking-widest uppercase border-b border-stone-200 pb-4">Order Summary</h2>
                
                <div className="flex justify-between text-sm">
                  <span className="text-stone-600">Subtotal</span>
                  <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm border-b border-stone-200 pb-6">
                  <span className="text-stone-600">Shipping</span>
                  <span className="text-[10px] tracking-widest uppercase text-stone-500">Calculated at next step</span>
                </div>
                
                <div className="flex justify-between text-xl font-serif pt-2 mb-4">
                  <span>Total</span>
                  <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>

                <p className="text-[9px] text-stone-500 leading-relaxed mb-2">
                  Taxes and shipping calculated at checkout. By proceeding, you agree to our Terms of Service.
                </p>

                <button 
                  onClick={handleCheckout}
                  disabled={isProcessing}
                  className="w-full bg-black text-white py-5 text-[10px] tracking-[0.2em] uppercase font-medium hover:bg-stone-800 transition-colors disabled:opacity-50"
                >
                  {isProcessing ? 'Processing Securely...' : 'Checkout Securely'}
                </button>
                
                {/* Trust Badges */}
                <div className="flex flex-col items-center gap-2 mt-4">
                  <p className="text-[8px] text-stone-400 tracking-[0.2em] uppercase flex items-center gap-2">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                    Guaranteed Safe & Secure Checkout
                  </p>
                  <p className="text-[8px] text-stone-400 tracking-[0.2em] uppercase">
                    Powered by Razorpay
                  </p>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* 🖤 PREMIUM FOOTER */}
      <footer className="w-full bg-[#1A1A1A] text-white py-20 px-8 md:px-16 mt-auto">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="flex flex-col">
            <h2 className="text-2xl font-serif tracking-[0.3em] uppercase mb-6">AVURAA</h2>
            <p className="text-[10px] text-stone-400 leading-relaxed max-w-xs">
              Modern modest wear crafted with contemporary elegance. Designed for the everyday elevated.
            </p>
          </div>
          
          <div className="flex flex-col gap-4">
            <h4 className="text-[9px] tracking-[0.3em] uppercase text-stone-500 mb-2">Boutique</h4>
            <Link href="/shop" className="text-[10px] uppercase tracking-widest text-stone-300 hover:text-white transition-colors">All Products</Link>
            <Link href="/abaya" className="text-[10px] uppercase tracking-widest text-stone-300 hover:text-white transition-colors">Abayas</Link>
            <Link href="/collections" className="text-[10px] uppercase tracking-widest text-stone-300 hover:text-white transition-colors">Collections</Link>
          </div>

          <div className="flex flex-col gap-4">
            <h4 className="text-[9px] tracking-[0.3em] uppercase text-stone-500 mb-2">Assistance</h4>
            <Link href="/contact" className="text-[10px] uppercase tracking-widest text-stone-300 hover:text-white transition-colors">Contact Us</Link>
            <Link href="/shipping" className="text-[10px] uppercase tracking-widest text-stone-300 hover:text-white transition-colors">Shipping & Returns</Link>
            <Link href="/faq" className="text-[10px] uppercase tracking-widest text-stone-300 hover:text-white transition-colors">FAQ</Link>
          </div>

          <div className="flex flex-col">
            <h4 className="text-[9px] tracking-[0.3em] uppercase text-stone-500 mb-6">Newsletter</h4>
            <div className="flex border-b border-stone-600 pb-2">
              <input 
                type="email" 
                placeholder="EMAIL ADDRESS" 
                className="bg-transparent w-full text-[10px] tracking-widest text-white outline-none placeholder:text-stone-600"
              />
              <button className="text-[9px] tracking-[0.2em] uppercase hover:text-stone-400 transition-colors">Submit</button>
            </div>
          </div>
        </div>
        
        <div className="w-full mt-24 pt-8 border-t border-stone-800 text-center flex flex-col items-center">
          <p className="text-[8px] tracking-[0.3em] uppercase text-stone-600">
            © 2026 AVURAA ESSENTIALS. All Rights Reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}