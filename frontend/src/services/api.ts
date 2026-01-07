import { Workflow, WorkflowNode, WorkflowEdge } from '../types/workflow';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  details?: any;
}

export interface CreateWorkflowRequest {
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || 'Request failed',
          message: data.message,
          details: data.details,
        };
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      return {
        success: false,
        error: 'Network error',
        message: 'Failed to connect to the server',
      };
    }
  }

  async createWorkflow(workflow: CreateWorkflowRequest): Promise<ApiResponse<Workflow>> {
    return this.request<Workflow>('/workflows', {
      method: 'POST',
      body: JSON.stringify(workflow),
    });
  }

  async getWorkflows(): Promise<ApiResponse<Workflow[]>> {
    return this.request<Workflow[]>('/workflows');
  }

  async getWorkflow(id: string): Promise<ApiResponse<Workflow>> {
    return this.request<Workflow>(`/workflows/${id}`);
  }

  async updateWorkflow(
    id: string,
    updates: Partial<CreateWorkflowRequest>
  ): Promise<ApiResponse<Workflow>> {
    return this.request<Workflow>(`/workflows/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteWorkflow(id: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/workflows/${id}`, {
      method: 'DELETE',
    });
  }

  async healthCheck(): Promise<ApiResponse<{ status: string; timestamp: string; uptime: number }>> {
    return this.request<{ status: string; timestamp: string; uptime: number }>('/health');
  }
}

export const apiService = new ApiService();