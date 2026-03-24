🌿 Digital Santhe

Digital Santhe is a hyperlocal, direct-to-consumer digital marketplace designed to empower local farmers by connecting them directly with buyers. Built during a 24-hour national-level hackathon, the platform eliminates middlemen, allowing farmers to set up digital stalls, manage fresh produce, and negotiate prices in real-time with customers.

🚀 Core Features

🛒 Hyperlocal Marketplace

Location-Based Discovery: Buyers can filter the market to see "Native" stalls (within their own pincode) or browse the entire state.

Digital Stalls: Farmers can create and manage their own digital storefronts, complete with descriptions and shop status toggles (Open/Closed).

🤝 Real-Time AI Negotiation

Interactive Bargaining: Just like a traditional Indian Santhe (market), buyers can make counter-offers on products.

AI Negotiator: Integrated with Gemini 1.5 Flash, the platform provides farmers with AI-suggested counter-prices based on their minimum acceptable price and current market trends.

🎙️ AI Voice Assistant

Accessibility First: A persistent voice assistant powered by Google Generative AI allows users to search for products or navigate the marketplace using natural voice commands.

🌍 Multi-Language Support

Localized Experience: Full internationalization (i18n) support for English, Kannada, and Hindi, making the platform accessible to local farming communities.

🔐 Secure Infrastructure

Role-Based Access: Dedicated dashboards for Farmers (inventory/offer management) and Buyers (order history/negotiation tracking).

OTP Verification: Secure authentication flow including phone-based OTP verification via Supabase.

🛠️ Tech Stack

Frontend: React 19, Vite, Tailwind CSS 4

Backend/Database: Supabase (PostgreSQL, Realtime, Auth)

AI Integration: Google Generative AI (Gemini SDK)

State Management: React Context API

Icons: Lucide React

📁 Repository Structure

├── src/
│   ├── components/      # Reusable UI (Navbar, VoiceAssistant)
│   ├── lib/             # Supabase client, AuthContext, i18n config
│   ├── pages/           # Marketplace, Dashboards, Negotiation, etc.
│   └── App.jsx          # Route definitions
├── supabase_schema.sql  # Database tables and RLS policies
└── package.json         # Project dependencies


⚙️ Setup Instructions  

1. Fork and Clone

To use this project, please Fork the repository to your own GitHub account first, then clone your fork:

git clone [https://github.com/YOUR_USERNAME/hackathon-project.git](https://github.com/YOUR_USERNAME/hackathon-project.git)
cd digital-santhe


2. Install Dependencies

npm install


3. Environment Configuration

Create a .env.local file in the root directory and add your credentials:

VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GEMINI_API_KEY=your_google_gemini_api_key


4. Database Setup

Execute the supabase_schema.sql file in your Supabase SQL Editor to initialize the necessary tables and enable Realtime updates.

5. Run the Project

npm run dev


🤝 Support the Project

If you find this project useful or want to use it in your own work:

Give it a Star ⭐: It helps the project gain visibility and supports my work as a creator!

Fork it 🍴: Feel free to fork this repo to build your own version or add new features.

Contribute 💡: Pull requests and issue reports are always welcome.

👤 Credits

Built with ❤️ by Aditya Patil.

This project was developed during a national-level hackathon. It is open-source for the community. If you use, modify, or distribute this code, please ensure proper credit is given to the original author.