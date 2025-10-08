import { Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class JwtServiceService {
  decodeToken(token: string): any {
    return jwtDecode(token);
  }

  getRolesFromToken(token: string): string[] {
    const decoded = this.decodeToken(token);
    const authorities = decoded?.authorities ?? [];
    if (Array.isArray(authorities)) {
      return authorities.map((a: any) => (typeof a === 'string' ? a : a.authority));
    }
    return [];
  }

  getUserIdFromToken(token: string): string | null {
    const decoded = this.decodeToken(token);
    return decoded?.id != null ? String(decoded.id) : null;
  }
}
