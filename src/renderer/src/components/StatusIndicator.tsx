import React from 'react'

type Status = 'idle' | 'loading' | 'result' | 'editing' | 'error'

const STATUS_CONFIG: Record<Status, { color: string; label: string }> = {
  idle: { color: 'bg-gray-500', label: 'Waiting' },
  loading: { color: 'bg-yellow-400 animate-pulse', label: 'Recognizing...' },
  result: { color: 'bg-green-400', label: 'Done' },
  editing: { color: 'bg-blue-400', label: 'Editing' },
  error: { color: 'bg-red-400', label: 'Error' }
}

export function StatusIndicator({ status }: { status: Status }): React.ReactElement {
  const { color, label } = STATUS_CONFIG[status]
  return (
    <div className="flex items-center gap-2 text-xs text-gray-400">
      <span className={`inline-block w-2 h-2 rounded-full ${color}`} />
      <span>{label}</span>
    </div>
  )
}
