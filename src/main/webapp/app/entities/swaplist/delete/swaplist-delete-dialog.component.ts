import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { ISwaplist } from '../swaplist.model';
import { SwaplistService } from '../service/swaplist.service';
import { ITEM_DELETED_EVENT } from 'app/config/navigation.constants';

@Component({
  templateUrl: './swaplist-delete-dialog.component.html',
})
export class SwaplistDeleteDialogComponent {
  swaplist?: ISwaplist;

  constructor(protected swaplistService: SwaplistService, protected activeModal: NgbActiveModal) {}

  cancel(): void {
    this.activeModal.dismiss();
  }

  confirmDelete(id: number): void {
    this.swaplistService.delete(id).subscribe(() => {
      this.activeModal.close(ITEM_DELETED_EVENT);
    });
  }
}
