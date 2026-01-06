// State management
const state = {
    gender: null,
    selectedAttributes: {},
    priorities: {},
    preferences: {},
    nextPriority: 1
};

// Attribute definitions
const attributes = {
    boy: {
        popularity: { label: 'Popularity', min: 1, max: 5, labels: ['Unique', 'Rare', 'Moderate', 'Popular', 'Very Popular'] },
        masculine: { label: 'Masculine', min: 1, max: 5, labels: ['Gentle', 'Moderate', 'Strong', 'Very Masculine', 'Extremely Masculine'] },
        artistic: { label: 'Artistic', min: 1, max: 5, labels: ['Traditional', 'Moderate', 'Creative', 'Very Artistic', 'Extremely Artistic'] },
        syllables: { label: 'Syllables', min: 1, max: 4, labels: ['1', '2', '3', '4+'] },
        religious: { label: 'Religious', min: 0, max: 1, labels: ['Not Religious', 'Religious'] },
        style: { label: 'Style', min: 1, max: 4, labels: ['Traditional', 'Classic', 'Modern', 'Vintage'], isButtonGroup: true },
        length: { label: 'Name Length', min: 1, max: 5, labels: ['Very Short (3-4)', 'Short (5)', 'Medium (6)', 'Long (7-8)', 'Very Long (9+)'] }
    },
    girl: {
        popularity: { label: 'Popularity', min: 1, max: 5, labels: ['Unique', 'Rare', 'Moderate', 'Popular', 'Very Popular'] },
        feminine: { label: 'Feminine', min: 1, max: 5, labels: ['Unisex', 'Moderate', 'Feminine', 'Very Feminine', 'Extremely Feminine'] },
        artistic: { label: 'Artistic', min: 1, max: 5, labels: ['Traditional', 'Moderate', 'Creative', 'Very Artistic', 'Extremely Artistic'] },
        syllables: { label: 'Syllables', min: 1, max: 4, labels: ['1', '2', '3', '4+'] },
        religious: { label: 'Religious', min: 0, max: 1, labels: ['Not Religious', 'Religious'] },
        style: { label: 'Style', min: 1, max: 4, labels: ['Traditional', 'Classic', 'Modern', 'Vintage'], isButtonGroup: true },
        length: { label: 'Name Length', min: 1, max: 5, labels: ['Very Short (3-4)', 'Short (5)', 'Medium (6)', 'Long (7-8)', 'Very Long (9+)'] }
    },
    unisex: {
        popularity: { label: 'Popularity', min: 1, max: 5, labels: ['Unique', 'Rare', 'Moderate', 'Popular', 'Very Popular'] },
        gender_balance: { label: 'Gender Balance', min: 1, max: 5, labels: ['Very Feminine', 'Feminine', 'Neutral', 'Masculine', 'Very Masculine'], isUnisexSlider: true },
        artistic: { label: 'Artistic', min: 1, max: 5, labels: ['Traditional', 'Moderate', 'Creative', 'Very Artistic', 'Extremely Artistic'] },
        syllables: { label: 'Syllables', min: 1, max: 4, labels: ['1', '2', '3', '4+'] },
        religious: { label: 'Religious', min: 0, max: 1, labels: ['Not Religious', 'Religious'] },
        style: { label: 'Style', min: 1, max: 4, labels: ['Traditional', 'Classic', 'Modern', 'Vintage'], isButtonGroup: true },
        length: { label: 'Name Length', min: 1, max: 5, labels: ['Very Short (3-4)', 'Short (5)', 'Medium (6)', 'Long (7-8)', 'Very Long (9+)'] }
    }
};

// Current step tracking
let currentStep = 1;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupGenderSelection();
});

// Navigation functions
function goBack() {
    if (currentStep > 1) {
        // Hide current step
        document.getElementById(`step${currentStep}`).classList.add('hidden');
        
        // Show previous step
        currentStep--;
        document.getElementById(`step${currentStep}`).classList.remove('hidden');
        
        // Hide results if showing
        document.getElementById('results').classList.add('hidden');
        
        // If going back to step 1, reset gender selection and theme
        if (currentStep === 1) {
            document.querySelectorAll('.gender-btn').forEach(btn => btn.classList.remove('selected'));
            state.gender = null;
            removeGenderTheme();
        }
    }
}

function goBackFromResults() {
    // Hide results
    document.getElementById('results').classList.add('hidden');
    
    // Show step 4 (filters) and step 5 (search button)
    document.getElementById('step4').classList.remove('hidden');
    document.getElementById('step5').classList.remove('hidden');
    currentStep = 4;
    
    // Maintain gender theme if gender is still selected
    if (state.gender) {
        applyGenderTheme(state.gender);
    }
}

function restart() {
    // Reset state
    state.gender = null;
    state.selectedAttributes = {};
    state.priorities = {};
    state.preferences = {};
    state.nextPriority = 1;
    
    // Hide all steps and results
    document.querySelectorAll('.step').forEach(step => step.classList.add('hidden'));
    document.getElementById('results').classList.add('hidden');
    
    // Reset UI elements
    document.querySelectorAll('.gender-btn').forEach(btn => btn.classList.remove('selected'));
    document.getElementById('startsWith').value = '';
    document.getElementById('endsWith').value = '';
    document.getElementById('numResults').value = '10';
    
    // Remove gender theme
    removeGenderTheme();
    
    // Show step 1
    currentStep = 1;
    document.getElementById('step1').classList.remove('hidden');
}

// Step 1: Gender Selection
function setupGenderSelection() {
    const genderButtons = document.querySelectorAll('.gender-btn');
    genderButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            genderButtons.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            state.gender = btn.dataset.gender;
            applyGenderTheme(state.gender);
            showStep2();
        });
    });
}

// Apply gender-based color theme
function applyGenderTheme(gender) {
    // Remove all theme classes
    document.body.classList.remove('theme-boy', 'theme-girl', 'theme-unisex');
    
    // Add appropriate theme class
    if (gender === 'boy') {
        document.body.classList.add('theme-boy');
        updateGenderIndicators('👦 Boy');
    } else if (gender === 'girl') {
        document.body.classList.add('theme-girl');
        updateGenderIndicators('👧 Girl');
    } else if (gender === 'unisex') {
        document.body.classList.add('theme-unisex');
        updateGenderIndicators('🌈 Unisex');
    }
}

// Update gender indicators in step headers
function updateGenderIndicators(text) {
    const indicators = document.querySelectorAll('.gender-indicator');
    indicators.forEach(indicator => {
        indicator.textContent = text;
    });
}

// Remove gender theme (for restart)
function removeGenderTheme() {
    document.body.classList.remove('theme-boy', 'theme-girl', 'theme-unisex');
    // Clear gender indicators
    const indicators = document.querySelectorAll('.gender-indicator');
    indicators.forEach(indicator => {
        indicator.textContent = '';
    });
}

function showStep2() {
    document.getElementById('step1').classList.add('hidden');
    document.getElementById('step2').classList.remove('hidden');
    currentStep = 2;
    setupAttributeSelection();
}

// Step 2: Attribute Selection
function setupAttributeSelection() {
    const container = document.getElementById('attributesContainer');
    container.innerHTML = '';
    
    const genderAttrs = attributes[state.gender];
    
    Object.entries(genderAttrs).forEach(([key, attr]) => {
        // For unisex, don't show masculine/feminine separately if gender_balance exists
        if (state.gender === 'unisex' && (key === 'masculine' || key === 'feminine')) {
            return; // Skip these, gender_balance replaces them
        }
        
        const btn = document.createElement('button');
        btn.className = 'attribute-btn';
        btn.textContent = attr.label;
        btn.dataset.attribute = key;
        
        btn.addEventListener('click', () => {
            toggleAttribute(key, btn);
        });
        
        container.appendChild(btn);
    });
}

function toggleAttribute(attrKey, btn) {
    if (state.selectedAttributes[attrKey]) {
        // Remove attribute
        const priority = state.priorities[attrKey];
        delete state.selectedAttributes[attrKey];
        delete state.priorities[attrKey];
        btn.classList.remove('selected');
        btn.removeAttribute('data-priority');
        
        // If removing gender_balance, also remove masculine/feminine from preferences
        if (attrKey === 'gender_balance') {
            delete state.preferences['masculine'];
            delete state.preferences['feminine'];
        }
        
        // Reorganize priorities
        reorganizePriorities();
    } else {
        // Add attribute
        state.selectedAttributes[attrKey] = true;
        state.priorities[attrKey] = state.nextPriority;
        btn.classList.add('selected');
        btn.setAttribute('data-priority', state.nextPriority);
        state.nextPriority++;
        
        // If adding gender_balance, remove masculine/feminine if they exist
        if (attrKey === 'gender_balance') {
            delete state.selectedAttributes['masculine'];
            delete state.selectedAttributes['feminine'];
            delete state.priorities['masculine'];
            delete state.priorities['feminine'];
            // Update button displays
            document.querySelectorAll('.attribute-btn').forEach(b => {
                if (b.dataset.attribute === 'masculine' || b.dataset.attribute === 'feminine') {
                    b.classList.remove('selected');
                    b.removeAttribute('data-priority');
                }
            });
            reorganizePriorities();
        }
    }
    
    // Show step 3 if attributes are selected
    if (Object.keys(state.selectedAttributes).length > 0) {
        showStep3();
    }
}

function reorganizePriorities() {
    const sorted = Object.entries(state.priorities)
        .sort((a, b) => a[1] - b[1])
        .map(([key], index) => [key, index + 1]);
    
    state.priorities = {};
    sorted.forEach(([key, priority]) => {
        state.priorities[key] = priority;
    });
    
    // Update button displays
    document.querySelectorAll('.attribute-btn').forEach(btn => {
        const attrKey = btn.dataset.attribute;
        if (state.selectedAttributes[attrKey]) {
            btn.setAttribute('data-priority', state.priorities[attrKey]);
        }
    });
    
    state.nextPriority = Object.keys(state.priorities).length + 1;
}

function showStep3() {
    document.getElementById('step3').classList.remove('hidden');
    document.getElementById('step4').classList.remove('hidden');
    document.getElementById('step5').classList.remove('hidden');
    currentStep = 3;
    setupPreferences();
}

// Step 3: Set Preferences
function setupPreferences() {
    const container = document.getElementById('preferencesContainer');
    container.innerHTML = '';
    
    const genderAttrs = attributes[state.gender];
    
    Object.keys(state.selectedAttributes).forEach(attrKey => {
        const attr = genderAttrs[attrKey];
        const group = document.createElement('div');
        group.className = 'preference-group';
        
        const h3 = document.createElement('h3');
        h3.textContent = `${attr.label} (Priority ${state.priorities[attrKey]})`;
        group.appendChild(h3);
        
        // Handle button groups (like Style) differently from sliders
        if (attr.isButtonGroup) {
            const buttonContainer = document.createElement('div');
            buttonContainer.className = 'button-group-container';
            
            // Create buttons for each option
            attr.labels.forEach((label, index) => {
                const value = attr.min + index;
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'style-btn';
                button.textContent = label;
                button.dataset.attribute = attrKey;
                button.dataset.value = value;
                
                // Set default selection (middle option)
                if (value === Math.floor((attr.min + attr.max) / 2)) {
                    button.classList.add('selected');
                    state.preferences[attrKey] = value;
                }
                
                button.addEventListener('click', () => {
                    // Remove selected class from all buttons in this group
                    buttonContainer.querySelectorAll('.style-btn').forEach(btn => {
                        btn.classList.remove('selected');
                    });
                    // Add selected class to clicked button
                    button.classList.add('selected');
                    // Update preference
                    state.preferences[attrKey] = value;
                });
                
                buttonContainer.appendChild(button);
            });
            
            group.appendChild(buttonContainer);
        } else {
            // Original slider code for other attributes
            const sliderContainer = document.createElement('div');
            sliderContainer.className = 'slider-container';
            
            const label = document.createElement('label');
            label.textContent = attr.labels[0];
            sliderContainer.appendChild(label);
            
            const slider = document.createElement('input');
            slider.type = 'range';
            slider.className = 'slider';
            slider.min = attr.min;
            slider.max = attr.max;
            
            // Special handling for unisex gender_balance slider
            if (attr.isUnisexSlider) {
                slider.value = 3; // Default to neutral
                slider.classList.add('unisex-slider');
            } else {
                slider.value = Math.floor((attr.min + attr.max) / 2);
            }
            
            slider.dataset.attribute = attrKey;
            
            const valueDisplay = document.createElement('span');
            valueDisplay.className = 'slider-value';
            valueDisplay.textContent = attr.labels[slider.value - attr.min] || slider.value;
            
            slider.addEventListener('input', () => {
                const value = parseInt(slider.value);
                valueDisplay.textContent = attr.labels[value - attr.min] || value;
                
                // For unisex gender_balance, map to both masculine and feminine
                if (attrKey === 'gender_balance') {
                    // Value 1-2 = feminine, 3 = neutral, 4-5 = masculine
                    if (value <= 2) {
                        state.preferences['feminine'] = 6 - value; // Inverse: 1->5, 2->4
                        state.preferences['masculine'] = value; // 1 or 2
                    } else if (value >= 4) {
                        state.preferences['masculine'] = value; // 4 or 5
                        state.preferences['feminine'] = 6 - value; // Inverse: 4->2, 5->1
                    } else {
                        state.preferences['masculine'] = 3;
                        state.preferences['feminine'] = 3;
                    }
                } else {
                    state.preferences[attrKey] = value;
                }
            });
            
            // Initialize preference
            if (attrKey === 'gender_balance') {
                state.preferences['masculine'] = 3;
                state.preferences['feminine'] = 3;
            } else {
                state.preferences[attrKey] = parseInt(slider.value);
            }
            
            const labelRight = document.createElement('label');
            labelRight.textContent = attr.labels[attr.labels.length - 1];
            labelRight.style.minWidth = 'auto';
            
            sliderContainer.appendChild(slider);
            sliderContainer.appendChild(valueDisplay);
            sliderContainer.appendChild(labelRight);
            
            group.appendChild(sliderContainer);
        }
        
        container.appendChild(group);
    });
}

// Step 4: Search
document.getElementById('searchBtn').addEventListener('click', async () => {
    const startsWith = document.getElementById('startsWith').value.trim();
    const endsWith = document.getElementById('endsWith').value.trim();
    const numResults = parseInt(document.getElementById('numResults').value) || 10;
    
    state.preferences.starts_with = startsWith || undefined;
    state.preferences.ends_with = endsWith || undefined;
    
    // Hide steps and show loading
    document.querySelectorAll('.step').forEach(step => step.classList.add('hidden'));
    const resultsContainer = document.getElementById('resultsContainer');
    resultsContainer.innerHTML = '<div class="loading">🔍 Searching for perfect names...</div>';
    document.getElementById('results').classList.remove('hidden');
    
    try {
        const response = await fetch('http://localhost:8000/api/search', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                gender: state.gender,
                preferences: state.preferences,
                priorities: state.priorities,
                numResults: numResults
            })
        });
        
        const data = await response.json();
        displayResults(data.results);
    } catch (error) {
        console.error('Error:', error);
        resultsContainer.innerHTML = '<div class="loading">❌ Error searching names. Please try again.</div>';
    }
});

function displayResults(results) {
    const container = document.getElementById('resultsContainer');
    
    if (results.length === 0) {
        container.innerHTML = '<div class="loading">No names found matching your criteria. Try adjusting your preferences.</div>';
        return;
    }
    
    container.innerHTML = '';
    
    results.forEach(name => {
        const card = document.createElement('div');
        card.className = 'name-card';
        
        const header = document.createElement('div');
        header.className = 'name-header';
        
        const title = document.createElement('div');
        title.className = 'name-title';
        title.textContent = name.name;
        
        const score = document.createElement('div');
        score.className = 'match-score';
        score.textContent = `Match: ${name.matchScore}/5.0`;
        
        header.appendChild(title);
        header.appendChild(score);
        card.appendChild(header);
        
        // Popularity
        const popularity = document.createElement('div');
        popularity.className = 'name-detail';
        const popRank = name.popularity_rank <= 50 ? 'Very Popular' :
                        name.popularity_rank <= 100 ? 'Popular' :
                        name.popularity_rank <= 200 ? 'Moderate' :
                        name.popularity_rank <= 300 ? 'Rare' : 'Unique';
        popularity.innerHTML = `<strong>Popularity:</strong> Rank #${name.popularity_rank} (${popRank})`;
        card.appendChild(popularity);
        
        // Meaning
        const meaning = document.createElement('div');
        meaning.className = 'name-detail';
        meaning.innerHTML = `<strong>Meaning:</strong> ${name.meaning}`;
        card.appendChild(meaning);
        
        // Origin
        const origin = document.createElement('div');
        origin.className = 'name-detail';
        origin.innerHTML = `<strong>Origin:</strong> ${name.origin}`;
        card.appendChild(origin);
        
        // Syllables
        const syllables = document.createElement('div');
        syllables.className = 'name-detail';
        syllables.innerHTML = `<strong>Syllables:</strong> ${name.syllables}`;
        card.appendChild(syllables);
        
        // Style
        const style = document.createElement('div');
        style.className = 'name-detail';
        style.innerHTML = `<strong>Style:</strong> ${name.style}`;
        card.appendChild(style);
        
        // Religious
        if (name.religious) {
            const religious = document.createElement('div');
            religious.className = 'name-detail';
            religious.innerHTML = `<strong>Religious:</strong> ${name.religious}`;
            card.appendChild(religious);
        }
        
        // Celebrities with Wikipedia links
        if (name.celebrity_association && Array.isArray(name.celebrity_association) && name.celebrity_association.length > 0) {
            // Filter out null values and fake celebrity names
            const validCelebs = name.celebrity_association.filter(celeb => 
                celeb && typeof celeb === 'string' && !celeb.toLowerCase().includes('celebrity')
            );
            
            if (validCelebs.length > 0) {
                const celebrityDiv = document.createElement('div');
                celebrityDiv.className = 'celebrity-list';
                const strong = document.createElement('strong');
                strong.textContent = 'Celebrities: ';
                celebrityDiv.appendChild(strong);
                
                validCelebs.forEach((celeb, index) => {
                    const link = document.createElement('a');
                    link.className = 'celebrity-item';
                    link.textContent = celeb;
                    // Create Wikipedia URL - handle special characters
                    const wikiName = celeb.replace(/\s+/g, '_').replace(/[^\w\s-]/g, '');
                    link.href = `https://en.wikipedia.org/wiki/${wikiName}`;
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    celebrityDiv.appendChild(link);
                    
                    // Add comma separator if not last
                    if (index < validCelebs.length - 1) {
                        const comma = document.createTextNode(', ');
                        celebrityDiv.appendChild(comma);
                    }
                });
                card.appendChild(celebrityDiv);
            }
        }
        
        container.appendChild(card);
    });
}

