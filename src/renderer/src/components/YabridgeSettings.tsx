import React, { useEffect } from 'react'
import { useYabridgeStore } from '../store/useYabridgeStore'
import { Button } from './ui/button'
import { Alert, AlertDescription, AlertTitle } from './ui/alert'
import { AlertCircle, RefreshCw, FolderPlus, Trash2 } from 'lucide-react'
import { ScrollArea } from './ui/scroll-area'
import { Badge } from './ui/badge'

export function YabridgeSettings(): React.ReactElement {
  const {
    installed,
    version,
    paths,
    checkInstallation,
    addPath,
    removePath,
    sync,
    isSyncing,
    syncOutput
  } = useYabridgeStore()

  useEffect(() => {
    checkInstallation()
  }, [checkInstallation])

  const handleAddPath = async (): Promise<void> => {
    const result = await window.api.selectDirectory()
    if (result && result.length > 0) {
      addPath(result[0])
    }
  }

  if (!installed) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Yabridge not found</AlertTitle>
        <AlertDescription>
          Please ensure yabridge and yabridgectl are installed and in your PATH.
          <Button
            variant="outline"
            size="sm"
            onClick={checkInstallation}
            className="mt-2 w-full border-red-500/50 hover:bg-red-500/10 text-red-200"
          >
            Check Again
          </Button>
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold tracking-tight">Configuration</h3>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className="font-mono text-xs">
              v{version || 'Unknown'}
            </Badge>
            <span className="text-xs text-muted-foreground">Installed</span>
          </div>
        </div>
        <Button
          onClick={sync}
          disabled={isSyncing}
          className="min-w-[120px]"
        >
          {isSyncing ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Syncing...
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              Sync Plugins
            </>
          )}
        </Button>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Monitored Paths</h4>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleAddPath}
          >
            <FolderPlus className="mr-2 h-3 w-3" />
            Add Path
          </Button>
        </div>

        <div className="bg-card border border-border rounded-lg overflow-hidden">
          {paths.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm italic">
              No paths configured. Add a directory containing Windows VSTs.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {paths.map((path) => (
                <div
                  key={path}
                  className="flex justify-between items-center p-3 text-sm font-mono group hover:bg-muted/50 transition-colors"
                >
                  <span className="truncate mr-4 text-foreground/90">{path}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removePath(path)}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-all"
                    title="Remove Path"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {syncOutput && (
        <div className="space-y-2">
          <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Sync Output</h4>
          <ScrollArea className="h-48 rounded-md border border-border bg-muted/30 p-4 font-mono text-xs text-muted-foreground">
            <pre className="whitespace-pre-wrap">{syncOutput}</pre>
          </ScrollArea>
        </div>
      )}
    </div>
  )
}