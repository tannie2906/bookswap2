import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';

import { MatchesService } from '../service/matches.service';

import { MatchesComponent } from './matches.component';

describe('Matches Management Component', () => {
  let comp: MatchesComponent;
  let fixture: ComponentFixture<MatchesComponent>;
  let service: MatchesService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes([{ path: 'matches', component: MatchesComponent }]), HttpClientTestingModule],
      declarations: [MatchesComponent],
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
      .overrideTemplate(MatchesComponent, '')
      .compileComponents();

    fixture = TestBed.createComponent(MatchesComponent);
    comp = fixture.componentInstance;
    service = TestBed.inject(MatchesService);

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
    expect(comp.matches?.[0]).toEqual(expect.objectContaining({ id: 123 }));
  });

  describe('trackId', () => {
    it('Should forward to matchesService', () => {
      const entity = { id: 123 };
      jest.spyOn(service, 'getMatchesIdentifier');
      const id = comp.trackId(0, entity);
      expect(service.getMatchesIdentifier).toHaveBeenCalledWith(entity);
      expect(id).toBe(entity.id);
    });
  });
});
