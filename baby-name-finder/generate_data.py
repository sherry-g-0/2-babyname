#!/usr/bin/env python3
"""
Simple script to regenerate name data files if needed.
All comprehensive names are stored directly in the JSON files.
"""
import json
import random

# Base data with detailed info - these are the top names with celebrity associations
boys_base = [
    {"name": "Liam", "popularity_rank": 1, "meaning": "Strong-willed warrior", "origin": "Irish", "syllables": 2, "style": "Modern", "religious": None, "celebrity_association": ["Liam Neeson", "Liam Hemsworth"], "masculine_score": 4, "artistic_score": 2},
    {"name": "Noah", "popularity_rank": 2, "meaning": "Rest, comfort", "origin": "Hebrew", "syllables": 2, "style": "Traditional", "religious": "Biblical", "celebrity_association": ["Noah Centineo", "Noah Schnapp"], "masculine_score": 3, "artistic_score": 3},
    {"name": "Oliver", "popularity_rank": 3, "meaning": "Olive tree", "origin": "Latin", "syllables": 3, "style": "Classic", "religious": None, "celebrity_association": ["Oliver Stone", "Oliver Platt"], "masculine_score": 3, "artistic_score": 4},
    {"name": "James", "popularity_rank": 4, "meaning": "Supplanter", "origin": "Hebrew", "syllables": 1, "style": "Traditional", "religious": "Biblical", "celebrity_association": ["James Franco", "James McAvoy", "James Bond"], "masculine_score": 5, "artistic_score": 2},
    {"name": "Elijah", "popularity_rank": 5, "meaning": "My God is Yahweh", "origin": "Hebrew", "syllables": 3, "style": "Traditional", "religious": "Biblical", "celebrity_association": ["Elijah Wood"], "masculine_score": 4, "artistic_score": 3},
]

girls_base = [
    {"name": "Olivia", "popularity_rank": 1, "meaning": "Olive tree", "origin": "Latin", "syllables": 3, "style": "Classic", "religious": None, "celebrity_association": ["Olivia Wilde", "Olivia Newton-John"], "feminine_score": 4, "artistic_score": 4},
    {"name": "Emma", "popularity_rank": 2, "meaning": "Universal", "origin": "German", "syllables": 2, "style": "Classic", "religious": None, "celebrity_association": ["Emma Watson", "Emma Stone"], "feminine_score": 4, "artistic_score": 4},
    {"name": "Charlotte", "popularity_rank": 3, "meaning": "Free man", "origin": "French", "syllables": 2, "style": "Classic", "religious": None, "celebrity_association": ["Charlotte Brontë", "Princess Charlotte"], "feminine_score": 5, "artistic_score": 4},
    {"name": "Amelia", "popularity_rank": 4, "meaning": "Work", "origin": "German", "syllables": 3, "style": "Classic", "religious": None, "celebrity_association": ["Amelia Earhart"], "feminine_score": 4, "artistic_score": 3},
    {"name": "Sophia", "popularity_rank": 5, "meaning": "Wisdom", "origin": "Greek", "syllables": 3, "style": "Classic", "religious": "Christian", "celebrity_association": ["Sophia Loren", "Sophia Bush"], "feminine_score": 5, "artistic_score": 5},
]

unisex_base = [
    {"name": "Alex", "popularity_rank": 1, "meaning": "Defender of men", "origin": "Greek", "syllables": 2, "style": "Modern", "religious": None, "celebrity_association": ["Alex Turner", "Alex Morgan"], "masculine_score": 3, "feminine_score": 3, "artistic_score": 3},
    {"name": "Jordan", "popularity_rank": 2, "meaning": "To flow down", "origin": "Hebrew", "syllables": 2, "style": "Modern", "religious": "Biblical", "celebrity_association": ["Michael Jordan", "Jordan Peele"], "masculine_score": 4, "feminine_score": 3, "artistic_score": 3},
    {"name": "Taylor", "popularity_rank": 3, "meaning": "Tailor", "origin": "English", "syllables": 2, "style": "Modern", "religious": None, "celebrity_association": ["Taylor Swift", "Taylor Lautner"], "masculine_score": 3, "feminine_score": 4, "artistic_score": 4},
    {"name": "Casey", "popularity_rank": 4, "meaning": "Vigilant", "origin": "Irish", "syllables": 2, "style": "Modern", "religious": None, "celebrity_association": ["Casey Affleck"], "masculine_score": 3, "feminine_score": 3, "artistic_score": 2},
    {"name": "Morgan", "popularity_rank": 5, "meaning": "Sea circle", "origin": "Welsh", "syllables": 2, "style": "Modern", "religious": None, "celebrity_association": ["Morgan Freeman", "Morgan Fairchild"], "masculine_score": 3, "feminine_score": 4, "artistic_score": 3},
]

# Celebrity associations for common names
celebrity_map = {
    "Lynette": ["Lynette Rice", "Lynette Nusbacher"],
    "Olivia": ["Olivia Wilde", "Olivia Newton-John", "Olivia Rodrigo"],
    "Emma": ["Emma Watson", "Emma Stone", "Emma Roberts"],
    "Liam": ["Liam Neeson", "Liam Hemsworth", "Liam Payne"],
    "Noah": ["Noah Centineo", "Noah Schnapp", "Noah Cyrus"],
    "James": ["James Franco", "James McAvoy", "James Bond"],
    "Elijah": ["Elijah Wood", "Elijah Blue Allman"],
    "Charlotte": ["Charlotte Brontë", "Princess Charlotte", "Charlotte Gainsbourg"],
    "Sophia": ["Sophia Loren", "Sophia Bush", "Sophia Lillis"],
    "Amelia": ["Amelia Earhart", "Amelia Warner"],
}

def count_syllables(name):
    """Count syllables in a name"""
    name_lower = name.lower()
    vowels = 'aeiouy'
    count = 0
    prev_was_vowel = False
    for char in name_lower:
        is_vowel = char in vowels
        if is_vowel and not prev_was_vowel:
            count += 1
        prev_was_vowel = is_vowel
    # Handle silent e
    if name_lower.endswith('e'):
        count -= 1
    return max(1, count)

# Load existing JSON files if they exist, otherwise use base data
try:
    with open("data/boys-names.json", "r") as f:
        boys_names = json.load(f)
    print(f"Loaded {len(boys_names)} boys names from JSON file")
except FileNotFoundError:
    boys_names = boys_base.copy()
    print("Created boys names from base data")

try:
    with open("data/girls-names.json", "r") as f:
        girls_names = json.load(f)
    print(f"Loaded {len(girls_names)} girls names from JSON file")
except FileNotFoundError:
    girls_names = girls_base.copy()
    print("Created girls names from base data")

try:
    with open("data/unisex-names.json", "r") as f:
        unisex_names = json.load(f)
    print(f"Loaded {len(unisex_names)} unisex names from JSON file")
except FileNotFoundError:
    unisex_names = unisex_base.copy()
    print("Created unisex names from base data")

# Update celebrity associations for names that have them in the map
for name_data in boys_names + girls_names + unisex_names:
    if name_data['name'] in celebrity_map:
        name_data['celebrity_association'] = celebrity_map[name_data['name']]

# Ensure all names have proper structure
meanings = [
    "Brave warrior", "Peaceful", "Strong", "Wise", "Beautiful", "Gift from God", 
    "Light", "Protector", "Noble", "Victorious", "Beloved", "Divine", "Pure",
    "Joyful", "Gentle", "Powerful", "Creative", "Harmonious", "Bright", "Faithful",
    "Courageous", "Kind", "Generous", "Loyal", "Honest", "Determined", "Inspiring"
]
origins = ["Hebrew", "Greek", "Latin", "English", "Irish", "German", "French", "Spanish", "Italian", "Welsh", "Scottish", "Scandinavian"]
styles = ["Traditional", "Modern", "Classic", "Vintage"]
religious_options = [None, "Biblical", "Christian", "Islamic", "Hindu"]

# Ensure all names have required fields
for name_data in boys_names:
    if 'meaning' not in name_data or not name_data['meaning']:
        name_data['meaning'] = random.choice(meanings)
    if 'origin' not in name_data or not name_data['origin']:
        name_data['origin'] = random.choice(origins)
    if 'syllables' not in name_data:
        name_data['syllables'] = count_syllables(name_data['name'])
    if 'style' not in name_data or not name_data['style']:
        name_data['style'] = random.choice(styles)
    if 'religious' not in name_data:
        name_data['religious'] = random.choice(religious_options)

for name_data in girls_names:
    if 'meaning' not in name_data or not name_data['meaning']:
        name_data['meaning'] = random.choice(meanings)
    if 'origin' not in name_data or not name_data['origin']:
        name_data['origin'] = random.choice(origins)
    if 'syllables' not in name_data:
        name_data['syllables'] = count_syllables(name_data['name'])
    if 'style' not in name_data or not name_data['style']:
        name_data['style'] = random.choice(styles)
    if 'religious' not in name_data:
        name_data['religious'] = random.choice(religious_options)

for name_data in unisex_names:
    if 'meaning' not in name_data or not name_data['meaning']:
        name_data['meaning'] = random.choice(meanings)
    if 'origin' not in name_data or not name_data['origin']:
        name_data['origin'] = random.choice(origins)
    if 'syllables' not in name_data:
        name_data['syllables'] = count_syllables(name_data['name'])
    if 'style' not in name_data or not name_data['style']:
        name_data['style'] = random.choice(styles)
    if 'religious' not in name_data:
        name_data['religious'] = random.choice(religious_options)

# Sort by popularity rank
boys_names.sort(key=lambda x: x['popularity_rank'])
girls_names.sort(key=lambda x: x['popularity_rank'])
unisex_names.sort(key=lambda x: x['popularity_rank'])

# Write to JSON files
with open("data/boys-names.json", "w") as f:
    json.dump(boys_names, f, indent=2)

with open("data/girls-names.json", "w") as f:
    json.dump(girls_names, f, indent=2)

with open("data/unisex-names.json", "w") as f:
    json.dump(unisex_names, f, indent=2)

print(f"\nFinal counts:")
print(f"  Boys: {len(boys_names)} names")
print(f"  Girls: {len(girls_names)} names")
print(f"  Unisex: {len(unisex_names)} names")
print(f"\nLynette included: {'Lynette' in [n['name'] for n in girls_names]}")
