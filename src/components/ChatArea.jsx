import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import API_URL from "../config"
import InputBox from './InputBox'
import ReactMarkdown from 'react-markdown'

function ChatArea({ currentChat, setCurrentChat, setChats, chats, token, isPro, onUpgradeNeeded }) {
    const [loading, setLoading] = useState(false)
    const messagesEndRef = useRef(null)

    const sendMessage = async (userMessage) => {
        let activeChat = currentChat

        if (!activeChat) {
            try {
                const response = await axios.post(
                    `${API_URL}/api/chat/create`,
                    {},
                    { headers: { authorization: token } }
                )
                activeChat = response.data
                setCurrentChat(activeChat)
                setChats(prev => [activeChat, ...prev])
            } catch (err) {
                console.log(err.message)
                return
            }
        }
        console.log('Step 1 - sending message:', userMessage)
        const updatedMessages = [
            ...(activeChat.messages || []),
            { role: 'user', content: userMessage }
        ]
        const updatedChat = { ...activeChat, messages: updatedMessages }
        setCurrentChat(updatedChat)
        setLoading(true)

        try {
            console.log('Step 2 - calling Groq API')
            const groqResponse = await axios.post(
                'https://api.groq.com/openai/v1/chat/completions',
                {
                    model: 'llama-3.3-70b-versatile',
                    messages: updatedMessages.map(m => ({
                        role: m.role,
                        content: m.content
                    }))
                },
                {
                    headers: {
                        'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
                        'Content-Type': 'application/json'
                    }
                }

            )
            console.log('Step 3 - Groq responded:', groqResponse.data)

            const assistantMessage = {
                role: 'assistant',
                content: groqResponse.data.choices[0].message.content
            }
            console.log('Step 4 - saving to backend')

            const finalMessages = [...updatedMessages, assistantMessage]

            const title = activeChat.title === 'New chat'
                ? userMessage.slice(0, 30)
                : activeChat.title

            const savedChat = await axios.put(
                `${API_URL}/api/chat/${activeChat._id}/message`,
                { messages: finalMessages, title },
                { headers: { authorization: token } }
            )

            console.log('Step 5 - saved to backend:', savedChat.data)

            setCurrentChat(savedChat.data)
            setChats(prev => {
                const exists = prev.find(c => c._id === savedChat.data._id)
                if (exists) {
                    return prev.map(c => c._id === savedChat.data._id ? savedChat.data : c)
                } else {
                    return [savedChat.data, ...prev]
                }
            })
        } catch (err) {
            console.log(JSON.stringify(err.response?.data))
            alert(JSON.stringify(err.response?.data || err.message))
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [currentChat?.messages])

    return (
        <div className="chat-area">
            <div className="chat-header">
                <h3>{currentChat ? currentChat.title : 'Select a chat'}</h3>
                {!isPro && (
    <button className="upgrade-header-btn" onClick={onUpgradeNeeded}>
      ⚡ Upgrade to Pro
    </button>
  )}
            </div>
            <div className="chat-messages">
                {!currentChat && (
                    <div className="empty-state">
                        <p>Select a chat or create a new one</p>
                    </div>
                )}
                {currentChat && currentChat.messages && currentChat.messages.map((msg, index) => (
  <div
    key={index}
    className={`message ${msg.role === 'user' ? 'user-message' : 'ai-message'}`}
  >
    <div className="message-bubble">
      {msg.role === 'user' ? (
        msg.content
      ) : (
        <ReactMarkdown>{msg.content}</ReactMarkdown>
      )}
    </div>
  </div>
))}
                {loading && (
                    <div className="message ai-message">
                        <div className="typing-bubble">
                            <div className="typing-dot"></div>
                            <div className="typing-dot"></div>
                            <div className="typing-dot"></div>
                        </div>
                    </div>
                )}
            </div>
            <div ref={messagesEndRef} />
            <InputBox sendMessage={sendMessage} loading={loading} />
        </div>
    )
}

export default ChatArea