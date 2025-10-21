import apiClient from './client';

export interface Investment {
  id: number;
  investmentCode: string;
  companyName: string;
  fundId: number;
  fund?: any;
  status: 'pipeline' | 'committed' | 'active' | 'exited' | 'written_off';
  industry: string;
  country?: string;
  investmentDate?: string;
  exitDate?: string;
  cost: number;
  fairValue: number;
  realizedValue: number;
  ownershipPercentage?: number;
  roundType?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInvestmentRequest {
  investmentCode: string;
  companyName: string;
  fundId: number;
  status?: Investment['status'];
  industry: string;
  country?: string;
  investmentDate?: string;
  cost?: number;
  fairValue?: number;
  ownershipPercentage?: number;
  roundType?: string;
  description?: string;
}

export interface UpdateInvestmentRequest extends Partial<CreateInvestmentRequest> {}

export interface InvestmentListResponse {
  investments: Investment[];
  total: number;
  page: number;
  pageSize: number;
}

const investmentApi = {
  getInvestments: async (params?: {
    page?: number;
    pageSize?: number;
    fundId?: number;
    status?: string;
    industry?: string;
    search?: string;
  }): Promise<InvestmentListResponse> => {
    const response = await apiClient.get<InvestmentListResponse>('/investments', { params });
    return response.data;
  },

  getInvestment: async (id: number): Promise<Investment> => {
    const response = await apiClient.get<Investment>(`/investments/${id}`);
    return response.data;
  },

  createInvestment: async (data: CreateInvestmentRequest): Promise<Investment> => {
    const response = await apiClient.post<Investment>('/investments', data);
    return response.data;
  },

  updateInvestment: async (id: number, data: UpdateInvestmentRequest): Promise<Investment> => {
    const response = await apiClient.put<Investment>(`/investments/${id}`, data);
    return response.data;
  },

  deleteInvestment: async (id: number): Promise<void> => {
    await apiClient.delete(`/investments/${id}`);
  },
};

export default investmentApi;
