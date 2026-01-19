import React, { useState, useEffect } from 'react'
import { Plus, ChevronDown } from 'lucide-react'
import type { Project } from '../../../shared/types'
import { ProjectForm, ProjectFormData } from './ProjectForm'

interface ProjectSelectorProps {
  value: string | null
  onChange: (projectId: string | null) => void
  disabled?: boolean
}

export function ProjectSelector({
  value,
  onChange,
  disabled = false
}: ProjectSelectorProps): React.ReactElement {
  const [projects, setProjects] = useState<Project[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    loadProjects()
  }, [])

  const loadProjects = async (): Promise<void> => {
    try {
      setIsLoading(true)
      const allProjects = await window.api.projects.getAll(false) // Active only
      setProjects(allProjects)
    } catch (error) {
      console.error('Failed to load projects:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateProject = async (data: ProjectFormData): Promise<void> => {
    try {
      const newProject = await window.api.projects.create(data.name, data.description, data.color)
      await loadProjects() // Refresh list
      onChange(newProject.id) // Auto-select new project
      setShowCreateForm(false)
      setIsOpen(false)
    } catch (error) {
      console.error('Failed to create project:', error)
      throw error
    }
  }

  const selectedProject = projects.find((p) => p.id === value)

  if (showCreateForm) {
    return (
      <div className="border border-gray-700 rounded-lg p-4 bg-gray-800">
        <ProjectForm
          onSave={handleCreateProject}
          onCancel={() => {
            setShowCreateForm(false)
            setIsOpen(false)
          }}
        />
      </div>
    )
  }

  return (
    <div className="relative">
      <label htmlFor="project-selector" className="block text-sm font-medium text-gray-300 mb-1">
        Project <span className="text-xs text-gray-500">(optional)</span>
      </label>

      <button
        type="button"
        id="project-selector"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled || isLoading}
        className="w-full flex items-center justify-between px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white focus:outline-none focus:border-emerald-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <div className="flex items-center gap-2">
          {selectedProject ? (
            <>
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: selectedProject.color }}
              />
              <span>{selectedProject.name}</span>
            </>
          ) : (
            <span className="text-gray-500">None (ungrouped)</span>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && !disabled && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />

          {/* Dropdown */}
          <div className="absolute top-full left-0 right-0 mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-20 max-h-64 overflow-y-auto">
            {/* None Option */}
            <button
              type="button"
              onClick={() => {
                onChange(null)
                setIsOpen(false)
              }}
              className="w-full px-3 py-2 text-left hover:bg-gray-700 transition-colors text-gray-400"
            >
              None (ungrouped)
            </button>

            {projects.length > 0 && (
              <>
                <div className="border-t border-gray-700 my-1" />

                {/* Project List */}
                {projects.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => {
                      onChange(project.id)
                      setIsOpen(false)
                    }}
                    className={`w-full px-3 py-2 text-left hover:bg-gray-700 transition-colors flex items-center gap-2 ${
                      value === project.id ? 'bg-gray-700' : ''
                    }`}
                  >
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    <span className="text-white">{project.name}</span>
                  </button>
                ))}
              </>
            )}

            <div className="border-t border-gray-700 my-1" />

            {/* Create New Project */}
            <button
              type="button"
              onClick={() => {
                setShowCreateForm(true)
                setIsOpen(false)
              }}
              className="w-full px-3 py-2 text-left hover:bg-gray-700 transition-colors flex items-center gap-2 text-emerald-400"
            >
              <Plus className="w-4 h-4" />
              <span className="font-medium">Create New Project</span>
            </button>
          </div>
        </>
      )}
    </div>
  )
}
