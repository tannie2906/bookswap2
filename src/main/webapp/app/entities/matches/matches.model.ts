import { IUserProfile } from 'app/entities/user-profile/user-profile.model';
import { ISwap } from 'app/entities/swap/swap.model';

export interface IMatches {
  id: number;
  userProfile?: Pick<IUserProfile, 'id'> | null;
  swaps?: Pick<ISwap, 'id'>[] | null;
}

export type NewMatches = Omit<IMatches, 'id'> & { id: null };
