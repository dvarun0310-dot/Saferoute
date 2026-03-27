import { LocationPoint, Route, FeedbackReport } from "../types";
import { searchLocations } from "./routingService";

/**
 * SafeRoute API Client
 * Central communication layer between frontend and backend.
 */
class ApiClient {
  private baseUrl = "http://localhost:4000/api";
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
  }

  private buildHeaders() {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    return headers;
  }

  /**
   * Fetch routes from backend SafeRoute engine.
   */
  async getRoutes(
    start: [number, number],
    end: [number, number]
  ): Promise<Route[]> {
    try {
      const res = await fetch(`${this.baseUrl}/routes`, {
        method: "POST",
        headers: this.buildHeaders(),
        body: JSON.stringify({ start, end }),
      });

      if (!res.ok) throw new Error("Backend route fetch failed");

      return await res.json();
    } catch (err) {
      console.error("Backend unavailable:", err);

      // emergency fallback only
      throw new Error(
        "Routing service unavailable. Please try again later."
      );
    }
  }

  /**
   * Submit safety feedback.
   */
  async submitFeedback(report: FeedbackReport): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/feedback`, {
        method: "POST",
        headers: this.buildHeaders(),
        body: JSON.stringify(report),
      });

      return res.ok;
    } catch (err) {
      console.error("Feedback submission failed:", err);
      return false;
    }
  }

  /**
   * Location search (OSM Nominatim)
   */
  async search(
    query: string,
    lat?: number,
    lon?: number
  ): Promise<LocationPoint[]> {
    return searchLocations(query, lat, lon);
  }
}

export const api = new ApiClient();
