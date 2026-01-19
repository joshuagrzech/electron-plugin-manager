import React, { useState, useEffect } from 'react'
import { X, Plus, Archive, FolderOpen } from 'lucide-react'
import type { ProjectWithStats } from '../../../shared/types'
import { ProjectCard } from './ProjectCard'
import { ProjectForm, ProjectFormData } from './ProjectForm'
import { useToast } from './ui/use-toast'

interface ProjectManagerProps {
  isOpen: boolean
  onClose: () => void
}

export function ProjectManager({ isOpen, onClose }: ProjectManagerProps): React.ReactElement | null {
  const [projects, setProjects] = useState<ProjectWithStats[]>([])
  const [showArchived, setShowArchived] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingProject, setEditingProject] = useState<ProjectWithStats | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    if (isOpen) {
      loadProjects()
    }
  }, [isOpen, showArchived])

  const loadProjects = async (): Promise<void> => {
    try {
      setIsLoading(true)
      const allProjects = await window.api.projects.getAllWithStats(showArchived)
      setProjects(allProjects)
    } catch (error) {
      console.error('Failed to load projects:', error)
      toast({
        title: 'Error',
        description: 'Failed to load projects',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateProject = async (data: ProjectFormData): Promise<void> => {
    try {
      await window.api.projects.create(data.name, data.description, data.color)
      await loadProjects()
      setShowCreateForm(false)
      toast({
        title: 'Project created',
        description: `${data.name} has been created successfully`
      })
    } catch (error) {
      console.error('Failed to create project:', error)
      throw error
    }
  }

  const handleUpdateProject = async (data: ProjectFormData): Promise<void> => {
    if (!editingProject) return

    try {
      await window.api.projects.update(editingProject.id, {
        name: data.name,
        description: data.description,
        color: data.color
      })
      await loadProjects()
      setEditingProject(null)
      toast({
        title: 'Project updated',
        description: `${data.name} has been updated successfully`
      })
    } catch (error) {
      console.error('Failed to update project:', error)
      throw error
    }
  }

  const handleArchiveProject = async (projectId: string, projectName: string): Promise<void> => {
    try {
      await window.api.projects.archive(projectId)
      await loadProjects()
      toast({
        title: 'Project archived',
        description: `${projectName} has been archived`
      })
    } catch (error) {
      console.error('Failed to archive project:', error)
      toast({
        title: 'Error',
        description: 'Failed to archive project',
        variant: 'destructive'
      })
    }
  }

  const handleDeleteProject = async (projectId: string, projectName: string): Promise<void> => {
    const confirmed = confirm(
      `Delete "${projectName}"?\n\nThis action cannot be undone. Only projects with no sessions can be deleted.`
    )

    if (!confirmed) return

    try {
      await window.api.projects.delete(projectId)
      await loadProjects()
      toast({
        title: 'Project deleted',
        description: `${projectName} has been deleted`
      })
    } catch (error) {
      console.error('Failed to delete project:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete project. It may have sessions assigned.',
        variant: 'destructive'
      })
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'Escape' && !showCreateForm && !editingProject) {
      onClose()
    }
  }

  if (!isOpen) return null

  const activeProjects = projects.filter((p) => !p.is_archived)
  const archivedProjects = projects.filter((p) => p.is_archived)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div
        className="bg-gray-800 border border-gray-700 rounded-lg shadow-2xl max-w-3xl w-full mx-4 max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <FolderOpen className="w-6 h-6 text-emerald-400" />
            <h2 className="text-xl font-bold text-white">Manage Projects</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Create Form */}
          {showCreateForm && (
            <div className="mb-6 p-4 bg-gray-900 border border-gray-700 rounded-lg">
              <ProjectForm
                onSave={handleCreateProject}
                onCancel={() => setShowCreateForm(false)}
              />
            </div>
          )}

          {/* Edit Form */}
          {editingProject && (
            <div className="mb-6 p-4 bg-gray-900 border border-gray-700 rounded-lg">
              <ProjectForm
                project={editingProject}
                onSave={handleUpdateProject}
                onCancel={() => setEditingProject(null)}
              />
            </div>
          )}

          {/* New Project Button */}
          {!showCreateForm && !editingProject && (
            <button
              onClick={() => setShowCreateForm(true)}
              className="w-full mb-6 flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors"
            >
              <Plus className="w-5 h-5" />
              New Project
            </button>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="text-center py-12 text-gray-500">Loading projects...</div>
          )}

          {/* Active Projects */}
          {!isLoading && !showCreateForm && !editingProject && (
            <>
              {activeProjects.length > 0 ? (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                    Active Projects ({activeProjects.length})
                  </h3>
                  {activeProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onEdit={() => setEditingProject(project)}
                      onArchive={() => handleArchiveProject(project.id, project.name)}
                      onDelete={
                        project.session_count === 0
                          ? () => handleDeleteProject(project.id, project.name)
                          : undefined
                      }
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-gray-900/30 rounded-xl border border-gray-800/50">
                  <FolderOpen className="w-12 h-12 text-gray-700 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm mb-2">No active projects</p>
                  <p className="text-xs text-gray-600">Create your first project to get started</p>
                </div>
              )}

              {/* Show Archived Toggle */}
              {archivedProjects.length > 0 && (
                <div className="mt-6 pt-6 border-t border-gray-700">
                  <button
                    onClick={() => setShowArchived(!showArchived)}
                    className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    <Archive className="w-4 h-4" />
                    <span>
                      {showArchived ? 'Hide' : 'Show'} Archived Projects ({archivedProjects.length})
                    </span>
                  </button>
                </div>
              )}

              {/* Archived Projects */}
              {showArchived && archivedProjects.length > 0 && (
                <div className="mt-6 space-y-3">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                    Archived Projects ({archivedProjects.length})
                  </h3>
                  {archivedProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onEdit={() => setEditingProject(project)}
                      onArchive={() => handleArchiveProject(project.id, project.name)}
                      onDelete={
                        project.session_count === 0
                          ? () => handleDeleteProject(project.id, project.name)
                          : undefined
                      }
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-700 bg-gray-900/50">
          <p className="text-xs text-gray-500 text-center">
            {activeProjects.length} active • {archivedProjects.length} archived
          </p>
        </div>
      </div>
    </div>
  )
}
