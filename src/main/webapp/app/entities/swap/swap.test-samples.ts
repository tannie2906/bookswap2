import dayjs from 'dayjs/esm';

import { SwapStatus } from 'app/entities/enumerations/swap-status.model';

import { ISwap, NewSwap } from './swap.model';

export const sampleWithRequiredData: ISwap = {
  id: 19243,
  status: SwapStatus['ACCEPTED'],
};

export const sampleWithPartialData: ISwap = {
  id: 43973,
  status: SwapStatus['COMPLETED'],
};

export const sampleWithFullData: ISwap = {
  id: 41,
  dateMade: dayjs('2024-03-01T10:08'),
  status: SwapStatus['ACCEPTED'],
};

export const sampleWithNewData: NewSwap = {
  status: SwapStatus['PENDING'],
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
