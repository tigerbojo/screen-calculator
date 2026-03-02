import React, { useReducer, useCallback, useRef, useEffect } from 'react'
import { MathPanel } from './components/MathPanel'
import { useClipboardImage } from './hooks/useClipboardImage'
import { useAutoHide } from './hooks/useAutoHide'
import { safeEvaluate, isSystemOfEquations, solveSystem } from './lib/math-eval'

type Status = 'idle' | 'loading' | 'result' | 'editing' | 'error'

interface ExpressionEntry {
  expression: string
  result: string
  error?: string
}

interface AppState {
  status: Status
  entries: ExpressionEntry[]
  systemSolution?: string
  errorMessage?: string
  editingIndex: number | null
  visible: boolean
}

type Action =
  | { type: 'IMAGE_DETECTED' }
  | { type: 'GEMINI_RESULT'; expressions: string[] }
  | { type: 'GEMINI_ERROR'; error: string }
  | { type: 'START_EDIT'; index: number }
  | { type: 'CANCEL_EDIT' }
  | { type: 'EDIT_EXPRESSION'; index: number; expression: string }
  | { type: 'HIDE' }

function processExpressions(expressions: string[]): Pick<AppState, 'entries' | 'systemSolution' | 'errorMessage' | 'status'> {
  if (isSystemOfEquations(expressions)) {
    const { result, error } = solveSystem(expressions)
    return {
      status: error ? 'error' : 'result',
      entries: expressions.map((e) => ({ expression: e, result: '' })),
      systemSolution: result || undefined,
      errorMessage: error
    }
  }

  return {
    status: 'result',
    entries: expressions.map((expr) => {
      const { result, error } = safeEvaluate(expr)
      return { expression: expr, result, error }
    }),
    systemSolution: undefined,
    errorMessage: undefined
  }
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'IMAGE_DETECTED':
      return { ...state, status: 'loading', entries: [], systemSolution: undefined, errorMessage: undefined, editingIndex: null, visible: true }
    case 'GEMINI_RESULT':
      if (action.expressions.length === 0) {
        return { ...state, status: 'error', errorMessage: '圖片中找不到數學算式' }
      }
      return { ...state, ...processExpressions(action.expressions) }
    case 'GEMINI_ERROR':
      return { ...state, status: 'error', errorMessage: action.error }
    case 'START_EDIT':
      return { ...state, status: 'editing', editingIndex: action.index }
    case 'CANCEL_EDIT':
      return { ...state, status: 'result', editingIndex: null }
    case 'EDIT_EXPRESSION': {
      const newEntries = [...state.entries]
      newEntries[action.index] = { ...newEntries[action.index], expression: action.expression }
      const expressions = newEntries.map((e) => e.expression)
      return { ...state, ...processExpressions(expressions), editingIndex: null }
    }
    case 'HIDE':
      return { ...state, visible: false, status: 'idle' }
    default:
      return state
  }
}

const initialState: AppState = {
  status: 'idle',
  entries: [],
  editingIndex: null,
  visible: false
}

export default function App(): React.ReactElement {
  const [state, dispatch] = useReducer(reducer, initialState)
  const panelRef = useRef<HTMLDivElement>(null)

  const showAutoHide = state.status === 'result' || state.status === 'error'
  const { resetTimer, onMouseEnter, onMouseLeave } = useAutoHide(showAutoHide)

  const handleImageDetected = useCallback((_base64: string) => {
    dispatch({ type: 'IMAGE_DETECTED' })
  }, [])

  const handleGeminiResult = useCallback(
    (result: { expressions?: string[]; error?: string }) => {
      if (result.error) {
        dispatch({ type: 'GEMINI_ERROR', error: result.error })
      } else if (result.expressions) {
        dispatch({ type: 'GEMINI_RESULT', expressions: result.expressions })
      }
      resetTimer()
    },
    [resetTimer]
  )

  useClipboardImage(handleImageDetected, handleGeminiResult)

  // Dynamic height resize
  useEffect(() => {
    if (!panelRef.current || !state.visible) return
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const height = Math.ceil(entry.contentRect.height) + 32
        window.calBot.resizeWindow(height)
      }
    })
    observer.observe(panelRef.current)
    return () => observer.disconnect()
  }, [state.visible])

  const handleCopy = useCallback((text: string) => {
    window.calBot.copyResult(text)
  }, [])

  if (!state.visible) return <></>

  const animClass = state.status === 'idle' ? 'animate-slide-out' : 'animate-slide-in'

  return (
    <div
      ref={panelRef}
      className={animClass}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <MathPanel
        status={state.status}
        entries={state.entries}
        systemSolution={state.systemSolution}
        errorMessage={state.errorMessage}
        editingIndex={state.editingIndex}
        onStartEdit={(index) => dispatch({ type: 'START_EDIT', index })}
        onEdit={(index, expression) => dispatch({ type: 'EDIT_EXPRESSION', index, expression })}
        onCancelEdit={() => dispatch({ type: 'CANCEL_EDIT' })}
        onCopy={handleCopy}
      />
    </div>
  )
}
