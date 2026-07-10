import { TestBed } from '@angular/core/testing';

import { SessionService } from './session';

describe('SessionService', () => {
  let service: SessionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.get(SessionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
