import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { ArrowLeft, RotateCw, Trophy, CheckCircle } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const GamePlayPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState('ready'); // ready, playing, completed

  // Spin Wheel State
  const [spinning, setSpinning] = useState(false);

  // Memory Game State
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);

  // Bingo State
  const [bingoBoard, setBingoBoard] = useState([]);
  const [calledNumbers, setCalledNumbers] = useState([]);
  const [currentNumber, setCurrentNumber] = useState(null);
  const [bingoWin, setBingoWin] = useState(false);
  const [bingoTimeLeft, setBingoTimeLeft] = useState(150); // 2.5 minutes = 150 seconds
  const [bingoTimerActive, setBingoTimerActive] = useState(false);

  // Trivia State
  const [triviaQuestions, setTriviaQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [triviaScore, setTriviaScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);

  // Word Puzzle State
  const [wordPuzzle, setWordPuzzle] = useState({ word: '', hint: '', guessed: [], attempts: 6 });
  const [puzzleInput, setPuzzleInput] = useState('');

  // Jump Game State
  const [jumpGame, setJumpGame] = useState({
    playerY: 0,
    isJumping: false,
    obstacles: [],
    gameSpeed: 5,
    distance: 0,
    isPlaying: false
  });

  useEffect(() => {
    loadGame();
  }, [slug]);

  const loadGame = async () => {
    try {
      const res = await axios.get(`${API}/games/${slug}`);
      setGame(res.data);
      initializeGame(res.data);
    } catch (error) {
      console.error('Error loading game:', error);
      toast.error('Game not found');
      navigate('/games');
    } finally {
      setLoading(false);
    }
  };

  const initializeGame = (gameData) => {
    if (gameData.slug === 'glow-match') {
      initializeMemoryGame();
    } else if (gameData.slug === 'celestial-bingo') {
      initializeBingo();
    } else if (gameData.slug === 'glow-trivia') {
      initializeTrivia();
    } else if (gameData.slug === 'word-glow') {
      initializeWordPuzzle();
    } else if (gameData.slug === 'cosmic-jump') {
      initializeJumpGame();
    }
  };

  const initializeJumpGame = () => {
    setJumpGame({
      playerY: 0,
      isJumping: false,
      obstacles: [],
      gameSpeed: 5,
      distance: 0,
      isPlaying: false
    });
    setScore(0);
    setGameState('ready');
  };

  const startJumpGame = () => {
    setJumpGame(prev => ({ ...prev, isPlaying: true, distance: 0 }));
    setScore(0);
  };

  const handleJump = () => {
    if (!jumpGame.isJumping && jumpGame.isPlaying) {
      setJumpGame(prev => ({ ...prev, isJumping: true, playerY: 80 }));
      setTimeout(() => {
        setJumpGame(prev => ({ ...prev, isJumping: false, playerY: 0 }));
      }, 600);
    }
  };

  // Jump game loop
  useEffect(() => {
    if (game?.slug === 'cosmic-jump' && jumpGame.isPlaying) {
      const gameLoop = setInterval(() => {
        setJumpGame(prev => {
          // Move obstacles
          const newObstacles = prev.obstacles.map(obs => ({ ...obs, x: obs.x - prev.gameSpeed }))
            .filter(obs => obs.x > -50);
          
          // Add new obstacle
          if (newObstacles.length === 0 || newObstacles[newObstacles.length - 1].x < 600) {
            if (Math.random() < 0.02) {
              newObstacles.push({ x: 800, height: 40 + Math.random() * 20 });
            }
          }
          
          // Check collision
          const playerBox = { x: 100, y: prev.playerY, width: 40, height: 50 };
          for (let obs of newObstacles) {
            if (obs.x < 140 && obs.x > 60 && prev.playerY < obs.height) {
              // Collision! Game over
              const finalScore = Math.floor(prev.distance / 10);
              setScore(finalScore);
              submitScore(finalScore);
              return { ...prev, isPlaying: false };
            }
          }
          
          // Increase distance and speed
          const newDistance = prev.distance + prev.gameSpeed;
          const newSpeed = Math.min(12, 5 + Math.floor(newDistance / 1000));
          
          return {
            ...prev,
            obstacles: newObstacles,
            distance: newDistance,
            gameSpeed: newSpeed
          };
        });
      }, 50);
      
      return () => clearInterval(gameLoop);
    }
  }, [jumpGame.isPlaying, game]);

  const initializeMemoryGame = () => {
    const symbols = ['✨', '🌙', '⭐', '💜', '🌸', '🧘', '🕯️', '🦋', '✨', '🌙', '⭐', '💜', '🌸', '🧘', '🕯️', '🦋'];
    const shuffled = symbols.sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setScore(0);
    setGameState('ready');
  };

  const initializeBingo = () => {
    const board = [];
    const usedNumbers = new Set();
    
    for (let i = 0; i < 25; i++) {
      if (i === 12) {
        board.push({ number: 'FREE', marked: true });
      } else {
        let num;
        do {
          num = Math.floor(Math.random() * 75) + 1;
        } while (usedNumbers.has(num));
        usedNumbers.add(num);
        board.push({ number: num, marked: false });
      }
    }
    setBingoBoard(board);
    setCalledNumbers([]);
    setCurrentNumber(null);
    setBingoWin(false);
    setScore(0);
    setBingoTimeLeft(150);
    setBingoTimerActive(false);
    setGameState('ready');
  };

  // Bingo timer effect
  useEffect(() => {
    if (game?.slug === 'celestial-bingo' && bingoTimerActive && bingoTimeLeft > 0 && !bingoWin) {
      const timer = setTimeout(() => {
        setBingoTimeLeft(bingoTimeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (bingoTimeLeft === 0 && !bingoWin) {
      // Time's up! Game over
      toast.error('Time\'s up! Try again for better luck.');
      setGameState('completed');
      setBingoTimerActive(false);
    }
  }, [bingoTimerActive, bingoTimeLeft, bingoWin, game]);

  const initializeTrivia = () => {
    const questions = [
      {
        question: "Which ingredient is known for soothing eczema-prone skin?",
        options: ["Shea Butter", "Alcohol", "Fragrance", "Parabens"],
        correct: 0
      },
      {
        question: "What does 'hypoallergenic' mean?",
        options: ["Has fragrance", "Less likely to cause allergic reactions", "Contains vitamins", "Oil-free"],
        correct: 1
      },
      {
        question: "Which oil is excellent for sensitive skin?",
        options: ["Gasoline", "Coconut Oil", "Motor Oil", "Paint Thinner"],
        correct: 1
      },
      {
        question: "Aloe vera is known for its _____ properties?",
        options: ["Drying", "Irritating", "Soothing", "Acidic"],
        correct: 2
      },
      {
        question: "What time of day is best for a calming skincare routine?",
        options: ["Morning", "Afternoon", "Evening", "Midnight"],
        correct: 2
      }
    ];
    setTriviaQuestions(questions);
    setCurrentQuestion(0);
    setTriviaScore(0);
    setSelectedAnswer(null);
    setScore(0);
    setGameState('ready');
  };

  const initializeWordPuzzle = () => {
    const puzzles = [
      { word: 'LAVENDER', hint: 'A calming purple flower used in skincare' },
      { word: 'MOISTURE', hint: 'What dry skin needs most' },
      { word: 'SERUM', hint: 'Concentrated skincare treatment' },
      { word: 'GLOW', hint: 'Radiant healthy skin appearance' },
      { word: 'BUTTER', hint: 'Rich, creamy body moisturizer' }
    ];
    const selected = puzzles[Math.floor(Math.random() * puzzles.length)];
    setWordPuzzle({ ...selected, guessed: [], attempts: 6 });
    setPuzzleInput('');
    setScore(0);
    setGameState('ready');
  };

  // Memory Game Logic
  const handleCardClick = (index) => {
    if (flipped.length === 2 || flipped.includes(index) || matched.includes(index)) return;

    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);
    setMoves(moves + 1);

    if (newFlipped.length === 2) {
      const [first, second] = newFlipped;
      if (cards[first] === cards[second]) {
        setMatched([...matched, first, second]);
        setScore(score + 15);
        setFlipped([]);
        
        if (matched.length + 2 === cards.length) {
          const finalScore = score + 15 + Math.max(0, 100 - moves * 2);
          setTimeout(() => submitScore(finalScore), 500);
        }
      } else {
        setTimeout(() => setFlipped([]), 1000);
      }
    }
  };

  // Spin Wheel Logic
  const spinWheel = async () => {
    setSpinning(true);
    const randomScore = Math.floor(Math.random() * 100) + 20;
    
    setTimeout(() => {
      setScore(randomScore);
      setSpinning(false);
      submitScore(randomScore);
    }, 2000);
  };

  const resetSpinWheel = () => {
    setScore(0);
    setGameState('ready');
    setSpinning(false);
  };

  // Bingo Logic
  const callNumber = () => {
    // Start timer on first call
    if (!bingoTimerActive) {
      setBingoTimerActive(true);
    }
    
    const remaining = Array.from({ length: 75 }, (_, i) => i + 1).filter(n => !calledNumbers.includes(n));
    if (remaining.length === 0) return;
    
    const newNumber = remaining[Math.floor(Math.random() * remaining.length)];
    setCurrentNumber(newNumber);
    setCalledNumbers([...calledNumbers, newNumber]);
    
    // Auto-mark if on board
    const newBoard = bingoBoard.map(cell => 
      cell.number === newNumber ? { ...cell, marked: true } : cell
    );
    setBingoBoard(newBoard);
    
    checkBingo(newBoard);
  };

  const markCell = (index) => {
    if (bingoBoard[index].number === 'FREE' || !calledNumbers.includes(bingoBoard[index].number)) return;
    
    const newBoard = [...bingoBoard];
    newBoard[index].marked = !newBoard[index].marked;
    setBingoBoard(newBoard);
    checkBingo(newBoard);
  };

  const checkBingo = (board) => {
    const patterns = [
      [0,1,2,3,4], [5,6,7,8,9], [10,11,12,13,14], [15,16,17,18,19], [20,21,22,23,24],
      [0,5,10,15,20], [1,6,11,16,21], [2,7,12,17,22], [3,8,13,18,23], [4,9,14,19,24],
      [0,6,12,18,24], [4,8,12,16,20]
    ];
    
    for (let pattern of patterns) {
      if (pattern.every(i => board[i].marked)) {
        setBingoWin(true);
        const finalScore = 150 + (25 - calledNumbers.length) * 5;
        setScore(finalScore);
        submitScore(finalScore);
        return;
      }
    }
  };

  // Trivia Logic
  const handleTriviaAnswer = (answerIndex) => {
    setSelectedAnswer(answerIndex);
    const correct = triviaQuestions[currentQuestion].correct === answerIndex;
    
    if (correct) {
      setTriviaScore(triviaScore + 1);
      setScore(score + 20);
    }
    
    setTimeout(() => {
      if (currentQuestion + 1 < triviaQuestions.length) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
      } else {
        const finalScore = (triviaScore + (correct ? 1 : 0)) * 20;
        setScore(finalScore);
        submitScore(finalScore);
      }
    }, 1500);
  };

  // Word Puzzle Logic
  const guessLetter = () => {
    if (!puzzleInput || wordPuzzle.guessed.includes(puzzleInput.toUpperCase())) return;
    
    const letter = puzzleInput.toUpperCase();
    const newGuessed = [...wordPuzzle.guessed, letter];
    setWordPuzzle({ ...wordPuzzle, guessed: newGuessed });
    setPuzzleInput('');
    
    if (!wordPuzzle.word.includes(letter)) {
      const newAttempts = wordPuzzle.attempts - 1;
      setWordPuzzle({ ...wordPuzzle, guessed: newGuessed, attempts: newAttempts });
      
      if (newAttempts === 0) {
        toast.error('Out of attempts!');
        submitScore(0);
      }
    } else {
      // Check if word is complete
      const complete = wordPuzzle.word.split('').every(l => newGuessed.includes(l));
      if (complete) {
        const finalScore = 100 + (wordPuzzle.attempts * 10);
        setScore(finalScore);
        submitScore(finalScore);
      }
    }
  };

  const submitScore = async (finalScore) => {
    try {
      const res = await axios.post(`${API}/games/play`, {
        game_id: game.id,
        score: finalScore
      });
      toast.success(`You earned ${res.data.points_awarded} loyalty points!`);
      setGameState('completed');
    } catch (error) {
      toast.error('Failed to submit score');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen cosmic-gradient flex items-center justify-center bottom-nav-spacing">
        <div className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!game) return null;

  return (
    <div className="min-h-screen cosmic-gradient bottom-nav-spacing">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <button
          onClick={() => navigate('/games')}
          className="flex items-center gap-2 text-purple-300 hover:text-purple-200 mb-8 transition-colors"
          data-testid="back-to-games-btn"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Games
        </button>

        <div className="glass-card rounded-3xl p-8 md:p-12 space-y-8">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-purple-400 to-pink-400">
              <Trophy className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="game-title">
              {game.name}
            </h1>
            <p className="text-lg text-purple-200">{game.description}</p>
            {score > 0 && gameState === 'completed' && (
              <div className="inline-block px-6 py-3 rounded-full bg-purple-400/20">
                <span className="text-2xl font-bold text-purple-400" data-testid="game-score">Score: {score}</span>
              </div>
            )}
          </div>

          {/* Cosmic Wheel */}
          {game.slug === 'cosmic-wheel' && (
            <div className="flex flex-col items-center gap-8">
              <div className={`w-64 h-64 rounded-full bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 flex items-center justify-center ${
                spinning ? 'animate-spin' : ''
              }`} data-testid="spin-wheel">
                <div className="w-56 h-56 rounded-full bg-[#0F0B1E] flex items-center justify-center">
                  <span className="text-6xl font-bold text-purple-400">
                    {spinning ? '?' : score > 0 ? score : '?'}
                  </span>
                </div>
              </div>
              {gameState === 'completed' ? (
                <div className="text-center space-y-4">
                  <p className="text-xl text-purple-400">You earned {score} points!</p>
                  <Button
                    onClick={resetSpinWheel}
                    className="rounded-full border-2 border-purple-400/50 bg-transparent text-white hover:bg-purple-400/10"
                    data-testid="play-again-btn"
                  >
                    Play Again
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={spinWheel}
                  disabled={spinning}
                  className="rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 transition-all px-8 py-6 text-lg btn-glow"
                  data-testid="spin-btn"
                >
                  <RotateCw className={`w-5 h-5 mr-2 ${spinning ? 'animate-spin' : ''}`} />
                  {spinning ? 'Spinning...' : 'Spin the Wheel'}
                </Button>
              )}
            </div>
          )}

          {/* Memory Match */}
          {game.slug === 'glow-match' && (
            <div className="space-y-6">
              <div className="text-center text-purple-300">Moves: {moves} | Matched: {matched.length / 2}/8</div>
              <div className="grid grid-cols-4 gap-4" data-testid="memory-game-grid">
                {cards.map((symbol, index) => (
                  <button
                    key={index}
                    onClick={() => handleCardClick(index)}
                    disabled={matched.includes(index) || gameState === 'completed'}
                    className={`aspect-square rounded-2xl text-4xl font-bold transition-all ${
                      flipped.includes(index) || matched.includes(index)
                        ? 'bg-gradient-to-r from-purple-400 to-pink-400'
                        : 'glass-card hover:border-purple-400/50'
                    }`}
                    data-testid={`memory-card-${index}`}
                  >
                    {flipped.includes(index) || matched.includes(index) ? symbol : '?'}
                  </button>
                ))}
              </div>
              {matched.length === cards.length && (
                <div className="text-center space-y-4">
                  <p className="text-2xl font-bold text-purple-400" data-testid="game-complete-message">Perfect! You earned {score} points!</p>
                  <Button onClick={initializeMemoryGame} className="rounded-full border-2 border-purple-400/50 bg-transparent text-white hover:bg-purple-400/10" data-testid="play-again-btn">
                    Play Again
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Bingo */}
          {game.slug === 'celestial-bingo' && gameState !== 'completed' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="text-xl font-semibold text-purple-300">
                  {currentNumber && <span className="text-4xl text-pink-400">{currentNumber}</span>}
                </div>
                <div className="flex items-center gap-4">
                  <div className={`text-2xl font-bold ${
                    bingoTimeLeft < 30 ? 'text-red-400 animate-pulse' : 'text-purple-400'
                  }`}>
                    {Math.floor(bingoTimeLeft / 60)}:{(bingoTimeLeft % 60).toString().padStart(2, '0')}
                  </div>
                  <Button onClick={callNumber} disabled={bingoWin || bingoTimeLeft === 0} className="rounded-full bg-gradient-to-r from-cyan-400 to-blue-400 text-black font-semibold">
                    Call Number
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {bingoBoard.map((cell, index) => (
                  <button
                    key={index}
                    onClick={() => markCell(index)}
                    className={`aspect-square rounded-xl text-xl font-bold transition-all ${
                      cell.marked
                        ? 'bg-gradient-to-r from-green-400 to-cyan-400 text-white'
                        : 'glass-card hover:border-purple-400/50 text-purple-300'
                    }`}
                  >
                    {cell.number}
                  </button>
                ))}
              </div>
              <div className="text-sm text-purple-300 text-center">Called: {calledNumbers.join(', ')}</div>
              {bingoWin && (
                <div className="text-center space-y-4">
                  <p className="text-3xl font-bold text-green-400">BINGO! 🎉</p>
                  <p className="text-xl text-purple-400">You scored {score} points!</p>
                  <Button onClick={initializeBingo} className="rounded-full border-2 border-purple-400/50 bg-transparent text-white hover:bg-purple-400/10">
                    Play Again
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Trivia */}
          {game.slug === 'glow-trivia' && triviaQuestions.length > 0 && (
            <div className="space-y-6">
              {currentQuestion < triviaQuestions.length ? (
                <>
                  <div className="text-center">
                    <span className="text-sm text-purple-300">Question {currentQuestion + 1} of {triviaQuestions.length}</span>
                    <h3 className="text-2xl font-semibold mt-4 mb-6">{triviaQuestions[currentQuestion].question}</h3>
                  </div>
                  <div className="space-y-3">
                    {triviaQuestions[currentQuestion].options.map((option, index) => {
                      const isCorrect = triviaQuestions[currentQuestion].correct === index;
                      const isSelected = selectedAnswer === index;
                      return (
                        <button
                          key={index}
                          onClick={() => handleTriviaAnswer(index)}
                          disabled={selectedAnswer !== null}
                          className={`w-full p-4 rounded-xl text-left transition-all ${
                            selectedAnswer === null
                              ? 'glass-card hover:border-purple-400/50'
                              : isSelected
                              ? isCorrect
                                ? 'bg-green-400/20 border-green-400'
                                : 'bg-red-400/20 border-red-400'
                              : isCorrect
                              ? 'bg-green-400/20 border-green-400'
                              : 'glass-card opacity-50'
                          }`}
                        >
                          {option}
                          {selectedAnswer !== null && isCorrect && <CheckCircle className="inline ml-2 w-5 h-5 text-green-400" />}
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="text-center space-y-4">
                  <p className="text-3xl font-bold text-purple-400">Quiz Complete!</p>
                  <p className="text-xl">You scored {triviaScore} out of {triviaQuestions.length}</p>
                  <p className="text-lg text-purple-300">Earned {score} points!</p>
                  <Button onClick={initializeTrivia} className="rounded-full border-2 border-purple-400/50 bg-transparent text-white hover:bg-purple-400/10">
                    Play Again
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Word Puzzle */}
          {game.slug === 'word-glow' && (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-sm text-purple-300 mb-4">Hint: {wordPuzzle.hint}</p>
                <p className="text-sm text-red-400 mb-4">Attempts left: {wordPuzzle.attempts}</p>
                <div className="text-5xl font-bold tracking-widest mb-6">
                  {wordPuzzle.word.split('').map((letter, i) => (
                    <span key={i} className={wordPuzzle.guessed.includes(letter) ? 'text-purple-400' : 'text-gray-600'}>
                      {wordPuzzle.guessed.includes(letter) ? letter : '_'}
                    </span>
                  ))}
                </div>
              </div>
              {gameState !== 'completed' && (
                <div className="flex gap-3">
                  <input
                    type="text"
                    maxLength={1}
                    value={puzzleInput}
                    onChange={(e) => setPuzzleInput(e.target.value.toUpperCase())}
                    onKeyPress={(e) => e.key === 'Enter' && guessLetter()}
                    className="flex-1 bg-white/5 border border-white/10 text-white text-center text-2xl rounded-xl p-4"
                    placeholder="?"
                  />
                  <Button onClick={guessLetter} className="rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold px-8">
                    Guess
                  </Button>
                </div>
              )}
              <div className="text-center text-sm text-purple-300">
                Guessed: {wordPuzzle.guessed.join(', ')}
              </div>
              {gameState === 'completed' && (
                <div className="text-center space-y-4">
                  <p className="text-2xl font-bold text-purple-400">You earned {score} points!</p>
                  <Button onClick={initializeWordPuzzle} className="rounded-full border-2 border-purple-400/50 bg-transparent text-white hover:bg-purple-400/10">
                    Play Again
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Cosmic Jump Game */}
          {game.slug === 'cosmic-jump' && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <p className="text-2xl font-bold text-purple-400">Distance: {Math.floor(jumpGame.distance / 10)}m</p>
                <p className="text-sm text-purple-300">Press SPACE or click to jump!</p>
              </div>
              
              {/* Game Canvas */}
              <div 
                className="relative w-full h-64 bg-gradient-to-b from-purple-900/30 to-black rounded-xl border border-purple-400/30 overflow-hidden cursor-pointer"
                onClick={handleJump}
                onKeyDown={(e) => e.key === ' ' && handleJump()}
                tabIndex={0}
              >
                {/* Ground */}
                <div className="absolute bottom-0 left-0 right-0 h-2 bg-purple-400/50"></div>
                
                {/* Player */}
                <div 
                  className="absolute bottom-0 left-24 w-10 h-12 bg-gradient-to-r from-pink-400 to-purple-400 rounded transition-all duration-300"
                  style={{ transform: `translateY(-${jumpGame.playerY}px)` }}
                >
                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-6 h-6 bg-purple-300 rounded-full"></div>
                </div>
                
                {/* Obstacles */}
                {jumpGame.obstacles.map((obs, i) => (
                  <div
                    key={i}
                    className="absolute bottom-0 bg-gradient-to-t from-cyan-600 to-cyan-400 rounded-t"
                    style={{
                      left: `${obs.x}px`,
                      width: '30px',
                      height: `${obs.height}px`
                    }}
                  ></div>
                ))}
                
                {/* Start/Game Over Overlay */}
                {!jumpGame.isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="text-center space-y-4">
                      {score > 0 ? (
                        <>
                          <p className="text-3xl font-bold text-purple-400">Game Over!</p>
                          <p className="text-xl text-purple-300">Distance: {Math.floor(jumpGame.distance / 10)}m</p>
                          <p className="text-lg text-purple-300">Earned {score} points!</p>
                        </>
                      ) : (
                        <p className="text-2xl font-semibold text-purple-300">Ready to Jump?</p>
                      )}
                      <Button 
                        onClick={startJumpGame} 
                        className="rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 px-8 py-4"
                      >
                        {score > 0 ? 'Play Again' : 'Start Game'}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="text-center text-sm text-purple-300">
                <p>Tip: Time your jumps to avoid the cosmic obstacles!</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GamePlayPage;
