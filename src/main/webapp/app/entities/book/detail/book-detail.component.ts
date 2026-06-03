import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { IBook } from '../book.model';
import { DataUtils } from 'app/core/util/data-util.service';

import { WishlistService } from '../../wishlist/service/wishlist.service';
import { SwaplistService } from '../../swaplist/service/swaplist.service';

import { UserBookPairService } from '../../user-book-pair/service/user-book-pair.service';
import { UserProfileService } from '../../user-profile/service/user-profile.service';
import { IUserProfile } from '../../user-profile/user-profile.model';
import { IUserBookPair } from '../../user-book-pair/user-book-pair.model';
import { SwapService } from '../../swap/service/swap.service';
import { BookService } from '../service/book.service';

import { AlertService } from 'app/core/util/alert.service';
import { FontSizeService } from '../../../../../java/team/bham/service/font-size.service';
import { AccountService } from 'app/core/auth/account.service';
@Component({
  selector: 'jhi-book-detail',
  templateUrl: './book-detail.component.html',
  styleUrls: ['./book-detail.component.scss'],
})
export class BookDetailComponent implements OnInit {
  book: IBook | null = null;
  profilesOffering: IUserProfile[] = [];
  currentUserBookPair: IUserBookPair | null = null;

  pairsOfCurrentUser: IUserBookPair[] = [];
  booksOfCurrentPairs: IBook[] = [];

  constructor(
    protected dataUtils: DataUtils,
    protected activatedRoute: ActivatedRoute,
    protected wishlistService: WishlistService,
    protected swaplistService: SwaplistService,

    protected userProfileService: UserProfileService,
    protected userBookPairService: UserBookPairService,
    protected swapService: SwapService,
    protected bookService: BookService,

    protected alertService: AlertService,
    public fontSizeService: FontSizeService,
    private accountService: AccountService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ book }) => {
      this.book = book;
    });

    if (this.book != null) {
      this.userProfileService.getProfileOffering(this.book.id).subscribe(res => (this.profilesOffering = res.body || []));
      this.userBookPairService.findPairsOfSignedInUser().subscribe(res => {
        this.pairsOfCurrentUser = res.body || []; // loop to stop offering the same book
        for (let i = 0; i < this.pairsOfCurrentUser.length; i++) {
          if (this.book != null) {
            let currentBook = this.pairsOfCurrentUser[i].book;
            if (currentBook != null) {
              if (this.book != null && currentBook.id == this.book.id) {
                this.pairsOfCurrentUser.splice(i, 1);
              }
            }
          }
        }
      });
      this.userBookPairService.findBooksOfSignedInUser().subscribe(res => (this.booksOfCurrentPairs = res.body || []));
    }
  }

  byteSize(base64String: string): string {
    return this.dataUtils.byteSize(base64String);
  }

  openFile(base64String: string, contentType: string | null | undefined): void {
    this.dataUtils.openFile(base64String, contentType);
  }

  previousState(): void {
    window.history.back();
  }

  addToWishlist(bookId: number): void {
    if (this.accountService.isAuthenticated()) {
      this.wishlistService.addToWishlist(bookId).subscribe(
        response => {
          if (response?.message) {
            this.alertService.addAlert({ type: 'success', message: response.message });
          } else {
            // Handle unexpected response format
            console.error('Unexpected response format:', response);
          }
        },
        error => {
          if (error?.error?.error) {
            this.alertService.addAlert({ type: 'danger', message: error.error.error });
          } else {
            // Handle unexpected error format
            console.error('Unexpected error format:', error);
          }
        }
      );
    } else {
      this.router.navigate(['/login']);
    }
  }

  addToSwaplist(bookId: number): void {
    if (this.accountService.isAuthenticated()) {
      this.userBookPairService.addUserBookPair(bookId).subscribe();

      this.swaplistService.addToSwaplist(bookId).subscribe(
        response => {
          if (response?.message) {
            this.alertService.addAlert({ type: 'success', message: response.message });
          } else {
            // Handle unexpected response format
            console.error('Unexpected response format:', response);
          }
        },
        error => {
          if (error?.error?.error) {
            this.alertService.addAlert({ type: 'danger', message: error.error.error });
          } else {
            // Handle unexpected error format
            console.error('Unexpected error format:', error);
          }
        }
      );
    } else {
      this.router.navigate(['/login']);
    }
  }

  /*
    ALL TO DO WITH OFFERS LIST FROM HERE DOWN
  */
  checkForOffers(): Boolean {
    if (this.profilesOffering != null) {
      return this.profilesOffering.length != 0;
    } else {
      return false;
    }
  }

  getListOfOffers(bookID: number): IUserProfile[] {
    if (this.profilesOffering != null) {
      return this.profilesOffering;
    } else {
      return [];
    }
  }

  proceedWithSwap(pair1: IUserBookPair) {
    // pair 1 is selected, pair2 is current
    if (pair1 != null && this.currentUserBookPair != null) {
      this.userBookPairService.checkValidPair(pair1.id, this.currentUserBookPair.id).subscribe(res => {
        if (res.body && this.currentUserBookPair != null) {
          this.swapService.createSwapWithUser([pair1, this.currentUserBookPair]).subscribe();
        } else {
          alert('Request for this swap has already been made!');
        }
      });
    } else {
      alert('Signed in user has no pairs');
    }
  }

  isCurrentUserBookPair(bookID: number, userID: number): Boolean {
    if (this.currentUserBookPair != null) {
      if (typeof this.currentUserBookPair.userProfile != 'undefined' && this.currentUserBookPair.userProfile != null) {
        if (typeof this.currentUserBookPair.book != 'undefined' && this.currentUserBookPair.book != null) {
          return this.currentUserBookPair.userProfile.id == userID && this.currentUserBookPair.book.id == bookID;
        }
      }
    }
    return false;
  }

  initiateSwapWithUser(bookID: number, userID: number) {
    this.userBookPairService.findCorrespondingPair(bookID, userID).subscribe(res => {
      if (res.body != null) {
        if (this.currentUserBookPair == res.body) {
          this.currentUserBookPair = null;
        } else {
          this.currentUserBookPair = res.body;
        }
        //  this.selectPairToOffer(res.body);
      }
    });
  }

  getBookFromId(book: Pick<IBook, 'id'> | null | undefined): IBook[] {
    // Eventually get full book to display cover, currently only name
    if (typeof book == 'object' && book != null) {
      for (let i = 0; i < this.booksOfCurrentPairs.length; i++) {
        if (this.booksOfCurrentPairs[i].id == book.id) {
          return [this.booksOfCurrentPairs[i]];
        }
      }
    }
    return [];
  }
}
