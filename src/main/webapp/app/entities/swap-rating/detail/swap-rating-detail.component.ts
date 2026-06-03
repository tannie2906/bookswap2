import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { ISwapRating } from '../swap-rating.model';

@Component({
  selector: 'jhi-swap-rating-detail',
  templateUrl: './swap-rating-detail.component.html',
})
export class SwapRatingDetailComponent implements OnInit {
  swapRating: ISwapRating | null = null;

  constructor(protected activatedRoute: ActivatedRoute) {}

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ swapRating }) => {
      this.swapRating = swapRating;
    });
  }

  previousState(): void {
    window.history.back();
  }
}
