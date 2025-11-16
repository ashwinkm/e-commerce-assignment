import axios, {
  AxiosInstance,
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";

function createApiClient(baseURL: string): AxiosInstance {
  const client = axios.create({
    baseURL,
    timeout: 10000,
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Request interceptor
  client.interceptors.request.use(
    (config) => {
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor with retry logic
  client.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const config = error.config as InternalAxiosRequestConfig & {
        _retry?: boolean;
        _retryCount?: number;
      };

      // Don't retry if already retried 3 times
      if (config._retryCount && config._retryCount >= 3) {
        return Promise.reject(error);
      }

      // Retry on network errors or 5xx errors
      if (
        !error.response ||
        (error.response.status >= 500 && error.response.status < 600)
      ) {
        config._retry = true;
        config._retryCount = (config._retryCount || 0) + 1;

        // Exponential backoff: 1s, 2s, 4s
        const delay = Math.pow(2, config._retryCount - 1) * 1000;

        await new Promise((resolve) => setTimeout(resolve, delay));

        return client(config);
      }

      return Promise.reject(error);
    }
  );

  return client;
}

export const orderApi = createApiClient(
  process.env.NEXT_PUBLIC_ORDER_API_URL || "http://localhost:5003"
);

export const inventoryApi = createApiClient(
  process.env.NEXT_PUBLIC_INVENTORY_API_URL || "http://localhost:5004"
);
