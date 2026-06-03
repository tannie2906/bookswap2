import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';
import { MatchesComponent } from '../list/matches.component';
import { MatchesDetailComponent } from '../detail/matches-detail.component';
import { MatchesUpdateComponent } from '../update/matches-update.component';
import { MatchesRoutingResolveService } from './matches-routing-resolve.service';
import { ASC } from 'app/config/navigation.constants';

const matchesRoute: Routes = [
  {
    path: '',
    component: MatchesComponent,
    data: {
      defaultSort: 'id,' + ASC,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    component: MatchesDetailComponent,
    resolve: {
      matches: MatchesRoutingResolveService,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    component: MatchesUpdateComponent,
    resolve: {
      matches: MatchesRoutingResolveService,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    component: MatchesUpdateComponent,
    resolve: {
      matches: MatchesRoutingResolveService,
    },
    canActivate: [UserRouteAccessService],
  },
];

@NgModule({
  imports: [RouterModule.forChild(matchesRoute)],
  exports: [RouterModule],
})
export class MatchesRoutingModule {}
