import api from "./api";

// Defines the structure of the logged-in user's information
export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  is_active: boolean;
}

// Fetches the currently logged-in user's details
export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get("/api/auth/me");

  return response.data;
};