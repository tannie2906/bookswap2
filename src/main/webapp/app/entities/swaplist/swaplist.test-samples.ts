import dayjs from 'dayjs/esm';

import { ISwaplist, NewSwaplist } from './swaplist.model';

export const sampleWithRequiredData: ISwaplist = {
  id: 7305,
};

export const sampleWithPartialData: ISwaplist = {
  id: 9603,
  timeAdded: dayjs('2024-02-29T22:32'),
};

export const sampleWithFullData: ISwaplist = {
  id: 79248,
  timeAdded: dayjs('2024-03-01T08:06'),
};

export const sampleWithNewData: NewSwaplist = {
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
