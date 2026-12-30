
import api from "./api";

// Defines the structure of the logged-in user's information.
export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  is_active: boolean;
}

// Structure for changing a password.
export interface PasswordChangeData {
  current_password: string;
  new_password: string;
}

// Fetches the currently logged-in user's details.
export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get("/api/auth/me");

  return response.data;
};

// Sends the password change request to the backend.
export const changePassword = async (
  passwordData: PasswordChangeData
) => {
  const response = await api.post(
    "/api/auth/change-password",
    passwordData
  );

  return response.data;
};
