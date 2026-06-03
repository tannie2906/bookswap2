import { Injectable } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { Resolve, ActivatedRouteSnapshot, Router } from '@angular/router';
import { Observable, of, EMPTY } from 'rxjs';
import { mergeMap } from 'rxjs/operators';

import { IUserBookPair } from '../user-book-pair.model';
import { UserBookPairService } from '../service/user-book-pair.service';

@Injectable({ providedIn: 'root' })
export class UserBookPairRoutingResolveService implements Resolve<IUserBookPair | null> {
  constructor(protected service: UserBookPairService, protected router: Router) {}

  resolve(route: ActivatedRouteSnapshot): Observable<IUserBookPair | null | never> {
    const id = route.params['id'];
    if (id) {
      return this.service.find(id).pipe(
        mergeMap((userBookPair: HttpResponse<IUserBookPair>) => {
          if (userBookPair.body) {
            return of(userBookPair.body);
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
