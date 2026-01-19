import React, { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import type { Project } from '../../../shared/types'

interface ProjectFormProps {
  project?: Project
  onSave: (data: ProjectFormData) => Promise<void>
  onCancel: () => void
}

export interface ProjectFormData {
  name: string
  description?: string
  color: string
}

const PROJECT_COLORS = [
  { hex: '#10b981', name: 'Emerald' },
  { hex: '#3b82f6', name: 'Blue' },
  { hex: '#8b5cf6', name: 'Purple' },
  { hex: '#ec4899', name: 'Pink' },
  { hex: '#f59e0b', name: 'Amber' },
  { hex: '#ef4444', name: 'Red' },
  { hex: '#14b8a6', name: 'Teal' },
  { hex: '#6366f1', name: 'Indigo' },
  { hex: '#84cc16', name: 'Lime' },
  { hex: '#f97316', name: 'Orange' },
  { hex: '#06b6d4', name: 'Cyan' },
  { hex: '#64748b', name: 'Slate' }
]

export function ProjectForm({ project, onSave, onCancel }: ProjectFormProps): React.ReactElement {
  const [name, setName] = useState(project?.name || '')
  const [description, setDescription] = useState(project?.description || '')
  const [color, setColor] = useState(project?.color || '#10b981')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (project) {
      setName(project.name)
      setDescription(project.description || '')
      setColor(project.color)
    }
  }, [project])

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    setError(null)

    // Validation
    if (!name.trim()) {
      setError('Project name is required')
      return
    }

    if (name.length > 100) {
      setError('Project name must be 100 characters or less')
      return
    }

    if (description && description.length > 500) {
      setError('Description must be 500 characters or less')
      return
    }

    setIsSubmitting(true)

    try {
      await onSave({
        name: name.trim(),
        description: description.trim() || undefined,
        color
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project')
      setIsSubmitting(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'Escape') {
      onCancel()
    }
  }

  return (
    <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">
          {project ? 'Edit Project' : 'New Project'}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {error && (
        <div className="px-3 py-2 bg-red-900/20 border border-red-500/30 rounded text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Project Name */}
      <div>
        <label htmlFor="project-name" className="block text-sm font-medium text-gray-300 mb-1">
          Project Name <span className="text-red-500">*</span>
        </label>
        <input
          id="project-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Album 2025, Client Work"
          className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
          required
          maxLength={100}
          autoFocus
          disabled={isSubmitting}
        />
        <p className="text-xs text-gray-500 mt-1">{name.length}/100 characters</p>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="project-description" className="block text-sm font-medium text-gray-300 mb-1">
          Description <span className="text-xs text-gray-500">(optional)</span>
        </label>
        <textarea
          id="project-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What is this project about?"
          rows={3}
          maxLength={500}
          className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
          disabled={isSubmitting}
        />
        <p className="text-xs text-gray-500 mt-1">{description.length}/500 characters</p>
      </div>

      {/* Color Picker */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Project Color</label>
        <div className="grid grid-cols-6 gap-2">
          {PROJECT_COLORS.map((projectColor) => (
            <button
              key={projectColor.hex}
              type="button"
              onClick={() => setColor(projectColor.hex)}
              disabled={isSubmitting}
              className={`w-10 h-10 rounded-full transition-all hover:scale-110 ${
                color === projectColor.hex
                  ? 'ring-2 ring-white ring-offset-2 ring-offset-gray-800'
                  : 'hover:ring-2 hover:ring-gray-600'
              }`}
              style={{ backgroundColor: projectColor.hex }}
              title={projectColor.name}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting || !name.trim()}
          className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Saving...' : project ? 'Save Changes' : 'Create Project'}
        </button>
      </div>
    </form>
  )
}
