import { Injectable } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { Resolve, ActivatedRouteSnapshot, Router } from '@angular/router';
import { Observable, of, EMPTY } from 'rxjs';
import { mergeMap } from 'rxjs/operators';

import { ISwapRating } from '../swap-rating.model';
import { SwapRatingService } from '../service/swap-rating.service';

@Injectable({ providedIn: 'root' })
export class SwapRatingRoutingResolveService implements Resolve<ISwapRating | null> {
  constructor(protected service: SwapRatingService, protected router: Router) {}

  resolve(route: ActivatedRouteSnapshot): Observable<ISwapRating | null | never> {
    const id = route.params['id'];
    if (id) {
      return this.service.find(id).pipe(
        mergeMap((swapRating: HttpResponse<ISwapRating>) => {
          if (swapRating.body) {
            return of(swapRating.body);
          } else {
            this.router.navigate(['404']);
            return EMPTY;
          }
        })
      );
    }
    return of(null);
  }
}
