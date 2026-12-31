
import api from "./api";

// Roles that Admin can create
export type UserRole = "Manager" | "Employee";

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

// Create a Manager or Employee login account
export const createUser = async (userData: {
  username: string;
  email: string;
  role: UserRole;
}): Promise<CreatedUser> => {
  const response = await api.post("/api/users/", userData);
  return response.data;
};

// Activate or deactivate a user account
export const updateUserStatus = async (
  userId: number,
  isActive: boolean
): Promise<{ message: string }> => {
  const response = await api.patch(
    `/api/users/${userId}/status`,
    null,
    {
      params: { is_active: isActive },
    }
  );

  return response.data;
};
