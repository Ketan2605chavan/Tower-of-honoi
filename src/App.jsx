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
function ControlPanel({ diskCount, setDiskCount, onStart, onReset, onAutoSolve, isAnimating, isCompleted }) {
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
          <button
            onClick={onAutoSolve}
            disabled={isAnimating || isCompleted}
            className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium rounded-lg
                       hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 shadow-md
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Auto Solve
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

// Main App Component
export default function App() {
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
  
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="text-center mb-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
            Tower of Hanoi Visualizer
          </h1>
          <p className="text-gray-500 mt-2">Interactive visualization of the classic recursive puzzle</p>
        </header>
        
        {/* Control Panel */}
        <ControlPanel
          diskCount={diskCount}
          setDiskCount={setDiskCount}
          onStart={handleStart}
          onReset={handleReset}
          onAutoSolve={handleAutoSolve}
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
