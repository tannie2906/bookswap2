import { Injectable } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { Resolve, ActivatedRouteSnapshot, Router } from '@angular/router';
import { Observable, of, EMPTY } from 'rxjs';
import { mergeMap } from 'rxjs/operators';

import { IMatches } from '../matches.model';
import { MatchesService } from '../service/matches.service';

@Injectable({ providedIn: 'root' })
export class MatchesRoutingResolveService implements Resolve<IMatches | null> {
  constructor(protected service: MatchesService, protected router: Router) {}

  resolve(route: ActivatedRouteSnapshot): Observable<IMatches | null | never> {
    const id = route.params['id'];
    if (id) {
      return this.service.find(id).pipe(
        mergeMap((matches: HttpResponse<IMatches>) => {
          if (matches.body) {
            return of(matches.body);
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
