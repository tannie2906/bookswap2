import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { IUserBookPair } from '../user-book-pair.model';
import { UserBookPairService } from '../service/user-book-pair.service';
import { ITEM_DELETED_EVENT } from 'app/config/navigation.constants';

@Component({
  templateUrl: './user-book-pair-delete-dialog.component.html',
})
export class UserBookPairDeleteDialogComponent {
  userBookPair?: IUserBookPair;

  constructor(protected userBookPairService: UserBookPairService, protected activeModal: NgbActiveModal) {}

  cancel(): void {
    this.activeModal.dismiss();
  }

  confirmDelete(id: number): void {
    this.userBookPairService.delete(id).subscribe(() => {
      this.activeModal.close(ITEM_DELETED_EVENT);
    });
  }
}
