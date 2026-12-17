export interface ApiFieldErrors {
  [field: string]: string[];
}

export interface ApiProblemDetails {
  title: string;
  status: number;
  detail?: string;
  errors?: ApiFieldErrors;
}
