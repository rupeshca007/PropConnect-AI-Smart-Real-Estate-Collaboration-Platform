# PropConnect AI – Smart Real Estate Collaboration Platform

PropConnect AI is a next-generation real estate collaboration platform combining real-time communication, AI-assisted property searching, side-by-side comparison tools, and custom broker analytics.

## Tech Stack
*   **Frontend**: React (Vite), Leaflet.js Maps, Chart.js, Vanilla CSS Glassmorphism
*   **Backend**: Node.js, Express, Socket.IO (Real-Time Chat & Live Updates)
*   **Services**: AI Property Assistant (Mock Gemini), ML Price Prediction, Broker Analytics

## Features
1.  **AI Assistant**: Ask questions like `"Show me 2 BHK under ₹70L in Whitefield"` or `"Calculate EMI for ₹95L property"`.
2.  **Real-Time Chat**: Chat instantly with brokers featuring typing indicators, read receipts, and property context.
3.  **Property Comparison**: Compare up to 4 properties side-by-side with per-row optimal metric highlighting.
4.  **Visit Booking**: Instant booking slots with calendar dates.
5.  **Broker Dashboard**: In-depth lead tracking, revenue analytics, and performance charts.
6.  **Admin Panel**: Monitor system status, manage users, and moderate properties.

## Getting Started

### 1. Backend Server Setup
```bash
cd server
npm install
npm start
```
*   Server runs on `http://localhost:5000`

### 2. Frontend Client Setup
```bash
cd client
npm install
npm run dev
```
*   Client runs on `http://localhost:5173`

### 3. Docker Deployment
```bash
docker-compose up --build
```
