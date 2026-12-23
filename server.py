from flask import Flask, request, jsonify
import sqlite3
import os
import json

# Initialize Flask app
app = Flask(__name__)

# Path to SQLite database
DB_PATH = "data.db"

# Create database and tables if not exists
def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Create profiles table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            age INTEGER NOT NULL,
            interests TEXT
        )
    ''')
    
    # Create itineraries table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS itineraries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            location TEXT NOT NULL,
            details TEXT
        )
    ''')
    
    conn.commit()
    conn.close()

# Initialize DB on startup
init_db()

# === API Endpoints ===

@app.route('/api/profiles', methods=['GET', 'POST'])
def handle_profiles():
    if request.method == 'GET':
        # GET all profiles
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM profiles")
        profiles = cursor.fetchall()
        conn.close()
        
        result = []
        for row in profiles:
            result.append({
                "id": row[0],
                "name": row[1],
                "age": row[2],
                "interests": row[3]
            })
        return jsonify(result)
    
    elif request.method == 'POST':
        # POST new profile
        data = request.json
        name = data.get("name")
        age = data.get("age")
        interests = data.get("interests", "")
        
        if not name or age < 18:
            return jsonify({"error": "Name and age are required"}), 400
        
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO profiles (name, age, interests) VALUES (?, ?, ?)",
            (name, age, interests)
        )
        conn.commit()
        conn.close()
        
        return jsonify({"message": "Profile added", "id": cursor.lastrowid}), 201

@app.route('/api/itineraries', methods=['GET', 'POST'])
def handle_itineraries():
    if request.method == 'GET':
        # GET all itineraries
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM itineraries")
        itineraries = cursor.fetchall()
        conn.close()
        
        result = []
        for row in itineraries:
            result.append({
                "id": row[0],
                "date": row[1],
                "location": row[2],
                "details": row[3]
            })
        return jsonify(result)
    
    elif request.method == 'POST':
        # POST new itinerary
        data = request.json
        date = data.get("date")
        location = data.get("location")
        details = data.get("details", "")
        
        if not date or not location:
            return jsonify({"error": "Date and location are required"}), 400
        
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO itineraries (date, location, details) VALUES (?, ?, ?)",
            (date, location, details)
        )
        conn.commit()
        conn.close()
        
        return jsonify({"message": "Itinerary added", "id": cursor.lastrowid}), 201

# === Backup & Restore ===

@app.route('/api/backup', methods=['POST'])
def backup_data():
    import shutil
    import datetime
    import os
    
    timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_file = f"backups/data_backup_{timestamp}.db"
    
    if not os.path.exists("backups"):
        os.makedirs("backups")
    
    shutil.copy2(DB_PATH, backup_file)
    
    return jsonify({
        "message": "Data backed up successfully",
        "file": backup_file
    })

@app.route('/api/restore', methods=['POST'])
def restore_data():
    import shutil
    import os
    
    restore_file = request.files.get('file')
    if not restore_file:
        return jsonify({"error": "No file provided"}), 400
    
    restore_path = f"temp_restore_{os.urandom(8).hex()}.db"
    restore_file.save(restore_path)
    
    # Copy to current DB
    shutil.copy2(restore_path, DB_PATH)
    
    # Clean up
    os.remove(restore_path)
    
    return jsonify({
        "message": "Data restored successfully"
    })

# === Health Check ===
@app.route('/health')
def health():
    return jsonify({"status": "ok", "database": "data.db"})

if __name__ == "__main__":
    print("🚀 Starting Trip App Server...")
    print("SQLite database is running at: data.db")
    app.run(host="0.0.0.0", port=5000, debug=True)