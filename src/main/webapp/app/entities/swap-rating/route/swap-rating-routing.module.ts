import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';
import { SwapRatingComponent } from '../list/swap-rating.component';
import { SwapRatingDetailComponent } from '../detail/swap-rating-detail.component';
import { SwapRatingUpdateComponent } from '../update/swap-rating-update.component';
import { SwapRatingRoutingResolveService } from './swap-rating-routing-resolve.service';
import { ASC } from 'app/config/navigation.constants';

const swapRatingRoute: Routes = [
  {
    path: '',
    component: SwapRatingComponent,
    data: {
      defaultSort: 'id,' + ASC,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    component: SwapRatingDetailComponent,
    resolve: {
      swapRating: SwapRatingRoutingResolveService,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    component: SwapRatingUpdateComponent,
    resolve: {
      swapRating: SwapRatingRoutingResolveService,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    component: SwapRatingUpdateComponent,
    resolve: {
      swapRating: SwapRatingRoutingResolveService,
    },
    canActivate: [UserRouteAccessService],
  },
];

@NgModule({
  imports: [RouterModule.forChild(swapRatingRoute)],
  exports: [RouterModule],
})
export class SwapRatingRoutingModule {}
