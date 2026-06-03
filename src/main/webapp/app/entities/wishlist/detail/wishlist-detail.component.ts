import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { IWishlist } from '../wishlist.model';
import { WishlistService } from '../service/wishlist.service';
import { AlertService } from '../../../core/util/alert.service';

@Component({
  selector: 'jhi-wishlist-detail',
  templateUrl: './wishlist-detail.component.html',
  styleUrls: ['./wishlist-detail.component.scss'],
})
export class WishlistDetailComponent implements OnInit {
  wishlist: IWishlist | null = null;

  constructor(protected activatedRoute: ActivatedRoute, protected wishlistService: WishlistService, protected alertService: AlertService) {}

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ wishlist }) => {
      this.wishlist = wishlist;
    });
  }

  previousState(): void {
    window.history.back();
  }

  removeBookFromWishlist(bookId: number): void {
    this.wishlistService.removeBookFromWishlist(bookId).subscribe({
      next: (updatedWishlist: IWishlist) => {
        this.wishlist = updatedWishlist; // Update the wishlist data
      },
      error() {
        // Handle error
      },
    });
  }

  refreshWishlist(): void {
    // Fetch the updated wishlist data
    this.wishlistService.getCurrentUserWishlist().subscribe(
      (wishlist: IWishlist) => {
        this.wishlist = wishlist;
      },
      error => {
        // Handle error
        console.error('Error fetching wishlist:', error);
        this.alertService.addAlert({ type: 'danger', message: 'Failed to fetch wishlist data' });
      }
    );
  }
}
