import { IUserProfile } from 'app/entities/user-profile/user-profile.model';
import { ISwap } from 'app/entities/swap/swap.model';

export interface ISwapRating {
  id: number;
  userRating?: number | null;
  bookRating?: number | null;
  userProfile?: Pick<IUserProfile, 'id'> | null;
  swap?: Pick<ISwap, 'id'> | null;
}

export type NewSwapRating = Omit<ISwapRating, 'id'> & { id: null };
