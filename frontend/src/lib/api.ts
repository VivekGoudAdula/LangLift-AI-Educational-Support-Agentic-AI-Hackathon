// API service for interacting with the backend
const API_BASE_URL = 'http://localhost:8000';

// Get the authentication token
const getAuthToken = (): string | null => {
  return localStorage.getItem('access_token');
};

// Get the authorization header
const getAuthHeader = (): { [key: string]: string } => {
  const token = getAuthToken();
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

interface SimplifiedContent {
  original_text: string;
  simplified_text: string;
  language: string;
  complexity_level: string;
}

interface DocumentProcessResponse {
  original_file: string;
  simplified_content: string;
  language: string;
  complexity_level: string;
}

export class APIService {
  /**
   * Upload and process a document for simplification
   */
  static async uploadAndProcessDocument(
    file: File,
    language: string = 'English',
    complexityLevel: string = 'high_school'
  ): Promise<DocumentProcessResponse> {
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/upload/?language=${encodeURIComponent(language)}&complexity_level=${encodeURIComponent(complexityLevel)}`,
        {
          method: 'POST',
          headers: {
            ...getAuthHeader(),
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to process document');
      }

      return await response.json();
    } catch (error) {
      console.error('Error uploading document:', error);
      throw error;
    }
  }

  /**
   * Process text content for simplification
   */
  static async simplifyContent(
    content: string,
    language: string = 'English',
    context: string = 'default'
  ): Promise<string> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/process-text/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({
          content,
          language,
          complexity_level: context === 'technical' ? 'high_school' : 'elementary'
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to simplify content');
      }

      const data: SimplifiedContent = await response.json();
      return data.simplified_text;
    } catch (error) {
      console.error('Error simplifying content:', error);
      throw error;
    }
  }

  /**
   * Track analytics events
   */
  static async trackAnalytics(event: string, data: Record<string, any>): Promise<void> {
    try {
      // In a production app, you would send this to your analytics service
      console.log(`[Analytics] ${event}:`, data);
    } catch (error) {
      console.error('Error tracking analytics:', error);
      // Fail silently for analytics
    }
  }

  /**
   * Check if the backend is healthy
   */
  static async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/health`, {
        headers: {
          ...getAuthHeader(),
        },
      });
      
      if (response.status === 401) {
        // If unauthorized, try without auth header (public endpoint)
        const publicResponse = await fetch(`${API_BASE_URL}/api/health`);
        return publicResponse.ok;
      }
      
      return response.ok;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }
}