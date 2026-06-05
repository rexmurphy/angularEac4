import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { ItemService } from '../../core/services/item.service';
import { ItemCardComponent } from '../../shared/components/item-card/item-card.component';
import { Item } from '../../core/models/item.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [ScrollingModule, ItemCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeComponent implements OnInit {
  items: Item[] = [];
  loading = true;
  error = '';

  constructor(private itemService: ItemService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.itemService.getAllItems().subscribe({
      next: (data) => {
        this.items = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.error = 'Error carregant elements';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  trackById(_index: number, item: Item): number {
    return item.id;
  }
}
