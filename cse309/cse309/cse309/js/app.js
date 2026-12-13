const DEFAULT_ACCOUNTS = [
  {
    name: 'Ayesha Rahman',
    email: 'ayesha@example.com',
    password: 'password123',
    role: 'Learner',
    institution: 'Class 11, Dhaka College',
    language: 'English',
    progress: 42,
    lessonsDone: 9,
    lessonsTotal: 21,
    averageScore: 78,
    tasksDone: 7
  },
  {
    name: 'Administrator',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'Administrator',
    institution: 'Independent University, Bangladesh',
    language: 'English',
    progress: 100,
    lessonsDone: 21,
    lessonsTotal: 21,
    averageScore: 100,
    tasksDone: 12
  }
];

if (!localStorage.getItem('sd_registered_users')) {
  localStorage.setItem('sd_registered_users', JSON.stringify(DEFAULT_ACCOUNTS));
}

function getRegisteredUsers() {
  return JSON.parse(localStorage.getItem('sd_registered_users')) || DEFAULT_ACCOUNTS;
}

function saveRegisteredUsers(users) {
  try {
    localStorage.setItem('sd_registered_users', JSON.stringify(users));
  } catch (e) { }
}

function upsertRegisteredUser(user) {
  if (!user || !user.email) return;
  const users = getRegisteredUsers();
  const emailLower = user.email.toLowerCase();
  const idx = users.findIndex(u => (u.email || '').toLowerCase() === emailLower);
  if (idx >= 0) {
    users[idx] = { ...users[idx], ...user };
  } else {
    users.push({ ...user });
  }
  saveRegisteredUsers(users);
}

function mergeCloudAndLocalUsers(cloudUsers) {
  if (!Array.isArray(cloudUsers)) return;
  const localUsers = getRegisteredUsers();
  const byEmail = new Map();
  localUsers.forEach(u => {
    if (u && u.email) byEmail.set(u.email.toLowerCase(), { ...u });
  });
  cloudUsers.forEach(cu => {
    if (cu && cu.email) {
      const key = cu.email.toLowerCase();
      const prev = byEmail.get(key) || {};
      byEmail.set(key, { ...prev, ...cu });
    }
  });
  saveRegisteredUsers(Array.from(byEmail.values()));
}

let CurrentUser = JSON.parse(localStorage.getItem('sd_current_session')) || null;

function escapeHtml(text) {
  if (text == null) return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return String(text).replace(/[&<>"']/g, m => map[m]);
}

const DEFAULT_TYPING_PARAGRAPHS = [
  {
    category: "Computer Basics",
    text: "The quick brown fox jumps over the lazy dog. Continuous typing practice increases both your speed and accuracy in computer work."
  },
  {
    category: "Digital Technology",
    text: "Computers and the high-speed internet have revolutionized the way humans communicate, learn new skills, and solve difficult problems across the world."
  },
  {
    category: "Digital Bangladesh",
    text: "In Bangladesh, digital financial services like bKash and Nagad allow millions of citizens to transfer money quickly, securely, and easily every single day."
  },
  {
    category: "Cyber Safety & Security",
    text: "Never share your one-time passwords, mobile banking PIN numbers, or sensitive identity documents with anyone over phone calls, SMS messages, or social media."
  },
  {
    category: "Coding & Software",
    text: "Computer programming is a modern superpower that empowers students to create interactive web applications, automated tools, and smart software solutions."
  },
  {
    category: "Workplace & Communication",
    text: "Clear email communication, polite professional greetings, and well-organized attachments are essential daily habits for succeeding in any modern workplace."
  },
  {
    category: "Education & Learning",
    text: "Independent University Bangladesh fosters academic excellence, hands-on software development, and community impact for ambitious undergraduate students."
  },
  {
    category: "Speed Drill Challenge",
    text: "Practice makes a person perfect. Spending just ten minutes of focused keyboard typing every day will double your typing speed within a single month."
  }
];

const App = {
  currentView: 'dashboard',
  currentLang: localStorage.getItem('sd_lang') || 'en',

  practice: {
    step: 2,
    totalSteps: 5,
    fileName: 'my-note',
    content: 'Ayesha Rahman',
    hintVisible: false
  },

  filesSim: {
    taskProgress: {
      openFolder: false,
      dragDrop: true,
      rename: false,
      createFolder: false
    },
    selectedItem: 'report.txt',
    draggedFile: null,
    currentDir: 'root',
    viewMode: 'grid',
    searchQuery: '',
    folders: {
      'School': ['lecture1.pdf'],
      'Photos': ['campus-quad.jpg']
    },
    rootFiles: ['report.txt', 'cv.docx', 'campus-photo.jpg', 'semester-budget.xlsx'],
    fileContents: {
      'report.txt': "PROJECT TITLE: Jibon Shikkha And Dokkho Digital Literacy\nCOURSE: CSE309 - Web Applications\nINSTITUTION: Independent University, Bangladesh (IUB)\nSEMESTER: Autumn 2026\n\nEXECUTIVE SUMMARY:\nDigital computer skills are vital for academic and career advancement. Mastering folder structures, keyboard shortcuts, and file extensions ensures files are never lost or corrupted.",
      'notes.txt': "MY STUDY NOTES - CSE309\n1. Always keep regular backups of coursework.\n2. Organize folders by course code (e.g. /CSE309, /MAT212).\n3. Use Ctrl+S frequently when working on assignments.",
      'cv.docx': "CURRICULUM VITAE - Ayesha Rahman\nEmail: ayesha@example.com | Phone: +880 1711 223344\nEducation: B.Sc. in Computer Science & Engineering\nIndependent University, Bangladesh (IUB)\n\nSkills: Web Development, Python, Excel, Technical Writing",
      'campus-photo.jpg': "[IMAGE FILE: IUB Campus Plaza]\nResolution: 1920x1080 | Format: JPEG | File Size: 2.4 MB\nCaptured: October 2026",
      'semester-budget.xlsx': "[EXCEL SPREADSHEET: Semester Expenses]\nSheet 1: Monthly Budget (Tk 15,000)\nFormulas: =SUM(B2:B8), =AVERAGE(B2:B8)\nStatus: Approved",
      'lecture1.pdf': "[PDF DOCUMENT: Lecture 1 - Computer Literacy Basics]\nAuthor: Dept of CSE, IUB\nPages: 14 | Size: 1.8 MB",
      'campus-quad.jpg': "[IMAGE FILE: University Amphitheatre]\nResolution: 2048x1536 | Format: JPEG | Size: 1.5 MB"
    }
  },

  shortcuts: {
    currentIndex: 0,
    score: 0,
    streak: 0,
    challenges: [
      { action: "Copy selected text or item", comboDesc: "Ctrl + C", ctrl: true, key: "c", desc: "Duplicates the selected text or files to clipboard without deleting." },
      { action: "Paste copied content", comboDesc: "Ctrl + V", ctrl: true, key: "v", desc: "Inserts the copied content at your current cursor position." },
      { action: "Cut selected text or item", comboDesc: "Ctrl + X", ctrl: true, key: "x", desc: "Removes selection and places it on the clipboard." },
      { action: "Undo recent action", comboDesc: "Ctrl + Z", ctrl: true, key: "z", desc: "Reverses your previous action or keystroke." },
      { action: "Save current document", comboDesc: "Ctrl + S", ctrl: true, key: "s", desc: "Instantly saves the active file to disk or virtual storage." },
      { action: "Select all items or text", comboDesc: "Ctrl + A", ctrl: true, key: "a", desc: "Highlights everything in the current view or document." },
      { action: "Find / Search in page", comboDesc: "Ctrl + F", ctrl: true, key: "f", desc: "Opens the search box to locate words quickly." },
      { action: "Print document to PDF", comboDesc: "Ctrl + P", ctrl: true, key: "p", desc: "Opens the print dialog to generate copies or PDF." }
    ]
  },

  mfs: {
    balance: 4500,
    balanceVisible: false,
    currentTab: 'send',
    scamScenarioIndex: 0,
    scamScenarios: [
      {
        title: "Fake Cash-In SMS Alert",
        smsSender: "01823-998877",
        smsText: "Cash In Tk 5,000 received from 01823-998877. Fee Tk 0.00. Balance Tk 9,500. TrxID 9K49J20L",
        question: "Did you actually receive Tk 5,000 in your account?",
        isRealMoney: false,
        explanation: "Scammers send regular personal SMS mimicking official bKash/Nagad cash-in messages. Authentic messages NEVER come from personal 11-digit numbers, and your app balance did not change!"
      },
      {
        title: "Emergency Lottery Fee Demand",
        smsSender: "Lottery-Win-BD",
        smsText: "Congratulations! You won ৳100,000 cash in bKash mega lottery! Send ৳1,000 processing fee to 01700-112233 to claim your prize immediately.",
        question: "Should you send the ৳1,000 fee to claim your prize?",
        isRealMoney: false,
        explanation: "No legitimate service or company will ever demand advance cash-in/send-money fees to claim a prize. This is 100% advance-fee fraud!"
      }
    ]
  },

  interview: {
    currentIndex: 0,
    score: 0,
    readiness: 'Developing',
    questions: [
      {
        question: "Tell me about yourself and your professional background.",
        options: [
          { text: "My name is Ayesha. In my free time, I like chatting with friends, playing mobile games, and watching movie clips on social media.", correct: false, feedback: "Too personal and informal. Focus on your skills, academic achievements, and professional interests." },
          { text: "I am a dedicated student with practical training in computer literacy, spreadsheets, and digital communication. I have volunteered at my college library and I am eager to contribute my problem-solving skills to real projects.", correct: true, feedback: "Outstanding! This highlights relevant technical skills, volunteer experience, and genuine enthusiasm." }
        ]
      },
      {
        question: "What do you consider your greatest weakness?",
        options: [
          { text: "I honestly don't have any weaknesses. I never make mistakes and I do everything perfectly.", correct: false, feedback: "Unrealistic. Employers appreciate self-awareness and honesty." },
          { text: "In the past, I sometimes hesitated to speak up in large group meetings. To improve, I joined public speaking clubs and practice active communication in class team projects.", correct: true, feedback: "Excellent answer! Follows the STAR method: identifies an area of improvement and shows actionable steps taken to overcome it." }
        ]
      },
      {
        question: "Why do you want to work with our organization specifically?",
        options: [
          { text: "I admire your team's community impact and digital innovations. My training in office organization, document preparation, and teamwork directly aligns with your junior assistant opening.", correct: true, feedback: "Spot on! Demonstrates company research and connects personal qualifications directly to the role." },
          { text: "I just need a job because my relatives told me to start working soon.", correct: false, feedback: "Lacks enthusiasm and vision. Always highlight mutual value for the employer." }
        ]
      },
      {
        question: "How do you handle deadline pressure or stressful situations?",
        options: [
          { text: "I usually panic and postpone the work until the very last minute.", correct: false, feedback: "Shows poor stress management. Highlight organization and calmness." },
          { text: "I break large tasks into prioritized steps, create a daily checklist, and maintain open communication with team members if any unforeseen challenges arise.", correct: true, feedback: "Superb! Demonstrates emotional resilience, structured planning, and proactive communication." }
        ]
      },
      {
        question: "Do you have any questions for us before we conclude?",
        options: [
          { text: "No, I have no questions. When do I get paid and how many vacation days do I get?", correct: false, feedback: "Premature. First focus on job responsibilities and cultural fit before inquiring about compensation." },
          { text: "Yes! What are the most important achievements or qualities someone in this role should demonstrate during their first 90 days?", correct: true, feedback: "Brilliant question! It demonstrates forward-thinking, dedication to success, and genuine interest in excelling." }
        ]
      }
    ]
  },

  safety: {
    currentIndex: 1, // Scenario 2 of 6
    streak: 1,
    scenarios: [
      {
        sender: 'SMS from “Dhaka-Bank”',
        message: 'Your debit card was used for ৳1,200 at ATM-02. If this was not you, call 16205.',
        isScam: false,
        feedbackTag: 'Correct: Safe',
        feedbackTitle: 'Why this is safe',
        feedbackDesc: 'Official transactional alerts inform you without requesting your PIN, password or OTP.',
        feedbackTip: 'Safety tip: save official bank helplines in your contacts.'
      },
      {
        sender: 'SMS from “bKash-Help”',
        message: 'Your account will be blocked today! Send your PIN and OTP to 01XXX-XXXXXX to keep your money safe.',
        isScam: true,
        feedbackTag: 'Correct: Scam',
        feedbackTitle: 'Why this is a scam',
        feedbackDesc: 'Real services never ask for your PIN or OTP. The message also pushes you to act fast.',
        feedbackTip: 'Safety tip: never share a PIN or OTP with anyone.'
      },
      {
        sender: 'SMS from “Lottery-Reward”',
        message: 'You have won ৳50,000 cash prize! Click http://reward-cash.xyz/claim and send ৳500 fee.',
        isScam: true,
        feedbackTag: 'Correct: Scam',
        feedbackTitle: 'Why this is a scam',
        feedbackDesc: 'Legitimate lotteries never ask for upfront payment or fees to claim winnings.',
        feedbackTip: 'Safety tip: ignore unverified prize notifications.'
      },
      {
        sender: 'SMS from “Google-2FA”',
        message: 'G-492015 is your Google verification code. Never share this code with anyone.',
        isScam: false,
        feedbackTag: 'Correct: Safe',
        feedbackTitle: 'Why this is safe',
        feedbackDesc: 'Authentic 2-factor authentication alert triggered during login. It instructs you NOT to share.',
        feedbackTip: 'Safety tip: Keep Google Authenticator 2FA active on personal accounts.'
      },
      {
        sender: 'SMS from “Friend-Messenger”',
        message: 'Friend in hospital emergency! Please send ৳2,000 bKash to 01700998877 immediately. Doctors are not allowing calls.',
        isScam: true,
        feedbackTag: 'Correct: Scam',
        feedbackTitle: 'Why this is a scam',
        feedbackDesc: 'Hacked social media accounts frequently plead for emergency money while asking you not to call.',
        feedbackTip: 'Safety tip: Always call the person directly before sending money.'
      }
    ]
  },

  budget: JSON.parse(localStorage.getItem('sd_budget')) || {
    income: 25000,
    expenses: [
      { id: 'e1', name: 'Food', amount: 8000, color: '#f59e0b' },
      { id: 'e2', name: 'Transport', amount: 3500, color: '#3b82f6' },
      { id: 'e3', name: 'Education', amount: 4000, color: '#8b5cf6' },
      { id: 'e4', name: 'Savings', amount: 5000, color: '#0f766e' }
    ]
  },

  quiz: {
    currentQuestionIndex: 2, // Question 3 of 5
    questions: [
      {
        text: 'What is the main function of a computer operating system?',
        options: ['Runs hardware and applications', 'Cleans the computer screen', 'Stores paper documents', 'Charges the battery'],
        correct: 0
      },
      {
        text: 'What should you do if an unknown caller asks for your bKash PIN?',
        options: ['Give them the PIN', 'Hang up and report immediately', 'Ask for their office address', 'Share OTP instead'],
        correct: 1
      },
      {
        text: 'Which link is most likely to be a fake bank website?',
        options: [
          'www.mybank.com.bd',
          'www.mybank-login.secure-verify.net',
          'help.mybank.com.bd',
          'www.mybank.com.bd/contact'
        ],
        correct: 1
      },
      {
        text: 'Under the 50/30/20 budgeting rule, what percentage of income should be saved?',
        options: ['50%', '30%', '20%', '5%'],
        correct: 2
      },
      {
        text: 'Which file extension represents an unformatted plain text document?',
        options: ['.exe', '.txt', '.mp4', '.zip'],
        correct: 1
      }
    ],
    answers: {}
  },

  cv: JSON.parse(localStorage.getItem('sd_cv')) || {
    name: 'Ayesha Rahman',
    education: 'HSC, Dhaka College',
    skills: 'Typing, Excel basics',
    experience: 'Library volunteer, 2025'
  },

  admin: JSON.parse(localStorage.getItem('sd_admin')) || {
    lessons: [
      { title: '1. Typing Practice', status: 'Published', review: 'Approved', date: 'Active' },
      { title: '2. Keyboard Shortcuts', status: 'Published', review: 'Approved', date: 'Active' },
      { title: '3. Budget Planner', status: 'Published', review: 'Approved', date: 'Active' },
      { title: '4. CV Builder & Export', status: 'Published', review: 'Approved', date: 'Active' },
      { title: '5. AI Assistant', status: 'Published', review: 'Approved', date: 'Active' },
      { title: '6. Progress Tracker', status: 'Published', review: 'Approved', date: 'Active' }
    ]
  },

  typing: {
    paragraphs: DEFAULT_TYPING_PARAGRAPHS,
    currentParagraphIndex: 0,
    sample: DEFAULT_TYPING_PARAGRAPHS[0].text,
    duration: 60,
    timeLeft: 60,
    timerInterval: null,
    startTime: null,
    isActive: false,
    wpm: 0,
    accuracy: 100,
    totalTypedChars: 0
  },

  spreadsheet: {
    currentTab: 'expenses',
    challenges: [
      { id: 1, type: 'SUM', done: false },
      { id: 2, type: 'AVERAGE', done: false },
      { id: 3, type: 'MAX', done: false },
      { id: 4, type: 'MIN', done: false }
    ],
    sheets: {
      expenses: {
        title: 'Student Monthly Expenses',
        columns: ['#', 'Column A: Expense Item', 'Column B: Cost (Tk)'],
        targetCell: 'B6',
        defaultFormula: '=SUM(B1:B5)',
        rows: [
          { a: 'College Notebooks & Binder', b: 150 },
          { a: 'Gel Pens & Stationery', b: 80 },
          { a: 'Project Photocopy & Printing', b: 120 },
          { a: 'Internet Data Pack (GB)', b: 300 },
          { a: 'Canteen Meals & Tea', b: 250 }
        ],
        presets: [
          { label: '∑ Total: =SUM(B1:B5)', formula: '=SUM(B1:B5)' },
          { label: 'x̄ Average: =AVERAGE(B1:B5)', formula: '=AVERAGE(B1:B5)' },
          { label: '⬆ Highest: =MAX(B1:B5)', formula: '=MAX(B1:B5)' },
          { label: '⬇ Lowest: =MIN(B1:B5)', formula: '=MIN(B1:B5)' },
          { label: '🔢 Count: =COUNT(B1:B5)', formula: '=COUNT(B1:B5)' },
          { label: '✖ Double B1: =B1*2', formula: '=B1*2' }
        ]
      },
      marks: {
        title: 'Student Examination Marksheet',
        columns: ['#', 'Column A: Subject', 'Column B: Score / 100'],
        targetCell: 'B6',
        defaultFormula: '=SUM(B1:B5)',
        rows: [
          { a: 'Bangla Language & Literature', b: 85 },
          { a: 'English Composition', b: 78 },
          { a: 'Mathematics & Algebra', b: 92 },
          { a: 'Computer Applications', b: 95 },
          { a: 'General Science', b: 82 }
        ],
        presets: [
          { label: '∑ Total Marks: =SUM(B1:B5)', formula: '=SUM(B1:B5)' },
          { label: 'x̄ Average Grade: =AVERAGE(B1:B5)', formula: '=AVERAGE(B1:B5)' },
          { label: '⬆ Highest Mark: =MAX(B1:B5)', formula: '=MAX(B1:B5)' },
          { label: '⬇ Lowest Mark: =MIN(B1:B5)', formula: '=MIN(B1:B5)' },
          { label: '➕ Top 2 Subjects: =B3+B4', formula: '=B3+B4' }
        ]
      },
      invoice: {
        title: 'Grocery Cash Memo & Invoice',
        columns: ['#', 'Column A: Item', 'Column B: Qty', 'Column C: Unit Price (Tk)', 'Column D: Total (Tk)'],
        targetCell: 'D5',
        defaultFormula: '=SUM(D1:D4)',
        rows: [
          { a: 'Miniket Rice (kg)', b: 5, c: 70, d: 350 },
          { a: 'Soybean Oil (Liter)', b: 2, c: 180, d: 360 },
          { a: 'Refined Sugar (kg)', b: 3, c: 130, d: 390 },
          { a: 'Lentils / Dal (kg)', b: 2, c: 140, d: 280 }
        ],
        presets: [
          { label: '∑ Subtotal: =SUM(D1:D4)', formula: '=SUM(D1:D4)' },
          { label: '✖ Rice Total: =B1*C1', formula: '=B1*C1' },
          { label: '🏷️ 10% Discount: =D5*0.10', formula: '=D5*0.10' },
          { label: '💳 Final Bill: =D5-138', formula: '=D5-138' },
          { label: 'x̄ Avg Item Cost: =AVERAGE(D1:D4)', formula: '=AVERAGE(D1:D4)' }
        ]
      }
    }
  }
};

function checkAuth() {
  const authContainer = document.getElementById('auth-screen-container');
  const appContainer = document.getElementById('app-screen-container');

  if (!CurrentUser) {
    authContainer.style.display = 'flex';
    appContainer.style.display = 'none';
    document.getElementById('view-auth-login').style.display = 'block';
    document.getElementById('view-auth-signup').style.display = 'none';
  } else {
    authContainer.style.display = 'none';
    appContainer.style.display = 'flex';
    updateHeaderIdentity();
  }
}

let cloudSyncTimer = null;
function resetCVForNewUser(name = '', email = '') {
  if (!App.cv) App.cv = {};
  App.cv.photo = '';
  localStorage.removeItem('sd_cv');
  const photoInput = document.getElementById('cv-field-photo');
  if (photoInput) photoInput.value = '';
  if (typeof applyCVPhoto === 'function') applyCVPhoto('');
  const cvFieldName = document.getElementById('cv-field-name');
  if (cvFieldName && name) cvFieldName.value = name;
  const cvFieldEmail = document.getElementById('cv-field-email');
  if (cvFieldEmail && email) cvFieldEmail.value = email;
  if (typeof syncCVPreview === 'function') syncCVPreview();
}

let pendingCloudSync = {};
function syncCloudUserData(partialData) {
  if (!CurrentUser || !CurrentUser.uid) return;
  if (typeof FirebaseBackend === 'undefined' || !FirebaseBackend.isConfigured()) return;
  pendingCloudSync = { ...pendingCloudSync, ...partialData };
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(() => {
    const payload = { ...pendingCloudSync };
    pendingCloudSync = {};
    FirebaseBackend.saveUserData(CurrentUser.uid, payload);
  }, 400);
}

function saveLocalProgressSnapshot(user) {
  if (!user || !user.email) return;
  try {
    localStorage.setItem(
      'sd_progress_' + user.email.toLowerCase(),
      JSON.stringify({
        progress: user.progress || 0,
        averageScore: user.averageScore || 0,
        tasksDone: user.tasksDone || 0,
        activity: user.activity || null
      })
    );
  } catch (e) { }
}

function restoreLocalProgressSnapshot(user) {
  if (!user || !user.email) return user;
  try {
    const raw = localStorage.getItem('sd_progress_' + user.email.toLowerCase());
    if (raw) {
      const snap = JSON.parse(raw);
      if (snap && snap.activity && !user.activity) {
        user.activity = snap.activity;
        user.progress = snap.progress || 0;
        user.averageScore = snap.averageScore || 0;
        user.tasksDone = snap.tasksDone || 0;
      }
    }
  } catch (e) { }
  return user;
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('login-email-input').value.trim().toLowerCase();
  const pass = document.getElementById('login-password-input').value;
  const submitBtn = e.target?.querySelector('button[type="submit"]');
  const origBtnText = submitBtn ? submitBtn.textContent : '';

  if (typeof FirebaseBackend !== 'undefined' && FirebaseBackend.isConfigured()) {
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Logging in...';
    }
    try {
      let cloudUser = null;
      try {
        cloudUser = await FirebaseBackend.logIn(email, pass);
      } catch (loginErr) {
        if (email === 'admin@example.com' && pass === 'admin123') {
          try {
            cloudUser = await FirebaseBackend.signUp('Administrator', email, pass);
          } catch (signupErr) {
            const localAdmin = DEFAULT_ACCOUNTS.find(u => u.email === 'admin@example.com');
            if (localAdmin) cloudUser = { ...localAdmin };
          }
        } else {
          throw loginErr;
        }
      }
      CurrentUser = restoreLocalProgressSnapshot({ ...cloudUser });
      localStorage.setItem('sd_current_session', JSON.stringify(CurrentUser));
      if (CurrentUser.role !== 'Administrator') upsertRegisteredUser(CurrentUser);
      if (cloudUser.cv) {
        App.cv = cloudUser.cv;
        localStorage.setItem('sd_cv', JSON.stringify(cloudUser.cv));
        if (typeof applyCVPhoto === 'function') applyCVPhoto(cloudUser.cv.photo || '');
        loadSavedCV();
        syncCVPreview();
      } else {
        resetCVForNewUser(CurrentUser.name, CurrentUser.email);
      }
      if (cloudUser.budget) {
        App.budget = cloudUser.budget;
        localStorage.setItem('sd_budget', JSON.stringify(cloudUser.budget));
        const incomeInput = document.getElementById('budget-income-val');
        if (incomeInput && App.budget.income) incomeInput.value = App.budget.income;
        renderBudgetRows();
        updateBudgetSummary();
      }
      checkAuth();
      renderProgressTracker();
      Sound.playSuccess();
      showToast(`Welcome back, ${CurrentUser.name}!`, 'success');
      navigateTo(CurrentUser.role === 'Administrator' ? 'admin' : 'dashboard');
      return;
    } catch (err) {
      Sound.playClick();
      showToast(err.message || 'Firebase login failed. Check your email and password.', 'warning');
      return;
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = origBtnText || 'Log In';
      }
    }
  }

  const users = getRegisteredUsers();
  const foundUser = users.find(u => u.email.toLowerCase() === email && u.password === pass);

  if (foundUser) {
    CurrentUser = restoreLocalProgressSnapshot({ ...foundUser });
    localStorage.setItem('sd_current_session', JSON.stringify(CurrentUser));
    checkAuth();
    Sound.playSuccess();
    showToast(`Welcome back, ${CurrentUser.name}!`, 'success');
    if (CurrentUser.role === 'Administrator') {
      navigateTo('admin');
    } else {
      renderProgressTracker();
      navigateTo('dashboard');
    }
  } else {
    Sound.playClick();
    showToast('Invalid email or password! Please check or sign up first.', 'warning');
  }
}

async function handleSignupSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('signup-name-input').value.trim();
  const email = document.getElementById('signup-email-input').value.trim().toLowerCase();
  const p1 = document.getElementById('signup-pass-1').value;
  const p2 = document.getElementById('signup-pass-2').value;
  const errBox = document.getElementById('signup-error-box');

  if (!name || !email || !p1) {
    showToast('Please fill in all required fields.', 'warning');
    return;
  }

  if (p1 !== p2) {
    errBox.style.display = 'block';
    Sound.playClick();
    return;
  }
  errBox.style.display = 'none';

  if (typeof FirebaseBackend !== 'undefined' && FirebaseBackend.isConfigured()) {
    const submitBtn = e.target?.querySelector('button[type="submit"]');
    const origBtnText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating account...';
    }
    try {
      const newCloudUser = await FirebaseBackend.signUp(name, email, p1);
      CurrentUser = { ...newCloudUser };
      localStorage.setItem('sd_current_session', JSON.stringify(CurrentUser));
      upsertRegisteredUser(CurrentUser);
      resetCVForNewUser(name, email);
      checkAuth();
      renderProgressTracker();
      Sound.playSuccess();
      triggerConfetti();
      showToast(`Account created! Welcome to Jibon Shikkha And Dokkho, ${name}!`, 'success');
      navigateTo('dashboard');
      return;
    } catch (err) {
      Sound.playClick();
      showToast(err.message || 'Firebase signup failed.', 'warning');
      return;
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = origBtnText || 'Sign up';
      }
    }
  }

  const users = getRegisteredUsers();
  if (users.some(u => u.email.toLowerCase() === email)) {
    showToast('An account with this email already exists. Please log in.', 'warning');
    return;
  }

  const newUser = {
    name: name,
    email: email,
    password: p1,
    role: 'Learner',
    institution: 'Student Institution',
    language: 'English',
    progress: 0,
    lessonsDone: 0,
    lessonsTotal: 21,
    averageScore: 0,
    tasksDone: 0
  };

  users.push(newUser);
  saveRegisteredUsers(users);

  CurrentUser = newUser;
  localStorage.setItem('sd_current_session', JSON.stringify(CurrentUser));
  resetCVForNewUser(name, email);
  checkAuth();
  renderProgressTracker();
  Sound.playSuccess();
  triggerConfetti();
  showToast(`Account created! Welcome to Jibon Shikkha And Dokkho, ${name}!`, 'success');
  navigateTo('dashboard');
}

async function logout() {
  if (typeof FirebaseBackend !== 'undefined' && FirebaseBackend.isConfigured()) {
    try {
      await FirebaseBackend.logOut();
    } catch (e) { }
  }
  CurrentUser = null;
  localStorage.removeItem('sd_current_session');
  resetCVForNewUser();
  Sound.playClick();
  showToast('You have been logged out safely.', 'info');
  checkAuth();
}

function updateHeaderIdentity() {
  if (!CurrentUser) return;
  const isAdmin = CurrentUser.role === 'Administrator';
  document.getElementById('top-user-identity').textContent = isAdmin ? 'Admin · Administrator' : `${CurrentUser.name} · ${CurrentUser.role}`;
  document.getElementById('sidebar-learner-menu').style.display = isAdmin ? 'none' : 'block';
  document.getElementById('sidebar-admin-menu').style.display = isAdmin ? 'block' : 'none';

  const profName = document.getElementById('prof-name');
  const profEmail = document.getElementById('prof-email');
  const profInst = document.getElementById('prof-inst');
  if (profName) profName.value = CurrentUser.name;
  if (profEmail) profEmail.value = CurrentUser.email;
  if (profInst) profInst.value = CurrentUser.institution || 'Class 11, Dhaka College';

  const editorEl = document.getElementById('practice-editor-text');
  if (editorEl && (editorEl.value.trim() === '' || editorEl.value.trim() === 'Ayesha Rahman')) {
    editorEl.value = CurrentUser.name;
    if (typeof App !== 'undefined' && App.practice) {
      App.practice.content = CurrentUser.name;
    }
  }

  const cvFieldName = document.getElementById('cv-field-name');
  if (cvFieldName && (cvFieldName.value.trim() === '' || cvFieldName.value.trim() === 'Ayesha Rahman')) {
    cvFieldName.value = CurrentUser.name;
  }
  const cvFieldEmail = document.getElementById('cv-field-email');
  if (cvFieldEmail && CurrentUser.email && (cvFieldEmail.value.trim() === '' || cvFieldEmail.value.trim() === 'ayesha@example.com')) {
    cvFieldEmail.value = CurrentUser.email;
  }
  if (typeof syncCVPreview === 'function') syncCVPreview();

  const welcomeTitle = document.getElementById('dash-welcome-title');
  if (welcomeTitle && CurrentUser.name) {
    const firstName = CurrentUser.name.trim().split(' ')[0];
    welcomeTitle.textContent = `Welcome back, ${firstName}`;
  }
  const pctVal = document.getElementById('dash-pct-val');
  const pctBar = document.getElementById('dash-pct-bar');
  const welcomeSub = document.getElementById('dash-welcome-sub');
  if (pctVal) pctVal.textContent = `${CurrentUser.progress}%`;
  if (pctBar) pctBar.style.width = `${CurrentUser.progress}%`;
  if (welcomeSub) welcomeSub.textContent = `You are ${CurrentUser.progress}% of the way through your learning plan.`;
}

function openForgotPasswordModal() {
  document.getElementById('modal-forgot-password').style.display = 'flex';
}

function closeForgotPasswordModal() {
  document.getElementById('modal-forgot-password').style.display = 'none';
}

function handlePasswordReset(e) {
  e.preventDefault();
  const email = document.getElementById('reset-email-input').value.trim();
  const users = getRegisteredUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (user) {
    user.password = '12345678';
    saveRegisteredUsers(users);
    showToast(`Temporary password for ${email} is: 12345678`, 'success');
    closeForgotPasswordModal();
  } else {
    showToast('No account found with this email address.', 'warning');
  }
}

const Sound = {
  ctx: null,
  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.ctx = new AudioContext();
    }
  },
  playSuccess() {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
    } catch (e) { }
  },
  playClick() {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch (e) { }
  }
};

function navigateTo(viewId) {
  if (!CurrentUser && viewId !== 'auth-login' && viewId !== 'auth-signup') {
    showToast('Please log in or create an account to access learning features.', 'warning');
    checkAuth();
    return;
  }

  if (viewId.startsWith('admin') && (!CurrentUser || CurrentUser.role !== 'Administrator')) {
    showToast('Access denied: Only Administrators can access the Admin Panel.', 'warning');
    navigateTo('dashboard');
    return;
  }

  Sound.playClick();
  App.currentView = viewId;

  const isAuth = viewId === 'auth-login' || viewId === 'auth-signup';
  document.getElementById('auth-screen-container').style.display = isAuth ? 'flex' : 'none';
  document.getElementById('app-screen-container').style.display = isAuth ? 'none' : 'flex';

  if (isAuth) {
    document.getElementById('view-auth-login').style.display = viewId === 'auth-login' ? 'block' : 'none';
    document.getElementById('view-auth-signup').style.display = viewId === 'auth-signup' ? 'block' : 'none';
    return;
  }

  updateHeaderIdentity();

  document.querySelectorAll('.sidebar-item').forEach(item => {
    item.classList.toggle('active', item.getAttribute('data-view') === viewId);
  });

  document.querySelectorAll('.content-viewport').forEach(view => {
    view.style.display = 'none';
  });

  const activeViewport = document.getElementById(`viewport-${viewId}`);
  if (activeViewport) {
    activeViewport.style.display = 'block';
  }

  if (viewId === 'lifeskills-budget') {
    renderBudgetDonutChart();
  } else if (viewId === 'computer-shortcuts') {
    initShortcutTrainer();
    renderShortcutChallenge();
  } else if (viewId === 'computer-typing') {
    initTypingModule();
  } else if (viewId === 'progress' || viewId === 'dashboard') {
    renderProgressTracker();
  } else if (viewId === 'admin') {
    renderAdminLessons();
    renderAdminStudents();
    if (typeof FirebaseBackend !== 'undefined' && FirebaseBackend.isConfigured()) {
      FirebaseBackend.fetchAllStudents().then((cloudUsers) => {
        if (Array.isArray(cloudUsers) && cloudUsers.length > 0) {
          mergeCloudAndLocalUsers(cloudUsers);
          renderAdminStudents();
        }
      });
    }
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function togglePasswordVisibility(inputId, btnId) {
  const input = document.getElementById(inputId);
  const btn = document.getElementById(btnId);
  if (input.type === 'password') {
    input.type = 'text';
    btn.textContent = 'Hide';
  } else {
    input.type = 'password';
    btn.textContent = 'Show';
  }
}

function updateBudgetSummary() {
  const incomeInput = document.getElementById('budget-income-val');
  const income = parseFloat(incomeInput ? incomeInput.value : 0) || 0;
  App.budget.income = income;

  let totalExpenses = 0;
  App.budget.expenses.forEach(e => {
    totalExpenses += (parseFloat(e.amount) || 0);
  });

  const remaining = income - totalExpenses;

  const dedicatedSavings = App.budget.expenses
    .filter(e => /saving|সঞ্চয়/i.test(e.name))
    .reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);

  const netSaved = Math.max(0, remaining) + dedicatedSavings;
  const rate = income > 0 ? Math.min(100, Math.max(0, Math.round((netSaved / income) * 100))) : 0;

  const totalExpEl = document.getElementById('budget-total-expense');
  if (totalExpEl) totalExpEl.textContent = `Tk ${totalExpenses.toLocaleString()}`;

  const remBalEl = document.getElementById('budget-remaining-bal');
  if (remBalEl) {
    if (remaining >= 0) {
      remBalEl.textContent = `Tk ${remaining.toLocaleString()}`;
      remBalEl.style.color = 'var(--text-dark)';
    } else {
      remBalEl.textContent = `-Tk ${Math.abs(remaining).toLocaleString()}`;
      remBalEl.style.color = '#e11d48';
    }
  }

  const rateEl = document.getElementById('budget-savings-rate');
  if (rateEl) {
    if (remaining >= 0) {
      rateEl.textContent = `${rate}%`;
      rateEl.style.color = 'var(--text-dark)';
    } else {
      rateEl.textContent = `0% (Deficit)`;
      rateEl.style.color = '#e11d48';
    }
  }

  const barEl = document.getElementById('budget-rate-bar');
  if (barEl) {
    barEl.style.width = `${Math.min(rate, 100)}%`;
    barEl.style.backgroundColor = remaining >= 0 ? 'var(--primary-teal)' : '#e11d48';
  }

  updateBudgetSavingTips(rate, remaining, income);

  localStorage.setItem('sd_budget', JSON.stringify(App.budget));
  syncCloudUserData({ budget: App.budget });
  renderBudgetDonutChart();
}

function updateBudgetSavingTips(rate, remaining, income) {
  const tipsEl = document.getElementById('budget-saving-tips-text');
  if (!tipsEl) return;
  if (income <= 0) {
    tipsEl.innerHTML = `Enter your monthly income above to see personalized financial guidance.`;
  } else if (remaining < 0) {
    tipsEl.innerHTML = `⚠️ <strong style="color: #be123c;">Deficit Warning:</strong> Your expenses exceed your monthly income by <strong>Tk ${Math.abs(remaining).toLocaleString()}</strong>! Look closely at non-essential spending to bring your budget back into positive balance.`;
  } else if (rate >= 40) {
    tipsEl.innerHTML = `🌟 <strong>Outstanding financial discipline!</strong> You are saving <strong>${rate}%</strong> of your income (Tk ${remaining.toLocaleString()}). With this rate, you can build a 6-month emergency fund quickly.`;
  } else if (rate >= 20) {
    tipsEl.innerHTML = `👍 <strong>Healthy Budget:</strong> You are meeting the standard 50/30/20 guideline (at least 20% savings). Keep monitoring recurring utility and internet bills.`;
  } else if (rate > 0) {
    tipsEl.innerHTML = `💡 <strong>Room for improvement:</strong> You are currently saving <strong>${rate}%</strong>. Financial experts recommend aiming for at least <strong>20%</strong> savings. Try finding small areas to trim Tk 1,000–2,000.`;
  } else {
    tipsEl.innerHTML = `Set aside savings first, then spend what is left.<br>Review food and transportation costs weekly to stay within budget.`;
  }
}

function openAddExpenseModal() {
  const nameInput = document.getElementById('new-expense-name');
  const amountInput = document.getElementById('new-expense-amount');
  if (nameInput) nameInput.value = '';
  if (amountInput) amountInput.value = '';
  document.getElementById('modal-add-expense').style.display = 'flex';
  if (nameInput) nameInput.focus();
}

function closeAddExpenseModal() {
  document.getElementById('modal-add-expense').style.display = 'none';
}

function handleAddExpenseSubmit(e) {
  e.preventDefault();
  const nameInput = document.getElementById('new-expense-name');
  const amountInput = document.getElementById('new-expense-amount');
  const name = nameInput.value.trim();
  const amount = parseFloat(amountInput.value) || 0;

  if (!name || amount <= 0) {
    showToast('Please provide a valid category and positive amount.', 'warning');
    return;
  }

  const colors = ['#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#06b6d4', '#f97316'];
  const color = colors[App.budget.expenses.length % colors.length];

  App.budget.expenses.push({ id: 'e' + Date.now(), name, amount, color });
  renderBudgetRows();
  updateBudgetSummary();
  recordPracticeActivity('budget');
  closeAddExpenseModal();
  nameInput.value = '';
  amountInput.value = '';
  Sound.playSuccess();
  showToast(`Added ${name} (Tk ${amount.toLocaleString()}) to your budget.`, 'success');
}

function removeExpense(id) {
  App.budget.expenses = App.budget.expenses.filter(e => e.id !== id);
  renderBudgetRows();
  updateBudgetSummary();
  Sound.playClick();
  showToast('Expense item removed.', 'info');
}

function renderBudgetRows() {
  const listEl = document.getElementById('budget-expenses-list');
  if (!listEl) return;

  if (App.budget.expenses.length === 0) {
    listEl.innerHTML = `<div style="color: #64748b; font-size: 0.85rem; padding: 12px 0;">No expenses added yet. Click "+ Add expense" below!</div>`;
    return;
  }

  listEl.innerHTML = App.budget.expenses.map(e => `
    <div class="expense-row-item">
      <span>${e.name}</span>
      <div class="expense-actions-group">
        <span class="val">${Number(e.amount).toLocaleString()}</span>
        <button class="btn-remove-expense" onclick="removeExpense('${e.id}')" title="Delete">✕</button>
      </div>
    </div>
  `).join('');
}

function renderBudgetDonutChart() {
  const container = document.getElementById('budget-chart-container');
  if (!container) return;

  const income = App.budget.income || 0;
  let totalExpenses = 0;
  App.budget.expenses.forEach(e => totalExpenses += (parseFloat(e.amount) || 0));
  const remaining = income - totalExpenses;
  const baseTotal = Math.max(income, totalExpenses);

  if (baseTotal <= 0) {
    container.innerHTML = `
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="50" fill="none" stroke="#e2e8f0" stroke-width="16"/>
        <text x="60" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#94a3b8">0%</text>
      </svg>
    `;
    return;
  }

  const items = [];
  App.budget.expenses.forEach(e => {
    const amt = parseFloat(e.amount) || 0;
    if (amt > 0) {
      items.push({
        name: e.name,
        amount: amt,
        color: e.color || '#f59e0b',
        pct: amt / baseTotal
      });
    }
  });

  if (remaining > 0) {
    items.push({
      name: 'Remaining Savings',
      amount: remaining,
      color: '#10b981',
      pct: remaining / baseTotal
    });
  }

  let paths = '';
  let cumulative = 0;
  for (const item of items) {
    const pct = item.pct;
    if (pct <= 0) continue;
    if (pct >= 0.999) {
      paths += `<circle cx="60" cy="60" r="50" fill="${item.color}"><title>${item.name}: Tk ${item.amount.toLocaleString()} (100%)</title></circle>`;
      break;
    }
    const startAngle = cumulative * 2 * Math.PI;
    cumulative += pct;
    const endAngle = cumulative * 2 * Math.PI;

    const x1 = (60 + 50 * Math.sin(startAngle)).toFixed(2);
    const y1 = (60 - 50 * Math.cos(startAngle)).toFixed(2);
    const x2 = (60 + 50 * Math.sin(endAngle)).toFixed(2);
    const y2 = (60 - 50 * Math.cos(endAngle)).toFixed(2);
    const largeArc = pct > 0.5 ? 1 : 0;

    paths += `
      <path d="M 60 60 L ${x1} ${y1} A 50 50 0 ${largeArc} 1 ${x2} ${y2} Z" fill="${item.color}" opacity="0.95">
        <title>${item.name}: Tk ${item.amount.toLocaleString()} (${Math.round(pct * 100)}%)</title>
      </path>
    `;
  }

  const dedicatedSavings = App.budget.expenses
    .filter(e => /saving|সঞ্চয়/i.test(e.name))
    .reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
  const netSaved = Math.max(0, remaining) + dedicatedSavings;
  const rate = income > 0 ? Math.min(100, Math.max(0, Math.round((netSaved / income) * 100))) : 0;

  const rateColor = remaining >= 0 ? '#0f766e' : '#e11d48';
  const rateLabel = remaining >= 0 ? 'SAVINGS' : 'DEFICIT';

  container.innerHTML = `
    <svg width="120" height="120" viewBox="0 0 120 120" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.06)); cursor: pointer;" title="Hover over segments to view breakdown">
      ${paths}
      <circle cx="60" cy="60" r="32" fill="#ffffff" />
      <text x="60" y="58" text-anchor="middle" font-size="14" font-weight="800" fill="${rateColor}">
        ${rate}%
      </text>
      <text x="60" y="71" text-anchor="middle" font-size="8" font-weight="700" fill="#64748b" letter-spacing="0.5">
        ${rateLabel}
      </text>
    </svg>
  `;
}

function openBudgetExportModal() {
  const content = document.getElementById('budget-export-content');
  if (!content) return;

  const income = App.budget.income || 0;
  let totalExpenses = 0;
  App.budget.expenses.forEach(e => totalExpenses += (parseFloat(e.amount) || 0));
  const remaining = income - totalExpenses;
  const rate = income > 0 ? Math.max(0, Math.round((remaining / income) * 100)) : 0;
  const studentName = CurrentUser ? CurrentUser.name : 'Learner';
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  let rowsHtml = App.budget.expenses.map(e => {
    const pct = income > 0 ? Math.round((e.amount / income) * 100) : 0;
    return `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 6px 8px; font-weight: 600;">${e.name}</td>
        <td style="padding: 6px 8px; text-align: right;">Tk ${Number(e.amount).toLocaleString()}</td>
        <td style="padding: 6px 8px; text-align: right; color: #64748b;">${pct}%</td>
      </tr>
    `;
  }).join('');

  content.innerHTML = `
    <div style="background: #f8fafc; padding: 12px; border-radius: 8px; margin-bottom: 12px; border: 1px solid #e2e8f0;">
      <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
        <span style="font-weight: 700; color: #1e293b;">Learner:</span>
        <span style="color: #0f766e; font-weight: 600;">${studentName}</span>
      </div>
      <div style="display: flex; justify-content: space-between;">
        <span style="font-weight: 700; color: #1e293b;">Statement Date:</span>
        <span style="color: #64748b;">${today}</span>
      </div>
    </div>

    <table style="width: 100%; border-collapse: collapse; font-size: 0.88rem; margin-bottom: 14px;">
      <thead>
        <tr style="background: #f1f5f9; text-align: left;">
          <th style="padding: 6px 8px;">Expense Category</th>
          <th style="padding: 6px 8px; text-align: right;">Amount</th>
          <th style="padding: 6px 8px; text-align: right;">% Income</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div style="border-top: 2px dashed #cbd5e1; padding-top: 10px; font-size: 0.9rem;">
      <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
        <span>Monthly Income:</span>
        <strong>Tk ${income.toLocaleString()}</strong>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
        <span>Total Expenses:</span>
        <strong style="color: #be123c;">Tk ${totalExpenses.toLocaleString()}</strong>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 1rem;">
        <span>Net Savings / Balance:</span>
        <strong style="color: ${remaining >= 0 ? '#0f766e' : '#e11d48'};">Tk ${remaining.toLocaleString()} (${rate}%)</strong>
      </div>
      <div style="background: ${remaining >= 0 ? '#ecfdf5' : '#fef2f2'}; color: ${remaining >= 0 ? '#065f46' : '#991b1b'}; padding: 6px 10px; border-radius: 6px; font-size: 0.82rem; text-align: center; font-weight: 700;">
        ${remaining >= 0 ? `✓ Healthy Budget: ${rate}% Savings Target Achieved` : `⚠️ Over Budget by Tk ${Math.abs(remaining).toLocaleString()}`}
      </div>
    </div>
  `;

  document.getElementById('modal-export-budget').style.display = 'flex';
}

function closeBudgetExportModal() {
  document.getElementById('modal-export-budget').style.display = 'none';
}

function copyBudgetSummary() {
  const income = App.budget.income || 0;
  let totalExpenses = 0;
  App.budget.expenses.forEach(e => totalExpenses += (parseFloat(e.amount) || 0));
  const remaining = income - totalExpenses;
  const rate = income > 0 ? Math.max(0, Math.round((remaining / income) * 100)) : 0;

  let text = `--- JIBON SHIKKHA AND DOKKHO BUDGET SUMMARY ---\n`;
  text += `Income: Tk ${income.toLocaleString()}\n`;
  text += `Expenses: Tk ${totalExpenses.toLocaleString()}\n`;
  text += `Remaining Balance: Tk ${remaining.toLocaleString()} (${rate}% savings)\n\n`;
  text += `Breakdown:\n`;
  App.budget.expenses.forEach(e => {
    text += `- ${e.name}: Tk ${Number(e.amount).toLocaleString()}\n`;
  });

  navigator.clipboard.writeText(text).then(() => {
    Sound.playSuccess();
    showToast('Budget summary copied to clipboard!', 'success');
  }).catch(() => {
    showToast('Could not copy to clipboard.', 'warning');
  });
}

function applyCVPhoto(dataUrl) {
  const imgEl = document.getElementById('cv-view-photo');
  const placeholderEl = document.getElementById('cv-photo-placeholder');
  const removeBtn = document.getElementById('cv-remove-photo-btn');
  if (!imgEl || !placeholderEl) return;

  if (dataUrl) {
    imgEl.src = dataUrl;
    imgEl.style.display = 'block';
    placeholderEl.style.display = 'none';
    if (removeBtn) removeBtn.style.display = 'inline-flex';
  } else {
    imgEl.src = '';
    imgEl.style.display = 'none';
    placeholderEl.style.display = 'block';
    if (removeBtn) removeBtn.style.display = 'none';
  }
}

function handleCVPhotoUpload(event) {
  const file = event?.target?.files?.[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast('Please select a valid image file.', 'warning');
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    const rawDataUrl = e.target.result;
    const img = new Image();
    img.onload = function () {
      try {
        const maxSide = 320;
        let w = img.width;
        let h = img.height;
        if (w > maxSide || h > maxSide) {
          if (w >= h) {
            h = Math.round((h * maxSide) / w);
            w = maxSide;
          } else {
            w = Math.round((w * maxSide) / h);
            h = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.85);
        App.cv.photo = compressed;
        applyCVPhoto(compressed);
        syncCVPreview();
        recordPracticeActivity('cv');
        showToast('Profile photo added to your CV!', 'success');
      } catch (err) {
        App.cv.photo = rawDataUrl;
        applyCVPhoto(rawDataUrl);
        syncCVPreview();
        recordPracticeActivity('cv');
        showToast('Profile photo added to your CV!', 'success');
      }
    };
    img.src = rawDataUrl;
  };
  reader.readAsDataURL(file);
}

function removeCVPhoto() {
  if (!App.cv) App.cv = {};
  App.cv.photo = '';
  const inputEl = document.getElementById('cv-field-photo');
  if (inputEl) inputEl.value = '';
  applyCVPhoto('');
  syncCVPreview();
  showToast('Profile photo removed.', 'info');
}

function loadSavedCV() {
  try {
    const saved = JSON.parse(localStorage.getItem('sd_cv') || 'null');
    if (!saved || typeof saved !== 'object') return;
    const map = {
      'cv-field-name': saved.name,
      'cv-field-title': saved.title,
      'cv-field-summary': saved.summary,
      'cv-field-phone': saved.phone,
      'cv-field-email': saved.email,
      'cv-field-address': saved.address,
      'cv-field-skills': saved.skills,
      'cv-field-soft-skills': saved.softSkills,
      'cv-field-languages': saved.languages,
      'cv-field-edu': saved.education,
      'cv-field-exp': saved.experience,
      'cv-field-projects': saved.projects,
      'cv-field-certs': saved.certifications,
      'cv-field-volunteer': saved.volunteer,
      'cv-field-references': saved.references
    };
    Object.entries(map).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el && typeof val === 'string' && val.length > 0) {
        el.value = val;
      }
    });
    if (saved.photo) {
      if (!App.cv) App.cv = {};
      App.cv.photo = saved.photo;
      applyCVPhoto(saved.photo);
    }
  } catch (e) { }
}

function syncCVPreview() {
  const getVal = (id, fallback) => {
    const el = document.getElementById(id);
    if (!el) return fallback;
    const v = el.value.trim();
    return v.length > 0 ? v : fallback;
  };

  const name = getVal('cv-field-name', (typeof CurrentUser !== 'undefined' && CurrentUser?.name) || 'Your Name');
  const title = getVal('cv-field-title', 'Professional Title');
  const summary = getVal('cv-field-summary', 'Professional Summary');
  const phone = getVal('cv-field-phone', 'Phone');
  const email = getVal('cv-field-email', 'Email');
  const address = getVal('cv-field-address', 'Address');
  const skills = getVal('cv-field-skills', 'Technical Skills');
  const softSkills = getVal('cv-field-soft-skills', 'Soft Skills');
  const languages = getVal('cv-field-languages', 'Language & Level');
  const edu = getVal('cv-field-edu', 'Degree, Institution, Year, CGPA');
  const exp = getVal('cv-field-exp', 'Job Title, Company, Responsibilities');
  const projects = getVal('cv-field-projects', 'Project Name, Description, Technologies');
  const certs = getVal('cv-field-certs', 'Certificate & Organization');
  const volunteer = getVal('cv-field-volunteer', 'Organization & Activities');
  const references = getVal('cv-field-references', 'Reference Details');

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  setText('cv-view-name', name);
  setText('cv-view-title', title);
  setText('cv-view-summary', summary);
  setText('cv-view-phone', phone);
  setText('cv-view-email', email);
  setText('cv-view-address', address);
  setText('cv-view-skills', skills);
  setText('cv-view-soft-skills', softSkills);
  setText('cv-view-languages', languages);
  setText('cv-view-edu', edu);
  setText('cv-view-exp', exp);
  setText('cv-view-projects', projects);
  setText('cv-view-certs', certs);
  setText('cv-view-volunteer', volunteer);
  setText('cv-view-references', references);

  const photo = (App.cv && App.cv.photo) || '';
  App.cv = {
    name,
    title,
    summary,
    phone,
    email,
    address,
    skills,
    softSkills,
    languages,
    education: edu,
    experience: exp,
    projects,
    certifications: certs,
    volunteer,
    references,
    photo
  };

  try {
    localStorage.setItem('sd_cv', JSON.stringify(App.cv));
  } catch (e) { }
  syncCloudUserData({ cv: App.cv });

  const chkName = document.getElementById('chk-name');
  const chkPhoto = document.getElementById('chk-photo');
  const chkEdu = document.getElementById('chk-edu');
  const chkSkills = document.getElementById('chk-skills');

  if (chkName) chkName.textContent = (name.length > 2 && phone.length > 3) ? 'Done' : 'In progress';
  if (chkPhoto) chkPhoto.textContent = photo ? 'Added' : 'Optional';
  if (chkEdu) chkEdu.textContent = (edu.length > 3 && exp.length > 3) ? 'Done' : 'In progress';
  if (chkSkills) chkSkills.textContent = (skills.length > 2 && softSkills.length > 2) ? 'Done' : 'In progress';

  if (document.activeElement && document.activeElement.id && document.activeElement.id.startsWith('cv-field-')) {
    recordPracticeActivity('cv');
  }
}

function printCV() {
  Sound.playClick();
  recordPracticeActivity('cvPrint');
  window.print();
}

function saveProfileChanges() {
  if (!CurrentUser) return;
  const name = document.getElementById('prof-name').value.trim();
  const inst = document.getElementById('prof-inst').value.trim();
  const lang = document.getElementById('prof-lang').value.trim();

  CurrentUser.name = name;
  CurrentUser.institution = inst;
  CurrentUser.language = lang;

  const users = getRegisteredUsers();
  const user = users.find(u => u.email.toLowerCase() === CurrentUser.email.toLowerCase());
  if (user) {
    user.name = name;
    user.institution = inst;
    user.language = lang;
    saveRegisteredUsers(users);
  }

  saveUserSession();
  syncCloudUserData({ name, institution: inst, language: lang });
  Sound.playSuccess();
  showToast('Profile updated successfully!', 'success');
}

function openChangePasswordModal() {
  document.getElementById('modal-change-password').style.display = 'flex';
}

function closeChangePasswordModal() {
  document.getElementById('modal-change-password').style.display = 'none';
}

function handleChangePasswordSubmit(e) {
  e.preventDefault();
  const oldPass = document.getElementById('old-pass-input').value;
  const newPass = document.getElementById('new-pass-input').value;

  if (CurrentUser.password !== oldPass) {
    showToast('Old password does not match.', 'warning');
    return;
  }

  CurrentUser.password = newPass;
  const users = getRegisteredUsers();
  const user = users.find(u => u.email.toLowerCase() === CurrentUser.email.toLowerCase());
  if (user) {
    user.password = newPass;
    saveRegisteredUsers(users);
  }

  saveUserSession();
  closeChangePasswordModal();
  Sound.playSuccess();
  showToast('Password changed successfully!', 'success');
}

function saveUserSession() {
  try {
    localStorage.setItem('sd_current_session', JSON.stringify(CurrentUser));
  } catch (e) { }
  updateHeaderIdentity();
}

function handleConnectionRetry() {
  const alertBox = document.getElementById('lesson-error-alert');
  if (alertBox) {
    alertBox.style.display = 'none';
  }
  Sound.playSuccess();
  showToast('Connection verified! Lesson 4 unlocked.', 'success');
  if (CurrentUser) {
    CurrentUser.lessonsDone = Math.min(CurrentUser.lessonsDone + 1, CurrentUser.lessonsTotal);
    saveUserSession();
  }
}

const KNOWLEDGE_BASE = [
  {
    triggers: ['explain this step', 'explain', 'step', 'how does this work', 'what to do', 'কী করব', 'কি করব', 'সাহায্য', 'help', 'kivabe', 'ki korbo'],
    answer: "In <strong>Jibon Shikkha And Dokkho</strong>, you can practice 6 core skills from the top navigation bar:<br><br>" +
      "• <strong>1. Typing Practice:</strong> Improve WPM speed and accuracy with live character highlighting.<br>" +
      "• <strong>2. Keyboard Shortcuts:</strong> Master essential PC shortcuts (Ctrl+C, Ctrl+V, Ctrl+S, etc.) with your keyboard or by clicking keys.<br>" +
      "• <strong>3. Budget Planner:</strong> Track monthly income, expenses, and savings with a live donut chart.<br>" +
      "• <strong>4. CV Builder &amp; Export:</strong> Upload your photo, fill in your details, and print/save a 1-page PDF CV.<br>" +
      "• <strong>5. AI Assistant:</strong> Ask questions in English or বাংলা anytime.<br>" +
      "• <strong>6. Progress Tracker:</strong> Watch your completion and skill scores update as you practice!"
  },
  {
    triggers: ['typing', 'speed', 'wpm', 'টাইপ', 'টাইপিং'],
    answer: "To type faster and more accurately in <strong>Typing Practice</strong>:<br>" +
      "• Keep your fingers on the Home Row (ASDF - JKL;) and eyes on the sample text.<br>" +
      "• Choose a 30s, 60s, or 120s timer and click <strong>Start Test</strong> (or start typing directly).<br>" +
      "• Your WPM, accuracy, and Progress Tracker update automatically when you finish!"
  },
  {
    triggers: ['shortcut', 'shortcuts', 'ctrl+c', 'ctrl+v', 'ctrl+z', 'ctrl+s', 'save', 'শর্টকাট', 'কীবোর্ড', 'সেভ'],
    answer: "Essential PC Shortcuts in <strong>Keyboard Shortcuts</strong>:<br>" +
      "• <strong>Ctrl + C:</strong> Copy selection<br>" +
      "• <strong>Ctrl + V:</strong> Paste copied content<br>" +
      "• <strong>Ctrl + X:</strong> Cut selection<br>" +
      "• <strong>Ctrl + Z:</strong> Undo last action<br>" +
      "• <strong>Ctrl + S:</strong> Save file immediately<br>" +
      "Press the keys on your physical keyboard (or click the glowing keys on screen) to solve all 8 challenges!"
  },
  {
    triggers: ['budget', 'savings', 'income', 'expense', 'বাজেট', 'টাকা', 'খরচ', 'সঞ্চয়', '50/30/20'],
    answer: "For healthy personal finances, follow the <strong>50/30/20 Rule</strong>:<br>" +
      "• <strong>50% Needs:</strong> Essential living costs (food, commute, books).<br>" +
      "• <strong>30% Wants:</strong> Personal entertainment, dining out, hobbies.<br>" +
      "• <strong>20% Savings:</strong> Emergency fund and student savings.<br>" +
      "Open <strong>Budget Planner</strong> to set your monthly income, add expenses, and export your statement!"
  },
  {
    triggers: ['cv', 'resume', 'job', 'career', 'photo', 'print', 'pdf', 'সিভি', 'জীবনবৃত্তান্ত', 'বায়োডাটা', 'ছবি'],
    answer: "In <strong>CV Builder &amp; Export</strong>:<br>" +
      "1. Click <strong>Upload Photo</strong> to add your profile picture in the circular frame.<br>" +
      "2. Fill in your Profile, Contact, Skills, Languages, Education, Work Experience, Projects, and References.<br>" +
      "3. Click <strong>Print / Download CV</strong> (and enable <em>Background graphics</em> in the print dialog) to save a clean 1-page PDF!"
  },
  {
    triggers: ['progress', 'score', 'tracker', 'প্রগ্রেস', 'স্কোর'],
    answer: "Your <strong>Progress Tracker</strong> updates automatically whenever you complete a Typing test, solve Keyboard Shortcuts, add Budget expenses, edit/print your CV, or ask questions in the AI Assistant."
  },
  {
    triggers: ['scam', 'fraud', 'fake', 'otp', 'pin', 'প্রতারণা', 'জাল', 'হ্যাক', 'phishing', 'bkash', 'nagad'],
    answer: "Online &amp; Mobile Banking Safety:<br>" +
      "1. <strong>NEVER</strong> share your PIN or OTP with anyone.<br>" +
      "2. Always verify your in-app balance before trusting any SMS.<br>" +
      "3. Do not click suspicious links asking you to claim prizes or verify your account."
  },
  {
    triggers: ['cpu', 'ram', 'hardware', 'memory', 'file extension', 'extension', 'সিপিইউ', 'র‍্যাম', 'কম্পিউটার'],
    answer: "• <strong>CPU:</strong> The central 'brain' of the computer.<br>" +
      "• <strong>RAM:</strong> Fast temporary working memory for open apps.<br>" +
      "• <strong>Storage (SSD/HDD):</strong> Long-term memory for your saved files.<br>" +
      "• <strong>File Extension:</strong> The suffix after the dot (e.g. <code>.txt</code>, <code>.pdf</code>, <code>.jpg</code>) that tells your PC which app opens the file."
  },
  {
    triggers: ['hello', 'hi', 'hey', 'সালাম', 'নমস্কার', 'কেমন আছো', 'কেমন আছেন', 'assalamu'],
    answer: "Hello! I am your <strong>Jibon Shikkha And Dokkho AI Assistant</strong>. Ask me anything about Typing, Keyboard Shortcuts, Budgeting, CV Writing, or Progress Tracking!"
  }
];

function sendAiQuestion(customQuery = null) {
  const input = document.getElementById('ai-input-field');
  const rawText = customQuery !== null ? customQuery : (input ? input.value : '');
  const query = rawText.trim().toLowerCase();

  if (!query) {
    showToast('Please type a question or click a suggestion below.', 'info');
    return;
  }

  try { Sound.playClick(); } catch (e) { }
  try { recordPracticeActivity('ai'); } catch (e) { }
  const chatContainer = document.getElementById('ai-chat-thread');
  if (!chatContainer) return;

  const userBubble = document.createElement('div');
  userBubble.className = 'chat-bubble-user';
  userBubble.textContent = `You: ${rawText}`;
  chatContainer.appendChild(userBubble);
  chatContainer.scrollTop = chatContainer.scrollHeight;

  if (input) input.value = '';

  const typingIndicator = document.createElement('div');
  typingIndicator.className = 'chat-bubble-assistant';
  typingIndicator.id = 'ai-typing-indicator';
  typingIndicator.innerHTML = `<em>Assistant is thinking...</em>`;
  chatContainer.appendChild(typingIndicator);
  chatContainer.scrollTop = chatContainer.scrollHeight;

  let matched = KNOWLEDGE_BASE.find(item => item.triggers.some(t => query.includes(t)));
  const answer = matched
    ? matched.answer
    : `Great question about <strong>"${escapeHtml(rawText)}"</strong>! Here is how you can practice in <strong>Jibon Shikkha And Dokkho</strong>:<br><br>` +
    `• <strong>Typing Practice</strong> &amp; <strong>Keyboard Shortcuts</strong> for fast computer skills.<br>` +
    `• <strong>Budget Planner</strong> &amp; <strong>CV Builder</strong> for life &amp; career readiness.<br><br>` +
    `Try asking about <em>"typing speed"</em>, <em>"keyboard shortcuts"</em>, <em>"budgeting tips"</em>, or <em>"how to write a CV"</em>!`;

  setTimeout(() => {
    if (typingIndicator) typingIndicator.remove();
    Sound.playClick();
    const aiBubble = document.createElement('div');
    aiBubble.className = 'chat-bubble-assistant';
    aiBubble.innerHTML = `<strong>Assistant:</strong> ${answer}`;
    chatContainer.appendChild(aiBubble);
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }, 400);
}

function escapeChar(char) {
  if (char === '<') return '&lt;';
  if (char === '>') return '&gt;';
  if (char === '&') return '&amp;';
  if (char === '"') return '&quot;';
  return char;
}

function initTypingModule() {
  if (!App.typing) {
    App.typing = {};
  }
  if (!App.typing.paragraphs || App.typing.paragraphs.length === 0) {
    App.typing.paragraphs = DEFAULT_TYPING_PARAGRAPHS;
  }
  if (App.typing.currentParagraphIndex == null) {
    App.typing.currentParagraphIndex = 0;
  }
  if (!App.typing.sample) {
    App.typing.sample = App.typing.paragraphs[App.typing.currentParagraphIndex].text;
  }
  if (!App.typing.duration) {
    App.typing.duration = 60;
  }
  if (!App.typing.timeLeft) {
    App.typing.timeLeft = App.typing.duration;
  }
  updateTypingHUD();
  renderTypingSample();
}

function renderTypingSample() {
  const container = document.getElementById('typing-sample-display');
  if (!container) return;

  const sample = App.typing.sample || (DEFAULT_TYPING_PARAGRAPHS[0] ? DEFAULT_TYPING_PARAGRAPHS[0].text : '');
  const inputEl = document.getElementById('typing-input-area');
  const typed = inputEl ? inputEl.value : '';

  let html = '';
  for (let i = 0; i < sample.length; i++) {
    const char = sample[i];
    const displayChar = escapeChar(char);

    if (i < typed.length) {
      if (typed[i] === char) {
        html += `<span class="char-correct">${displayChar}</span>`;
      } else {
        html += `<span class="char-incorrect">${char === ' ' ? '&nbsp;' : displayChar}</span>`;
      }
    } else if (i === typed.length && App.typing.isActive) {
      html += `<span class="char-current">${displayChar}</span>`;
    } else {
      html += `<span>${displayChar}</span>`;
    }
  }

  container.innerHTML = html;

  const counterEl = document.getElementById('typing-char-counter');
  if (counterEl) {
    counterEl.textContent = `${typed.length} / ${sample.length} chars`;
  }
}

function updateTypingHUD() {
  const timerVal = document.getElementById('typing-timer-value');
  if (timerVal) {
    timerVal.textContent = `${App.typing.timeLeft}s`;
  } else {
    const timerBadge = document.getElementById('typing-timer-badge');
    if (timerBadge) {
      timerBadge.innerHTML = `<span>⏱️</span> <span id="typing-timer-value">${App.typing.timeLeft}s</span>`;
    }
  }

  const timerBadge = document.getElementById('typing-timer-badge');
  if (timerBadge) {
    if (App.typing.timeLeft <= 10 && App.typing.isActive) {
      timerBadge.classList.add('urgent');
    } else {
      timerBadge.classList.remove('urgent');
    }
  }

  const categoryPill = document.getElementById('typing-category-pill');
  if (categoryPill) {
    const pool = App.typing.paragraphs || DEFAULT_TYPING_PARAGRAPHS;
    const cat = pool[App.typing.currentParagraphIndex] ? pool[App.typing.currentParagraphIndex].category : 'Computer Basics';
    categoryPill.textContent = `Topic: ${cat}`;
  }

  const wpmBadge = document.getElementById('typing-wpm-badge');
  if (wpmBadge) wpmBadge.textContent = `⚡ WPM: ${App.typing.wpm || 0}`;

  const accBadge = document.getElementById('typing-acc-badge');
  if (accBadge) accBadge.textContent = `🎯 Accuracy: ${App.typing.accuracy != null ? App.typing.accuracy : 100}%`;

  [30, 60, 120].forEach(sec => {
    const btn = document.getElementById(`typing-dur-${sec}`);
    if (btn) btn.classList.toggle('active', App.typing.duration === sec);
  });
}

function setTypingDuration(sec) {
  if (App.typing.timerInterval) {
    clearInterval(App.typing.timerInterval);
    App.typing.timerInterval = null;
  }
  App.typing.isActive = false;
  App.typing.duration = sec;
  App.typing.timeLeft = sec;
  App.typing.wpm = 0;
  App.typing.accuracy = 100;
  App.typing.totalTypedChars = 0;

  const input = document.getElementById('typing-input-area');
  if (input) {
    input.value = '';
    input.disabled = false;
    input.placeholder = "Click 'Start Test' or begin typing here to start timer...";
  }

  const startBtn = document.getElementById('btn-typing-start');
  if (startBtn) startBtn.innerHTML = '▶️ Start Test';

  updateTypingHUD();
  renderTypingSample();
  Sound.playClick();
  showToast(`Timer duration set to ${sec} seconds.`, 'info');
}

function switchTypingParagraph(targetIndex = null) {
  if (App.typing.timerInterval) {
    clearInterval(App.typing.timerInterval);
    App.typing.timerInterval = null;
  }
  App.typing.isActive = false;

  const pool = (App.typing.paragraphs && App.typing.paragraphs.length > 0)
    ? App.typing.paragraphs
    : DEFAULT_TYPING_PARAGRAPHS;

  if (targetIndex !== null && pool[targetIndex]) {
    App.typing.currentParagraphIndex = targetIndex;
  } else {
    let nextIdx;
    do {
      nextIdx = Math.floor(Math.random() * pool.length);
    } while (pool.length > 1 && nextIdx === App.typing.currentParagraphIndex);
    App.typing.currentParagraphIndex = nextIdx;
  }

  const selected = pool[App.typing.currentParagraphIndex];
  App.typing.sample = selected.text;
  App.typing.timeLeft = App.typing.duration || 60;
  App.typing.wpm = 0;
  App.typing.accuracy = 100;
  App.typing.totalTypedChars = 0;

  const input = document.getElementById('typing-input-area');
  if (input) {
    input.value = '';
    input.disabled = false;
    input.placeholder = "Click 'Start Test' or begin typing here to start timer...";
  }

  const startBtn = document.getElementById('btn-typing-start');
  if (startBtn) startBtn.innerHTML = '▶️ Start Test';

  updateTypingHUD();
  renderTypingSample();
  Sound.playClick();
  showToast(`Loaded new passage: "${selected.category}"`, 'success');
}

function startTypingTest() {
  if (App.typing.timerInterval) {
    clearInterval(App.typing.timerInterval);
    App.typing.timerInterval = null;
  }

  if (!App.typing.paragraphs || App.typing.paragraphs.length === 0) {
    App.typing.paragraphs = DEFAULT_TYPING_PARAGRAPHS;
  }
  const currIdx = App.typing.currentParagraphIndex || 0;
  App.typing.sample = App.typing.paragraphs[currIdx].text;
  App.typing.duration = App.typing.duration || 60;
  App.typing.timeLeft = App.typing.duration;
  App.typing.startTime = new Date();
  App.typing.isActive = true;
  App.typing.wpm = 0;
  App.typing.accuracy = 100;
  App.typing.totalTypedChars = 0;

  const input = document.getElementById('typing-input-area');
  if (input) {
    input.value = '';
    input.disabled = false;
    input.placeholder = "Start typing the passage above now...";
    input.focus();
  }

  const startBtn = document.getElementById('btn-typing-start');
  if (startBtn) startBtn.innerHTML = '🔄 Restart';

  updateTypingHUD();
  renderTypingSample();
  Sound.playClick();
  showToast(`Typing test started! You have ${App.typing.duration} seconds.`, 'info');

  App.typing.timerInterval = setInterval(() => {
    if (!App.typing.isActive) {
      if (App.typing.timerInterval) clearInterval(App.typing.timerInterval);
      return;
    }

    App.typing.timeLeft--;
    updateTypingHUD();

    if (App.typing.timeLeft <= 0) {
      finishTypingTest(true);
    }
  }, 1000);
}

function handleTypingInput() {
  const inputEl = document.getElementById('typing-input-area');
  if (!inputEl) return;
  const sample = App.typing.sample || (DEFAULT_TYPING_PARAGRAPHS[0] ? DEFAULT_TYPING_PARAGRAPHS[0].text : '');

  if (!App.typing.isActive) {
    App.typing.startTime = new Date();
    App.typing.isActive = true;
    App.typing.duration = App.typing.duration || 60;
    App.typing.timeLeft = App.typing.duration;

    const startBtn = document.getElementById('btn-typing-start');
    if (startBtn) startBtn.innerHTML = '🔄 Restart';

    if (App.typing.timerInterval) clearInterval(App.typing.timerInterval);
    App.typing.timerInterval = setInterval(() => {
      if (!App.typing.isActive) {
        if (App.typing.timerInterval) clearInterval(App.typing.timerInterval);
        return;
      }

      App.typing.timeLeft--;
      updateTypingHUD();

      if (App.typing.timeLeft <= 0) {
        finishTypingTest(true);
      }
    }, 1000);

    showToast(`Typing test started! Timer is running.`, 'info');
  }

  const input = inputEl.value;
  renderTypingSample();

  const elapsedSec = Math.max(1, (new Date() - App.typing.startTime) / 1000);
  const elapsedMin = elapsedSec / 60;

  let correctChars = 0;
  for (let i = 0; i < input.length; i++) {
    if (input[i] === sample[i]) correctChars++;
  }

  const wpm = Math.round((correctChars / 5) / elapsedMin);
  const accuracy = input.length > 0 ? Math.round((correctChars / input.length) * 100) : 100;

  App.typing.wpm = wpm;
  App.typing.accuracy = accuracy;
  App.typing.totalTypedChars = input.length;

  const wpmBadge = document.getElementById('typing-wpm-badge');
  if (wpmBadge) wpmBadge.textContent = `⚡ WPM: ${wpm}`;

  const accBadge = document.getElementById('typing-acc-badge');
  if (accBadge) accBadge.textContent = `🎯 Accuracy: ${accuracy}%`;

  if (input.length >= sample.length) {
    finishTypingTest(false);
  }
}

function finishTypingTest(isTimeout = false) {
  if (App.typing.timerInterval) {
    clearInterval(App.typing.timerInterval);
    App.typing.timerInterval = null;
  }
  App.typing.isActive = false;

  const inputEl = document.getElementById('typing-input-area');
  if (inputEl) inputEl.disabled = true;

  const startBtn = document.getElementById('btn-typing-start');
  if (startBtn) startBtn.innerHTML = '▶️ Start Test';

  const elapsedSec = isTimeout ? App.typing.duration : Math.max(1, Math.round((new Date() - App.typing.startTime) / 1000));
  const finalWpm = App.typing.wpm || 0;
  const finalAcc = App.typing.accuracy != null ? App.typing.accuracy : 100;
  const finalChars = App.typing.totalTypedChars || (inputEl ? inputEl.value.length : 0);

  let rankTitle = '🌱 Beginner Typist';
  let rankBg = '#f1f5f9';
  let rankColor = '#475569';
  let feedback = 'Good effort! Practice daily for 10 minutes to reach 30+ WPM with steady fingers.';

  if (finalWpm >= 55) {
    rankTitle = '🚀 Master Speed Demon';
    rankBg = '#ecfdf5';
    rankColor = '#047857';
    feedback = 'Exceptional typing speed! You type faster than 95% of professional computer operators!';
  } else if (finalWpm >= 40) {
    rankTitle = '🌟 Pro Typist';
    rankBg = '#eff6ff';
    rankColor = '#1d4ed8';
    feedback = 'Outstanding performance! Your speed and accuracy are well above academic standards.';
  } else if (finalWpm >= 25) {
    rankTitle = '👍 Competent Typist';
    rankBg = '#fefce8';
    rankColor = '#a16207';
    feedback = 'Solid work! Keep eyes off the keyboard and focus on rhythm to break into 40+ WPM.';
  }

  const rankEl = document.getElementById('scorecard-rank-badge');
  if (rankEl) {
    rankEl.textContent = rankTitle;
    rankEl.style.backgroundColor = rankBg;
    rankEl.style.color = rankColor;
  }

  const feedbackEl = document.getElementById('scorecard-feedback-msg');
  if (feedbackEl) feedbackEl.textContent = feedback;

  const wpmEl = document.getElementById('scorecard-wpm');
  if (wpmEl) wpmEl.textContent = finalWpm;

  const accEl = document.getElementById('scorecard-acc');
  if (accEl) accEl.textContent = `${finalAcc}%`;

  const charsEl = document.getElementById('scorecard-chars');
  if (charsEl) charsEl.textContent = finalChars;

  const timeEl = document.getElementById('scorecard-time');
  if (timeEl) timeEl.textContent = `${elapsedSec}s`;

  updateTypingHUD();
  renderTypingSample();

  if (finalWpm >= 25) {
    triggerConfetti();
  }
  Sound.playSuccess();
  recordPracticeActivity('typing', { wpm: finalWpm, acc: finalAcc });

  openModal('modal-typing-scorecard');
}

function resetTypingTest() {
  if (App.typing.timerInterval) {
    clearInterval(App.typing.timerInterval);
    App.typing.timerInterval = null;
  }
  App.typing.isActive = false;
  App.typing.timeLeft = App.typing.duration || 60;
  App.typing.wpm = 0;
  App.typing.accuracy = 100;
  App.typing.totalTypedChars = 0;

  const inputEl = document.getElementById('typing-input-area');
  if (inputEl) {
    inputEl.value = '';
    inputEl.disabled = false;
    inputEl.placeholder = "Click 'Start Test' or begin typing here to start timer...";
  }

  const startBtn = document.getElementById('btn-typing-start');
  if (startBtn) startBtn.innerHTML = '▶️ Start Test';

  updateTypingHUD();
  renderTypingSample();
  Sound.playClick();
  showToast('Typing test reset.', 'info');
}

function closeTypingScorecard() {
  closeModal('modal-typing-scorecard');
}

function retryTypingFromScorecard() {
  closeModal('modal-typing-scorecard');
  switchTypingParagraph();
  setTimeout(() => {
    startTypingTest();
  }, 250);
}

function closeTypingScorecard() {
  closeModal('modal-typing-scorecard');
}

function retryTypingFromScorecard() {
  closeModal('modal-typing-scorecard');
  switchTypingParagraph();
  setTimeout(() => {
    startTypingTest();
  }, 250);
}

function adminAddLesson() {
  const title = prompt("Enter new lesson title:", "Spreadsheet Formulas & Data Analysis");
  if (!title) return;
  App.admin.lessons.unshift({
    title,
    status: 'Published',
    review: 'Approved',
    date: 'Today'
  });
  localStorage.setItem('sd_admin', JSON.stringify(App.admin));
  renderAdminLessons();
  renderAdminStudents();
  Sound.playSuccess();
  showToast("New lesson published successfully!", 'success');
}

function renderAdminLessons() {
  const listEl = document.getElementById('admin-lessons-list');
  if (!listEl) return;
  listEl.innerHTML = App.admin.lessons.map((l, idx) => `
    <div class="admin-item-row">
      <div>
        <div style="font-weight: 700; color: var(--text-dark);">${escapeHtml(l.title)}</div>
        <div class="admin-item-meta">${escapeHtml(l.status)} · Review: ${escapeHtml(l.review)} · ${escapeHtml(l.date)}</div>
      </div>
      <div style="display: flex; gap: 8px;">
        <button class="btn-outline-dark" style="padding: 4px 10px; font-size: 0.8rem;" onclick="adminEditLesson(${idx})">Edit</button>
        <button class="btn-outline-dark" style="padding: 4px 10px; font-size: 0.8rem;" onclick="togglePublishLesson(${idx})">
          ${l.status === 'Published' ? 'Unpublish' : 'Publish'}
        </button>
      </div>
    </div>
  `).join('');
}

function adminEditLesson(idx) {
  const lesson = App.admin.lessons[idx];
  if (!lesson) return;
  const newTitle = prompt('Edit Module Title:', lesson.title);
  if (newTitle === null) return;
  const trimmed = newTitle.trim();
  if (!trimmed) {
    showToast('Module title cannot be empty.', 'warning');
    return;
  }
  const newReview = prompt('Review Status (Approved / Pending):', lesson.review || 'Approved');
  lesson.title = trimmed;
  if (newReview !== null && newReview.trim()) {
    lesson.review = newReview.trim();
  }
  lesson.date = 'Updated';
  localStorage.setItem('sd_admin', JSON.stringify(App.admin));
  renderAdminLessons();
  Sound.playSuccess();
  showToast(`Updated module: "${lesson.title}"`, 'success');
}

function togglePublishLesson(idxOrTitle) {
  const lesson = typeof idxOrTitle === 'number'
    ? App.admin.lessons[idxOrTitle]
    : App.admin.lessons.find(l => l.title === idxOrTitle);
  if (lesson) {
    lesson.status = lesson.status === 'Published' ? 'Unpublished' : 'Published';
    localStorage.setItem('sd_admin', JSON.stringify(App.admin));
    renderAdminLessons();
    renderAdminStudents();
    showToast(`Module status updated to ${lesson.status}.`, 'info');
  }
}

function adminSaveSafetyScenario() {
  if (!CurrentUser || CurrentUser.role !== 'Administrator') return;
  const sender = document.getElementById('admin-safety-sender').value.trim();
  const message = document.getElementById('admin-safety-msg').value.trim();
  const type = document.getElementById('admin-safety-type').value;
  const tip = document.getElementById('admin-safety-tip').value.trim();

  if (!sender || !message || !tip) {
    showToast('Please fill out sender, message, and safety explanation.', 'warning');
    return;
  }

  const isScam = type === 'scam';
  App.safety.scenarios.push({
    sender,
    message,
    isScam,
    feedbackTag: isScam ? 'Correct: Scam' : 'Correct: Safe',
    feedbackTitle: isScam ? 'Why this is a scam' : 'Why this is safe',
    feedbackDesc: tip,
    feedbackTip: isScam ? 'Safety tip: never share your PIN, OTP, or click suspicious links.' : 'Safety tip: verify official sender names before acting.'
  });

  document.getElementById('admin-safety-sender').value = '';
  document.getElementById('admin-safety-msg').value = '';
  document.getElementById('admin-safety-tip').value = '';

  const kpiSafety = document.getElementById('admin-kpi-safety');
  if (kpiSafety) kpiSafety.textContent = App.safety.scenarios.length;

  Sound.playSuccess();
  showToast('New Cyber Safety scenario added to the live drill!', 'success');
}

function renderAdminStudents() {
  const users = getRegisteredUsers();
  const students = users
    .filter(u => u && u.role !== 'Administrator')
    .map(u => restoreLocalProgressSnapshot({ ...u }));

  const countBadge = document.getElementById('admin-student-count');
  if (countBadge) {
    countBadge.textContent = `${students.length} Learners Registered`;
  }

  const kpiStudent = document.getElementById('admin-kpi-students');
  if (kpiStudent) kpiStudent.textContent = students.length;

  const kpiLessons = document.getElementById('admin-kpi-lessons');
  if (kpiLessons) kpiLessons.textContent = App.admin.lessons.length;

  let totalScore = 0;
  students.forEach(s => totalScore += (s.averageScore || 0));
  const avgScore = students.length > 0 ? Math.round(totalScore / students.length) : 0;
  const kpiAvg = document.getElementById('admin-kpi-avg');
  if (kpiAvg) kpiAvg.textContent = `${avgScore}%`;

  const tableBody = document.getElementById('admin-students-table-body');
  if (!tableBody) return;

  if (students.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: #64748b; padding: 2rem;">No students registered yet. Click "+ Add Student" or sign up a new learner!</td></tr>`;
    return;
  }

  tableBody.innerHTML = students.map((s) => {
    const safeName = (s.name && String(s.name).trim()) || (s.email ? String(s.email).split('@')[0] : 'Student');
    const safeEmail = s.email || '';
    const initials = safeName.split(/\s+/).filter(Boolean).map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'ST';
    const pct = Math.max(0, Math.min(100, Number(s.progress) || 0));
    const tasks = Math.max(0, Number(s.tasksDone) || 0);
    const score = Math.max(0, Math.min(100, Number(s.averageScore) || 0));
    return `
      <tr>
        <td>
          <div style="display: flex; align-items: center;">
            <div class="student-avatar">${escapeHtml(initials)}</div>
            <div>
              <div style="font-weight: 700; color: var(--text-dark);">${escapeHtml(safeName)}</div>
              <div style="font-size: 0.78rem; color: #64748b;">${escapeHtml(safeEmail)}</div>
            </div>
          </div>
        </td>
        <td>${escapeHtml(s.institution || 'Student Institution')}</td>
        <td style="min-width: 140px;">
          <div style="display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 4px; font-weight: 700;">
            <span>${pct}%</span>
            <span style="color: #64748b;">${tasks}/12 tasks</span>
          </div>
          <div class="progress-track" style="height: 6px;">
            <div class="progress-fill" style="width: ${pct}%;"></div>
          </div>
        </td>
        <td>
          <span style="background: var(--badge-mint-bg); color: var(--primary-teal); font-weight: 800; padding: 4px 10px; border-radius: 9999px; font-size: 0.82rem;">
            ${score}%
          </span>
        </td>
        <td>
          <div style="display: flex; gap: 6px;">
            <button class="btn-outline-dark" style="padding: 4px 8px; font-size: 0.78rem;" onclick="adminResetStudentProgress('${escapeHtml(safeEmail)}')" title="Reset Progress">Reset</button>
            <button class="btn-outline-dark" style="padding: 4px 8px; font-size: 0.78rem; color: #dc2626; border-color: #fca5a5;" onclick="adminDeleteStudent('${escapeHtml(safeEmail)}')" title="Delete Account">✕</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function adminAddDemoStudent() {
  const demoNames = [
    { name: 'Tanvir Hasan', email: 'tanvir@iub.edu.bd', inst: 'Class 12, Notre Dame College', progress: 65, lessons: 14, score: 85 },
    { name: 'Nusrat Jahan', email: 'nusrat@iub.edu.bd', inst: 'Class 11, Viqarunnisa Noon', progress: 30, lessons: 6, score: 90 },
    { name: 'Rahim Chowdhury', email: 'rahim@example.com', inst: 'Class 10, St. Joseph Higher Sec.', progress: 15, lessons: 3, score: 70 }
  ];

  const users = getRegisteredUsers();
  const nextStudent = demoNames.find(d => !users.some(u => u.email.toLowerCase() === d.email.toLowerCase()));

  if (!nextStudent) {
    showToast('All demo students are already added!', 'info');
    return;
  }

  const newStudent = {
    name: nextStudent.name,
    email: nextStudent.email,
    password: 'password123',
    role: 'Learner',
    institution: nextStudent.inst,
    language: 'English',
    progress: nextStudent.progress,
    lessonsDone: nextStudent.lessons,
    lessonsTotal: 21,
    averageScore: nextStudent.score,
    tasksDone: 6
  };

  users.push(newStudent);
  saveRegisteredUsers(users);
  renderAdminStudents();
  Sound.playSuccess();
  showToast(`Registered new student: ${newStudent.name}!`, 'success');
}

function adminResetStudentProgress(email) {
  const users = getRegisteredUsers();
  const student = users.find(u => (u.email || '').toLowerCase() === email.toLowerCase());
  if (student) {
    student.progress = 0;
    student.lessonsDone = 0;
    student.averageScore = 0;
    student.tasksDone = 0;
    student.activity = null;
    try { localStorage.removeItem('sd_progress_' + email.toLowerCase()); } catch (e) { }
    if (student.uid && typeof FirebaseBackend !== 'undefined' && FirebaseBackend.isConfigured()) {
      FirebaseBackend.saveUserData(student.uid, { progress: 0, averageScore: 0, tasksDone: 0, activity: null });
    }
    saveRegisteredUsers(users);
    renderAdminStudents();
    Sound.playClick();
    showToast(`Progress for ${student.name || email} reset to 0%.`, 'info');
  }
}

function adminDeleteStudent(email) {
  if (!confirm(`Are you sure you want to remove student with email ${email}?`)) return;
  let users = getRegisteredUsers();
  const target = users.find(u => (u.email || '').toLowerCase() === email.toLowerCase());
  if (target && target.uid && typeof FirebaseBackend !== 'undefined' && FirebaseBackend.isConfigured()) {
    FirebaseBackend.deleteUserDoc(target.uid);
  }
  try { localStorage.removeItem('sd_progress_' + email.toLowerCase()); } catch (e) { }
  users = users.filter(u => (u.email || '').toLowerCase() !== email.toLowerCase());
  saveRegisteredUsers(users);
  renderAdminStudents();
  Sound.playClick();
  showToast(`Student ${email} removed.`, 'warning');
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'flex';
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
}

function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icon = type === 'success' ? '✓' : (type === 'warning' ? '⚠️' : 'ℹ️');
  toast.innerHTML = `<span style="font-weight: 700;">${icon}</span> <span>${msg}</span>`;
  container.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 250);
  }, 3500);
}

function triggerConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = [];
  const colors = ['#0f766e', '#10b981', '#f59e0b', '#3b82f6', '#ec4899'];

  for (let i = 0; i < 75; i++) {
    particles.push({
      x: canvas.width / 2,
      y: canvas.height / 2,
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.7) * 16,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1
    });
  }

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35;
      p.alpha -= 0.015;
      if (p.alpha > 0) {
        alive = true;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
    });
    if (alive) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(frame);
}

const I18N = {
  en: {
    langBtn: "🌐 বাংলায় দেখুন",
    overallProgress: "Overall progress",
    taskGoal: "Task goal",
    showHint: "Show hint",
    nextStep: "Next step",
    simpleEditor: "Simple Editor (simulated)",
    saveDialog: "Save dialog (simulated)",
    fileName: "File name",
    saveBtn: "Save",
    cancelBtn: "Cancel",
    safeBtn: "Safe",
    scamBtn: "Scam",
    nextMsgBtn: "Next message",
    monthlyIncome: "Monthly income (Tk)",
    expenses: "Expenses",
    addExpense: "Add expense",
    totalExpenses: "Total expenses",
    remainingBal: "Remaining balance",
    savingsRate: "Savings rate",
    savingTips: "Saving tips",
    cvPracticeForm: "CV practice form",
    cvPreview: "CV preview",
    checklist: "Checklist",
    manageLessons: "Manage Modules",
    addLesson: "+ Add Module",
    manageSafety: "Manage Safety Scenarios",
    saveScenario: "Add to Safety Drill"
  },
  bn: {
    langBtn: "🌐 Switch to English",
    overallProgress: "সামগ্রিক অগ্রগতি",
    taskGoal: "কাজের লক্ষ্য",
    showHint: "ইঙ্গিত দেখুন",
    nextStep: "পরবর্তী ধাপ",
    simpleEditor: "সিম্পল এডিটর (সিমুলেটেড)",
    saveDialog: "সেভ ডায়ালগ (সিমুলেটেড)",
    fileName: "ফাইলের নাম",
    saveBtn: "সেভ করুন",
    cancelBtn: "বাতিল করুন",
    safeBtn: "নিরাপদ",
    scamBtn: "প্রতারণা (Scam)",
    nextMsgBtn: "পরবর্তী মেসেজ",
    monthlyIncome: "মাসিক আয় (টাকা)",
    expenses: "খরচসমূহ",
    addExpense: "খরচ যোগ করুন",
    totalExpenses: "মোট খরচ",
    remainingBal: "অবশিষ্ট ব্যালেন্স",
    savingsRate: "সঞ্চয়ের হার",
    savingTips: "সঞ্চয়ের পরামর্শ",
    cvPracticeForm: "সিভি অনুশীলন ফর্ম",
    cvPreview: "সিভি প্রিভিউ",
    checklist: "চেকলিস্ট",
    manageLessons: "মডিউল পরিচালনা",
    addLesson: "+ মডিউল যোগ করুন",
    manageSafety: "সাইবার নিরাপত্তা পরিস্থিতি",
    saveScenario: "ড্রিলে যোগ করুন"
  }
};

const SIDEBAR_I18N = {
  en: {
    "dashboard": '<span class="sb-icon">🏠</span> Dashboard',
    "computer-typing": '<span class="sb-icon">⌨️</span> 1. Typing Practice',
    "computer-shortcuts": '<span class="sb-icon">⚡</span> 2. Keyboard Shortcuts',
    "lifeskills-budget": '<span class="sb-icon">💰</span> 3. Budget Planner',
    "lifeskills-cv": '<span class="sb-icon">📄</span> 4. CV Builder & Export',
    "ai-assistant": '<span class="sb-icon">🤖</span> 5. AI Assistant',
    "progress": '<span class="sb-icon">📈</span> 6. Progress Tracker',
    "profile": '<span class="sb-icon">👤</span> My Profile',
    "admin": '<span class="sb-icon">⚙️</span> Admin Overview',
    "admin-students": '<span class="sb-icon">👥</span> Registered Students',
    "admin-safety": '<span class="sb-icon">🛡️</span> Safety Scenarios'
  },
  bn: {
    "dashboard": '<span class="sb-icon">🏠</span> ড্যাশবোর্ড',
    "computer-typing": '<span class="sb-icon">⌨️</span> ১. টাইপিং অনুশীলন',
    "computer-shortcuts": '<span class="sb-icon">⚡</span> ২. কীবোর্ড শর্টকাট',
    "lifeskills-budget": '<span class="sb-icon">💰</span> ৩. বাজেট প্ল্যানার',
    "lifeskills-cv": '<span class="sb-icon">📄</span> ৪. সিভি ও পিডিএফ',
    "ai-assistant": '<span class="sb-icon">🤖</span> ৫. এআই সহায়ক',
    "progress": '<span class="sb-icon">📈</span> ৬. অগ্রগতি ট্র্যাকার',
    "profile": '<span class="sb-icon">👤</span> আমার প্রোফাইল',
    "admin": '<span class="sb-icon">⚙️</span> অ্যাডমিন ওভারভিউ',
    "admin-students": '<span class="sb-icon">👥</span> নিবন্ধিত শিক্ষার্থী',
    "admin-safety": '<span class="sb-icon">🛡️</span> নিরাপত্তা পরিস্থিতি'
  }
};

const PAGE_TITLES_I18N = {
  en: {
    "viewport-computer-practice": "Practice: type and save a document",
    "viewport-computer-typing": "Typing Speed & Accuracy Practice",
    "viewport-computer-shortcuts": "Essential Keyboard Shortcuts Trainer",
    "viewport-lifeskills-safety": "Safe or Scam?",
    "viewport-lifeskills-budget": "Personal Budget Planner",
    "viewport-lifeskills-cv": "Career Preparation and CV Writing",
    "viewport-ai-assistant": "AI Learning Assistant",
    "viewport-progress": "Learning Progress",
    "viewport-profile": "My Profile",
    "viewport-admin": "Administration & Learner Management"
  },
  bn: {
    "viewport-computer-practice": "অনুশীলন: ডকুমেন্ট টাইপ ও সেভ করুন",
    "viewport-computer-typing": "টাইপিং গতি ও নির্ভুলতা অনুশীলন",
    "viewport-computer-shortcuts": "প্রয়োজনীয় কীবোর্ড শর্টকাট প্রশিক্ষক",
    "viewport-lifeskills-safety": "নিরাপদ নাকি প্রতারণা?",
    "viewport-lifeskills-budget": "ব্যক্তিগত বাজেট প্ল্যানার",
    "viewport-lifeskills-cv": "ক্যারিয়ার প্রস্তুতি ও সিভি তৈরি",
    "viewport-ai-assistant": "এআই লার্নিং অ্যাসিস্ট্যান্ট",
    "viewport-progress": "শেখার অগ্রগতি",
    "viewport-profile": "আমার প্রোফাইল",
    "viewport-admin": "অ্যাডমিনিস্ট্রেশন ও শিক্ষার্থী ব্যবস্থাপনা"
  }
};

function applyLanguage() {
  const lang = App.currentLang === 'bn' ? 'bn' : 'en';
  const dict = I18N[lang];

  const langBtn = document.getElementById('btn-lang-toggle');
  if (langBtn) langBtn.textContent = dict.langBtn;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });

  const sbDict = SIDEBAR_I18N[lang];
  document.querySelectorAll('.sidebar-item[data-view]').forEach(item => {
    const view = item.getAttribute('data-view');
    if (sbDict[view]) item.innerHTML = sbDict[view];
  });

  const titleDict = PAGE_TITLES_I18N[lang];
  Object.keys(titleDict).forEach(vpId => {
    const titleEl = document.querySelector(`#${vpId} .page-title`);
    if (titleEl) titleEl.textContent = titleDict[vpId];
  });

  if (typeof CurrentUser !== 'undefined' && CurrentUser && CurrentUser.name) {
    const firstName = CurrentUser.name.trim().split(' ')[0];
    const editorEl = document.getElementById('practice-editor-text');
    if (editorEl && (editorEl.value.trim() === '' || editorEl.value.trim() === 'Ayesha Rahman')) {
      editorEl.value = CurrentUser.name;
      if (typeof App !== 'undefined' && App.practice) {
        App.practice.content = CurrentUser.name;
      }
    }

    const cvFieldName = document.getElementById('cv-field-name');
    if (cvFieldName && (cvFieldName.value.trim() === '' || cvFieldName.value.trim() === 'Ayesha Rahman')) {
      cvFieldName.value = CurrentUser.name;
    }
    const cvFieldEmail = document.getElementById('cv-field-email');
    if (cvFieldEmail && CurrentUser.email && (cvFieldEmail.value.trim() === '' || cvFieldEmail.value.trim() === 'ayesha@example.com')) {
      cvFieldEmail.value = CurrentUser.email;
    }
    if (typeof syncCVPreview === 'function') syncCVPreview();

    const welcomeTitle = document.getElementById('dash-welcome-title');
    if (welcomeTitle) {
      welcomeTitle.textContent = lang === 'bn' ? `স্বাগতম, ${firstName}` : `Welcome back, ${firstName}`;
    }
    const welcomeSub = document.getElementById('dash-welcome-sub');
    if (welcomeSub) {
      welcomeSub.textContent = lang === 'bn'
        ? `আপনি আপনার শেখার পরিকল্পনার ${CurrentUser.progress}% সম্পন্ন করেছেন।`
        : `You are ${CurrentUser.progress}% of the way through your learning plan.`;
    }
  }
}

function toggleLanguage() {
  App.currentLang = App.currentLang === 'en' ? 'bn' : 'en';
  localStorage.setItem('sd_lang', App.currentLang);
  applyLanguage();
  showToast(App.currentLang === 'bn' ? 'ভাষা বাংলায় পরিবর্তিত হয়েছে।' : 'Switched to English.', 'info');
}

function initShortcutTrainer() {
  document.removeEventListener('keydown', handleGlobalKeyDown, true);
  document.removeEventListener('keyup', handleGlobalKeyUp, true);
  document.addEventListener('keydown', handleGlobalKeyDown, true);
  document.addEventListener('keyup', handleGlobalKeyUp, true);
  window.addEventListener('blur', () => {
    App.shortcuts.virtualCtrl = false;
    document.querySelectorAll('.vk-key.active').forEach(k => k.classList.remove('active'));
    document.querySelectorAll('.key-cap.pressed').forEach(k => k.classList.remove('pressed'));
  });
}

function renderShortcutChallenge() {
  const chal = App.shortcuts.challenges[App.shortcuts.currentIndex];
  if (!chal) return;

  const titleEl = document.getElementById('shortcut-prompt-action');
  const descEl = document.getElementById('shortcut-prompt-desc');
  const progressEl = document.getElementById('shortcut-progress-label');
  const streakEl = document.getElementById('shortcut-streak-pill');
  const keyDeck = document.getElementById('shortcut-target-keys');
  const alertEl = document.getElementById('shortcut-feedback-alert');

  if (titleEl) titleEl.textContent = chal.action;
  if (descEl) descEl.textContent = chal.desc;
  if (progressEl) progressEl.textContent = `Challenge ${App.shortcuts.currentIndex + 1} of ${App.shortcuts.challenges.length}`;
  if (streakEl) streakEl.textContent = `🔥 Streak: ${App.shortcuts.streak}`;

  if (alertEl) {
    alertEl.style.display = 'none';
  }

  if (keyDeck) {
    keyDeck.innerHTML = `
      <span class="key-cap" id="target-key-ctrl">Ctrl</span>
      <span style="font-weight: 800; font-size: 1.2rem; color: #94a3b8;">+</span>
      <span class="key-cap" id="target-key-letter">${chal.key.toUpperCase()}</span>
    `;
  }

  document.querySelectorAll('.vk-key').forEach(k => {
    k.classList.remove('highlight-target');
    const val = k.getAttribute('data-key');
    if (val === 'Control' || val === chal.key.toLowerCase()) {
      k.classList.add('highlight-target');
    }
  });
}

function handleGlobalKeyDown(e) {
  if (App.currentView !== 'computer-shortcuts') return;
  if (App.shortcuts.isTransitioning) return;

  const key = (e.key || '').toLowerCase();
  const code = (e.code || '').toLowerCase();

  document.querySelectorAll(`.vk-key[data-key="${key}"], .vk-key[data-key="${e.key}"]`).forEach(k => {
    k.classList.add('active');
  });
  if (e.ctrlKey || key === 'control') {
    document.querySelectorAll(`.vk-key[data-key="Control"]`).forEach(k => k.classList.add('active'));
    const ctrlCap = document.getElementById('target-key-ctrl');
    if (ctrlCap) ctrlCap.classList.add('pressed');
  }

  const chal = App.shortcuts.challenges[App.shortcuts.currentIndex];
  if (!chal) return;

  const targetChar = chal.key.toLowerCase();
  const keyMatches = key === targetChar || code === `key${targetChar}`;

  if (e.ctrlKey && keyMatches) {
    if (typeof e.preventDefault === 'function') e.preventDefault();
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
    App.shortcuts.isTransitioning = true;
    App.shortcuts.virtualCtrl = false;

    const letterCap = document.getElementById('target-key-letter');
    if (letterCap) letterCap.classList.add('pressed');

    try { Sound.playSuccess(); } catch (err) { }
    App.shortcuts.streak++;
    App.shortcuts.score++;
    try { recordPracticeActivity('shortcut'); } catch (err) { }

    const alertEl = document.getElementById('shortcut-feedback-alert');
    if (alertEl) {
      alertEl.style.display = 'flex';
      alertEl.className = 'shortcut-feedback-alert';
      alertEl.style.background = '#dcfce7';
      alertEl.style.color = '#15803d';
      alertEl.innerHTML = `✓ Correct! You pressed <strong>${chal.comboDesc}</strong> for <strong>${chal.action}</strong>!`;
    }

    showToast(`Mastered: ${chal.comboDesc}!`, 'success');

    setTimeout(() => {
      App.shortcuts.isTransitioning = false;
      if (App.shortcuts.currentIndex < App.shortcuts.challenges.length - 1) {
        App.shortcuts.currentIndex++;
        renderShortcutChallenge();
      } else {
        triggerConfetti();
        showToast("Incredible! You completed all 8 Essential Keyboard Shortcuts!", 'success');
        if (CurrentUser) {
          CurrentUser.progress = Math.min(CurrentUser.progress + 15, 100);
          CurrentUser.tasksDone = Math.min(CurrentUser.tasksDone + 1, 12);
          saveUserSession();
        }
        const alertEl = document.getElementById('shortcut-feedback-alert');
        if (alertEl) {
          alertEl.style.display = 'flex';
          alertEl.style.background = '#e6f4f1';
          alertEl.style.color = '#0f766e';
          alertEl.innerHTML = `🎉 Congratulations! All 8 Shortcuts Mastered with 100% accuracy!`;
        }
      }
    }, 900);
  }
}

function handleGlobalKeyUp(e) {
  const key = e.key.toLowerCase();
  document.querySelectorAll(`.vk-key[data-key="${key}"], .vk-key[data-key="${e.key}"]`).forEach(k => {
    k.classList.remove('active');
  });
  if (!e.ctrlKey) {
    document.querySelectorAll(`.vk-key[data-key="Control"]`).forEach(k => k.classList.remove('active'));
    const ctrlCap = document.getElementById('target-key-ctrl');
    if (ctrlCap) ctrlCap.classList.remove('pressed');
  }
  const letterCap = document.getElementById('target-key-letter');
  if (letterCap) letterCap.classList.remove('pressed');
}

function triggerVirtualKey(key) {
  if (key === 'Control') {
    App.shortcuts.virtualCtrl = true;
    document.querySelectorAll('.vk-key[data-key="Control"]').forEach(k => k.classList.add('active'));
    const ctrlCap = document.getElementById('target-key-ctrl');
    if (ctrlCap) ctrlCap.classList.add('pressed');
    try { Sound.playClick(); } catch (e) { }
    return;
  }
  const fakeEvent = {
    key: key,
    code: key.length === 1 ? `Key${key.toUpperCase()}` : key,
    ctrlKey: true,
    preventDefault: () => { },
    stopPropagation: () => { }
  };
  handleGlobalKeyDown(fakeEvent);
  setTimeout(() => handleGlobalKeyUp(fakeEvent), 250);
}

function ensureUserActivity() {
  if (!CurrentUser) return null;
  if (!CurrentUser.activity) {
    if (CurrentUser.email === 'ayesha@example.com') {
      CurrentUser.activity = {
        typingTestsDone: 2,
        typingBestAcc: 85,
        typingBestWpm: 34,
        shortcutsSolved: 4,
        budgetEdits: 2,
        cvEdits: 3,
        cvPrinted: true,
        aiQueries: 2
      };
    } else {
      CurrentUser.activity = {
        typingTestsDone: 0,
        typingBestAcc: 0,
        typingBestWpm: 0,
        shortcutsSolved: 0,
        budgetEdits: 0,
        cvEdits: 0,
        cvPrinted: false,
        aiQueries: 0
      };
    }
  }
  return CurrentUser.activity;
}

function computeProgressMetrics(act) {
  const typingStatus = act.typingTestsDone >= 3 ? 'Completed' : (act.typingTestsDone >= 1 ? 'In progress' : 'Not started');
  const shortcutsStatus = act.shortcutsSolved >= 4 ? 'Completed' : (act.shortcutsSolved >= 1 ? 'In progress' : 'Not started');
  const budgetStatus = act.budgetEdits >= 3 ? 'Completed' : (act.budgetEdits >= 1 ? 'In progress' : 'Not started');
  const cvStatus = (act.cvPrinted || act.cvEdits >= 3) ? 'Completed' : (act.cvEdits >= 1 ? 'In progress' : 'Not started');

  const modScore = (s) => (s === 'Completed' ? 25 : (s === 'In progress' ? 12 : 0));
  const overallPct = Math.min(100, modScore(typingStatus) + modScore(shortcutsStatus) + modScore(budgetStatus) + modScore(cvStatus));

  const typingSkill = act.typingTestsDone > 0
    ? Math.min(100, Math.round((act.typingBestAcc * 0.7) + Math.min(30, act.shortcutsSolved * 7.5)))
    : Math.min(100, act.shortcutsSolved * 20);

  const budgetCvSkill = Math.min(
    100,
    Math.min(50, act.budgetEdits * 17) + Math.min(50, (act.cvPrinted ? 50 : act.cvEdits * 17))
  );

  const aiSkill = Math.min(100, act.aiQueries * 25);

  const nonZeroSkills = [typingSkill, budgetCvSkill, aiSkill].filter(v => v > 0);
  const avgScore = nonZeroSkills.length > 0
    ? Math.round(nonZeroSkills.reduce((a, b) => a + b, 0) / nonZeroSkills.length)
    : 0;

  const tasksDone = Math.min(
    12,
    act.typingTestsDone + act.shortcutsSolved + act.budgetEdits + act.cvEdits + act.aiQueries
  );

  return {
    overallPct,
    typingStatus,
    shortcutsStatus,
    budgetStatus,
    cvStatus,
    typingSkill,
    budgetCvSkill,
    aiSkill,
    avgScore,
    tasksDone
  };
}

function renderProgressTracker() {
  const act = ensureUserActivity();
  if (!act) return;
  const m = computeProgressMetrics(act);

  CurrentUser.progress = m.overallPct;
  CurrentUser.averageScore = m.avgScore;
  CurrentUser.tasksDone = m.tasksDone;

  const setText = (id, txt) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  };

  setText('progress-overall-text', `Overall progress: ${m.overallPct}%`);
  const overallBar = document.getElementById('progress-overall-bar');
  if (overallBar) overallBar.style.width = `${m.overallPct}%`;

  setText('prog-mod-typing', m.typingStatus);
  setText('prog-mod-shortcuts', m.shortcutsStatus);
  setText('prog-mod-budget', m.budgetStatus);
  setText('prog-mod-cv', m.cvStatus);

  setText('prog-skill-typing', `${m.typingSkill}%`);
  setText('prog-skill-budget-cv', `${m.budgetCvSkill}%`);
  setText('prog-skill-ai', `${m.aiSkill}%`);
  setText('prog-tasks-done', `${m.tasksDone} of 12`);

  setText('dash-pct-val', `${m.overallPct}%`);
  const dashBar = document.getElementById('dash-pct-bar');
  if (dashBar) dashBar.style.width = `${m.overallPct}%`;
  setText('dash-skill-mastery-val', `${m.avgScore}%`);
}

function recordPracticeActivity(type, meta = {}) {
  const act = ensureUserActivity();
  if (!act) return;

  if (type === 'typing') {
    act.typingTestsDone += 1;
    if (typeof meta.acc === 'number' && meta.acc > act.typingBestAcc) act.typingBestAcc = meta.acc;
    if (typeof meta.wpm === 'number' && meta.wpm > act.typingBestWpm) act.typingBestWpm = meta.wpm;
  } else if (type === 'shortcut') {
    act.shortcutsSolved += 1;
  } else if (type === 'budget') {
    act.budgetEdits += 1;
  } else if (type === 'cv') {
    act.cvEdits += 1;
  } else if (type === 'cvPrint') {
    act.cvPrinted = true;
  } else if (type === 'ai') {
    act.aiQueries += 1;
  }

  renderProgressTracker();
  saveUserSession();
  saveLocalProgressSnapshot(CurrentUser);

  const users = getRegisteredUsers();
  const u = users.find(x => x.email.toLowerCase() === CurrentUser.email.toLowerCase());
  if (u) {
    u.progress = CurrentUser.progress;
    u.averageScore = CurrentUser.averageScore;
    u.tasksDone = CurrentUser.tasksDone;
    u.activity = CurrentUser.activity;
  } else if (CurrentUser.email) {
    users.push({
      name: CurrentUser.name,
      email: CurrentUser.email,
      role: CurrentUser.role || 'Learner',
      institution: CurrentUser.institution || 'Student Institution',
      language: CurrentUser.language || 'English',
      progress: CurrentUser.progress,
      averageScore: CurrentUser.averageScore,
      tasksDone: CurrentUser.tasksDone,
      activity: CurrentUser.activity
    });
  }
  saveRegisteredUsers(users);

  syncCloudUserData({
    progress: CurrentUser.progress,
    averageScore: CurrentUser.averageScore,
    tasksDone: CurrentUser.tasksDone,
    activity: CurrentUser.activity
  });
}

function resetShortcutTrainer() {
  App.shortcuts.currentIndex = 0;
  App.shortcuts.score = 0;
  App.shortcuts.streak = 0;
  renderShortcutChallenge();
  showToast('Shortcut Trainer restarted.', 'info');
}

document.addEventListener('DOMContentLoaded', () => {
  const incomeInput = document.getElementById('budget-income-val');
  if (incomeInput && App.budget && App.budget.income) {
    incomeInput.value = App.budget.income;
  }
  renderBudgetRows();
  updateBudgetSummary();
  renderAdminLessons();
  renderAdminStudents();
  if (typeof FirebaseBackend !== 'undefined' && FirebaseBackend.isConfigured()) {
    FirebaseBackend.init();
    if (CurrentUser && CurrentUser.role === 'Administrator') {
      FirebaseBackend.fetchAllStudents().then((cloudUsers) => {
        if (Array.isArray(cloudUsers) && cloudUsers.length > 0) {
          mergeCloudAndLocalUsers(cloudUsers);
          renderAdminStudents();
        }
      });
    }
  }
  loadSavedCV();
  syncCVPreview();
  initShortcutTrainer();
  initTypingModule();

  checkAuth();
  renderProgressTracker();
  applyLanguage();
});
