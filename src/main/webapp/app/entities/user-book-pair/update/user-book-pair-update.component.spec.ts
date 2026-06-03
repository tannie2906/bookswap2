import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject, from } from 'rxjs';

import { UserBookPairFormService } from './user-book-pair-form.service';
import { UserBookPairService } from '../service/user-book-pair.service';
import { IUserBookPair } from '../user-book-pair.model';
import { IUserProfile } from 'app/entities/user-profile/user-profile.model';
import { UserProfileService } from 'app/entities/user-profile/service/user-profile.service';
import { IBook } from 'app/entities/book/book.model';
import { BookService } from 'app/entities/book/service/book.service';

import { UserBookPairUpdateComponent } from './user-book-pair-update.component';

describe('UserBookPair Management Update Component', () => {
  let comp: UserBookPairUpdateComponent;
  let fixture: ComponentFixture<UserBookPairUpdateComponent>;
  let activatedRoute: ActivatedRoute;
  let userBookPairFormService: UserBookPairFormService;
  let userBookPairService: UserBookPairService;
  let userProfileService: UserProfileService;
  let bookService: BookService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule.withRoutes([])],
      declarations: [UserBookPairUpdateComponent],
      providers: [
        FormBuilder,
        {
          provide: ActivatedRoute,
          useValue: {
            params: from([{}]),
          },
        },
      ],
    })
      .overrideTemplate(UserBookPairUpdateComponent, '')
      .compileComponents();

    fixture = TestBed.createComponent(UserBookPairUpdateComponent);
    activatedRoute = TestBed.inject(ActivatedRoute);
    userBookPairFormService = TestBed.inject(UserBookPairFormService);
    userBookPairService = TestBed.inject(UserBookPairService);
    userProfileService = TestBed.inject(UserProfileService);
    bookService = TestBed.inject(BookService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('Should call UserProfile query and add missing value', () => {
      const userBookPair: IUserBookPair = { id: 456 };
      const userProfile: IUserProfile = { id: 49821 };
      userBookPair.userProfile = userProfile;

      const userProfileCollection: IUserProfile[] = [{ id: 23838 }];
      jest.spyOn(userProfileService, 'query').mockReturnValue(of(new HttpResponse({ body: userProfileCollection })));
      const additionalUserProfiles = [userProfile];
      const expectedCollection: IUserProfile[] = [...additionalUserProfiles, ...userProfileCollection];
      jest.spyOn(userProfileService, 'addUserProfileToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ userBookPair });
      comp.ngOnInit();

      expect(userProfileService.query).toHaveBeenCalled();
      expect(userProfileService.addUserProfileToCollectionIfMissing).toHaveBeenCalledWith(
        userProfileCollection,
        ...additionalUserProfiles.map(expect.objectContaining)
      );
      expect(comp.userProfilesSharedCollection).toEqual(expectedCollection);
    });

    it('Should call Book query and add missing value', () => {
      const userBookPair: IUserBookPair = { id: 456 };
      const book: IBook = { id: 14153 };
      userBookPair.book = book;

      const bookCollection: IBook[] = [{ id: 81004 }];
      jest.spyOn(bookService, 'query').mockReturnValue(of(new HttpResponse({ body: bookCollection })));
      const additionalBooks = [book];
      const expectedCollection: IBook[] = [...additionalBooks, ...bookCollection];
      jest.spyOn(bookService, 'addBookToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ userBookPair });
      comp.ngOnInit();

      expect(bookService.query).toHaveBeenCalled();
      expect(bookService.addBookToCollectionIfMissing).toHaveBeenCalledWith(
        bookCollection,
        ...additionalBooks.map(expect.objectContaining)
      );
      expect(comp.booksSharedCollection).toEqual(expectedCollection);
    });

    it('Should update editForm', () => {
      const userBookPair: IUserBookPair = { id: 456 };
      const userProfile: IUserProfile = { id: 88691 };
      userBookPair.userProfile = userProfile;
      const book: IBook = { id: 18018 };
      userBookPair.book = book;

      activatedRoute.data = of({ userBookPair });
      comp.ngOnInit();

      expect(comp.userProfilesSharedCollection).toContain(userProfile);
      expect(comp.booksSharedCollection).toContain(book);
      expect(comp.userBookPair).toEqual(userBookPair);
    });
  });

  describe('save', () => {
    it('Should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IUserBookPair>>();
      const userBookPair = { id: 123 };
      jest.spyOn(userBookPairFormService, 'getUserBookPair').mockReturnValue(userBookPair);
      jest.spyOn(userBookPairService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ userBookPair });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: userBookPair }));
      saveSubject.complete();

      // THEN
      expect(userBookPairFormService.getUserBookPair).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(userBookPairService.update).toHaveBeenCalledWith(expect.objectContaining(userBookPair));
      expect(comp.isSaving).toEqual(false);
    });

    it('Should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IUserBookPair>>();
      const userBookPair = { id: 123 };
      jest.spyOn(userBookPairFormService, 'getUserBookPair').mockReturnValue({ id: null });
      jest.spyOn(userBookPairService, 'create').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ userBookPair: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: userBookPair }));
      saveSubject.complete();

      // THEN
      expect(userBookPairFormService.getUserBookPair).toHaveBeenCalled();
      expect(userBookPairService.create).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('Should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IUserBookPair>>();
      const userBookPair = { id: 123 };
      jest.spyOn(userBookPairService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ userBookPair });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(userBookPairService.update).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });

  describe('Compare relationships', () => {
    describe('compareUserProfile', () => {
      it('Should forward to userProfileService', () => {
        const entity = { id: 123 };
        const entity2 = { id: 456 };
        jest.spyOn(userProfileService, 'compareUserProfile');
        comp.compareUserProfile(entity, entity2);
        expect(userProfileService.compareUserProfile).toHaveBeenCalledWith(entity, entity2);
      });
    });

    describe('compareBook', () => {
      it('Should forward to bookService', () => {
        const entity = { id: 123 };
        const entity2 = { id: 456 };
        jest.spyOn(bookService, 'compareBook');
        comp.compareBook(entity, entity2);
        expect(bookService.compareBook).toHaveBeenCalledWith(entity, entity2);
      });
    });
  });
});
