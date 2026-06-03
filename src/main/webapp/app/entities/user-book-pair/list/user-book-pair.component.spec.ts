import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';

import { UserBookPairService } from '../service/user-book-pair.service';

import { UserBookPairComponent } from './user-book-pair.component';

describe('UserBookPair Management Component', () => {
  let comp: UserBookPairComponent;
  let fixture: ComponentFixture<UserBookPairComponent>;
  let service: UserBookPairService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes([{ path: 'user-book-pair', component: UserBookPairComponent }]), HttpClientTestingModule],
      declarations: [UserBookPairComponent],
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
      .overrideTemplate(UserBookPairComponent, '')
      .compileComponents();

    fixture = TestBed.createComponent(UserBookPairComponent);
    comp = fixture.componentInstance;
    service = TestBed.inject(UserBookPairService);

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
    expect(comp.userBookPairs?.[0]).toEqual(expect.objectContaining({ id: 123 }));
  });

  describe('trackId', () => {
    it('Should forward to userBookPairService', () => {
      const entity = { id: 123 };
      jest.spyOn(service, 'getUserBookPairIdentifier');
      const id = comp.trackId(0, entity);
      expect(service.getUserBookPairIdentifier).toHaveBeenCalledWith(entity);
      expect(id).toBe(entity.id);
    });
  });
});
