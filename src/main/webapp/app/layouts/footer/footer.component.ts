import { Component, HostBinding } from '@angular/core';
import { FontSizeService } from '../../../../java/team/bham/service/font-size.service';
import { ThemeService } from '../../theme.service';

@Component({
  selector: 'jhi-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
})
export class FooterComponent {
  constructor(public fontSizeService: FontSizeService, private themeService: ThemeService) {}

  changeFontSize(size: string) {
    this.fontSizeService.changeFontSize(size);
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  toggleTheme() {
    const currentTheme = this.themeService.getCurrentTheme();
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    this.themeService.setTheme(newTheme);
  }
}
