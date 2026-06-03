import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject, from } from 'rxjs';

import { WishlistFormService } from './wishlist-form.service';
import { WishlistService } from '../service/wishlist.service';
import { IWishlist } from '../wishlist.model';
import { IUserProfile } from 'app/entities/user-profile/user-profile.model';
import { UserProfileService } from 'app/entities/user-profile/service/user-profile.service';
import { IBook } from 'app/entities/book/book.model';
import { BookService } from 'app/entities/book/service/book.service';

import { WishlistUpdateComponent } from './wishlist-update.component';

describe('Wishlist Management Update Component', () => {
  let comp: WishlistUpdateComponent;
  let fixture: ComponentFixture<WishlistUpdateComponent>;
  let activatedRoute: ActivatedRoute;
  let wishlistFormService: WishlistFormService;
  let wishlistService: WishlistService;
  let userProfileService: UserProfileService;
  let bookService: BookService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule.withRoutes([])],
      declarations: [WishlistUpdateComponent],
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
      .overrideTemplate(WishlistUpdateComponent, '')
      .compileComponents();

    fixture = TestBed.createComponent(WishlistUpdateComponent);
    activatedRoute = TestBed.inject(ActivatedRoute);
    wishlistFormService = TestBed.inject(WishlistFormService);
    wishlistService = TestBed.inject(WishlistService);
    userProfileService = TestBed.inject(UserProfileService);
    bookService = TestBed.inject(BookService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('Should call userProfile query and add missing value', () => {
      const wishlist: IWishlist = { id: 456 };
      const userProfile: IUserProfile = { id: 38665 };
      wishlist.userProfile = userProfile;

      const userProfileCollection: IUserProfile[] = [{ id: 3615 }];
      jest.spyOn(userProfileService, 'query').mockReturnValue(of(new HttpResponse({ body: userProfileCollection })));
      const expectedCollection: IUserProfile[] = [userProfile, ...userProfileCollection];
      jest.spyOn(userProfileService, 'addUserProfileToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ wishlist });
      comp.ngOnInit();

      expect(userProfileService.query).toHaveBeenCalled();
      expect(userProfileService.addUserProfileToCollectionIfMissing).toHaveBeenCalledWith(userProfileCollection, userProfile);
      expect(comp.userProfilesCollection).toEqual(expectedCollection);
    });

    it('Should call Book query and add missing value', () => {
      const wishlist: IWishlist = { id: 456 };
      const books: IBook[] = [{ id: 42506 }];
      wishlist.books = books;

      const bookCollection: IBook[] = [{ id: 25112 }];
      jest.spyOn(bookService, 'query').mockReturnValue(of(new HttpResponse({ body: bookCollection })));
      const additionalBooks = [...books];
      const expectedCollection: IBook[] = [...additionalBooks, ...bookCollection];
      jest.spyOn(bookService, 'addBookToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ wishlist });
      comp.ngOnInit();

      expect(bookService.query).toHaveBeenCalled();
      expect(bookService.addBookToCollectionIfMissing).toHaveBeenCalledWith(
        bookCollection,
        ...additionalBooks.map(expect.objectContaining)
      );
      expect(comp.booksSharedCollection).toEqual(expectedCollection);
    });

    it('Should update editForm', () => {
      const wishlist: IWishlist = { id: 456 };
      const userProfile: IUserProfile = { id: 31701 };
      wishlist.userProfile = userProfile;
      const book: IBook = { id: 67246 };
      wishlist.books = [book];

      activatedRoute.data = of({ wishlist });
      comp.ngOnInit();

      expect(comp.userProfilesCollection).toContain(userProfile);
      expect(comp.booksSharedCollection).toContain(book);
      expect(comp.wishlist).toEqual(wishlist);
    });
  });

  describe('save', () => {
    it('Should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IWishlist>>();
      const wishlist = { id: 123 };
      jest.spyOn(wishlistFormService, 'getWishlist').mockReturnValue(wishlist);
      jest.spyOn(wishlistService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ wishlist });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: wishlist }));
      saveSubject.complete();

      // THEN
      expect(wishlistFormService.getWishlist).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(wishlistService.update).toHaveBeenCalledWith(expect.objectContaining(wishlist));
      expect(comp.isSaving).toEqual(false);
    });

    it('Should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IWishlist>>();
      const wishlist = { id: 123 };
      jest.spyOn(wishlistFormService, 'getWishlist').mockReturnValue({ id: null });
      jest.spyOn(wishlistService, 'create').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ wishlist: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: wishlist }));
      saveSubject.complete();

      // THEN
      expect(wishlistFormService.getWishlist).toHaveBeenCalled();
      expect(wishlistService.create).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('Should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IWishlist>>();
      const wishlist = { id: 123 };
      jest.spyOn(wishlistService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ wishlist });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(wishlistService.update).toHaveBeenCalled();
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
