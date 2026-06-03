import { IMatches, NewMatches } from './matches.model';

export const sampleWithRequiredData: IMatches = {
  id: 62445,
};

export const sampleWithPartialData: IMatches = {
  id: 69071,
};

export const sampleWithFullData: IMatches = {
  id: 22606,
};

export const sampleWithNewData: NewMatches = {
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
