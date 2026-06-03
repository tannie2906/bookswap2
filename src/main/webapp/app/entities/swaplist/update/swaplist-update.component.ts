import { Component, OnInit } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { finalize, map } from 'rxjs/operators';

import { SwaplistFormService, SwaplistFormGroup } from './swaplist-form.service';
import { ISwaplist } from '../swaplist.model';
import { SwaplistService } from '../service/swaplist.service';
import { IUserProfile } from 'app/entities/user-profile/user-profile.model';
import { UserProfileService } from 'app/entities/user-profile/service/user-profile.service';
import { IBook } from 'app/entities/book/book.model';
import { BookService } from 'app/entities/book/service/book.service';

@Component({
  selector: 'jhi-swaplist-update',
  templateUrl: './swaplist-update.component.html',
})
export class SwaplistUpdateComponent implements OnInit {
  isSaving = false;
  swaplist: ISwaplist | null = null;

  userProfilesCollection: IUserProfile[] = [];
  booksSharedCollection: IBook[] = [];

  editForm: SwaplistFormGroup = this.swaplistFormService.createSwaplistFormGroup();

  constructor(
    protected swaplistService: SwaplistService,
    protected swaplistFormService: SwaplistFormService,
    protected userProfileService: UserProfileService,
    protected bookService: BookService,
    protected activatedRoute: ActivatedRoute
  ) {}

  compareUserProfile = (o1: IUserProfile | null, o2: IUserProfile | null): boolean => this.userProfileService.compareUserProfile(o1, o2);

  compareBook = (o1: IBook | null, o2: IBook | null): boolean => this.bookService.compareBook(o1, o2);

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ swaplist }) => {
      this.swaplist = swaplist;
      if (swaplist) {
        this.updateForm(swaplist);
      }

      this.loadRelationshipsOptions();
    });
  }

  previousState(): void {
    window.history.back();
  }

  save(): void {
    this.isSaving = true;
    const swaplist = this.swaplistFormService.getSwaplist(this.editForm);
    if (swaplist.id !== null) {
      this.subscribeToSaveResponse(this.swaplistService.update(swaplist));
    } else {
      this.subscribeToSaveResponse(this.swaplistService.create(swaplist));
    }
  }

  protected subscribeToSaveResponse(result: Observable<HttpResponse<ISwaplist>>): void {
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

  protected updateForm(swaplist: ISwaplist): void {
    this.swaplist = swaplist;
    this.swaplistFormService.resetForm(this.editForm, swaplist);

    this.userProfilesCollection = this.userProfileService.addUserProfileToCollectionIfMissing<IUserProfile>(
      this.userProfilesCollection,
      swaplist.userProfile
    );
    this.booksSharedCollection = this.bookService.addBookToCollectionIfMissing<IBook>(
      this.booksSharedCollection,
      ...(swaplist.books ?? [])
    );
  }

  protected loadRelationshipsOptions(): void {
    this.userProfileService
      .query({ filter: 'swaplist-is-null' })
      .pipe(map((res: HttpResponse<IUserProfile[]>) => res.body ?? []))
      .pipe(
        map((userProfiles: IUserProfile[]) =>
          this.userProfileService.addUserProfileToCollectionIfMissing<IUserProfile>(userProfiles, this.swaplist?.userProfile)
        )
      )
      .subscribe((userProfiles: IUserProfile[]) => (this.userProfilesCollection = userProfiles));

    this.bookService
      .query()
      .pipe(map((res: HttpResponse<IBook[]>) => res.body ?? []))
      .pipe(map((books: IBook[]) => this.bookService.addBookToCollectionIfMissing<IBook>(books, ...(this.swaplist?.books ?? []))))
      .subscribe((books: IBook[]) => (this.booksSharedCollection = books));
  }
}
