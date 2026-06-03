import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'jhi-rating-circle',
  templateUrl: './rating-circle.component.svg',
  styleUrls: ['../swap-rating.component.scss'],
})
export class RatingCircleComponent implements OnInit {
  @Input() rating!: number;
  @Input() dimension: number = 200;

  width: number = this.dimension / 10;
  diff: number = this.dimension / 2;
  r: number = this.diff - this.width * 2;
  circ: number = 2 * Math.PI * this.r;
  dashOffset: number = this.circ - (this.rating / 10) * this.circ;

  colour: String = 'black';

  constructor() {}

  ngOnInit(): void {
    if (this.rating < 10) {
      this.colour = '#' + this.lerpColour(0xff0000, 0x00ff00, this.rating / 10).toString(16);
    } else {
      this.colour = 'lime';
    }

    this.dashOffset = this.circ - (this.rating / 10) * this.circ;
  }

  lerpColour(from: number, to: number, ratio: number): number {
    const ar = (from & 0xff0000) >> 16,
      ag = (from & 0x00ff00) >> 8,
      ab = from & 0x0000ff,
      br = (to & 0xff0000) >> 16,
      bg = (to & 0x00ff00) >> 8,
      bb = to & 0x0000ff,
      rr = ar + ratio * (br - ar),
      rg = ag + ratio * (bg - ag),
      rb = ab + ratio * (bb - ab);

    return (rr << 16) + (rg << 8) + (rb | 0);
  }
}
