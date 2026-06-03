import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';

import { SwaplistService } from '../service/swaplist.service';

import { SwaplistComponent } from './swaplist.component';

describe('Swaplist Management Component', () => {
  let comp: SwaplistComponent;
  let fixture: ComponentFixture<SwaplistComponent>;
  let service: SwaplistService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes([{ path: 'swaplist', component: SwaplistComponent }]), HttpClientTestingModule],
      declarations: [SwaplistComponent],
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
      .overrideTemplate(SwaplistComponent, '')
      .compileComponents();

    fixture = TestBed.createComponent(SwaplistComponent);
    comp = fixture.componentInstance;
    service = TestBed.inject(SwaplistService);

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
    expect(comp.swaplists?.[0]).toEqual(expect.objectContaining({ id: 123 }));
  });

  describe('trackId', () => {
    it('Should forward to swaplistService', () => {
      const entity = { id: 123 };
      jest.spyOn(service, 'getSwaplistIdentifier');
      const id = comp.trackId(0, entity);
      expect(service.getSwaplistIdentifier).toHaveBeenCalledWith(entity);
      expect(id).toBe(entity.id);
    });
  });
});
