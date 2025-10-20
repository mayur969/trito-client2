import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from "axios";
import { api } from "./axiosService";
import useAuthStore from "@/store/authStore";
import * as SecureStore from "expo-secure-store";

export interface ApiError {
  message: string;
  status?: number;
  data?: any;
  code?: string;
  errors?: {
    path: string,
    message: string
  }[]
}

interface ApiResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
}

type HttpMethod = 'get' | 'post' | 'patch' | 'delete' | 'put';

const createApiError = (error: unknown): ApiError => {
  const apiError: ApiError = {
    message: "An unexpected error occurred",
    code: "UNKNOWN_ERROR"
  };

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<any>;

    if (axiosError.response) {
      // Server responded with error status
      apiError.message = axiosError.response.data?.message || axiosError.message;
      apiError.status = axiosError.response.status;
      apiError.data = axiosError.response.data;
      apiError.code = axiosError.response.data?.code || `ERROR_${axiosError.response.status}`;
      apiError.errors = axiosError.response.data?.errors;
    } else if (axiosError.request) {
      // Request made but no response received
      apiError.message = "No response received from server";
      apiError.code = "NETWORK_ERROR";
    } else {
      // Request setup failed
      apiError.message = axiosError.message;
      apiError.code = "REQUEST_SETUP_ERROR";
    }
  }

  return apiError;
};

const makeApiCall = async <T = any>(
  method: HttpMethod,
  url: string,
  data?: any,
  headers: AxiosRequestConfig["headers"] | null = null,
  params?: Record<string, any>
): Promise<ApiResponse<T>> => {
  const config: AxiosRequestConfig = {
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    params
  };

  try {
    let response: AxiosResponse<T>;

    switch (method) {
      case 'get':
        response = await api.get(url, config);
        break;
      case 'post':
        response = await api.post(url, data, config);
        break;
      case 'patch':
        response = await api.patch(url, data, config);
        break;
      case 'put':
        response = await api.put(url, data, config);
        break;
      case 'delete':
        response = await api.delete(url, data);
        break;
      default:
        throw new Error(`Unsupported HTTP method: ${method}`);
    }

    return {
      data: response.data,
      status: response.status,
      statusText: response.statusText,
    };
  } catch (error) {
    const apiError = createApiError(error);

    console.error("[API Error]:", {
      method,
      url,
      error: apiError,
      originalError: error
    });

    throw apiError;
  }
};

export const getApi = <T = any>(
  url: string,
  headers?: AxiosRequestConfig["headers"] | null,
  params?: Record<string, any>
): Promise<ApiResponse<T>> => makeApiCall('get', url, undefined, headers, params);

export const postApi = <T = any>(
  url: string,
  data: any,
  headers?: AxiosRequestConfig["headers"] | null,
  params?: Record<string, any>
): Promise<ApiResponse<T>> => makeApiCall('post', url, data, headers, params);

export const patchApi = <T = any>(
  url: string,
  data: any,
  headers?: AxiosRequestConfig["headers"] | null,
  params?: Record<string, any>
): Promise<ApiResponse<T>> => makeApiCall('patch', url, data, headers, params);

export const putApi = <T = any>(
  url: string,
  data: any,
  headers?: AxiosRequestConfig["headers"] | null,
  params?: Record<string, any>
): Promise<ApiResponse<T>> => makeApiCall('put', url, data, headers, params);

export const deleteApi = <T = any>(
  url: string,
  data: any,
  headers?: AxiosRequestConfig["headers"] | null,
  params?: Record<string, any>
): Promise<ApiResponse<T>> => makeApiCall('delete', url, data, headers, params);


export const handleApiError = (error: ApiError) => {
  const errorCode = error.code;
  switch (error.status) {
    case 400:
      if (errorCode === "VALIDATION_ERROR") {
        return error.errors?.map(e => `${e.path} - ${e.message}`).join(', ') || "Invalid input provided";
      }
      return "Please check your input and try again";
    case 401:
      if (errorCode === "INVALID_TOKEN") return "Your session has expired. Please log in again.";
      if (errorCode === "TOKEN_MISSING") return "Authentication token missing. Please log in.";
      return "Please log in to continue";
    case 403:
      return error.data?.message || "You don't have permission to perform this action";
    case 404:
      return error.data?.message || "The requested resource was not found";
    case 422:
      return error.data?.message || "Invalid input provided";
    case 429:
      return "Too many requests. Please try again later";
    case 500:
      return error.data?.message || "Something went wrong on our end. Please try again later";
    default:
      return error.message || "An unexpected error occurred";
  }
};

api.interceptors.request.use(async(config)=> {
  try {
    const token = await SecureStore.getItemAsync("access-token");

    if(token){
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch (error) {
       console.warn("Error reading token from SecureStore:", error);
  }
  return config;
}, (error) => {
  return Promise.reject(error);
})

api.interceptors.response.use(
  async (response) => {

    const newToken = 
      response.headers["x-session-token"] ||
      response.headers["x-auth-token"] ||
      response.headers["authorization"];
    
    if (newToken) {
      try {
        
        await SecureStore.setItemAsync("access-token", newToken);

        console.log("Token stored successfully");

      } catch (error) {
         console.warn("Failed to save token to SecureStore:", error);
      }
    }

    return response
  },
  async (error) => {
    const auth = useAuthStore.getState();

    // Access error properties correctly from AxiosError
    const status = error.response?.status;
    const errorCode = error.response?.data?.errorCode; // Changed from 'code' to 'errorCode'

    const shouldLogout =
      status === 401 &&
      (errorCode === "INVALID_TOKEN" ||
        errorCode === "TOKEN_MISSING" ||
        errorCode === "LOGIN_EXPIRED" ||
        errorCode === "SESSION_EXPIRED");

    if (shouldLogout) {
      auth.logout();
    }
    
    return Promise.reject(error);
  }
);