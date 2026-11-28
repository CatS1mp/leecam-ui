export interface CameraDto {
  id: string;
  code: string;
  name: string;
  branchId: string;
  branchCode: string | null;
  branchName: string | null;
  location: string | null;
  streamUrl: string | null;
  note: string | null;
  status: string;
}

export interface ActionLabelDto {
  id: string;
  code: string;
  name: string;
  description: string | null;
  status: string;
}

export interface ActionRuleDto {
  id: string;
  labelId: string;
  labelCode: string | null;
  labelName: string | null;
  branchId: string;
  branchCode: string | null;
  branchName: string | null;
  durationMinutes: number | null;
  frequencyCount: number | null;
  attentionLevel: string;
  applyMode: string;
  status: string;
}

export interface ActionDetectionDto {
  id: string;
  ruleId: string;
  cameraId: string | null;
  cameraName: string | null;
  labelId: string;
  labelName: string | null;
  branchId: string;
  branchName: string | null;
  ruleDurationMinutes: number | null;
  ruleFrequencyCount: number | null;
  ruleAttentionLevel: string | null;
  applyMode: string | null;
  observedDurationMinutes: number | null;
  observedFrequencyCount: number | null;
  status: string;
  applyToRule: boolean;
  adjustedDurationMinutes: number | null;
  adjustedFrequencyCount: number | null;
  adjustedAttentionLevel: string | null;
  confirmedOn: string | null;
  confirmedBy: string | null;
  createdOn: string | null;
}
