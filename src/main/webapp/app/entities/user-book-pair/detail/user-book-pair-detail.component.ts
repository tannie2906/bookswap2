import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { IUserBookPair } from '../user-book-pair.model';

@Component({
  selector: 'jhi-user-book-pair-detail',
  templateUrl: './user-book-pair-detail.component.html',
})
export class UserBookPairDetailComponent implements OnInit {
  userBookPair: IUserBookPair | null = null;

  constructor(protected activatedRoute: ActivatedRoute) {}

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ userBookPair }) => {
      this.userBookPair = userBookPair;
    });
  }

  previousState(): void {
    window.history.back();
  }
}
