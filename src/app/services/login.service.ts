// src/app/services/login.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { environment } from "../../environments/environment";
import { User } from "../model/User";

@Injectable({ providedIn: 'root' })
export class LoginService {
  private readonly apiUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  login(user: User) {
    return this.http.post<string>(`${this.apiUrl}/login`, user, {
      responseType: 'text' as 'json',
      withCredentials: true
    });
  }

  register(payload: any) {
    return this.http.post(`${this.apiUrl}/auth/register`, payload, { withCredentials: true });
  }

  logout() {
    return this.http.post<any>(`${this.apiUrl}/logout`, {}, { withCredentials: true });
  }
}
