import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';
import { UserBookPairComponent } from '../list/user-book-pair.component';
import { UserBookPairDetailComponent } from '../detail/user-book-pair-detail.component';
import { UserBookPairUpdateComponent } from '../update/user-book-pair-update.component';
import { UserBookPairRoutingResolveService } from './user-book-pair-routing-resolve.service';
import { ASC } from 'app/config/navigation.constants';

const userBookPairRoute: Routes = [
  {
    path: '',
    component: UserBookPairComponent,
    data: {
      defaultSort: 'id,' + ASC,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    component: UserBookPairDetailComponent,
    resolve: {
      userBookPair: UserBookPairRoutingResolveService,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    component: UserBookPairUpdateComponent,
    resolve: {
      userBookPair: UserBookPairRoutingResolveService,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    component: UserBookPairUpdateComponent,
    resolve: {
      userBookPair: UserBookPairRoutingResolveService,
    },
    canActivate: [UserRouteAccessService],
  },
];

@NgModule({
  imports: [RouterModule.forChild(userBookPairRoute)],
  exports: [RouterModule],
})
export class UserBookPairRoutingModule {}
