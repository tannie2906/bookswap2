import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';

import { SwapService } from '../service/swap.service';

import { SwapComponent } from './swap.component';

describe('Swap Management Component', () => {
  let comp: SwapComponent;
  let fixture: ComponentFixture<SwapComponent>;
  let service: SwapService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes([{ path: 'swap', component: SwapComponent }]), HttpClientTestingModule],
      declarations: [SwapComponent],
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
      .overrideTemplate(SwapComponent, '')
      .compileComponents();

    fixture = TestBed.createComponent(SwapComponent);
    comp = fixture.componentInstance;
    service = TestBed.inject(SwapService);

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
    expect(comp.swaps?.[0]).toEqual(expect.objectContaining({ id: 123 }));
  });

  describe('trackId', () => {
    it('Should forward to swapService', () => {
      const entity = { id: 123 };
      jest.spyOn(service, 'getSwapIdentifier');
      const id = comp.trackId(0, entity);
      expect(service.getSwapIdentifier).toHaveBeenCalledWith(entity);
      expect(id).toBe(entity.id);
    });
  });
});
