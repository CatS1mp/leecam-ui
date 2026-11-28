import type { BaseListRequest } from "./base";

export interface EmployeeListRequest extends BaseListRequest {
  employeeStatus?: string;
  branchId?: string;
}

export interface EmployeeSaveRequest {
  fullName: string;
  email?: string | null;
  phone?: string | null;
  citizenId?: string | null;
  primaryBranchId: number;
  employeeStatus: string;
  status?: "ACT" | "INA";
}

export interface ContractListRequest extends BaseListRequest {
  contractStatus?: string;
  employeeId?: number;
  expiringWithinDays?: number;
}

export interface ContractSaveRequest {
  employeeId?: number;
  contractType: string;
  contractStatus: string;
  effectiveOn: string;
  expiresOn?: string | null;
  note?: string | null;
}
