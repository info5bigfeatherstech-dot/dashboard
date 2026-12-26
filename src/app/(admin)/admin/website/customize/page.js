"use client";

import { useEffect } from "react";
import { Save, Globe } from "lucide-react";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SectionList from "@/components/website-builder/SectionList";
import SectionEditor from "@/components/website-builder/SectionEditor";
import ThemeSettings from "@/components/website-builder/ThemeSettings";
import LivePreview from "@/components/website-builder/LivePreview";
import { useWebsiteConfig, useSaveWebsiteConfig } from "@/hooks/useWebsite";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";

export default function WebsiteCustomizePage() {
  const { data: cfgRes } = useWebsiteConfig();
  const saveConfig = useSaveWebsiteConfig();

  const config = useWebsiteBuilderStore((s) => s.config);
  const activePageId = useWebsiteBuilderStore((s) => s.activePageId);
  const selectedSectionId = useWebsiteBuilderStore((s) => s.selectedSectionId);
  const setConfig = useWebsiteBuilderStore((s) => s.setConfig);
  const setActivePage = useWebsiteBuilderStore((s) => s.setActivePage);

  useEffect(() => {
    if (cfgRes?.data) {
      setConfig(cfgRes.data);
    }
  }, [cfgRes, setConfig]);

  const activePage =
    config.pages.find((p) => p.id === activePageId) || config.pages[0];
  const selectedSection = activePage?.sections?.find(
    (s) => s.id === selectedSectionId
  );

  const handleSave = (publish = false) => {
    saveConfig.mutate(config, {
      onSuccess: () => {
        toast.success(
          publish ? "Storefront published!" : "Draft saved successfully."
        );
      },
      onError: (err) => {
        toast.error(err?.message || "Failed to save configuration.");
      },
    });
  };

  const settingsPanel = (
    <Tabs defaultValue="section" className="w-full">
      <TabsList className="grid w-full grid-cols-2 mb-4">
        <TabsTrigger value="section">Section</TabsTrigger>
        <TabsTrigger value="theme">Theme</TabsTrigger>
      </TabsList>
      <TabsContent value="section">
        <SectionEditor
          section={selectedSection}
          selectedSectionId={selectedSectionId}
        />
      </TabsContent>
      <TabsContent value="theme">
        <ThemeSettings />
      </TabsContent>
    </Tabs>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] bg-page">
      {/* Customizer Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-4 py-2.5">
        <div className="flex items-center gap-3">
          <h1 className="text-base font-semibold text-foreground">
            Customize Storefront
          </h1>
          <Select value={activePage?.id} onValueChange={setActivePage}>
            <SelectTrigger className="h-8 w-40 text-xs">
              <SelectValue placeholder="Select page" />
            </SelectTrigger>
            <SelectContent>
              {config.pages.map((p) => (
                <SelectItem key={p.id} value={p.id} className="text-xs">
                  {p.name} ({p.slug})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-1.5"
            disabled={saveConfig.isPending}
            onClick={() => handleSave(false)}
          >
            <Save className="h-3.5 w-3.5" />
            Save draft
          </Button>
          <Button
            type="button"
            size="sm"
            className="h-8 gap-1.5"
            disabled={saveConfig.isPending}
            onClick={() => handleSave(true)}
          >
            <Globe className="h-3.5 w-3.5" />
            Publish
          </Button>
        </div>
      </div>

      {/* Desktop 3-Panel Layout */}
      <div className="hidden lg:grid lg:grid-cols-[260px_1fr_300px] flex-1 min-h-0">
        <aside className="border-r border-border bg-background p-4 overflow-y-auto">
          <SectionList sections={activePage?.sections || []} />
        </aside>

        <section className="min-w-0 min-h-0 h-full overflow-hidden">
          <LivePreview page={activePage} />
        </section>

        <aside className="border-l border-border bg-background p-4 overflow-y-auto">
          {settingsPanel}
        </aside>
      </div>

      {/* Mobile / Tablet Tabbed Layout */}
      <div className="flex-1 flex flex-col min-h-0 lg:hidden">
        <Tabs defaultValue="preview" className="flex-1 flex flex-col min-h-0">
          <TabsList className="grid grid-cols-3 rounded-none border-b border-border bg-background">
            <TabsTrigger value="sections">Sections</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="sections" className="flex-1 overflow-y-auto bg-background p-4 m-0">
            <SectionList sections={activePage?.sections || []} />
          </TabsContent>
          <TabsContent value="preview" className="flex-1 overflow-hidden m-0">
            <LivePreview page={activePage} />
          </TabsContent>
          <TabsContent value="settings" className="flex-1 overflow-y-auto bg-background p-4 m-0">
            {settingsPanel}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
