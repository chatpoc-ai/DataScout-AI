# DataScout AI - Intelligent Web Data Extractor

![Status](https://img.shields.io/badge/Status-Active-success)
![AI-Powered](https://img.shields.io/badge/AI-Gemini%202.5-blue)
![Tech](https://img.shields.io/badge/React-19-61dafb)

DataScout AI is a desktop-class web application designed to automate the extraction of numerical data from webpages. Powered by **Google's Gemini 2.5 Flash** model, it goes beyond simple scraping by identifying data context, detecting duplicate entries through semantic understanding, and generating professional reports.

## ✨ Key Features

- **AI-Powered Extraction**: Uses Gemini 2.5 Flash to parse unstructured HTML and identify significant numerical data points with context.
- **Smart Duplicate Detection**: Intelligently flags duplicate numbers (e.g., repeated Invoice IDs or double-counted revenue) and highlights them in the UI.
- **Visual Analytics Dashboard**: Displays real-time statistics including unique vs. duplicate counts and data distribution charts.
- **Automated Summaries**: Generates a natural language executive summary of the analyzed data.
- **Multi-Format Export**:
  - **PDF Reports**: Clean, professional documents with embedded summaries and color-coded tables.
  - **Excel Sheets**: Structured `.xlsx` files for further financial modeling or analysis.
- **Robust Error Handling**: Includes fallback modes for CORS restrictions and network issues.

---

## 📋 Product Requirements Document (PRD)

### 1. App Overview
A web application that automatically extracts data from specified webpages, converts it into structured documents, and uses AI to identify duplicate numbers within the dataset.

### 2. Target Audience
- **Business Analysts** needing to audit web-based reports.
- **Data Entry Personnel** looking to automate manual copy-pasting.
- **Researchers** aggregating numerical data from multiple sources.

### 3. User Flow
1.  **Input**: User enters a target URL into the search bar.
2.  **Process**: 
    - App attempts to fetch HTML via CORS proxy.
    - Raw text is sent to Gemini API with specific schema instructions.
3.  **Review**: 
    - Dashboard updates with total counts and duplicate percentages.
    - Data table displays individual items with "Context" and "Original String".
4.  **Action**: User exports the cleaned data to PDF or Excel.

### 4. Data Model
- **ExtractedItem**: `{ value: number, originalString: string, context: string, isDuplicate: boolean }`
- **Stats**: `{ totalItems: number, duplicateCount: number, uniqueCount: number }`

---

## 🛠 Tech Stack

| Component | Technology | Description |
|-----------|------------|-------------|
| **Frontend** | React 19 | Component-based UI architecture. |
| **Language** | TypeScript | Strongly typed code for reliability. |
| **Styling** | Tailwind CSS | Utility-first CSS for rapid, responsive design. |
| **AI / LLM** | @google/genai | Integration with Gemini 2.5 Flash for reasoning. |
| **Charts** | Recharts | Composable visualization library for React. |
| **PDF** | jsPDF + AutoTable | Client-side PDF generation. |
| **Excel** | SheetJS (xlsx) | Client-side spreadsheet generation. |
| **Icons** | Lucide React | Clean, consistent SVG icons. |

---

## 🚀 Setup & Usage

### Prerequisites
- A valid Google Gemini API Key (`API_KEY`).

### Running Locally
1.  **Environment Setup**:
    Ensure the `process.env.API_KEY` is available in your environment or injected via your build tool.

2.  **Dependencies**:
    This project utilizes ES Modules via CDN (importmap) for a zero-build setup, ideal for rapid prototyping and CodePen/AI Studio environments. 
    
    *See `index.html` for the import map configuration.*

3.  **Launch**:
    Serve the root directory using any static file server (e.g., `serve`, `live-server`, or VS Code Live Server).

### Handling CORS
Web browsers restrict fetching HTML from cross-origin domains. DataScout AI implements a two-tier strategy:
1.  **CORS Proxy**: Attempts to route requests through a public proxy (`api.allorigins.win`) to bypass restrictions.
2.  **Mock Fallback**: If the proxy fails or the user enters a test URL, the app gracefully degrades to use internal mock data for demonstration purposes.

---

## 📂 Project Structure

```
/
├── index.html              # Entry point & Import Maps
├── index.tsx               # React Root
├── App.tsx                 # Main Application Logic
├── types.ts                # TypeScript Interfaces
├── metadata.json           # Application Metadata
├── services/
│   ├── geminiService.ts    # AI Integration (Gemini 2.5)
│   └── exportService.ts    # PDF & Excel Generation Logic
└── components/
    └── Dashboard.tsx       # Stats & Charts Component
```