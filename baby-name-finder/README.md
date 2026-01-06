# Baby Name Finder 👶 :D

A comprehensive website to help new parents find the perfect name for their baby based on personalized preferences and priorities.

## Features

- **Gender Selection**: Choose from Boy, Girl, or Unisex names
- **Attribute Prioritization**: Select and prioritize attributes by clicking them in order of importance
- **Customizable Preferences**: Set your preferences for each selected attribute:
  - Popularity (Unique to Very Popular)
  - Masculine/Feminine scores
  - Artistic score
  - Number of syllables
  - Religious association
  - Style (Traditional, Classic, Modern, Vintage)
- **Additional Filters**: 
  - Filter by starting letters (e.g., "Ja")
  - Filter by ending letters (e.g., "ia")
  - Choose number of results
- **Smart Matching**: Advanced algorithm that scores names based on your priorities and preferences
- **Comprehensive Results**: Each name includes:
  - Match score (0-5)
  - Popularity rank (based on SSA data)
  - Meaning and origin
  - Syllable count
  - Style classification
  - Religious association (if applicable)
  - Celebrity associations

## Installation

### Option 1: Using Python (Recommended - Works without Node.js)

1. Install Python dependencies:
```bash
pip3 install -r requirements.txt
```

2. Start the server:
```bash
python3 server.py
```

3. Open your browser and navigate to:
```
http://localhost:8000
```

**Note:** If port 8000 is also in use, you can change it in `server.py` (last line).

### Option 2: Using Node.js

1. Install Node.js from https://nodejs.org/ if not already installed

2. Install Node.js dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

4. Open your browser and navigate to:
```
http://localhost:3000
```

## How to Use

1. **Select Gender**: Click on Boy, Girl, or Unisex
2. **Prioritize Attributes**: Click on attributes in order of importance (1st click = Priority 1, 2nd click = Priority 2, etc.)
3. **Set Preferences**: Use the sliders to set your preferred values for each attribute
4. **Add Filters** (Optional): Specify starting/ending letters and number of results
5. **Search**: Click "Find Names" to see your personalized results

## Data

The website uses comprehensive name databases:
- `data/boys-names.json` - 500+ boy names
- `data/girls-names.json` - 500+ girl names  
- `data/unisex-names.json` - 500+ unisex names

Each name includes popularity rankings based on SSA (Social Security Administration) data, meanings, origins, celebrity associations, and more.

## Technology Stack

- **Backend**: Node.js with Express
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Data**: JSON files with comprehensive name information

## Notes

- The matching algorithm prioritizes names based on your selected priority order
- If no names match your exact criteria (e.g., starting letters), the system will provide the best available matches
- Match scores range from 0-5, with 5 being the best match

