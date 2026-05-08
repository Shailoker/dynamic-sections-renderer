import { useState, useEffect, useCallback } from "react";
import type { Section, SectionFormData } from "@/types/section";

const STORAGE_KEY = "dynamic-sections-data";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadFromStorage(): Section[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveToStorage(sections: Section[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sections));
  } catch (error) {
    console.error("Failed to save sections:", error);
  }
}

export function useSections() {
  const [sections, setSections] = useState<Section[]>(() => loadFromStorage());

  useEffect(() => {
    saveToStorage(sections);
  }, [sections]);

  const createSection = useCallback((data: SectionFormData): Section => {
    const newSection: Section = {
      id: generateId(),
      title: data.title,
      columns: data.columns,
      rows: data.rows.map((row) => ({ ...row, id: row.id || generateId() })),
    };
    setSections((prev) => [...prev, newSection]);
    return newSection;
  }, []);

  const updateSection = useCallback((id: string, data: SectionFormData): void => {
    setSections((prev) =>
      prev.map((section) =>
        section.id === id
          ? {
              ...section,
              title: data.title,
              columns: data.columns,
              rows: data.rows,
            }
          : section
      )
    );
  }, []);

  const deleteSection = useCallback((id: string): void => {
    setSections((prev) => prev.filter((section) => section.id !== id));
  }, []);

  const getSection = useCallback(
    (id: string): Section | undefined => {
      return sections.find((section) => section.id === id);
    },
    [sections]
  );

  return {
    sections,
    createSection,
    updateSection,
    deleteSection,
    getSection,
  };
}
