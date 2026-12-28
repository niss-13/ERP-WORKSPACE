
import api from "./api";

// Department information returned by the backend
export interface Department {
  id: number;
  name: string;
  description: string | null;
}

// Data required to create or update a department
export interface DepartmentPayload {
  name: string;
  description: string | null;
}

// Fetch all departments
export const getDepartments = async (): Promise<Department[]> => {
  const response = await api.get("/api/departments/");
  return response.data;
};

// Create a new department
export const createDepartment = async (
  departmentData: DepartmentPayload
): Promise<Department> => {
  const response = await api.post("/api/departments/", departmentData);
  return response.data;
};

// Update an existing department
export const updateDepartment = async (
  departmentId: number,
  departmentData: Partial<DepartmentPayload>
): Promise<Department> => {
  const response = await api.patch(
    `/api/departments/${departmentId}`,
    departmentData
  );
  return response.data;
};

// Delete a department
export const deleteDepartment = async (
  departmentId: number
): Promise<{ message: string }> => {
  const response = await api.delete(`/api/departments/${departmentId}`);
  return response.data;
};
