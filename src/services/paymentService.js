const BASE_URL = 'http://localhost:5000/api';

export async function createOrder() {
  const res = await fetch(`${BASE_URL}/create-order`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to create order');
  return res.json(); // { orderId, amount, currency, keyId }
}

export async function verifyPayment(paymentData) {
  const res = await fetch(`${BASE_URL}/verify-payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(paymentData),
  });
  if (!res.ok) throw new Error('Payment verification failed');
  return res.json();
}