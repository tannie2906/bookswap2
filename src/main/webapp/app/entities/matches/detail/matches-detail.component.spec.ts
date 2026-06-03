import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

import { MatchesDetailComponent } from './matches-detail.component';

describe('Matches Management Detail Component', () => {
  let comp: MatchesDetailComponent;
  let fixture: ComponentFixture<MatchesDetailComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MatchesDetailComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { data: of({ matches: { id: 123 } }) },
        },
      ],
    })
      .overrideTemplate(MatchesDetailComponent, '')
      .compileComponents();
    fixture = TestBed.createComponent(MatchesDetailComponent);
    comp = fixture.componentInstance;
  });

  describe('OnInit', () => {
    it('Should load matches on init', () => {
      // WHEN
      comp.ngOnInit();

      // THEN
      expect(comp.matches).toEqual(expect.objectContaining({ id: 123 }));
    });
  });
});
