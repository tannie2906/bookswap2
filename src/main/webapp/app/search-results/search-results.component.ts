import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FontSizeService } from '../../../java/team/bham/service/font-size.service';

@Component({
  selector: 'jhi-search-results',
  templateUrl: './search-results.component.html',
  styleUrls: ['./search-results.component.scss'],
})
export class SearchResultsComponent implements OnInit {
  searchResults: any[] = []; // Initialize an empty array for search results

  constructor(private route: ActivatedRoute, private router: Router, public fontSizeService: FontSizeService) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['empty']) {
        // Handle the scenario when no search results are found
        this.searchResults = [];
      } else {
        const results = params['results'];
        if (results) {
          this.searchResults = JSON.parse(results);
        } else {
          // Handle the scenario when no search results are found
          this.searchResults = []; //search results null
        }
      }
    });
  }

  navigateToAddBook(): void {
    this.router.navigate(['/book/new']);
  }
}
