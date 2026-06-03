import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Data, ParamMap, Router } from '@angular/router';
import { combineLatest, filter, Observable, switchMap, tap } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { IMatches } from '../matches.model';
import { ISwap } from '../../swap/swap.model';
import { IUserProfile } from '../../user-profile/user-profile.model';
import { IUserBookPair } from '../../user-book-pair/user-book-pair.model';
import { IBook } from '../../book/book.model';
import { IUser } from '../../user/user.model';

import { SwapService } from '../../swap/service/swap.service';
import { UserBookPairService } from '../../user-book-pair/service/user-book-pair.service';
import { UserProfileService } from '../../user-profile/service/user-profile.service';
import { BookService } from '../../book/service/book.service';
import { UserService } from '../../user/user.service';

import { ASC, DESC, SORT, ITEM_DELETED_EVENT, DEFAULT_SORT_DATA } from 'app/config/navigation.constants';
import { EntityArrayResponseType, MatchesService } from '../service/matches.service';
import { MatchesDeleteDialogComponent } from '../delete/matches-delete-dialog.component';
import { SortService } from 'app/shared/sort/sort.service';

import { FontSizeService } from '../../../../../java/team/bham/service/font-size.service';
import { ISwapRating } from 'app/entities/swap-rating/swap-rating.model';
import { SwapDetails } from 'app/entities/swap-rating/list/swap-rating.component';
import { SwapRatingService } from 'app/entities/swap-rating/service/swap-rating.service';

@Component({
  selector: 'jhi-matches',
  templateUrl: './matches.component.html',
  styleUrls: ['../matches.component.scss'],
})
export class MatchesComponent implements OnInit {
  matches?: IMatches[];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  allSwaps?: ISwap[];
  allPairs?: IUserBookPair[];
  allUsers?: IUserProfile[];
  allBooks?: IBook[];
  allU?: IUser[];
  allSwapRatings?: ISwapRating[];

  // CHANGE IN THIS SESSION
  currentUserID = -1; // needs to be set as the current users PROFILE. Works though
  currentUserName = '';

  constructor(
    protected matchesService: MatchesService,
    protected activatedRoute: ActivatedRoute,
    public router: Router,
    protected sortService: SortService,
    protected modalService: NgbModal,

    protected swapService: SwapService,
    protected pairService: UserBookPairService,
    protected userService: UserProfileService,
    protected bookService: BookService,
    protected uService: UserService,
    protected swapRatingsService: SwapRatingService,
    public fontSizeService: FontSizeService
  ) {}

  trackId = (_index: number, item: IMatches): number => this.matchesService.getMatchesIdentifier(item);

  bookId = (_index: number, item: SwapDetails): number => item.book.id;

  ngOnInit(): void {
    this.load();
  }

  delete(matches: IMatches): void {
    const modalRef = this.modalService.open(MatchesDeleteDialogComponent, { size: 'lg', backdrop: 'static' });
    modalRef.componentInstance.matches = matches;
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
    this.swapService.query().subscribe(res => (this.allSwaps = res.body || []));
    this.swapRatingsService.query().subscribe(res => (this.allSwapRatings = res.body || []));
    this.pairService.query().subscribe(res => (this.allPairs = res.body || []));
    this.userService.query().subscribe(res => (this.allUsers = res.body || []));
    this.bookService.query().subscribe(res => (this.allBooks = res.body || []));
    this.uService.query().subscribe(res => (this.allU = res.body || []));
    this.userService.getCurrentUserProfile().subscribe(res => {
      if (res) {
        this.currentUserID = res.id;
        if (res.userName) {
          this.currentUserName = res.userName;
        }
      } else {
        alert('Could not find userID');
      }
    });
  }

  public listContainsStatus(tag: string) {
    if (typeof this.allSwaps != 'undefined') {
      for (let i = 0; i < this.allSwaps.length; i++) {
        if (this.allSwaps[i].status == tag) {
          return true;
        }
      }
    }
    return false;
  }

  protected getPair(pairID: number) {
    if (typeof this.allPairs != 'undefined') {
      for (let i = 0; i < this.allPairs.length; i++) {
        if (this.allPairs[i].id == pairID) {
          return this.allPairs[i];
        }
      }
    }
    return null; // if not found
  }
  protected getBook(bookID: number): IBook | null {
    if (typeof this.allBooks != 'undefined') {
      for (let i = 0; i < this.allBooks.length; i++) {
        //alert(this.allBooks[i].id);
        if (this.allBooks[i].id == bookID) {
          return this.allBooks[i];
        }
      }
    }
    return null; // if not found
  }
  protected getUserProfile(userProfileID: number) {
    if (typeof this.allUsers != 'undefined') {
      for (let i = 0; i < this.allUsers.length; i++) {
        if (this.allUsers[i].id == userProfileID) {
          return this.allUsers[i];
        }
      }
    }
    return null;
  }
  protected getSwapRating(swapRatingID: number): ISwapRating | null {
    if (typeof this.allSwapRatings != 'undefined') {
      for (let i = 0; i < this.allSwapRatings.length; i++) {
        if (this.allSwapRatings[i].id == swapRatingID) {
          return this.allSwapRatings[i];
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
  protected getUserFromPair(p: IUserBookPair | null | void): IUserProfile | null {
    if (typeof p != 'undefined' && p != null) {
      let pair1 = this.getPair(p.id);
      if (typeof pair1 != 'undefined' && pair1 != null) {
        if (typeof pair1.userProfile != 'undefined' && pair1.userProfile != null) {
          return pair1.userProfile;
        }
      }
    }
    return null;
  }
  protected isUserInvolved(swap: ISwap): boolean {
    return [this.getUserIDFromPair(swap.pair1), this.getUserIDFromPair(swap.pair2)].includes(this.currentUserID);
  }
  public getBooks(swap: ISwap): IBook[] {
    // can be defined so list is always [giving, receiving]
    let book1 = this.getBook(this.getBookIDFromPair(swap.pair1));
    let book2 = this.getBook(this.getBookIDFromPair(swap.pair2));

    let returnList: IBook[] = [];
    if (typeof book1 != 'undefined' && book1 != null) {
      returnList.push(book1);
    }
    if (typeof book2 != 'undefined' && book2 != null) {
      returnList.push(book2);
    }

    return returnList;
  }
  public getPair1Status(swap: ISwap): string {
    if (typeof swap.pair1 != 'undefined' && swap.pair1 != null) {
      let pair1 = this.getPair(swap.pair1.id);
      if (typeof pair1 != 'undefined' && pair1 != null) {
        return String(pair1.status);
      }
    }
    return 'NOT FOUND';
  }
  public isValidSwapDetails(swapDetails: SwapDetails): boolean {
    return swapDetails.swapRating !== null && swapDetails.swapRating.userRating != null && swapDetails.swapRating.bookRating != null;
  }
  public getGivingBook(swap: ISwap): SwapDetails[] {
    // 1 element arrays. Should be the pair containing the current user
    let book: IBook | null = null;
    let swapRating: ISwapRating | null = null;
    let userProfile: IUserProfile | null = this.getUserProfile(this.currentUserID);

    if (this.currentUserID == this.getUserIDFromPair(swap.pair1)) {
      book = this.getBook(this.getBookIDFromPair(swap.pair1));
      if (swap.user1rating) {
        swapRating = this.getSwapRating(swap.user1rating.id);
      }
    } else if (this.currentUserID == this.getUserIDFromPair(swap.pair2)) {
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

    if (this.currentUserID == this.getUserIDFromPair(swap.pair1)) {
      book = this.getBook(this.getBookIDFromPair(swap.pair2));
      if (swap.user2rating) {
        swapRating = this.getSwapRating(swap.user2rating.id);
      }
      userProfile = this.getUserProfile(this.getUserIDFromPair(swap.pair2));
    } else if (this.currentUserID == this.getUserIDFromPair(swap.pair2)) {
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

  public getInvolvedProfile(swap: ISwap): IUserProfile[] {
    // 1 element arrays
    let profile = null;
    let checkID = this.getUserIDFromPair(swap.pair1);

    if (checkID == this.currentUserID) {
      profile = this.getUserFromPair(swap.pair2);
    } else {
      profile = this.getUserFromPair(swap.pair1);
    }

    let returnList = [];
    if (typeof profile != 'undefined' && profile != null) {
      returnList.push(profile);
    }
    return returnList;
  }
  //LIST CONSTRUCTORS
  public getAcceptedSwaps(): ISwap[] {
    let newSwapList: ISwap[] = [];
    if (typeof this.allSwaps != 'undefined' && this.allSwaps != null) {
      for (let i = 0; i < this.allSwaps.length; i++) {
        if (typeof this.allSwaps[i] != 'undefined' && this.allSwaps != null) {
          if (this.allSwaps[i].status == 'ACCEPTED') {
            newSwapList.push(this.allSwaps[i]);
          }
        }
      }
    }
    return newSwapList;
  }
  public getIncomingSwaps(): ISwap[] {
    let newSwapList: ISwap[] = [];
    if (typeof this.allSwaps != 'undefined' && this.allSwaps != null) {
      for (let i = 0; i < this.allSwaps.length; i++) {
        if (typeof this.allSwaps[i] != 'undefined' && this.allSwaps != null) {
          if (this.allSwaps[i].status == 'PENDING' && this.getUserIDFromPair(this.allSwaps[i].pair2) == this.currentUserID) {
            newSwapList.push(this.allSwaps[i]);
          }
        }
      }
    }
    return newSwapList;
  }
  public getPendingSwaps(): ISwap[] {
    let newSwapList: ISwap[] = [];
    if (typeof this.allSwaps != 'undefined' && this.allSwaps != null) {
      for (let i = 0; i < this.allSwaps.length; i++) {
        if (typeof this.allSwaps[i] != 'undefined' && this.allSwaps != null) {
          if (this.allSwaps[i].status == 'PENDING' && this.getUserIDFromPair(this.allSwaps[i].pair1) == this.currentUserID) {
            newSwapList.push(this.allSwaps[i]);
          }
        }
      }
    }
    return newSwapList;
  }
  public cancelSwap(swap: ISwap): void {
    alert('Canceling swap with id: ' + swap.id);
    this.matchesService.cancelSwap(swap.id).subscribe();
  }
  public acceptSwap(swap: ISwap): void {
    alert('Accepting swap with id: ' + swap.id);
    this.matchesService.acceptSwap(swap.id).subscribe();
  }
  public declineSwap(swap: ISwap): void {
    alert('Decline swap with id: ' + swap.id);
    this.matchesService.declineSwap(swap.id).subscribe();
  }
  public viewContactInfo(swap: ISwap): void {
    alert('Finding contact information for swap with id: ' + swap.id);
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
    this.matches = this.refineData(dataFromBody);
  }

  protected refineData(data: IMatches[]): IMatches[] {
    return data.sort(this.sortService.startSort(this.predicate, this.ascending ? 1 : -1));
  }

  protected fillComponentAttributesFromResponseBody(data: IMatches[] | null): IMatches[] {
    return data ?? [];
  }

  protected queryBackend(predicate?: string, ascending?: boolean): Observable<EntityArrayResponseType> {
    this.isLoading = true;
    const queryObject = {
      eagerload: true,
      sort: this.getSortQueryParam(predicate, ascending),
    };
    return this.matchesService.query(queryObject).pipe(tap(() => (this.isLoading = false)));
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
