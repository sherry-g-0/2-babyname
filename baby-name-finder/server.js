const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Load name data
const loadNames = (gender) => {
  const filePath = path.join(__dirname, 'data', `${gender}-names.json`);
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
};

// Calculate match score based on user preferences
const calculateMatchScore = (name, preferences, priorities) => {
  let score = 0;
  let totalWeight = 0;

  // Sort priorities by priority level (1 = highest)
  const sortedPriorities = Object.entries(priorities)
    .filter(([attr]) => preferences[attr] !== undefined)
    .sort((a, b) => a[1] - b[1]);

  sortedPriorities.forEach(([attr, priority]) => {
    const weight = 1 / priority; // Higher priority = higher weight
    const userValue = preferences[attr];
    
    if (userValue === undefined) return;

    let nameValue = null;
    let matchScore = 0;

    switch (attr) {
      case 'popularity':
        // Popularity: 1 = unique, 5 = popular
        // Lower rank = more popular
        const popularityScore = name.popularity_rank <= 50 ? 5 : 
                               name.popularity_rank <= 100 ? 4 :
                               name.popularity_rank <= 200 ? 3 :
                               name.popularity_rank <= 300 ? 2 : 1;
        matchScore = 5 - Math.abs(popularityScore - userValue);
        break;

      case 'masculine':
        if (name.masculine_score !== undefined) {
          matchScore = 5 - Math.abs(name.masculine_score - userValue);
        }
        break;

      case 'artistic':
        if (name.artistic_score !== undefined) {
          matchScore = 5 - Math.abs(name.artistic_score - userValue);
        }
        break;

      case 'feminine':
        if (name.feminine_score !== undefined) {
          matchScore = 5 - Math.abs(name.feminine_score - userValue);
        }
        break;

      case 'syllables':
        matchScore = 5 - Math.abs(name.syllables - userValue);
        break;

      case 'religious':
        if (userValue === 1 && name.religious) {
          matchScore = 5;
        } else if (userValue === 1 && !name.religious) {
          matchScore = 0;
        } else if (userValue === 0 && !name.religious) {
          matchScore = 5;
        } else {
          matchScore = 3;
        }
        break;

      case 'style':
        const styleMap = { 'Traditional': 1, 'Classic': 2, 'Modern': 3, 'Vintage': 4 };
        const nameStyleValue = styleMap[name.style] || 2;
        matchScore = 5 - Math.abs(nameStyleValue - userValue);
        break;
    }

    score += matchScore * weight;
    totalWeight += weight;
  });

  return totalWeight > 0 ? score / totalWeight : 0;
};

// Filter names based on criteria
const filterNames = (names, preferences) => {
  return names.filter(name => {
    // Check starting letters
    if (preferences.starts_with) {
      if (!name.name.toLowerCase().startsWith(preferences.starts_with.toLowerCase())) {
        return false;
      }
    }

    // Check ending letters
    if (preferences.ends_with) {
      if (!name.name.toLowerCase().endsWith(preferences.ends_with.toLowerCase())) {
        return false;
      }
    }

    return true;
  });
};

// API endpoint to search names
app.post('/api/search', (req, res) => {
  try {
    const { gender, preferences, priorities, numResults } = req.body;

    if (!gender) {
      return res.status(400).json({ error: 'Gender is required' });
    }

    // Load appropriate name data
    let names = [];
    if (gender === 'boy') {
      names = loadNames('boys');
    } else if (gender === 'girl') {
      names = loadNames('girls');
    } else if (gender === 'unisex') {
      names = loadNames('unisex');
    } else {
      return res.status(400).json({ error: 'Invalid gender' });
    }

    // Filter names
    let filteredNames = filterNames(names, preferences || {});

    // If no matches but we have preferences, relax filters
    if (filteredNames.length === 0 && (preferences.starts_with || preferences.ends_with)) {
      // Try without ending filter first
      if (preferences.ends_with) {
        const relaxedPrefs = { ...preferences };
        delete relaxedPrefs.ends_with;
        filteredNames = filterNames(names, relaxedPrefs);
      }
      // If still no matches, try without starting filter
      if (filteredNames.length === 0 && preferences.starts_with) {
        const relaxedPrefs = { ...preferences };
        delete relaxedPrefs.starts_with;
        filteredNames = filterNames(names, relaxedPrefs);
      }
      // If still no matches, use all names
      if (filteredNames.length === 0) {
        filteredNames = names;
      }
    }

    // Calculate match scores
    const namesWithScores = filteredNames.map(name => ({
      ...name,
      matchScore: calculateMatchScore(name, preferences || {}, priorities || {})
    }));

    // Sort by match score (descending)
    namesWithScores.sort((a, b) => b.matchScore - a.matchScore);

    // Return top N results
    const results = namesWithScores.slice(0, numResults || 10).map(name => ({
      name: name.name,
      popularity_rank: name.popularity_rank,
      meaning: name.meaning,
      origin: name.origin,
      syllables: name.syllables,
      style: name.style,
      religious: name.religious,
      celebrity_association: name.celebrity_association,
      matchScore: Math.round(name.matchScore * 10) / 10
    }));

    res.json({ results });
  } catch (error) {
    console.error('Error searching names:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

