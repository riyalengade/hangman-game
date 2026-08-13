const { useEffect, useState } = React;

const WORDS = [
  { word: "javascript", hint: "A language that makes web pages interactive" },
  { word: "react", hint: "A JavaScript library for building interfaces" },
  { word: "rainbow", hint: "A colorful arc that can appear after rain" },
  { word: "mountain", hint: "A very tall natural landform" },
  { word: "puzzle", hint: "A problem designed to test your ingenuity" },
  { word: "sunshine", hint: "Bright light and warmth from the sun" },
];

const ALPHABET = "abcdefghijklmnopqrstuvwxyz".split("");
const MAX_WRONG_GUESSES = 6;

function pickWord(previousWord) {
  const choices = WORDS.filter(({ word }) => word !== previousWord);
  return choices[Math.floor(Math.random() * choices.length)];
}

function HangmanDrawing({ mistakes }) {
  return (
    <div className="drawing" aria-label={`${mistakes} of ${MAX_WRONG_GUESSES} incorrect guesses`}>
      <div className="base" />
      <div className="post" />
      <div className="top-bar" />
      <div className="rope" />
      {mistakes > 0 && <div className="head body-part" />}
      {mistakes > 1 && <div className="body body-part" />}
      {mistakes > 2 && <div className="arm arm-left body-part" />}
      {mistakes > 3 && <div className="arm arm-right body-part" />}
      {mistakes > 4 && <div className="leg leg-left body-part" />}
      {mistakes > 5 && <div className="leg leg-right body-part" />}
    </div>
  );
}

function App() {
  const [challenge, setChallenge] = useState(() => pickWord());
  const [guesses, setGuesses] = useState([]);
  const [showHint, setShowHint] = useState(false);

  const { word, hint } = challenge;
  const wrongGuesses = guesses.filter((letter) => !word.includes(letter));
  const solved = word.split("").every((letter) => guesses.includes(letter));
  const lost = wrongGuesses.length >= MAX_WRONG_GUESSES;
  const gameOver = solved || lost;

  const guessLetter = (letter) => {
    if (gameOver || guesses.includes(letter)) return;
    setGuesses((current) => [...current, letter]);
  };

  const newGame = () => {
    setChallenge((current) => pickWord(current.word));
    setGuesses([]);
    setShowHint(false);
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      const letter = event.key.toLowerCase();
      if (/^[a-z]$/.test(letter)) guessLetter(letter);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const message = solved
    ? "You got it! Great guessing."
    : lost
      ? `The word was ${word.toUpperCase()}.`
      : "Choose a letter to begin.";

  return (
    <section className="game-shell">
      <header>
        <p className="eyebrow">WORD GAME</p>
        <h1>Hangman</h1>
        <p className="subtitle">Guess the word before the drawing is complete.</p>
      </header>

      <div className="game-board">
        <div className="art-panel">
          <HangmanDrawing mistakes={wrongGuesses.length} />
          <p className="mistakes">Mistakes: <strong>{wrongGuesses.length} / {MAX_WRONG_GUESSES}</strong></p>
        </div>

        <div className="play-panel">
          {showHint ? (
            <p className="hint"><span>Hint</span>{hint}</p>
          ) : (
            <button type="button" className="hint-button" onClick={() => setShowHint(true)}>
              Show hint
            </button>
          )}
          <div className="word" aria-label="Word to guess">
            {word.split("").map((letter, index) => (
              <span className="letter-slot" key={`${letter}-${index}`}>
                {guesses.includes(letter) || lost ? letter.toUpperCase() : ""}
              </span>
            ))}
          </div>
          <p className={`status ${gameOver ? "game-over" : ""}`} aria-live="polite">{message}</p>

          <div className="keyboard" aria-label="Alphabet">
            {ALPHABET.map((letter) => {
              const guessed = guesses.includes(letter);
              const correct = guessed && word.includes(letter);
              return (
                <button
                  key={letter}
                  type="button"
                  className={correct ? "correct" : guessed ? "incorrect" : ""}
                  disabled={guessed || gameOver}
                  onClick={() => guessLetter(letter)}
                >
                  {letter.toUpperCase()}
                </button>
              );
            })}
          </div>

          {gameOver && <button type="button" className="new-game" onClick={newGame}>Play again</button>}
        </div>
      </div>
    </section>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
