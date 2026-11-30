# Quick Note Application

A single-page note app built with Flask, SQLite, HTML, CSS, and JavaScript.

## Features
- Create, view, edit, and delete notes
- Flask JSON API
- SQLite persistence
- Responsive interface
- Input validation and status messages

## Requirements
- Python 3.9+
- pip

## Run locally
1. Open a terminal in this project folder.
2. Create and activate a virtual environment (recommended):
   - Windows: `python -m venv venv` then `venv\\Scripts\\activate`
   - macOS/Linux: `python3 -m venv venv` then `source venv/bin/activate`
3. Install dependencies: `pip install -r requirements.txt`
4. Start the application: `python app.py`
5. Open http://127.0.0.1:5000

The SQLite database (`notes.db`) is created automatically when the app starts.
