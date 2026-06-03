import { Injectable } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';

import { IUserBookPair, NewUserBookPair } from '../user-book-pair.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IUserBookPair for edit and NewUserBookPairFormGroupInput for create.
 */
type UserBookPairFormGroupInput = IUserBookPair | PartialWithRequiredKeyOf<NewUserBookPair>;

type UserBookPairFormDefaults = Pick<NewUserBookPair, 'id'>;

type UserBookPairFormGroupContent = {
  id: FormControl<IUserBookPair['id'] | NewUserBookPair['id']>;
  status: FormControl<IUserBookPair['status']>;
  bookCondition: FormControl<IUserBookPair['bookCondition']>;
  userProfile: FormControl<IUserBookPair['userProfile']>;
  book: FormControl<IUserBookPair['book']>;
};

export type UserBookPairFormGroup = FormGroup<UserBookPairFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class UserBookPairFormService {
  createUserBookPairFormGroup(userBookPair: UserBookPairFormGroupInput = { id: null }): UserBookPairFormGroup {
    const userBookPairRawValue = {
      ...this.getFormDefaults(),
      ...userBookPair,
    };
    return new FormGroup<UserBookPairFormGroupContent>({
      id: new FormControl(
        { value: userBookPairRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        }
      ),
      status: new FormControl(userBookPairRawValue.status, {
        validators: [Validators.required],
      }),
      bookCondition: new FormControl(userBookPairRawValue.bookCondition),
      userProfile: new FormControl(userBookPairRawValue.userProfile),
      book: new FormControl(userBookPairRawValue.book),
    });
  }

  getUserBookPair(form: UserBookPairFormGroup): IUserBookPair | NewUserBookPair {
    return form.getRawValue() as IUserBookPair | NewUserBookPair;
  }

  resetForm(form: UserBookPairFormGroup, userBookPair: UserBookPairFormGroupInput): void {
    const userBookPairRawValue = { ...this.getFormDefaults(), ...userBookPair };
    form.reset(
      {
        ...userBookPairRawValue,
        id: { value: userBookPairRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */
    );
  }

  private getFormDefaults(): UserBookPairFormDefaults {
    return {
      id: null,
    };
  }
}
