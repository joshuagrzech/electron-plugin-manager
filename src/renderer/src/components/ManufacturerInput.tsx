import React, { useState, useMemo, useEffect } from 'react'

interface ManufacturerInputProps {
  value: string
  suggestions: string[]
  onChange: (value: string) => void
}

export function ManufacturerInput({
  value,
  suggestions,
  onChange
}: ManufacturerInputProps): React.ReactElement {
  const [input, setInput] = useState(value)
  const [isFocused, setIsFocused] = useState(false)

  // Sync with external updates
  useEffect(() => {
    setInput(value)
  }, [value])

  const filteredSuggestions = useMemo(() => {
    const trimmedInput = input.trim().toLowerCase()
    if (!trimmedInput) return []
    return suggestions
      .filter((s) => s.toLowerCase().includes(trimmedInput) && s !== input)
      .slice(0, 5)
  }, [input, suggestions])

  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'Enter' && input.trim()) {
      e.preventDefault()
      onChange(input.trim())
      setIsFocused(false)
    }
  }

  const handleBlur = (): void => {
    // Delay blur to allow clicking a suggestion
    setTimeout(() => {
      setIsFocused(false)
      // Save on blur if changed
      if (input.trim() !== value) {
        onChange(input.trim())
      }
    }, 200)
  }

  return (
    <div className="relative">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={handleBlur}
        placeholder="Manufacturer..."
        className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue transition-all"
      />

      {isFocused && filteredSuggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-gray-800 border border-gray-700 rounded-md shadow-lg z-10 overflow-hidden">
          {filteredSuggestions.map((s) => (
            <button
              key={s}
              onClick={() => {
                setInput(s)
                onChange(s)
                setIsFocused(false)
              }}
              className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-blue-600 hover:text-white transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
