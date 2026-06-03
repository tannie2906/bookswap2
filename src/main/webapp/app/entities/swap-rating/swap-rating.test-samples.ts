import { ISwapRating, NewSwapRating } from './swap-rating.model';

export const sampleWithRequiredData: ISwapRating = {
  id: 64228,
};

export const sampleWithPartialData: ISwapRating = {
  id: 96586,
  userRating: 0,
};

export const sampleWithFullData: ISwapRating = {
  id: 18912,
  userRating: 7,
  bookRating: 10,
};

export const sampleWithNewData: NewSwapRating = {
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
