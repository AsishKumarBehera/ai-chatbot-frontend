import { useState } from 'react';
import { createOrder, verifyPayment } from '../services/paymentService';

export default function UpgradeModal({ onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleUpgrade() {
    setLoading(true);
    setError(null);

    try {
      // Step 1: Get order from backend
      const { orderId, amount, currency, keyId } = await createOrder();

      // Step 2: Open Razorpay checkout
      const options = {
        key: keyId,
        amount,
        currency,
        name: 'Your Chatbot',
        description: 'Pro Plan',
        order_id: orderId,
        handler: async function (response) {
          // Step 3: Verify on backend
          const result = await verifyPayment(response);
          if (result.success) {
            onSuccess(); // e.g. update user state, redirect
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
        theme: { color: '#6366f1' },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (res) => {
        setError(res.error.description);
        setLoading(false);
      });
      rzp.open();

    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <div>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <button onClick={handleUpgrade} disabled={loading}>
        {loading ? 'Processing...' : 'Upgrade to Pro — ₹499/mo'}
      </button>
    </div>
  );
}