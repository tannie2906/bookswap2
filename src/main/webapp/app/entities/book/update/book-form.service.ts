import { Injectable } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';

import { IBook, NewBook } from '../book.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IBook for edit and NewBookFormGroupInput for create.
 */
type BookFormGroupInput = IBook | PartialWithRequiredKeyOf<NewBook>;

type BookFormDefaults = Pick<NewBook, 'id' | 'wishlists' | 'swaplists'>;

type BookFormGroupContent = {
  id: FormControl<IBook['id'] | NewBook['id']>;
  title: FormControl<IBook['title']>;
  author: FormControl<IBook['author']>;
  yearPublished: FormControl<IBook['yearPublished']>;
  format: FormControl<IBook['format']>;
  bookPages: FormControl<IBook['bookPages']>;
  publisher: FormControl<IBook['publisher']>;
  isbn: FormControl<IBook['isbn']>;
  genre: FormControl<IBook['genre']>;
  description: FormControl<IBook['description']>;
  bookCover: FormControl<IBook['bookCover']>;
  bookCoverContentType: FormControl<IBook['bookCoverContentType']>;
  wishlists: FormControl<IBook['wishlists']>;
  swaplists: FormControl<IBook['swaplists']>;
};

export type BookFormGroup = FormGroup<BookFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class BookFormService {
  createBookFormGroup(book: BookFormGroupInput = { id: null }): BookFormGroup {
    const bookRawValue = {
      ...this.getFormDefaults(),
      ...book,
    };
    return new FormGroup<BookFormGroupContent>({
      id: new FormControl(
        { value: bookRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        }
      ),
      title: new FormControl(bookRawValue.title, {
        validators: [Validators.required, Validators.minLength(1)],
      }),
      author: new FormControl(bookRawValue.author, {
        validators: [Validators.required, Validators.minLength(1)],
      }),
      yearPublished: new FormControl(bookRawValue.yearPublished, {
        validators: [Validators.min(0), Validators.max(2024)],
      }),
      format: new FormControl(bookRawValue.format, {
        validators: [Validators.required],
      }),
      bookPages: new FormControl(bookRawValue.bookPages),
      publisher: new FormControl(bookRawValue.publisher),
      isbn: new FormControl(bookRawValue.isbn),
      genre: new FormControl(bookRawValue.genre),
      description: new FormControl(bookRawValue.description, {
        validators: [Validators.required],
      }),
      bookCover: new FormControl(bookRawValue.bookCover, {
        validators: [Validators.required],
      }),
      bookCoverContentType: new FormControl(bookRawValue.bookCoverContentType),
      wishlists: new FormControl(bookRawValue.wishlists ?? []),
      swaplists: new FormControl(bookRawValue.swaplists ?? []),
    });
  }

  getBook(form: BookFormGroup): IBook | NewBook {
    return form.getRawValue() as IBook | NewBook;
  }

  resetForm(form: BookFormGroup, book: BookFormGroupInput): void {
    const bookRawValue = { ...this.getFormDefaults(), ...book };
    form.reset(
      {
        ...bookRawValue,
        id: { value: bookRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */
    );
  }

  private getFormDefaults(): BookFormDefaults {
    return {
      id: null,
      wishlists: [],
      swaplists: [],
    };
  }
}
