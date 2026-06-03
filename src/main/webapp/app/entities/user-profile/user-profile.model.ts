import { IUser } from 'app/entities/user/user.model';

export interface IUserProfile {
  id: number;
  userName?: string | null;
  emailAddress?: string | null;
  location?: string | null;
  telephoneNumber?: string | null;
  averageUserRating?: number | null;
  averageBookRating?: number | null;
  profilePicture?: string | null;
  profilePictureContentType?: string | null;
  user?: Pick<IUser, 'id'> | null;
}

export type NewUserProfile = Omit<IUserProfile, 'id'> & { id: null };
