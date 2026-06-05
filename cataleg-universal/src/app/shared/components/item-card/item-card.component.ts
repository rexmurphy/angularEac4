import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { SlicePipe } from '@angular/common';
import { Item } from '../../../core/models/item.model';

@Component({
  selector: 'app-item-card',
  standalone: true,
  imports: [SlicePipe],
  templateUrl: './item-card.component.html',
  styleUrl: './item-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ItemCardComponent {
  @Input() item!: Item;

  constructor(private router: Router) {}

  veureDetall(): void {
    this.router.navigate(['/item', this.item.id]);
  }
}
