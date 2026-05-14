const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originTextElement = document.querySelector("#origin-text p");
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");

// --- Dynamic UI (WPM, Errors, Scores) ---
const meta = document.querySelector(".meta");

const wpmDisplay = document.createElement("div");
wpmDisplay.textContent = "WPM: 0";

const errorDisplay = document.createElement("div");
errorDisplay.textContent = "Errors: 0";

const scoreBoard = document.createElement("div");
scoreBoard.innerHTML = "<h3>Top 3 Scores</h3><ol id='scores'></ol>";

meta.appendChild(wpmDisplay);
meta.appendChild(errorDisplay);
meta.appendChild(scoreBoard);



const scoreList = document.querySelector("#scores");

// --- Paragraphs for randomization ---
const paragraphs = [
  "Not gonna lie COMP 484 kinda fun.",
  "This guy is getting a five on rate my professor.",
  "ChatGPT made this.",
  "This assignment is gonna be late cause Canvas was hacked.",
  "Six dollar gas makes me want to say something that would put me on a watchlist."
];

// --- Timer variables ---
let timer = [0, 0, 0];
let interval;
let timerRunning = false;

// --- Metrics ---
let errors = 0;

// Add leading zero
function leadingZero(time) {
  return time <= 9 ? "0" + time : time;
}

// Run timer
function runTimer() {
  let currentTime =
    leadingZero(timer[0]) + ":" +
    leadingZero(timer[1]) + ":" +
    leadingZero(timer[2]);

  theTimer.textContent = currentTime;

  timer[2]++;

  if (timer[2] === 100) {
    timer[2] = 0;
    timer[1]++;
  }

  if (timer[1] === 60) {
    timer[1] = 0;
    timer[0]++;
  }
}

// Calculate WPM
function calculateWPM() {
  const totalTimeInSeconds = timer[0] * 60 + timer[1] + timer[2] / 100;
  const totalChars = testArea.value.length;

  if (totalTimeInSeconds === 0) return 0;

  const words = totalChars / 5;
  const wpm = Math.round(words / (totalTimeInSeconds / 60));
  return wpm;
}

// Match text
function spellCheck() {
  const textEntered = testArea.value;
  const originText = originTextElement.textContent;
  const originTextMatch = originText.substring(0, textEntered.length);

  if (textEntered === originText) {
    clearInterval(interval);
    testWrapper.style.borderColor = "green";

    const finalWPM = calculateWPM();
    wpmDisplay.textContent = "WPM: " + finalWPM;

    saveScore(timer);
    displayScores();
  } else {
    if (textEntered === originTextMatch) {
      testWrapper.style.borderColor = "blue";
    } else {
      testWrapper.style.borderColor = "red";
      errors++;
      errorDisplay.textContent = "Errors: " + errors;
    }
  }

  // Live WPM update
  wpmDisplay.textContent = "WPM: " + calculateWPM();
}

// Start timer
function start() {
  if (testArea.value.length === 0 && !timerRunning) {
    timerRunning = true;
    interval = setInterval(runTimer, 10);
  }
}

// Reset
function reset() {
  clearInterval(interval);
  interval = null;
  timer = [0, 0, 0];
  timerRunning = false;
  errors = 0;

  testArea.value = "";
  theTimer.textContent = "00:00:00";
  testWrapper.style.borderColor = "gray";

  errorDisplay.textContent = "Errors: 0";
  wpmDisplay.textContent = "WPM: 0";

  // Random paragraph
  const randomIndex = Math.floor(Math.random() * paragraphs.length);
  originTextElement.textContent = paragraphs[randomIndex];

  // Auto-focus after reset
  testArea.focus();
}

// Save score
function saveScore(timeArray) {
  const timeInSeconds = timeArray[0] * 60 + timeArray[1] + timeArray[2] / 100;

  let scores = JSON.parse(localStorage.getItem("typingScores")) || [];
  scores.push(timeInSeconds);

  scores.sort((a, b) => a - b);
  scores = scores.slice(0, 3);

  localStorage.setItem("typingScores", JSON.stringify(scores));
}

// Display scores
function displayScores() {
  const scores = JSON.parse(localStorage.getItem("typingScores")) || [];
  scoreList.innerHTML = "";

  scores.forEach(score => {
    const li = document.createElement("li");
    li.textContent = score.toFixed(2) + " sec";
    scoreList.appendChild(li);
  });
}

// Init scores on load
displayScores();

// Event listeners
testArea.addEventListener("keypress", start);
testArea.addEventListener("keyup", spellCheck);
resetButton.addEventListener("click", reset);
// Disable paste (mouse + keyboard)
testArea.addEventListener("paste", function (e) {
  e.preventDefault();
});
// Disable Ctrl+V / Cmd+V explicitly
testArea.addEventListener("keydown", function (e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "v") {
    e.preventDefault();
  }
});

window.addEventListener("load", () => {
  testArea.focus();
});