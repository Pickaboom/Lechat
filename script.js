let chats = JSON.parse(localStorage.getItem("lechats")) || [];
let currentChatId = null;

const input = document.getElementById("input");

input.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    sendMessage();
  }
});

function saveChats() {
  localStorage.setItem("lechats", JSON.stringify(chats));
}

function getCurrentChat() {
  return chats.find(chat => chat.id === currentChatId);
}

function newChat() {
  const chat = {
    id: Date.now().toString(),
    title: "New Chat",
    messages: []
  };

  chats.unshift(chat);
  currentChatId = chat.id;

  saveChats();
  renderChatList();
  renderMessages();
}

function loadChat(id) {
  currentChatId = id;
  renderMessages();
}

function deleteChat(id) {
  chats = chats.filter(chat => chat.id !== id);

  if (currentChatId === id) {
    currentChatId = chats[0]?.id || null;
  }

  saveChats();
  renderChatList();
  renderMessages();
}

function renderChatList() {
  const chatList = document.getElementById("chatList");
  chatList.innerHTML = "";

  chats.forEach(chat => {
    const item = document.createElement("div");
    item.className = "chat-item";

    item.innerHTML = `
      <span>${chat.title}</span>
      <button>×</button>
    `;

    item.onclick = function(e) {
      if (e.target.tagName === "BUTTON") {
        deleteChat(chat.id);
      } else {
        loadChat(chat.id);
      }
    };

    chatList.appendChild(item);
  });
}

function renderMessages() {
  const chatBox = document.getElementById("chat");
  const title = document.getElementById("chatTitle");
  const current = getCurrentChat();

  chatBox.innerHTML = "";

  if (!current) {
    title.textContent = "New Chat";
    return;
  }

  title.textContent = current.title;

  current.messages.forEach(msg => {
    const div = document.createElement("div");
    div.className = `message ${msg.role}`;
    div.textContent = msg.text;
    chatBox.appendChild(div);
  });

  chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMessage() {
  const text = input.value.trim();
  const brain = document.getElementById("brain").value;

  if (!text) return;

  if (!currentChatId) {
    newChat();
  }

  const current = getCurrentChat();

  current.messages.push({
    role: "user",
    text: text
  });

  if (current.title === "New Chat") {
    current.title = text.slice(0, 26);
  }

  input.value = "";

  saveChats();
  renderChatList();
  renderMessages();

  current.messages.push({
    role: "bot",
    text: "Thinking..."
  });

  renderMessages();

  try {
    const response = await fetch("http://localhost:3000/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: text,
        brain: brain
      })
    });

    const data = await response.json();

    current.messages[current.messages.length - 1] = {
      role: "bot",
      text: data.reply
    };

  } catch (err) {
    current.messages[current.messages.length - 1] = {
      role: "bot",
      text: "Could not connect to LeChat server."
    };
  }

  saveChats();
  renderMessages();
}

if (chats.length === 0) {
  newChat();
} else {
  currentChatId = chats[0].id;
  renderChatList();
  renderMessages();
}