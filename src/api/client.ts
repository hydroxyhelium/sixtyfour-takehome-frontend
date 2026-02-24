import axios from 'axios';
import type {
    FileUploadResponse,
    WorkflowCreate,
    WorkflowResponse,
    RunStartResponse,
    RunResponse,
    RunResultResponse
} from './types';

const API_BASE_URL = 'http://localhost:8000';

const client = axios.create({
    baseURL: API_BASE_URL,
});

export const api = {
    // File Upload
    uploadFile: async (file: File): Promise<FileUploadResponse> => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await client.post('/api/files/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // Workflows
    createWorkflow: async (data: WorkflowCreate): Promise<WorkflowResponse> => {
        const response = await client.post('/api/workflows', data);
        return response.data;
    },

    // Runs
    startRun: async (workflowId: string): Promise<RunStartResponse> => {
        const response = await client.post(`/api/workflows/${workflowId}/run`);
        return response.data;
    },

    getRunStatus: async (runId: string): Promise<RunResponse> => {
        const response = await client.get(`/api/runs/${runId}`);
        return response.data;
    },

    getRunResults: async (runId: string): Promise<RunResultResponse> => {
        const response = await client.get(`/api/runs/${runId}/result`);
        return response.data;
    }
};
