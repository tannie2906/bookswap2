import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

import { SwapRatingDetailComponent } from './swap-rating-detail.component';

describe('SwapRating Management Detail Component', () => {
  let comp: SwapRatingDetailComponent;
  let fixture: ComponentFixture<SwapRatingDetailComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SwapRatingDetailComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { data: of({ swapRating: { id: 123 } }) },
        },
      ],
    })
      .overrideTemplate(SwapRatingDetailComponent, '')
      .compileComponents();
    fixture = TestBed.createComponent(SwapRatingDetailComponent);
    comp = fixture.componentInstance;
  });

  describe('OnInit', () => {
    it('Should load swapRating on init', () => {
      // WHEN
      comp.ngOnInit();

      // THEN
      expect(comp.swapRating).toEqual(expect.objectContaining({ id: 123 }));
    });
  });
});
