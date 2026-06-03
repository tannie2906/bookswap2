import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { SwapRatingService } from '../service/swap-rating.service';
import { ISwapRating, NewSwapRating } from '../swap-rating.model';
import { SwapDetails } from '../list/swap-rating.component';

@Component({
  selector: 'jhi-swap-rating-form',
  templateUrl: './swap-rating-form.component.html',
  styleUrls: ['../swap-rating.component.scss'],
})
export class SwapRatingFormComponent implements OnInit {
  @Input() swapDetails!: SwapDetails;

  isSaving = false;

  review = new FormGroup({
    userRating: new FormControl(1, { nonNullable: true }),
    bookRating: new FormControl(1, { nonNullable: true }),
  });

  constructor(protected swapRatingService: SwapRatingService) {}

  ngOnInit(): void {}

  onSubmit(): void {
    this.isSaving = true;
    const finished = this.finish();

    if (finished.id !== null) {
      this.swapRatingService.authenticatedUpdate(finished).subscribe(_ => {
        return;
      });
    } else {
      this.swapRatingService.create(finished).subscribe(_ => {
        return;
      });
    }

    window.location.reload();
  }

  onReset(): void {
    this.isSaving = false;
    this.review.reset();
  }

  finish(): ISwapRating | NewSwapRating {
    let id = null;
    if (this.swapDetails.swapRating) {
      id = this.swapDetails.swapRating.id;
    }

    return {
      id,
      userRating: this.review.value.userRating,
      bookRating: this.review.value.bookRating,
      userProfile: this.swapDetails.userProfile,
      swap: this.swapDetails.swap,
    };
  }
}
