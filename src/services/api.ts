export interface GenerateContentRequest {
    topic: string;
    readingLevel: string;
    targetMinutes: number;
}

export interface GenerateContentResponse {
    success: boolean;
    title?: string;
    content?: string;
    error?: string;
    wordCount?: number;
    estimatedMinutes?: number;
    readingLevel?: string;
}

const BASE_URL = "https://bitart-apps.com";
const CLIENT_AUTH = "bitart-client-2025";

export class APIService {
    static async generateContent(request: GenerateContentRequest): Promise<GenerateContentResponse> {
        try {
            const response = await fetch(`${BASE_URL}/api/content/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json; charset=utf-8',
                    // Add any other required headers here
                },
                body: JSON.stringify({
                    clientAuth: CLIENT_AUTH,
                    ...request
                })
            });

            if (!response.ok) {
                if (response.status === 401) throw new Error("Unauthorized");
                if (response.status === 429) throw new Error("Rate limit exceeded");
                throw new Error(`Server error: ${response.status}`);
            }

            const data = await response.json();
            return data as GenerateContentResponse;
        } catch (error) {
            console.error("ReadFast API Error:", error);
            return {
                success: false,
                error: error instanceof Error ? error.message : "Unknown error"
            };
        }
    }
}
