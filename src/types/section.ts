export interface Column {
  key: string;
  label: string;
}

export interface Row {
  id: string;
  [key: string]: unknown;
}

export interface Section {
  id: string;
  title: string;
  columns: Column[];
  rows: Row[];
}

export interface SectionFormData {
  title: string;
  columns: Column[];
  rows: Row[];
}
