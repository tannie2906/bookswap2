import { Injectable } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';

import { ISwapRating, NewSwapRating } from '../swap-rating.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts ISwapRating for edit and NewSwapRatingFormGroupInput for create.
 */
type SwapRatingFormGroupInput = ISwapRating | PartialWithRequiredKeyOf<NewSwapRating>;

type SwapRatingFormDefaults = Pick<NewSwapRating, 'id'>;

type SwapRatingFormGroupContent = {
  id: FormControl<ISwapRating['id'] | NewSwapRating['id']>;
  userRating: FormControl<ISwapRating['userRating']>;
  bookRating: FormControl<ISwapRating['bookRating']>;
  userProfile: FormControl<ISwapRating['userProfile']>;
  swap: FormControl<ISwapRating['swap']>;
};

export type SwapRatingFormGroup = FormGroup<SwapRatingFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class SwapRatingFormService {
  createSwapRatingFormGroup(swapRating: SwapRatingFormGroupInput = { id: null }): SwapRatingFormGroup {
    const swapRatingRawValue = {
      ...this.getFormDefaults(),
      ...swapRating,
    };
    return new FormGroup<SwapRatingFormGroupContent>({
      id: new FormControl(
        { value: swapRatingRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        }
      ),
      userRating: new FormControl(swapRatingRawValue.userRating, {
        validators: [Validators.min(0), Validators.max(10)],
      }),
      bookRating: new FormControl(swapRatingRawValue.bookRating, {
        validators: [Validators.min(0), Validators.max(10)],
      }),
      userProfile: new FormControl(swapRatingRawValue.userProfile),
      swap: new FormControl(swapRatingRawValue.swap),
    });
  }

  getSwapRating(form: SwapRatingFormGroup): ISwapRating | NewSwapRating {
    return form.getRawValue() as ISwapRating | NewSwapRating;
  }

  resetForm(form: SwapRatingFormGroup, swapRating: SwapRatingFormGroupInput): void {
    const swapRatingRawValue = { ...this.getFormDefaults(), ...swapRating };
    form.reset(
      {
        ...swapRatingRawValue,
        id: { value: swapRatingRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */
    );
  }

  private getFormDefaults(): SwapRatingFormDefaults {
    return {
      id: null,
    };
  }
}
