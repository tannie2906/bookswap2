import { TestBed } from '@angular/core/testing';

import { sampleWithRequiredData, sampleWithNewData } from '../matches.test-samples';

import { MatchesFormService } from './matches-form.service';

describe('Matches Form Service', () => {
  let service: MatchesFormService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MatchesFormService);
  });

  describe('Service methods', () => {
    describe('createMatchesFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createMatchesFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            userProfile: expect.any(Object),
            swaps: expect.any(Object),
          })
        );
      });

      it('passing IMatches should create a new form with FormGroup', () => {
        const formGroup = service.createMatchesFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            userProfile: expect.any(Object),
            swaps: expect.any(Object),
          })
        );
      });
    });

    describe('getMatches', () => {
      it('should return NewMatches for default Matches initial value', () => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const formGroup = service.createMatchesFormGroup(sampleWithNewData);

        const matches = service.getMatches(formGroup) as any;

        expect(matches).toMatchObject(sampleWithNewData);
      });

      it('should return NewMatches for empty Matches initial value', () => {
        const formGroup = service.createMatchesFormGroup();

        const matches = service.getMatches(formGroup) as any;

        expect(matches).toMatchObject({});
      });

      it('should return IMatches', () => {
        const formGroup = service.createMatchesFormGroup(sampleWithRequiredData);

        const matches = service.getMatches(formGroup) as any;

        expect(matches).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing IMatches should not enable id FormControl', () => {
        const formGroup = service.createMatchesFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewMatches should disable id FormControl', () => {
        const formGroup = service.createMatchesFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
