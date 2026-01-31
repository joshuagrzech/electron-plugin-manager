import React, { useEffect, useState } from 'react'
import TextareaAutosize from 'react-textarea-autosize'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Plugin } from '../../../shared/types'

interface PluginKnowledgeBaseProps {
  plugin: Plugin
  onUpdate: (field: 'description' | 'how_to' | 'best_practices' | 'notes', value: string) => void
}

export function PluginKnowledgeBase({ plugin, onUpdate }: PluginKnowledgeBaseProps): React.ReactElement {
  const [localValues, setLocalValues] = useState({
    description: plugin.description || '',
    how_to: plugin.how_to || '',
    best_practices: plugin.best_practices || '',
    notes: plugin.notes || ''
  })

  // Sync with external updates
  useEffect(() => {
    setLocalValues({
      description: plugin.description || '',
      how_to: plugin.how_to || '',
      best_practices: plugin.best_practices || '',
      notes: plugin.notes || ''
    })
  }, [plugin])

  // Debounced update (500ms like NoteEditor)
  useEffect(() => {
    const timer = setTimeout(() => {
      Object.entries(localValues).forEach(([field, value]) => {
        if (value !== plugin[field as keyof Plugin]) {
          onUpdate(field as any, value)
        }
      })
    }, 500)
    return () => clearTimeout(timer)
  }, [localValues, plugin, onUpdate])

  const handleChange = (field: string, value: string): void => {
    setLocalValues(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="w-full space-y-4">
      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Knowledge Base
        </label>
        <p className="text-xs text-muted-foreground mt-1">
          Document how to use this plugin effectively
        </p>
      </div>

      <Tabs defaultValue="description" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="description">Description</TabsTrigger>
          <TabsTrigger value="how_to">How To</TabsTrigger>
          <TabsTrigger value="best_practices">Best Practices</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
        </TabsList>

        <TabsContent value="description" className="mt-4">
          <TextareaAutosize
            minRows={3}
            maxRows={12}
            value={localValues.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="What does this plugin do? (e.g., 'Analog-modeled compressor with VCA, FET, and Opto modes')"
            className="w-full bg-secondary/50 border border-border rounded-md p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none transition-all"
          />
        </TabsContent>

        <TabsContent value="how_to" className="mt-4">
          <TextareaAutosize
            minRows={3}
            maxRows={12}
            value={localValues.how_to}
            onChange={(e) => handleChange('how_to', e.target.value)}
            placeholder="How to use this plugin? (e.g., 'Start with Gentle preset. Adjust ratio for transparency. Use sidechain for ducking.')"
            className="w-full bg-secondary/50 border border-border rounded-md p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none transition-all"
          />
        </TabsContent>

        <TabsContent value="best_practices" className="mt-4">
          <TextareaAutosize
            minRows={3}
            maxRows={12}
            value={localValues.best_practices}
            onChange={(e) => handleChange('best_practices', e.target.value)}
            placeholder="Dos and don'ts (e.g., 'DO: Use parallel compression for drums. DON'T: Over-compress vocals - aim for 2-3dB GR max.')"
            className="w-full bg-secondary/50 border border-border rounded-md p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none transition-all"
          />
        </TabsContent>

        <TabsContent value="notes" className="mt-4">
          <TextareaAutosize
            minRows={3}
            maxRows={12}
            value={localValues.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            placeholder="Personal notes and reminders..."
            className="w-full bg-secondary/50 border border-border rounded-md p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none transition-all"
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
