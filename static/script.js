/*
 * ==========================================
 * GLOBAL VARIABLES SECTION
 * ==========================================
 * Core application state variables for timer, statistics, and user data
 */
let timerInterval;
let timeLeft = 25 * 60; // Default 25 minutes in seconds, will be updated from settings
let initialWorkDuration = 25; // Default work duration in minutes
let currentSessionDuration = 25 * 60; // Current session duration in seconds
let isWorkSession = true;
let pomodorosCompleted = 0;
let totalStudyTime = 0;
let currentSession = 1;
let longBreakCount = 0;
let streak = 0;
let focusScore = 0;
let achievements = [];
let currentGoals = { hours: 0, pomodoros: 0 };
let sessionStartTime = null;
let lastStudyDate = null;
let xp = 0;

/*
 * ==========================================
 * SHORT NOTES MANAGEMENT SECTION
 * ==========================================
 * Functions for managing quick short notes
 */
let shortNotes = []; // Array to store quick notes: [{id, text, timestamp}]

/*
 * ==========================================
 * MOTIVATION QUOTES SECTION
 * ==========================================
 * Collection of inspirational quotes to motivate users during study sessions
 */
const motivationQuotes = [
    { quote: "The only way to do great work is to love what you do." },
    { quote: "Success is the sum of small efforts repeated day in and day out." },
    { quote: "You miss 100% of the shots you don't take."  },
    { quote: "The future belongs to those who believe in the beauty of their dreams."  },
    { quote: "Don't watch the clock; do what it does. Keep going."  },
    { quote: "The secret of getting ahead is getting started."  },
    { quote: "Believe you can and you're halfway there."  },
    { quote: "Your time is limited, so don't waste it living someone else's life."  },
    { quote: "The way to get started is to quit talking and begin doing."  },
    { quote: "Keep your face always toward the sunshine—and shadows will fall behind you."  }
];

/*
 * ==========================================
 * APPLICATION INITIALIZATION SECTION
 * ==========================================
 * Sets up the application when the DOM is fully loaded
 */
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setupEventListeners();
    setupTabNavigation();
    updateUI();
    showRandomQuote();
    initializeChart();
    setupModalControls();
    setupScrollAnimations();
    setupParticleEffects();
    setupVoiceCommands();
});

/*
 * ==========================================
 * DATA MANAGEMENT SECTION
 * ==========================================
 * Functions for loading and saving application data to localStorage
 */

// Load data from localStorage
function loadData() {
    pomodorosCompleted = parseInt(localStorage.getItem('pomodorosCompleted')) || 0;
    totalStudyTime = parseInt(localStorage.getItem('totalStudyTime')) || 0;
    currentSession = parseInt(localStorage.getItem('currentSession')) || 1;
    longBreakCount = parseInt(localStorage.getItem('longBreakCount')) || 0;
    xp = parseInt(localStorage.getItem('xp')) || 0;
    streak = parseInt(localStorage.getItem('streak')) || 0;
    focusScore = parseInt(localStorage.getItem('focusScore')) || 0;
    achievements = JSON.parse(localStorage.getItem('achievements')) || [];
    currentGoals = JSON.parse(localStorage.getItem('currentGoals')) || { hours: 0, pomodoros: 0 };
    lastStudyDate = localStorage.getItem('lastStudyDate');

    // Load notes
    const savedNotes = localStorage.getItem('studyNotes');
    if (savedNotes) {
        document.getElementById('notes-textarea').value = savedNotes;
        updateNotesPreview();
    }

    // Load short notes
    shortNotes = JSON.parse(localStorage.getItem('shortNotes')) || [];
    displayShortNotes();
}

// Update notes preview in dashboard
function updateNotesPreview() {
    const shortNotesCount = shortNotes.length;

    const preview = shortNotesCount > 0 ? `${shortNotesCount} quick notes` : 'No notes yet';

    document.getElementById('notes-preview').textContent = preview;
}

// Short notes functions
function addShortNote() {
    const noteInput = document.getElementById('short-note-input');
    const noteText = noteInput.value.trim();
    if (!noteText) {
        showAchievement('Error', 'Please enter a note first.');
        return;
    }

    const newNote = {
        id: Date.now(),
        text: noteText,
        timestamp: new Date().toLocaleString()
    };

    shortNotes.push(newNote);
    noteInput.value = '';
    displayShortNotes();
    updateNotesPreview();
    saveData();
    showAchievement('Note Added!', 'Your quick note has been saved.');
}

function deleteShortNote(id) {
    shortNotes = shortNotes.filter(note => note.id !== id);
    displayShortNotes();
    updateNotesPreview();
    saveData();
    showAchievement('Note Deleted', 'The note has been removed.');
}

function displayShortNotes() {
    const notesList = document.getElementById('short-notes-list');
    notesList.innerHTML = '';

    if (shortNotes.length === 0) {
        notesList.innerHTML = '<p class="no-notes">No quick notes yet. Add one above!</p>';
        return;
    }

    shortNotes.forEach(note => {
        const noteElement = document.createElement('div');
        noteElement.className = 'short-note-item';
        noteElement.innerHTML = `
            <div class="note-content">
                <p>${note.text}</p>
                <small>${note.timestamp}</small>
            </div>
            <button class="delete-note-btn" onclick="deleteShortNote(${note.id})">
                <i class="fas fa-trash"></i>
            </button>
        `;
        notesList.appendChild(noteElement);
    });
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('pomodorosCompleted', pomodorosCompleted);
    localStorage.setItem('totalStudyTime', totalStudyTime);
    localStorage.setItem('currentSession', currentSession);
    localStorage.setItem('longBreakCount', longBreakCount);
    localStorage.setItem('streak', streak);
    localStorage.setItem('focusScore', focusScore);
    localStorage.setItem('achievements', JSON.stringify(achievements));
    localStorage.setItem('currentGoals', JSON.stringify(currentGoals));
    localStorage.setItem('lastStudyDate', lastStudyDate);
    localStorage.setItem('shortNotes', JSON.stringify(shortNotes));
}

/*
 * ==========================================
 * EVENT LISTENERS SECTION
 * ==========================================
 * Sets up all event listeners for user interactions
 */

// Setup all event listeners
function setupEventListeners() {
    // Generate plan
    document.getElementById('generate-btn').addEventListener('click', generatePlan);

    // Timer controls
    document.getElementById('start-timer').addEventListener('click', startTimer);
    document.getElementById('pause-timer').addEventListener('click', pauseTimer);
    document.getElementById('reset-timer').addEventListener('click', resetTimer);

    // Timer duration input
    document.getElementById('timer-duration').addEventListener('input', updateTimerDuration);

    // Modal controls
    document.getElementById('resume-study-btn').addEventListener('click', resumeStudy);
    document.getElementById('resume-study-btn-long').addEventListener('click', resumeStudy);

    // New quote button
    document.getElementById('new-quote-btn').addEventListener('click', showRandomQuote);

    // Goals
    document.getElementById('save-goals').addEventListener('click', setGoals);

    // Notes
    document.getElementById('save-notes').addEventListener('click', saveNotes);
    document.getElementById('export-notes').addEventListener('click', exportNotes);
    document.getElementById('clear-notes').addEventListener('click', clearNotes);

    // Sound controls
    document.getElementById('play-sound').addEventListener('click', playSound);
    document.getElementById('stop-sound').addEventListener('click', stopSound);
    document.getElementById('volume-slider').addEventListener('input', adjustVolume);

    // Settings
    document.getElementById('save-settings').addEventListener('click', saveSettings);
    document.getElementById('dark-mode-toggle').addEventListener('click', toggleDarkMode);

    // Enter key support
    document.getElementById('subject').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') document.getElementById('generate-btn').click();
    });

    // Short notes
    document.getElementById('add-short-note-btn').addEventListener('click', addShortNote);
    document.getElementById('short-note-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addShortNote();
    });
}

/*
 * ==========================================
 * TAB NAVIGATION SECTION
 * ==========================================
 * Handles switching between different application tabs
 */

// Tab navigation
function setupTabNavigation() {
    const navTabs = document.querySelectorAll('.nav-tab');
    navTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.dataset.tab;

            // Remove active class from all tabs
            navTabs.forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            tab.classList.add('active');

            // Hide all tab contents
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            // Show selected tab content
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });
}

/*
 * ==========================================
 * TIMER FUNCTIONS SECTION
 * ==========================================
 * Handles timer operations including start, pause, reset, and session completion
 */

// Timer functions
function startTimer() {
    if (timerInterval) return;

    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();

        if (timeLeft <= 0) {
            completeSession();
        }
    }, 1000);

    document.querySelector('.timer-circle').classList.add('active');
    updateTimerButtons('start');
}

function pauseTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    document.querySelector('.timer-circle').classList.remove('active');
    updateTimerButtons('pause');
}

function resetTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    timeLeft = currentSessionDuration;
    isWorkSession = true;
    updateTimerDisplay();
    updateTimerButtons('reset');
}

function completeSession() {
    clearInterval(timerInterval);
    timerInterval = null;

    if (isWorkSession) {
        pomodorosCompleted++;
        totalStudyTime += initialWorkDuration;
        xp += 10;
        currentSession++;
        longBreakCount++;

        // Calculate focus score
        focusScore = Math.min(100, Math.floor((pomodorosCompleted / Math.max(1, currentGoals.pomodoros)) * 100));

        // Check if it's time for a long break (every 4 pomodoros)
        if (longBreakCount >= 4) {
            showLongBreakModal();
            longBreakCount = 0;
        } else {
            showBreakModal();
        }

        checkAchievements();
    } else {
        // Break is over, start work session
        isWorkSession = true;
        timeLeft = initialWorkDuration * 60;
        updateTimerDisplay();
        updateUI();
        saveData();
    }
}

function showBreakModal() {
    document.getElementById('break-modal').style.display = 'block';
    // Auto-hide after 5 minutes
    setTimeout(() => {
        if (document.getElementById('break-modal').style.display === 'block') {
            resumeStudy();
        }
    }, 5 * 60 * 1000);
}

function showLongBreakModal() {
    document.getElementById('long-break-modal').style.display = 'block';
    // Auto-hide after 15 minutes
    setTimeout(() => {
        if (document.getElementById('long-break-modal').style.display === 'block') {
            resumeStudy();
        }
    }, 15 * 60 * 1000);
}

function resumeStudy() {
    document.getElementById('break-modal').style.display = 'none';
    document.getElementById('long-break-modal').style.display = 'none';
    isWorkSession = true;
    timeLeft = 300 * 60;
    updateTimerDisplay();
    updateUI();
    saveData();
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    document.getElementById('timer-display').textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    document.getElementById('timer-phase').textContent = isWorkSession ? 'Focus Time' : 'Break Time';

    // Update circular progress
    const circle = document.querySelector('.timer-circle');
    if (circle) {
         const totalTime = isWorkSession ? 5 * 60 * 60 : 5 * 60;
        const progress = ((totalTime - timeLeft) / totalTime) * 100;
        circle.style.background = `conic-gradient(from 0deg, var(--accent-color) ${progress}%, rgba(255, 255, 255, 0.1) ${progress}%)`;
    }
}

function updateTimerButtons(active) {
    document.getElementById('start-timer').style.display = active === 'start' ? 'none' : 'inline-block';
    document.getElementById('pause-timer').style.display = active === 'start' ? 'inline-block' : 'none';
}

// Update timer duration based on user input
function updateTimerDuration() {
    const durationInput = document.getElementById('timer-duration');
    const newDuration = parseInt(durationInput.value) || 25;
    currentSessionDuration = newDuration * 60;
    timeLeft = currentSessionDuration;
    updateTimerDisplay();
}

/*
 * ==========================================
 * GOAL SETTING SECTION
 * ==========================================
 * Functions for managing user study goals and progress tracking
 */

// Goal setting
function setGoals() {
    const hours = parseInt(document.getElementById('goal-hours').value) || 0;
    const pomodoros = parseInt(document.getElementById('goal-pomodoros').value) || 0;

    currentGoals = { hours, pomodoros };
    updateGoalsProgress();
    updateUI();
    saveData();
    showAchievement('Goals Updated!', 'Your daily goals have been saved.');
}

// Update goals progress
function updateGoalsProgress() {
    const hoursProgress = Math.min(100, (totalStudyTime / 60 / Math.max(1, currentGoals.hours)) * 100);
    const pomodorosProgress = Math.min(100, (pomodorosCompleted / Math.max(1, currentGoals.pomodoros)) * 100);

    document.getElementById('hours-progress').textContent = `${Math.floor(totalStudyTime / 60)}/${currentGoals.hours}`;
    document.getElementById('pomodoros-progress').textContent = `${pomodorosCompleted}/${currentGoals.pomodoros}`;
    document.getElementById('hours-fill').style.width = `${hoursProgress}%`;
    document.getElementById('pomodoros-fill').style.width = `${pomodorosProgress}%`;
}

// Update UI elements
function updateUI() {
    document.getElementById('session-count').textContent = currentSession;
    document.getElementById('completed-pomodoros').textContent = pomodorosCompleted;
    document.getElementById('completed-pomodoros-timer').textContent = pomodorosCompleted;
    document.getElementById('focus-score').textContent = `${focusScore}%`;
    document.getElementById('total-time').textContent = `${Math.floor(totalStudyTime / 60)}h ${totalStudyTime % 60}m`;
    document.getElementById('streak-display').textContent = streak;
    document.getElementById('xp-display').textContent = xp;

    updateGoalsProgress();
    updateAchievements();
}

/*
 * ==========================================
 * NOTES MANAGEMENT SECTION
 * ==========================================
 * Functions for saving, exporting, and managing study notes
 */

// Notes functions
function saveNotes() {
    const notes = document.getElementById('notes-textarea').value;
    console.log('Saving notes:', notes);
    localStorage.setItem('studyNotes', notes);
    console.log('Notes saved to localStorage');
    updateNotesPreview();
    showAchievement('Notes Saved!', 'Your study notes have been saved.');
}

function exportNotes() {
    const notes = document.getElementById('notes-textarea').value;
    if (!notes.trim()) {
        showAchievement('Error', 'No notes to export.');
        return;
    }

    const blob = new Blob([notes], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'study-notes.txt';
    a.click();
    URL.revokeObjectURL(url);
    showAchievement('Notes Exported!', 'Your notes have been downloaded.');
}

function clearNotes() {
    if (confirm('Are you sure you want to clear all notes?')) {
        document.getElementById('notes-textarea').value = '';
        localStorage.removeItem('studyNotes');
        showAchievement('Notes Cleared', 'All notes have been cleared.');
    }
}

// Load notes and study plan on page load (merged into main initialization)

/*
 * ==========================================
 * SOUND MANAGEMENT SECTION
 * ==========================================
 * Functions for playing ambient sounds and volume control
 */

// Sound functions
function playSound() {
    const soundSelect = document.getElementById('sound-select');
    const audio = document.getElementById('ambient-audio');

    if (soundSelect.value) {
        // Placeholder sound URLs - replace with actual ambient sounds
        const soundUrls = {
            'rain': 'https://www.soundjay.com/misc/sounds/rain-03.mp3',
            'ocean': 'https://www.soundjay.com/misc/sounds/ocean-wave-1.mp3',
            'forest': 'https://www.soundjay.com/misc/sounds/forest-birds.mp3',
            'cafe': 'https://www.soundjay.com/misc/sounds/cafe-ambience.mp3',
            'white-noise': 'https://www.soundjay.com/misc/sounds/white-noise.mp3'
        };

        audio.src = soundUrls[soundSelect.value] || '';
        audio.play().catch(e => console.log('Audio play failed:', e));
    }
}

function stopSound() {
    document.getElementById('ambient-audio').pause();
    document.getElementById('ambient-audio').currentTime = 0;
}

function adjustVolume() {
    const volume = document.getElementById('volume-slider').value / 100;
    document.getElementById('ambient-audio').volume = volume;
}

// Settings functions
function saveSettings() {
    const workDuration = parseInt(document.getElementById('work-duration').value) || 25;
    const shortBreak = parseInt(document.getElementById('short-break').value) || 5;
    const longBreak = parseInt(document.getElementById('long-break').value) || 15;
    const notifications = document.getElementById('notifications-toggle').checked;
    const sound = document.getElementById('sound-toggle').checked;

    const settings = { workDuration, shortBreak, longBreak, notifications, sound };
    localStorage.setItem('timerSettings', JSON.stringify(settings));

    // Apply settings
    initialWorkDuration = workDuration;
    timeLeft = workDuration * 60;
    updateTimerDisplay();

    showAchievement('Settings Saved!', 'Your preferences have been updated.');
}

function toggleDarkMode() {
    const toggle = document.getElementById('dark-mode-toggle');
    const body = document.body;

    if (body.classList.contains('dark-mode')) {
        body.classList.remove('dark-mode');
        toggle.classList.remove('active');
        localStorage.setItem('darkMode', 'false');
    } else {
        body.classList.add('dark-mode');
        toggle.classList.add('active');
        localStorage.setItem('darkMode', 'true');
    }
}

// Load settings on page load
document.addEventListener('DOMContentLoaded', () => {
    const darkMode = localStorage.getItem('darkMode') === 'true';
    if (darkMode) {
        document.body.classList.add('dark-mode');
        document.getElementById('dark-mode-toggle').classList.add('active');
    }

    const settings = JSON.parse(localStorage.getItem('timerSettings')) || {};
    if (settings.workDuration) {
        document.getElementById('work-duration').value = settings.workDuration;
        initialWorkDuration = settings.workDuration;
        timeLeft = settings.workDuration * 60;
        updateTimerDisplay();
    }
    if (settings.shortBreak) document.getElementById('short-break').value = settings.shortBreak;
    if (settings.longBreak) document.getElementById('long-break').value = settings.longBreak;
    if (settings.notifications) document.getElementById('notifications-toggle').checked = settings.notifications;
    if (settings.sound) document.getElementById('sound-toggle').checked = settings.sound;
});

// Modal controls
function setupModalControls() {
    const modals = ['plan-modal', 'tips-modal', 'summary-modal'];
    modals.forEach(modalId => {
        const modal = document.getElementById(modalId);
        const closeBtn = document.getElementById(`close-${modalId.split('-')[0]}-modal`);

        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                modal.style.display = 'none';
            });
        }

        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });

    // Add event listener for plan modal close button specifically
    const closePlanModalBtn = document.getElementById('close-plan-modal');
    if (closePlanModalBtn) {
        closePlanModalBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            document.getElementById('plan-modal').style.display = 'none';
        });
    }
}

function openModal(modalId, content) {
    const modal = document.getElementById(modalId);
    const output = document.getElementById(`${modalId.split('-')[0]}-output`);
    if (output) output.innerHTML = '<pre>' + content + '</pre>';
    modal.style.display = 'block';
}

// Generate plan functionality
async function generatePlan() {
    const subject = document.getElementById('subject').value.trim();
    if (!subject) {
        showAchievement('Error', 'Please enter a subject first.');
        return;
    }

    const button = document.getElementById('generate-btn');
    const originalHTML = button.innerHTML;

    button.classList.add('loading');
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
    animateProgress();

    try {
        const response = await fetch('/generate_plan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ subject }),
        });

        if (!response.ok) throw new Error('Failed to generate plan');

        const data = await response.json();
        document.getElementById('plan-section').style.display = 'block';
        document.getElementById('study-plan').innerHTML = '<pre>' + data.plan + '</pre>';
        // Save the plan to localStorage
        localStorage.setItem('studyPlan', data.plan);
        showAchievement('Plan Generated!', 'Your personalized study plan is ready.');
        // Scroll to the plan section
        document.getElementById('plan-section').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        openModal('plan-modal', 'Error: ' + error.message);
        showAchievement('Error', 'Failed to generate study plan.');
    } finally {
        button.classList.remove('loading');
        button.innerHTML = originalHTML;
    }
}

// Progress bar animation
function animateProgress() {
    const progressBar = document.getElementById('progress-bar');
    const progress = document.querySelector('.progress');
    progressBar.style.display = 'block';
    progress.style.width = '0%';

    let width = 0;
    const interval = setInterval(() => {
        if (width >= 100) {
            clearInterval(interval);
            setTimeout(() => progressBar.style.display = 'none', 500);
        } else {
            width += 2;
            progress.style.width = width + '%';
        }
    }, 30);
}

// Chart initialization
function initializeChart() {
    const ctx = document.getElementById('weekly-chart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Study Hours',
                data: [2, 3, 1, 4, 2, 3, 2], // Placeholder data
                borderColor: 'var(--accent-color)',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

// Achievement system
function checkAchievements() {
    const newAchievements = [];

    if (pomodorosCompleted === 1 && !achievements.includes('first-pomodoro')) {
        newAchievements.push('first-pomodoro');
        achievements.push('first-pomodoro');
    }
    if (pomodorosCompleted === 10 && !achievements.includes('ten-pomodoros')) {
        newAchievements.push('ten-pomodoros');
        achievements.push('ten-pomodoros');
    }
    if (xp >= 100 && !achievements.includes('xp-master')) {
        newAchievements.push('xp-master');
        achievements.push('xp-master');
    }
    if (streak >= 7 && !achievements.includes('streak-master')) {
        newAchievements.push('streak-master');
        achievements.push('streak-master');
    }

    newAchievements.forEach(achievement => {
        showAchievement('New Achievement!', getAchievementMessage(achievement));
    });

    updateAchievements();
    saveData();
}

function getAchievementMessage(achievement) {
    const messages = {
        'first-pomodoro': 'Completed your first Pomodoro!',
        'ten-pomodoros': '10 Pomodoros completed!',
        'xp-master': 'Reached 100 XP!',
        'streak-master': '7-day study streak!'
    };
    return messages[achievement] || 'Achievement unlocked!';
}

function updateAchievements() {
    const achievementItems = document.querySelectorAll('.achievement-item');
    achievementItems.forEach(item => {
        const achievementType = item.querySelector('h4').textContent.toLowerCase().replace(/\s+/g, '-');
        if (achievements.includes(achievementType)) {
            item.classList.remove('locked');
            item.classList.add('unlocked');
        }
    });
}

// Notification system
function showNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body, icon: '/static/favicon.ico' });
    } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                new Notification(title, { body, icon: '/static/favicon.ico' });
            }
        });
    }
}

// Voice commands
function setupVoiceCommands() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;

        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'v') {
                e.preventDefault();
                recognition.start();
            }
        });

        recognition.onresult = (event) => {
            const command = event.results[0][0].transcript.toLowerCase();
            processVoiceCommand(command);
        };
    }
}

function processVoiceCommand(command) {
    if (command.includes('start timer') || command.includes('start pomodoro')) {
        startTimer();
        showNotification('Voice Command', 'Timer started!');
    } else if (command.includes('pause timer') || command.includes('pause')) {
        pauseTimer();
        showNotification('Voice Command', 'Timer paused!');
    } else if (command.includes('reset timer') || command.includes('reset')) {
        resetTimer();
        showNotification('Voice Command', 'Timer reset!');
    } else if (command.includes('show progress') || command.includes('progress')) {
        openModal('summary-modal', generateSummary());
    }
}

function generateSummary() {
    return `📊 Daily Study Summary

⏰ Total Study Time: ${Math.floor(totalStudyTime / 60)}h ${totalStudyTime % 60}m
🍅 Pomodoros Completed: ${pomodorosCompleted}
⭐ XP Earned: ${xp}
🔥 Current Streak: ${streak} days
🎯 Focus Score: ${focusScore}%
🏆 Achievements Unlocked: ${achievements.length}

Keep up the great work! Tomorrow is another opportunity to excel.`;
}

// Daily summary (call this at end of day)
function showDailySummary() {
    openModal('summary-modal', generateSummary());
}

// Productivity tips
function showProductivityTips() {
    const tips = [
        "Your most productive time seems to be in the morning. Try scheduling important tasks then.",
        "You've completed several Pomodoros today! Consider taking a longer break.",
        "Great focus score! Keep up the good work.",
        "Try the ambient sounds feature to improve concentration.",
        "Remember to stay hydrated during study sessions.",
        "You've been consistent! Keep maintaining your study streak.",
        "Consider setting specific goals for each study session.",
        "Take regular breaks to maintain focus throughout the day."
    ];
    const randomTip = tips[Math.floor(Math.random() * tips.length)];
    openModal('tips-modal', randomTip);
}

// Show random quote
function showRandomQuote() {
    const randomQuote = motivationQuotes[Math.floor(Math.random() * motivationQuotes.length)];
    document.getElementById('motivation-quote').textContent = randomQuote.quote;
}

// Scroll animations
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('slide-in-left');
            }
        });
    }, observerOptions);

    // Observe elements for animations
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => observer.observe(card));
}

// Particle effects
function setupParticleEffects() {
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'particles';
    document.body.appendChild(particlesContainer);

    function createParticle() {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 3 + 's';
        particlesContainer.appendChild(particle);

        setTimeout(() => {
            particle.remove();
        }, 3000);
    }

    // Create particles periodically
    setInterval(createParticle, 2000);
}

// Enhanced achievement popup
function showAchievement(title, message) {
    // Remove existing popup
    const existingPopup = document.querySelector('.achievement-popup');
    if (existingPopup) {
        existingPopup.remove();
    }

    // Create new popup
    const popup = document.createElement('div');
    popup.className = 'achievement-popup';
    popup.innerHTML = `
        <div class="achievement-content">
            <i class="fas fa-trophy"></i>
            <h3>${title}</h3>
            <p>${message}</p>
        </div>
    `;
    document.body.appendChild(popup);

    // Show popup
    setTimeout(() => popup.style.display = 'block', 100);

    // Hide after 4 seconds
    setTimeout(() => {
        popup.style.display = 'none';
        setTimeout(() => popup.remove(), 500);
    }, 4000);
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Space: Start/Pause timer
    if ((e.ctrlKey || e.metaKey) && e.code === 'Space') {
        e.preventDefault();
        if (timerInterval) {
            pauseTimer();
        } else {
            startTimer();
        }
    }

    // Ctrl/Cmd + R: Reset timer
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyR') {
        e.preventDefault();
        resetTimer();
    }

    // Ctrl/Cmd + S: Save goals
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') {
        e.preventDefault();
        setGoals();
    }
});

// Make functions globally available
window.showProductivityTips = showProductivityTips;
window.showDailySummary = showDailySummary;