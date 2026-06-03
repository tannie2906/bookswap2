import { Injectable } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';

import dayjs from 'dayjs/esm';
import { DATE_TIME_FORMAT } from 'app/config/input.constants';
import { ISwaplist, NewSwaplist } from '../swaplist.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts ISwaplist for edit and NewSwaplistFormGroupInput for create.
 */
type SwaplistFormGroupInput = ISwaplist | PartialWithRequiredKeyOf<NewSwaplist>;

/**
 * Type that converts some properties for forms.
 */
type FormValueOf<T extends ISwaplist | NewSwaplist> = Omit<T, 'timeAdded'> & {
  timeAdded?: string | null;
};

type SwaplistFormRawValue = FormValueOf<ISwaplist>;

type NewSwaplistFormRawValue = FormValueOf<NewSwaplist>;

type SwaplistFormDefaults = Pick<NewSwaplist, 'id' | 'timeAdded' | 'books'>;

type SwaplistFormGroupContent = {
  id: FormControl<SwaplistFormRawValue['id'] | NewSwaplist['id']>;
  timeAdded: FormControl<SwaplistFormRawValue['timeAdded']>;
  userProfile: FormControl<SwaplistFormRawValue['userProfile']>;
  books: FormControl<SwaplistFormRawValue['books']>;
};

export type SwaplistFormGroup = FormGroup<SwaplistFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class SwaplistFormService {
  createSwaplistFormGroup(swaplist: SwaplistFormGroupInput = { id: null }): SwaplistFormGroup {
    const swaplistRawValue = this.convertSwaplistToSwaplistRawValue({
      ...this.getFormDefaults(),
      ...swaplist,
    });
    return new FormGroup<SwaplistFormGroupContent>({
      id: new FormControl(
        { value: swaplistRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        }
      ),
      timeAdded: new FormControl(swaplistRawValue.timeAdded),
      userProfile: new FormControl(swaplistRawValue.userProfile),
      books: new FormControl(swaplistRawValue.books ?? []),
    });
  }

  getSwaplist(form: SwaplistFormGroup): ISwaplist | NewSwaplist {
    return this.convertSwaplistRawValueToSwaplist(form.getRawValue() as SwaplistFormRawValue | NewSwaplistFormRawValue);
  }

  resetForm(form: SwaplistFormGroup, swaplist: SwaplistFormGroupInput): void {
    const swaplistRawValue = this.convertSwaplistToSwaplistRawValue({ ...this.getFormDefaults(), ...swaplist });
    form.reset(
      {
        ...swaplistRawValue,
        id: { value: swaplistRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */
    );
  }

  private getFormDefaults(): SwaplistFormDefaults {
    const currentTime = dayjs();

    return {
      id: null,
      timeAdded: currentTime,
      books: [],
    };
  }

  private convertSwaplistRawValueToSwaplist(rawSwaplist: SwaplistFormRawValue | NewSwaplistFormRawValue): ISwaplist | NewSwaplist {
    return {
      ...rawSwaplist,
      timeAdded: dayjs(rawSwaplist.timeAdded, DATE_TIME_FORMAT),
    };
  }

  private convertSwaplistToSwaplistRawValue(
    swaplist: ISwaplist | (Partial<NewSwaplist> & SwaplistFormDefaults)
  ): SwaplistFormRawValue | PartialWithRequiredKeyOf<NewSwaplistFormRawValue> {
    return {
      ...swaplist,
      timeAdded: swaplist.timeAdded ? swaplist.timeAdded.format(DATE_TIME_FORMAT) : undefined,
      books: swaplist.books ?? [],
    };
  }
}
