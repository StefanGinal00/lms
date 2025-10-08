// src/app/components/take-exam-dialog/take-exam-dialog.component.ts
import { Component, inject } from '@angular/core';
import { MatDialogRef, MatDialogContent, MatDialogActions } from '@angular/material/dialog';

@Component({
  selector: 'app-take-exam-dialog',
  standalone: true,
  template: `
    <h2 mat-dialog-title>Potvrda</h2>
    <mat-dialog-content>Želiš li da se prijaviš na ispit?</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="close(false)">Poništi</button>
      <button mat-button color="primary" (click)="close(true)">Uradi</button>
    </mat-dialog-actions>
  `,
  imports: [MatDialogContent, MatDialogActions]
})
export class TakeExamDialogComponent {
  private ref = inject(MatDialogRef<TakeExamDialogComponent>);
  close(ok: boolean){ this.ref.close(ok); }
}
