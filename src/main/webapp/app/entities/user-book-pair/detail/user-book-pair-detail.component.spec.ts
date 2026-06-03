import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

import { UserBookPairDetailComponent } from './user-book-pair-detail.component';

describe('UserBookPair Management Detail Component', () => {
  let comp: UserBookPairDetailComponent;
  let fixture: ComponentFixture<UserBookPairDetailComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [UserBookPairDetailComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { data: of({ userBookPair: { id: 123 } }) },
        },
      ],
    })
      .overrideTemplate(UserBookPairDetailComponent, '')
      .compileComponents();
    fixture = TestBed.createComponent(UserBookPairDetailComponent);
    comp = fixture.componentInstance;
  });

  describe('OnInit', () => {
    it('Should load userBookPair on init', () => {
      // WHEN
      comp.ngOnInit();

      // THEN
      expect(comp.userBookPair).toEqual(expect.objectContaining({ id: 123 }));
    });
  });
});
