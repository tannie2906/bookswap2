import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class FontSizeService {
  fontSizes = ['10px', '12px', '14px', '16px', '18px', '20px'];
  userFontSize = this.fontSizes[3];

  changeFontSize(size: string) {
    this.userFontSize = size;
    localStorage.setItem('userFontSize', size);
    document.documentElement.style.setProperty('--user-font-size', size);
  }

  getFontSize() {
    return this.userFontSize;
  }
}
