import React, { useState, useMemo } from 'react'

interface TaggingSystemProps {
  tags: string[]
  suggestions: string[]
  onAddTag: (tag: string) => void
  onRemoveTag: (tag: string) => void
}

export function TaggingSystem({
  tags,
  suggestions,
  onAddTag,
  onRemoveTag
}: TaggingSystemProps): React.ReactElement {
  const [input, setInput] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  const filteredSuggestions = useMemo(() => {
    const trimmedInput = input.trim().toLowerCase()
    if (!trimmedInput) return []
    return suggestions
      .filter((s) => s.toLowerCase().includes(trimmedInput) && !tags.includes(s))
      .slice(0, 5)
  }, [input, suggestions, tags])

  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'Enter' && input.trim()) {
      e.preventDefault()
      onAddTag(input.trim())
      setInput('')
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="px-2 py-1 bg-blue-900/40 text-blue-200 border border-blue-800 rounded-md text-xs flex items-center gap-1 group"
          >
            {tag}
            <button
              onClick={() => onRemoveTag(tag)}
              className="hover:text-white transition-colors opacity-50 group-hover:opacity-100"
            >
              ✕
            </button>
          </span>
        ))}
      </div>

      <div className="relative">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          placeholder="Add tag..."
          className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue transition-all"
        />

        {isFocused && filteredSuggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-gray-800 border border-gray-700 rounded-md shadow-lg z-10 overflow-hidden">
            {filteredSuggestions.map((s) => (
              <button
                key={s}
                onClick={() => {
                  onAddTag(s)
                  setInput('')
                }}
                className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-blue-600 hover:text-white transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
