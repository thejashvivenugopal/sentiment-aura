import React, { useEffect, useRef } from 'react'

type Props = {
  text: string
}

export default function TranscriptDisplay({ text }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (el) el.scrollTop = el.scrollHeight
  }, [text])

  return (
    <div ref={ref} className="transcript-box">
      {text || 'Waiting for speech...'}
    </div>
  )
}
