import { Component, OnInit } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { finalize, map } from 'rxjs/operators';

import { SwapFormService, SwapFormGroup } from './swap-form.service';
import { ISwap } from '../swap.model';
import { SwapService } from '../service/swap.service';
import { ISwapRating } from 'app/entities/swap-rating/swap-rating.model';
import { SwapRatingService } from 'app/entities/swap-rating/service/swap-rating.service';
import { IUserBookPair } from 'app/entities/user-book-pair/user-book-pair.model';
import { UserBookPairService } from 'app/entities/user-book-pair/service/user-book-pair.service';
import { SwapStatus } from 'app/entities/enumerations/swap-status.model';

@Component({
  selector: 'jhi-swap-update',
  templateUrl: './swap-update.component.html',
})
export class SwapUpdateComponent implements OnInit {
  isSaving = false;
  swap: ISwap | null = null;
  swapStatusValues = Object.keys(SwapStatus);

  swapRatingsSharedCollection: ISwapRating[] = [];
  userBookPairsSharedCollection: IUserBookPair[] = [];

  editForm: SwapFormGroup = this.swapFormService.createSwapFormGroup();

  constructor(
    protected swapService: SwapService,
    protected swapFormService: SwapFormService,
    protected swapRatingService: SwapRatingService,
    protected userBookPairService: UserBookPairService,
    protected activatedRoute: ActivatedRoute
  ) {}

  compareSwapRating = (o1: ISwapRating | null, o2: ISwapRating | null): boolean => this.swapRatingService.compareSwapRating(o1, o2);

  compareUserBookPair = (o1: IUserBookPair | null, o2: IUserBookPair | null): boolean =>
    this.userBookPairService.compareUserBookPair(o1, o2);

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ swap }) => {
      this.swap = swap;
      if (swap) {
        this.updateForm(swap);
      }

      this.loadRelationshipsOptions();
    });
  }

  previousState(): void {
    window.history.back();
  }

  save(): void {
    this.isSaving = true;
    const swap = this.swapFormService.getSwap(this.editForm);
    if (swap.id !== null) {
      this.subscribeToSaveResponse(this.swapService.update(swap));
    } else {
      this.subscribeToSaveResponse(this.swapService.create(swap));
    }
  }

  protected subscribeToSaveResponse(result: Observable<HttpResponse<ISwap>>): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: () => this.onSaveSuccess(),
      error: () => this.onSaveError(),
    });
  }

  protected onSaveSuccess(): void {
    this.previousState();
  }

  protected onSaveError(): void {
    // Api for inheritance.
  }

  protected onSaveFinalize(): void {
    this.isSaving = false;
  }

  protected updateForm(swap: ISwap): void {
    this.swap = swap;
    this.swapFormService.resetForm(this.editForm, swap);

    this.swapRatingsSharedCollection = this.swapRatingService.addSwapRatingToCollectionIfMissing<ISwapRating>(
      this.swapRatingsSharedCollection,
      swap.user1rating,
      swap.user2rating
    );
    this.userBookPairsSharedCollection = this.userBookPairService.addUserBookPairToCollectionIfMissing<IUserBookPair>(
      this.userBookPairsSharedCollection,
      swap.pair1,
      swap.pair2
    );
  }

  protected loadRelationshipsOptions(): void {
    this.swapRatingService
      .query()
      .pipe(map((res: HttpResponse<ISwapRating[]>) => res.body ?? []))
      .pipe(
        map((swapRatings: ISwapRating[]) =>
          this.swapRatingService.addSwapRatingToCollectionIfMissing<ISwapRating>(
            swapRatings,
            this.swap?.user1rating,
            this.swap?.user2rating
          )
        )
      )
      .subscribe((swapRatings: ISwapRating[]) => (this.swapRatingsSharedCollection = swapRatings));

    this.userBookPairService
      .query()
      .pipe(map((res: HttpResponse<IUserBookPair[]>) => res.body ?? []))
      .pipe(
        map((userBookPairs: IUserBookPair[]) =>
          this.userBookPairService.addUserBookPairToCollectionIfMissing<IUserBookPair>(userBookPairs, this.swap?.pair1, this.swap?.pair2)
        )
      )
      .subscribe((userBookPairs: IUserBookPair[]) => (this.userBookPairsSharedCollection = userBookPairs));
  }
}
