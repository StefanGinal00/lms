import { Component } from '@angular/core';
import {Faculty} from "../../model/Faculty";
import {MatCard, MatCardContent, MatCardHeader, MatCardModule} from "@angular/material/card";
import {MatPaginator, PageEvent} from "@angular/material/paginator";
import {FacultyService} from "../../services/faculty.service";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {NgForOf} from "@angular/common";

@Component({
  selector: 'app-faculty-cards',
  standalone: true,
  imports: [
    MatPaginator,
    ReactiveFormsModule,
    FormsModule,
    MatCard,
    MatCardHeader,
    MatCardContent,
    MatCardModule,
    NgForOf
],
  templateUrl: './faculty-cards.component.html',
  styleUrl: './faculty-cards.component.css'
})
export class FacultyCardsComponent {
  dataSource:Faculty[] = [];
  filters: { [key: string]: string } = {};
  pageSize = 10;
  pageIndex = 0;
  totalItems = 0;

  constructor(private facultyService: FacultyService) {}

  ngOnInit() {
    this.getFaculties();
  }

  getFaculties() {
    this.facultyService.getAllFaculties(this.pageIndex, this.pageSize, 'id', 'asc', this.filters)
      .subscribe(data => {
        this.dataSource=data.content;
        this.totalItems=data.totalElements;
      });
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.getFaculties();
  }
}
