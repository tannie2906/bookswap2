import { Component, OnInit, OnDestroy, ViewChild, ElementRef, HostBinding } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { AccountService } from 'app/core/auth/account.service';
import { Account } from 'app/core/auth/account.model';
import { IBook } from '../entities/book/book.model';
import { BookService } from '../entities/book/service/book.service';
import { HttpResponse } from '@angular/common/http';
import { FontSizeService } from '../../../java/team/bham/service/font-size.service';

@Component({
  selector: 'jhi-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit, OnDestroy {
  account: Account | null = null;
  books?: IBook[];
  trendingBooks?: IBook[];
  @ViewChild('bookList') bookList!: ElementRef;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private accountService: AccountService,
    private router: Router,
    protected bookService: BookService,
    public fontSizeService: FontSizeService
  ) {}

  ngOnInit(): void {
    this.accountService
      .getAuthenticationState()
      .pipe(takeUntil(this.destroy$))
      .subscribe(account => (this.account = account));
    this.loadAll();
    this.loadTrendingBooks();
  }

  login(): void {
    this.router.navigate(['/login']);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadAll(): void {
    this.bookService.query().subscribe(res => (this.books = res.body || []));
  }

  viewBook(id: number): void {
    this.bookService.viewBook(id).subscribe((res: HttpResponse<IBook>) => {
      this.router.navigate(['/book', id, 'view']);
      this.loadTrendingBooks();
    });
  }

  loadTrendingBooks(): void {
    this.bookService.queryTrending().subscribe((res: HttpResponse<IBook[]>) => (this.trendingBooks = res.body || []));
  }

  scrollLeft(): void {
    this.bookList.nativeElement.scrollLeft -= this.bookList.nativeElement.offsetWidth;
  }

  scrollRight(): void {
    this.bookList.nativeElement.scrollLeft += this.bookList.nativeElement.offsetWidth;
  }
}
