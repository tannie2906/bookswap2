import dayjs from 'dayjs/esm';
import { ISwapRating } from 'app/entities/swap-rating/swap-rating.model';
import { IUserBookPair } from 'app/entities/user-book-pair/user-book-pair.model';
import { IMatches } from 'app/entities/matches/matches.model';
import { SwapStatus } from 'app/entities/enumerations/swap-status.model';

export interface ISwap {
  id: number;
  dateMade?: dayjs.Dayjs | null;
  status?: SwapStatus | null;
  user1rating?: Pick<ISwapRating, 'id'> | null;
  user2rating?: Pick<ISwapRating, 'id'> | null;
  pair1?: Pick<IUserBookPair, 'id'> | null;
  pair2?: Pick<IUserBookPair, 'id'> | null;
  matches?: Pick<IMatches, 'id'>[] | null;
}

export type NewSwap = Omit<ISwap, 'id'> & { id: null };
