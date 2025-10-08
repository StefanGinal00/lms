import { Injectable } from '@angular/core';

export interface JwtPayload {
  sub: string;
  email: string;
  id: number;
  authorities?: Array<{ authority: string }> | string[];
  exp?: number;
  iat?: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly STORAGE_KEY = 'accessToken';

  setToken(token: string): void {
    localStorage.setItem(this.STORAGE_KEY, token);
  }

  getToken(): string | null {
    return localStorage.getItem(this.STORAGE_KEY);
  }

  clear(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;

    const payload = this.parseJwt(token);
    if (!payload) return false;

    if (payload.exp) {
      const now = Math.floor(Date.now() / 1000);
      if (payload.exp < now) {
        this.clear();
        return false;
      }
    }
    return true;
  }

  currentUser(): JwtPayload | null {
    const token = this.getToken();
    return token ? this.parseJwt(token) : null;
  }

  roles(): string[] {
    const payload = this.currentUser();
    if (!payload) return [];
    const raw = (payload.authorities as any) ?? [];
    if (Array.isArray(raw)) {
      return raw.map((a: any) => (typeof a === 'string' ? a : a.authority));
    }
    return [];
  }

  hasAnyRole(roles: string[]): boolean {
    const userRoles = this.roles();
    return roles.some((r) => userRoles.includes(r));
  }

  private parseJwt(token: string): JwtPayload | null {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    try {
      return JSON.parse(atob(parts[1]));
    } catch {
      return null;
    }
  }
}
