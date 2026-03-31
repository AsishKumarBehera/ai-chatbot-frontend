import UpgradeButton from '../components/UpgradeButton'  // ← not UpgradeModal
import { useNavigate } from 'react-router-dom'

export default function Upgrade() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  function handleSuccess() {
    navigate('/chat')
  }

  return (
    <div>
      <h2>Upgrade to Pro</h2>
      <p>Get unlimited access to the AI chatbot.</p>
      <UpgradeButton token={token} onSuccess={handleSuccess} />
    </div>
  )
}