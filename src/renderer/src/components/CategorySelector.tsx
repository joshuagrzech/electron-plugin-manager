import React from 'react'

interface CategorySelectorProps {
  value: string
  onChange: (value: string) => void
}

const CATEGORIES = ['Instrument', 'Audio Effect', 'MIDI Effect', 'Utility', 'Unknown']

export function CategorySelector({ value, onChange }: CategorySelectorProps): React.ReactElement {
  return (
    <select
      value={value || 'Unknown'}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue transition-all"
    >
      {CATEGORIES.map((cat) => (
        <option key={cat} value={cat}>
          {cat}
        </option>
      ))}
    </select>
  )
}
