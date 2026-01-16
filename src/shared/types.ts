export type PluginFormat = 'VST2' | 'VST3' | 'AU' | 'CLAP';

export interface Plugin {
  id: string;
  name: string;
  path: string;
  format: PluginFormat;
  manufacturer?: string;
  version?: string;
  scanned_at?: string;
}
