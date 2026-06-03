import { TestBed } from '@angular/core/testing';

import { sampleWithRequiredData, sampleWithNewData } from '../swap-rating.test-samples';

import { SwapRatingFormService } from './swap-rating-form.service';

describe('SwapRating Form Service', () => {
  let service: SwapRatingFormService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SwapRatingFormService);
  });

  describe('Service methods', () => {
    describe('createSwapRatingFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createSwapRatingFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            userRating: expect.any(Object),
            bookRating: expect.any(Object),
            userProfile: expect.any(Object),
            swap: expect.any(Object),
          })
        );
      });

      it('passing ISwapRating should create a new form with FormGroup', () => {
        const formGroup = service.createSwapRatingFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            userRating: expect.any(Object),
            bookRating: expect.any(Object),
            userProfile: expect.any(Object),
            swap: expect.any(Object),
          })
        );
      });
    });

    describe('getSwapRating', () => {
      it('should return NewSwapRating for default SwapRating initial value', () => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const formGroup = service.createSwapRatingFormGroup(sampleWithNewData);

        const swapRating = service.getSwapRating(formGroup) as any;

        expect(swapRating).toMatchObject(sampleWithNewData);
      });

      it('should return NewSwapRating for empty SwapRating initial value', () => {
        const formGroup = service.createSwapRatingFormGroup();

        const swapRating = service.getSwapRating(formGroup) as any;

        expect(swapRating).toMatchObject({});
      });

      it('should return ISwapRating', () => {
        const formGroup = service.createSwapRatingFormGroup(sampleWithRequiredData);

        const swapRating = service.getSwapRating(formGroup) as any;

        expect(swapRating).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing ISwapRating should not enable id FormControl', () => {
        const formGroup = service.createSwapRatingFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewSwapRating should disable id FormControl', () => {
        const formGroup = service.createSwapRatingFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
