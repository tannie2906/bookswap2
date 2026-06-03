import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { ISwapRating } from '../swap-rating.model';
import { SwapRatingService } from '../service/swap-rating.service';
import { ITEM_DELETED_EVENT } from 'app/config/navigation.constants';

@Component({
  templateUrl: './swap-rating-delete-dialog.component.html',
})
export class SwapRatingDeleteDialogComponent {
  swapRating?: ISwapRating;

  constructor(protected swapRatingService: SwapRatingService, protected activeModal: NgbActiveModal) {}

  cancel(): void {
    this.activeModal.dismiss();
  }

  confirmDelete(id: number): void {
    this.swapRatingService.delete(id).subscribe(() => {
      this.activeModal.close(ITEM_DELETED_EVENT);
    });
  }
}
