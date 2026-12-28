import api from "./api";

// Defines the structure of one activity record
export interface Activity {
  id: number;
  activity_type: string;
  description: string;
  created_at: string;
}

// Fetches recent activity from the backend
export const getRecentActivity = async (): Promise<Activity[]> => {
  const response = await api.get("/api/dashboard/activity");

  return response.data;
};