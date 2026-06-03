import { IWishlist } from 'app/entities/wishlist/wishlist.model';
import { ISwaplist } from 'app/entities/swaplist/swaplist.model';
import { Format } from 'app/entities/enumerations/format.model';

export interface IBook {
  id: number;
  title?: string | null;
  author?: string | null;
  yearPublished?: number | null;
  format?: Format | null;
  bookPages?: number | null;
  publisher?: string | null;
  isbn?: string | null;
  genre?: string | null;
  description?: string | null;
  bookCover?: string | null;
  bookCoverContentType?: string | null;
  wishlists?: Pick<IWishlist, 'id'>[] | null;
  swaplists?: Pick<ISwaplist, 'id'>[] | null;
}

export type NewBook = Omit<IBook, 'id'> & { id: null };
