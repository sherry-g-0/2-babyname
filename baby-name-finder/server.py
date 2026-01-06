#!/usr/bin/env python3
import sys
import os

# Add user site-packages to path if needed
user_site = os.path.expanduser('~/Library/Python/3.9/lib/python3.9/site-packages')
if os.path.exists(user_site) and user_site not in sys.path:
    sys.path.insert(0, user_site)

from flask import Flask, jsonify, request, send_from_directory
try:
    from flask_cors import CORS
except ImportError:
    print("Warning: flask-cors not installed. CORS may not work properly.")
    CORS = None

import json

app = Flask(__name__, static_folder='public')
if CORS:
    CORS(app)

# Load name data
def load_names(gender):
    file_path = os.path.join('data', f'{gender}-names.json')
    with open(file_path, 'r', encoding='utf-8') as f:
        return json.load(f)

# Calculate match score based on user preferences
def calculate_match_score(name, preferences, priorities):
    score = 0
    total_weight = 0

    # Sort priorities by priority level (1 = highest)
    sorted_priorities = sorted(
        [(attr, priority) for attr, priority in priorities.items() 
         if attr in preferences and preferences[attr] is not None],
        key=lambda x: x[1]
    )

    for attr, priority in sorted_priorities:
        weight = 1.0 / priority  # Higher priority = higher weight
        user_value = preferences[attr]
        
        if user_value is None:
            continue

        match_score = 0

        if attr == 'popularity':
            # Popularity: 1 = unique, 5 = popular
            # Lower rank = more popular
            popularity_score = 5 if name['popularity_rank'] <= 50 else \
                               4 if name['popularity_rank'] <= 100 else \
                               3 if name['popularity_rank'] <= 200 else \
                               2 if name['popularity_rank'] <= 300 else 1
            match_score = 5 - abs(popularity_score - user_value)

        elif attr == 'masculine':
            if 'masculine_score' in name:
                match_score = 5 - abs(name['masculine_score'] - user_value)

        elif attr == 'artistic':
            if 'artistic_score' in name:
                match_score = 5 - abs(name['artistic_score'] - user_value)

        elif attr == 'feminine':
            if 'feminine_score' in name:
                match_score = 5 - abs(name['feminine_score'] - user_value)

        elif attr == 'syllables':
            match_score = 5 - abs(name['syllables'] - user_value)

        elif attr == 'religious':
            if user_value == 1 and name.get('religious'):
                match_score = 5
            elif user_value == 1 and not name.get('religious'):
                match_score = 0
            elif user_value == 0 and not name.get('religious'):
                match_score = 5
            else:
                match_score = 3

        elif attr == 'style':
            style_map = {'Traditional': 1, 'Classic': 2, 'Modern': 3, 'Vintage': 4}
            name_style_value = style_map.get(name.get('style'), 2)
            match_score = 5 - abs(name_style_value - user_value)

        elif attr == 'length':
            name_length = len(name['name'])
            # Map length to 1-5 scale
            if name_length <= 4:
                name_length_score = 1
            elif name_length == 5:
                name_length_score = 2
            elif name_length == 6:
                name_length_score = 3
            elif name_length <= 8:
                name_length_score = 4
            else:
                name_length_score = 5
            match_score = 5 - abs(name_length_score - user_value)

        score += match_score * weight
        total_weight += weight

    # Handle gender_balance for unisex names (combines masculine and feminine)
    if 'gender_balance' not in priorities and 'masculine' in preferences and 'feminine' in preferences:
        # If both masculine and feminine are set, use them
        if 'masculine_score' in name and 'feminine_score' in name:
            masc_score = 5 - abs(name['masculine_score'] - preferences.get('masculine', 3))
            fem_score = 5 - abs(name['feminine_score'] - preferences.get('feminine', 3))
            # Average the scores
            combined_score = (masc_score + fem_score) / 2
            if total_weight > 0:
                score += combined_score * (1.0 / max(priorities.values()) if priorities else 1.0)
                total_weight += (1.0 / max(priorities.values()) if priorities else 1.0)

    return score / total_weight if total_weight > 0 else 0

# Filter names based on criteria
def filter_names(names, preferences):
    filtered = []
    for name in names:
        # Check starting letters
        if preferences.get('starts_with'):
            if not name['name'].lower().startswith(preferences['starts_with'].lower()):
                continue

        # Check ending letters
        if preferences.get('ends_with'):
            if not name['name'].lower().endswith(preferences['ends_with'].lower()):
                continue

        filtered.append(name)
    return filtered

# Serve static files
@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory(app.static_folder, path)

# API endpoint to search names
@app.route('/api/search', methods=['POST'])
def search_names():
    try:
        data = request.json
        gender = data.get('gender')
        preferences = data.get('preferences', {})
        priorities = data.get('priorities', {})
        num_results = data.get('numResults', 10)

        if not gender:
            return jsonify({'error': 'Gender is required'}), 400

        # Load appropriate name data
        if gender == 'boy':
            names = load_names('boys')
        elif gender == 'girl':
            names = load_names('girls')
        elif gender == 'unisex':
            names = load_names('unisex')
        else:
            return jsonify({'error': 'Invalid gender'}), 400

        # Get start/end filters early (CRITICAL: highest priority)
        starts_with_filter = preferences.get('starts_with', '').lower().strip()
        ends_with_filter = preferences.get('ends_with', '').lower().strip()
        
        # CRITICAL: Always check ALL names for start/end match FIRST
        # This ensures names starting with V appear first even if they have lower match scores
        matching_start_end = []
        not_matching_start_end = []
        
        # Separate ALL names by start/end match (from entire dataset)
        for name in names:
            name_lower = name['name'].lower()
            matches_start = starts_with_filter and name_lower.startswith(starts_with_filter)
            matches_end = ends_with_filter and name_lower.endswith(ends_with_filter)
            
            if (starts_with_filter and matches_start) or (ends_with_filter and matches_end):
                matching_start_end.append(name)
            else:
                not_matching_start_end.append(name)
        
        # Note: matching_start_end contains ALL names matching start/end filter
        # not_matching_start_end contains all other names
        # Both groups will be scored and sorted, but matching_start_end will appear first
        
        # Calculate match scores for both groups
        matching_scores = []
        for name in matching_start_end:
            match_score = calculate_match_score(name, preferences, priorities)
            matching_scores.append({
                **name,
                'matchScore': match_score
            })
        
        not_matching_scores = []
        for name in not_matching_start_end:
            match_score = calculate_match_score(name, preferences, priorities)
            not_matching_scores.append({
                **name,
                'matchScore': match_score
            })
        
        # Sort both groups by match score
        matching_scores.sort(key=lambda x: x['matchScore'], reverse=True)
        not_matching_scores.sort(key=lambda x: x['matchScore'], reverse=True)
        
        # Combine: matching start/end FIRST (even with lower scores), then others
        names_with_scores = matching_scores + not_matching_scores

        # Always return the requested number of results
        # CRITICAL: Maintain priority order - matching start/end FIRST, then others
        results = []
        result_names = set()  # Track names we've already added
        
        # First, add ALL names matching start/end filter (sorted by score within this group)
        for name in matching_scores:
            if len(results) >= num_results:
                break
            if name['name'] not in result_names:
                results.append({
                    'name': name['name'],
                    'popularity_rank': name['popularity_rank'],
                    'meaning': name['meaning'],
                    'origin': name['origin'],
                    'syllables': name['syllables'],
                    'style': name['style'],
                    'religious': name.get('religious'),
                    'celebrity_association': name.get('celebrity_association'),
                    'matchScore': round(name['matchScore'], 1)
                })
                result_names.add(name['name'])
        
        # Then, add names NOT matching start/end filter (sorted by score within this group)
        for name in not_matching_scores:
            if len(results) >= num_results:
                break
            if name['name'] not in result_names:
                results.append({
                    'name': name['name'],
                    'popularity_rank': name['popularity_rank'],
                    'meaning': name['meaning'],
                    'origin': name['origin'],
                    'syllables': name['syllables'],
                    'style': name['style'],
                    'religious': name.get('religious'),
                    'celebrity_association': name.get('celebrity_association'),
                    'matchScore': round(name['matchScore'], 1)
                })
                result_names.add(name['name'])
        
        # If we still need more names and we have start/end filter, 
        # ensure we've included all matching names first
        if len(results) < num_results and (starts_with_filter or ends_with_filter):
            # Add any remaining matching names we might have missed
            for name in matching_scores:
                if len(results) >= num_results:
                    break
                if name['name'] not in result_names:
                    results.append({
                        'name': name['name'],
                        'popularity_rank': name['popularity_rank'],
                        'meaning': name['meaning'],
                        'origin': name['origin'],
                        'syllables': name['syllables'],
                        'style': name['style'],
                        'religious': name.get('religious'),
                        'celebrity_association': name.get('celebrity_association'),
                        'matchScore': round(name['matchScore'], 1)
                    })
                    result_names.add(name['name'])
        
        # If we still need more names, add from non-matching names
        if len(results) < num_results:
            for name in not_matching_scores:
                if len(results) >= num_results:
                    break
                if name['name'] not in result_names:
                    results.append({
                        'name': name['name'],
                        'popularity_rank': name['popularity_rank'],
                        'meaning': name['meaning'],
                        'origin': name['origin'],
                        'syllables': name['syllables'],
                        'style': name['style'],
                        'religious': name.get('religious'),
                        'celebrity_association': name.get('celebrity_association'),
                        'matchScore': round(name['matchScore'], 1)
                    })
                    result_names.add(name['name'])
        
        # DO NOT sort results again - maintain the priority order!
        # Names matching start/end filter are already first, sorted by score within their group

        return jsonify({'results': results})

    except Exception as error:
        print(f'Error searching names: {error}')
        return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    print('Starting Baby Name Finder server...')
    print('Open your browser and navigate to: http://localhost:8000')
    app.run(debug=True, port=8000, host='127.0.0.1')

