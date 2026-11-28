import type { BaseListRequest } from "./base";

export type CameraListRequest = BaseListRequest;

export interface CameraSaveRequest {
  code: string;
  name: string;
  branchId: number;
  location?: string | null;
  streamUrl?: string | null;
  note?: string | null;
  status: "ACT" | "INA";
}

export interface LabelSaveRequest {
  code: string;
  name: string;
  description?: string | null;
  status: "ACT" | "INA";
}

export interface RuleSaveRequest {
  labelId: number;
  branchId: number;
  durationMinutes?: number | null;
  frequencyCount?: number | null;
  attentionLevel: "NORMAL" | "WATCH" | "VERIFY" | "INTERVENE";
  applyMode: "IMMEDIATE" | "CONFIRM";
  status: "ACT" | "INA";
}

export interface DetectionCreateRequest {
  ruleId: number;
  cameraId?: number | null;
  observedDurationMinutes?: number | null;
  observedFrequencyCount?: number | null;
}

export interface DetectionConfirmRequest {
  applyToRule?: boolean;
  durationMinutes?: number | null;
  frequencyCount?: number | null;
  attentionLevel?: "NORMAL" | "WATCH" | "VERIFY" | "INTERVENE" | null;
}
