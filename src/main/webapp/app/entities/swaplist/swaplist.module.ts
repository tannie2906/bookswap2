import { NgModule } from '@angular/core';
import { SharedModule } from 'app/shared/shared.module';
import { SwaplistComponent } from './list/swaplist.component';
import { SwaplistDetailComponent } from './detail/swaplist-detail.component';
import { SwaplistUpdateComponent } from './update/swaplist-update.component';
import { SwaplistDeleteDialogComponent } from './delete/swaplist-delete-dialog.component';
import { SwaplistRoutingModule } from './route/swaplist-routing.module';

@NgModule({
  imports: [SharedModule, SwaplistRoutingModule],
  declarations: [SwaplistComponent, SwaplistDetailComponent, SwaplistUpdateComponent, SwaplistDeleteDialogComponent],
})
export class SwaplistModule {}
