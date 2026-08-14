const { useEffect, useState } = React;

const ALPHABET = "abcdefghijklmnopqrstuvwxyz".split("");
const MAX_WRONG_GUESSES = 6;
const SCORE_STORAGE_KEY = "hangman-words-solved";
const CATEGORIES = {
  animals: {
    label: "Animals",
    words: ["anteater", "armadillo", "badger", "beaver", "camel", "cheetah", "dolphin", "elephant", "ferret", "flamingo", "frog", "giraffe", "hedgehog", "hippopotamus", "kangaroo", "lemur", "leopard", "meerkat", "octopus", "otter", "pangolin", "raccoon", "sloth", "tortoise", "zebra"],
  },
  birds: {
    label: "Birds",
    words: ["albatross", "blue jay", "canary", "cardinal", "cockatoo", "crane", "eagle", "falcon", "flamingo", "goldfinch", "hawk", "hummingbird", "kingfisher", "magpie", "nightingale", "oriole", "ostrich", "owl", "parakeet", "peacock", "pelican", "penguin", "robin", "sparrow", "woodpecker"],
  },
  plants: {
    label: "Plants",
    words: ["aloe vera", "azalea", "bamboo", "bluebell", "cactus", "carnation", "dahlia", "dandelion", "fern", "gardenia", "hibiscus", "ivy", "jasmine", "lavender", "lilac", "magnolia", "marigold", "orchid", "palm tree", "peony", "rose", "sunflower", "tulip", "venus flytrap", "zinnia"],
  },
  weather: {
    label: "Weather",
    words: ["blizzard", "cloud", "cyclone", "dew", "drizzle", "fog", "frost", "hail", "heatwave", "hurricane", "ice storm", "lightning", "mist", "monsoon", "rainbow", "rainstorm", "sleet", "snowflake", "sunshine", "thunder", "thunderstorm", "tornado", "wind", "whirlwind", "wind chill"],
  },
  paintColors: {
    label: "Paint colors",
    words: ["amber", "apricot", "aqua", "black", "burnt sienna", "cerulean", "cobalt blue", "coral", "crimson", "emerald", "goldenrod", "indigo", "ivory", "lavender", "magenta", "ochre", "olive green", "peach", "periwinkle", "rosewood", "saffron", "scarlet", "teal", "turquoise", "vermilion"],
  },
};

const isGuessableLetter = (character) => /^[a-z]$/.test(character);

function chooseWord(category, previousWord) {
  const choices = CATEGORIES[category].words.filter((word) => word !== previousWord);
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
  const [category, setCategory] = useState("animals");
  const [word, setWord] = useState(() => chooseWord("animals"));
  const [score, setScore] = useState(() => Number(window.localStorage.getItem(SCORE_STORAGE_KEY)) || 0);
  const [guesses, setGuesses] = useState([]);
  const [showHint, setShowHint] = useState(false);
  const [hint, setHint] = useState("");
  const [isLoadingHint, setIsLoadingHint] = useState(false);

  const wrongGuesses = guesses.filter((letter) => !word.includes(letter));
  const solved = word.length > 0 && word.split("").every((letter) => !isGuessableLetter(letter) || guesses.includes(letter));
  const lost = wrongGuesses.length >= MAX_WRONG_GUESSES;
  const gameOver = solved || lost;

  const loadWord = (selectedCategory, previousWord = "") => {
    setGuesses([]);
    setShowHint(false);
    setHint("");
    setWord(chooseWord(selectedCategory, previousWord));
  };

  useEffect(() => {
    loadWord(category);
  }, [category]);

  const guessLetter = (letter) => {
    if (gameOver || guesses.includes(letter)) return;
    setGuesses((current) => [...current, letter]);
  };

  const newGame = () => {
    loadWord(category, word);
  };

  useEffect(() => {
    if (!solved) return;
    setScore((currentScore) => {
      const nextScore = currentScore + 1;
      window.localStorage.setItem(SCORE_STORAGE_KEY, nextScore);
      return nextScore;
    });
  }, [solved, word]);

  const requestHint = async () => {
    setShowHint(true);
    if (hint || !word) return;

    setIsLoadingHint(true);
    try {
      const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
      if (!response.ok) throw new Error("No definition found.");
      const entries = await response.json();
      const definition = entries[0]?.meanings?.[0]?.definitions?.[0]?.definition;
      setHint(definition || "No definition is available for this word.");
    } catch (hintError) {
      setHint("No definition is available for this word.");
    } finally {
      setIsLoadingHint(false);
    }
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
        <p className="score" aria-live="polite">Words solved: <strong>{score}</strong></p>
      </header>

      <div className="game-board">
        <div className="art-panel">
          <HangmanDrawing mistakes={wrongGuesses.length} />
          <p className="mistakes">Mistakes: <strong>{wrongGuesses.length} / {MAX_WRONG_GUESSES}</strong></p>
        </div>

        <div className="play-panel">
          <label className="category-picker">
            <span>Category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {Object.entries(CATEGORIES).map(([key, details]) => <option key={key} value={key}>{details.label}</option>)}
            </select>
          </label>
          {showHint ? (
            <p className="hint"><span>Hint</span>{isLoadingHint ? "Looking up a definition..." : hint}</p>
          ) : (
            <button type="button" className="hint-button" onClick={requestHint}>
              Show hint
            </button>
          )}
          <div className="word" aria-label="Word to guess">
            {word.split("").map((letter, index) => (
              <span className={isGuessableLetter(letter) ? "letter-slot" : "word-separator"} key={`${letter}-${index}`}>
                {isGuessableLetter(letter) ? (guesses.includes(letter) || lost ? letter.toUpperCase() : "") : letter}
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
