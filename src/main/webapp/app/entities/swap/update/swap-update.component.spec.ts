import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject, from } from 'rxjs';

import { SwapFormService } from './swap-form.service';
import { SwapService } from '../service/swap.service';
import { ISwap } from '../swap.model';
import { ISwapRating } from 'app/entities/swap-rating/swap-rating.model';
import { SwapRatingService } from 'app/entities/swap-rating/service/swap-rating.service';
import { IUserBookPair } from 'app/entities/user-book-pair/user-book-pair.model';
import { UserBookPairService } from 'app/entities/user-book-pair/service/user-book-pair.service';

import { SwapUpdateComponent } from './swap-update.component';

describe('Swap Management Update Component', () => {
  let comp: SwapUpdateComponent;
  let fixture: ComponentFixture<SwapUpdateComponent>;
  let activatedRoute: ActivatedRoute;
  let swapFormService: SwapFormService;
  let swapService: SwapService;
  let swapRatingService: SwapRatingService;
  let userBookPairService: UserBookPairService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule.withRoutes([])],
      declarations: [SwapUpdateComponent],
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
      .overrideTemplate(SwapUpdateComponent, '')
      .compileComponents();

    fixture = TestBed.createComponent(SwapUpdateComponent);
    activatedRoute = TestBed.inject(ActivatedRoute);
    swapFormService = TestBed.inject(SwapFormService);
    swapService = TestBed.inject(SwapService);
    swapRatingService = TestBed.inject(SwapRatingService);
    userBookPairService = TestBed.inject(UserBookPairService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('Should call SwapRating query and add missing value', () => {
      const swap: ISwap = { id: 456 };
      const user1rating: ISwapRating = { id: 75407 };
      swap.user1rating = user1rating;
      const user2rating: ISwapRating = { id: 65137 };
      swap.user2rating = user2rating;

      const swapRatingCollection: ISwapRating[] = [{ id: 49454 }];
      jest.spyOn(swapRatingService, 'query').mockReturnValue(of(new HttpResponse({ body: swapRatingCollection })));
      const additionalSwapRatings = [user1rating, user2rating];
      const expectedCollection: ISwapRating[] = [...additionalSwapRatings, ...swapRatingCollection];
      jest.spyOn(swapRatingService, 'addSwapRatingToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ swap });
      comp.ngOnInit();

      expect(swapRatingService.query).toHaveBeenCalled();
      expect(swapRatingService.addSwapRatingToCollectionIfMissing).toHaveBeenCalledWith(
        swapRatingCollection,
        ...additionalSwapRatings.map(expect.objectContaining)
      );
      expect(comp.swapRatingsSharedCollection).toEqual(expectedCollection);
    });

    it('Should call UserBookPair query and add missing value', () => {
      const swap: ISwap = { id: 456 };
      const pair1: IUserBookPair = { id: 63491 };
      swap.pair1 = pair1;
      const pair2: IUserBookPair = { id: 29101 };
      swap.pair2 = pair2;

      const userBookPairCollection: IUserBookPair[] = [{ id: 81048 }];
      jest.spyOn(userBookPairService, 'query').mockReturnValue(of(new HttpResponse({ body: userBookPairCollection })));
      const additionalUserBookPairs = [pair1, pair2];
      const expectedCollection: IUserBookPair[] = [...additionalUserBookPairs, ...userBookPairCollection];
      jest.spyOn(userBookPairService, 'addUserBookPairToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ swap });
      comp.ngOnInit();

      expect(userBookPairService.query).toHaveBeenCalled();
      expect(userBookPairService.addUserBookPairToCollectionIfMissing).toHaveBeenCalledWith(
        userBookPairCollection,
        ...additionalUserBookPairs.map(expect.objectContaining)
      );
      expect(comp.userBookPairsSharedCollection).toEqual(expectedCollection);
    });

    it('Should update editForm', () => {
      const swap: ISwap = { id: 456 };
      const user1rating: ISwapRating = { id: 82003 };
      swap.user1rating = user1rating;
      const user2rating: ISwapRating = { id: 80860 };
      swap.user2rating = user2rating;
      const pair1: IUserBookPair = { id: 80741 };
      swap.pair1 = pair1;
      const pair2: IUserBookPair = { id: 73095 };
      swap.pair2 = pair2;

      activatedRoute.data = of({ swap });
      comp.ngOnInit();

      expect(comp.swapRatingsSharedCollection).toContain(user1rating);
      expect(comp.swapRatingsSharedCollection).toContain(user2rating);
      expect(comp.userBookPairsSharedCollection).toContain(pair1);
      expect(comp.userBookPairsSharedCollection).toContain(pair2);
      expect(comp.swap).toEqual(swap);
    });
  });

  describe('save', () => {
    it('Should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<ISwap>>();
      const swap = { id: 123 };
      jest.spyOn(swapFormService, 'getSwap').mockReturnValue(swap);
      jest.spyOn(swapService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ swap });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: swap }));
      saveSubject.complete();

      // THEN
      expect(swapFormService.getSwap).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(swapService.update).toHaveBeenCalledWith(expect.objectContaining(swap));
      expect(comp.isSaving).toEqual(false);
    });

    it('Should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<ISwap>>();
      const swap = { id: 123 };
      jest.spyOn(swapFormService, 'getSwap').mockReturnValue({ id: null });
      jest.spyOn(swapService, 'create').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ swap: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: swap }));
      saveSubject.complete();

      // THEN
      expect(swapFormService.getSwap).toHaveBeenCalled();
      expect(swapService.create).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('Should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<ISwap>>();
      const swap = { id: 123 };
      jest.spyOn(swapService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ swap });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(swapService.update).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });

  describe('Compare relationships', () => {
    describe('compareSwapRating', () => {
      it('Should forward to swapRatingService', () => {
        const entity = { id: 123 };
        const entity2 = { id: 456 };
        jest.spyOn(swapRatingService, 'compareSwapRating');
        comp.compareSwapRating(entity, entity2);
        expect(swapRatingService.compareSwapRating).toHaveBeenCalledWith(entity, entity2);
      });
    });

    describe('compareUserBookPair', () => {
      it('Should forward to userBookPairService', () => {
        const entity = { id: 123 };
        const entity2 = { id: 456 };
        jest.spyOn(userBookPairService, 'compareUserBookPair');
        comp.compareUserBookPair(entity, entity2);
        expect(userBookPairService.compareUserBookPair).toHaveBeenCalledWith(entity, entity2);
      });
    });
  });
});
