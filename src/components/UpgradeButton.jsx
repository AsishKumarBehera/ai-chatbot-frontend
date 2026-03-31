import { useState } from 'react'
import axios from 'axios'

export default function UpgradeButton({ token, onSuccess }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleUpgrade() {
    setLoading(true)
    setError(null)

    try {
      // 1. Create order on backend
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/payment/create-order`,
        {},
        { headers: { authorization: token } }
      )

      // 2. Open Razorpay checkout
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'AI Chatbot',
        description: 'Pro Plan - ₹499/month',
        order_id: data.orderId,
        handler: async function (response) {
          // 3. Verify on backend
          const verify = await axios.post(
            `${import.meta.env.VITE_API_URL}/api/payment/verify-payment`,
            response,
            { headers: { authorization: token } }
          )
          if (verify.data.success) {
            onSuccess()  // tells Chat.jsx → setIsPro(true)
          }
        },
        modal: {
          ondismiss: () => setLoading(false)
        },
        theme: { color: '#6366f1' }
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', (res) => {
        setError(res.error.description)
        setLoading(false)
      })
      rzp.open()

    } catch (err) {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div>
      {error && <p style={{ color: 'red', fontSize: '14px' }}>{error}</p>}
      <button onClick={handleUpgrade} disabled={loading}>
        {loading ? 'Opening payment...' : '⚡ Upgrade to Pro — ₹499/mo'}
      </button>
    </div>
  )
}