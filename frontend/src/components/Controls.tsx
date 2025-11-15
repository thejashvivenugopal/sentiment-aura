import React from 'react'

type Props = { 
  isRecording: boolean
  onStart: () => void
  onStop: () => void
}

export default function Controls({ isRecording, onStart, onStop }: Props) {
  return (
    <div className="controls-container">
      {isRecording && <div className="rec-dot" />}
      <button className="start-btn" onClick={isRecording ? onStop : onStart}>
        {isRecording ? 'Stop' : 'Start Speaking'}
      </button>
    </div>
  )
}
