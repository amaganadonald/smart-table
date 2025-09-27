import { TestBed } from '@angular/core/testing';

import { FmsTableService } from './fms-table.service';

describe('FmsTableService', () => {
  let service: FmsTableService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FmsTableService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
