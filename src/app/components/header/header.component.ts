import {ChangeDetectorRef, Component} from '@angular/core';
import {Router, RouterLink, RouterModule} from "@angular/router";
import {MatToolbar, MatToolbarModule} from "@angular/material/toolbar";
import {MatAnchor, MatButtonModule} from "@angular/material/button";
import {MatMenuModule} from "@angular/material/menu";
import {MatIconModule} from "@angular/material/icon";
import {LoginService} from "../../services/login.service";
import {CommonModule} from "@angular/common";
import {Subscription} from "rxjs";
import {Role} from "../../model/Role";
import {JwtServiceService} from "../../services/jwt-service.service";
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    RouterModule,
    CommonModule
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {

  constructor(private auth: AuthService) {}

  get checkLoginStatus(): boolean { return this.auth.isLoggedIn(); }

  get isStudent(): boolean { return this.auth.hasAnyRole(['ROLE_STUDENT']); }

  get isTeacher(): boolean { return this.auth.hasAnyRole(['ROLE_TEACHER']); }

  get isAdmin(): boolean { return this.auth.hasAnyRole(['ROLE_ADMIN']); }

  get isStaff(): boolean { return this.auth.hasAnyRole(['ROLE_STAFF']); }
  
  get isRegistered(): boolean { return this.auth.hasAnyRole(['ROLE_REGISTERED']); }

}
