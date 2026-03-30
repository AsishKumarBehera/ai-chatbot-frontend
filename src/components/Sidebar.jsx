function Sidebar({
  chats,
  currentChat,
  setCurrentChat,
  newChat,
  deleteChat,
  name,
  logout,
  isOpen,
  setIsOpen
}) {
  return (
    <div className={`sidebar ${isOpen ? "open" : ""}`}>

      {/* 🔥 Mobile Close Button */}
      <div className="sidebar-top">
        <h2>Chats</h2>
        <button className="close-btn" onClick={() => setIsOpen(false)}>
          ✖
        </button>
      </div>

      {/* 🔥 New Chat Button */}
      <div className="sidebar-header">
        <button onClick={newChat}>+ New Chat</button>
      </div>

      {/* 🔥 Chat List */}
      <div className="sidebar-list">
        {chats.map(chat => (
          <div
            key={chat._id}
            className={`sidebar-item ${
              currentChat?._id === chat._id ? 'active' : ''
            }`}
            onClick={() => {
              setCurrentChat(chat)
              setIsOpen(false) // auto close on mobile
            }}
          >
            <span>{chat.title}</span>

            <button
              className="delete-btn"
              onClick={(e) => {
                e.stopPropagation()
                deleteChat(chat._id)
              }}
            >
              ✖
            </button>
          </div>
        ))}
      </div>

      {/* 🔥 Footer */}
      <div className="sidebar-footer">
        <p>{name}</p>
        <button onClick={logout}>Logout</button>
      </div>

    </div>
  )
}

export default Sidebar