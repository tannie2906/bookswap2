import { Injectable } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';

import { IMatches, NewMatches } from '../matches.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IMatches for edit and NewMatchesFormGroupInput for create.
 */
type MatchesFormGroupInput = IMatches | PartialWithRequiredKeyOf<NewMatches>;

type MatchesFormDefaults = Pick<NewMatches, 'id' | 'swaps'>;

type MatchesFormGroupContent = {
  id: FormControl<IMatches['id'] | NewMatches['id']>;
  userProfile: FormControl<IMatches['userProfile']>;
  swaps: FormControl<IMatches['swaps']>;
};

export type MatchesFormGroup = FormGroup<MatchesFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class MatchesFormService {
  createMatchesFormGroup(matches: MatchesFormGroupInput = { id: null }): MatchesFormGroup {
    const matchesRawValue = {
      ...this.getFormDefaults(),
      ...matches,
    };
    return new FormGroup<MatchesFormGroupContent>({
      id: new FormControl(
        { value: matchesRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        }
      ),
      userProfile: new FormControl(matchesRawValue.userProfile),
      swaps: new FormControl(matchesRawValue.swaps ?? []),
    });
  }

  getMatches(form: MatchesFormGroup): IMatches | NewMatches {
    return form.getRawValue() as IMatches | NewMatches;
  }

  resetForm(form: MatchesFormGroup, matches: MatchesFormGroupInput): void {
    const matchesRawValue = { ...this.getFormDefaults(), ...matches };
    form.reset(
      {
        ...matchesRawValue,
        id: { value: matchesRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */
    );
  }

  private getFormDefaults(): MatchesFormDefaults {
    return {
      id: null,
      swaps: [],
    };
  }
}
