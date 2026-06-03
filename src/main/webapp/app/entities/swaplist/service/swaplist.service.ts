import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import dayjs from 'dayjs/esm';

import { isPresent } from 'app/core/util/operators';
import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { ISwaplist, NewSwaplist } from '../swaplist.model';

import { AlertService } from 'app/core/util/alert.service';

export type PartialUpdateSwaplist = Partial<ISwaplist> & Pick<ISwaplist, 'id'>;

type RestOf<T extends ISwaplist | NewSwaplist> = Omit<T, 'timeAdded'> & {
  timeAdded?: string | null;
};

export type RestSwaplist = RestOf<ISwaplist>;

export type NewRestSwaplist = RestOf<NewSwaplist>;

export type PartialUpdateRestSwaplist = RestOf<PartialUpdateSwaplist>;

export type EntityResponseType = HttpResponse<ISwaplist>;
export type EntityArrayResponseType = HttpResponse<ISwaplist[]>;

@Injectable({ providedIn: 'root' })
export class SwaplistService {
  protected resourceUrl = this.applicationConfigService.getEndpointFor('api/swaplists');

  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService,
    protected alertService: AlertService
  ) {}

  create(swaplist: NewSwaplist): Observable<EntityResponseType> {
    const copy = this.convertDateFromClient(swaplist);
    return this.http
      .post<RestSwaplist>(this.resourceUrl, copy, { observe: 'response' })
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  update(swaplist: ISwaplist): Observable<EntityResponseType> {
    const copy = this.convertDateFromClient(swaplist);
    return this.http
      .put<RestSwaplist>(`${this.resourceUrl}/${this.getSwaplistIdentifier(swaplist)}`, copy, { observe: 'response' })
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  partialUpdate(swaplist: PartialUpdateSwaplist): Observable<EntityResponseType> {
    const copy = this.convertDateFromClient(swaplist);
    return this.http
      .patch<RestSwaplist>(`${this.resourceUrl}/${this.getSwaplistIdentifier(swaplist)}`, copy, { observe: 'response' })
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  find(id: number): Observable<EntityResponseType> {
    return this.http
      .get<RestSwaplist>(`${this.resourceUrl}/${id}`, { observe: 'response' })
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  query(req?: any): Observable<EntityArrayResponseType> {
    const options = createRequestOption(req);
    return this.http
      .get<RestSwaplist[]>(this.resourceUrl, { params: options, observe: 'response' })
      .pipe(map(res => this.convertResponseArrayFromServer(res)));
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  getSwaplistIdentifier(swaplist: Pick<ISwaplist, 'id'>): number {
    return swaplist.id;
  }

  compareSwaplist(o1: Pick<ISwaplist, 'id'> | null, o2: Pick<ISwaplist, 'id'> | null): boolean {
    return o1 && o2 ? this.getSwaplistIdentifier(o1) === this.getSwaplistIdentifier(o2) : o1 === o2;
  }

  addSwaplistToCollectionIfMissing<Type extends Pick<ISwaplist, 'id'>>(
    swaplistCollection: Type[],
    ...swaplistsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const swaplists: Type[] = swaplistsToCheck.filter(isPresent);
    if (swaplists.length > 0) {
      const swaplistCollectionIdentifiers = swaplistCollection.map(swaplistItem => this.getSwaplistIdentifier(swaplistItem)!);
      const swaplistsToAdd = swaplists.filter(swaplistItem => {
        const swaplistIdentifier = this.getSwaplistIdentifier(swaplistItem);
        if (swaplistCollectionIdentifiers.includes(swaplistIdentifier)) {
          return false;
        }
        swaplistCollectionIdentifiers.push(swaplistIdentifier);
        return true;
      });
      return [...swaplistsToAdd, ...swaplistCollection];
    }
    return swaplistCollection;
  }

  addToSwaplist(bookId: number): Observable<any> {
    return this.http.post<RestSwaplist>(`${this.resourceUrl}/add-to-swaplist?bookId=${bookId}`, {}, { observe: 'response' }).pipe(
      map((res: HttpResponse<RestSwaplist>) => {
        const response = this.convertResponseFromServer(res);

        if (res.ok) {
          this.alertService.addAlert({ type: 'success', message: 'Book added to swaplist successfully' });
        } else {
          this.alertService.addAlert({ type: 'danger', message: 'Failed to add book to swaplist' });
        }

        return response;
      })
    );
  }

  getCurrentUserSwaplist(): Observable<ISwaplist> {
    return this.http.get<ISwaplist>(`${this.resourceUrl}/current-user`);
  }

  removeBookFromSwaplist(bookId: number): Observable<any> {
    return this.http.delete<any>(`${this.resourceUrl}/remove-from-swaplist?bookId=${bookId}`, { observe: 'response' }).pipe(
      map((res: HttpResponse<ISwaplist>) => {
        // Define the return type explicitly
        if (res.ok) {
          this.alertService.addAlert({ type: 'success', message: 'Book removed from swaplist successfully' });
        } else {
          this.alertService.addAlert({ type: 'danger', message: 'Failed to remove book from swaplist' });
        }
        return res.body; // Return the response body
      })
    );
  }

  protected convertDateFromClient<T extends ISwaplist | NewSwaplist | PartialUpdateSwaplist>(swaplist: T): RestOf<T> {
    return {
      ...swaplist,
      timeAdded: swaplist.timeAdded?.toJSON() ?? null,
    };
  }

  protected convertDateFromServer(restSwaplist: RestSwaplist): ISwaplist {
    return {
      ...restSwaplist,
      timeAdded: restSwaplist.timeAdded ? dayjs(restSwaplist.timeAdded) : undefined,
    };
  }

  protected convertResponseFromServer(res: HttpResponse<RestSwaplist>): HttpResponse<ISwaplist> {
    return res.clone({
      body: res.body ? this.convertDateFromServer(res.body) : null,
    });
  }

  protected convertResponseArrayFromServer(res: HttpResponse<RestSwaplist[]>): HttpResponse<ISwaplist[]> {
    return res.clone({
      body: res.body ? res.body.map(item => this.convertDateFromServer(item)) : null,
    });
  }
}
