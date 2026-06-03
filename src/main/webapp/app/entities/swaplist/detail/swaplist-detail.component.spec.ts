import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

import { SwaplistDetailComponent } from './swaplist-detail.component';

describe('Swaplist Management Detail Component', () => {
  let comp: SwaplistDetailComponent;
  let fixture: ComponentFixture<SwaplistDetailComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SwaplistDetailComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { data: of({ swaplist: { id: 123 } }) },
        },
      ],
    })
      .overrideTemplate(SwaplistDetailComponent, '')
      .compileComponents();
    fixture = TestBed.createComponent(SwaplistDetailComponent);
    comp = fixture.componentInstance;
  });

  describe('OnInit', () => {
    it('Should load swaplist on init', () => {
      // WHEN
      comp.ngOnInit();

      // THEN
      expect(comp.swaplist).toEqual(expect.objectContaining({ id: 123 }));
    });
  });
});
