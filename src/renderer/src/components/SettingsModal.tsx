import React from 'react'
import { usePluginStore } from '../store/usePluginStore'
import { YabridgeSettings } from './YabridgeSettings'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'

export function SettingsModal(): React.ReactElement {
  const { isSettingsOpen, setSettingsOpen } = usePluginStore()
  const isLinux = window.api.platform === 'linux'

  return (
    <Dialog open={isSettingsOpen} onOpenChange={setSettingsOpen}>
      <DialogContent className="sm:max-w-[700px] bg-background/95 backdrop-blur-xl border-border">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>
            Configure global application preferences and plugin bridges.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4">
           {isLinux ? (
             <Tabs defaultValue="yabridge" className="w-full">
               <TabsList className="grid w-full grid-cols-2">
                 <TabsTrigger value="general" disabled>General</TabsTrigger>
                 <TabsTrigger value="yabridge">Yabridge</TabsTrigger>
               </TabsList>
               <TabsContent value="general">
                 <div className="p-4 text-center text-muted-foreground text-sm italic">
                   General settings coming soon.
                 </div>
               </TabsContent>
               <TabsContent value="yabridge" className="mt-4 border rounded-md p-4 bg-muted/20">
                 <YabridgeSettings />
               </TabsContent>
             </Tabs>
           ) : (
             <div className="p-4 text-center text-muted-foreground">
               No settings available for this platform yet.
             </div>
           )}
        </div>
      </DialogContent>
    </Dialog>
  )
}