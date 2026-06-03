import { Injectable } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';

import dayjs from 'dayjs/esm';
import { DATE_TIME_FORMAT } from 'app/config/input.constants';
import { IWishlist, NewWishlist } from '../wishlist.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IWishlist for edit and NewWishlistFormGroupInput for create.
 */
type WishlistFormGroupInput = IWishlist | PartialWithRequiredKeyOf<NewWishlist>;

/**
 * Type that converts some properties for forms.
 */
type FormValueOf<T extends IWishlist | NewWishlist> = Omit<T, 'timeAdded'> & {
  timeAdded?: string | null;
};

type WishlistFormRawValue = FormValueOf<IWishlist>;

type NewWishlistFormRawValue = FormValueOf<NewWishlist>;

type WishlistFormDefaults = Pick<NewWishlist, 'id' | 'timeAdded' | 'books'>;

type WishlistFormGroupContent = {
  id: FormControl<WishlistFormRawValue['id'] | NewWishlist['id']>;
  timeAdded: FormControl<WishlistFormRawValue['timeAdded']>;
  userProfile: FormControl<WishlistFormRawValue['userProfile']>;
  books: FormControl<WishlistFormRawValue['books']>;
};

export type WishlistFormGroup = FormGroup<WishlistFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class WishlistFormService {
  createWishlistFormGroup(wishlist: WishlistFormGroupInput = { id: null }): WishlistFormGroup {
    const wishlistRawValue = this.convertWishlistToWishlistRawValue({
      ...this.getFormDefaults(),
      ...wishlist,
    });
    return new FormGroup<WishlistFormGroupContent>({
      id: new FormControl(
        { value: wishlistRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        }
      ),
      timeAdded: new FormControl(wishlistRawValue.timeAdded),
      userProfile: new FormControl(wishlistRawValue.userProfile),
      books: new FormControl(wishlistRawValue.books ?? []),
    });
  }

  getWishlist(form: WishlistFormGroup): IWishlist | NewWishlist {
    return this.convertWishlistRawValueToWishlist(form.getRawValue() as WishlistFormRawValue | NewWishlistFormRawValue);
  }

  resetForm(form: WishlistFormGroup, wishlist: WishlistFormGroupInput): void {
    const wishlistRawValue = this.convertWishlistToWishlistRawValue({ ...this.getFormDefaults(), ...wishlist });
    form.reset(
      {
        ...wishlistRawValue,
        id: { value: wishlistRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */
    );
  }

  private getFormDefaults(): WishlistFormDefaults {
    const currentTime = dayjs();

    return {
      id: null,
      timeAdded: currentTime,
      books: [],
    };
  }

  private convertWishlistRawValueToWishlist(rawWishlist: WishlistFormRawValue | NewWishlistFormRawValue): IWishlist | NewWishlist {
    return {
      ...rawWishlist,
      timeAdded: dayjs(rawWishlist.timeAdded, DATE_TIME_FORMAT),
    };
  }

  private convertWishlistToWishlistRawValue(
    wishlist: IWishlist | (Partial<NewWishlist> & WishlistFormDefaults)
  ): WishlistFormRawValue | PartialWithRequiredKeyOf<NewWishlistFormRawValue> {
    return {
      ...wishlist,
      timeAdded: wishlist.timeAdded ? wishlist.timeAdded.format(DATE_TIME_FORMAT) : undefined,
      books: wishlist.books ?? [],
    };
  }
}
