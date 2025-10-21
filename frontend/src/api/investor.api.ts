import apiClient from './client';

export interface Investor {
  id: number;
  investorCode: string;
  investorName: string;
  investorType: 'Individual' | 'Institution' | 'Family Office' | 'Fund' | 'Corporate';
  country?: string;
  taxId?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  kycStatus: 'pending' | 'verified' | 'rejected' | 'expired';
  kycDate?: string;
  amlStatus: 'pending' | 'cleared' | 'flagged';
  amlDate?: string;
  accredited: boolean;
  riskRating?: 'low' | 'medium' | 'high';
  createdAt: string;
  updatedAt: string;
}

export interface CreateInvestorRequest {
  investorCode: string;
  investorName: string;
  investorType: Investor['investorType'];
  country?: string;
  taxId?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  accredited?: boolean;
  riskRating?: Investor['riskRating'];
}

export interface UpdateInvestorRequest extends Partial<CreateInvestorRequest> {}

export interface InvestorListResponse {
  investors: Investor[];
  total: number;
  page: number;
  pageSize: number;
}

const investorApi = {
  // 获取投资者列表
  getInvestors: async (params?: {
    page?: number;
    pageSize?: number;
    investorType?: string;
    kycStatus?: string;
    search?: string;
  }): Promise<InvestorListResponse> => {
    const response = await apiClient.get<InvestorListResponse>('/investors', { params });
    return response.data;
  },

  // 获取投资者详情
  getInvestor: async (id: number): Promise<Investor> => {
    const response = await apiClient.get<Investor>(`/investors/${id}`);
    return response.data;
  },

  // 创建投资者
  createInvestor: async (data: CreateInvestorRequest): Promise<Investor> => {
    const response = await apiClient.post<Investor>('/investors', data);
    return response.data;
  },

  // 更新投资者
  updateInvestor: async (id: number, data: UpdateInvestorRequest): Promise<Investor> => {
    const response = await apiClient.put<Investor>(`/investors/${id}`, data);
    return response.data;
  },

  // 删除投资者
  deleteInvestor: async (id: number): Promise<void> => {
    await apiClient.delete(`/investors/${id}`);
  },
};

export default investorApi;
