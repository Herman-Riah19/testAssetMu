"use client"
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"

export function useApiService() {
    const hello = async () => {
        const res = await fetch(`${API_URL}/api/hello`);
        return res.json();
    }

    return {
        hello
    }
}