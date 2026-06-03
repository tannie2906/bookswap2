import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';
import { SwaplistComponent } from '../list/swaplist.component';
import { SwaplistDetailComponent } from '../detail/swaplist-detail.component';
import { SwaplistUpdateComponent } from '../update/swaplist-update.component';
import { SwaplistRoutingResolveService } from './swaplist-routing-resolve.service';
import { ASC } from 'app/config/navigation.constants';

const swaplistRoute: Routes = [
  {
    path: '',
    component: SwaplistComponent,
    data: {
      defaultSort: 'id,' + ASC,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    component: SwaplistDetailComponent,
    resolve: {
      swaplist: SwaplistRoutingResolveService,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    component: SwaplistUpdateComponent,
    resolve: {
      swaplist: SwaplistRoutingResolveService,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    component: SwaplistUpdateComponent,
    resolve: {
      swaplist: SwaplistRoutingResolveService,
    },
    canActivate: [UserRouteAccessService],
  },
];

@NgModule({
  imports: [RouterModule.forChild(swaplistRoute)],
  exports: [RouterModule],
})
export class SwaplistRoutingModule {}
