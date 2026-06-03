import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';

import { SwapRatingService } from '../service/swap-rating.service';

import { SwapRatingComponent } from './swap-rating.component';

describe('SwapRating Management Component', () => {
  let comp: SwapRatingComponent;
  let fixture: ComponentFixture<SwapRatingComponent>;
  let service: SwapRatingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes([{ path: 'swap-rating', component: SwapRatingComponent }]), HttpClientTestingModule],
      declarations: [SwapRatingComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              defaultSort: 'id,asc',
            }),
            queryParamMap: of(
              jest.requireActual('@angular/router').convertToParamMap({
                page: '1',
                size: '1',
                sort: 'id,desc',
              })
            ),
            snapshot: { queryParams: {} },
          },
        },
      ],
    })
      .overrideTemplate(SwapRatingComponent, '')
      .compileComponents();

    fixture = TestBed.createComponent(SwapRatingComponent);
    comp = fixture.componentInstance;
    service = TestBed.inject(SwapRatingService);

    const headers = new HttpHeaders();
    jest.spyOn(service, 'query').mockReturnValue(
      of(
        new HttpResponse({
          body: [{ id: 123 }],
          headers,
        })
      )
    );
  });

  it('Should call load all on init', () => {
    // WHEN
    comp.ngOnInit();

    // THEN
    expect(service.query).toHaveBeenCalled();
    expect(comp.swapRatings?.[0]).toEqual(expect.objectContaining({ id: 123 }));
  });

  describe('trackId', () => {
    it('Should forward to swapRatingService', () => {
      const entity = { id: 123 };
      jest.spyOn(service, 'getSwapRatingIdentifier');
      const id = comp.trackId(0, entity);
      expect(service.getSwapRatingIdentifier).toHaveBeenCalledWith(entity);
      expect(id).toBe(entity.id);
    });
  });
});
