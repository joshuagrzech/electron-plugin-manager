import React, { useState } from 'react'
import { useSessionStore } from '../store/useSessionStore'
import { useToast } from './ui/use-toast'
import { Plus, Tag, X } from 'lucide-react'
import { SessionType } from '../../../shared/types'

const SESSION_TYPES: Array<{ value: SessionType; label: string; color: string }> = [
  { value: 'recording', label: 'Recording', color: 'bg-red-500' },
  { value: 'arrangement', label: 'Arrangement', color: 'bg-blue-500' },
  { value: 'sound-design', label: 'Sound Design', color: 'bg-purple-500' },
  { value: 'mixing', label: 'Mixing', color: 'bg-emerald-500' },
  { value: 'mastering', label: 'Mastering', color: 'bg-amber-500' },
  { value: 'creative', label: 'Creative', color: 'bg-rose-500' },
  { value: 'practice', label: 'Practice', color: 'bg-slate-500' }
]

export function SessionCreateForm(): React.ReactElement {
  const [name, setName] = useState('')
  const [projectName, setProjectName] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [description, setDescription] = useState('')
  const [sessionType, setSessionType] = useState<SessionType | ''>('')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)

  const { createSession, isCreating } = useSessionStore()
  const { toast } = useToast()

  const handleAddTag = () => {
    const trimmedTag = tagInput.trim().toLowerCase()
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag])
      setTagInput('')
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove))
  }

  const handleTagInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddTag()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim()) {
      toast({
        title: 'Session name required',
        description: 'Please enter a name for your session.',
        variant: 'destructive'
      })
      return
    }

    try {
      const session = await createSession(
        name.trim(),
        projectName.trim() || undefined,
        date,
        description.trim() || undefined,
        undefined, // projectId (will be added in Wave 4)
        sessionType || undefined
      )

      // Add tags to session
      for (const tag of tags) {
        await window.api.sessions.addTag(session.id, tag)
      }

      // Reset form
      setName('')
      setProjectName('')
      setDate(new Date().toISOString().split('T')[0])
      setDescription('')
      setSessionType('')
      setTags([])
      setTagInput('')
      setIsExpanded(false)

      toast({
        title: 'Session created',
        description: `"${name}" has been added to your sessions.`
      })
    } catch (error) {
      toast({
        title: 'Error creating session',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive'
      })
    }
  }

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-slate-900/50 backdrop-blur-xl rounded-xl border border-slate-800/50 hover:border-emerald-400/50 transition-colors group"
      >
        <Plus className="w-5 h-5 text-emerald-400" />
        <span className="text-sm font-bold text-slate-300 uppercase tracking-widest group-hover:text-emerald-400 transition-colors">
          Create New Session
        </span>
      </button>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-900/50 backdrop-blur-xl rounded-xl border border-slate-800/50 p-6 space-y-4"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-black text-slate-100 uppercase tracking-widest">New Session</h3>
        <button
          type="button"
          onClick={() => setIsExpanded(false)}
          className="text-xs text-slate-500 hover:text-slate-300"
        >
          Cancel
        </button>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
          Session Name *
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Mixing Track 3"
          className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-sm focus:outline-none focus:border-emerald-400 transition-colors"
          autoFocus
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
          Session Type
        </label>
        <select
          value={sessionType}
          onChange={(e) => setSessionType(e.target.value as SessionType | '')}
          className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-sm focus:outline-none focus:border-emerald-400 transition-colors"
        >
          <option value="">Select type (optional)</option>
          {SESSION_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
          Project Name
        </label>
        <input
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          placeholder="e.g., Album 2025"
          className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-sm focus:outline-none focus:border-emerald-400 transition-colors"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
          Date
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-sm focus:outline-none focus:border-emerald-400 transition-colors"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Notes about this session..."
          rows={3}
          className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-sm focus:outline-none focus:border-emerald-400 transition-colors resize-none"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
          <div className="flex items-center gap-2">
            <Tag className="w-3 h-3" />
            Tags
          </div>
        </label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagInputKeyDown}
            placeholder="Add tag (press Enter)"
            className="flex-1 px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-sm focus:outline-none focus:border-emerald-400 transition-colors"
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-bold rounded-lg transition-colors"
          >
            Add
          </button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <div
                key={tag}
                className="flex items-center gap-1 px-3 py-1 bg-emerald-400/10 border border-emerald-400/30 rounded-md"
              >
                <span className="text-xs text-emerald-400">#{tag}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="text-emerald-400/60 hover:text-emerald-400"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isCreating || !name.trim()}
        className={`w-full px-4 py-3 text-slate-950 text-xs font-black uppercase tracking-widest rounded-lg shadow-sm transition-all duration-200 active:scale-95 ${
          isCreating || !name.trim()
            ? 'bg-slate-800 cursor-not-allowed opacity-75'
            : 'bg-emerald-400 hover:bg-emerald-300 hover:shadow-emerald-400/20'
        }`}
      >
        {isCreating ? 'Creating...' : 'Create Session'}
      </button>
    </form>
  )
}
