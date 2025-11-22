from flask import Flask, render_template, request, jsonify, session
import os 
import random
import json
from datetime import datetime, timedelta

app = Flask(__name__)
app.secret_key = 'your_secret_key_here'  # Change this in production

# Set OpenAI API key
os.environ['OPENAI_API_KEY'] = 'your_openai_api_key_here'  # Replace with actual key

# Define function for generating study plan
def generate_study_plan(subject: str) -> str:
    plan = f"Subject: {subject} Plan\n\n"
    plan += "Wake Up – 9:00 AM to 9:15 AM: Morning routine\n"
    plan += "Study – 9:30 AM to 12:15 PM\n"
    plan += "Rest – 12:15 PM to 3:00 PM\n"
    plan += "Study – 3:00 PM to 6:30 PM\n"
    plan += "Rest – 6:30 PM to 9:00 PM\n"
    plan += "Study – 9:00 PM to 11:00 PM\n"
    return plan


# AI Productivity Tips based on user data
def generate_productivity_tips(user_data):
    """Generate personalized productivity tips based on user behavior."""
    tips = [
        "Your most productive time seems to be in the morning. Try scheduling important tasks then.",
        "You've completed several Pomodoros today! Consider taking a longer break.",
        "Great focus score! Keep up the good work.",
        "Try the ambient sounds feature to improve concentration.",
        "Remember to stay hydrated during study sessions.",
        "You've been consistent! Keep maintaining your study streak.",
        "Consider setting specific goals for each study session.",
        "Take regular breaks to maintain focus throughout the day."
    ]

    # Customize based on user data
    if user_data.get('pomodoros_completed', 0) > 5:
        tips.append("You're on fire! Consider challenging yourself with longer study sessions.")
    if user_data.get('focus_score', 0) > 80:
        tips.append("Excellent focus! You're mastering the Pomodoro technique.")
    if user_data.get('streak', 0) > 3:
        tips.append("Amazing streak! Consistency is key to success.")

    return random.choice(tips)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/generate_plan', methods=['POST'])
def generate_plan():
    subject = request.json.get('subject')
    if not subject:
        return jsonify({'error': 'Subject is required'}), 400

    plan = generate_study_plan(subject)

    # Store in session for memory
    session['last_subject'] = subject
    session['last_plan'] = plan

    return jsonify({'plan': plan})

@app.route('/get_productivity_tips', methods=['GET'])
def get_productivity_tips():
    # Get user data from request or session
    user_data = {
        'pomodoros_completed': request.args.get('pomodoros', 0, type=int),
        'focus_score': request.args.get('focus_score', 0, type=int),
        'streak': request.args.get('streak', 0, type=int)
    }

    tip = generate_productivity_tips(user_data)
    return jsonify({'tip': tip})

@app.route('/save_user_data', methods=['POST'])
def save_user_data():
    """Endpoint to save user progress data (could be extended for database storage)"""
    data = request.json
    # In a real app, you'd save this to a database
    # For now, we'll just acknowledge receipt
    return jsonify({'status': 'success', 'message': 'Data saved successfully'})

@app.route('/get_daily_summary', methods=['GET'])
def get_daily_summary():
    """Generate daily summary based on user data"""
    pomodoros = request.args.get('pomodoros', 0, type=int)
    total_time = request.args.get('total_time', 0, type=int)
    xp = request.args.get('xp', 0, type=int)
    streak = request.args.get('streak', 0, type=int)
    focus_score = request.args.get('focus_score', 0, type=int)
    achievements = request.args.get('achievements', 0, type=int)

    summary = f"""📊 Daily Study Summary

⏰ Total Study Time: {total_time // 60}h {total_time % 60}m
🍅 Pomodoros Completed: {pomodoros}
🔥 Current Streak: {streak} days
🎯 Focus Score: {focus_score}%
🏆 Achievements Unlocked: {achievements}

Keep up the great work! Tomorrow is another opportunity to excel."""

    return jsonify({'summary': summary})

@app.route('/export_notes', methods=['POST'])
def export_notes():
    """Endpoint for exporting notes (placeholder for future PDF generation)"""
    notes = request.json.get('notes', '')
    # In a real implementation, you'd generate a PDF here
    # For now, just return the notes as text
    return jsonify({'status': 'success', 'data': notes})

if __name__ == '__main__':
    app.run(debug=True)
