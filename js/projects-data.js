/* ==========================================================================
   Digital-Identity · Project Catalog (Public-Safe Summaries Only)
   Zero private IPs, tokens, credentials, or internal endpoints.
   ========================================================================== */
window.PORTFOLIO_PROJECTS = [
  {
    id: "sdv",
    title: "Software-Defined Vehicle (SDV)",
    subtitle: "Linux Systems Simulation",
    category: "systems",
    categoryLabel: "Linux & Systems",
    lang: "C · SocketCAN",
    visibility: "public",
    featured: true,
    thumb: "assets/images/thumb-sdv.jpg",
    summary:
      "Modular C simulation of a centralized Software-Defined Vehicle compute architecture running on native Linux SocketCAN across dual virtual CAN domains (vcan0 & vcan1).",
    architecture:
      "Consolidates 10 independent Linux ECU processes under a Central Vehicle Computer (CVC) using non-blocking select() I/O multiplexing. Isolates powertrain/chassis/HV-battery safety traffic (vcan0) from body/HMI/climate/OTA traffic (vcan1), complete with cross-bus software routing and active safety arbitration.",
    highlights: [
      "10-node topology with independent raw PF_CAN sockets (SOCK_RAW)",
      "Real-time powertrain physics, ABS slip modulation, EPS assist curves & thermal loop",
      "Packed structs & fixed-point math for deterministic frame encoding",
      "Includes 4 compiled PDF technical guides (CAN Fundamentals → Code Deep Dive)",
    ],
    tags: ["C", "Linux SocketCAN", "vcan0 / vcan1", "select() I/O", "Dual-Bus"],
    stackKeys: ["C", "Linux"],
    links: [
      { label: "GitHub Repo", url: "https://github.com/VamsiReddyBora/SDV", primary: true },
    ],
  },
  {
    id: "macrobite",
    title: "MacroBite v1.3.0",
    subtitle: "Privacy-First AI Nutrition App",
    category: "android",
    categoryLabel: "Android",
    lang: "Kotlin · Compose",
    visibility: "public",
    featured: true,
    thumb: "assets/videos/macrobite-poster.jpg",
    video: "assets/videos/macrobite-intro.mp4",
    summary:
      "Zero-ad, offline-first Android calorie & macro tracker built with 100% Jetpack Compose, Room DB, ML Kit barcode scanning, Health Connect sync, and pluggable LLM backends.",
    architecture:
      "Clean Architecture + MVVM + Hilt + Room + DataStore. Logs meals in seconds via natural text, voice ripple, camera photos, or OpenFoodFacts barcode lookup (saving unknown package photos locally forever). Supports Google Gemini or any self-hosted OpenAI-compatible LLM (Ollama / vLLM).",
    highlights: [
      "Segmented macro gauge ring with real-time Atwater nutrition calculations",
      "Multimodal logging: text, voice, camera, barcode memory & 1-tap presets",
      "Home screen widget for silent background text/voice logging with zero flash",
      "Health Connect sync, BMI/weight analytics, CSV export & silent auto-backup",
    ],
    tags: ["Kotlin", "Jetpack Compose", "Room DB", "Hilt", "Health Connect", "Gemini / Ollama"],
    stackKeys: ["Kotlin", "Android", "AI"],
    links: [
      { label: "GitHub Repo", url: "https://github.com/VamsiReddyBora/MacroBite", primary: true },
      { label: "Download APK", url: "https://github.com/VamsiReddyBora/MacroBite/releases/latest", primary: false },
    ],
  },
  {
    id: "kevin-control",
    title: "Kevin Control",
    subtitle: "Workstation & Orb Telemetry PWA",
    category: "systems",
    categoryLabel: "Linux & Systems",
    lang: "Python · PWA",
    visibility: "private",
    featured: false,
    thumb: "assets/images/thumb-kevinterm.jpg",
    summary:
      "Installable Progressive Web App and Python backend console unifying remote Linux workstation telemetry, embedded xterm.js PTY terminal access, and device management.",
    architecture:
      "Single-page Carbon & Amber console backed by an asynchronous Python FastAPI server. Uses WebAuthn passkey/biometric verification, lightweight WebSocket PTY streaming for tmux/CLI control, live CPU/RAM/thermal telemetry, and on-demand screen snapshots.",
    highlights: [
      "Biometric passkey & owner verification gate protecting every remote action",
      "Embedded xterm.js interactive terminal with touch-friendly shortcut keys",
      "Hardware telemetry (CPU, memory, battery, storage, active daemons) at low overhead",
      "Optimized 60 fps responsive UI for both desktop browsers and mobile PWAs",
    ],
    tags: ["Python", "FastAPI", "PWA", "xterm.js", "WebAuthn", "WebSockets"],
    stackKeys: ["Python", "Linux", "Web"],
    links: [],
  },
  {
    id: "kevin-orb",
    title: "Kevin Orb",
    subtitle: "Native Android Voice & Bridge Overlay",
    category: "android",
    categoryLabel: "Android",
    lang: "Kotlin · OpenGL ES",
    visibility: "private",
    featured: false,
    blueprint: "orb",
    summary:
      "Native Kotlin Android assistant featuring an OpenGL ES animated orb and edge-glow overlay, system VoiceInteractionService integration, and remote action execution.",
    architecture:
      "Built as a lightweight overlay service with custom GLSL-shaded orb rendering, Android Live Update notification status pills (listening/thinking/camera), Quick Settings tile, and optional session-scoped AccessibilityService UI bridge for controlled automation.",
    highlights: [
      "Hardware-accelerated OpenGL ES orb & edge-glow renderer",
      "System VoiceInteractionService, Quick Settings tile & home screen widget",
      "Camera capture indicator chip & live state feedback in status bar pill",
      "Session-scoped temporary accessibility lifecycle that auto-disables on TTL",
    ],
    tags: ["Kotlin", "OpenGL ES", "GLSL", "Android Service", "Voice UI"],
    stackKeys: ["Kotlin", "Android", "AI"],
    links: [],
  },
  {
    id: "kevin-alert",
    title: "Kevin Alert",
    subtitle: "Direct-Boot NFC & QR Priority Alarms",
    category: "android",
    categoryLabel: "Android",
    lang: "Kotlin · NFC",
    visibility: "private",
    featured: false,
    blueprint: "alert",
    summary:
      "Reboot-persistent Android priority alerting and routine-enforcement app combining Direct-Boot lock screens, physical NFC tag verification, and ML Kit QR rescue scanning.",
    architecture:
      "Uses Device-Protected Storage so scheduled enforcement survives restarts before first unlock. Dismissals require either physical NFC tag reader-mode verification (hashed UID / signed NDEF) or CameraX + ML Kit rescue QR scanning.",
    highlights: [
      "Direct-Boot-aware full-screen reminder lock screen with optional kiosk mode",
      "Hardware NFC reader-mode verification with cryptographic UID matching",
      "CameraX + ML Kit offline rescue QR scanner fallback",
      "Priority wake-alert forwarding built with Jetpack Compose",
    ],
    tags: ["Kotlin", "Jetpack Compose", "NFC", "CameraX", "ML Kit", "Direct-Boot"],
    stackKeys: ["Kotlin", "Android"],
    links: [],
  },
  {
    id: "spendwise",
    title: "SpendWise",
    subtitle: "100% Offline Finance Android App",
    category: "android",
    categoryLabel: "Android",
    lang: "Kotlin · Compose",
    visibility: "public",
    featured: false,
    thumb: "assets/images/thumb-spendwise.jpg",
    summary:
      "High-precision, 100% offline Android expense tracker that auto-ingests bank SMS, silent UPI notifications, and PDF statements with zero internet permissions.",
    architecture:
      "Multi-layer local ingestion engine using BroadcastReceiver, telephony ContentObserver, and NotificationListenerService for Google Pay, PhonePe, Paytm, CRED, and BHIM. Includes a custom lightweight OpenXML engine for filtered .xlsx and CSV exports.",
    highlights: [
      "Zero cloud accounts, zero analytics, zero internet permissions",
      "Tactile sleeve-wallet balance card with spring-physics day navigation",
      "Offline PDF bank statement parser & category auto-tagging",
      "Custom OpenXML Excel (.xlsx) & CSV export by custom date range",
    ],
    tags: ["Kotlin", "Jetpack Compose", "Material 3", "Offline-First", "OpenXML"],
    stackKeys: ["Kotlin", "Android"],
    links: [
      { label: "GitHub Repo", url: "https://github.com/VamsiReddyBora/SpendWise", primary: true },
      { label: "v1.0.0 APK", url: "https://github.com/VamsiReddyBora/SpendWise/releases/latest", primary: false },
    ],
  },
  {
    id: "bingo",
    title: "BINGO 2.0",
    subtitle: "Real-Time Multiplayer Android + Web",
    category: "android",
    categoryLabel: "Android",
    lang: "Kotlin · MQTT",
    visibility: "public",
    featured: false,
    thumb: "assets/videos/bingo-poster.jpg",
    video: "assets/videos/bingo-intro.mp4",
    summary:
      "Multiplayer Bingo across Android and web featuring AI lobby bots, Nearby Network offline play, MQTT real-time sync, friends system, and in-app APK updates.",
    architecture:
      "Hybrid networking layer combining MQTT pub/sub rooms for internet multiplayer with Android Nearby Connections for zero-internet local matches, backed by lightweight latency telemetry and companion GitHub Pages web play.",
    highlights: [
      "Seamless play across AI bots, local Nearby Network & MQTT rooms",
      "Friends invites, live notifications & lobby readiness tracking",
      "Companion web client hosted on GitHub Pages",
      "In-app version checker & streamlined APK release updates",
    ],
    tags: ["Kotlin", "MQTT", "Nearby Network", "Multiplayer", "Web Companion"],
    stackKeys: ["Kotlin", "Android", "Web"],
    links: [
      { label: "GitHub Repo", url: "https://github.com/VamsiReddyBora/BINGO", primary: true },
      { label: "Live Web", url: "https://vamsireddybora.github.io/BINGO/", primary: false },
    ],
  },
  {
    id: "powerchrono",
    title: "PowerChrono",
    subtitle: "RTC-Driven Energy Automation",
    category: "embedded",
    categoryLabel: "Embedded & FPGA",
    lang: "Embedded C · ARM7",
    visibility: "public",
    featured: false,
    thumb: "assets/images/thumb-powerchrono.jpg",
    summary:
      "ARM7 LPC2148 embedded scheduler automating electrical loads via on-chip RTC alarms, 16×2 LCD status output, and 4×4 matrix keypad configuration.",
    architecture:
      "Bare-metal Embedded C firmware interfacing the LPC2148 on-chip RTC peripheral, HD44780 8-bit parallel LCD bus, row/column scanned 4×4 keypad, and interrupt-driven navigation switch with strict input validation.",
    highlights: [
      "Continuous real-time clock display with automated ON/OFF load switching",
      "Interrupt-driven configuration menu with multi-field validation",
      "Low-level GPIO register drivers for LCD (P0.0–P0.9) and keypad (P1.20–P1.23)",
      "Designed for reliable unattended industrial power scheduling",
    ],
    tags: ["LPC2148", "ARM7", "Embedded C", "On-Chip RTC", "16×2 LCD"],
    stackKeys: ["C", "Embedded"],
    links: [
      { label: "GitHub Repo", url: "https://github.com/VamsiReddyBora/PowerChrono-The-Future-of-Time-Driven-Energy-Automation", primary: true },
    ],
  },
  {
    id: "i2c-protocol",
    title: "I2C-Protocol on LPC2148",
    subtitle: "Bare-Metal Serial Bus Driver",
    category: "embedded",
    categoryLabel: "Embedded & FPGA",
    lang: "Assembly · ARM7",
    visibility: "public",
    featured: false,
    thumb: "assets/images/thumb-i2c.jpg",
    summary:
      "Register-level ARM7 master driver implementing 100 kHz I2C0 communication with a 24C256 EEPROM using random writes and repeated-START sequential reads.",
    architecture:
      "Deterministic state-machine sequence managing START, SLA+W, word addressing, repeated-START, SLA+R, multi-byte ACK, final NACK, and STOP conditions directly on NXP LPC2148 I2C0 hardware registers, verified live on a 16×2 LCD.",
    highlights: [
      "Hand-tuned protocol timing at 100 kHz standard mode",
      "Full repeated-START sequential read flow with explicit ACK/NACK control",
      "Persistent 24C256 external EEPROM read/write verification",
      "Real-time received byte visualization on 16×2 character LCD",
    ],
    tags: ["NXP LPC2148", "Assembly", "I2C0 (100 kHz)", "24C256 EEPROM", "Repeated-START"],
    stackKeys: ["Embedded", "C"],
    links: [
      { label: "GitHub Repo", url: "https://github.com/VamsiReddyBora/I2C-Protocol", primary: true },
    ],
  },
  {
    id: "fpga-cores",
    title: "Artix-7 I2C Master & SPI DAC Cores",
    subtitle: "Synthesizable FPGA RTL IP",
    category: "embedded",
    categoryLabel: "Embedded & FPGA",
    lang: "Verilog HDL · FPGA",
    visibility: "public",
    featured: false,
    thumb: "assets/images/thumb-fpga.jpg",
    summary:
      "Synthesizable Verilog HDL finite-state-machine controllers for I2C Master and SPI DAC peripherals, simulated and verified in Xilinx Vivado on Edge Artix-7.",
    architecture:
      "Synchronous RTL design with parameterized clock dividers, clean FSM handshake signals, glitch-free chip-select timing, and comprehensive testbenches verifying bit-level serial waveforms before hardware synthesis.",
    highlights: [
      "FSM-driven I2C Master supporting START, address, ACK sampling & STOP",
      "SPI Master controller driving external analog DAC hardware",
      "Verified via behavioral & post-synthesis waveforms in Xilinx Vivado",
      "Targeted and deployed on Edge Artix-7 FPGA development hardware",
    ],
    tags: ["Verilog HDL", "Edge Artix-7", "Xilinx Vivado", "I2C / SPI FSM"],
    stackKeys: ["Embedded"],
    links: [
      { label: "GitHub Profile", url: "https://github.com/VamsiReddyBora", primary: true },
    ],
  },
];
