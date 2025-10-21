import apiClient from './client';

export interface Fund {
  id: number;
  fundCode: string;
  fundName: string;
  fundType: 'PE' | 'VC' | 'Real Estate' | 'Infrastructure' | 'FOF' | 'Debt';
  status: 'fundraising' | 'investing' | 'harvesting' | 'liquidated';
  currency: string;
  targetSize?: number;
  committedCapital: number;
  calledCapital: number;
  distributedCapital: number;
  nav: number;
  inceptionDate?: string;
  terminationDate?: string;
  managementFeeRate?: number;
  carryRate?: number;
  hurdleRate?: number;
  fundManagerId?: number;
  vintageYear?: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFundRequest {
  fundCode: string;
  fundName: string;
  fundType: Fund['fundType'];
  status?: Fund['status'];
  currency?: string;
  targetSize?: number;
  inceptionDate?: string;
  terminationDate?: string;
  managementFeeRate?: number;
  carryRate?: number;
  hurdleRate?: number;
  fundManagerId?: number;
  vintageYear?: number;
  description?: string;
}

export interface UpdateFundRequest extends Partial<CreateFundRequest> {}

export interface FundListResponse {
  funds: Fund[];
  total: number;
  page: number;
  pageSize: number;
}

const fundApi = {
  // 获取基金列表
  getFunds: async (params?: {
    page?: number;
    pageSize?: number;
    fundType?: string;
    status?: string;
    search?: string;
  }): Promise<FundListResponse> => {
    const response = await apiClient.get<FundListResponse>('/funds', { params });
    return response.data;
  },

  // 获取基金详情
  getFund: async (id: number): Promise<Fund> => {
    const response = await apiClient.get<Fund>(`/funds/${id}`);
    return response.data;
  },

  // 创建基金
  createFund: async (data: CreateFundRequest): Promise<Fund> => {
    const response = await apiClient.post<Fund>('/funds', data);
    return response.data;
  },

  // 更新基金
  updateFund: async (id: number, data: UpdateFundRequest): Promise<Fund> => {
    const response = await apiClient.put<Fund>(`/funds/${id}`, data);
    return response.data;
  },

  // 删除基金
  deleteFund: async (id: number): Promise<void> => {
    await apiClient.delete(`/funds/${id}`);
  },
};

export default fundApi;
