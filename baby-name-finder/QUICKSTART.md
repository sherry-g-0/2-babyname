# Quick Start Guide

## Prerequisites

You need to have Node.js installed on your system. If you don't have it:

1. Download Node.js from https://nodejs.org/
2. Install it following the installation instructions
3. Verify installation by running: `node --version` and `npm --version`

## Setup Steps

1. **Navigate to the project directory:**
   ```bash
   cd baby-name-finder
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

4. **Open your browser:**
   Navigate to `http://localhost:8000` (or `http://localhost:3000` if using Node.js)

## Using the Website

1. **Select Gender**: Choose Boy, Girl, or Unisex
2. **Prioritize Attributes**: Click attributes in order of importance
   - First click = Priority 1 (most important)
   - Second click = Priority 2
   - And so on...
3. **Set Preferences**: Use sliders to set your preferred values
4. **Add Filters** (Optional): 
   - Specify starting letters (e.g., "Ja")
   - Specify ending letters (e.g., "ia")
   - Choose number of results (default: 10)
5. **Search**: Click "Find Names" to see results

## Features

- **Smart Matching**: Names are scored based on your priorities
- **Comprehensive Data**: Each name includes popularity, meaning, origin, celebrities, and more
- **Flexible Filtering**: Even if exact matches aren't found, you'll get the best available options
- **Beautiful UI**: Modern, responsive design that works on all devices

## Troubleshooting

- **Port 3000 already in use**: Change the PORT in `server.js` to a different number
- **No results found**: Try relaxing your filters or adjusting preferences
- **Server won't start**: Make sure Node.js is installed and dependencies are installed (`npm install`)

