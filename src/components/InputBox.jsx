import { useState } from 'react'

function InputBox({ sendMessage, loading }) {
  const [message, setMessage] = useState('')

  const handleSend = () => {
    if (!message.trim() || loading) return
    sendMessage(message)
    setMessage('')
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="input-area">
      <textarea
        className="input-box"
        placeholder="Message Claude..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKey}
        rows={1}
      />
      <button
        className="send-btn"
        onClick={handleSend}
        disabled={loading}
      >
        {loading ? '...' : 'Send'}
      </button>
    </div>
  )
}

export default InputBox