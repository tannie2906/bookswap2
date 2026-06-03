import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private currentTheme = 'light'; // Default theme

  constructor() {
    // Load the theme from local storage if available
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      this.currentTheme = savedTheme;
      this.setTheme(savedTheme);
    }
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  setTheme(theme: string) {
    this.currentTheme = theme;
    // Update the theme
    document.body.setAttribute('data-theme', theme);
    // Save the selected theme to local storage
    localStorage.setItem('theme', theme);
  }

  getCurrentTheme(): string {
    return this.currentTheme;
  }
}
