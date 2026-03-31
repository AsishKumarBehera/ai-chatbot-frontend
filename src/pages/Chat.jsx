import { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import ChatArea from '../components/ChatArea'
import UpgradeButton from '../components/UpgradeButton'

const FREE_MESSAGE_LIMIT = 10  // ← set your free tier limit

function Chat() {
  const [chats, setChats] = useState([])
  const [currentChat, setCurrentChat] = useState(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isPro, setIsPro] = useState(false)           // ← add this
  const [showUpgrade, setShowUpgrade] = useState(false) // ← and this

  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const name = localStorage.getItem('name')

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }
    loadChats()
    checkUserPlan()  // ← check plan on mount
  }, [])

  // ← fetch user's plan from backend
  const checkUserPlan = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/user/plan`,
        { headers: { authorization: token } }
      )
      setIsPro(res.data.plan === 'pro')
    } catch (err) {
      console.log(err)
    }
  }

  const loadChats = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/chat/all`,
        { headers: { authorization: token } }
      )
      setChats(response.data)
      if (response.data.length > 0) {
        setCurrentChat(response.data[0])
      }
    } catch (err) {
      console.log(err)
    }
  }

  const newChat = async () => {
    // ← block free users from creating too many chats
    if (!isPro && chats.length >= FREE_MESSAGE_LIMIT) {
      setShowUpgrade(true)
      return
    }
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/chat/create`,
        {},
        { headers: { authorization: token } }
      )
      setChats([response.data, ...chats])
      setCurrentChat(response.data)
    } catch (err) {
      if (err.response?.status === 403) {
        setShowUpgrade(true)  // ← backend also blocks it
      }
      console.log(err)
    }
  }

  const deleteChat = async (chatId) => {
    try {
      await axios.delete(
        `${import.meta.env.VITE_API_URL}/api/chat/${chatId}`,
        { headers: { authorization: token } }
      )
      const updatedChats = chats.filter(chat => chat._id !== chatId)
      setChats(updatedChats)
      if (updatedChats.length > 0) {
        setCurrentChat(updatedChats[0])
      } else {
        setCurrentChat(null)
      }
    } catch (err) {
      console.log(err)
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('name')
    localStorage.removeItem('email')
    navigate('/login')
  }

  return (
    <>
      <div className="mobile-header">
        <button onClick={() => setIsSidebarOpen(true)}>☰</button>
        <h3>AI Chat</h3>
        {/* ← show upgrade button in header for free users */}
        {!isPro && (
  <button
    className="mobile-upgrade-btn"  {/* ← ADD THIS CLASS */}
    onClick={() => setShowUpgrade(true)}
  >
    ⚡ Upgrade
  </button>
)}
      </div>

      <div className="chat-wrapper">
        <Sidebar
          chats={chats}
          currentChat={currentChat}
          setCurrentChat={(chat) => {
            setCurrentChat(chat)
            setIsSidebarOpen(false)
          }}
          newChat={newChat}
          deleteChat={deleteChat}
          name={name}
          logout={logout}
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
          isPro={isPro}                          // ← pass down
          onUpgradeClick={() => setShowUpgrade(true)} // ← pass down
        />

        {isSidebarOpen && (
          <div
            className="overlay"
            onClick={() => setIsSidebarOpen(false)}
          ></div>
        )}

        <ChatArea
          currentChat={currentChat}
          setCurrentChat={setCurrentChat}
          setChats={setChats}
          chats={chats}
          token={token}
          isPro={isPro}                          // ← pass down
          onUpgradeNeeded={() => setShowUpgrade(true)} // ← pass down
        />

        {/* ← Upgrade modal overlay */}
        {showUpgrade && (
          <div className="upgrade-overlay">
            <div className="upgrade-box">
              <button
                className="close-btn"
                onClick={() => setShowUpgrade(false)}
              >✕</button>
              <h2>Upgrade to Pro</h2>
              <p>You've reached the free limit of {FREE_MESSAGE_LIMIT} chats.</p>
              <p>Get unlimited chats with Pro — ₹499/month.</p>
              <UpgradeButton
                token={token}
                onSuccess={() => {
                  setIsPro(true)
                  setShowUpgrade(false)
                }}
              />
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default Chat