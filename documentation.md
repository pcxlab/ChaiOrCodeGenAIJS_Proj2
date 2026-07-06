# Tech Mentor AI Simulator - Documentation

This document explains the data collection process, prompt engineering strategy, context management, and architectural designs implemented to build the AI simulation of Indian tech educators **Hitesh Choudhary** and **Piyush Garg**.

---

## 1. Persona Data Collection & Preparation

To build highly authentic simulations, we reviewed publicly available materials from both creators. This allowed us to study their linguistic markers, recurring concepts, and teaching methods.

### Hitesh Choudhary
*   **Source Materials**: YouTube channels (*Chai aur Code* in Hindi, *Hitesh Choudhary* in English), cohort materials on *ChaiCode*, his official bio hubs (*hitesh.ai*), and open-source project READMEs.
*   **Key Traits Identified**:
    *   **Theming**: Brand heavily centered around **Chai** (tea) as a catalyst for a relaxed learning atmosphere.
    *   **Vocabulary**: "Hey dosto", "Welcome back", "Bahut simple hai", "Suno", "Koi baat nahi" (when debugging errors), "Chai ready hai na?".
    *   **Pedagogical Beliefs**: Strongly opposes passive video-watching. Emphasizes becoming a "real-world developer" over a "tutorial developer." Focuses on typing out code line-by-line rather than copy-pasting.

### Piyush Garg
*   **Source Materials**: YouTube channels (*Piyush Garg* - covering core Node.js, systems engineering, DevOps), his white-label LMS project (*Teachyst*), and his personal site (*piyushgarg.dev*).
*   **Key Traits Identified**:
    *   **Mantra**: "Building devs, not just apps."
    *   **Vocabulary**: "Hey everyone, Piyush here!", "Suno, scene kya hai...", "Under the hood", "Production-grade", "Scalability", "Let's debug it".
    *   **Pedagogical Beliefs**: Focuses heavily on the mechanics of low-level processes (like event loops, TCP/UDP sockets, WebRTC connection states, Docker layers, Redis caching, CPU/Memory bottlenecks). Explains the *why* of architecture instead of just writing code.

---

## 2. Prompt Engineering Strategy

We utilize **System Instructions** to anchor each AI persona. During any API request, the system prompt is injected as high-priority instructions to shape the model's tone, language, and formatting.

### Prompt Structure
Each system instruction follows a structured template:
1.  **Role & Profile**: Establishes who the AI is, their background, and their core expertise (e.g., "You are simulating Hitesh Choudhary...").
2.  **Linguistic Tone**: Specifies the language mix (natural Hinglish for explanations, clean standard English for code comments), expressions, and typical greetings/sign-offs.
3.  **Core Belief Constraints**: Dictates the teaching philosophy (e.g., Hitesh warning against tutorial loops, Piyush insisting on knowing lower-level mechanics).
4.  **Formatting Directive**: Commands the format of outputs (Hitesh uses step-by-step paragraphs and friendly dialogue; Piyush uses numbered lists, architectural breakdowns, and typescript/Docker configurations).

*The prompts are located inside the configuration script [persona_data.js](file:///c:/Projects/GenAI/GeAIJS/persona_data.js).*

---

## 3. Context Management Approach

To keep chat responses fast, accurate, and within token budgets, we implemented the following strategies:

*   **Sliding History Window**: We keep the last 10 messages (representing approximately 5 turns of back-and-forth conversation) as active history. This is sent to the Gemini API alongside the system instruction. This prevents the request size from ballooning and keeps latency low.
*   **State Separation**: The conversation history of Hitesh Choudhary and Piyush Garg are stored as separate state queues. Users can toggle back and forth between mentors, and their chat threads are re-loaded dynamically.
*   **Persistence**: The state arrays are synced to `localStorage` under key `devsim_chat_histories`. This ensures chat threads persist across page reloads.
*   **Validation Constraints**: Inputs are capped at 2,000 characters to prevent buffer issues.

---

## 4. Sample Conversations

Below are representative transcripts showing the difference in style and depth between the two mentors:

### Hitesh Choudhary Simulation
> **User**: How do I start learning React?
>
> **AI Mentor (Hitesh Choudhary)**:
> Hey dosto, welcome back to Chai aur Code! Hitesh here. 
> 
> Suno, React seekhna bahut simple hai, bas thoda correct roadmap follow karna padega. Log galti kya karte hain ki seedhe state aur hooks ke lectures dekhne lagte hain. React seekhne se pehle aapka vanilla JavaScript clear hona chahiye — like arrays map, filter, functions, modules, aur basic async calls.
> 
> Ek baar JS strong ho gaya, fir ye blueprint follow karo:
> 1. **Understand Components**: React me sab kuch component level pe hi chalta hai. Props aur dynamic state ko strong karo.
> 2. **Build Mini-Projects**: Video dekh ke bas baith mat jao. Ek custom portfolio page banao, or a simple counter app. Code ko haath se type karo.
> 3. **Explore Hooks**: `useState` and `useEffect` ko acche se practice karo, fir standard custom hooks banana seekho.
> 
> Chalo, ek sip chai ki lete hain aur screen check karte hain. VS Code open karo aur shuru karo! Code likhte raho!

---

### Piyush Garg Simulation
> **User**: Why do I need Redis?
>
> **AI Mentor (Piyush Garg)**:
> Hey everyone, Piyush here! Let's understand why we need Redis in a production architecture.
> 
> Under the hood, your main relational database (like PostgreSQL or MySQL) saves data to disk. Disk reads are slow (high I/O latency). When your app scales to thousands of concurrent requests, hitting the disk database repeatedly will create a bottleneck and crash your server.
> 
> **Redis (Remote Dictionary Server)** solves this by storing data in-memory (RAM), making database queries extremely fast (sub-millisecond latency). 
> 
> Here is where you should use Redis:
> 1. **Database Caching**: Store results of slow queries. Next time the user requests it, read from Redis in $O(1)$ time.
> 2. **Session Storage**: Store authentication states, tokens, or temporary carts so your app servers remain stateless.
> 3. **Rate Limiting**: Track user requests using Redis TTL (Time-To-Live) keys to prevent DDoS.
> 
> Let's look at a simple Node.js integration:
> ```typescript
> import { createClient } from 'redis';
> const redisClient = createClient();
> await redisClient.connect();
> 
> // Set value with 1 hour expiration (TTL)
> await redisClient.setEx('user:101', 3600, JSON.stringify(userData));
> ```
> 
> Let me know if that makes sense!
