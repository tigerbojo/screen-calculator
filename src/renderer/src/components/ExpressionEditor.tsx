import React, { useState, useRef, useEffect } from 'react'

interface ExpressionEditorProps {
  expression: string
  onEdit: (newExpression: string) => void
  onStartEdit: () => void
  onCancelEdit: () => void
  isEditing: boolean
}

export function ExpressionEditor({
  expression,
  onEdit,
  onStartEdit,
  onCancelEdit,
  isEditing
}: ExpressionEditorProps): React.ReactElement {
  const [editValue, setEditValue] = useState(expression)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      setEditValue(expression)
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing, expression])

  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'Enter') {
      onEdit(editValue)
    } else if (e.key === 'Escape') {
      onCancelEdit()
    }
  }

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={onCancelEdit}
        className="w-full bg-gray-800 text-white text-lg font-mono px-3 py-2 rounded border border-blue-500 outline-none"
      />
    )
  }

  return (
    <div
      onClick={onStartEdit}
      className="text-gray-300 text-lg font-mono px-3 py-2 rounded cursor-pointer hover:bg-gray-800/50 transition-colors"
      title="Click to edit"
    >
      {expression || '...'}
    </div>
  )
}
