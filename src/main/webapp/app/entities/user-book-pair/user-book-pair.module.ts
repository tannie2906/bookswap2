import { NgModule } from '@angular/core';
import { SharedModule } from 'app/shared/shared.module';
import { UserBookPairComponent } from './list/user-book-pair.component';
import { UserBookPairDetailComponent } from './detail/user-book-pair-detail.component';
import { UserBookPairUpdateComponent } from './update/user-book-pair-update.component';
import { UserBookPairDeleteDialogComponent } from './delete/user-book-pair-delete-dialog.component';
import { UserBookPairRoutingModule } from './route/user-book-pair-routing.module';

@NgModule({
  imports: [SharedModule, UserBookPairRoutingModule],
  declarations: [UserBookPairComponent, UserBookPairDetailComponent, UserBookPairUpdateComponent, UserBookPairDeleteDialogComponent],
})
export class UserBookPairModule {}
