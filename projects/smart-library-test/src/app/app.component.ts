import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ColumnDef, FmsTableComponent, RowData } from 'fms-table';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, FmsTableComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'smart-library-test';
   cols: ColumnDef[] = [
    { key: 'name', label: 'Nom', type: 'text', filter: true, sortable: true },
    { key: 'lastname', label: 'lastname', type: 'checkbox', filter: true, sortable: true },
    { key: 'birthdate', label: 'Date de naissance', type: 'date', filter: true, sortable: true },
    { key: 'active', label: 'Actif', type: 'boolean', filter: false, sortable: true },
    { key: 'status', label: 'Statut', type: 'checkbox', options: ['En cours', 'Terminé', 'Annulé'], filter: true, sortable: true },
  ];

  rows: RowData[] = [
    { name: 'Alice', lastname: 'Alice pat', birthdate: '1990-05-12', active: true, status: 'En cours' },
    { name: 'Bob', lastname: 'Donald amagana', birthdate: '1985-09-03', active: false, status: 'Terminé' },
    { name: 'Charlie', lastname: 'Charlie dash', birthdate: '2000-01-01', active: true, status: 'Annulé' },
    { name: 'Donald', lastname: 'Donald amagana', birthdate: '2000-01-01', active: true, status: 'En cours' },
    { name: 'Laurice', lastname: 'Laurice Abo', birthdate: '2000-01-01', active: true, status: 'En cours' },
    { name: 'Precieux', lastname: 'Precieux ariel', birthdate: '2000-01-01', active: true, status: 'Annulé' },
    { name: 'Chloe', lastname: 'Chloe Ewande', birthdate: '2000-01-01', active: true, status: 'Terminé' },
    { name: 'Evann', lastname: 'Evann Noe', birthdate: '2000-01-01', active: true, status: 'Annulé' },
    { name: 'Fabrice', lastname: 'Fabrice Moubou', birthdate: '2025-09-27', active: true, status: 'En cours' },
    { name: 'Gaston', lastname: 'Gaston Moubou', birthdate: '2025-09-27', active: true, status: 'Terminé' },
    { name: 'Hugo', lastname: 'Hugo Liso', birthdate: '2025-09-27', active: true, status: 'En cours' },
    { name: 'Isabelle', lastname: 'Isabelle Moubou', birthdate: '2025-09-27', active: true, status: 'Annulé' },
    { name: 'Julien', lastname: 'Julien Moubou', birthdate: '2025-09-27', active: true, status: 'Terminé' },
    { name: 'Kevin', lastname: 'Kevin Moubou', birthdate: '2025-09-27', active: true, status: 'En cours' },
    { name: 'Laurent', lastname: 'Laurent Moubou', birthdate: '2025-09-27', active: true, status: 'Annulé' },
    { name: 'Monique', lastname: 'Monique Moubou', birthdate: '2025-09-27', active: true, status: 'Terminé' },
    { name: 'Nathalie', lastname: 'Nathalie Moubou', birthdate: '2025-09-27', active: true, status: 'En cours' },
  ];
}
