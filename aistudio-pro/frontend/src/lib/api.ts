const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

class ApiClient {
  private baseUrl: string;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    if (typeof window !== 'undefined') {
      this.accessToken = localStorage.getItem('accessToken');
      this.refreshToken = localStorage.getItem('refreshToken');
    }
  }

  setTokens(accessToken: string, refreshToken: string) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
    }
  }

  clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.accessToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.accessToken}`;
    }

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (response.status === 401 && this.refreshToken) {
        const refreshed = await this.refreshAccessToken();
        if (refreshed) {
          return this.request(endpoint, options);
        }
      }

      if (!response.ok) {
        return {
          success: false,
          error: data.error || 'An error occurred',
          message: data.message,
        };
      }

      return data;
    } catch (error) {
      return {
        success: false,
        error: 'Network error',
        message: error instanceof Error ? error.message : 'Failed to connect to server',
      };
    }
  }

  private async refreshAccessToken(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: this.refreshToken }),
      });

      if (!response.ok) {
        this.clearTokens();
        return false;
      }

      const data = await response.json();
      if (data.success && data.data) {
        this.setTokens(data.data.accessToken, data.data.refreshToken);
        return true;
      }

      this.clearTokens();
      return false;
    } catch {
      this.clearTokens();
      return false;
    }
  }

  // Auth endpoints
  async signup(email: string, password: string, name?: string, referralCode?: string) {
    return this.request<{ accessToken: string; refreshToken: string; user: User }>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, referralCode }),
    });
  }

  async login(email: string, password: string) {
    return this.request<{ accessToken: string; refreshToken: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async logout(logoutAll = false) {
    const result = await this.request('/api/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken: this.refreshToken, logoutAll }),
    });
    this.clearTokens();
    return result;
  }

  async getMe() {
    return this.request<{ user: User }>('/api/auth/me');
  }

  async updateProfile(data: { name?: string }) {
    return this.request<{ user: User }>('/api/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async changePassword(currentPassword: string, newPassword: string) {
    return this.request('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  // Subscription endpoints
  async getPlans() {
    return this.request<{ plans: Plan[]; tiers: TierLimits }>('/api/subscriptions/plans');
  }

  async createSubscription(tier: 'pro' | 'enterprise', isAnnual = false) {
    return this.request<{ sessionId: string; url: string }>('/api/subscriptions/create', {
      method: 'POST',
      body: JSON.stringify({ tier, isAnnual }),
    });
  }

  async getCurrentSubscription() {
    return this.request('/api/subscriptions/current');
  }

  async cancelSubscription() {
    return this.request('/api/subscriptions/cancel', { method: 'POST' });
  }

  // Usage endpoints
  async getBalance() {
    return this.request<{ credits: number; usage: number; tier: string; maxCredits: number }>(
      '/api/usage/balance'
    );
  }

  async getUsageHistory(page = 1, limit = 20) {
    return this.request(`/api/usage/history?page=${page}&limit=${limit}`);
  }

  async getUsageSummary(period = 'month') {
    return this.request(`/api/usage/summary?period=${period}`);
  }

  // Billing endpoints
  async getCreditPackages() {
    return this.request<{ packages: CreditPackage[] }>('/api/billing/packages');
  }

  async purchaseCredits(packageId: string) {
    return this.request<{ sessionId: string; url: string }>('/api/billing/purchase-credits', {
      method: 'POST',
      body: JSON.stringify({ package: packageId }),
    });
  }

  async getPurchaseHistory(page = 1, limit = 20) {
    return this.request(`/api/billing/history?page=${page}&limit=${limit}`);
  }

  // Generation endpoints
  async generateVideo(prompt: string, platform: string) {
    return this.request('/api/generate/video', {
      method: 'POST',
      body: JSON.stringify({ prompt, platform }),
    });
  }

  async generateCode(prompt: string, language?: string) {
    return this.request('/api/generate/code', {
      method: 'POST',
      body: JSON.stringify({ prompt, language }),
    });
  }

  async optimizePrompt(prompt: string) {
    return this.request('/api/generate/optimize', {
      method: 'POST',
      body: JSON.stringify({ prompt }),
    });
  }

  async createContent(topic: string, platform: string, tone?: string, length?: string) {
    return this.request('/api/generate/content', {
      method: 'POST',
      body: JSON.stringify({ topic, platform, tone, length }),
    });
  }

  async getGenerationHistory(type?: string, page = 1, limit = 20) {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (type) params.append('type', type);
    return this.request(`/api/generate/history?${params.toString()}`);
  }

  // Analytics endpoints
  async getDashboard() {
    return this.request('/api/analytics/dashboard');
  }

  async getTrends(days = 30) {
    return this.request(`/api/analytics/trends?days=${days}`);
  }

  // Referral endpoints
  async generateReferralCode() {
    return this.request<{ code: string; url: string; stats: ReferralStats }>(
      '/api/referrals/generate',
      { method: 'POST' }
    );
  }

  async trackReferral(code: string, event: 'click' | 'conversion') {
    return this.request('/api/referrals/track', {
      method: 'POST',
      body: JSON.stringify({ code, event }),
    });
  }

  async getReferralStats() {
    return this.request('/api/referrals/stats');
  }

  async requestPayout(paypalEmail: string) {
    return this.request('/api/referrals/payout', {
      method: 'POST',
      body: JSON.stringify({ paypalEmail }),
    });
  }
}

// Types
export interface User {
  id: string;
  email: string;
  name: string | null;
  tier: 'free' | 'pro' | 'enterprise';
  credits: number;
  usage: number;
  referralCode: string | null;
  referralEarnings: number;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  createdAt: string;
  _count?: {
    videos: number;
    projects: number;
  };
}

export interface Plan {
  id: string;
  tier: 'pro' | 'enterprise';
  monthly: { price: number; stripePriceId: string };
  annual: { price: number; stripePriceId: string; discount: number };
  features: TierLimits;
}

export interface TierLimits {
  maxCreditsPerMonth: number;
  maxVideos: number;
  maxProjects: number;
  rateLimit: number;
  apiAccess: boolean;
  prioritySupport: boolean;
  dedicatedSupport: boolean;
  sla: boolean;
  whiteLabel: boolean;
}

export interface CreditPackage {
  id: string;
  credits: number;
  price: number;
  pricePerCredit: string;
}

export interface ReferralStats {
  clicks: number;
  conversions: number;
  earnings: number;
}

export const api = new ApiClient(API_URL);
export default api;
