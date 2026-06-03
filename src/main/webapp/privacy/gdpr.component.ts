import { Component, Output, EventEmitter } from '@angular/core';
import { FontSizeService } from '../../java/team/bham/service/font-size.service';

@Component({
  selector: 'app-gdpr',
  templateUrl: './gdpr.html',
  styleUrls: ['./gdpr.component.scss'],
})
export class GdprComponent {
  @Output() close: EventEmitter<any> = new EventEmitter();
  constructor(public fontSizeService: FontSizeService) {}
}
