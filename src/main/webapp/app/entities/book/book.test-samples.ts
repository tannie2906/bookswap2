import { Format } from 'app/entities/enumerations/format.model';

import { IBook, NewBook } from './book.model';

export const sampleWithRequiredData: IBook = {
  id: 37098,
  title: 'Jewelery',
  author: 'Account',
  format: Format['PAPERBACK'],
  description: '../fake-data/blob/hipster.txt',
  bookCover: '../fake-data/blob/hipster.png',
  bookCoverContentType: 'unknown',
};

export const sampleWithPartialData: IBook = {
  id: 11301,
  title: 'GB',
  author: 'multi-byte HTTP',
  yearPublished: 1152,
  format: Format['PAPERBACK'],
  bookPages: 8953,
  isbn: 'moderator',
  description: '../fake-data/blob/hipster.txt',
  bookCover: '../fake-data/blob/hipster.png',
  bookCoverContentType: 'unknown',
};

export const sampleWithFullData: IBook = {
  id: 50769,
  title: 'Streamlined programming',
  author: 'Coordinator Steel',
  yearPublished: 1151,
  format: Format['PAPERBACK'],
  bookPages: 58237,
  publisher: 'application global',
  isbn: 'neural National',
  genre: 'reintermediate',
  description: '../fake-data/blob/hipster.txt',
  bookCover: '../fake-data/blob/hipster.png',
  bookCoverContentType: 'unknown',
};

export const sampleWithNewData: NewBook = {
  title: 'e-business Forge',
  author: 'Louisiana face',
  format: Format['HARDBACK'],
  description: '../fake-data/blob/hipster.txt',
  bookCover: '../fake-data/blob/hipster.png',
  bookCoverContentType: 'unknown',
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
