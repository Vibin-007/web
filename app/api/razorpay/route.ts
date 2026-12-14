import { NextResponse } from "next/server";
import Razorpay from "razorpay";

// Initialize Razorpay with your secret keys
const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { amount } = body; // The total cart amount in INR

    // Razorpay expects the amount in the smallest currency unit (paise). So we multiply by 100.
    const options = {
      amount: Math.round(amount * 100), 
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    // Create the secure order on Razorpay's servers
    const order = await razorpay.orders.create(options);
    
    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error("Razorpay Error:", error);
    return NextResponse.json(
      { success: false, message: "Payment creation failed" },
      { status: 500 }
    );
  }
}