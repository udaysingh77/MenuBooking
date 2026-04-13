import { useState } from 'react';
import { createPaymentOrder, verifyPayment } from '../api/client.js';

export default function useRazorpay() {
  const [loading, setLoading] = useState(false);

  const openPayment = async ({ items, tableNumber, couponCode, onSuccess, onFailure }) => {
    try {
      setLoading(true);

      // Server computes the real amount from DB prices + tax + coupon.
      const payload = items.map((it) => ({
        productId: it._id,
        quantity: it.quantity,
      }));

      const { razorpayOrderId, amount, keyId, pricing } = await createPaymentOrder({
        items: payload,
        couponCode,
      });

      const options = {
        key: keyId,
        amount: Math.floor(Number(amount)), // must be integer paise for Razorpay SDK
        currency: 'INR',
        name: 'The Culinary Editorial',
        description: `Order for Table ${tableNumber}`,
        order_id: razorpayOrderId,
        handler: async (response) => {
          try {
            const order = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              items: payload,
              tableNumber: String(tableNumber),
              couponCode: couponCode || null,
            });
            onSuccess(order, pricing);
          } catch {
            onFailure('Payment was received but order creation failed. Please contact staff.');
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            onFailure('Payment was cancelled.');
          },
        },
        theme: {
          color: '#ac2c00',
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        setLoading(false);
        onFailure(response.error?.description || 'Payment failed. Please try again.');
      });
      rzp.open();
    } catch (err) {
      setLoading(false);
      onFailure(err.response?.data?.error || 'Could not initiate payment. Please try again.');
    }
  };

  return { openPayment, loading, setLoading };
}
