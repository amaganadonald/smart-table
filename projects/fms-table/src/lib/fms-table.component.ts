import { filter } from 'rxjs';
import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnChanges, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ColumnDef, RowData } from './utils';
import { FilterOverlayComponent } from './filterOverlayComponent';
import { Overlay, OverlayRef, OverlayPositionBuilder } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { FmsTableService } from './fms-table.service';



@Component({
  selector: 'lib-fms-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './fms-table.component.html',
  styles: ``
})
export class FmsTableComponent implements OnChanges, OnInit {
  
  @Input() columns: ColumnDef[] = [];
  @Input() data: RowData[] = [];

  sortKey: string | null = null;
  sortDirection: 'asc' | 'desc' | null = null;

  overlayRef?: OverlayRef;
  selectedRows: Set<RowData> = new Set();

  filters: Record<string, any> = {};
  filteredData: RowData[] = [];

  fmsTableService = inject(FmsTableService);

  overlayVisible = false;
  overlayField: string | null = null;
  overlayType: 'text' | 'number' | 'date' | 'checkbox' = 'text';
  overlayValue: any = '';

  constructor(private readonly overlay: Overlay, private readonly posBuilder: OverlayPositionBuilder
  ) {
    
  }

  ngOnChanges() {
    this.applySort();
  }

  ngOnInit() {
    // Charger les filtres depuis localStorage
    this.filteredData = this.data;
    this.filters = this.fmsTableService.loadFilters(this.columns);
    this.applyFilters();
  }

  updateFilter(dataSelected: { field: string; value: any; type: ColumnDef['type'] }) {
    this.filters = this.fmsTableService.saveFilters(dataSelected, this.columns);
    this.applyFilters();
  }

  applyFilters() {
    this.filteredData = this.matchFilter(this.data, this.filters);
    console.log(this.filteredData);
  }

  resetFilters() {
    this.filters = {};
    this.fmsTableService.clearFilters();
    this.applyFilters();
  }

  onSort(key: string) {
    console.log(this.sortDirection)
    if (this.sortKey === key) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = key;
      this.sortDirection = 'asc';
    }
    this.applySort();
  }

  applySort() {
    if (this.sortKey && this.sortDirection) {
      this.filteredData.sort((a, b) => {
        const aVal = a[this.sortKey!];
        const bVal = b[this.sortKey!];
        let comparison = 0;
        if (aVal > bVal) {
          comparison = 1;
        } else if (aVal < bVal) {
          comparison = -1;
        }
        return this.sortDirection === 'asc' ? comparison : -comparison;
      });
    }
  }

  matchFilterWithCondition<T extends Record<string, any>>(doc: T, filter: Record<string, any>): boolean {
  return Object.entries(filter).every(([key, condition]) => {
    const docValue = doc[key];
    if (condition == null || condition === '') return true;

    if (typeof condition === 'object' && !(condition instanceof Date)) {
      if ('$like' in condition && typeof docValue === 'string') {
        return docValue.toLowerCase().includes(condition.$like.toLowerCase());
      }
      if ('$in' in condition && Array.isArray(condition.$in)) {
        return condition.$in.includes(docValue);
      }
      if ('$eq' in condition) return docValue === condition.$eq;
      if ('$gte' in condition) return docValue >= condition.$gte;
      if ('$lte' in condition) return docValue <= condition.$lte;
    }

    return docValue === condition;
  });
}


  matchFilters<T extends Record<string, any>>(
  rows: RowData[],
  filter: Partial<T>
  ): RowData[] {
    return Object.keys(filter).reduce((filteredRows, key) => {
      if (filter[key] != null && filter[key].length > 0) {
        const filterValue = filter[key];
        return filteredRows.filter(row => filterValue.includes(row[key]));
      }
      return filteredRows;
    }, rows);
  }

  resolvePath(obj: any, path: string): any {
    return path.split('.').reduce((acc, key) => (acc ? acc[key] : undefined), obj);
  }


  matchFilter<T extends Record<string, any>>(
    rows: RowData[],
    filter: Partial<T>
  ): RowData[] {
  return Object.keys(filter).reduce((filteredRows, key) => {
    const filterValue = filter[key];

    if (filterValue == null || (Array.isArray(filterValue) && filterValue.length === 0)) {
      return filteredRows; // pas de filtre actif
    }

    return filteredRows.filter(row => {
      const rowValue = this.resolvePath(row, key); // support clé imbriquée

      // ✅ Texte : substring insensitive
      if (typeof filterValue === 'string') {
        if (typeof rowValue !== 'string') return false;
        return rowValue.toLowerCase().includes(filterValue.toLowerCase());
      }

      // ✅ Tableau de valeurs (checkbox)
      if (Array.isArray(filterValue)) {
        return filterValue.includes(rowValue);
      }

      // ✅ Date exacte
      if ((filterValue as any) instanceof Date) {
        if (!(rowValue instanceof Date)) {
          const parsed = new Date(rowValue);
          return parsed.toDateString() === filterValue.toDateString();
        }
        return rowValue.toDateString() === filterValue.toDateString();
      }

      // ✅ Intervalle de dates { from: Date, to: Date }
      if (
        typeof filterValue === 'object' &&
        (filterValue as any).from instanceof Date &&
        (filterValue as any).to instanceof Date
      ) {
        const parsed = rowValue instanceof Date ? rowValue : new Date(rowValue);
        return parsed >= (filterValue as any).from && parsed <= (filterValue as any).to;
      }

      // ✅ JSON ou valeur exacte
      return rowValue === filterValue;
    });
  }, rows);
}



  openFilter(column: ColumnDef, event: MouseEvent) {
    if (this.overlayRef) {
      this.overlayRef.detach();
    }

    const positionStrategy = this.posBuilder
      .flexibleConnectedTo({ x: event.clientX, y: event.clientY })
      .withPositions([
        {
          originX: 'start',
          originY: 'bottom',
          overlayX: 'start',
          overlayY: 'top',
        },
      ]);

    this.overlayRef = this.overlay.create({
      positionStrategy,
      hasBackdrop: true,
      backdropClass: 'transparent-backdrop',
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    });

    const portal = new ComponentPortal(FilterOverlayComponent);
    const ref = this.overlayRef.attach(portal);
    const uniqueValues = Array.from(new Set(this.data.map(r => r[column.key])));

    ref.instance.column = column;
    ref.instance.values = uniqueValues;
    ref.instance.value = this.filters[column.key] ?? null;

    // écoute des changements
    ref.instance.filterChange.subscribe((value) => {
      this.applyFilter({ field: column.key, value, type: column.type });
    });

    ref.instance.closed.subscribe(() => this.overlayRef?.detach());
  }
  applyFilter(event: { field: string; value: any; type: ColumnDef['type'] }) {
    if (event.value === null || event.value === '' || event.value === undefined) {
      this.overlayRef?.detach();
    }
    this.updateFilter(event);
  }
  // 👇️ Vérifie si une ligne est sélectionnée
  isSelected(row: RowData): boolean {
    return this.selectedRows.has(row);
  }

  toggleSelection(row: RowData) {
    if (this.isSelected(row)) {
      this.selectedRows.delete(row);
    } else {
      this.selectedRows.add(row);
    }
  }

  // 👇️ Vérifie si toutes les lignes sont sélectionnées
  isAllSelected(): boolean {
    return this.filteredData.length > 0 &&
           this.filteredData.every(row => this.selectedRows.has(row));
  }

  toggleSelectAll() {
    if (this.isAllSelected()) {
      this.selectedRows.clear();
    } else {
      this.filteredData.forEach(row => this.selectedRows.add(row));
    }
  }

  hasActiveFilter(key: string): boolean {
    const value = this.filters[key];
    if (value == null) return false;

    // texte
    if (typeof value === 'string') return value.trim().length > 0;

    // tableau (checkbox)
    if (Array.isArray(value)) return value.length > 0;

    // date ou intervalle
    if (value instanceof Date) return true;
    if (typeof value === 'object' && (value.from || value.to)) return true;

    // booléen ou number
    if (typeof value === 'boolean' || typeof value === 'number') return true;

    return false;
  }

}
