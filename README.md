# DevSim AI Tech Mentor Simulator

DevSim is a client-side AI-powered web application that simulates authentic conversations with popular Indian tech educators **Hitesh Choudhary** (creator of *Chai aur Code*) and **Piyush Garg** (systems and DevOps educator). The simulator captures their communication styles, vocabulary, core taglines, and pedagogical approaches.

## 🚀 Key Features

*   **Mentor Switching**: Seamlessly toggle between Hitesh and Piyush.
*   **Adaptive Glassmorphic Themes**: The UI theme morphs dynamically:
    *   **Hitesh Choudhary**: Warm amber/chai accents, featuring "Chai aur Code" branding.
    *   **Piyush Garg**: Cool indigo/system accents, featuring "Building Devs" branding.
*   **Onboarding & Configuration Panel**:
    *   **Live Mode**: Securely save your Google Gemini API Key locally in your browser (`localStorage`).
    *   **Model Selection**: Toggle between `gemini-2.5-flash` (recommended), `gemini-2.0-flash`, `gemini-1.5-flash`, etc.
    *   **Parameter Fine-tuning**: Direct control over temperature settings.
*   **Demo Mode (Local Offline Simulator)**: Don't have a Gemini API key? Try **Demo Mode** instantly! It runs a keyword-matching rules engine locally that mimics the mentors' catchphrases, codes, and style hooks for queries about React, Docker, Git, scaling systems, Node.js event loops, WebRTC, and greetings.
*   **In-App Documentation**: An integrated tabbed documentation reader directly within the app UI to review architecture, prompt designs, and sample conversations.
*   **Code Block UX**: Full Markdown formatting for model answers with high-yield syntax blocks, language headings, and copy-to-clipboard functionality.

---

## 📂 Project Structure

```
GeAIJS/
├── index.html        # Main HTML layout, modals, and container shells
├── style.css         # Custom CSS variables, glassmorphic layout, and theme changes
├── app.js            # Main JS logic: local storage sync, Gemini API client, and Mock Engine
├── persona_data.js   # Mentor profiles, detailed system instructions, and suggested prompts
├── documentation.md  # Data collection, prompt strategies, and context management documentation
└── README.md         # Setup and execution instructions (this file)
```

---

## 🛠️ Setup & Execution Instructions

### Option 1: Double-Click (Zero Setup, No Server Required)
Because this application is built using lightweight standard scripts, it has no dependencies or compilation steps.
1. Download or clone this repository.
2. Locate the [index.html](file:///c:/Projects/GenAI/GeAIJS/index.html) file.
3. Right-click [index.html](file:///c:/Projects/GenAI/GeAIJS/index.html) and select **Open with** your preferred browser (Chrome, Edge, Firefox, or Safari).
4. Select **Start in Demo Mode** to test instantly, or enter your Gemini API Key in the settings modal to connect the live LLM.

### Option 2: Run via Local Server (Recommended for Developers)
If you prefer to run it inside a local development server:

*   **Using Node/npm (npx):**
    ```bash
    # Run a simple static file server in the project directory
    npx serve .
    ```
*   **Using Python:**
    ```bash
    # For Python 3
    python -m http.server 8000
    ```
    Then visit `http://localhost:8000` in your web browser.
*   **Using VS Code:**
    Install the **Live Server** extension, open the directory, and click the **Go Live** button in the bottom status bar.

---

## 🔑 How to Get a Gemini API Key
1. Go to [Google AI Studio](https://aistudio.google.com/).
2. Log in with your Google account.
3. Click the **Get API Key** button in the sidebar.
4. Copy the generated key.
5. In the DevSim App, click **Settings** (or use the onboarding overlay) and paste your key.

---

## 📄 Submission Information
*   **Public Repository:** Ready to push to GitHub. Initialize with:
    ```bash
    git init
    git add .
    git commit -m "Initial commit - DevSim AI Tech Mentor Simulator"
    git branch -M main
    git remote add origin <your-repo-url>
    git push -u origin main
    ```
