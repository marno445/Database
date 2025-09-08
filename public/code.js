const API = "/api";

// Register
document.getElementById("registerForm")?.addEventListener("submit", async e => {
  e.preventDefault();
  const username = document.getElementById("regUser").value;
  const password = document.getElementById("regPass").value;

  const res = await fetch(`${API}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  alert(data.message || data.error);
});

// Login
document.getElementById("loginForm")?.addEventListener("submit", async e => {
  e.preventDefault();
  const username = document.getElementById("logUser").value;
  const password = document.getElementById("logPass").value;

  const res = await fetch(`${API}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();

  if (data.success) {
    localStorage.setItem("user", JSON.stringify(data.user));
    window.location.href = "dashboard.html";
  } else {
    alert(data.error);
  }
});

// Tambah Bot
async function addBot() {
  const token = document.getElementById("botToken").value;
  const res = await fetch(`${API}/add-bot`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token })
  });
  const data = await res.json();
  alert(data.message || data.error);
}

// Load Dashboard Data
if (window.location.pathname.endsWith("dashboard.html")) {
  setInterval(async () => {
    const res = await fetch(`${API}/stats`);
    const data = await res.json();
    document.getElementById("totalUser").innerText = data.totalUser;
    document.getElementById("onlineUser").innerText = data.onlineUser;
    document.getElementById("avgMs").innerText = data.avgMs;
  }, 3000);
}

// Chat Send
async function sendMessage() {
  const input = document.getElementById("chatInput");
  const text = input.value;
  if (!text) return;

  const res = await fetch(`${API}/send`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  });
  const data = await res.json();

  input.value = "";
  loadChat();
}

// Load Chat
async function loadChat() {
  const res = await fetch(`${API}/chats`);
  const data = await res.json();
  const chatBox = document.getElementById("chatBox");
  chatBox.innerHTML = "";
  data.forEach(msg => {
    const div = document.createElement("div");
    div.className = "msg";
    div.innerText = `${msg.from}: ${msg.text}`;
    chatBox.appendChild(div);
  });
}
if (window.location.pathname.endsWith("chat.html")) {
  setInterval(loadChat, 2000);
}