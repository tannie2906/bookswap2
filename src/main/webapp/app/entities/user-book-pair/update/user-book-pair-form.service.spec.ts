import { TestBed } from '@angular/core/testing';

import { sampleWithRequiredData, sampleWithNewData } from '../user-book-pair.test-samples';

import { UserBookPairFormService } from './user-book-pair-form.service';

describe('UserBookPair Form Service', () => {
  let service: UserBookPairFormService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserBookPairFormService);
  });

  describe('Service methods', () => {
    describe('createUserBookPairFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createUserBookPairFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            status: expect.any(Object),
            bookCondition: expect.any(Object),
            userProfile: expect.any(Object),
            book: expect.any(Object),
          })
        );
      });

      it('passing IUserBookPair should create a new form with FormGroup', () => {
        const formGroup = service.createUserBookPairFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            status: expect.any(Object),
            bookCondition: expect.any(Object),
            userProfile: expect.any(Object),
            book: expect.any(Object),
          })
        );
      });
    });

    describe('getUserBookPair', () => {
      it('should return NewUserBookPair for default UserBookPair initial value', () => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const formGroup = service.createUserBookPairFormGroup(sampleWithNewData);

        const userBookPair = service.getUserBookPair(formGroup) as any;

        expect(userBookPair).toMatchObject(sampleWithNewData);
      });

      it('should return NewUserBookPair for empty UserBookPair initial value', () => {
        const formGroup = service.createUserBookPairFormGroup();

        const userBookPair = service.getUserBookPair(formGroup) as any;

        expect(userBookPair).toMatchObject({});
      });

      it('should return IUserBookPair', () => {
        const formGroup = service.createUserBookPairFormGroup(sampleWithRequiredData);

        const userBookPair = service.getUserBookPair(formGroup) as any;

        expect(userBookPair).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing IUserBookPair should not enable id FormControl', () => {
        const formGroup = service.createUserBookPairFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewUserBookPair should disable id FormControl', () => {
        const formGroup = service.createUserBookPairFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
