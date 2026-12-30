
import api from "./api";

// Employee information returned by the backend
export interface Employee {
  id: number;
  employee_code: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  designation: string | null;
  joining_date: string | null;
  salary: string | null;
  employment_status: string;
  user_id: number | null;
  department_id: number | null;
}

// Fields an employee can update from their own dashboard
export interface EmployeeSelfUpdate {
  first_name?: string;
  last_name?: string;
  email?: string | null;
  phone?: string | null;
}

// Fetch all employees
export const getEmployees = async (): Promise<Employee[]> => {
  const response = await api.get("/api/employees/");
  return response.data;
};

// Create a new employee record
export const createEmployee = async (employeeData: object) => {
  const response = await api.post("/api/employees/", employeeData);
  return response.data;
};

// Update employee information (Admin / Manager)
export const updateEmployee = async (
  employeeId: number,
  employeeData: object
) => {
  const response = await api.patch(
    `/api/employees/${employeeId}`,
    employeeData
  );

  return response.data;
};

// Change employee active/inactive status
export const updateEmployeeStatus = async (
  employeeId: number,
  status: string
) => {
  const response = await api.patch(
    `/api/employees/${employeeId}/status`,
    null,
    {
      params: { employment_status: status },
    }
  );

  return response.data;
};

// Employee profile with department information
export interface EmployeeProfile extends Employee {
  department: {
    id: number;
    name: string;
    description: string | null;
  } | null;
}

// Fetch the profile of the currently logged-in employee
export const getMyEmployeeProfile = async (): Promise<EmployeeProfile> => {
  const response = await api.get("/api/employees/me");
  return response.data;
};

// Update the profile of the currently logged-in employee
export const updateMyEmployeeProfile = async (
  employeeData: EmployeeSelfUpdate
): Promise<EmployeeProfile> => {
  const response = await api.patch(
    "/api/employees/me",
    employeeData
  );

  return response.data;
};
