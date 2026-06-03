import { PairStatus } from 'app/entities/enumerations/pair-status.model';

import { IUserBookPair, NewUserBookPair } from './user-book-pair.model';

export const sampleWithRequiredData: IUserBookPair = {
  id: 25189,
  status: PairStatus['WANT'],
};

export const sampleWithPartialData: IUserBookPair = {
  id: 97191,
  status: PairStatus['HAVE'],
};

export const sampleWithFullData: IUserBookPair = {
  id: 36739,
  status: PairStatus['WANT'],
  bookCondition: 'Buckinghamshire',
};

export const sampleWithNewData: NewUserBookPair = {
  status: PairStatus['WANT'],
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
