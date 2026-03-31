import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from "./pages/Login"
import Register from "./pages/Register"
import Chat from "./pages/Chat"
import Upgrade from "./pages/Upgrade"

// Protected route — redirects to /login if not logged in
function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token') // or however you store auth
  return token ? children : <Navigate to="/login" />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/login'    element={<Login />} />
        <Route path='/register' element={<Register />} />

        {/* Protected routes */}
        <Route path='/chat' element={
          <ProtectedRoute>
            <Chat />
          </ProtectedRoute>
        } />
        <Route path='/upgrade' element={
          <ProtectedRoute>
            <Upgrade />
          </ProtectedRoute>
        } />

        <Route path='/' element={<Navigate to='/login' />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App