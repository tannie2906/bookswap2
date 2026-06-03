import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';

import { isPresent } from 'app/core/util/operators';
import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { IMatches, NewMatches } from '../matches.model';

export type PartialUpdateMatches = Partial<IMatches> & Pick<IMatches, 'id'>;

export type EntityResponseType = HttpResponse<IMatches>;
export type EntityArrayResponseType = HttpResponse<IMatches[]>;

@Injectable({ providedIn: 'root' })
export class MatchesService {
  protected resourceUrl = this.applicationConfigService.getEndpointFor('api/matches');

  constructor(protected http: HttpClient, protected applicationConfigService: ApplicationConfigService) {}

  create(matches: NewMatches): Observable<EntityResponseType> {
    return this.http.post<IMatches>(this.resourceUrl, matches, { observe: 'response' });
  }

  update(matches: IMatches): Observable<EntityResponseType> {
    return this.http.put<IMatches>(`${this.resourceUrl}/${this.getMatchesIdentifier(matches)}`, matches, { observe: 'response' });
  }

  partialUpdate(matches: PartialUpdateMatches): Observable<EntityResponseType> {
    return this.http.patch<IMatches>(`${this.resourceUrl}/${this.getMatchesIdentifier(matches)}`, matches, { observe: 'response' });
  }

  find(id: number): Observable<EntityResponseType> {
    return this.http.get<IMatches>(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  getUser(): Observable<string> {
    return this.http.get(`${this.resourceUrl}/u`, { responseType: 'text' });
  }

  acceptSwap(id: number): Observable<Object> {
    // SET status TO ACCEPTED
    return this.http.put(`${this.resourceUrl}/accept/${id}`, { responseType: 'text' });
  }
  declineSwap(id: number): Observable<Object> {
    // SET status TO REJECTED
    return this.http.put(`${this.resourceUrl}/decline/${id}`, { responseType: 'text' });
  }
  cancelSwap(id: number): Observable<Object> {
    // SET status TO REJECTED
    return this.http.put(`${this.resourceUrl}/cancel/${id}`, { responseType: 'text' });
  }

  query(req?: any): Observable<EntityArrayResponseType> {
    const options = createRequestOption(req);
    return this.http.get<IMatches[]>(this.resourceUrl, { params: options, observe: 'response' });
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  getMatchesIdentifier(matches: Pick<IMatches, 'id'>): number {
    return matches.id;
  }

  compareMatches(o1: Pick<IMatches, 'id'> | null, o2: Pick<IMatches, 'id'> | null): boolean {
    return o1 && o2 ? this.getMatchesIdentifier(o1) === this.getMatchesIdentifier(o2) : o1 === o2;
  }

  addMatchesToCollectionIfMissing<Type extends Pick<IMatches, 'id'>>(
    matchesCollection: Type[],
    ...matchesToCheck: (Type | null | undefined)[]
  ): Type[] {
    const matches: Type[] = matchesToCheck.filter(isPresent);
    if (matches.length > 0) {
      const matchesCollectionIdentifiers = matchesCollection.map(matchesItem => this.getMatchesIdentifier(matchesItem)!);
      const matchesToAdd = matches.filter(matchesItem => {
        const matchesIdentifier = this.getMatchesIdentifier(matchesItem);
        if (matchesCollectionIdentifiers.includes(matchesIdentifier)) {
          return false;
        }
        matchesCollectionIdentifiers.push(matchesIdentifier);
        return true;
      });
      return [...matchesToAdd, ...matchesCollection];
    }
    return matchesCollection;
  }
}
