import { useMemo, useState } from "react";

const STORAGE_KEYS = {
  language: "imposter_language",
  players: "imposter_players",
  imposters: "imposter_imposters"
};

const WORDS = {
  en: [
    "Airport",
    "Restaurant",
    "Hospital",
    "School",
    "Beach",
    "Museum",
    "Subway",
    "Hotel",
    "Factory",
    "Theater",
    "Library",
    "Zoo"
  ],
  ru: [
    "Аэропорт",
    "Ресторан",
    "Больница",
    "Школа",
    "Пляж",
    "Музей",
    "Метро",
    "Отель",
    "Фабрика",
    "Театр",
    "Библиотека",
    "Зоопарк"
  ]
};

const STRINGS = {
  en: {
    title: "Imposter Game",
    settings: "Settings",
    language: "Language",
    players: "Players",
    playersHelp: "Enter one player per line.",
    imposters: "Number of imposters",
    start: "Start",
    newGame: "Start new game",
    reveal: "Hold to reveal",
    next: "Next player",
    imposter: "Imposter",
    word: "Word",
    startingPlayer: "Starting player",
    endGame: "End game",
    summary: "Game summary",
    wordUsed: "Word used",
    impostersWere: "Imposters were",
    errorPlayers: "Please enter at least 3 players.",
    errorImposters: "Number of imposters must be at least 1 and less than players count.",
    errorNames: "Player names must be unique.",
    revealInstruction: "Press and hold the card to reveal the word or your role."
  },
  ru: {
    title: "Игра Импостер",
    settings: "Настройки",
    language: "Язык",
    players: "Игроки",
    playersHelp: "Введите по одному игроку на строку.",
    imposters: "Количество импостеров",
    start: "Старт",
    newGame: "Новая игра",
    reveal: "Удерживайте, чтобы увидеть",
    next: "Следующий игрок",
    imposter: "Импостер",
    word: "Слово",
    startingPlayer: "Кто начинает",
    endGame: "Завершить игру",
    summary: "Итоги игры",
    wordUsed: "Использованное слово",
    impostersWere: "Импостерами были",
    errorPlayers: "Введите минимум 3 игрока.",
    errorImposters: "Количество импостеров должно быть не меньше 1 и меньше числа игроков.",
    errorNames: "Имена игроков должны быть уникальными.",
    revealInstruction: "Нажмите и удерживайте карточку, чтобы увидеть слово или роль."
  }
};

type Language = keyof typeof STRINGS;
type Phase = "settings" | "reveal" | "starter" | "summary";

type GameState = {
  word: string;
  imposters: string[];
  players: string[];
  startingPlayer: string;
};

const parsePlayers = (input: string) =>
  input
    .split(/\r?\n/)
    .map((name) => name.trim())
    .filter((name) => name.length > 0);

const getNextWord = (language: Language) => {
  const key = `imposter_used_index_${language}`;
  const storedIndex = Number.parseInt(localStorage.getItem(key) ?? "0", 10);
  const safeIndex = Number.isNaN(storedIndex) ? 0 : storedIndex;
  const wordList = WORDS[language];
  const word = wordList[safeIndex % wordList.length];
  localStorage.setItem(key, String(safeIndex + 1));
  return word;
};

const getInitialLanguage = (): Language => {
  const stored = localStorage.getItem(STORAGE_KEYS.language);
  return stored === "ru" ? "ru" : "en";
};

const getInitialPlayers = () => localStorage.getItem(STORAGE_KEYS.players) ?? "";

const getInitialImposterCount = () => {
  const stored = Number.parseInt(localStorage.getItem(STORAGE_KEYS.imposters) ?? "1", 10);
  return Number.isNaN(stored) ? 1 : stored;
};

const uniqueList = (items: string[]) => Array.from(new Set(items));

export default function App() {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const [playersInput, setPlayersInput] = useState(getInitialPlayers);
  const [imposterCount, setImposterCount] = useState(getInitialImposterCount);
  const [phase, setPhase] = useState<Phase>("settings");
  const [error, setError] = useState<string | null>(null);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [gameState, setGameState] = useState<GameState | null>(null);

  const strings = STRINGS[language];

  const playerList = useMemo(() => parsePlayers(playersInput), [playersInput]);

  const persistSettings = (nextLanguage: Language, nextPlayers: string, nextImposters: number) => {
    localStorage.setItem(STORAGE_KEYS.language, nextLanguage);
    localStorage.setItem(STORAGE_KEYS.players, nextPlayers);
    localStorage.setItem(STORAGE_KEYS.imposters, String(nextImposters));
  };

  const validateSettings = (players: string[], imposters: number) => {
    if (players.length < 3) {
      return strings.errorPlayers;
    }
    if (imposters < 1 || imposters >= players.length) {
      return strings.errorImposters;
    }
    if (uniqueList(players).length !== players.length) {
      return strings.errorNames;
    }
    return null;
  };

  const startGame = () => {
    const errorMessage = validateSettings(playerList, imposterCount);
    if (errorMessage) {
      setError(errorMessage);
      return;
    }
    setError(null);
    persistSettings(language, playersInput, imposterCount);

    const word = getNextWord(language);
    const shuffled = [...playerList].sort(() => Math.random() - 0.5);
    const imposters = shuffled.slice(0, imposterCount);
    const startingPlayer = playerList[Math.floor(Math.random() * playerList.length)];

    setGameState({
      word,
      imposters,
      players: playerList,
      startingPlayer
    });
    setCurrentPlayerIndex(0);
    setIsRevealed(false);
    setPhase("reveal");
  };

  const handleNextPlayer = () => {
    if (!gameState) return;
    if (currentPlayerIndex + 1 >= gameState.players.length) {
      setPhase("starter");
      return;
    }
    setCurrentPlayerIndex((prev) => prev + 1);
    setIsRevealed(false);
  };

  const handleNewGame = () => {
    setPhase("settings");
    setError(null);
    setIsRevealed(false);
    setCurrentPlayerIndex(0);
  };

  const handleEndGame = () => {
    setPhase("summary");
  };

  const currentPlayer = gameState?.players[currentPlayerIndex];
  const isImposter = currentPlayer ? gameState?.imposters.includes(currentPlayer) : false;

  return (
    <div className="app">
      <header>
        <h1>{strings.title}</h1>
        <button type="button" className="ghost" onClick={handleNewGame}>
          {strings.newGame}
        </button>
      </header>

      {phase === "settings" && (
        <section className="panel">
          <h2>{strings.settings}</h2>
          <label>
            {strings.language}
            <select
              value={language}
              onChange={(event) => {
                const nextLanguage = event.target.value as Language;
                setLanguage(nextLanguage);
                persistSettings(nextLanguage, playersInput, imposterCount);
              }}
            >
              <option value="en">English</option>
              <option value="ru">Русский</option>
            </select>
          </label>

          <label>
            {strings.players}
            <textarea
              value={playersInput}
              onChange={(event) => {
                setPlayersInput(event.target.value);
                persistSettings(language, event.target.value, imposterCount);
              }}
              placeholder="Alex\nMaria\nJordan"
              rows={6}
            />
            <span className="helper">{strings.playersHelp}</span>
          </label>

          <label>
            {strings.imposters}
            <input
              type="number"
              min={1}
              max={Math.max(playerList.length - 1, 1)}
              value={imposterCount}
              onChange={(event) => {
                const value = Number.parseInt(event.target.value, 10);
                const nextValue = Number.isNaN(value) ? 1 : value;
                setImposterCount(nextValue);
                persistSettings(language, playersInput, nextValue);
              }}
            />
          </label>

          {error && <p className="error">{error}</p>}

          <button type="button" className="primary" onClick={startGame}>
            {strings.start}
          </button>
        </section>
      )}

      {phase === "reveal" && gameState && currentPlayer && (
        <section className="panel">
          <h2>{currentPlayer}</h2>
          <p className="helper">{strings.revealInstruction}</p>
          <div
            className={`card ${isRevealed ? "revealed" : ""}`}
            onMouseDown={() => setIsRevealed(true)}
            onMouseUp={() => setIsRevealed(false)}
            onMouseLeave={() => setIsRevealed(false)}
            onTouchStart={() => setIsRevealed(true)}
            onTouchEnd={() => setIsRevealed(false)}
          >
            <div className="card-face">
              <span>{strings.reveal}</span>
            </div>
            <div className="card-face back">
              <span className="role">
                {isImposter ? strings.imposter : `${strings.word}: ${gameState.word}`}
              </span>
            </div>
          </div>

          <button type="button" className="primary" onClick={handleNextPlayer}>
            {strings.next}
          </button>
        </section>
      )}

      {phase === "starter" && gameState && (
        <section className="panel">
          <h2>{strings.startingPlayer}</h2>
          <div className="highlight">{gameState.startingPlayer}</div>
          <div className="actions">
            <button type="button" className="primary" onClick={handleEndGame}>
              {strings.endGame}
            </button>
            <button type="button" className="ghost" onClick={handleNewGame}>
              {strings.newGame}
            </button>
          </div>
        </section>
      )}

      {phase === "summary" && gameState && (
        <section className="panel">
          <h2>{strings.summary}</h2>
          <p>
            <strong>{strings.wordUsed}:</strong> {gameState.word}
          </p>
          <p>
            <strong>{strings.impostersWere}:</strong> {gameState.imposters.join(", ")}
          </p>
          <button type="button" className="primary" onClick={handleNewGame}>
            {strings.newGame}
          </button>
        </section>
      )}
    </div>
  );
}
