import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';

import { isPresent } from 'app/core/util/operators';
import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { ISwapRating, NewSwapRating } from '../swap-rating.model';
import { ISwap } from 'app/entities/swap/swap.model';

export type PartialUpdateSwapRating = Partial<ISwapRating> & Pick<ISwapRating, 'id'>;

export type EntityResponseType = HttpResponse<ISwapRating>;
export type EntityArrayResponseType = HttpResponse<ISwapRating[]>;

@Injectable({ providedIn: 'root' })
export class SwapRatingService {
  protected resourceUrl = this.applicationConfigService.getEndpointFor('api/swap-ratings');

  constructor(protected http: HttpClient, protected applicationConfigService: ApplicationConfigService) {}

  create(swapRating: NewSwapRating): Observable<EntityResponseType> {
    return this.http.post<ISwapRating>(this.resourceUrl, swapRating, { observe: 'response' });
  }

  update(swapRating: ISwapRating): Observable<EntityResponseType> {
    return this.http.put<ISwapRating>(`${this.resourceUrl}/${this.getSwapRatingIdentifier(swapRating)}`, swapRating, {
      observe: 'response',
    });
  }

  partialUpdate(swapRating: PartialUpdateSwapRating): Observable<EntityResponseType> {
    return this.http.patch<ISwapRating>(`${this.resourceUrl}/${this.getSwapRatingIdentifier(swapRating)}`, swapRating, {
      observe: 'response',
    });
  }

  authenticatedUpdate(swapRating: ISwapRating): Observable<EntityResponseType> {
    return this.http.put<ISwapRating>(`${this.resourceUrl}/authenticated/${this.getSwapRatingIdentifier(swapRating)}`, swapRating, {
      observe: 'response',
    });
  }

  find(id: number): Observable<EntityResponseType> {
    return this.http.get<ISwapRating>(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  query(req?: any): Observable<EntityArrayResponseType> {
    const options = createRequestOption(req);
    return this.http.get<ISwapRating[]>(this.resourceUrl, { params: options, observe: 'response' });
  }

  relevant(req?: any): Observable<EntityArrayResponseType> {
    const options = createRequestOption(req);
    return this.http.get<ISwap[]>(`${this.resourceUrl}/relevant`, { params: options, observe: 'response' });
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  getSwapRatingIdentifier(swapRating: Pick<ISwapRating, 'id'>): number {
    return swapRating.id;
  }

  compareSwapRating(o1: Pick<ISwapRating, 'id'> | null, o2: Pick<ISwapRating, 'id'> | null): boolean {
    return o1 && o2 ? this.getSwapRatingIdentifier(o1) === this.getSwapRatingIdentifier(o2) : o1 === o2;
  }

  addSwapRatingToCollectionIfMissing<Type extends Pick<ISwapRating, 'id'>>(
    swapRatingCollection: Type[],
    ...swapRatingsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const swapRatings: Type[] = swapRatingsToCheck.filter(isPresent);
    if (swapRatings.length > 0) {
      const swapRatingCollectionIdentifiers = swapRatingCollection.map(swapRatingItem => this.getSwapRatingIdentifier(swapRatingItem)!);
      const swapRatingsToAdd = swapRatings.filter(swapRatingItem => {
        const swapRatingIdentifier = this.getSwapRatingIdentifier(swapRatingItem);
        if (swapRatingCollectionIdentifiers.includes(swapRatingIdentifier)) {
          return false;
        }
        swapRatingCollectionIdentifiers.push(swapRatingIdentifier);
        return true;
      });
      return [...swapRatingsToAdd, ...swapRatingCollection];
    }
    return swapRatingCollection;
  }
}
