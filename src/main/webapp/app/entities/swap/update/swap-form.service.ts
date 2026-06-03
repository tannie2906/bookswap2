import { Injectable } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';

import dayjs from 'dayjs/esm';
import { DATE_TIME_FORMAT } from 'app/config/input.constants';
import { ISwap, NewSwap } from '../swap.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts ISwap for edit and NewSwapFormGroupInput for create.
 */
type SwapFormGroupInput = ISwap | PartialWithRequiredKeyOf<NewSwap>;

/**
 * Type that converts some properties for forms.
 */
type FormValueOf<T extends ISwap | NewSwap> = Omit<T, 'dateMade'> & {
  dateMade?: string | null;
};

type SwapFormRawValue = FormValueOf<ISwap>;

type NewSwapFormRawValue = FormValueOf<NewSwap>;

type SwapFormDefaults = Pick<NewSwap, 'id' | 'dateMade' | 'matches'>;

type SwapFormGroupContent = {
  id: FormControl<SwapFormRawValue['id'] | NewSwap['id']>;
  dateMade: FormControl<SwapFormRawValue['dateMade']>;
  status: FormControl<SwapFormRawValue['status']>;
  user1rating: FormControl<SwapFormRawValue['user1rating']>;
  user2rating: FormControl<SwapFormRawValue['user2rating']>;
  pair1: FormControl<SwapFormRawValue['pair1']>;
  pair2: FormControl<SwapFormRawValue['pair2']>;
  matches: FormControl<SwapFormRawValue['matches']>;
};

export type SwapFormGroup = FormGroup<SwapFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class SwapFormService {
  createSwapFormGroup(swap: SwapFormGroupInput = { id: null }): SwapFormGroup {
    const swapRawValue = this.convertSwapToSwapRawValue({
      ...this.getFormDefaults(),
      ...swap,
    });
    return new FormGroup<SwapFormGroupContent>({
      id: new FormControl(
        { value: swapRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        }
      ),
      dateMade: new FormControl(swapRawValue.dateMade),
      status: new FormControl(swapRawValue.status, {
        validators: [Validators.required],
      }),
      user1rating: new FormControl(swapRawValue.user1rating),
      user2rating: new FormControl(swapRawValue.user2rating),
      pair1: new FormControl(swapRawValue.pair1),
      pair2: new FormControl(swapRawValue.pair2),
      matches: new FormControl(swapRawValue.matches ?? []),
    });
  }

  getSwap(form: SwapFormGroup): ISwap | NewSwap {
    return this.convertSwapRawValueToSwap(form.getRawValue() as SwapFormRawValue | NewSwapFormRawValue);
  }

  resetForm(form: SwapFormGroup, swap: SwapFormGroupInput): void {
    const swapRawValue = this.convertSwapToSwapRawValue({ ...this.getFormDefaults(), ...swap });
    form.reset(
      {
        ...swapRawValue,
        id: { value: swapRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */
    );
  }

  private getFormDefaults(): SwapFormDefaults {
    const currentTime = dayjs();

    return {
      id: null,
      dateMade: currentTime,
      matches: [],
    };
  }

  private convertSwapRawValueToSwap(rawSwap: SwapFormRawValue | NewSwapFormRawValue): ISwap | NewSwap {
    return {
      ...rawSwap,
      dateMade: dayjs(rawSwap.dateMade, DATE_TIME_FORMAT),
    };
  }

  private convertSwapToSwapRawValue(
    swap: ISwap | (Partial<NewSwap> & SwapFormDefaults)
  ): SwapFormRawValue | PartialWithRequiredKeyOf<NewSwapFormRawValue> {
    return {
      ...swap,
      dateMade: swap.dateMade ? swap.dateMade.format(DATE_TIME_FORMAT) : undefined,
      matches: swap.matches ?? [],
    };
  }
}
