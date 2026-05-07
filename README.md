# NyayaFlow AI — Court Judgment Intelligence Platform

**From judgment PDF to verified action plan.** NyayaFlow AI is a decision-intelligence system designed for government departments to extract actionable directives from court judgments, compute compliance deadlines, and manage approval workflows with architectural trust.

![NyayaFlow Banner](https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=2000)

## 🏛️ Project Vision
NyayaFlow bridges the gap between complex legal documents and administrative action. By combining RAG-powered extraction with human-in-the-loop verification, it ensures that no court directive is missed and every deadline is met with transparency and auditability.

## ✨ Key Features
- **🎯 Source-Anchored Extraction**: Every directive is linked to its exact page and paragraph in the original judgment PDF.
- **🕒 Intelligent Deadlines**: Automatically computes deadlines (e.g., "within 8 weeks of order") into actionable calendar dates.
- **🛡️ Trust-Gate Architecture**: No AI-generated content reaches the final dashboard until a named officer has manually verified and signed off.
- **🌍 Bilingual Support**: Seamlessly toggle between **English** and **Kannada** across the entire operations center.
- **📊 Intelligence Dashboard**: High-level analytics on case load, risk distribution, and department-wise compliance trends.
- **🤖 RAG Assistant**: A grounded AI assistant that answers questions based strictly on the indexed judgments.

## 🎨 Design Philosophy: "AI-Gov OS"
The platform features a **Premium Dark Emerald Glassmorphism** UI, designed to feel like a modern, professional operating system for legal technology.
- **Palette**: Dark Emerald (#071A17), Teal Accents (#1ED7B5), Ivory Typography.
- **Effects**: Backdrop blur (14px), subtle glowing borders, and smooth interactive transitions.

## 🛠️ Tech Stack
- **Frontend**: React 18, Vite, Vanilla CSS (Premium Glassmorphism).
- **Backend**: Node.js (Express), SQLite (Persistent review state).
- **Intelligence**: RAG Pipeline (TF-IDF/Vector search), OpenAI/Claude for extraction grounding.
- **Localization**: Custom Context-based i18n supporting English & Kannada.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/Abhiramrushi/gov-ai.git
   cd gov-ai
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   Create a `.env` file in the root:
   ```env
   OPENAI_API_KEY=your_key_here
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## 📸 Screenshots
*(Add your own screenshots here to wow the judges!)*

---
Built for the **SummerSaaS Hackathon 2026** · Supporting the Karnataka High Court Judgment Compliance.
