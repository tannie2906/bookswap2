import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http'; // for search

import { VERSION } from 'app/app.constants';
import { Account } from 'app/core/auth/account.model';
import { AccountService } from 'app/core/auth/account.service';
import { LoginService } from 'app/login/login.service';
import { ProfileService } from 'app/layouts/profiles/profile.service';
import { EntityNavbarItems } from 'app/entities/entity-navbar-items';
import { IWishlist } from '../../entities/wishlist/wishlist.model';
import { WishlistService } from '../../entities/wishlist/service/wishlist.service';
import { BookService } from '../../entities/book/service/book.service';

import { ISwaplist } from '../../entities/swaplist/swaplist.model';
import { SwaplistService } from '../../entities/swaplist/service/swaplist.service';

import { IUserProfile } from '../../entities/user-profile/user-profile.model';
import { UserProfileService } from '../../entities/user-profile/service/user-profile.service';

@Component({
  selector: 'jhi-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent implements OnInit {
  inProduction?: boolean;
  isNavbarCollapsed = true;
  openAPIEnabled?: boolean;
  version = '';
  account: Account | null = null;
  entitiesNavbarItems: any[] = [];
  wishlist?: IWishlist | null = null;
  swaplist?: ISwaplist | null = null;
  userProfile?: IUserProfile | null = null;
  searchResults: any[] = [];
  searchTerm = ''; // Initialize searchTerm
  searchType = '';

  constructor(
    private http: HttpClient,
    private bookService: BookService,
    private loginService: LoginService,
    private accountService: AccountService,
    private profileService: ProfileService,
    private router: Router,
    protected wishlistService: WishlistService,
    protected swaplistService: SwaplistService,
    protected userprofileService: UserProfileService
  ) {
    if (VERSION) {
      this.version = VERSION.toLowerCase().startsWith('v') ? VERSION : `v${VERSION}`;
    }
  }

  ngOnInit(): void {
    this.entitiesNavbarItems = EntityNavbarItems;
    this.profileService.getProfileInfo().subscribe(profileInfo => {
      this.inProduction = profileInfo.inProduction;
      this.openAPIEnabled = profileInfo.openAPIEnabled;
    });

    this.accountService.getAuthenticationState().subscribe(account => {
      this.account = account;
      if (account) {
        // If user is authenticated, load their wishlist
        this.loadWishlist();
        this.loadSwaplist();
        this.loadUserprofile();
      }
    });
  }

  loadUserprofile(): void {
    // Call your service method to get wishlists
    this.userprofileService.getCurrentUserProfile().subscribe(
      userProfile => {
        this.userProfile = userProfile;
      },
      error => {
        console.error('Error fetching userProfile:', error);
        // Handle the error, e.g., display a message to the user
      }
    );
  }

  search(): void {
    if (this.searchTerm) {
      this.bookService.searchBook(this.searchTerm).subscribe({
        next: (response: any) => {
          if (Array.isArray(response) && response.length > 0) {
            // eslint-disable-next-line no-console
            console.log('Navigating to search results with parameters:', { results: JSON.stringify(response) });
            this.router.navigate(['/search-results'], { queryParams: { results: JSON.stringify(response) } });
          } else {
            // eslint-disable-next-line no-console
            console.log('No search results found');
            this.router.navigate(['/search-results'], { queryParams: { empty: true } });
          }
        },
        error: error => {
          console.error('Error searching for books:', error);
          if (error.status === 404) {
            // eslint-disable-next-line no-console
            console.log('No search results found');
            this.router.navigate(['/search-results'], { queryParams: { empty: true } });
          }
        },
      });
    }
  }

  loadWishlist(): void {
    // Call your service method to get wishlists
    this.wishlistService.getCurrentUserWishlist().subscribe(
      wishlist => {
        this.wishlist = wishlist;
      },
      error => {
        console.error('Error fetching wishlist:', error);
        // Handle the error, e.g., display a message to the user
      }
    );
  }

  loadSwaplist(): void {
    // Call your service method to get swaplist
    this.swaplistService.getCurrentUserSwaplist().subscribe(
      swaplist => {
        this.swaplist = swaplist;
      },
      error => {
        console.error('Error fetching swaplist:', error);
        // Handle the error, e.g., display a message to the user
      }
    );
  }

  collapseNavbar(): void {
    this.isNavbarCollapsed = true;
  }

  login(): void {
    this.router.navigate(['/login']);
  }

  logout(): void {
    this.collapseNavbar();
    this.loginService.logout();
    this.router.navigate(['']);
  }

  toggleNavbar(): void {
    this.isNavbarCollapsed = !this.isNavbarCollapsed;
  }

  isAuthenticated(): boolean {
    return this.accountService.isAuthenticated();
  }
}
