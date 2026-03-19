import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// Disk colors gradient - vibrant and distinct
const DISK_COLORS = [
  'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', // Red
  'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', // Orange
  'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)', // Yellow
  'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)', // Green
  'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', // Cyan
  'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', // Blue
  'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)', // Purple
  'linear-gradient(135deg, #ec4899 0%, #db2777 100%)', // Pink
]

// Tower of Hanoi solving algorithm - generates all moves
function generateMoves(n, source, auxiliary, target) {
  const moves = []
  
  function hanoi(n, source, auxiliary, target) {
    if (n === 1) {
      moves.push({ disk: 1, from: source, to: target })
      return
    }
    hanoi(n - 1, source, target, auxiliary)
    moves.push({ disk: n, from: source, to: target })
    hanoi(n - 1, auxiliary, source, target)
  }
  
  hanoi(n, source, auxiliary, target)
  return moves
}

// Control Panel Component
function ControlPanel({ diskCount, setDiskCount, onStart, onReset, isAnimating, isCompleted }) {
  return (
    <div className="bg-white rounded-2xl shadow-soft p-6 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="text-gray-700 font-medium min-w-[100px]">
            Disk Count: <span className="text-primary-600 font-bold">{diskCount}</span>
          </span>
          <input
            type="range"
            min="3"
            max="8"
            value={diskCount}
            onChange={(e) => setDiskCount(parseInt(e.target.value))}
            disabled={isAnimating}
            className="w-48 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <span className="text-gray-400 text-sm">{diskCount}</span>
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={onStart}
            disabled={isAnimating || isCompleted}
            className="px-6 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-medium rounded-lg
                       hover:from-primary-600 hover:to-primary-700 transition-all duration-200 shadow-md
                       disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-primary-500 disabled:hover:to-primary-600"
          >
            Start
          </button>
          <button
            onClick={onReset}
            className="px-6 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-lg
                       hover:bg-gray-200 transition-all duration-200 border border-gray-200"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  )
}

// Single Disk Component with Framer Motion
function Disk({ diskNumber, totalDisks, rodPosition, diskIndex, isMoving }) {
  const baseWidth = 50
  const widthIncrement = 20
  const diskWidth = baseWidth + (totalDisks - diskNumber) * widthIncrement
  const diskHeight = 24
  
  // Bottom of rods is at ~320px from top, stack disks upward from there
  const bottomY = 320
  const diskY = bottomY - (diskIndex + 1) * (diskHeight + 3)
  
  return (
    <motion.div
      initial={false}
      animate={{ 
        left: rodPosition - diskWidth / 2,
        top: diskY,
      }}
      transition={{
        type: "spring",
        stiffness: 200,
        damping: 20,
        mass: 0.8
      }}
      style={{
        width: diskWidth,
        height: diskHeight,
        background: DISK_COLORS[diskNumber - 1],
        position: 'absolute',
        borderRadius: '6px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        zIndex: isMoving ? 100 : totalDisks - diskNumber + 1,
      }}
      className="flex items-center justify-center"
    >
      <span className="text-white font-bold text-sm drop-shadow-sm">{diskNumber}</span>
    </motion.div>
  )
}

// Rod Component
function Rod({ label, x }) {
  return (
    <div className="absolute flex flex-col items-center" style={{ left: x, top: 100, transform: 'translateX(-50%)' }}>
      {/* Rod pole */}
      <div className="w-3 h-[220px] bg-gradient-to-b from-gray-500 to-gray-700 rounded-t-full shadow-md" />
      {/* Rod base */}
      <div className="w-40 h-4 bg-gradient-to-r from-gray-700 via-gray-600 to-gray-700 rounded-lg shadow-md" />
      {/* Label */}
      <div className="text-center mt-2 text-gray-600 font-semibold text-lg">{label}</div>
    </div>
  )
}

// Visualization Area Component
function VisualizationArea({ rods, totalDisks, movingDisk }) {
  const rodPositions = [150, 300, 450]  // Centered positions for 3 rods
  const rodLabels = ['A', 'B', 'C']
  
  return (
    <div className="bg-white rounded-2xl shadow-soft p-6 h-[420px] relative overflow-hidden">
      <h2 className="text-2xl font-bold text-gray-800 text-center mb-4">Tower of Hanoi</h2>
      
     
      {/* Rods */}
      {rodLabels.map((label, index) => (
        <Rod key={label} label={label} x={rodPositions[index]} />
      ))}
      
      {/* Disks */}
      <AnimatePresence>
        {rods.map((rod, rodIndex) =>
          rod.map((diskNumber, diskIndex) => (
            <Disk
              key={`disk-${diskNumber}`}
              diskNumber={diskNumber}
              totalDisks={totalDisks}
              rodPosition={rodPositions[rodIndex]}
              diskIndex={diskIndex}
              isMoving={movingDisk === diskNumber}
            />
          ))
        )}
      </AnimatePresence>
    </div>
  )
}

// Tab Button Component
function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-sm font-medium transition-all duration-200 border-b-2 ${
        active
          ? 'text-primary-600 border-primary-600'
          : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
      }`}
    >
      {children}
    </button>
  )
}

// Information Panel Component
function InformationPanel({ activeTab, setActiveTab }) {
  return (
    <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-4">
        <h3 className="text-white font-semibold text-lg">Stack Information</h3>
      </div>
      
      {/* Tabs */}
      <div className="flex border-b border-gray-200 px-4">
        <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')}>
          Overview
        </TabButton>
        <TabButton active={activeTab === 'algorithm'} onClick={() => setActiveTab('algorithm')}>
          Algorithm
        </TabButton>
        <TabButton active={activeTab === 'applications'} onClick={() => setActiveTab('applications')}>
          Applications
        </TabButton>
      </div>
      
      {/* Tab Content */}
      <div className="p-6 h-[280px] overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <h4 className="font-semibold text-gray-800 mb-3">What is Tower of Hanoi?</h4>
              <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                A Tower of Hanoi is a recursive puzzle where disks'same moved between three rods.
              </p>
              <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
                <li>Only one disk can be moved at a time</li>
                <li>A larger disk cannot sit on a smaller disk</li>
                <li>Use the auxiliary rod to solve the puzzle</li>
              </ol>
              
              {/* Mini Illustration */}
              <div className="mt-6 flex justify-center gap-8">
                <div className="text-center">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-12 bg-gray-400 rounded-t" />
                    <div className="w-16 h-2 bg-gray-400 rounded" />
                  </div>
                  <span className="text-xs text-gray-500 mt-1 block">A</span>
                </div>
                <div className="text-center">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-12 bg-gray-400 rounded-t" />
                    <div className="w-16 h-2 bg-gray-400 rounded" />
                  </div>
                  <span className="text-xs text-gray-500 mt-1 block">B</span>
                </div>
                <div className="text-center">
                  <div className="flex flex-col items-center">
                    <div className="w-6 h-2 bg-red-400 rounded mb-0.5" />
                    <div className="w-10 h-2 bg-yellow-400 rounded mb-0.5" />
                    <div className="w-2 h-6 bg-gray-400 rounded-t" />
                    <div className="w-16 h-2 bg-gray-400 rounded" />
                  </div>
                  <span className="text-xs text-gray-500 mt-1 block">C</span>
                </div>
              </div>
              
              <div className="mt-4 text-sm text-gray-600">
                <p className="font-medium mb-2">Rules:</p>
                <ol className="list-decimal list-inside space-y-1 ml-2">
                  <li>Only one disk can be moved at a time</li>
                  <li>A larger disk cannot sit on a smaller disk</li>
                  <li>Use the auxiliary rod to solve the puzzle</li>
                </ol>
              </div>
            </motion.div>
          )}
          
          {activeTab === 'algorithm' && (
            <motion.div
              key="algorithm"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <h4 className="font-semibold text-gray-800 mb-3">Recursive Algorithm</h4>
              <div className="bg-gray-50 rounded-lg p-4 font-mono text-xs overflow-x-auto">
                <pre className="text-gray-700">
{`function hanoi(n, source, aux, target) {
  if (n === 1) {
    move(disk 1, source → target)
    return
  }
  
  // Move n-1 disks to auxiliary
  hanoi(n - 1, source, target, aux)
  
  // Move largest disk to target
  move(disk n, source → target)
  
  // Move n-1 disks from aux to target
  hanoi(n - 1, aux, source, target)
}`}
                </pre>
              </div>
              
              <div className="mt-4 text-sm text-gray-600">
                <p className="font-medium mb-2">Time Complexity:</p>
                <p className="ml-2">O(2ⁿ) - The minimum number of moves required is 2ⁿ - 1</p>
                
                <p className="font-medium mt-3 mb-2">Space Complexity:</p>
                <p className="ml-2">O(n) - Due to recursive call stack depth</p>
              </div>
            </motion.div>
          )}
          
          {activeTab === 'applications' && (
            <motion.div
              key="applications"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <h4 className="font-semibold text-gray-800 mb-3">Real-World Applications</h4>
              <ul className="space-y-3 text-sm text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-primary-500 mt-1">•</span>
                  <div>
                    <strong className="text-gray-700">Recursion Understanding:</strong>
                    <p className="mt-1">Tower of Hanoi is one of the best examples to understand how recursion works and how to break down complex problems into smaller subproblems.</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary-500 mt-1">•</span>
                  <div>
                    <strong className="text-gray-700">Stack Data Structure:</strong>
                    <p className="mt-1">Each rod acts as a stack (LIFO - Last In First Out). This demonstrates stack operations like push and pop.</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary-500 mt-1">•</span>
                  <div>
                    <strong className="text-gray-700">Backup Rotation:</strong>
                    <p className="mt-1">Used in backup rotation schemes where multiple copies of backups need to be managed efficiently.</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary-500 mt-1">•</span>
                  <div>
                    <strong className="text-gray-700">Gray Code:</strong>
                    <p className="mt-1">The sequence of moves corresponds to Gray code binary numeral system used in digital communications.</p>
                  </div>
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// Operation Logs Component
function OperationLogs({ logs }) {
  const logsEndRef = useRef(null)
  
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])
  
  return (
    <div className="bg-white rounded-2xl shadow-soft overflow-hidden mt-4">
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-3">
        <h3 className="text-white font-semibold">Operation Logs</h3>
      </div>
      <div className="h-32 overflow-y-auto p-4">
        {logs.length === 0 ? (
          <p className="text-gray-400 text-sm italic text-center py-4">No operations performed yet.</p>
        ) : (
          <ul className="space-y-2">
            {logs.map((log, index) => (
              <motion.li
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="text-sm text-gray-700 flex items-center gap-2"
              >
                <span className="w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs font-medium">
                  {index + 1}
                </span>
                <span>Move disk <strong className="text-primary-600">{log.disk}</strong> from <strong>{log.from}</strong> → <strong>{log.to}</strong></span>
              </motion.li>
            ))}
            <div ref={logsEndRef} />
          </ul>
        )}
      </div>
    </div>
  )
}

// Status Bar Component
function StatusBar({ movesCount, diskCount, isCompleted }) {
  return (
    <div className="bg-white rounded-2xl shadow-soft p-4 mt-6">
      <div className="flex justify-around text-center">
        <div>
          <p className="text-gray-500 text-sm">Moves:</p>
          <p className="text-2xl font-bold text-primary-600">{movesCount}</p>
        </div>
        <div className="border-l border-gray-200" />
        <div>
          <p className="text-gray-500 text-sm">Disks:</p>
          <p className="text-2xl font-bold text-gray-700">{diskCount}</p>
        </div>
        <div className="border-l border-gray-200" />
        <div>
          <p className="text-gray-500 text-sm">Completed:</p>
          <p className={`text-2xl font-bold ${isCompleted ? 'text-green-500' : 'text-gray-400'}`}>
            {isCompleted ? 'Yes' : 'No'}
          </p>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// Try It Yourself – Interactive Mode
// ─────────────────────────────────────────────

function ErrorPopup({ message, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 2500)
    return () => clearTimeout(t)
  }, [onClose])

  return (
    <motion.div
      initial={{ opacity: 0, y: -40, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -40, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className="fixed top-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3
                 bg-red-600 text-white px-6 py-4 rounded-2xl shadow-2xl border border-red-400"
    >
      <span className="text-2xl">⚠️</span>
      <div>
        <p className="font-bold text-base">Invalid Move!</p>
        <p className="text-sm opacity-90">{message}</p>
      </div>
      <button onClick={onClose} className="ml-4 text-white/70 hover:text-white text-lg font-bold">✕</button>
    </motion.div>
  )
}

function SuccessBanner({ moves }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    >
      <div className="bg-white rounded-3xl shadow-2xl p-10 text-center max-w-sm mx-4">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Puzzle Solved!</h2>
        <p className="text-gray-500 mb-1">You completed it in</p>
        <p className="text-4xl font-bold text-indigo-600">{moves} moves</p>
      </div>
    </motion.div>
  )
}

// Quiz Questions Data
const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the minimum number of moves required to solve Tower of Hanoi with 3 disks?",
    options: ["5 moves", "7 moves", "9 moves"],
    correctAnswer: 1,
  },
  {
    id: 2,
    question: "What is the formula to calculate the minimum number of moves for n disks?",
    options: ["2n - 1", "2^n - 1", "n^2 - 1"],
    correctAnswer: 1,
  },
  {
    id: 3,
    question: "In Tower of Hanoi, which rule must be followed?",
    options: [
      "A larger disk can be placed on a smaller disk",
      "A smaller disk can be placed on a larger disk",
      "Only one disk can be on each rod"
    ],
    correctAnswer: 1,
  },
  {
    id: 4,
    question: "Tower of Hanoi is an example of which algorithmic technique?",
    options: ["Dynamic Programming", "Recursion", "Greedy Algorithm"],
    correctAnswer: 1,
  },
  {
    id: 5,
    question: "How many moves are needed to solve Tower of Hanoi with 4 disks?",
    options: ["12 moves", "15 moves", "16 moves"],
    correctAnswer: 1,
  },
]

// Quiz Component
function QuizView({ onClose }) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [showFeedback, setShowFeedback] = useState(null) // 'correct' or 'wrong'
  const [quizCompleted, setQuizCompleted] = useState(false)
  const [score, setScore] = useState(0)

  const handleOptionClick = (optionIndex) => {
    if (selectedAnswers[currentQuestion] !== undefined) return // Already answered
    
    const isCorrect = optionIndex === QUIZ_QUESTIONS[currentQuestion].correctAnswer
    
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestion]: optionIndex
    }))
    
    if (isCorrect) {
      setScore(prev => prev + 1)
      setShowFeedback('correct')
    } else {
      setShowFeedback('wrong')
    }
    
    // Auto-hide feedback after 1.5 seconds
    setTimeout(() => {
      setShowFeedback(null)
    }, 1500)
  }

  const handleNext = () => {
    if (currentQuestion < QUIZ_QUESTIONS.length - 1) {
      setCurrentQuestion(prev => prev + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1)
    }
  }

  const handleSubmit = () => {
    setQuizCompleted(true)
  }

  const allQuestionsAnswered = Object.keys(selectedAnswers).length === QUIZ_QUESTIONS.length

  if (quizCompleted) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-3xl shadow-2xl p-10 text-center max-w-md mx-4"
        >
          <div className="text-6xl mb-4">🏆</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Quiz Completed!</h2>
          <p className="text-gray-500 mb-4">Your Score</p>
          <p className="text-5xl font-bold text-indigo-600 mb-2">{score}/{QUIZ_QUESTIONS.length}</p>
          <p className="text-gray-500 mb-6">
            {score === QUIZ_QUESTIONS.length 
              ? "Perfect! You're a Tower of Hanoi expert! 🎉" 
              : score >= 3 
                ? "Great job! Keep learning! 👍" 
                : "Keep practicing! You'll get better! 💪"}
          </p>
          <button
            onClick={onClose}
            className="px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-xl
                       hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 shadow-md"
          >
            Close Quiz
          </button>
        </motion.div>
      </motion.div>
    )
  }

  const question = QUIZ_QUESTIONS[currentQuestion]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl shadow-2xl p-8 max-w-lg w-full mx-4 relative"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
        >
          ✕
        </button>

        {/* Progress indicator */}
        <div className="flex justify-center gap-2 mb-6">
          {QUIZ_QUESTIONS.map((_, idx) => (
            <div
              key={idx}
              className={`w-3 h-3 rounded-full transition-colors ${
                idx === currentQuestion 
                  ? 'bg-indigo-600' 
                  : selectedAnswers[idx] !== undefined 
                    ? 'bg-indigo-300' 
                    : 'bg-gray-200'
              }`}
            />
          ))}
        </div>

        {/* Question number */}
        <p className="text-sm text-indigo-600 font-semibold mb-2">
          Question {currentQuestion + 1} of {QUIZ_QUESTIONS.length}
        </p>

        {/* Question */}
        <h3 className="text-xl font-bold text-gray-800 mb-6">{question.question}</h3>

        {/* Options */}
        <div className="space-y-3 mb-6">
          {question.options.map((option, idx) => {
            const isSelected = selectedAnswers[currentQuestion] === idx
            const isCorrectAnswer = idx === question.correctAnswer
            const hasAnswered = selectedAnswers[currentQuestion] !== undefined

            let buttonStyle = "bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700"
            
            if (hasAnswered) {
              if (isCorrectAnswer) {
                buttonStyle = "bg-green-50 border-green-500 text-green-700"
              } else if (isSelected && !isCorrectAnswer) {
                buttonStyle = "bg-red-50 border-red-500 text-red-700"
              } else {
                buttonStyle = "bg-gray-50 border-gray-200 text-gray-400"
              }
            }

            return (
              <button
                key={idx}
                onClick={() => handleOptionClick(idx)}
                disabled={hasAnswered}
                className={`w-full p-4 rounded-xl border-2 text-left font-medium transition-all duration-200 ${buttonStyle} ${
                  !hasAnswered ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${
                    hasAnswered && isCorrectAnswer 
                      ? 'bg-green-500 text-white' 
                      : hasAnswered && isSelected && !isCorrectAnswer
                        ? 'bg-red-500 text-white'
                        : 'bg-gray-200 text-gray-600'
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  {option}
                </span>
              </button>
            )
          })}
        </div>

        {/* Feedback popup */}
        <AnimatePresence>
          {showFeedback && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 px-6 py-4 rounded-2xl shadow-2xl ${
                showFeedback === 'correct' ? 'bg-green-500' : 'bg-red-500'
              } text-white font-bold text-lg`}
            >
              {showFeedback === 'correct' ? '✓ Correct Answer!' : '✗ Wrong Answer!'}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation buttons */}
        <div className="flex justify-between items-center">
          <button
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="px-5 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-xl
                       hover:bg-gray-200 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← Previous
          </button>

          {currentQuestion === QUIZ_QUESTIONS.length - 1 ? (
            <button
              onClick={handleSubmit}
              disabled={!allQuestionsAnswered}
              className="px-6 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-xl
                         hover:from-green-600 hover:to-emerald-700 transition-all duration-200 shadow-md
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Submit Quiz
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium rounded-xl
                         hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 shadow-md"
            >
              Next →
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

// Flashcard Data
const FLASHCARDS_DATA = [
  {
    id: 1,
    title: "What is Tower of Hanoi?",
    content: "Tower of Hanoi is a classic mathematical puzzle invented by French mathematician Édouard Lucas in 1883. It consists of 3 rods and n disks of different sizes that can slide onto any rod."
  },
  {
    id: 2,
    title: "The Rules",
    content: "1. Only one disk can be moved at a time.\n2. Each move consists of taking the upper disk from a stack and placing it on top of another stack.\n3. No larger disk may be placed on top of a smaller disk."
  },
  {
    id: 3,
    title: "Minimum Moves Formula",
    content: "The minimum number of moves required to solve Tower of Hanoi is:\n\n2ⁿ - 1\n\nWhere n is the number of disks.\n\nExample: 3 disks = 2³ - 1 = 7 moves"
  },
  {
    id: 4,
    title: "Time Complexity",
    content: "Time Complexity: O(2ⁿ)\n\nThe algorithm has exponential time complexity because each disk doubles the number of moves needed. This makes it impractical for large n values."
  },
  {
    id: 5,
    title: "Space Complexity",
    content: "Space Complexity: O(n)\n\nThe recursive solution uses O(n) space on the call stack, where n is the number of disks. This is due to the maximum depth of recursion."
  },
  {
    id: 6,
    title: "Recursive Algorithm",
    content: "function hanoi(n, source, aux, target):\n  if n == 1:\n    move disk from source to target\n    return\n  hanoi(n-1, source, target, aux)\n  move disk n from source to target\n  hanoi(n-1, aux, source, target)"
  },
  {
    id: 7,
    title: "Base Case",
    content: "The base case occurs when n = 1.\n\nWhen there's only one disk, simply move it directly from the source rod to the target rod. This is the simplest subproblem."
  },
  {
    id: 8,
    title: "Recursive Case",
    content: "For n > 1 disks:\n\n1. Move (n-1) disks from Source to Auxiliary\n2. Move the largest disk from Source to Target\n3. Move (n-1) disks from Auxiliary to Target"
  },
  {
    id: 9,
    title: "Real-World Applications",
    content: "• Backup rotation schemes\n• Data migration strategies\n• Understanding recursion in CS\n• Mathematical puzzle solving\n• Algorithm complexity analysis\n• Teaching divide & conquer"
  },
  {
    id: 10,
    title: "The Legend",
    content: "According to legend, monks in a temple must move 64 golden disks. At one move per second, it would take 2⁶⁴ - 1 seconds ≈ 585 billion years! The universe would end before completion."
  }
]

// Single Flashcard Component
function Flashcard({ card, isFlipped, onFlip }) {
  return (
    <div 
      className="perspective-1000 cursor-pointer"
      style={{ perspective: '1000px' }}
      onClick={onFlip}
    >
      <motion.div
        className="relative w-full h-48 rounded-2xl"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
      >
        {/* Back of card (shown first) */}
        <div 
          className="absolute inset-0 w-full h-full rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="text-center text-white p-4">
            <div className="text-4xl mb-2">🃏</div>
            <p className="font-semibold">Click to Reveal</p>
            <p className="text-sm text-violet-200 mt-1">Card #{card.id}</p>
          </div>
        </div>
        
        {/* Front of card (content) */}
        <div 
          className="absolute inset-0 w-full h-full rounded-2xl bg-white shadow-lg p-4 overflow-auto"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <h3 className="text-lg font-bold text-violet-700 mb-2 border-b border-violet-100 pb-2">
            {card.title}
          </h3>
          <p className="text-gray-700 text-sm whitespace-pre-line leading-relaxed">
            {card.content}
          </p>
        </div>
      </motion.div>
    </div>
  )
}

// Flashcards View Component
function FlashcardsView({ onClose }) {
  const [flippedCards, setFlippedCards] = useState({})

  const handleFlip = (cardId) => {
    setFlippedCards(prev => ({
      ...prev,
      [cardId]: !prev[cardId]
    }))
  }

  const flippedCount = Object.values(flippedCards).filter(Boolean).length

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-100 overflow-auto"
    >
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <button 
            onClick={onClose}
            className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 font-medium rounded-xl
                       hover:bg-gray-100 transition-all shadow-sm border border-gray-200"
          >
            ← Back
          </button>
          <div className="text-center">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-purple-700 bg-clip-text text-transparent">
              📚 Explore Tower of Hanoi
            </h1>
            <p className="text-gray-500 mt-1 text-sm">Click on cards to flip and learn!</p>
          </div>
          <div className="px-4 py-2 bg-white rounded-xl shadow-sm border border-gray-200">
            <span className="text-gray-600">Flipped: </span>
            <span className="font-bold text-violet-600">{flippedCount}/{FLASHCARDS_DATA.length}</span>
          </div>
        </header>

        {/* Flashcards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {FLASHCARDS_DATA.map(card => (
            <Flashcard
              key={card.id}
              card={card}
              isFlipped={flippedCards[card.id] || false}
              onFlip={() => handleFlip(card.id)}
            />
          ))}
        </div>

        {/* Flip All Button */}
        <div className="mt-8 text-center">
          <button
            onClick={() => {
              const allFlipped = flippedCount === FLASHCARDS_DATA.length
              const newState = {}
              FLASHCARDS_DATA.forEach(card => {
                newState[card.id] = !allFlipped
              })
              setFlippedCards(newState)
            }}
            className="px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold rounded-xl
                       hover:from-violet-600 hover:to-purple-700 transition-all shadow-md"
          >
            {flippedCount === FLASHCARDS_DATA.length ? '🔄 Reset All Cards' : '👀 Reveal All Cards'}
          </button>
        </div>
      </div>
    </motion.div>
  )
}

function TryItYourselfView({ diskCount, onBack }) {
  const [rods, setRods] = useState(() => {
    const initial = Array.from({ length: diskCount }, (_, i) => i + 1)
    return [initial, [], []]
  })
  const [error, setError] = useState(null)
  const [moves, setMoves] = useState(0)
  const [logs, setLogs] = useState([])
  const [solved, setSolved] = useState(false)
  const [dragOverRod, setDragOverRod] = useState(null)
  const [showQuiz, setShowQuiz] = useState(false)
  const [showFlashcards, setShowFlashcards] = useState(false)
  const dragFromRod = useRef(null)
  const logsEndRef = useRef(null)
  const rodLabels = ['A', 'B', 'C']

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  const showError = (msg) => {
    setError(null)
    setTimeout(() => setError(msg), 10)
  }

  const dragDiskRef = useRef(null) // Store which disk is being dragged

  const handleDragStart = (e, rodIndex, diskNumber) => {
    if (solved || rods[rodIndex].length === 0) { e.preventDefault(); return }
    dragFromRod.current = rodIndex
    dragDiskRef.current = diskNumber
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(rodIndex))
  }

  const handleDragOver = (e, rodIndex) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverRod(rodIndex)
  }

  const handleDragLeave = (e) => {
    // Only clear if leaving the rod container (not just a child)
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragOverRod(null)
    }
  }

  const handleDrop = (e, toRodIndex) => {
    e.preventDefault()
    setDragOverRod(null)
    const fromRodIndex = dragFromRod.current
    const diskToMove = dragDiskRef.current
    if (fromRodIndex === null || diskToMove === null || fromRodIndex === toRodIndex) { 
      dragFromRod.current = null
      dragDiskRef.current = null
      return 
    }

    const topOfTarget = rods[toRodIndex][0]

    if (rods[toRodIndex].length > 0 && diskToMove > topOfTarget) {
      showError(`Can't place disk ${diskToMove} on disk ${topOfTarget} — larger disks can't go on smaller ones!`)
      dragFromRod.current = null
      dragDiskRef.current = null
      return
    }

    const newRods = rods.map(r => [...r])
    // Remove the specific disk from source rod
    const diskIndex = newRods[fromRodIndex].indexOf(diskToMove)
    if (diskIndex !== -1) {
      newRods[fromRodIndex].splice(diskIndex, 1)
    }
    // Add disk to top of target rod
    newRods[toRodIndex].unshift(diskToMove)
    setRods(newRods)
    setMoves(m => m + 1)
    setLogs(l => [...l, { disk: diskToMove, from: rodLabels[fromRodIndex], to: rodLabels[toRodIndex] }])
    dragFromRod.current = null
    dragDiskRef.current = null

    if (newRods[2].length === diskCount) setSolved(true)
  }

  const handleDragEnd = () => { dragFromRod.current = null; dragDiskRef.current = null; setDragOverRod(null) }

  const handleReset = () => {
    setRods([Array.from({ length: diskCount }, (_, i) => i + 1), [], []])
    setError(null); setMoves(0); setLogs([]); setSolved(false)
    setDragOverRod(null); dragFromRod.current = null; dragDiskRef.current = null
  }

  const DISK_H = 28
  const DISK_GAP = 3
  const BASE_W = 44
  const STEP_W = 18

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-100 p-6">
      <AnimatePresence>
        {error && <ErrorPopup key={error} message={error} onClose={() => setError(null)} />}
      </AnimatePresence>
      <AnimatePresence>
        {solved && <SuccessBanner moves={moves} />}
      </AnimatePresence>
      <AnimatePresence>
        {showQuiz && <QuizView onClose={() => setShowQuiz(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {showFlashcards && <FlashcardsView onClose={() => setShowFlashcards(false)} />}
      </AnimatePresence>

      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <header className="relative flex items-center justify-center mb-6">
          <button onClick={onBack}
            className="absolute left-0 flex items-center gap-2 px-4 py-2 bg-white text-gray-700 font-medium rounded-xl
                       hover:bg-gray-100 transition-all shadow-sm border border-gray-200">
            ← Back
          </button>
          <div className="text-center">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-purple-700 bg-clip-text text-transparent">
              Try it Yourself
            </h1>
            <p className="text-gray-500 mt-1 text-sm">🖱️ Drag a disk and drop it onto any rod</p>
          </div>
          <div className="absolute right-0 flex gap-2">
            <button onClick={() => setShowFlashcards(true)}
              className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-medium rounded-xl
                         hover:from-emerald-600 hover:to-teal-600 transition-all shadow-md">
              📚 Explore More
            </button>
            <button onClick={() => setShowQuiz(true)}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium rounded-xl
                         hover:from-amber-600 hover:to-orange-600 transition-all shadow-md">
              📝 Take A Quiz
            </button>
            <button onClick={handleReset}
              className="px-4 py-2 bg-white text-gray-700 font-medium rounded-xl
                         hover:bg-gray-100 transition-all shadow-sm border border-gray-200">
              Reset
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Tower */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6" style={{ userSelect: 'none' }}>
              {/* Three rod columns */}
              <div className="flex justify-around items-end" style={{ height: 340 }}>
                {rodLabels.map((label, rodIndex) => {
                  const rod = rods[rodIndex]
                  const isOver = dragOverRod === rodIndex
                  return (
                    <div
                      key={label}
                      onDragOver={(e) => handleDragOver(e, rodIndex)}
                      onDragLeave={(e) => handleDragLeave(e)}
                      onDrop={(e) => handleDrop(e, rodIndex)}
                      style={{
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        width: 160,
                        height: '100%',
                        borderRadius: 12,
                        padding: '8px 0',
                        transition: 'background 0.15s, box-shadow 0.15s',
                        background: isOver ? 'rgba(139,92,246,0.08)' : 'transparent',
                        boxShadow: isOver ? 'inset 0 0 0 2px #8b5cf6' : 'none',
                      }}
                    >
                      {/* Rod pole */}
                      <div style={{
                        position: 'absolute',
                        bottom: 32,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 12,
                        height: 220,
                        background: 'linear-gradient(to bottom, #6b7280, #374151)',
                        borderRadius: '6px 6px 0 0',
                        zIndex: 0,
                      }} />

                      {/* Disks stacked from bottom — rendered bottom→top (reversed array) */}
                      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', zIndex: 1, marginBottom: 32 }}>
                        {rod.slice().reverse().map((diskNumber, revIdx) => {
                          const originalIdx = rod.length - 1 - revIdx  // 0 = top
                          const isTop = originalIdx === 0
                          const w = BASE_W + (diskCount - diskNumber) * STEP_W
                          return (
                            <div
                              key={diskNumber}
                              draggable={!solved}
                              onDragStart={(e) => handleDragStart(e, rodIndex, diskNumber)}
                              onDragEnd={handleDragEnd}
                              style={{
                                width: w,
                                height: DISK_H,
                                marginTop: revIdx === 0 ? 0 : DISK_GAP,
                                background: DISK_COLORS[diskNumber - 1],
                                borderRadius: 6,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: !solved ? 'grab' : 'default',
                                boxShadow: isTop
                                  ? '0 4px 12px rgba(0,0,0,0.25)'
                                  : '0 2px 4px rgba(0,0,0,0.15)',
                                opacity: 1,
                                transform: isTop && !solved ? 'translateY(0)' : 'none',
                                transition: 'box-shadow 0.15s',
                                zIndex: isTop ? 10 : 1,
                              }}
                              title={`Drag disk ${diskNumber}`}
                            >
                              <span style={{
                                color: 'white',
                                fontWeight: 700,
                                fontSize: 13,
                                pointerEvents: 'none',
                                textShadow: '0 1px 2px rgba(0,0,0,0.3)',
                              }}>
                                {diskNumber}
                              </span>
                            </div>
                          )
                        })}
                      </div>

                      {/* Base */}
                      <div style={{
                        width: 140,
                        height: 14,
                        background: 'linear-gradient(to right, #374151, #4b5563, #374151)',
                        borderRadius: 6,
                        zIndex: 1,
                        position: 'relative',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                      }} />

                      {/* Label */}
                      <div style={{
                        marginTop: 8,
                        color: '#4b5563',
                        fontWeight: 600,
                        fontSize: 18,
                      }}>
                        {label}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Stats */}
            <div className="bg-white rounded-2xl shadow-md p-4 mt-6">
              <div className="flex justify-around text-center">
                <div>
                  <p className="text-gray-500 text-sm">Moves</p>
                  <p className="text-2xl font-bold text-violet-600">{moves}</p>
                </div>
                <div className="border-l border-gray-200" />
                <div>
                  <p className="text-gray-500 text-sm">Disks</p>
                  <p className="text-2xl font-bold text-gray-700">{diskCount}</p>
                </div>
                <div className="border-l border-gray-200" />
                <div>
                  <p className="text-gray-500 text-sm">Min Moves</p>
                  <p className="text-2xl font-bold text-emerald-500">{Math.pow(2, diskCount) - 1}</p>
                </div>
                <div className="border-l border-gray-200" />
                <div>
                  <p className="text-gray-500 text-sm">Completed</p>
                  <p className={`text-2xl font-bold ${solved ? 'text-green-500' : 'text-gray-400'}`}>
                    {solved ? 'Yes 🎉' : 'No'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Move Log */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-violet-500 to-purple-600 px-6 py-4">
                <h3 className="text-white font-semibold text-lg">Your Moves</h3>
              </div>
              <div className="overflow-y-auto p-4" style={{ height: 480 }}>
                {logs.length === 0 ? (
                  <p className="text-gray-400 text-sm italic text-center py-8">Your moves will appear here...</p>
                ) : (
                  <ul className="space-y-2">
                    {logs.map((log, i) => (
                      <motion.li key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.25 }}
                        className="text-sm text-gray-700 flex items-center gap-2"
                      >
                        <span className="w-6 h-6 bg-violet-100 text-violet-600 rounded-full flex items-center justify-center text-xs font-bold shrink-0">
                          {i + 1}
                        </span>
                        <span>Disk <strong className="text-violet-600">{log.disk}</strong> from <strong>{log.from}</strong> → <strong>{log.to}</strong></span>
                      </motion.li>
                    ))}
                    <div ref={logsEndRef} />
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Main App Component
export default function App() {
  const [showTryIt, setShowTryIt] = useState(false)
  const [diskCount, setDiskCount] = useState(4)
  const [rods, setRods] = useState([[], [], []])
  const [logs, setLogs] = useState([])
  const [movesCount, setMovesCount] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [movingDisk, setMovingDisk] = useState(null)
  const animationRef = useRef(null)
  
  // Initialize rods with disks
  const initializeRods = useCallback(() => {
    const initialDisks = Array.from({ length: diskCount }, (_, i) => i + 1)
    setRods([initialDisks, [], []])
    setLogs([])
    setMovesCount(0)
    setIsCompleted(false)
    setIsAnimating(false)
    setMovingDisk(null)
    if (animationRef.current) {
      clearTimeout(animationRef.current)
    }
  }, [diskCount])
  
  // Initialize on mount and when disk count changes
  useEffect(() => {
    initializeRods()
  }, [initializeRods])
  
  // Execute moves with animation
  const executeMoves = useCallback(async (moves) => {
    setIsAnimating(true)
    
    for (let i = 0; i < moves.length; i++) {
      const move = moves[i]
      const fromIndex = move.from.charCodeAt(0) - 65 // A=0, B=1, C=2
      const toIndex = move.to.charCodeAt(0) - 65
      
      await new Promise(resolve => {
        animationRef.current = setTimeout(() => {
          setRods(prevRods => {
            const newRods = prevRods.map(rod => [...rod])
            const disk = newRods[fromIndex].shift()
            setMovingDisk(disk)
            newRods[toIndex].unshift(disk)
            return newRods
          })
          
          setLogs(prevLogs => [...prevLogs, move])
          setMovesCount(prev => prev + 1)
          
          setTimeout(() => setMovingDisk(null), 300)
          resolve()
        }, 800)
      })
    }
    
    setIsAnimating(false)
    setIsCompleted(true)
  }, [])
  
  // Handle Start button
  const handleStart = useCallback(() => {
    const moves = generateMoves(diskCount, 'A', 'B', 'C')
    executeMoves(moves)
  }, [diskCount, executeMoves])
  
  // Handle Reset button
  const handleReset = useCallback(() => {
    initializeRods()
  }, [initializeRods])
  
  // Handle Auto Solve button (same as Start for this implementation)
  const handleAutoSolve = useCallback(() => {
    handleStart()
  }, [handleStart])
  
  if (showTryIt) {
    return <TryItYourselfView diskCount={diskCount} onBack={() => setShowTryIt(false)} />
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="relative flex items-center justify-center mb-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
              Tower of Hanoi Visualizer
            </h1>
            <p className="text-gray-500 mt-2">Interactive visualization of the classic recursive puzzle</p>
          </div>
          <button
            onClick={() => setShowTryIt(true)}
            className="absolute right-0 px-5 py-2.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold rounded-xl
                       hover:from-violet-600 hover:to-purple-700 transition-all duration-200 shadow-md hover:shadow-lg
                       active:scale-95 transform"
          >
            Try it Yourself ✨
          </button>
        </header>
        
        {/* Control Panel */}
        <ControlPanel
          diskCount={diskCount}
          setDiskCount={setDiskCount}
          onStart={handleStart}
          onReset={handleReset}
          isAnimating={isAnimating}
          isCompleted={isCompleted}
        />
        
        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Visualization Area */}
          <div className="lg:col-span-2">
            <VisualizationArea
              rods={rods}
              totalDisks={diskCount}
              movingDisk={movingDisk}
            />
            
            {/* Status Bar */}
            <StatusBar
              movesCount={movesCount}
              diskCount={diskCount}
              isCompleted={isCompleted}
            />
          </div>
          
          {/* Right Panel */}
          <div className="lg:col-span-1">
            <InformationPanel
              activeTab={activeTab}
              setActiveTab={setActiveTab}
            />
            
            <OperationLogs logs={logs} />
          </div>
        </div>
      </div>
    </div>
  )
}
