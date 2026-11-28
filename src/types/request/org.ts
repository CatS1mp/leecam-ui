import type { BaseListRequest } from "./base";

export type OrgListRequest = BaseListRequest;

export interface BranchSaveRequest {
  code: string;
  name: string;
  address?: string | null;
  minHeadcount: number;
  status: "ACT" | "INA";
}

export interface AccountSaveRequest {
  email?: string;
  password?: string;
  fullName: string;
  status: "ACT" | "INA";
  roleId: number;
  scopeType: "ALL" | "BRANCH";
  branchIds: number[];
}

export interface RoleUpdateRequest {
  name: string;
  description?: string | null;
  status: "ACT" | "INA";
}

export interface PermissionSaveRequest {
  items: {
    functionId: number;
    create: boolean;
    read: boolean;
    update: boolean;
    delete: boolean;
    configure: boolean;
  }[];
}
