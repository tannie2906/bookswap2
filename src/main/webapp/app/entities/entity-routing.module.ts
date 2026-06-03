import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

@NgModule({
  imports: [
    RouterModule.forChild([
      {
        path: 'user-profile',
        data: { pageTitle: 'UserProfiles' },
        loadChildren: () => import('./user-profile/user-profile.module').then(m => m.UserProfileModule),
      },
      {
        path: 'book',
        data: { pageTitle: 'Books' },
        loadChildren: () => import('./book/book.module').then(m => m.BookModule),
      },
      {
        path: 'user-book-pair',
        data: { pageTitle: 'UserBookPairs' },
        loadChildren: () => import('./user-book-pair/user-book-pair.module').then(m => m.UserBookPairModule),
      },
      {
        path: 'swap',
        data: { pageTitle: 'Swaps' },
        loadChildren: () => import('./swap/swap.module').then(m => m.SwapModule),
      },
      {
        path: 'swap-rating',
        data: { pageTitle: 'SwapRatings' },
        loadChildren: () => import('./swap-rating/swap-rating.module').then(m => m.SwapRatingModule),
      },
      {
        path: 'wishlist',
        data: { pageTitle: 'Wishlists' },
        loadChildren: () => import('./wishlist/wishlist.module').then(m => m.WishlistModule),
      },
      {
        path: 'swaplist',
        data: { pageTitle: 'Swaplists' },
        loadChildren: () => import('./swaplist/swaplist.module').then(m => m.SwaplistModule),
      },
      {
        path: 'matches',
        data: { pageTitle: 'Matches' },
        loadChildren: () => import('./matches/matches.module').then(m => m.MatchesModule),
      },
      /* jhipster-needle-add-entity-route - JHipster will add entity modules routes here */
    ]),
  ],
})
export class EntityRoutingModule {}
