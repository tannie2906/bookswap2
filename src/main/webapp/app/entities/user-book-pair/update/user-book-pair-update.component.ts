import { Component, OnInit } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { finalize, map } from 'rxjs/operators';

import { UserBookPairFormService, UserBookPairFormGroup } from './user-book-pair-form.service';
import { IUserBookPair } from '../user-book-pair.model';
import { UserBookPairService } from '../service/user-book-pair.service';
import { IUserProfile } from 'app/entities/user-profile/user-profile.model';
import { UserProfileService } from 'app/entities/user-profile/service/user-profile.service';
import { IBook } from 'app/entities/book/book.model';
import { BookService } from 'app/entities/book/service/book.service';
import { PairStatus } from 'app/entities/enumerations/pair-status.model';

@Component({
  selector: 'jhi-user-book-pair-update',
  templateUrl: './user-book-pair-update.component.html',
})
export class UserBookPairUpdateComponent implements OnInit {
  isSaving = false;
  userBookPair: IUserBookPair | null = null;
  pairStatusValues = Object.keys(PairStatus);

  userProfilesSharedCollection: IUserProfile[] = [];
  booksSharedCollection: IBook[] = [];

  editForm: UserBookPairFormGroup = this.userBookPairFormService.createUserBookPairFormGroup();

  constructor(
    protected userBookPairService: UserBookPairService,
    protected userBookPairFormService: UserBookPairFormService,
    protected userProfileService: UserProfileService,
    protected bookService: BookService,
    protected activatedRoute: ActivatedRoute
  ) {}

  compareUserProfile = (o1: IUserProfile | null, o2: IUserProfile | null): boolean => this.userProfileService.compareUserProfile(o1, o2);

  compareBook = (o1: IBook | null, o2: IBook | null): boolean => this.bookService.compareBook(o1, o2);

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ userBookPair }) => {
      this.userBookPair = userBookPair;
      if (userBookPair) {
        this.updateForm(userBookPair);
      }

      this.loadRelationshipsOptions();
    });
  }

  previousState(): void {
    window.history.back();
  }

  save(): void {
    this.isSaving = true;
    const userBookPair = this.userBookPairFormService.getUserBookPair(this.editForm);
    if (userBookPair.id !== null) {
      this.subscribeToSaveResponse(this.userBookPairService.update(userBookPair));
    } else {
      this.subscribeToSaveResponse(this.userBookPairService.create(userBookPair));
    }
  }

  protected subscribeToSaveResponse(result: Observable<HttpResponse<IUserBookPair>>): void {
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

  protected updateForm(userBookPair: IUserBookPair): void {
    this.userBookPair = userBookPair;
    this.userBookPairFormService.resetForm(this.editForm, userBookPair);

    this.userProfilesSharedCollection = this.userProfileService.addUserProfileToCollectionIfMissing<IUserProfile>(
      this.userProfilesSharedCollection,
      userBookPair.userProfile
    );
    this.booksSharedCollection = this.bookService.addBookToCollectionIfMissing<IBook>(this.booksSharedCollection, userBookPair.book);
  }

  protected loadRelationshipsOptions(): void {
    this.userProfileService
      .query()
      .pipe(map((res: HttpResponse<IUserProfile[]>) => res.body ?? []))
      .pipe(
        map((userProfiles: IUserProfile[]) =>
          this.userProfileService.addUserProfileToCollectionIfMissing<IUserProfile>(userProfiles, this.userBookPair?.userProfile)
        )
      )
      .subscribe((userProfiles: IUserProfile[]) => (this.userProfilesSharedCollection = userProfiles));

    this.bookService
      .query()
      .pipe(map((res: HttpResponse<IBook[]>) => res.body ?? []))
      .pipe(map((books: IBook[]) => this.bookService.addBookToCollectionIfMissing<IBook>(books, this.userBookPair?.book)))
      .subscribe((books: IBook[]) => (this.booksSharedCollection = books));
  }
}
