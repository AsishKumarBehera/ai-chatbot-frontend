import { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import ChatArea from '../components/ChatArea'

function Chat() {
  const [chats, setChats] = useState([])
  const [currentChat, setCurrentChat] = useState(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const navigate = useNavigate()

  const token = localStorage.getItem('token')
  const name = localStorage.getItem('name')

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }
    loadChats()
  }, [])

  const loadChats = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/chat/all`,
        {
          headers: { authorization: token }
        }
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
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/chat/create`,
        {},
        { headers: { authorization: token } }
      )
      setChats([response.data, ...chats])
      setCurrentChat(response.data)
    } catch (err) {
      console.log(err)
    }
  }

  const deleteChat = async (chatId) => {
    try {
      await axios.delete(
        `${import.meta.env.VITE_API_URL}/api/chat/${chatId}`,
        {
          headers: { authorization: token }
        }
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
  {/* 🔥 Mobile Header (OUTSIDE wrapper) */}
  <div className="mobile-header">
    <button onClick={() => setIsSidebarOpen(true)}>☰</button>
    <h3>AI Chat</h3>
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
    />

  </div>
</>
  )
}

export default Chat