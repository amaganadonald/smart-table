import { CommonModule } from "@angular/common";
import { Component, Input, Output, EventEmitter } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ColumnDef } from "./utils";


@Component({
  selector: 'app-filter-overlay',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-4 bg-white rounded shadow w-64 border border-gray-200">
      <h3 class="font-semibold mb-2 text-sm">Filtrer : {{ column.label }}</h3>

     <ng-container [ngSwitch]="column.type">

  <!-- Texte -->
   <div *ngSwitchCase="'text'" class="mx-auto flex max-w-sm items-center gap-x-4 rounded-xl bg-white p-6 shadow-lg outline outline-black/5 dark:bg-slate-800 dark:shadow-none dark:-outline-offset-1 dark:outline-white/10">
    <div>
        <input  type="text" class="input input-sm w-full border p-1"
         [(ngModel)]="value" />
    </div>
    </div>
 

  <!-- Date -->
  <input *ngSwitchCase="'date'" type="date" class="input input-sm w-full border p-1"
         [(ngModel)]="value" />

  <!-- Booléen -->
  <select *ngSwitchCase="'boolean'" class="input input-sm w-full border p-1"
          [(ngModel)]="value">
    <option [ngValue]="true">Oui</option>
    <option [ngValue]="false">Non</option>
  </select>

  <!-- Checkbox multiple -->
  <div *ngSwitchCase="'checkbox'" class="flex flex-col gap-1 max-h-48 overflow-y-auto">
    <label *ngFor="let opt of values">
      <input type="checkbox" [value]="opt"
                 [checked]="value.includes(opt)"
                 (change)="onToggle(opt, $event)" />
      <span class="ml-2">{{ opt }}</span>
    </label>
  </div>

</ng-container>

      <div class="mt-4 flex justify-end gap-2">
        <button class="text-sm px-2 py-1 bg-blue-600 text-white rounded" (click)="apply()">Appliquer</button>
        <button class="text-sm px-2 py-1 bg-gray-300 rounded" (click)="closed.emit()">Fermer</button>
      </div>
    </div>
  `,
})
export class FilterOverlayComponent {
  @Input() column!: ColumnDef;
  @Input() field!: string;
  @Input() type: 'text' | 'number' | 'date' | 'checkbox' = 'text';
  @Input() value: any[] = [];
  @Output() filterChange = new EventEmitter<any[]>();
  @Input() values: any[] = [];
  @Output() closed = new EventEmitter<void>();

   onToggle(opt: any, event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      this.value = [...this.value, opt];
    } else {
      this.value = this.value.filter(v => v !== opt);
    }
  }

  apply() {
    this.filterChange.emit(this.value);
  }

  clear() {
    this.value = [];
    this.filterChange.emit(this.value);
  }

}
