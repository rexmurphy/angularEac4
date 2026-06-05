import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ItemService } from '../../core/services/item.service';
import { Item } from '../../core/models/item.model';

@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [],
  templateUrl: './detail.component.html',
  styleUrl: './detail.component.css'
})
export class DetailComponent implements OnInit {
  item: Item | null = null;
  loading = true;
  error = '';
  itemId: number = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private itemService: ItemService
  ) {}

  ngOnInit(): void {
    // Capturar paràmetre ID de la ruta
    this.route.params.subscribe(params => {
      this.itemId = +params['id'];  // Convertir a number
      this.loadItem(this.itemId);
    });
  }

  loadItem(id: number): void {
    this.loading = true;
    this.itemService.getItemById(id).subscribe({
      next: (data) => {
        this.item = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Element no trobat';
        this.loading = false;
        console.error(err);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  goToNext(): void {
    const nextId = this.itemId + 1;
    this.router.navigate(['/item', nextId]);
  }

  goToPrevious(): void {
    if (this.itemId > 1) {
      const prevId = this.itemId - 1;
      this.router.navigate(['/item', prevId]);
    }
  }
}