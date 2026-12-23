#!/bin/bash

# Trip App - Run Flask Server
# Place in /home/danielfb/gt/mayor/run_trip_app.sh
# Run with: bash /home/danielfb/gt/mayor/run_trip_app.sh

# Configuration
APP_DIR="/home/danielfb/gt/mayor"
LOG_FILE="~/trip-app/trip-app.log"

# Ensure directory exists
mkdir -p "$APP_DIR" || exit 1

# Start Flask server with logging
echo "🚀 Starting Trip App server..." >> "$LOG_FILE"

cd "$APP_DIR" || exit 1

# Run server with logging
python3 server.py >> "$LOG_FILE" 2>&1 &

# Log success
echo "✅ Trip App server is running (PID: $!)" >> "$LOG_FILE"

# Optional: Add a sleep to prevent immediate exit
sleep 1

# Optional: Show log file location
echo "📄 Log file: $LOG_FILE"