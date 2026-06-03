import { NgModule } from '@angular/core';
import { SharedModule } from 'app/shared/shared.module';
import { MatchesComponent } from './list/matches.component';
import { MatchesDetailComponent } from './detail/matches-detail.component';
import { MatchesUpdateComponent } from './update/matches-update.component';
import { MatchesDeleteDialogComponent } from './delete/matches-delete-dialog.component';
import { MatchesRoutingModule } from './route/matches-routing.module';
import { SwapRatingModule } from '../swap-rating/swap-rating.module';

@NgModule({
  imports: [SharedModule, MatchesRoutingModule, SwapRatingModule],
  declarations: [MatchesComponent, MatchesDetailComponent, MatchesUpdateComponent, MatchesDeleteDialogComponent],
})
export class MatchesModule {}
