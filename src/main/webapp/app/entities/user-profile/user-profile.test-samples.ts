import { IUserProfile, NewUserProfile } from './user-profile.model';

export const sampleWithRequiredData: IUserProfile = {
  id: 10373,
  userName: 'Account 3rd',
  emailAddress: 'Toys Sausages',
};

export const sampleWithPartialData: IUserProfile = {
  id: 16694,
  userName: 'Rubber',
  emailAddress: 'Awesome communities motivating',
};

export const sampleWithFullData: IUserProfile = {
  id: 89292,
  userName: 'Switzerland payment',
  emailAddress: 'TCP 1080p pixel',
  location: 'Virgin District invoice',
  telephoneNumber: 'Card',
  averageUserRating: 0,
  averageBookRating: 0,
  profilePicture: '../fake-data/blob/hipster.png',
  profilePictureContentType: 'unknown',
};

export const sampleWithNewData: NewUserProfile = {
  userName: 'Dollar Technician',
  emailAddress: 'PNG Tennessee',
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
