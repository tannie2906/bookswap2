import { IUserProfile } from 'app/entities/user-profile/user-profile.model';
import { IBook } from 'app/entities/book/book.model';
import { PairStatus } from 'app/entities/enumerations/pair-status.model';

export interface IUserBookPair {
  id: number;
  status?: PairStatus | null;
  bookCondition?: string | null;
  userProfile?: Pick<IUserProfile, 'id'> | null;
  book?: Pick<IBook, 'id'> | null;
}

export type NewUserBookPair = Omit<IUserBookPair, 'id'> & { id: null };
