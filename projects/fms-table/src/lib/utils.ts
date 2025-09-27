export interface ColumnDef {
  key: string;
  label: string;
  type: 'text' | 'date' | 'boolean' | 'checkbox';
  options?: string[];
  filter: boolean;
  sortable: boolean;
}

export interface RowData {
  [key: string]: any;
}