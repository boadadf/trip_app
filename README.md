# 🚀 Trip App

A simple web application to manage user profiles and travel itineraries using Flask and SQLite.

## 🔧 Features
- Add and manage user profiles (name, age, interests)
- Add and manage travel itineraries (date, location, details)
- Auto-backup and restore data via API
- Real-time frontend with form validation

## 🚀 Setup & Installation

### 1. Prerequisites
- Python 3.8+
- Flask
- SQLite

### 2. Install Dependencies
```bash
pip install flask
```

### 3. Run the Server
```bash
python server.py
```

The server will start at `http://0.0.0.0:5000`.

### 4. Access the Frontend
Open your browser and go to:

👉 `http://localhost:5000`

## 📝 How to Use

### Add a Profile
1. Enter the name (required)
2. Enter age (must be 18+)
3. Enter interests (optional)
4. Click **Add Profile**

### Add an Itinerary
1. Select a date
2. Enter location (required)
3. Enter details (optional)
4. Click **Add Itinerary**

### View Data
After adding entries, the **Data** section will show all profiles and itineraries.

## 🔐 Data Management

### Backup Data
Send a POST request to `/api/backup` to create a backup of your database.

Example:
```bash
curl -X POST http://localhost:5000/api/backup
```

### Restore Data
Upload a `.db` file via the `/api/restore` endpoint.

Example:
```bash
curl -X POST -F "file=@backup_data_20250405_123456.db" http://localhost:5000/api/restore
```

> ⚠️ The restore function assumes the uploaded file is valid.

## 🧪 Testing

Run the unit tests:

```bash
python test_profiles.py
python test_itineraries.py
```

## 📄 License
MIT License — Free to use and modify.