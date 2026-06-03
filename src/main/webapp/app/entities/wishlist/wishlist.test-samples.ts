import dayjs from 'dayjs/esm';

import { IWishlist, NewWishlist } from './wishlist.model';

export const sampleWithRequiredData: IWishlist = {
  id: 32471,
};

export const sampleWithPartialData: IWishlist = {
  id: 38116,
};

export const sampleWithFullData: IWishlist = {
  id: 44239,
  timeAdded: dayjs('2024-03-01T00:13'),
};

export const sampleWithNewData: NewWishlist = {
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
