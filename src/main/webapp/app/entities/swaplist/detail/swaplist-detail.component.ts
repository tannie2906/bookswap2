import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { ISwaplist } from '../swaplist.model';
import { SwaplistService } from '../service/swaplist.service';
import { AlertService } from '../../../core/util/alert.service';

import { IUserBookPair } from '../../user-book-pair/user-book-pair.model';
import { UserBookPairService } from '../../user-book-pair/service/user-book-pair.service';

@Component({
  selector: 'jhi-swaplist-detail',
  templateUrl: './swaplist-detail.component.html',
})
export class SwaplistDetailComponent implements OnInit {
  swaplist: ISwaplist | null = null;

  constructor(
    protected activatedRoute: ActivatedRoute,
    protected swaplistService: SwaplistService,
    protected userBookPairService: UserBookPairService,
    protected alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ swaplist }) => {
      this.swaplist = swaplist;
    });
  }

  previousState(): void {
    window.history.back();
  }

  removeBookFromSwaplist(bookId: number): void {
    // to delete the corresponding user book pair
    this.userBookPairService.deletePairOfSignedInUserByBook(bookId).subscribe(response => {
      if (response?.message) {
        //this.alertService.addAlert({ type: 'success', message: response.message });
      } else {
        // Handle unexpected response format
        console.error('Unexpected response format:', response);
      }
    });

    this.swaplistService.removeBookFromSwaplist(bookId).subscribe({
      next: (updatedSwaplist: ISwaplist) => {
        this.swaplist = updatedSwaplist; // Update the swaplist data
      },
      error() {
        // Handle error
      },
    });
  }

  refreshWishlist(): void {
    // Fetch the updated wishlist data
    this.swaplistService.getCurrentUserSwaplist().subscribe(
      (swaplist: ISwaplist) => {
        this.swaplist = swaplist;
      },
      error => {
        // Handle error
        console.error('Error fetching swaplist:', error);
        this.alertService.addAlert({ type: 'danger', message: 'Failed to fetch swaplist data' });
      }
    );
  }
}
