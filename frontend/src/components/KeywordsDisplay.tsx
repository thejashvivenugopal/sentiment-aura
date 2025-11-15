import React from 'react'

type Props = {
  keywords: string[]
}

export default function KeywordsDisplay({ keywords }: Props) {
  return (
    <div className="keywords-container">
      {keywords.map((k, i) => (
        <span
          key={k + i}
          className="keyword"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          {k}
        </span>
      ))}
    </div>
  )
}
