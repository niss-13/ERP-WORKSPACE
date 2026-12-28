
import api from "./api";

// Information about a user account
export interface UserAccount {
  id: number;
  username: string;
  email: string;
  role: string;
  is_active: boolean;
}

// Response returned when Admin creates a new user
export interface CreatedUser extends UserAccount {
  temporary_password: string;
}

// Fetch all user accounts (Admin only)
export const getUsers = async (): Promise<UserAccount[]> => {
  const response = await api.get("/api/users/");
  return response.data;
};

// Create a login account for an employee
export const createUser = async (userData: {
  username: string;
  email: string;
  role: "Employee";
}): Promise<CreatedUser> => {
  const response = await api.post("/api/users/", userData);
  return response.data;
};
