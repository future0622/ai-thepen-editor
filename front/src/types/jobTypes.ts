export enum JobType {
  LORA_TRAINING = "lora_training",
}

export enum JobStatus {
  START = "start",
  WAIT = "wait",
  PROGRESS = "progress",
  SUCCESS = "success",
  FAILED = "failed",
}

export interface JobOrderDBSchema {
  job_order_id: string;
  job_type?: JobType;
  status?: JobStatus;
  message?: string;
  execute_user_id?: string;
  created_at?: string;
  updated_at?: string;
  details?: Record<string, any>;
}

export interface JobStatusResponse {
  jobs: JobOrderDBSchema[];
}
