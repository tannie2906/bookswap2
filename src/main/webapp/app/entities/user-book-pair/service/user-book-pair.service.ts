import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';

import { isPresent } from 'app/core/util/operators';
import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { IUserBookPair, NewUserBookPair } from '../user-book-pair.model';

import { IBook } from '../../book/book.model';

export type PartialUpdateUserBookPair = Partial<IUserBookPair> & Pick<IUserBookPair, 'id'>;

export type EntityResponseType = HttpResponse<IUserBookPair>;
export type EntityArrayResponseType = HttpResponse<IUserBookPair[]>;

@Injectable({ providedIn: 'root' })
export class UserBookPairService {
  protected resourceUrl = this.applicationConfigService.getEndpointFor('api/user-book-pairs');

  constructor(protected http: HttpClient, protected applicationConfigService: ApplicationConfigService) {}

  create(userBookPair: NewUserBookPair): Observable<EntityResponseType> {
    return this.http.post<IUserBookPair>(this.resourceUrl, userBookPair, { observe: 'response' });
  }

  update(userBookPair: IUserBookPair): Observable<EntityResponseType> {
    return this.http.put<IUserBookPair>(`${this.resourceUrl}/${this.getUserBookPairIdentifier(userBookPair)}`, userBookPair, {
      observe: 'response',
    });
  }

  partialUpdate(userBookPair: PartialUpdateUserBookPair): Observable<EntityResponseType> {
    return this.http.patch<IUserBookPair>(`${this.resourceUrl}/${this.getUserBookPairIdentifier(userBookPair)}`, userBookPair, {
      observe: 'response',
    });
  }

  find(id: number): Observable<EntityResponseType> {
    return this.http.get<IUserBookPair>(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  query(req?: any): Observable<EntityArrayResponseType> {
    const options = createRequestOption(req);
    return this.http.get<IUserBookPair[]>(this.resourceUrl, { params: options, observe: 'response' });
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  getUserBookPairIdentifier(userBookPair: Pick<IUserBookPair, 'id'>): number {
    return userBookPair.id;
  }

  compareUserBookPair(o1: Pick<IUserBookPair, 'id'> | null, o2: Pick<IUserBookPair, 'id'> | null): boolean {
    return o1 && o2 ? this.getUserBookPairIdentifier(o1) === this.getUserBookPairIdentifier(o2) : o1 === o2;
  }

  addUserBookPairToCollectionIfMissing<Type extends Pick<IUserBookPair, 'id'>>(
    userBookPairCollection: Type[],
    ...userBookPairsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const userBookPairs: Type[] = userBookPairsToCheck.filter(isPresent);
    if (userBookPairs.length > 0) {
      const userBookPairCollectionIdentifiers = userBookPairCollection.map(
        userBookPairItem => this.getUserBookPairIdentifier(userBookPairItem)!
      );
      const userBookPairsToAdd = userBookPairs.filter(userBookPairItem => {
        const userBookPairIdentifier = this.getUserBookPairIdentifier(userBookPairItem);
        if (userBookPairCollectionIdentifiers.includes(userBookPairIdentifier)) {
          return false;
        }
        userBookPairCollectionIdentifiers.push(userBookPairIdentifier);
        return true;
      });
      return [...userBookPairsToAdd, ...userBookPairCollection];
    }
    return userBookPairCollection;
  }

  addUserBookPair(bookID: number): Observable<any> {
    return this.http.post<String>(`${this.resourceUrl}/addPair/${bookID}`, { responseType: 'text' });
  }

  findCorrespondingPair(bookID: number, userID: number): Observable<EntityResponseType> {
    return this.http.get<IUserBookPair>(`${this.resourceUrl}/corresponding/${bookID}/${userID}`, { observe: 'response' });
  }

  findPairsOfSignedInUser(): Observable<EntityArrayResponseType> {
    return this.http.get<IUserBookPair[]>(`${this.resourceUrl}/signed-in`, { observe: 'response' });
  }

  findBooksOfSignedInUser(): Observable<EntityArrayResponseType> {
    return this.http.get<IBook[]>(`${this.resourceUrl}/books/`, { observe: 'response' });
  }

  checkValidPair(pair1Id: number, pair2Id: number): Observable<HttpResponse<Object>> {
    return this.http.get(`${this.resourceUrl}/valid-pair/${pair1Id}/${pair2Id}`, { observe: 'response' });
  }

  deletePairOfSignedInUserByBook(bookId: number): Observable<any> {
    return this.http.delete(`${this.resourceUrl}/byBook/${bookId}`, { observe: 'response' });
  }

  deletePairByUser(userId: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/byUser/${userId}`, { observe: 'response' });
  }
}
