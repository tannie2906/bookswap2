import dayjs from 'dayjs/esm';
import { IUserProfile } from 'app/entities/user-profile/user-profile.model';
import { IBook } from 'app/entities/book/book.model';

export interface ISwaplist {
  id: number;
  timeAdded?: dayjs.Dayjs | null;
  userProfile?: Pick<IUserProfile, 'id'> | null;
  // books?: Pick<IBook, 'id'>[] | null;
  books?: IBook[] | null;
}

export type NewSwaplist = Omit<ISwaplist, 'id'> & { id: null };
