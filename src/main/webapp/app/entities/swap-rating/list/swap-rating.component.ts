import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Data, ParamMap, Router } from '@angular/router';
import { combineLatest, filter, Observable, switchMap, tap } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { ISwap } from 'app/entities/swap/swap.model';
import { ISwapRating } from '../swap-rating.model';
import { ASC, DESC, SORT, ITEM_DELETED_EVENT, DEFAULT_SORT_DATA } from 'app/config/navigation.constants';
import { EntityArrayResponseType, SwapRatingService } from '../service/swap-rating.service';
import { SwapRatingDeleteDialogComponent } from '../delete/swap-rating-delete-dialog.component';
import { SortService } from 'app/shared/sort/sort.service';
import { AccountService } from 'app/core/auth/account.service';
import { UserProfileService } from 'app/entities/user-profile/service/user-profile.service';
import { IUserBookPair } from 'app/entities/user-book-pair/user-book-pair.model';
import { UserBookPairService } from 'app/entities/user-book-pair/service/user-book-pair.service';
import { IBook } from 'app/entities/book/book.model';
import { BookService } from 'app/entities/book/service/book.service';
import { IUserProfile } from 'app/entities/user-profile/user-profile.model';

@Component({
  selector: 'jhi-swap-rating',
  templateUrl: './swap-rating.component.html',
  styleUrls: ['../swap-rating.component.scss'],
})
export class SwapRatingComponent implements OnInit {
  swaps?: ISwap[];
  pairs?: IUserBookPair[];
  books?: IBook[];
  swapRatings?: ISwapRating[];
  users?: IUserProfile[];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  userId = 0;

  constructor(
    protected swapRatingService: SwapRatingService,
    protected userBookPairService: UserBookPairService,
    protected bookService: BookService,
    protected userProfileService: UserProfileService,
    protected activatedRoute: ActivatedRoute,
    public router: Router,
    protected sortService: SortService,
    protected modalService: NgbModal
  ) {}

  trackId = (_index: number, item: ISwapRating): number => this.swapRatingService.getSwapRatingIdentifier(item);

  bookId = (_index: number, item: SwapDetails): number => item.book.id;

  ngOnInit(): void {
    this.load();
  }

  delete(swapRating: ISwapRating): void {
    const modalRef = this.modalService.open(SwapRatingDeleteDialogComponent, { size: 'lg', backdrop: 'static' });
    modalRef.componentInstance.swapRating = swapRating;
    // unsubscribe not needed because closed completes on modal close
    modalRef.closed
      .pipe(
        filter(reason => reason === ITEM_DELETED_EVENT),
        switchMap(() => this.loadFromBackendWithRouteInformations())
      )
      .subscribe({
        next: (res: EntityArrayResponseType) => {
          this.onResponseSuccess(res);
        },
      });
  }

  load(): void {
    this.loadFromBackendWithRouteInformations().subscribe({
      next: (res: EntityArrayResponseType) => {
        this.onResponseSuccess(res);
      },
    });
    this.swapRatingService.relevant().subscribe(res => {
      this.swaps = res.body || [];
      this.swaps = this.swaps.filter(swap => swap.status == 'COMPLETED');
    });
    this.userBookPairService.query().subscribe(res => (this.pairs = res.body || []));
    this.bookService.query().subscribe(res => (this.books = res.body || []));
    this.userProfileService.query().subscribe(res => (this.users = res.body || []));
    this.userProfileService.getCurrentUserProfile().subscribe(userProfile => (this.userId = userProfile.id));
  }

  protected getPair(pairID: number) {
    if (typeof this.pairs != 'undefined') {
      for (let i = 0; i < this.pairs.length; i++) {
        if (this.pairs[i].id == pairID) {
          return this.pairs[i];
        }
      }
    }
    return null;
  }

  protected getBook(bookID: number) {
    if (typeof this.books != 'undefined') {
      for (let i = 0; i < this.books.length; i++) {
        if (this.books[i].id == bookID) {
          return this.books[i];
        }
      }
    }
    return null;
  }

  protected getSwapRating(swapRatingID: number): ISwapRating | null {
    if (typeof this.swapRatings != 'undefined') {
      for (let i = 0; i < this.swapRatings.length; i++) {
        if (this.swapRatings[i].id == swapRatingID) {
          return this.swapRatings[i];
        }
      }
    }
    return null;
  }

  protected getUserProfile(userProfileID: number): IUserProfile | null {
    if (typeof this.users != 'undefined') {
      for (let i = 0; i < this.users.length; i++) {
        if (this.users[i].id == userProfileID) {
          return this.users[i];
        }
      }
    }
    return null;
  }

  protected getBookIDFromPair(p: IUserBookPair | null | void) {
    if (typeof p != 'undefined' && p != null) {
      let pair1 = this.getPair(p.id);
      if (typeof pair1 != 'undefined' && pair1 != null) {
        if (typeof pair1.book != 'undefined' && pair1.book != null) {
          return pair1.book.id;
        }
      }
    }
    return -1;
  }

  protected getUserIDFromPair(p: IUserBookPair | null | void): number {
    if (typeof p != 'undefined' && p != null) {
      let pair1 = this.getPair(p.id);
      if (typeof pair1 != 'undefined' && pair1 != null) {
        if (typeof pair1.userProfile != 'undefined' && pair1.userProfile != null) {
          return pair1.userProfile.id;
        }
      }
    }
    return -1;
  }

  protected getSwapRatingIDFromPair(p: IUserBookPair | null | void): number {
    if (typeof p != 'undefined' && p != null) {
      let pair1 = this.getPair(p.id);
      if (typeof pair1 != 'undefined' && pair1 != null) {
        if (typeof pair1.userProfile != 'undefined' && pair1.userProfile != null) {
          return pair1.userProfile.id;
        }
      }
    }
    return -1;
  }

  public getGivingBook(swap: ISwap): SwapDetails[] {
    // 1 element arrays. Should be the pair containing the current user
    let book: IBook | null = null;
    let swapRating: ISwapRating | null = null;
    let userProfile: IUserProfile | null = this.getUserProfile(this.userId);

    if (this.userId == this.getUserIDFromPair(swap.pair1)) {
      book = this.getBook(this.getBookIDFromPair(swap.pair1));
      if (swap.user1rating) {
        swapRating = this.getSwapRating(swap.user1rating.id);
      }
    } else if (this.userId == this.getUserIDFromPair(swap.pair2)) {
      book = this.getBook(this.getBookIDFromPair(swap.pair2));
      if (swap.user2rating) {
        swapRating = this.getSwapRating(swap.user2rating.id);
      }
    }

    let returnList = [];
    if (typeof book != 'undefined' && book) {
      returnList.push({ swapRating: swapRating, book: book, userProfile: userProfile, swap: swap });
    }
    return returnList;
  }

  public getReceiveBook(swap: ISwap): SwapDetails[] {
    // 1 element arrays
    let book: IBook | null = null;
    let swapRating: ISwapRating | null = null;
    let userProfile: IUserProfile | null = null;

    if (this.userId == this.getUserIDFromPair(swap.pair1)) {
      book = this.getBook(this.getBookIDFromPair(swap.pair2));
      if (swap.user2rating) {
        swapRating = this.getSwapRating(swap.user2rating.id);
      }
      userProfile = this.getUserProfile(this.getUserIDFromPair(swap.pair2));
    } else if (this.userId == this.getUserIDFromPair(swap.pair2)) {
      book = this.getBook(this.getBookIDFromPair(swap.pair1));
      if (swap.user1rating) {
        swapRating = this.getSwapRating(swap.user1rating.id);
      }
      userProfile = this.getUserProfile(this.getUserIDFromPair(swap.pair1));
    }

    let returnList = [];
    if (typeof book != 'undefined' && book) {
      returnList.push({ swapRating: swapRating, book: book, userProfile: userProfile, swap: swap });
    }
    return returnList;
  }

  public isValidSwapDetails(swapDetails: SwapDetails): boolean {
    return swapDetails.swapRating !== null && swapDetails.swapRating.userRating != null && swapDetails.swapRating.bookRating != null;
  }

  navigateToWithComponentValues(): void {
    this.handleNavigation(this.predicate, this.ascending);
  }

  protected loadFromBackendWithRouteInformations(): Observable<EntityArrayResponseType> {
    return combineLatest([this.activatedRoute.queryParamMap, this.activatedRoute.data]).pipe(
      tap(([params, data]) => this.fillComponentAttributeFromRoute(params, data)),
      switchMap(() => this.queryBackend(this.predicate, this.ascending))
    );
  }

  protected fillComponentAttributeFromRoute(params: ParamMap, data: Data): void {
    const sort = (params.get(SORT) ?? data[DEFAULT_SORT_DATA]).split(',');
    this.predicate = sort[0];
    this.ascending = sort[1] === ASC;
  }

  protected onResponseSuccess(response: EntityArrayResponseType): void {
    const dataFromBody = this.fillComponentAttributesFromResponseBody(response.body);
    this.swapRatings = this.refineData(dataFromBody);
  }

  protected refineData(data: ISwapRating[]): ISwapRating[] {
    return data.sort(this.sortService.startSort(this.predicate, this.ascending ? 1 : -1));
  }

  protected fillComponentAttributesFromResponseBody(data: ISwapRating[] | null): ISwapRating[] {
    return data ?? [];
  }

  protected queryBackend(predicate?: string, ascending?: boolean): Observable<EntityArrayResponseType> {
    this.isLoading = true;
    const queryObject = {
      sort: this.getSortQueryParam(predicate, ascending),
    };
    return this.swapRatingService.query(queryObject).pipe(tap(() => (this.isLoading = false)));
  }

  protected handleNavigation(predicate?: string, ascending?: boolean): void {
    const queryParamsObj = {
      sort: this.getSortQueryParam(predicate, ascending),
    };

    this.router.navigate(['./'], {
      relativeTo: this.activatedRoute,
      queryParams: queryParamsObj,
    });
  }

  protected getSortQueryParam(predicate = this.predicate, ascending = this.ascending): string[] {
    const ascendingQueryParam = ascending ? ASC : DESC;
    if (predicate === '') {
      return [];
    } else {
      return [predicate + ',' + ascendingQueryParam];
    }
  }
}

export interface SwapDetails {
  swapRating: ISwapRating | null;
  book: IBook;
  userProfile: IUserProfile | null;
  swap: ISwap;
}
