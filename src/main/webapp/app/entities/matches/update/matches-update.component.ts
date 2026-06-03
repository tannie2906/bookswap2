import { Component, OnInit } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { finalize, map } from 'rxjs/operators';

import { MatchesFormService, MatchesFormGroup } from './matches-form.service';
import { IMatches } from '../matches.model';
import { MatchesService } from '../service/matches.service';
import { IUserProfile } from 'app/entities/user-profile/user-profile.model';
import { UserProfileService } from 'app/entities/user-profile/service/user-profile.service';
import { ISwap } from 'app/entities/swap/swap.model';
import { SwapService } from 'app/entities/swap/service/swap.service';

@Component({
  selector: 'jhi-matches-update',
  templateUrl: './matches-update.component.html',
})
export class MatchesUpdateComponent implements OnInit {
  isSaving = false;
  matches: IMatches | null = null;

  userProfilesCollection: IUserProfile[] = [];
  swapsSharedCollection: ISwap[] = [];

  editForm: MatchesFormGroup = this.matchesFormService.createMatchesFormGroup();

  constructor(
    protected matchesService: MatchesService,
    protected matchesFormService: MatchesFormService,
    protected userProfileService: UserProfileService,
    protected swapService: SwapService,
    protected activatedRoute: ActivatedRoute
  ) {}

  compareUserProfile = (o1: IUserProfile | null, o2: IUserProfile | null): boolean => this.userProfileService.compareUserProfile(o1, o2);

  compareSwap = (o1: ISwap | null, o2: ISwap | null): boolean => this.swapService.compareSwap(o1, o2);

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ matches }) => {
      this.matches = matches;
      if (matches) {
        this.updateForm(matches);
      }

      this.loadRelationshipsOptions();
    });
  }

  previousState(): void {
    window.history.back();
  }

  save(): void {
    this.isSaving = true;
    const matches = this.matchesFormService.getMatches(this.editForm);
    if (matches.id !== null) {
      this.subscribeToSaveResponse(this.matchesService.update(matches));
    } else {
      this.subscribeToSaveResponse(this.matchesService.create(matches));
    }
  }

  protected subscribeToSaveResponse(result: Observable<HttpResponse<IMatches>>): void {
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

  protected updateForm(matches: IMatches): void {
    this.matches = matches;
    this.matchesFormService.resetForm(this.editForm, matches);

    this.userProfilesCollection = this.userProfileService.addUserProfileToCollectionIfMissing<IUserProfile>(
      this.userProfilesCollection,
      matches.userProfile
    );
    this.swapsSharedCollection = this.swapService.addSwapToCollectionIfMissing<ISwap>(this.swapsSharedCollection, ...(matches.swaps ?? []));
  }

  protected loadRelationshipsOptions(): void {
    this.userProfileService
      .query({ filter: 'matches-is-null' })
      .pipe(map((res: HttpResponse<IUserProfile[]>) => res.body ?? []))
      .pipe(
        map((userProfiles: IUserProfile[]) =>
          this.userProfileService.addUserProfileToCollectionIfMissing<IUserProfile>(userProfiles, this.matches?.userProfile)
        )
      )
      .subscribe((userProfiles: IUserProfile[]) => (this.userProfilesCollection = userProfiles));

    this.swapService
      .query()
      .pipe(map((res: HttpResponse<ISwap[]>) => res.body ?? []))
      .pipe(map((swaps: ISwap[]) => this.swapService.addSwapToCollectionIfMissing<ISwap>(swaps, ...(this.matches?.swaps ?? []))))
      .subscribe((swaps: ISwap[]) => (this.swapsSharedCollection = swaps));
  }
}
