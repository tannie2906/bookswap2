import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { SharedModule } from 'app/shared/shared.module';
import { HOME_ROUTE } from './home.route';
import { HomeComponent } from './home.component';
import { BookService } from '../entities/book/service/book.service';

@NgModule({
  imports: [SharedModule, RouterModule.forChild([HOME_ROUTE])],
  declarations: [HomeComponent],
  providers: [BookService],
})

//
// @NgModule({
//   imports: [ /* other imports here */ ],
//   declarations: [ HomeComponent ],
//   providers: [ BookService ],
// })
export class HomeModule {}
