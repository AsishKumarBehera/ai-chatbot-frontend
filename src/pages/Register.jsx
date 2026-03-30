import { useState } from 'react'
import axios from 'axios'
import API_URL from '../config'
import { useNavigate } from 'react-router-dom'

function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleRegister = async () => {
  try {
    await axios.post(`${API_URL}/api/auth/register`, {
      name,
      email,
      password
    })

    navigate('/login')
  } catch (err) {
    setError(err.response.data.message)
  }
}

  return (
    <div className="login-wrapper">
      <div className="login-box">
        <h1>Create Account</h1>
        {error && <p className="error-text">{error}</p>}
        <input
          type="text"
          placeholder="Enter name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="email"
          placeholder="Enter email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button onClick={handleRegister}>Register</button>
        <p className="switch-text">
        Already have account? <span onClick={() => navigate('/login')}>Sign In</span>
      </p>
      </div>
    </div>
  )
}

export default Register