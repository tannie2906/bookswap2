import { NgModule } from '@angular/core';
import { SharedModule } from 'app/shared/shared.module';
import { SwapRatingComponent } from './list/swap-rating.component';
import { SwapRatingDetailComponent } from './detail/swap-rating-detail.component';
import { SwapRatingUpdateComponent } from './update/swap-rating-update.component';
import { SwapRatingDeleteDialogComponent } from './delete/swap-rating-delete-dialog.component';
import { SwapRatingRoutingModule } from './route/swap-rating-routing.module';
import { SwapRatingFormComponent } from './form/swap-rating-form.component';
import { RatingCircleComponent } from './rating-circle/rating-circle.component';

@NgModule({
  imports: [SharedModule, SwapRatingRoutingModule],
  declarations: [
    SwapRatingComponent,
    SwapRatingDetailComponent,
    SwapRatingUpdateComponent,
    SwapRatingDeleteDialogComponent,
    SwapRatingFormComponent,
    RatingCircleComponent,
  ],
  exports: [SwapRatingFormComponent],
})
export class SwapRatingModule {}
