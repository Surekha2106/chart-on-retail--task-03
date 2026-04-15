<div align="center">
  <h1 align="center">🛍️ Retail Analytics Dashboard</h1>
  <p align="center">
    <strong>Interactive visualization of retail sales data, performance metrics, and business insights.</strong>
  </p>
  
  <p align="center">
    <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
    <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  </p>
</div>

<br />

## 🌟 Overview

The **Retail Analytics Dashboard** is a fast, responsive, and beautifully designed web application built to help businesses extract meaningful, actionable insights from their sales data. It allows users to track performance KPIs, analyze profit margins across multiple regions, identify high-performing categories, and drill down into data using custom filters.

Designed as part of a Data Analytics internship submission, it features seamless CSV upload functionality directly in the browser with privacy-first client-side parsing.

---

## ✨ Key Features

- **📊 Comprehensive Data Visualization**: Beautiful line charts, bar graphs, and pie charts built with Recharts.
- **📈 Real-time KPI Tracking**: Watch your core metrics (Total Sales, Total Profit, Orders, Avg Sales) dynamically update.
- **🔍 Advanced Filtering**: Deep-dive into specific data segments using Category, Region, and custom Date Span filters.
- **📁 CSV Upload & Parse**: Instantly replace the mock data by uploading your own retail `.csv` datasets. parsed securely in the browser.
- **📥 One-Click Export**: Download filtered reports and insights back to CSV format instantly.
- **💡 Automated Business Insights**: Quick-view insights summarizing region, category, and seasonal profitability.

---

## 🛠️ Built With

* **Frontend Framework**: [React 18](https://reactjs.org/) & [Vite](https://vitejs.dev/)
* **Styling**: [Tailwind CSS](https://tailwindcss.com/)
* **Charts & Visualizations**: [Recharts](https://recharts.org/)
* **Icons**: [Lucide React](https://lucide.dev/)
* **Data Parsing**: [PapaParse](https://www.papaparse.com/)

---

## 🚀 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine.

### Prerequisites

Ensure you have Node.js installed. If not, download it from [Node.js Official Website](https://nodejs.org/).

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/retail-analytics-dashboard.git
   cd retail-analytics-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   Navigate to the local URL provided by Vite (usually `http://localhost:5173/`).

---

## 📂 Project Structure

```text
📦 src
 ┣ 📂 assets/          # Static assets (images, icons)
 ┣ 📜 App.jsx          # Main application logic and dashboard layout
 ┣ 📜 data.js          # Default mock dataset and metric calculation helpers
 ┣ 📜 index.css        # Global Tailwind CSS imports and custom styling
 ┗ 📜 main.jsx         # React application entry point
```

---

## 🎨 UI/UX Design

The dashboard uses a modern "Glassmorphism" aesthetic with deep oceanic color themes (`bg-[#0A192F]`), glowing accents (`#00E5FF`), and smooth framer-motion transitions to provide a highly premium, state-of-the-art analytical experience. 

---

## 🤝 Acknowledgments

- Built as a submission for the **Oasis Infobyte** Data Analytics Internship.
- Inspiration taken from modern SaaS dashboard layouts and data visualization best practices.
