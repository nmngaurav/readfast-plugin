export class AuthService {
    private static STORAGE_KEY = 'readfast_auth';

    static async isPremium(): Promise<boolean> {
        const data = await chrome.storage.local.get(this.STORAGE_KEY);
        return (data[this.STORAGE_KEY] as { isPremium?: boolean })?.isPremium || false;
    }

    static async setPremium(status: boolean): Promise<void> {
        await chrome.storage.local.set({ [this.STORAGE_KEY]: { isPremium: status } });
    }

    static async getLimit(type: 'wpm' | 'ai_daily'): Promise<number> {
        const isPremium = await this.isPremium();
        if (isPremium) return Infinity;

        if (type === 'wpm') return 300;
        if (type === 'ai_daily') return 1;

        return 0;
    }
}
