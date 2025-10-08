import { Injectable, inject } from '@angular/core';
import {
  HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable()
export class ApiInterceptor implements HttpInterceptor {
  private router = inject(Router);
  private auth = inject(AuthService);
  private readonly base = environment.apiBaseUrl.replace(/\/+$/, '');

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const isAbsolute = /^https?:\/\//i.test(req.url);

    let url = req.url;

    if (!isAbsolute && url.startsWith('/api/')) {
      url = url.substring(4);
    }

    const normalized = isAbsolute ? url : `${this.base}${url.startsWith('/') ? '' : '/'}${url}`;

    let headers = req.headers;
    const token = this.auth.getToken();
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    const cloned = req.clone({
      url: normalized,
      headers,
      withCredentials: true
    });

    return next.handle(cloned).pipe(
      catchError((err: any) => {
        if (err instanceof HttpErrorResponse && err.status === 401) {
          this.auth.clear();
          this.router.navigate(['/login']);
        }
        return throwError(() => err);
      })
    );
  }
}
