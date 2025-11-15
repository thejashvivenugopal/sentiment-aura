import React, { useState } from 'react'
import axios from 'axios'

import AuraCanvas from './components/AuraCanvas'
import Controls from './components/Controls'
import TranscriptDisplay from './components/TranscriptDisplay'
import KeywordsDisplay from './components/KeywordsDisplay'
import useDeepgram from './hooks/useDeepgram'

import './App.css'

// Read config from frontend/.env
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL

// Set base URL for all backend API calls
axios.defaults.baseURL = BACKEND_URL

function App() {
  // Main UI state
  const [transcript, setTranscript] = useState('')
  const [sentiment, setSentiment] = useState(0.5)
  const [mood, setMood] = useState('')
  const [keywords, setKeywords] = useState<string[]>([])
  const [hasAnalysis, setHasAnalysis] = useState(false) // true after first backend response

  
  const handleFinalTranscript = async (text: string) => {
    // Update transcript visible in UI
    setTranscript((prev) => (prev + ' ' + text).trim())

    try {
      const res = await axios.post('/process_text', { text })
      const json =
        typeof res.data === 'string' ? JSON.parse(res.data) : res.data

      // Update sentiment score
      setSentiment(Number(json.sentiment))
      setMood(json.mood)

      // Merge keywords (dedupe, cap list length)
      setKeywords((prev) => {
        const merged = Array.from(
          new Set([...prev, ...(json.keywords || [])])
        )
        return merged.slice(0, 24)
      })

      setHasAnalysis(true)
    } catch (err) {
      console.error('Backend error:', err)
    }
  }

  // Hook into Deepgram (only care about final transcripts for now)
  const { start, stop, isRecording } = useDeepgram({
    onFinal: handleFinalTranscript,
  })

  /**
   * Wrapper to reset UI state and then start Deepgram.
   */
  const startRecording = () => {
    setTranscript('')
    setKeywords([])
    setSentiment(0.5)
    setMood("neutral")
    setHasAnalysis(false)
    void start()
  }

  /**
   * Stop microphone capture and close Deepgram WebSocket via hook.
   */
  const stopRecording = () => {
    stop()
  }

  return (
    <div className="app">
      {/* Aura canvas (sentiment-driven background) */}
      <AuraCanvas
        sentiment={sentiment}
        keywords={keywords}
        mood={mood}
        hasAnalysis={hasAnalysis}
      />

      <div className="overlay">
        {/* Controls row using Controls component */}
        <div className="controls">
          <Controls
            isRecording={isRecording}
            onStart={startRecording}
            onStop={stopRecording}
          />
        </div>

        {/* Transcript section using TranscriptDisplay */}
        <div className="transcript">
          <strong>Transcript:</strong>
          <TranscriptDisplay text={transcript} />
        </div>

        {/* Keywords section using KeywordsDisplay */}
        <div className="keywords">
          <KeywordsDisplay keywords={keywords} />
        </div>
      </div>
    </div>
  )
}

export default App
