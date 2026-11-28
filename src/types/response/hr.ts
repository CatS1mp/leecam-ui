export interface CatalogCodeDto {
  code: string;
  value: string | null;
  displayAs: string;
  description: string | null;
  sequence: number;
}

export interface EmployeeDto {
  id: string;
  code: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  citizenId: string | null;
  primaryBranchId: string;
  branchCode: string | null;
  branchName: string | null;
  employeeStatus: string;
  status: string;
}

export interface ContractDto {
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  contractType: string;
  contractStatus: string;
  effectiveOn: string;
  expiresOn: string | null;
  note: string | null;
  status: string;
}
