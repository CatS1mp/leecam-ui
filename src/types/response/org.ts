export interface BranchDto {
  id: string;
  code: string;
  name: string;
  address: string | null;
  minHeadcount: number;
  status: string;
}

export interface AccountDto {
  id: string;
  email: string;
  fullName: string;
  status: string;
  roleId: string | null;
  roleCode: string | null;
  roleName: string | null;
  scopeType: "ALL" | "BRANCH";
  branchIds: string[];
}

export interface RoleDto {
  id: string;
  code: string;
  name: string;
  description: string | null;
  isSystemRole: boolean;
  status: string;
}

export interface PermissionGrantDto {
  functionId: string;
  code: string;
  name: string;
  pid: string | null;
  level: number;
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
  configure: boolean;
}

export interface PermissionMatrixDto {
  role: RoleDto;
  items: PermissionGrantDto[];
}
