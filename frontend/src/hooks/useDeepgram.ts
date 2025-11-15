import { useCallback, useRef, useState } from 'react'

const DEEPGRAM_KEY = import.meta.env.VITE_DEEPGRAM_KEY

interface Handlers {
  onPartial?: (text: string) => void   // interim transcript updates
  onFinal?: (text: string) => void     // finalized transcript
}

export default function useDeepgram(handlers: Handlers) {
  const wsRef = useRef<WebSocket | null>(null)
  const mediaRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [isRecording, setIsRecording] = useState(false)

  const start = useCallback(async () => {
    try {
      if (!DEEPGRAM_KEY) {
        console.error('Missing VITE_DEEPGRAM_KEY')
        return
      }

      console.log('Starting Deepgram stream…')

      // Ask for mic access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const url =
        'wss://api.deepgram.com/v1/listen?model=nova-2&punctuate=true&interim_results=false'

      // Token passed as subprotocol
      const ws = new WebSocket(url, ['token', DEEPGRAM_KEY])
      wsRef.current = ws

      ws.onopen = () => {
        // Deepgram WebSocket opened
        setIsRecording(true)

        const media = new MediaRecorder(stream, { mimeType: 'audio/webm' })
        mediaRef.current = media

        media.ondataavailable = (e) => {
          if (e.data.size > 0 && ws.readyState === WebSocket.OPEN) {
            ws.send(e.data)
          }
        }

        media.start(250)
      }

      ws.onmessage = (m) => {
        try {
          const data = JSON.parse(m.data)
          const alt = data?.channel?.alternatives?.[0]
          const txt = alt?.transcript || ''
          const isFinal = data?.is_final || false

          if (!txt?.trim()) return

          if (isFinal) {
            handlers.onFinal?.(txt)
          } else {
            handlers.onPartial?.(txt)
          }
        } catch (err) {
          console.warn('Non-transcript message from Deepgram', err)
        }
      }

      ws.onerror = (e) => {
        console.error('Deepgram WS error', e)
      }

      ws.onclose = () => {
        console.log('Deepgram WebSocket closed')
        setIsRecording(false)
        try {
          mediaRef.current?.stop()
        } catch {}
        streamRef.current?.getTracks().forEach((t) => t.stop())
      }
    } catch (err) {
      console.error('Error starting Deepgram recording:', err)
      setIsRecording(false)
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [handlers])

  const stop = useCallback(() => {
    console.log('Stopping Deepgram stream…')
    setIsRecording(false)

    try {
      mediaRef.current?.stop()
    } catch {}

    streamRef.current?.getTracks().forEach((t) => t.stop())

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.close()
    }
  }, [])

  return { start, stop, isRecording }
}
