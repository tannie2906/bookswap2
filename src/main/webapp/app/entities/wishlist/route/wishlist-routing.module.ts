import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';
import { WishlistComponent } from '../list/wishlist.component';
import { WishlistDetailComponent } from '../detail/wishlist-detail.component';
import { WishlistUpdateComponent } from '../update/wishlist-update.component';
import { WishlistRoutingResolveService } from './wishlist-routing-resolve.service';
import { ASC } from 'app/config/navigation.constants';

const wishlistRoute: Routes = [
  {
    path: '',
    component: WishlistComponent,

    canActivate: [UserRouteAccessService],
    data: {
      defaultSort: 'id,' + ASC,
    },
  },
  {
    path: ':id/view',
    component: WishlistDetailComponent,
    resolve: {
      wishlist: WishlistRoutingResolveService,
    },
    canActivate: [UserRouteAccessService],
    // data: {
    //   authorities: ['ROLE_USER'], // Adjust the role as needed
    // },
  },
  {
    path: 'new',
    component: WishlistUpdateComponent,
    resolve: {
      wishlist: WishlistRoutingResolveService,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    component: WishlistUpdateComponent,
    resolve: {
      wishlist: WishlistRoutingResolveService,
    },
    canActivate: [UserRouteAccessService],
  },
];

@NgModule({
  imports: [RouterModule.forChild(wishlistRoute)],
  exports: [RouterModule],
})
export class WishlistRoutingModule {}
