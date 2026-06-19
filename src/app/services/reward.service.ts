import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RewardResponse } from '../models';

@Injectable({
  providedIn: 'root',
})
export class RewardService {
  private apiUrl = 'http://localhost:8080/api/v1/rewards';

  constructor(private http: HttpClient) {}

  getRewardHistory(accountId: number): Observable<RewardResponse[]> {
    return this.http.get<RewardResponse[]>(`${this.apiUrl}/${accountId}/history`);
  }

  getTotalRewards(accountId: number): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/${accountId}/total`);
  }
}
