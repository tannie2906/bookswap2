import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ISwapRating } from '../swap-rating.model';
import { sampleWithRequiredData, sampleWithNewData, sampleWithPartialData, sampleWithFullData } from '../swap-rating.test-samples';

import { SwapRatingService } from './swap-rating.service';

const requireRestSample: ISwapRating = {
  ...sampleWithRequiredData,
};

describe('SwapRating Service', () => {
  let service: SwapRatingService;
  let httpMock: HttpTestingController;
  let expectedResult: ISwapRating | ISwapRating[] | boolean | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });
    expectedResult = null;
    service = TestBed.inject(SwapRatingService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  describe('Service methods', () => {
    it('should find an element', () => {
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.find(123).subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should create a SwapRating', () => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const swapRating = { ...sampleWithNewData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.create(swapRating).subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'POST' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should update a SwapRating', () => {
      const swapRating = { ...sampleWithRequiredData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.update(swapRating).subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'PUT' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should partial update a SwapRating', () => {
      const patchObject = { ...sampleWithPartialData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.partialUpdate(patchObject).subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'PATCH' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should return a list of SwapRating', () => {
      const returnedFromService = { ...requireRestSample };

      const expected = { ...sampleWithRequiredData };

      service.query().subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush([returnedFromService]);
      httpMock.verify();
      expect(expectedResult).toMatchObject([expected]);
    });

    it('should delete a SwapRating', () => {
      const expected = true;

      service.delete(123).subscribe(resp => (expectedResult = resp.ok));

      const req = httpMock.expectOne({ method: 'DELETE' });
      req.flush({ status: 200 });
      expect(expectedResult).toBe(expected);
    });

    describe('addSwapRatingToCollectionIfMissing', () => {
      it('should add a SwapRating to an empty array', () => {
        const swapRating: ISwapRating = sampleWithRequiredData;
        expectedResult = service.addSwapRatingToCollectionIfMissing([], swapRating);
        expect(expectedResult).toHaveLength(1);
        expect(expectedResult).toContain(swapRating);
      });

      it('should not add a SwapRating to an array that contains it', () => {
        const swapRating: ISwapRating = sampleWithRequiredData;
        const swapRatingCollection: ISwapRating[] = [
          {
            ...swapRating,
          },
          sampleWithPartialData,
        ];
        expectedResult = service.addSwapRatingToCollectionIfMissing(swapRatingCollection, swapRating);
        expect(expectedResult).toHaveLength(2);
      });

      it("should add a SwapRating to an array that doesn't contain it", () => {
        const swapRating: ISwapRating = sampleWithRequiredData;
        const swapRatingCollection: ISwapRating[] = [sampleWithPartialData];
        expectedResult = service.addSwapRatingToCollectionIfMissing(swapRatingCollection, swapRating);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(swapRating);
      });

      it('should add only unique SwapRating to an array', () => {
        const swapRatingArray: ISwapRating[] = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        const swapRatingCollection: ISwapRating[] = [sampleWithRequiredData];
        expectedResult = service.addSwapRatingToCollectionIfMissing(swapRatingCollection, ...swapRatingArray);
        expect(expectedResult).toHaveLength(3);
      });

      it('should accept varargs', () => {
        const swapRating: ISwapRating = sampleWithRequiredData;
        const swapRating2: ISwapRating = sampleWithPartialData;
        expectedResult = service.addSwapRatingToCollectionIfMissing([], swapRating, swapRating2);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(swapRating);
        expect(expectedResult).toContain(swapRating2);
      });

      it('should accept null and undefined values', () => {
        const swapRating: ISwapRating = sampleWithRequiredData;
        expectedResult = service.addSwapRatingToCollectionIfMissing([], null, swapRating, undefined);
        expect(expectedResult).toHaveLength(1);
        expect(expectedResult).toContain(swapRating);
      });

      it('should return initial array if no SwapRating is added', () => {
        const swapRatingCollection: ISwapRating[] = [sampleWithRequiredData];
        expectedResult = service.addSwapRatingToCollectionIfMissing(swapRatingCollection, undefined, null);
        expect(expectedResult).toEqual(swapRatingCollection);
      });
    });

    describe('compareSwapRating', () => {
      it('Should return true if both entities are null', () => {
        const entity1 = null;
        const entity2 = null;

        const compareResult = service.compareSwapRating(entity1, entity2);

        expect(compareResult).toEqual(true);
      });

      it('Should return false if one entity is null', () => {
        const entity1 = { id: 123 };
        const entity2 = null;

        const compareResult1 = service.compareSwapRating(entity1, entity2);
        const compareResult2 = service.compareSwapRating(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('Should return false if primaryKey differs', () => {
        const entity1 = { id: 123 };
        const entity2 = { id: 456 };

        const compareResult1 = service.compareSwapRating(entity1, entity2);
        const compareResult2 = service.compareSwapRating(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('Should return false if primaryKey matches', () => {
        const entity1 = { id: 123 };
        const entity2 = { id: 123 };

        const compareResult1 = service.compareSwapRating(entity1, entity2);
        const compareResult2 = service.compareSwapRating(entity2, entity1);

        expect(compareResult1).toEqual(true);
        expect(compareResult2).toEqual(true);
      });
    });
  });

  afterEach(() => {
    httpMock.verify();
  });
});
