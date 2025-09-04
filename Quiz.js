
const questions = [
    {
        question: "What does CSS stand for?",
        answers: [
            {text: "Computer Style Sheets", correct: false},
            {text: "Creative Style Sheets", correct: false},
            {text: "Cascading Style Sheets", correct: true},
            {text: "Colorful Style Sheets", correct: false},
        ]
    },
    {
        question: "Which HTML tag is used to embed JavaScript?",
        answers: [
            {text: "script", correct: true},
            {text: "js", correct: false},
            {text: "javascript", correct: false},
            {text: "code", correct: false},
        ]
    },
    {
        question: "What is the purpose of the 'alt' attribute in an image tag?",
        answers: [
            {text: "To provide alternative text for screen readers", correct: true},
            {text: "To change the image source", correct: false},
            {text: "To add a caption to the image", correct: false},
            {text: "To make the image load faster", correct: false},
        ]
    },
    {
        question: "Which method adds new elements to the end of an array?",
        answers: [
            {text: "push()", correct: true},
            {text: "pop()", correct: false},
            {text: "shift()", correct: false},
            {text: "unshift()", correct: false},
        ]
    },
    {
        question: "What does the 'this' keyword refer to in JavaScript?",
        answers: [
            {text: "The current function", correct: false},
            {text: "The parent object", correct: false},
            {text: "The object that owns the executing code", correct: true},
            {text: "The global window object", correct: false},
        ]
    },
    {
        question: "Which CSS property controls the text size?",
        answers: [
            {text: "text-style", correct: false},
            {text: "font-size", correct: true},
            {text: "text-size", correct: false},
            {text: "font-style", correct: false},
        ]
    },
    {
        question: "What does JSON stand for?",
        answers: [
            {text: "JavaScript Object Notation", correct: true},
            {text: "JavaScript Oriented Notation", correct: false},
            {text: "JavaScript Operational Network", correct: false},
            {text: "JavaScript Output Name", correct: false},
        ]
    },
    {
        question: "Which HTML5 element is used for sidebar content?",
        answers: [
            {text: "sidebar", correct: false},
            {text: "aside", correct: true},
            {text: "side", correct: false},
            {text: "nav", correct: false},
        ]
    },
    {
        question: "What is the correct way to create a function in JavaScript?",
        answers: [
            {text: "function = myFunction()", correct: false},
            {text: "function myFunction()", correct: true},
            {text: "function:myFunction()", correct: false},
            {text: "function => myFunction()", correct: false},
        ]
    },
    {
        question: "Which CSS property is used to change the background color?",
        answers: [
            {text: "bgcolor", correct: false},
            {text: "color", correct: false},
            {text: "background-color", correct: true},
            {text: "background", correct: false},
        ]
    }
];

const questionEl = document.getElementById("question");
const answerButton = document.getElementById("answer-buttons");
const nextButton = document.getElementById("next-btn");
const timeEl = document.getElementById("timer");
const welcomeScreen = document.getElementById("welcome-screen");
const quizScreen = document.getElementById("quiz-screen");
const scoreScreen = document.getElementById("score-screen");
const startBtn = document.getElementById("start-btn");
const playAgainBtn = document.getElementById("play-again-btn");
const usernameInput = document.getElementById("username");
const leaderboardList = document.getElementById("leaderboard-list");
const finalLeaderboard = document.getElementById("final-leaderboard");
const scoreMessage = document.getElementById("score-message");
const finalScore = document.getElementById("final-score");

let currentQuestionIndex = 0;
let interval = null;
let score = 0;
let QUIZ_TIMER = 15;
let timeLeft = QUIZ_TIMER;
let currentUser = "";
let leaderboard = JSON.parse(localStorage.getItem("webDevQuizLeaderboard")) || [];

function init() {
    updateLeaderboardDisplay();
    startBtn.addEventListener("click", startQuizHandler);
    playAgainBtn.addEventListener("click", resetQuiz);
    nextButton.addEventListener("click", handleNextButton);
}

function startQuizHandler() {
    if (!usernameInput.value.trim()) {
        alert("Please enter your name");
        return;
    }
    currentUser = usernameInput.value.trim();
    welcomeScreen.style.display = "none";
    quizScreen.style.display = "block";
    startQuiz();
}

function startQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    nextButton.innerHTML = "Next";
    showQuestion();
}

function resetTimer() {
    clearInterval(interval);
    timeLeft = QUIZ_TIMER;
    updateTimerDisplay();
}

function updateTimerDisplay() {
    timeEl.textContent = timeLeft < 10 ? `0${timeLeft}s` : `${timeLeft}s`;
}

function startTimer() {
    interval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        if (timeLeft <= 0) {
            clearInterval(interval);
            handleNextButton();
        }
    }, 1000);
}

function showQuestion() {
    resetTimer();
    startTimer();
    timeEl.style.display = "block";
    resetState();
    
    let currentQuestion = questions[currentQuestionIndex];
    let questionNo = currentQuestionIndex + 1;
    questionEl.innerHTML = questionNo + ". " + currentQuestion.question;

    currentQuestion.answers.forEach(answer => {
        const button = document.createElement("button");
        button.innerHTML = answer.text;
        button.classList.add("btn");
        answerButton.appendChild(button);
        if (answer.correct) {
            button.dataset.correct = answer.correct;
        }
        button.addEventListener("click", selectAnswer);
    });
}

function resetState() {
    nextButton.style.display = "none";
    while (answerButton.firstChild) {
        answerButton.removeChild(answerButton.firstChild);
    }
}

function selectAnswer(e) {
    clearInterval(interval);
    const selectedBtn = e.target;
    const isCorrect = selectedBtn.dataset.correct === "true";
    
    if (isCorrect) {
        selectedBtn.classList.add("correct");
        score++;
    } else {
        selectedBtn.classList.add("incorrect");
    }
    
    Array.from(answerButton.children).forEach(button => {
        if (button.dataset.correct === "true") {
            button.classList.add("correct");
        }
        button.disabled = true;
    });
    
    nextButton.style.display = "block";
}

function showScore() {
    quizScreen.style.display = "none";
    scoreScreen.style.display = "block";
    updateLeaderboard(currentUser, score);
    if (score >= 8) {
        scoreMessage.textContent = "Excellent! ";
    } else if (score >= 5) {
        scoreMessage.textContent = "Good Job! ";
    } else {
        scoreMessage.textContent = "Keep Learning! ";
    }
    
    finalScore.textContent = `You scored ${score} out of ${questions.length}!`;
    updateFinalLeaderboardDisplay();
}

function updateLeaderboard(username, score) {
    const userIndex = leaderboard.findIndex(user => user.name === username);
    
    if (userIndex !== -1) {
        if (score > leaderboard[userIndex].score) {
            leaderboard[userIndex].score = score;
        }
    } else {
        leaderboard.push({ name: username, score: score });
    }
    
    leaderboard.sort((a, b) => b.score - a.score);
    if (leaderboard.length > 10) {
        leaderboard = leaderboard.slice(0, 10);
    }
    
    localStorage.setItem("webDevQuizLeaderboard", JSON.stringify(leaderboard));
}

function updateLeaderboardDisplay() {
    leaderboardList.innerHTML = "";
    leaderboard.forEach((user, index) => {
        const li = document.createElement("li");
        li.innerHTML = `<strong>${index + 1}.</strong> ${user.name}: ${user.score}`;
        leaderboardList.appendChild(li);
    });
}

function updateFinalLeaderboardDisplay() {
    finalLeaderboard.innerHTML = "";
    leaderboard.forEach((user, index) => {
        const li = document.createElement("li");
        li.innerHTML = `<strong>${index + 1}.</strong> ${user.name}: ${user.score}`;
        if (user.name === currentUser) {
            li.style.fontWeight = "bold";
            li.style.background = "#e6f7ff";
        }
        finalLeaderboard.appendChild(li);
    });
}

function handleNextButton() {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        showQuestion();
    } else {
        showScore();
    }
}

function resetQuiz() {
    scoreScreen.style.display = "none";
    welcomeScreen.style.display = "block";
    usernameInput.value = "";
    updateLeaderboardDisplay();
}

init();