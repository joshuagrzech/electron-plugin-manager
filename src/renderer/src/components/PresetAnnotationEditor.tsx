import React, { useState, useEffect } from 'react'
import { Preset } from '../../../shared/types'
import { usePresetStore } from '../store/usePresetStore'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { X, Plus } from 'lucide-react'

interface PresetAnnotationEditorProps {
  preset: Preset
}

export function PresetAnnotationEditor({ preset }: PresetAnnotationEditorProps): React.ReactElement {
  const { updatePresetAnnotations, addTag, removeTag, allTags, loadAllTags } = usePresetStore()

  // Local state for debounced notes
  const [localNotes, setLocalNotes] = useState(preset.notes || '')
  const [newTag, setNewTag] = useState('')
  const [showTagInput, setShowTagInput] = useState(false)

  // Sync with external updates
  useEffect(() => {
    setLocalNotes(preset.notes || '')
  }, [preset.notes])

  // Load all tags for suggestions
  useEffect(() => {
    loadAllTags()
  }, [loadAllTags])

  // Debounced notes update (500ms, same as NoteEditor)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localNotes !== (preset.notes || '')) {
        updatePresetAnnotations(preset.id, { notes: localNotes })
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [localNotes, preset.id, preset.notes, updatePresetAnnotations])

  const handleAddTag = async (): Promise<void> => {
    const tagToAdd = newTag.trim().toLowerCase()
    if (!tagToAdd || preset.tags?.includes(tagToAdd)) {
      setNewTag('')
      setShowTagInput(false)
      return
    }

    await addTag(preset.id, tagToAdd)
    setNewTag('')
    setShowTagInput(false)
  }

  const handleRemoveTag = async (tag: string): Promise<void> => {
    await removeTag(preset.id, tag)
  }

  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddTag()
    } else if (e.key === 'Escape') {
      setNewTag('')
      setShowTagInput(false)
    }
  }

  // Tags the preset doesn't have yet (for suggestions)
  const suggestedTags = allTags.filter(t => !preset.tags?.includes(t)).slice(0, 5)

  return (
    <div className="space-y-4">
      {/* Notes Section */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Notes
        </label>
        <textarea
          value={localNotes}
          onChange={(e) => setLocalNotes(e.target.value)}
          placeholder="Add personal notes about this preset..."
          rows={3}
          className="w-full mt-2 bg-secondary/50 border border-border rounded-md p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none transition-all placeholder:text-muted-foreground"
        />
      </div>

      {/* Tags Section */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Tags
        </label>
        <div className="flex flex-wrap gap-2 mt-2 items-center">
          {(preset.tags || []).map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="pl-2 pr-1 py-1 flex items-center gap-1 bg-primary/10 text-primary hover:bg-primary/20 border-primary/20"
            >
              {tag}
              <button
                onClick={() => handleRemoveTag(tag)}
                className="ml-1 p-0.5 rounded-full hover:bg-destructive/20 hover:text-destructive transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}

          {showTagInput ? (
            <div className="flex items-center gap-1">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={() => {
                  if (!newTag.trim()) {
                    setShowTagInput(false)
                  }
                }}
                placeholder="tag name"
                autoFocus
                className="w-24 h-6 px-2 text-xs bg-secondary/50 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={handleAddTag}
                className="h-6 px-2"
              >
                Add
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowTagInput(true)}
              className="h-6 text-xs px-2 border-dashed border-muted-foreground/40 text-muted-foreground hover:text-foreground"
            >
              <Plus className="h-3 w-3 mr-1" /> Add Tag
            </Button>
          )}
        </div>

        {/* Tag suggestions */}
        {showTagInput && suggestedTags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            <span className="text-xs text-muted-foreground mr-1">Suggestions:</span>
            {suggestedTags.map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="text-xs cursor-pointer hover:bg-muted"
                onClick={() => {
                  setNewTag(tag)
                }}
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
