// Main App Logic for DevSim AI Simulator
// Integrates layout controls, local storage sync, Gemini API client, and Mock Persona Engine.

// State variables
let activePersonaId = 'hitesh';
let apiKey = '';
let selectedModel = 'gemini-2.5-flash';
let temperature = 0.7;
let useMock = true;
let chatHistories = {
  hitesh: [],
  piyush: []
};

// SVG Assets for avatars (Injectable dynamically to prevent network issues)
const AVATAR_SVGS = {
  hitesh: `<svg viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="48" fill="#78350f" />
    <path d="M30 75 C30 55, 70 55, 70 75" fill="#f59e0b" />
    <circle cx="50" cy="40" r="16" fill="#fcd34d" />
    <rect x="36" y="36" width="10" height="8" rx="2" fill="none" stroke="#78350f" stroke-width="2" />
    <rect x="54" y="36" width="10" height="8" rx="2" fill="none" stroke="#78350f" stroke-width="2" />
    <line x1="46" y1="40" x2="54" y2="40" stroke="#78350f" stroke-width="2" />
    <path d="M44 48 Q50 52 56 48" fill="none" stroke="#78350f" stroke-width="2" stroke-linecap="round" />
    <path d="M50 15 Q48 10 50 5" fill="none" stroke="#d97706" stroke-width="2" stroke-linecap="round" />
  </svg>`,
  piyush: `<svg viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="48" fill="#1e1b4b" />
    <path d="M30 75 C30 55, 70 55, 70 75" fill="#6366f1" />
    <circle cx="50" cy="40" r="16" fill="#c7d2fe" />
    <path d="M30 40 A20 20 0 0 1 70 40" fill="none" stroke="#818cf8" stroke-width="3" />
    <rect x="29" y="36" width="4" height="8" rx="1" fill="#818cf8" />
    <rect x="67" y="36" width="4" height="8" rx="1" fill="#818cf8" />
    <rect x="36" y="36" width="10" height="8" rx="2" fill="none" stroke="#1e1b4b" stroke-width="2" />
    <rect x="54" y="36" width="10" height="8" rx="2" fill="none" stroke="#1e1b4b" stroke-width="2" />
    <line x1="46" y1="40" x2="54" y2="40" stroke="#1e1b4b" stroke-width="2" />
    <path d="M45 49 Q50 53 55 49" fill="none" stroke="#1e1b4b" stroke-width="2" stroke-linecap="round" />
  </svg>`,
  user: `<svg viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="48" fill="#1f2937" />
    <path d="M30 80 C30 62, 70 62, 70 80" fill="#9ca3af" />
    <circle cx="50" cy="45" r="18" fill="#d1d5db" />
  </svg>`
};

// Escaping utility for safe code injection
function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Markdown-it custom code block renderer setup
if (window.marked) {
  const renderer = new window.marked.Renderer();
  
  // Custom code-block override to inject high-yield UI shell and copy button
  renderer.code = function({text, lang}) {
    const language = lang || 'code';
    const escapedText = escapeHtml(text);
    return `
      <div class="code-wrapper">
        <div class="code-header">
          <span>${language}</span>
          <button class="copy-btn" onclick="copyCode(this)">Copy</button>
        </div>
        <pre><code class="language-${language}">${escapedText}</code></pre>
      </div>
    `;
  };
  
  window.marked.use({ renderer });
}

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  setupEventListeners();
  switchPersona(activePersonaId);
  updateApiStatusIndicator();
});

// Load variables from localStorage
function loadSettings() {
  apiKey = localStorage.getItem('devsim_api_key') || '';
  selectedModel = localStorage.getItem('devsim_model') || 'gemini-2.5-flash';
  temperature = parseFloat(localStorage.getItem('devsim_temperature')) || 0.7;
  
  const storedMock = localStorage.getItem('devsim_use_mock');
  // If api key exists, default mock mode to false unless explicitly saved as true
  useMock = storedMock !== null ? storedMock === 'true' : (apiKey === '');

  const storedHistories = localStorage.getItem('devsim_chat_histories');
  if (storedHistories) {
    try {
      chatHistories = JSON.parse(storedHistories);
    } catch (e) {
      console.error("Failed to parse histories, resetting.", e);
    }
  }

  // Populate settings fields in UI
  document.getElementById('settings-api-key').value = apiKey;
  document.getElementById('settings-model').value = selectedModel;
  document.getElementById('settings-temperature').value = temperature;
  document.getElementById('temp-val').innerText = temperature;
  document.getElementById('settings-use-mock').checked = useMock;
  
  if (apiKey) {
    document.getElementById('onboarding-api-key').value = apiKey;
  }
  
  // Show onboarding overlay if no API key is set and mock has not been explicitly toggled
  const onboardingOverlay = document.getElementById('onboarding-overlay');
  if (!apiKey && useMock && storedMock === null) {
    onboardingOverlay.classList.add('active');
  } else {
    onboardingOverlay.classList.remove('active');
  }
}

// Setup click and form submit handlers
function setupEventListeners() {
  // Modal toggling
  const settingsModal = document.getElementById('settings-modal');
  const docsModal = document.getElementById('docs-modal');

  document.getElementById('btn-open-settings').addEventListener('click', () => {
    // Sync current values to settings modal inputs
    document.getElementById('settings-api-key').value = apiKey;
    document.getElementById('settings-model').value = selectedModel;
    document.getElementById('settings-temperature').value = temperature;
    document.getElementById('settings-use-mock').checked = useMock;
    settingsModal.classList.add('active');
  });

  document.getElementById('btn-close-settings').addEventListener('click', () => settingsModal.classList.remove('active'));
  document.getElementById('btn-cancel-settings').addEventListener('click', () => settingsModal.classList.remove('active'));

  document.getElementById('btn-open-docs').addEventListener('click', () => docsModal.classList.add('active'));
  document.getElementById('btn-close-docs').addEventListener('click', () => docsModal.classList.remove('active'));
  document.getElementById('btn-close-docs-bottom').addEventListener('click', () => docsModal.classList.remove('active'));

  // Save Settings
  document.getElementById('btn-save-settings').addEventListener('click', saveSettings);

  // Toggle API Key view visibility
  document.getElementById('btn-toggle-key-visibility').addEventListener('click', () => toggleKeyVisibility('settings-api-key', 'btn-toggle-key-visibility'));
  document.getElementById('btn-toggle-onboarding-visibility').addEventListener('click', () => toggleKeyVisibility('onboarding-api-key', 'btn-toggle-onboarding-visibility'));

  // Onboarding controls
  document.getElementById('btn-start-demo-mode').addEventListener('click', () => {
    useMock = true;
    localStorage.setItem('devsim_use_mock', 'true');
    document.getElementById('onboarding-overlay').classList.remove('active');
    updateApiStatusIndicator();
    // Insert welcome greeting if chat is empty
    if (chatHistories[activePersonaId].length === 0) {
      loadInitialMessage();
    }
  });

  document.getElementById('btn-submit-onboarding-key').addEventListener('click', () => {
    const onboardingKey = document.getElementById('onboarding-api-key').value.trim();
    if (!onboardingKey) {
      alert("Please enter a valid Gemini API Key.");
      return;
    }
    apiKey = onboardingKey;
    useMock = false;
    localStorage.setItem('devsim_api_key', apiKey);
    localStorage.setItem('devsim_use_mock', 'false');
    document.getElementById('onboarding-overlay').classList.remove('active');
    updateApiStatusIndicator();
    // Update main settings form values
    document.getElementById('settings-api-key').value = apiKey;
    document.getElementById('settings-use-mock').checked = false;
    
    if (chatHistories[activePersonaId].length === 0) {
      loadInitialMessage();
    }
  });

  // Temperature Slider Event
  document.getElementById('settings-temperature').addEventListener('input', (e) => {
    document.getElementById('temp-val').innerText = e.target.value;
  });

  // Clear Chat history button
  document.getElementById('btn-clear-chat').addEventListener('click', () => {
    if (confirm(`Are you sure you want to clear your conversation history with ${window.PERSONA_DATA[activePersonaId].name}?`)) {
      chatHistories[activePersonaId] = [];
      saveChatHistory();
      renderChatFeed();
      loadInitialMessage();
    }
  });

  // Hotkey settings indicator
  document.getElementById('api-indicator').addEventListener('click', () => {
    document.getElementById('btn-open-settings').click();
  });
}

// Toggle input field type password/text
function toggleKeyVisibility(inputId, btnId) {
  const input = document.getElementById(inputId);
  const btn = document.getElementById(btnId);
  if (input.type === 'password') {
    input.type = 'text';
    btn.innerHTML = '<i data-lucide="eye-off"></i>';
  } else {
    input.type = 'password';
    btn.innerHTML = '<i data-lucide="eye"></i>';
  }
  lucide.createIcons();
}

// Save Settings Form
function saveSettings() {
  apiKey = document.getElementById('settings-api-key').value.trim();
  selectedModel = document.getElementById('settings-model').value;
  temperature = parseFloat(document.getElementById('settings-temperature').value);
  useMock = document.getElementById('settings-use-mock').checked;

  localStorage.setItem('devsim_api_key', apiKey);
  localStorage.setItem('devsim_model', selectedModel);
  localStorage.setItem('devsim_temperature', temperature);
  localStorage.setItem('devsim_use_mock', useMock);

  updateApiStatusIndicator();
  document.getElementById('settings-modal').classList.remove('active');
  
  // Re-load initial message if chat is empty
  if (chatHistories[activePersonaId].length === 0) {
    loadInitialMessage();
  }
}

// Update the visually premium API status bar indicator
function updateApiStatusIndicator() {
  const badge = document.getElementById('api-indicator');

  if (!badge) return;

  if (!useMock && apiKey) {
    badge.className = "api-status-badge active";
    badge.title = `Connected to Google AI Cloud via ${selectedModel}`;
  } else {
    badge.className = "api-status-badge";
    badge.title = "Running locally using custom-engineered simulation files";
  }

  // Rebuild the badge so Lucide can recreate the icon
  badge.innerHTML = `
    <i data-lucide="${(!useMock && apiKey) ? 'zap' : 'zap-off'}"></i>
    <span id="api-status-text">${(!useMock && apiKey) ? 'AI Live Connected' : 'Demo Mode'}</span>
  `;

  // Convert <i data-lucide> into SVG
  lucide.createIcons();
}

// Switch Persona
function switchPersona(personaId) {
  activePersonaId = personaId;
  const persona = window.PERSONA_DATA[personaId];

  // Adjust theme class on body
  document.body.className = persona.themeClass;

  // Toggle active styling on selection cards
  document.querySelectorAll('.persona-card').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`btn-${personaId}`).classList.add('active');

  // Update bio elements
  document.getElementById('bio-title').innerText = persona.name;
  document.getElementById('bio-text').innerText = persona.bio;

  // Update chat workspace details
  document.getElementById('header-mentor-name').innerText = persona.name;
  document.getElementById('header-mentor-tagline').innerText = persona.tagline;
  document.getElementById('header-avatar-container').innerHTML = AVATAR_SVGS[personaId];

  // Load Suggested Prompts / Action Pills
  const promptContainer = document.getElementById('suggested-prompts');
  promptContainer.innerHTML = '';
  persona.suggestedPrompts.forEach(prompt => {
    const btn = document.createElement('button');
    btn.className = 'prompt-bubble';
    btn.innerText = prompt;
    btn.onclick = () => sendQuery(prompt);
    promptContainer.appendChild(btn);
  });

  // Update input placeholder text
  document.getElementById('user-input').placeholder = `Ask ${persona.name} a coding question...`;

  // Render conversation feed
  renderChatFeed();

  // Load Initial mentor greeting if feed empty
  if (chatHistories[personaId].length === 0) {
    loadInitialMessage();
  }

  lucide.createIcons();
}

// Render conversation history to chat panel
function renderChatFeed() {
  const feed = document.getElementById('chat-feed');
  feed.innerHTML = '';

  const messages = chatHistories[activePersonaId];
  messages.forEach(msg => {
    appendMessageToFeed(msg.role, msg.content);
  });

  scrollToBottom();
}

// Write the first message representing the mentor's greeting
function loadInitialMessage() {
  const persona = window.PERSONA_DATA[activePersonaId];
  const greeting = {
    role: 'model',
    content: persona.initialMessage
  };
  chatHistories[activePersonaId].push(greeting);
  saveChatHistory();
  appendMessageToFeed('model', persona.initialMessage);
}

// Append single message to DOM
function appendMessageToFeed(role, rawContent) {
  const feed = document.getElementById('chat-feed');
  
  const msgWrapper = document.createElement('div');
  msgWrapper.className = `message-wrapper ${role}`;
  
  // Set appropriate avatar
  const avatarDiv = document.createElement('div');
  avatarDiv.className = 'msg-avatar';
  avatarDiv.innerHTML = role === 'user' ? AVATAR_SVGS.user : AVATAR_SVGS[activePersonaId];
  msgWrapper.appendChild(avatarDiv);

  // Set message bubble
  const bubbleDiv = document.createElement('div');
  bubbleDiv.className = 'msg-bubble';
  
  // Parse markdown if Marked exists and role is model
  if (role === 'model' && window.marked) {
    bubbleDiv.innerHTML = window.marked.parse(rawContent);
  } else {
    // For safety, escape user text and convert linebreaks
    const textNode = document.createElement('p');
    textNode.innerText = rawContent;
    textNode.innerHTML = textNode.innerHTML.replace(/\n/g, '<br>');
    bubbleDiv.appendChild(textNode);
  }
  
  msgWrapper.appendChild(bubbleDiv);
  feed.appendChild(msgWrapper);
  
  scrollToBottom();
}

// Scroll feed scrollbar to bottom
function scrollToBottom() {
  const feed = document.getElementById('chat-feed');
  feed.scrollTop = feed.scrollHeight;
}

// Submit via Input Form
function handleFormSubmit(event) {
  event.preventDefault();
  const input = document.getElementById('user-input');
  const text = input.value.trim();
  if (!text) return;
  
  sendQuery(text);
  input.value = '';
}

// Orchestrate sending query to mock engine or real Gemini Cloud
async function sendQuery(text) {
  // Push user query to state history and render
  chatHistories[activePersonaId].push({ role: 'user', content: text });
  saveChatHistory();
  appendMessageToFeed('user', text);

  // Render typing state indicator
  renderTypingIndicator();

  try {
    let responseText = "";
    if (useMock || !apiKey) {
      // Simulate real thinking time delay (800ms - 1500ms)
      const thinkTime = 800 + Math.random() * 700;
      await new Promise(resolve => setTimeout(resolve, thinkTime));
      responseText = getMockResponse(activePersonaId, text);
    } else {
      responseText = await fetchGeminiResponse(text);
    }

    // Remove indicator and render response
    removeTypingIndicator();
    chatHistories[activePersonaId].push({ role: 'model', content: responseText });
    saveChatHistory();
    appendMessageToFeed('model', responseText);
    
  } catch (error) {
    console.error("AI Error:", error);
    removeTypingIndicator();
    
    const errorMsg = `⚠️ **Connection Error**

I couldn't reach the AI server. 

**Possible causes:**
1. The API key you provided might be invalid.
2. You might have run into a rate limit.
3. Network connection issues.

*You can temporarily click Settings and enable "Use Demo Mode" to continue using the simulator offline.*`;
    
    appendMessageToFeed('model', errorMsg);
  }
}

// Call Google Gemini REST Endpoint directly
async function fetchGeminiResponse() {
  const modelName = selectedModel;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
  
  // Slide context: Grab last 10 messages (5 conversational cycles) to feed context to API
  const conversationWindow = chatHistories[activePersonaId].slice(-10);
  
  // Format history payload into Gemini schema
  const formattedContents = conversationWindow.map(msg => ({
    role: msg.role === 'model' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  const payload = {
    contents: formattedContents,
    systemInstruction: {
      parts: [{ text: window.PERSONA_DATA[activePersonaId].systemPrompt }]
    },
    generationConfig: {
      temperature: temperature,
      maxOutputTokens: 2048
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`API Error: ${response.status} - ${errText}`);
  }

  const data = await response.json();
  if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts[0]) {
    return data.candidates[0].content.parts[0].text;
  } else {
    throw new Error("Invalid response format received from Gemini endpoint");
  }
}

// Local mock responder engine for high quality offline/free testing
function getMockResponse(personaId, userText) {
  const query = userText.toLowerCase();
  
  if (personaId === 'hitesh') {
    // Hitesh keyword engine
    if (query.includes('tutorial') || query.includes('trap') || query.includes('how to avoid')) {
      return `Hey dosto, welcome back! Suno, yeh tutorial developer trap kya hai pehle isko samjho. 

Bahut se developers kya karte hain: woh pure 10-20 ghante ka course dekhte hain, screen pe jo instructer code likh raha hai usko same to same copy-paste karte hain, aur phir sote hain ki unhe code aa gaya. But jaise hi akele baithenge aur ek blank screen unke saamne aayegi, woh code nahi likh paate.

**Isko avoid karne ka bahut simple rule hai:**
1. **Never copy-paste:** Type every single line by hand. Jab keyboard pe haath chalega, tab real memory banegi.
2. **Break it:** Agar course me instructions batayi hain to change the theme, check browser console parameters. Usko break karo. Error aane do. 
3. **Build 10% Extra:** Har lesson ke baad, user inputs and details badha do. Custom functionality add karo.

Aap step-by-step hi real-world developer banoge, dosto. Chalo, ek sip chai lo aur coding block run karke dekho!`;
    }
    
    if (query.includes('react') || query.includes('frontend')) {
      return `Hello everyone, Hitesh here! React ke baare me baat karni hai? Bahut simple library hai, darna nahi hai.

React seekhne ka blueprint kya hai, suno:
1. **Core JS Strong Karo:** Hooks ya state management seekhne se pehle variables, arrays, array mapping, filtering, aur promises clear hone chahiye.
2. **Understand Components:** Sab kuch elements me structured hota hai. State aur Props ko acche se practice karo.
3. **Build Mini-Projects:** Router seekhne ke baad ek multi-page static portfolio banao. Ek weather checker built on external API call.
4. **Learn Context & Redux:** Jab state management handles duplicate variables across files, Context API aur Redux Toolkit seekho.

Mera hamesha ek code instruction rehta hai:
\`\`\`javascript
// Custom React Hook Example
import { useState, useEffect } from 'react';

export function useFetchData(url) {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    fetch(url)
      .then(res => res.json())
      .then(data => setData(data));
  }, [url]);

  return data;
}
\`\`\`
Usko type karke render karo. Koi error aaye toh comment or details check karo. Code likhte raho!`;
    }

    if (query.includes('git') || query.includes('github') || query.includes('version')) {
      return `Hey dosto! Git aur GitHub toh developer ki bread and butter hai. Isme confuse nahi hona hai.

Bahut hi simple analogy se samjho:
- **Git** kya hai? Ek custom camera app hai. Jab bhi aap safe backup points capture karna chahte ho, aap command run karte ho \`git commit\`. Woh image save ho gayi.
- **GitHub** kya hai? Ek custom cloud gallery ya Google Photos cloud storage hai, jaha aap projects publish karte ho taaki baaki log bhi use kar sakein (\`git push\`).

**Quick Command Blueprint:**
\`\`\`bash
# Create local repo
git init

# Snapshot changes
git add .
git commit -m "Added a super cool feature"

# Upload to GitHub
git remote add origin <URL>
git push -u origin main
\`\`\`

Isse check karo, files merge karo. Practice commits are the best way to master Git. Code likhte raho!`;
    }

    if (query.includes('project') || query.includes('build') || query.includes('what should we build')) {
      return `Hey guys! Let's build a mini project today! Idea simple hona chahiye lekin production grade implementation honi chahiye.

Let's build a **Real-Time Task Organizer** built on client side state.
- **Goal:** Manage daily tasks with category tags.
- **Stack:** Pure HTML, CSS variables, and LocalStorage.

Here is a simple blueprint for writing local state controller:
\`\`\`javascript
// Tasks controller script
function saveTaskToStorage(task) {
  let list = JSON.parse(localStorage.getItem('my_tasks')) || [];
  list.push(task);
  localStorage.setItem('my_tasks', JSON.stringify(list));
  console.log("Task Saved, clean state updated!");
}
\`\`\`

Go to your workspace, create these files. Screen check karo. Code run hona chahiye dosto! Keep coding!`;
    }

    if (query.includes('hello') || query.includes('hi') || query.includes('hey')) {
      return `Hey dosto, welcome back! Swagat hai aapka DevSim AI simulator me. Hitesh here. 

Chai ka cup side me rakha hai ya nahi? Aaj kya seekhna chahte ho? Programming methodologies, frontend stack, ya how to build a real-world software product? 

Pucho, bahut simple concepts me break karenge. Let's do this!`;
    }

    // Default response for Hitesh
    return `Hey dosto! Bahut hi interesting topic pucha aapne. 

Suno, tech me sabse important hai principles ko samajhna. Kuch bhi complex nahi hota, hum use logic me break karte hain. Aap screen khol ke thoda code practice karo, use console.log me trace karo, aur errors se mat daro.

Chai ready hai na? Ek sip lo aur step-by-step likhna start karo. Let me know agar isme aur details chahiye!`;

  } else {
    // Piyush Garg keyword engine
    if (query.includes('event loop') || query.includes('under the hood') || query.includes('libuv')) {
      return `Hey everyone, Piyush here! Let's understand the Node.js Event Loop under the hood. 

Most people say Node.js is single-threaded, but that is incomplete. JavaScript execution runs on a single main thread, but Libuv (C++ library) handles asynchronous operations using thread pools.

Here is the exact phase execution layout of the Event Loop:
1. **Timers Phase:** Executes callbacks scheduled by \`setTimeout\` and \`setInterval\`.
2. **Pending Callbacks Phase:** Executes I/O callbacks deferred to the next loop iteration.
3. **Idle, Prepare Phase:** Used internally by the engine.
4. **Poll Phase:** Retrieves new I/O events. Node will block here if nothing is in the queue.
5. **Check Phase:** Executes \`setImmediate\` callbacks.
6. **Close Callbacks Phase:** Executes close operations (e.g. \`socket.on('close')\`).

*Crucial Note:* \`process.nextTick()\` and Promise microtasks are executed immediately after the current phase completes, before moving to the next.

Let's test it:
\`\`\`javascript
setTimeout(() => console.log('Timer'), 0);
setImmediate(() => console.log('Immediate'));
process.nextTick(() => console.log('NextTick'));

// Output Sequence: NextTick -> Timer -> Immediate
\`\`\`

Let me know if this makes sense!`;
    }

    if (query.includes('scale') || query.includes('million') || query.includes('architecture')) {
      return `Hey everyone! Let's talk about scaling an application to 1 million users. 

To handle this volume, you cannot rely on vertical scaling (adding hardware to a single machine). You need horizontal scaling and robust system architecture.

Here is a system breakdown checklist:
1. **Load Balancing:** Deploy Nginx or AWS ALB to distribute HTTP traffic.
2. **Reverse Proxy & Cache:** Cache heavy db reads using Redis. Enable caching on API responses.
3. **Database Sharding/Replica:** Use master-slave replica models (Read replicas for scale).
4. **Message Queues:** Handle long-running processes (like video processing, reports, notification spikes) asynchronously using Kafka or RabbitMQ.
5. **State Decoupling:** Keep app servers completely stateless. Move user sessions to Redis or JWT tokens.

For example, implementing Redis caching in Node:
\`\`\`typescript
import { createClient } from 'redis';
const redisClient = createClient();

async function getUserData(userId: string) {
  const cached = await redisClient.get(userId);
  if (cached) return JSON.parse(cached); // O(1) read
  
  const dbData = await db.queryUser(userId); // Slow IO
  await redisClient.setEx(userId, 3600, JSON.stringify(dbData));
  return dbData;
}
\`\`\`

Let me know if you understand this system structure!`;
    }

    if (query.includes('webrtc') || query.includes('realtime') || query.includes('video')) {
      return `Hey guys, Piyush here! WebRTC (Web Real-Time Communication) is an incredible protocol for peer-to-peer audio, video, and data transfer.

Let's examine how the WebRTC connection workflow goes under the hood:
1. **Signaling:** Peers need to discover each other. They use a standard WebSocket server to exchange SDP (Session Description Protocol) offer/answer metadata and ICE candidates.
2. **NAT Traversal:** Direct P2P connects often fail due to firewalls. We use STUN servers to discover public IP addresses. If STUN fails, we fallback to TURN relay servers (which stream media through a central proxy, adding bandwidth cost).
3. **P2P Channel:** Once connected, media flows directly peer-to-peer using SRTP (Secure Real-time Transport Protocol).

Here is a simple initialization flow:
\`\`\`javascript
// Client peer setup
const peerConnection = new RTCPeerConnection({
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
});

// Capture local camera stream
navigator.mediaDevices.getUserMedia({ video: true, audio: true })
  .then(stream => {
    stream.getTracks().forEach(track => peerConnection.addTrack(track, stream));
  });
\`\`s

Let me know if this helps you understand WebRTC!`;
    }

    if (query.includes('docker') || query.includes('container') || query.includes('vm')) {
      return `Hey everyone! Let's understand Docker vs Virtual Machines clearly.

The primary difference lies in the kernel:
- **Virtual Machines:** Include a full Guest OS on top of a Hypervisor. They are heavy, resource-intensive, and slow to boot.
- **Docker Containers:** Share the Host OS kernel. They pack only application binaries, code, and configurations. They are lightweight (megabytes) and boot in milliseconds.

Here is a production-grade Dockerfile structure for a Node application:
\`\`\`dockerfile
# Multi-stage build for micro size
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY package*.json ./
RUN npm ci --only=production
USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]
\`\`\`

Make sure to utilize multi-stage builds to keep image sizes small. Let me know if that makes sense!`;
    }

    if (query.includes('hello') || query.includes('hi') || query.includes('hey')) {
      return `Hey everyone, Piyush here! Ready to dive deep under the hood of systems today? 

We can learn about Docker setups, Node.js worker threads, writing APIs, WebRTC channels, or scaling architectures. 

What technical topic are we breaking down today? Let's write some code!`;
    }

    // Default response for Piyush
    return `Hey everyone, Piyush here! 

To understand this topic, you need to understand how it performs under the hood. Let's look at the underlying mechanics. When we run this code, it makes system calls to the operating system. We need to make sure our resource cleanup is handled correctly to avoid leaks.

Let's look at the documentation, write a clean implementation, and benchmark the performance. Let me know if this makes sense!`;
  }
}

// Typing Indicator DOM injection helper
function renderTypingIndicator() {
  const feed = document.getElementById('chat-feed');
  
  const msgWrapper = document.createElement('div');
  msgWrapper.className = 'message-wrapper model typing-wrapper';
  msgWrapper.id = 'typing-indicator-container';
  
  const avatarDiv = document.createElement('div');
  avatarDiv.className = 'msg-avatar';
  avatarDiv.innerHTML = AVATAR_SVGS[activePersonaId];
  msgWrapper.appendChild(avatarDiv);

  const bubbleDiv = document.createElement('div');
  bubbleDiv.className = 'msg-bubble';
  
  const indicatorDiv = document.createElement('div');
  indicatorDiv.className = 'typing-indicator';
  indicatorDiv.innerHTML = `
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
  `;
  
  bubbleDiv.appendChild(indicatorDiv);
  msgWrapper.appendChild(bubbleDiv);
  feed.appendChild(msgWrapper);
  
  scrollToBottom();
}

// Remove typing indicator from DOM
function removeTypingIndicator() {
  const container = document.getElementById('typing-indicator-container');
  if (container) {
    container.remove();
  }
}

// Local Storage operations
function saveChatHistory() {
  localStorage.setItem('devsim_chat_histories', JSON.stringify(chatHistories));
}

// Clipboard copying wrapper
function copyCode(button) {
  const pre = button.parentElement.nextElementSibling;
  const code = pre.querySelector('code').innerText;
  
  navigator.clipboard.writeText(code).then(() => {
    button.innerText = 'Copied!';
    button.style.borderColor = 'var(--color-accent)';
    setTimeout(() => {
      button.innerText = 'Copy';
      button.style.borderColor = 'rgba(255, 255, 255, 0.1)';
    }, 2000);
  }).catch(err => {
    console.error('Failed to copy text: ', err);
  });
}

// Documentation inner tab switcher
function switchDocTab(tabId) {
  // Toggle active button class
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');

  // Toggle active pane visibility
  document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));
  document.getElementById(tabId).classList.add('active');
}

// Exposed copyCode and switchDocTab to global scope for HTML inline calls
window.copyCode = copyCode;
window.switchDocTab = switchDocTab;
window.switchPersona = switchPersona;
window.handleFormSubmit = handleFormSubmit;
