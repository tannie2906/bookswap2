import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject, from } from 'rxjs';

import { SwapRatingFormService } from './swap-rating-form.service';
import { SwapRatingService } from '../service/swap-rating.service';
import { ISwapRating } from '../swap-rating.model';
import { IUserProfile } from 'app/entities/user-profile/user-profile.model';
import { UserProfileService } from 'app/entities/user-profile/service/user-profile.service';
import { ISwap } from 'app/entities/swap/swap.model';
import { SwapService } from 'app/entities/swap/service/swap.service';

import { SwapRatingUpdateComponent } from './swap-rating-update.component';

describe('SwapRating Management Update Component', () => {
  let comp: SwapRatingUpdateComponent;
  let fixture: ComponentFixture<SwapRatingUpdateComponent>;
  let activatedRoute: ActivatedRoute;
  let swapRatingFormService: SwapRatingFormService;
  let swapRatingService: SwapRatingService;
  let userProfileService: UserProfileService;
  let swapService: SwapService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule.withRoutes([])],
      declarations: [SwapRatingUpdateComponent],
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
      .overrideTemplate(SwapRatingUpdateComponent, '')
      .compileComponents();

    fixture = TestBed.createComponent(SwapRatingUpdateComponent);
    activatedRoute = TestBed.inject(ActivatedRoute);
    swapRatingFormService = TestBed.inject(SwapRatingFormService);
    swapRatingService = TestBed.inject(SwapRatingService);
    userProfileService = TestBed.inject(UserProfileService);
    swapService = TestBed.inject(SwapService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('Should call UserProfile query and add missing value', () => {
      const swapRating: ISwapRating = { id: 456 };
      const userProfile: IUserProfile = { id: 53181 };
      swapRating.userProfile = userProfile;

      const userProfileCollection: IUserProfile[] = [{ id: 67956 }];
      jest.spyOn(userProfileService, 'query').mockReturnValue(of(new HttpResponse({ body: userProfileCollection })));
      const additionalUserProfiles = [userProfile];
      const expectedCollection: IUserProfile[] = [...additionalUserProfiles, ...userProfileCollection];
      jest.spyOn(userProfileService, 'addUserProfileToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ swapRating });
      comp.ngOnInit();

      expect(userProfileService.query).toHaveBeenCalled();
      expect(userProfileService.addUserProfileToCollectionIfMissing).toHaveBeenCalledWith(
        userProfileCollection,
        ...additionalUserProfiles.map(expect.objectContaining)
      );
      expect(comp.userProfilesSharedCollection).toEqual(expectedCollection);
    });

    it('Should call Swap query and add missing value', () => {
      const swapRating: ISwapRating = { id: 456 };
      const swap: ISwap = { id: 91619 };
      swapRating.swap = swap;

      const swapCollection: ISwap[] = [{ id: 97897 }];
      jest.spyOn(swapService, 'query').mockReturnValue(of(new HttpResponse({ body: swapCollection })));
      const additionalSwaps = [swap];
      const expectedCollection: ISwap[] = [...additionalSwaps, ...swapCollection];
      jest.spyOn(swapService, 'addSwapToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ swapRating });
      comp.ngOnInit();

      expect(swapService.query).toHaveBeenCalled();
      expect(swapService.addSwapToCollectionIfMissing).toHaveBeenCalledWith(
        swapCollection,
        ...additionalSwaps.map(expect.objectContaining)
      );
      expect(comp.swapsSharedCollection).toEqual(expectedCollection);
    });

    it('Should update editForm', () => {
      const swapRating: ISwapRating = { id: 456 };
      const userProfile: IUserProfile = { id: 32592 };
      swapRating.userProfile = userProfile;
      const swap: ISwap = { id: 72527 };
      swapRating.swap = swap;

      activatedRoute.data = of({ swapRating });
      comp.ngOnInit();

      expect(comp.userProfilesSharedCollection).toContain(userProfile);
      expect(comp.swapsSharedCollection).toContain(swap);
      expect(comp.swapRating).toEqual(swapRating);
    });
  });

  describe('save', () => {
    it('Should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<ISwapRating>>();
      const swapRating = { id: 123 };
      jest.spyOn(swapRatingFormService, 'getSwapRating').mockReturnValue(swapRating);
      jest.spyOn(swapRatingService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ swapRating });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: swapRating }));
      saveSubject.complete();

      // THEN
      expect(swapRatingFormService.getSwapRating).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(swapRatingService.update).toHaveBeenCalledWith(expect.objectContaining(swapRating));
      expect(comp.isSaving).toEqual(false);
    });

    it('Should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<ISwapRating>>();
      const swapRating = { id: 123 };
      jest.spyOn(swapRatingFormService, 'getSwapRating').mockReturnValue({ id: null });
      jest.spyOn(swapRatingService, 'create').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ swapRating: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: swapRating }));
      saveSubject.complete();

      // THEN
      expect(swapRatingFormService.getSwapRating).toHaveBeenCalled();
      expect(swapRatingService.create).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('Should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<ISwapRating>>();
      const swapRating = { id: 123 };
      jest.spyOn(swapRatingService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ swapRating });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(swapRatingService.update).toHaveBeenCalled();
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
