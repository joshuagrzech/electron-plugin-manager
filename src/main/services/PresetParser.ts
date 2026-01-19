import fs from 'fs'
import path from 'path'

export interface PresetMetadata {
  name: string
  author?: string
  version?: string
  category?: string
  notes?: string
  content: string
}

export class PresetParser {
  public async parse(filePath: string): Promise<PresetMetadata> {
    const ext = path.extname(filePath).toLowerCase()
    const content = await fs.promises.readFile(filePath, 'utf8')
    const name = path.basename(filePath, ext)

    let metadata: Partial<PresetMetadata> = { name, content }

    try {
      if (ext === '.json') {
        const json = JSON.parse(content)
        metadata = { ...metadata, ...this.extractFromJson(json) }
      } else if (ext === '.xml' || ext === '.aupreset') {
        metadata = { ...metadata, ...this.extractFromXmlHeuristic(content) }
      }
    } catch (error) {
      console.error(`Error parsing preset ${filePath}:`, error)
    }

    return metadata as PresetMetadata
  }

  private extractFromJson(json: Record<string, unknown>): Partial<PresetMetadata> {
    return {
      author: (json.author as string) || (json.creator as string) || (json.user as string),
      version: (json.version as string) || (json.pluginVersion as string),
      category: (json.category as string) || (json.type as string) || (json.tag as string),
      notes: (json.notes as string) || (json.comment as string) || (json.description as string)
    }
  }

  private extractFromXmlHeuristic(content: string): Partial<PresetMetadata> {
    // Simple regex-based extraction for common keys in XML/Plist
    const authorMatch = content.match(/<key>author<\/key>\s*<string>([^<]+)<\/string>/i)
    const categoryMatch = content.match(/<key>category<\/key>\s*<string>([^<]+)<\/string>/i)

    return {
      author: authorMatch ? authorMatch[1] : undefined,
      category: categoryMatch ? categoryMatch[1] : undefined
    }
  }
}
