# Study Timer Agent

## Overview

This project is a web application designed to help users manage their study time efficiently using the Pomodoro technique. It features a Pomodoro timer, study plan generation, productivity tips, note-taking, and progress tracking.

## Features

- **Pomodoro Timer:** A customizable timer that helps users focus in 25-minute sessions followed by breaks.
- **Study Plan Generation:** Users can input a study subject and receive a structured study plan.
- **Productivity Tips:** AI-based tips are provided to enhance user focus and study habits.
- **Note Management:** Users can save, export, and clear study notes along with quick short notes.
- **Achievements and Progress:** Track Pomodoros completed, streaks, XP, focus scores, and unlock achievements.
- **Ambient Sounds:** Background sounds to help improve concentration.
- **Dark Mode:** Toggle between light and dark UI themes.

## Technology Stack

- **Backend:** Python with Flask framework
- **Frontend:** HTML, CSS, JavaScript
- **Storage:** LocalStorage in the browser to save user data persistently.
- **APIs:** Flask endpoints provide plan generation, productivity tips, user data saving, and daily summary.

## Code Structure

- `app.py`: Main Flask backend application. It handles routes for:
  - Serving the main HTML page.
  - Generating study plans based on user input.
  - Providing productivity tips.
  - Saving user progress data.
  - Generating daily summaries.
  - Exporting notes.
- `static/script.js`: Contains all the frontend JavaScript including:
  - Timer control logic (start, pause, reset, session completion).
  - Events for interacting with buttons and forms.
  - Handling localStorage data loading and saving.
  - Achievement tracking and notifications.
  - Modal display management.
  - Animations and UI enhancements.
  - Integration with backend API endpoints via fetch calls.
- `static/styles.css`: Stylesheet providing UI styling and theme management.
- `templates/index.html`: HTML template rendered by Flask with the application UI.

## Setup & Run

1. Ensure Python 3.x and Flask are installed.
2. Install required dependencies by running:
   ```bash
   pip install flask
   ```
3. Set your OpenAI API key in `app.py` or environment variables (if you plan to extend AI features).
4. Run the app:
   ```bash
   python app.py
   ```
5. Open your browser and navigate to `http://127.0.0.1:5000` to access the application.

## Usage

- Enter a study subject to generate a study plan.
- Use the timer to start Pomodoro sessions.
- Add quick notes and manage your study notes.
- Save goals and track progress through achievements.
- Use the sound controls and dark mode toggle for a personalized experience.

## Notes

- The backend is minimal and primarily serves API endpoints. Most of the app's state is managed in browser localStorage.
- The project may be extended with database integration and AI-powered plan generation in the future.

## License

This project is open source and free to use under the MIT License.
