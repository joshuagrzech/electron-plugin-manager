import { useState } from 'react'
import { Download, Upload, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { cn } from '../lib/utils'

interface ImportResult {
  success: boolean
  imported: number
  skipped: number
  errors: Array<{ id: string; error: string }>
  total: number
  canceled?: boolean
}

export function CSVExportImport() {
  const [isExporting, setIsExporting] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [exportMessage, setExportMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [showImportDetails, setShowImportDetails] = useState(false)

  const handleExport = async () => {
    setIsExporting(true)
    setExportMessage(null)
    try {
      const result = await window.api.csv.exportPlugins()
      if (result.success) {
        setExportMessage({
          type: 'success',
          text: `Plugins exported successfully to ${result.filePath}`
        })
      } else if (!result.canceled) {
        setExportMessage({
          type: 'error',
          text: 'Failed to export plugins'
        })
      }
    } catch (error) {
      setExportMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Unknown error occurred'
      })
    } finally {
      setIsExporting(false)
    }
  }

  const handleImport = async () => {
    setIsImporting(true)
    setImportResult(null)
    try {
      const result = await window.api.csv.importPlugins()
      if (!result.canceled) {
        setImportResult(result)
        setShowImportDetails(result.errors.length > 0 || result.skipped > 0)
      }
    } catch (error) {
      setImportResult({
        success: false,
        imported: 0,
        skipped: 0,
        errors: [{
          id: 'unknown',
          error: error instanceof Error ? error.message : 'Unknown error occurred'
        }],
        total: 0
      })
      setShowImportDetails(true)
    } finally {
      setIsImporting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
        <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-4">CSV Import/Export</h3>

        <div className="flex gap-3 mb-4">
          <button
            onClick={handleExport}
            disabled={isExporting || isImporting}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors',
              'bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            {isExporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            Export Plugins to CSV
          </button>

          <button
            onClick={handleImport}
            disabled={isImporting || isExporting}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors',
              'bg-green-500 text-white hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            {isImporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            Import Plugins from CSV
          </button>
        </div>

        {exportMessage && (
          <div className={cn(
            'flex gap-3 p-3 rounded-lg mb-4',
            exportMessage.type === 'success'
              ? 'bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800'
              : 'bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800'
          )}>
            {exportMessage.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            )}
            <p className={cn(
              'text-sm',
              exportMessage.type === 'success'
                ? 'text-green-800 dark:text-green-300'
                : 'text-red-800 dark:text-red-300'
            )}>
              {exportMessage.text}
            </p>
          </div>
        )}

        {importResult && (
          <div className="space-y-3">
            <div className={cn(
              'flex gap-3 p-3 rounded-lg border',
              importResult.success && importResult.imported > 0
                ? 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800'
                : 'bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800'
            )}>
              {importResult.success && importResult.imported > 0 ? (
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <p className={cn(
                  'text-sm font-medium',
                  importResult.success && importResult.imported > 0
                    ? 'text-green-800 dark:text-green-300'
                    : 'text-yellow-800 dark:text-yellow-300'
                )}>
                  Import completed: {importResult.imported} imported, {importResult.skipped} skipped, {importResult.errors.length} failed
                </p>
                <p className="text-xs opacity-75 mt-1">
                  Total rows: {importResult.total}
                </p>
              </div>
              {(importResult.errors.length > 0 || importResult.skipped > 0) && (
                <button
                  onClick={() => setShowImportDetails(!showImportDetails)}
                  className="text-xs font-medium underline hover:no-underline px-2 py-1 -mr-1"
                >
                  {showImportDetails ? 'Hide' : 'Show'} Details
                </button>
              )}
            </div>

            {showImportDetails && (importResult.errors.length > 0 || importResult.skipped > 0) && (
              <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3 space-y-2 max-h-64 overflow-y-auto">
                {importResult.skipped > 0 && (
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-medium">Skipped:</span> {importResult.skipped} plugins (already exist)
                  </div>
                )}

                {importResult.errors.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-red-600 dark:text-red-400">
                      Errors ({importResult.errors.length}):
                    </p>
                    {importResult.errors.map((error, idx) => (
                      <div key={idx} className="text-xs text-slate-600 dark:text-slate-400 pl-2 border-l border-red-300 dark:border-red-700">
                        <span className="font-mono text-red-600 dark:text-red-400">{error.id}:</span> {error.error}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        <strong>Export:</strong> Creates a CSV file with all plugin information including metadata, notes, tags, and knowledge base content.
        <br />
        <strong>Import:</strong> Loads plugins from a CSV file. Use the skip existing option to avoid overwriting existing plugins.
      </p>
    </div>
  )
}
