import { FeedbackReport } from "../types";

const FEEDBACK_STORAGE_KEY = "saferoute_user_feedback";

export const FeedbackStore = {
  getReports(): FeedbackReport[] {
    try {
      const data = localStorage.getItem(FEEDBACK_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      localStorage.removeItem(FEEDBACK_STORAGE_KEY);
      return [];
    }
  },

  addReport(report: FeedbackReport) {
    const reports = FeedbackStore.getReports();
    reports.push(report);
    localStorage.setItem(
      FEEDBACK_STORAGE_KEY,
      JSON.stringify(reports)
    );
  },
};
