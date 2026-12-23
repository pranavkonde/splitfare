import type { ApiResponse } from './api-utils';
import type {
  User, CreateUser, 
  Group, CreateGroup, 
  Expense, CreateExpense, 
  Settlement, CreateSettlement 
} from './validations';

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string = '/api') {
    this.baseUrl = baseUrl;
  }

  setToken(token: string) {
    this.token = token;
  }

  private async request<T>(
    method: string,
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = new Headers(options.headers);

    if (!this.token) {
      throw new Error('No authentication token available. Please log in.');
    }

    if (this.token) {
      headers.set('Authorization', `Bearer ${this.token}`);
    }

    if (!(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(url, {
      ...options,
      method,
      headers,
    });

    const invalidResponse = () => Object.assign(
      new Error(response.ok
        ? 'Invalid response from server'
        : ['Request failed:', response.status, response.statusText].join(' ').trim()),
      { status: response.status }
    );

    let result: ApiResponse<T>;
    try {
      result = await response.json();
    } catch {
      throw invalidResponse();
    }

    if (result?.success === false && typeof result.error?.message === 'string') {
      throw Object.assign(new Error(result.error.message), {
        status: response.status,
        code: result.error.code,
        details: result.error.details,
      });
    }

    if (!response.ok || result?.success !== true) {
      throw invalidResponse();
    }

    return result.data;
  }

  users = {
    me: () => this.request<User>('GET', '/users/me'),
    get: (id: string) => this.request<User>('GET', `/users/${id}`),
    create: (data: CreateUser) => this.request<User>('POST', '/users', { body: JSON.stringify(data) }),
    update: (id: string, data: Partial<CreateUser>) => 
      this.request<User>('PATCH', `/users/${id}`, { body: JSON.stringify(data) }),
  };

  groups = {
    list: () => this.request<Group[]>('GET', '/groups'),
    get: (id: string) => this.request<Group>('GET', `/groups/${id}`),
    create: (data: CreateGroup) => this.request<Group>('POST', '/groups', { body: JSON.stringify(data) }),
    update: (id: string, data: Partial<CreateGroup>) => 
      this.request<Group>('PATCH', `/groups/${id}`, { body: JSON.stringify(data) }),
    getMembers: (id: string) => this.request<User[]>('GET', `/groups/${id}/members`),
  };

  expenses = {
    list: (groupId: string) => this.request<Expense[]>('GET', `/groups/${groupId}/expenses`),
    get: (groupId: string, id: string) => this.request<Expense>('GET', `/groups/${groupId}/expenses/${id}`),
    create: (groupId: string, data: CreateExpense) => this.request<Expense>('POST', `/groups/${groupId}/expenses`, { body: JSON.stringify(data) }),
    delete: (groupId: string, id: string) => this.request<void>('DELETE', `/groups/${groupId}/expenses/${id}`),
  };

  settlements = {
    list: (groupId: string) => this.request<Settlement[]>('GET', `/settlements?groupId=${groupId}`),
    create: (data: CreateSettlement) => 
      this.request<Settlement>('POST', '/settlements', { body: JSON.stringify(data) }),
    updateStatus: (id: string, status: Settlement['status'], txHash?: string) =>
      this.request<Settlement>('PATCH', `/settlements/${id}`, { 
        body: JSON.stringify({ status, transaction_hash: txHash }) 
      }),
  };

  ens = {
    register: (subdomain: string, walletAddress: string, options?: { name: string; email?: string }) =>
      this.request<{ ensName: string; registered: boolean }>('POST', '/ens/register', {
        body: JSON.stringify({
          subdomain,
          wallet_address: walletAddress,
          name: options?.name ?? '',
          email: options?.email ?? '',
        }),
      }),
  };

  notifications = {
    list: () => this.request<any[]>('GET', '/notifications'),
    markAsRead: (id: string) => this.request<void>('PATCH', `/notifications/${id}/read`),
    markAllAsRead: () => this.request<void>('POST', '/notifications/read-all'),
  };
}

export const apiClient = new ApiClient();
