Sample Hangman game made for curriculum for Girls Who Code Columbus. 

🔤 Building Hangman: A Student Coding Guide
Welcome, future developers! In this guide, you will learn how text-based word guessing games like Hangman work behind the scenes using HTML, CSS, and JavaScript. By the end, you'll understand string manipulation, letter arrays, state tracking, and dynamic visual canvas updates.

🧭 Lesson 1: Game State & Variables
Unlike grid maps or continuous coordinate screens, a word game relies heavily on state management—keeping track of secret words, guessed letters, and remaining attempts.

| Variable Name | Data Type | Purpose |
| --- | --- | --- |
| selectedWord | String | The target word the player needs to guess (e.g., "JAVASCRIPT") |
| guessedLetters | Array | Holds every letter the player has picked (e.g., ['A', 'E', 'S']) |
| wrongGuesses | Number | Counts incorrect attempts to draw the hangman figure step-by-step |
| maxLives | Number | Maximum allowed incorrect guesses (usually 6 body parts) |


🔤 Lesson 2: Displaying Word Blanks
We split the secret word into individual characters and check if each letter has been guessed. If yes, we reveal it; if not, we display an underscore (_).

```js

const wordDisplay = document.getElementById('wordDisplay');
const selectedWord = "HANGMAN";
const guessedLetters = ['H', 'A'];

function displayWord() {
  // Map through each letter: show letter if guessed, else show underscore
  const updatedWord = selectedWord
    .split('')
    .map(letter => (guessedLetters.includes(letter) ? letter : '_'))
    .join(' ');

  wordDisplay.textContent = updatedWord;
}

displayWord(); // Output: H A _ _ M A _

```


⌨️ Lesson 3: Interactive On-Screen Keyboard
To prevent invalid keypresses, we generate a virtual A–Z keyboard. Clicking a letter disables its button and triggers game logic.

```js
const keyboard = document.getElementById('keyboard');

function createKeyboard() {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  
  alphabet.split('').forEach(letter => {
    const button = document.createElement('button');
    button.textContent = letter;
    button.classList.add('key');
    
    button.addEventListener('click', () => handleGuess(letter, button));
    keyboard.appendChild(button);
  });
}

function handleGuess(letter, button) {
  button.disabled = true; // Disable key so it can't be picked twice
  guessedLetters.push(letter);

  if (selectedWord.includes(letter)) {
    displayWord();
    checkWinCondition();
  } else {
    wrongGuesses++;
    drawHangmanPart(wrongGuesses);
    checkLossCondition();
  }
}

createKeyboard();
```


🎨 Lesson 4: Drawing the Hangman (HTML5 Canvas)
Each incorrect guess draws one part of the stick figure on an HTML5 <canvas>.
```js
const canvas = document.getElementById('hangmanCanvas');
const ctx = canvas.getContext('2d');

function drawHangmanPart(step) {
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;

  switch(step) {
    case 1: // Head
      ctx.beginPath();
      ctx.arc(150, 70, 20, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 2: // Body
      ctx.moveTo(150, 90); ctx.lineTo(150, 150); ctx.stroke();
      break;
    case 3: // Left Arm
      ctx.moveTo(150, 110); ctx.lineTo(120, 130); ctx.stroke();
      break;
    case 4: // Right Arm
      ctx.moveTo(150, 110); ctx.lineTo(180, 130); ctx.stroke();
      break;
    case 5: // Left Leg
      ctx.moveTo(150, 150); ctx.lineTo(120, 190); ctx.stroke();
      break;
    case 6: // Right Leg (Game Over)
      ctx.moveTo(150, 150); ctx.lineTo(180, 190); ctx.stroke();
      break;
  }
}
```


🏆 Lesson 5: Win & Loss Logic
After every guess, we verify whether all letters have been revealed or if the max lives threshold has been hit.
```js
function checkWinCondition() {
  const hasWon = selectedWord
    .split('')
    .every(letter => guessedLetters.includes(letter));

  if (hasWon) {
    alert('🎉 Congratulations! You guessed the secret word!');
    resetGame();
  }
}

function checkLossCondition() {
  if (wrongGuesses >= 6) {
    alert(`💥 Game Over! The word was: ${selectedWord}`);
    resetGame();
  }
}
```


🎯 Challenges & Customization Ideas
Have students enhance their Hangman game with these mini-projects:
Category Hints: Add category labels above the blanks (e.g., "Category: Animals", "Category: Coding Terms").
Custom Word Lists: Allow players to add their own secret words via an input field before starting a round.
Timer Challenge: Add a 30-second countdown timer for each turn to increase difficulty.
Score Tracker: Keep track of winning streaks and store the high score using localStorage.

