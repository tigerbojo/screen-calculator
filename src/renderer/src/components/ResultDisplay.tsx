import React from 'react'

interface ResultDisplayProps {
  result: string
  error?: string
  onCopy: () => void
}

export function ResultDisplay({ result, error, onCopy }: ResultDisplayProps): React.ReactElement {
  if (error) {
    return <div className="text-red-400 text-sm px-3 py-2">{error}</div>
  }

  if (!result) return <></>

  return (
    <div
      onClick={onCopy}
      className="text-green-400 text-3xl font-mono font-bold px-3 py-2 cursor-pointer hover:text-green-300 transition-colors"
      title="Click to copy"
    >
      = {result}
    </div>
  )
}
