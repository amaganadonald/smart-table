import { Injectable } from '@angular/core';
import { ColumnDef } from './utils';
import { filter } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FmsTableService {

  private readonly storageKey = 'tableFilters';
  constructor() { }

  saveFilters(dataSelected: { field: string; value: any; type: ColumnDef['type'] }, column: ColumnDef[]): Record<string, any> {
    const dataSelectedValue: any = dataSelected.value;
    console.log(dataSelectedValue);
    if (localStorage.getItem('tableFilters') === null || localStorage.getItem('tableFilters') === undefined) {
      let filter: any = null;
      column.forEach(element => {
        if(element.filter && element.key === dataSelected.field) {
          filter = { ...filter, [element.key]: dataSelectedValue };
        } else if (element.filter) {
          filter = { ...filter, [element.key]: [] };
        }
      });
      localStorage.setItem(this.storageKey, JSON.stringify(filter));
    } else {
      const storedFilters = localStorage.getItem(this.storageKey);
      const actualFilters = storedFilters ? JSON.parse(storedFilters) as Record<string, any> : {};
      Object.keys(actualFilters).forEach(key => {
        if (key === dataSelected.field) 
          actualFilters[key] = dataSelectedValue;
      });
      localStorage.setItem(this.storageKey, JSON.stringify(actualFilters));
      return actualFilters;
    }
   return filter;
  }

  loadFilters(column: ColumnDef[]): Record<string, any> {
    if (localStorage.getItem('tableFilters') === null || localStorage.getItem('tableFilters') === undefined) {
      let filter: any = null;
      column.forEach(element => {
        if (element.filter)
          filter = { ...filter, [element.key]: [] };
      });
      localStorage.setItem(this.storageKey, JSON.stringify(filter));
      return filter;
    } else {
      const saved = localStorage.getItem(this.storageKey);
      return saved ? JSON.parse(saved) : {};
    }
  }


  clearFilters() {
    localStorage.removeItem(this.storageKey);
  }
}
