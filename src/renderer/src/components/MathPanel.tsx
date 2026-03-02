import React from 'react'
import { ExpressionEditor } from './ExpressionEditor'
import { ResultDisplay } from './ResultDisplay'
import { StatusIndicator } from './StatusIndicator'

type Status = 'idle' | 'loading' | 'result' | 'editing' | 'error'

interface ExpressionEntry {
  expression: string
  result: string
  error?: string
}

interface MathPanelProps {
  status: Status
  entries: ExpressionEntry[]
  systemSolution?: string
  errorMessage?: string
  editingIndex: number | null
  onEdit: (index: number, newExpression: string) => void
  onStartEdit: (index: number) => void
  onCancelEdit: () => void
  onCopy: (text: string) => void
}

export function MathPanel({
  status,
  entries,
  systemSolution,
  errorMessage,
  editingIndex,
  onEdit,
  onStartEdit,
  onCancelEdit,
  onCopy
}: MathPanelProps): React.ReactElement {
  return (
    <div className="bg-gray-900/90 backdrop-blur-md rounded-l-2xl p-4 min-h-[80px] flex flex-col gap-3 shadow-2xl border border-gray-700/50 border-r-0">
      <StatusIndicator status={status} />

      {status === 'error' && errorMessage && (
        <div className="text-red-400 text-sm px-3">{errorMessage}</div>
      )}

      {entries.map((entry, i) => (
        <div key={i} className="flex flex-col gap-1">
          {i > 0 && <hr className="border-gray-700/50" />}
          <ExpressionEditor
            expression={entry.expression}
            isEditing={editingIndex === i}
            onStartEdit={() => onStartEdit(i)}
            onEdit={(newExpr) => onEdit(i, newExpr)}
            onCancelEdit={onCancelEdit}
          />
          {/* Individual results only when NOT a system */}
          {!systemSolution && (
            <ResultDisplay
              result={entry.result}
              error={entry.error}
              onCopy={() => onCopy(entry.result)}
            />
          )}
        </div>
      ))}

      {/* System of equations solution */}
      {systemSolution && (
        <>
          <hr className="border-gray-500/50" />
          <div className="text-xs text-gray-400 px-3">解答：</div>
          {systemSolution.split('\n').map((line, i) => (
            <div
              key={i}
              onClick={() => onCopy(line)}
              className="text-green-400 text-2xl font-mono font-bold px-3 cursor-pointer hover:text-green-300 transition-colors"
              title="點擊複製"
            >
              {line}
            </div>
          ))}
        </>
      )}

      {status === 'loading' && entries.length === 0 && (
        <div className="text-gray-400 text-sm px-3 animate-pulse">辨識中...</div>
      )}
    </div>
  )
}
