import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import dayjs from 'dayjs/esm';

import { isPresent } from 'app/core/util/operators';
import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { IWishlist, NewWishlist } from '../wishlist.model';

import { AlertService } from 'app/core/util/alert.service';

export type PartialUpdateWishlist = Partial<IWishlist> & Pick<IWishlist, 'id'>;

type RestOf<T extends IWishlist | NewWishlist> = Omit<T, 'timeAdded'> & {
  timeAdded?: string | null;
};

export type RestWishlist = RestOf<IWishlist>;

export type NewRestWishlist = RestOf<NewWishlist>;

export type PartialUpdateRestWishlist = RestOf<PartialUpdateWishlist>;

export type EntityResponseType = HttpResponse<IWishlist>;
export type EntityArrayResponseType = HttpResponse<IWishlist[]>;

@Injectable({ providedIn: 'root' })
export class WishlistService {
  protected resourceUrl = this.applicationConfigService.getEndpointFor('api/wishlists');

  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService,
    protected alertService: AlertService
  ) {}

  create(wishlist: NewWishlist): Observable<EntityResponseType> {
    const copy = this.convertDateFromClient(wishlist);
    return this.http
      .post<RestWishlist>(this.resourceUrl, copy, { observe: 'response' })
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  update(wishlist: IWishlist): Observable<EntityResponseType> {
    const copy = this.convertDateFromClient(wishlist);
    return this.http
      .put<RestWishlist>(`${this.resourceUrl}/${this.getWishlistIdentifier(wishlist)}`, copy, { observe: 'response' })
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  partialUpdate(wishlist: PartialUpdateWishlist): Observable<EntityResponseType> {
    const copy = this.convertDateFromClient(wishlist);
    return this.http
      .patch<RestWishlist>(`${this.resourceUrl}/${this.getWishlistIdentifier(wishlist)}`, copy, { observe: 'response' })
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  find(id: number): Observable<EntityResponseType> {
    return this.http
      .get<RestWishlist>(`${this.resourceUrl}/${id}`, { observe: 'response' })
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  query(req?: any): Observable<EntityArrayResponseType> {
    const options = createRequestOption(req);
    return this.http
      .get<RestWishlist[]>(this.resourceUrl, { params: options, observe: 'response' })
      .pipe(map(res => this.convertResponseArrayFromServer(res)));
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  getWishlistIdentifier(wishlist: Pick<IWishlist, 'id'>): number {
    return wishlist.id;
  }

  compareWishlist(o1: Pick<IWishlist, 'id'> | null, o2: Pick<IWishlist, 'id'> | null): boolean {
    return o1 && o2 ? this.getWishlistIdentifier(o1) === this.getWishlistIdentifier(o2) : o1 === o2;
  }

  addWishlistToCollectionIfMissing<Type extends Pick<IWishlist, 'id'>>(
    wishlistCollection: Type[],
    ...wishlistsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const wishlists: Type[] = wishlistsToCheck.filter(isPresent);
    if (wishlists.length > 0) {
      const wishlistCollectionIdentifiers = wishlistCollection.map(wishlistItem => this.getWishlistIdentifier(wishlistItem)!);
      const wishlistsToAdd = wishlists.filter(wishlistItem => {
        const wishlistIdentifier = this.getWishlistIdentifier(wishlistItem);
        if (wishlistCollectionIdentifiers.includes(wishlistIdentifier)) {
          return false;
        }
        wishlistCollectionIdentifiers.push(wishlistIdentifier);
        return true;
      });
      return [...wishlistsToAdd, ...wishlistCollection];
    }
    return wishlistCollection;
  }

  addToWishlist(bookId: number): Observable<any> {
    return this.http.post<RestWishlist>(`${this.resourceUrl}/add-to-wishlist?bookId=${bookId}`, {}, { observe: 'response' }).pipe(
      map((res: HttpResponse<RestWishlist>) => {
        const response = this.convertResponseFromServer(res);

        if (res.ok) {
          this.alertService.addAlert({ type: 'success', message: 'Book added to wishlist successfully' });
        } else {
          this.alertService.addAlert({ type: 'danger', message: 'Failed to add book to wishlist' });
        }

        return response;
      })
    );
  }

  getCurrentUserWishlist(): Observable<IWishlist> {
    return this.http.get<IWishlist>(`${this.resourceUrl}/current-user`);
  }

  removeBookFromWishlist(bookId: number): Observable<any> {
    return this.http.delete<any>(`${this.resourceUrl}/remove-from-wishlist?bookId=${bookId}`, { observe: 'response' }).pipe(
      map((res: HttpResponse<IWishlist>) => {
        // Define the return type explicitly
        if (res.ok) {
          this.alertService.addAlert({ type: 'success', message: 'Book removed from wishlist successfully' });
        } else {
          this.alertService.addAlert({ type: 'danger', message: 'Failed to remove book from wishlist' });
        }
        return res.body; // Return the response body
      })
    );
  }

  protected convertDateFromClient<T extends IWishlist | NewWishlist | PartialUpdateWishlist>(wishlist: T): RestOf<T> {
    return {
      ...wishlist,
      timeAdded: wishlist.timeAdded?.toJSON() ?? null,
    };
  }

  protected convertDateFromServer(restWishlist: RestWishlist): IWishlist {
    return {
      ...restWishlist,
      timeAdded: restWishlist.timeAdded ? dayjs(restWishlist.timeAdded) : undefined,
    };
  }

  protected convertResponseFromServer(res: HttpResponse<RestWishlist>): HttpResponse<IWishlist> {
    return res.clone({
      body: res.body ? this.convertDateFromServer(res.body) : null,
    });
  }

  protected convertResponseArrayFromServer(res: HttpResponse<RestWishlist[]>): HttpResponse<IWishlist[]> {
    return res.clone({
      body: res.body ? res.body.map(item => this.convertDateFromServer(item)) : null,
    });
  }
}
