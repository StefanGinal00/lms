import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatButtonModule],
  template: `
    <h2 class="m-0">{{data.title || 'Confirm'}}</h2>
    <p class="mt-4">{{data.message || 'Are you sure?'}}</p>
    <div class="mt-6 flex gap-2 justify-end">
      <button mat-button (click)="close(false)">Cancel</button>
      <button mat-button color="warn" (click)="close(true)">{{data.okText || 'Delete'}}</button>
    </div>
  `
})
export class ConfirmDialogComponent {
  data = inject(MAT_DIALOG_DATA) as {title?: string; message?: string; okText?: string};
  ref  = inject(MatDialogRef<ConfirmDialogComponent>);
  close(v:boolean){ this.ref.close(v); }
}
