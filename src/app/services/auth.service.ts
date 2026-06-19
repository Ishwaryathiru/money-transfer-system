import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { LoginCredentials, AuthResponse } from '../models';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/v1';
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  private currentUserSubject = new BehaviorSubject<AuthResponse | null>(null);
  private tokenSubject = new BehaviorSubject<string | null>(null);

  isAuthenticated$ = this.isAuthenticatedSubject.asObservable();
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    this.initializeAuthState();
  }

  private initializeAuthState(): void {
    if (typeof window !== 'undefined' && localStorage) {
      const isAuth = this.checkInitialAuth();
      const user = this.getStoredUser();
      const token = this.getStoredToken();
      
      console.log('AuthService: Initializing auth state - isAuth:', isAuth, 'user:', user, 'token:', token);
      
      this.isAuthenticatedSubject.next(isAuth);
      this.currentUserSubject.next(user);
      this.tokenSubject.next(token);
    }
  }

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    const authHeader = 'Basic ' + btoa(`${credentials.username}:${credentials.password}`);
    const headers = new HttpHeaders({
      'Authorization': authHeader,
    });

    console.log('AuthService: Logging in with credentials:', credentials.username);

    // Store credentials for future requests
    return this.http.get<any>(`${this.apiUrl}/accounts/1`, { headers }).pipe(
      tap((account) => {
        console.log('AuthService: Login successful, received account:', account);
        const user: AuthResponse = {
          username: credentials.username,
          token: authHeader,
          accountId: account.accountId,
        };
        this.storeUser(user);
        this.storeToken(authHeader);
        this.isAuthenticatedSubject.next(true);
        this.currentUserSubject.next(user);
        this.tokenSubject.next(authHeader);
      }),
      catchError((error) => {
        console.error('Login failed:', error);
        throw error;
      })
    );
  }

  logout(): void {
    if (typeof window !== 'undefined' && localStorage) {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('authToken');
    }
    this.isAuthenticatedSubject.next(false);
    this.currentUserSubject.next(null);
    this.tokenSubject.next(null);
  }

  isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  getToken(): string | null {
    // First check the subject (in-memory)
    let token = this.tokenSubject.value;
    console.log('AuthService: getToken() - from subject:', token);
    
    // If not in memory, try localStorage
    if (!token) {
      token = this.getStoredToken();
      console.log('AuthService: getToken() - from localStorage:', token);
      if (token) {
        this.tokenSubject.next(token);
      }
    }
    
    return token;
  }

  getCurrentUser(): AuthResponse | null {
    return this.currentUserSubject.value;
  }

  private storeUser(user: AuthResponse): void {
    if (typeof window !== 'undefined' && localStorage) {
      localStorage.setItem('currentUser', JSON.stringify(user));
      console.log('AuthService: Stored user in localStorage:', user);
    }
  }

  private getStoredUser(): AuthResponse | null {
    if (typeof window !== 'undefined' && localStorage) {
      const user = localStorage.getItem('currentUser');
      const parsedUser = user ? JSON.parse(user) : null;
      console.log('AuthService: Retrieved user from localStorage:', parsedUser);
      return parsedUser;
    }
    return null;
  }

  private storeToken(token: string): void {
    if (typeof window !== 'undefined' && localStorage) {
      localStorage.setItem('authToken', token);
      console.log('AuthService: Stored token in localStorage');
    }
  }

  private getStoredToken(): string | null {
    if (typeof window !== 'undefined' && localStorage) {
      const token = localStorage.getItem('authToken');
      console.log('AuthService: Retrieved token from localStorage:', token ? 'EXISTS' : 'NULL');
      return token;
    }
    return null;
  }

  private checkInitialAuth(): boolean {
    if (typeof window !== 'undefined' && localStorage) {
      return !!localStorage.getItem('authToken');
    }
    return false;
  }
}
