import { Injectable } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { Resolve, ActivatedRouteSnapshot, Router } from '@angular/router';
import { Observable, of, EMPTY } from 'rxjs';
import { mergeMap } from 'rxjs/operators';

import { ISwaplist } from '../swaplist.model';
import { SwaplistService } from '../service/swaplist.service';

@Injectable({ providedIn: 'root' })
export class SwaplistRoutingResolveService implements Resolve<ISwaplist | null> {
  constructor(protected service: SwaplistService, protected router: Router) {}

  resolve(route: ActivatedRouteSnapshot): Observable<ISwaplist | null | never> {
    const id = route.params['id'];
    if (id) {
      return this.service.find(id).pipe(
        mergeMap((swaplist: HttpResponse<ISwaplist>) => {
          if (swaplist.body) {
            return of(swaplist.body);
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
