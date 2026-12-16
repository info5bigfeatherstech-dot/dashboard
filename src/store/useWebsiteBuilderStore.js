"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { arrayMove } from "@dnd-kit/sortable";
import { INITIAL_WEBSITE_CONFIG, DEFAULT_SECTION_TEMPLATES } from "@/mock/website";

export const WEBSITE_CONFIG_STORAGE_KEY = "digital-showroom-website-config";

export const useWebsiteBuilderStore = create(
  persist(
    (set) => ({
      config: INITIAL_WEBSITE_CONFIG,
      activePageId: "page-home",
      selectedSectionId: "sec-1",
      device: "desktop", // "desktop" | "tablet" | "mobile"
      _hasHydrated: false,

      setHasHydrated: (state) => set({ _hasHydrated: state }),

      setConfig: (config) =>
        set((state) => ({
          config,
          activePageId:
            config.pages.find((p) => p.id === state.activePageId)?.id ||
            config.pages[0]?.id ||
            null,
        })),

      setActivePage: (pageId) =>
        set((state) => {
          const page = state.config.pages.find((p) => p.id === pageId);
          return {
            activePageId: pageId,
            selectedSectionId: page?.sections?.[0]?.id || null,
          };
        }),

      selectSection: (sectionId) => set({ selectedSectionId: sectionId }),

      setDevice: (device) => set({ device }),

      setTemplate: (templateId) =>
        set((state) => ({
          config: { ...state.config, template: templateId },
        })),

      updateTheme: (patch) =>
        set((state) => ({
          config: {
            ...state.config,
            theme: { ...state.config.theme, ...patch },
          },
        })),

      addSection: (type) =>
        set((state) => {
          const template = DEFAULT_SECTION_TEMPLATES[type];
          if (!template) return state;
          const newSec = {
            id: `sec-${Date.now()}`,
            type,
            visible: true,
            props: { ...template.props },
          };
          const pages = state.config.pages.map((p) =>
            p.id === state.activePageId
              ? { ...p, sections: [...p.sections, newSec] }
              : p
          );
          return {
            config: { ...state.config, pages },
            selectedSectionId: newSec.id,
          };
        }),

      removeSection: (sectionId) =>
        set((state) => {
          const pages = state.config.pages.map((p) =>
            p.id === state.activePageId
              ? { ...p, sections: p.sections.filter((s) => s.id !== sectionId) }
              : p
          );
          return {
            config: { ...state.config, pages },
            selectedSectionId:
              state.selectedSectionId === sectionId ? null : state.selectedSectionId,
          };
        }),

      toggleSectionVisibility: (sectionId) =>
        set((state) => ({
          config: {
            ...state.config,
            pages: state.config.pages.map((p) =>
              p.id === state.activePageId
                ? {
                    ...p,
                    sections: p.sections.map((s) =>
                      s.id === sectionId ? { ...s, visible: !s.visible } : s
                    ),
                  }
                : p
            ),
          },
        })),

      reorderSections: (activeId, overId) =>
        set((state) => {
          const pages = state.config.pages.map((p) => {
            if (p.id !== state.activePageId) return p;
            const oldIndex = p.sections.findIndex((s) => s.id === activeId);
            const newIndex = p.sections.findIndex((s) => s.id === overId);
            if (oldIndex === -1 || newIndex === -1) return p;
            return { ...p, sections: arrayMove(p.sections, oldIndex, newIndex) };
          });
          return { config: { ...state.config, pages } };
        }),

      updateSectionProps: (sectionId, patch) =>
        set((state) => ({
          config: {
            ...state.config,
            pages: state.config.pages.map((p) =>
              p.id === state.activePageId
                ? {
                    ...p,
                    sections: p.sections.map((s) =>
                      s.id === sectionId
                        ? { ...s, props: { ...s.props, ...patch } }
                        : s
                    ),
                  }
                : p
            ),
          },
        })),

      addPage: ({ name, slug }) =>
        set((state) => {
          const newPage = {
            id: `page-${Date.now()}`,
            name,
            slug: slug.startsWith("/") ? slug : `/${slug}`,
            status: "DRAFT",
            updatedAt: new Date().toISOString().slice(0, 10),
            sections: [
              {
                id: `sec-${Date.now()}`,
                type: "hero",
                visible: true,
                props: { ...DEFAULT_SECTION_TEMPLATES.hero.props, heading: name },
              },
            ],
          };
          return {
            config: { ...state.config, pages: [...state.config.pages, newPage] },
          };
        }),

      duplicatePage: (pageId) =>
        set((state) => {
          const target = state.config.pages.find((p) => p.id === pageId);
          if (!target) return state;
          const copy = {
            ...JSON.parse(JSON.stringify(target)),
            id: `page-${Date.now()}`,
            name: `${target.name} (Copy)`,
            slug: `${target.slug === "/" ? "/home" : target.slug}-copy`,
            status: "DRAFT",
            updatedAt: new Date().toISOString().slice(0, 10),
          };
          return {
            config: { ...state.config, pages: [...state.config.pages, copy] },
          };
        }),

      deletePage: (pageId) =>
        set((state) => {
          const remaining = state.config.pages.filter((p) => p.id !== pageId);
          return {
            config: { ...state.config, pages: remaining },
            activePageId:
              state.activePageId === pageId
                ? remaining[0]?.id || null
                : state.activePageId,
          };
        }),
    }),
    {
      name: WEBSITE_CONFIG_STORAGE_KEY,
      partialize: (state) => ({ config: state.config }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
