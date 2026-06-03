import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject, from } from 'rxjs';

import { MatchesFormService } from './matches-form.service';
import { MatchesService } from '../service/matches.service';
import { IMatches } from '../matches.model';
import { IUserProfile } from 'app/entities/user-profile/user-profile.model';
import { UserProfileService } from 'app/entities/user-profile/service/user-profile.service';
import { ISwap } from 'app/entities/swap/swap.model';
import { SwapService } from 'app/entities/swap/service/swap.service';

import { MatchesUpdateComponent } from './matches-update.component';

describe('Matches Management Update Component', () => {
  let comp: MatchesUpdateComponent;
  let fixture: ComponentFixture<MatchesUpdateComponent>;
  let activatedRoute: ActivatedRoute;
  let matchesFormService: MatchesFormService;
  let matchesService: MatchesService;
  let userProfileService: UserProfileService;
  let swapService: SwapService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule.withRoutes([])],
      declarations: [MatchesUpdateComponent],
      providers: [
        FormBuilder,
        {
          provide: ActivatedRoute,
          useValue: {
            params: from([{}]),
          },
        },
      ],
    })
      .overrideTemplate(MatchesUpdateComponent, '')
      .compileComponents();

    fixture = TestBed.createComponent(MatchesUpdateComponent);
    activatedRoute = TestBed.inject(ActivatedRoute);
    matchesFormService = TestBed.inject(MatchesFormService);
    matchesService = TestBed.inject(MatchesService);
    userProfileService = TestBed.inject(UserProfileService);
    swapService = TestBed.inject(SwapService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('Should call userProfile query and add missing value', () => {
      const matches: IMatches = { id: 456 };
      const userProfile: IUserProfile = { id: 45758 };
      matches.userProfile = userProfile;

      const userProfileCollection: IUserProfile[] = [{ id: 90570 }];
      jest.spyOn(userProfileService, 'query').mockReturnValue(of(new HttpResponse({ body: userProfileCollection })));
      const expectedCollection: IUserProfile[] = [userProfile, ...userProfileCollection];
      jest.spyOn(userProfileService, 'addUserProfileToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ matches });
      comp.ngOnInit();

      expect(userProfileService.query).toHaveBeenCalled();
      expect(userProfileService.addUserProfileToCollectionIfMissing).toHaveBeenCalledWith(userProfileCollection, userProfile);
      expect(comp.userProfilesCollection).toEqual(expectedCollection);
    });

    it('Should call Swap query and add missing value', () => {
      const matches: IMatches = { id: 456 };
      const swaps: ISwap[] = [{ id: 42725 }];
      matches.swaps = swaps;

      const swapCollection: ISwap[] = [{ id: 83339 }];
      jest.spyOn(swapService, 'query').mockReturnValue(of(new HttpResponse({ body: swapCollection })));
      const additionalSwaps = [...swaps];
      const expectedCollection: ISwap[] = [...additionalSwaps, ...swapCollection];
      jest.spyOn(swapService, 'addSwapToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ matches });
      comp.ngOnInit();

      expect(swapService.query).toHaveBeenCalled();
      expect(swapService.addSwapToCollectionIfMissing).toHaveBeenCalledWith(
        swapCollection,
        ...additionalSwaps.map(expect.objectContaining)
      );
      expect(comp.swapsSharedCollection).toEqual(expectedCollection);
    });

    it('Should update editForm', () => {
      const matches: IMatches = { id: 456 };
      const userProfile: IUserProfile = { id: 24090 };
      matches.userProfile = userProfile;
      const swap: ISwap = { id: 77642 };
      matches.swaps = [swap];

      activatedRoute.data = of({ matches });
      comp.ngOnInit();

      expect(comp.userProfilesCollection).toContain(userProfile);
      expect(comp.swapsSharedCollection).toContain(swap);
      expect(comp.matches).toEqual(matches);
    });
  });

  describe('save', () => {
    it('Should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IMatches>>();
      const matches = { id: 123 };
      jest.spyOn(matchesFormService, 'getMatches').mockReturnValue(matches);
      jest.spyOn(matchesService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ matches });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: matches }));
      saveSubject.complete();

      // THEN
      expect(matchesFormService.getMatches).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(matchesService.update).toHaveBeenCalledWith(expect.objectContaining(matches));
      expect(comp.isSaving).toEqual(false);
    });

    it('Should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IMatches>>();
      const matches = { id: 123 };
      jest.spyOn(matchesFormService, 'getMatches').mockReturnValue({ id: null });
      jest.spyOn(matchesService, 'create').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ matches: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: matches }));
      saveSubject.complete();

      // THEN
      expect(matchesFormService.getMatches).toHaveBeenCalled();
      expect(matchesService.create).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('Should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IMatches>>();
      const matches = { id: 123 };
      jest.spyOn(matchesService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ matches });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(matchesService.update).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });

  describe('Compare relationships', () => {
    describe('compareUserProfile', () => {
      it('Should forward to userProfileService', () => {
        const entity = { id: 123 };
        const entity2 = { id: 456 };
        jest.spyOn(userProfileService, 'compareUserProfile');
        comp.compareUserProfile(entity, entity2);
        expect(userProfileService.compareUserProfile).toHaveBeenCalledWith(entity, entity2);
      });
    });

    describe('compareSwap', () => {
      it('Should forward to swapService', () => {
        const entity = { id: 123 };
        const entity2 = { id: 456 };
        jest.spyOn(swapService, 'compareSwap');
        comp.compareSwap(entity, entity2);
        expect(swapService.compareSwap).toHaveBeenCalledWith(entity, entity2);
      });
    });
  });
});
