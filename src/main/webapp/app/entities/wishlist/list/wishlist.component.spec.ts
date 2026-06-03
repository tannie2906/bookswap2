import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';

import { WishlistService } from '../service/wishlist.service';

import { WishlistComponent } from './wishlist.component';

describe('Wishlist Management Component', () => {
  let comp: WishlistComponent;
  let fixture: ComponentFixture<WishlistComponent>;
  let service: WishlistService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes([{ path: 'wishlist', component: WishlistComponent }]), HttpClientTestingModule],
      declarations: [WishlistComponent],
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
      .overrideTemplate(WishlistComponent, '')
      .compileComponents();

    fixture = TestBed.createComponent(WishlistComponent);
    comp = fixture.componentInstance;
    service = TestBed.inject(WishlistService);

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
    expect(comp.wishlists?.[0]).toEqual(expect.objectContaining({ id: 123 }));
  });

  describe('trackId', () => {
    it('Should forward to wishlistService', () => {
      const entity = { id: 123 };
      jest.spyOn(service, 'getWishlistIdentifier');
      const id = comp.trackId(0, entity);
      expect(service.getWishlistIdentifier).toHaveBeenCalledWith(entity);
      expect(id).toBe(entity.id);
    });
  });
});
