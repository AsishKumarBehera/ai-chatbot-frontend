import { useState } from "react"
import axios from 'axios'
import API_URL from "../config";
import { useNavigate } from 'react-router-dom'

function Login() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleLogin = async () => {
  try {
    const response = await axios.post(`${API_URL}/api/auth/login`, {
      email,
      password
    })

    localStorage.setItem('token', response.data.token)
    localStorage.setItem('name', response.data.name)
    localStorage.setItem('email', response.data.email)

    navigate('/chat')
  } catch (err) {
    setError(err.response.data.message)
  }
}
    return (
        <>
        <div className="login-wrapper">
            <div className="login-box">
            <h1>Login</h1>
            {error && <p className="error-text">{error}</p>}
            <input type="email" placeholder="Enter email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input type="password" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button onClick={handleLogin}>Sign In</button>
            <p className="switch-text">
        No account? <span onClick={() => navigate('/register')}>Register</span>
      </p>
            </div>
        </div>
        </>
    )
}

export default Login;