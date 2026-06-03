import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject, from } from 'rxjs';

import { SwaplistFormService } from './swaplist-form.service';
import { SwaplistService } from '../service/swaplist.service';
import { ISwaplist } from '../swaplist.model';
import { IUserProfile } from 'app/entities/user-profile/user-profile.model';
import { UserProfileService } from 'app/entities/user-profile/service/user-profile.service';
import { IBook } from 'app/entities/book/book.model';
import { BookService } from 'app/entities/book/service/book.service';

import { SwaplistUpdateComponent } from './swaplist-update.component';

describe('Swaplist Management Update Component', () => {
  let comp: SwaplistUpdateComponent;
  let fixture: ComponentFixture<SwaplistUpdateComponent>;
  let activatedRoute: ActivatedRoute;
  let swaplistFormService: SwaplistFormService;
  let swaplistService: SwaplistService;
  let userProfileService: UserProfileService;
  let bookService: BookService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule.withRoutes([])],
      declarations: [SwaplistUpdateComponent],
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
      .overrideTemplate(SwaplistUpdateComponent, '')
      .compileComponents();

    fixture = TestBed.createComponent(SwaplistUpdateComponent);
    activatedRoute = TestBed.inject(ActivatedRoute);
    swaplistFormService = TestBed.inject(SwaplistFormService);
    swaplistService = TestBed.inject(SwaplistService);
    userProfileService = TestBed.inject(UserProfileService);
    bookService = TestBed.inject(BookService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('Should call userProfile query and add missing value', () => {
      const swaplist: ISwaplist = { id: 456 };
      const userProfile: IUserProfile = { id: 92915 };
      swaplist.userProfile = userProfile;

      const userProfileCollection: IUserProfile[] = [{ id: 92147 }];
      jest.spyOn(userProfileService, 'query').mockReturnValue(of(new HttpResponse({ body: userProfileCollection })));
      const expectedCollection: IUserProfile[] = [userProfile, ...userProfileCollection];
      jest.spyOn(userProfileService, 'addUserProfileToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ swaplist });
      comp.ngOnInit();

      expect(userProfileService.query).toHaveBeenCalled();
      expect(userProfileService.addUserProfileToCollectionIfMissing).toHaveBeenCalledWith(userProfileCollection, userProfile);
      expect(comp.userProfilesCollection).toEqual(expectedCollection);
    });

    it('Should call Book query and add missing value', () => {
      const swaplist: ISwaplist = { id: 456 };
      const books: IBook[] = [{ id: 2909 }];
      swaplist.books = books;

      const bookCollection: IBook[] = [{ id: 73948 }];
      jest.spyOn(bookService, 'query').mockReturnValue(of(new HttpResponse({ body: bookCollection })));
      const additionalBooks = [...books];
      const expectedCollection: IBook[] = [...additionalBooks, ...bookCollection];
      jest.spyOn(bookService, 'addBookToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ swaplist });
      comp.ngOnInit();

      expect(bookService.query).toHaveBeenCalled();
      expect(bookService.addBookToCollectionIfMissing).toHaveBeenCalledWith(
        bookCollection,
        ...additionalBooks.map(expect.objectContaining)
      );
      expect(comp.booksSharedCollection).toEqual(expectedCollection);
    });

    it('Should update editForm', () => {
      const swaplist: ISwaplist = { id: 456 };
      const userProfile: IUserProfile = { id: 26032 };
      swaplist.userProfile = userProfile;
      const book: IBook = { id: 14682 };
      swaplist.books = [book];

      activatedRoute.data = of({ swaplist });
      comp.ngOnInit();

      expect(comp.userProfilesCollection).toContain(userProfile);
      expect(comp.booksSharedCollection).toContain(book);
      expect(comp.swaplist).toEqual(swaplist);
    });
  });

  describe('save', () => {
    it('Should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<ISwaplist>>();
      const swaplist = { id: 123 };
      jest.spyOn(swaplistFormService, 'getSwaplist').mockReturnValue(swaplist);
      jest.spyOn(swaplistService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ swaplist });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: swaplist }));
      saveSubject.complete();

      // THEN
      expect(swaplistFormService.getSwaplist).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(swaplistService.update).toHaveBeenCalledWith(expect.objectContaining(swaplist));
      expect(comp.isSaving).toEqual(false);
    });

    it('Should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<ISwaplist>>();
      const swaplist = { id: 123 };
      jest.spyOn(swaplistFormService, 'getSwaplist').mockReturnValue({ id: null });
      jest.spyOn(swaplistService, 'create').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ swaplist: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: swaplist }));
      saveSubject.complete();

      // THEN
      expect(swaplistFormService.getSwaplist).toHaveBeenCalled();
      expect(swaplistService.create).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('Should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<ISwaplist>>();
      const swaplist = { id: 123 };
      jest.spyOn(swaplistService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ swaplist });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(swaplistService.update).toHaveBeenCalled();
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
