import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SwapRatingFormComponent } from './swap-rating-form.component';

describe('SwapRatingFormComponent', () => {
  let component: SwapRatingFormComponent;
  let fixture: ComponentFixture<SwapRatingFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SwapRatingFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SwapRatingFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
