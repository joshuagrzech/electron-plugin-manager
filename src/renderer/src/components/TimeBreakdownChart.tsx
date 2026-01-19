import React from 'react'

export interface TimeBreakdownItem {
  label: string
  value: number // seconds
  percentage: number
  color: string
}

interface TimeBreakdownChartProps {
  title: string
  items: TimeBreakdownItem[]
  showPercentage?: boolean
}

export function TimeBreakdownChart({
  title,
  items,
  showPercentage = true
}: TimeBreakdownChartProps): React.ReactElement {
  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)

    if (hours === 0) {
      return `${minutes}m`
    }
    return `${hours}h ${minutes}m`
  }

  // Sort items by value descending
  const sortedItems = [...items].sort((a, b) => b.value - a.value)

  if (sortedItems.length === 0) {
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">{title}</h3>
        <p className="text-gray-500 text-sm">No data available</p>
      </div>
    )
  }

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
      <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">{title}</h3>
      <div className="space-y-4">
        {sortedItems.map((item) => (
          <div key={item.label}>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-white">{item.label}</span>
              <span className="text-sm text-gray-400">
                {formatDuration(item.value)}
                {showPercentage && ` (${Math.round(item.percentage)}%)`}
              </span>
            </div>
            <div className="w-full h-2 bg-gray-900 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${item.percentage}%`,
                  backgroundColor: item.color
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
