import { Component, OnInit } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { finalize, map } from 'rxjs/operators';

import { SwapRatingFormService, SwapRatingFormGroup } from './swap-rating-form.service';
import { ISwapRating } from '../swap-rating.model';
import { SwapRatingService } from '../service/swap-rating.service';
import { IUserProfile } from 'app/entities/user-profile/user-profile.model';
import { UserProfileService } from 'app/entities/user-profile/service/user-profile.service';
import { ISwap } from 'app/entities/swap/swap.model';
import { SwapService } from 'app/entities/swap/service/swap.service';

@Component({
  selector: 'jhi-swap-rating-update',
  templateUrl: './swap-rating-update.component.html',
})
export class SwapRatingUpdateComponent implements OnInit {
  isSaving = false;
  swapRating: ISwapRating | null = null;

  userProfilesSharedCollection: IUserProfile[] = [];
  swapsSharedCollection: ISwap[] = [];

  editForm: SwapRatingFormGroup = this.swapRatingFormService.createSwapRatingFormGroup();

  constructor(
    protected swapRatingService: SwapRatingService,
    protected swapRatingFormService: SwapRatingFormService,
    protected userProfileService: UserProfileService,
    protected swapService: SwapService,
    protected activatedRoute: ActivatedRoute
  ) {}

  compareUserProfile = (o1: IUserProfile | null, o2: IUserProfile | null): boolean => this.userProfileService.compareUserProfile(o1, o2);

  compareSwap = (o1: ISwap | null, o2: ISwap | null): boolean => this.swapService.compareSwap(o1, o2);

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ swapRating }) => {
      this.swapRating = swapRating;
      if (swapRating) {
        this.updateForm(swapRating);
      }

      this.loadRelationshipsOptions();
    });
  }

  previousState(): void {
    window.history.back();
  }

  save(): void {
    this.isSaving = true;
    const swapRating = this.swapRatingFormService.getSwapRating(this.editForm);
    if (swapRating.id !== null) {
      this.subscribeToSaveResponse(this.swapRatingService.update(swapRating));
    } else {
      this.subscribeToSaveResponse(this.swapRatingService.create(swapRating));
    }
  }

  protected subscribeToSaveResponse(result: Observable<HttpResponse<ISwapRating>>): void {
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

  protected updateForm(swapRating: ISwapRating): void {
    this.swapRating = swapRating;
    this.swapRatingFormService.resetForm(this.editForm, swapRating);

    this.userProfilesSharedCollection = this.userProfileService.addUserProfileToCollectionIfMissing<IUserProfile>(
      this.userProfilesSharedCollection,
      swapRating.userProfile
    );
    this.swapsSharedCollection = this.swapService.addSwapToCollectionIfMissing<ISwap>(this.swapsSharedCollection, swapRating.swap);
  }

  protected loadRelationshipsOptions(): void {
    this.userProfileService
      .query()
      .pipe(map((res: HttpResponse<IUserProfile[]>) => res.body ?? []))
      .pipe(
        map((userProfiles: IUserProfile[]) =>
          this.userProfileService.addUserProfileToCollectionIfMissing<IUserProfile>(userProfiles, this.swapRating?.userProfile)
        )
      )
      .subscribe((userProfiles: IUserProfile[]) => (this.userProfilesSharedCollection = userProfiles));

    this.swapService
      .query()
      .pipe(map((res: HttpResponse<ISwap[]>) => res.body ?? []))
      .pipe(map((swaps: ISwap[]) => this.swapService.addSwapToCollectionIfMissing<ISwap>(swaps, this.swapRating?.swap)))
      .subscribe((swaps: ISwap[]) => (this.swapsSharedCollection = swaps));
  }
}
