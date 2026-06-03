import { TestBed } from '@angular/core/testing';

import { sampleWithRequiredData, sampleWithNewData } from '../swaplist.test-samples';

import { SwaplistFormService } from './swaplist-form.service';

describe('Swaplist Form Service', () => {
  let service: SwaplistFormService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SwaplistFormService);
  });

  describe('Service methods', () => {
    describe('createSwaplistFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createSwaplistFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            timeAdded: expect.any(Object),
            userProfile: expect.any(Object),
            books: expect.any(Object),
          })
        );
      });

      it('passing ISwaplist should create a new form with FormGroup', () => {
        const formGroup = service.createSwaplistFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            timeAdded: expect.any(Object),
            userProfile: expect.any(Object),
            books: expect.any(Object),
          })
        );
      });
    });

    describe('getSwaplist', () => {
      it('should return NewSwaplist for default Swaplist initial value', () => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const formGroup = service.createSwaplistFormGroup(sampleWithNewData);

        const swaplist = service.getSwaplist(formGroup) as any;

        expect(swaplist).toMatchObject(sampleWithNewData);
      });

      it('should return NewSwaplist for empty Swaplist initial value', () => {
        const formGroup = service.createSwaplistFormGroup();

        const swaplist = service.getSwaplist(formGroup) as any;

        expect(swaplist).toMatchObject({});
      });

      it('should return ISwaplist', () => {
        const formGroup = service.createSwaplistFormGroup(sampleWithRequiredData);

        const swaplist = service.getSwaplist(formGroup) as any;

        expect(swaplist).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing ISwaplist should not enable id FormControl', () => {
        const formGroup = service.createSwaplistFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewSwaplist should disable id FormControl', () => {
        const formGroup = service.createSwaplistFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
