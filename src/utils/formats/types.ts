// src/utils/formats/types.ts

export interface Format {
  id: string;
  name: string;
  description?: string;
  example?: string;
  parse: (text: string) => Record<string, any[]>;
  generate: (data: Record<string, any[]>, schemas: Record<string, string[]>) => string;
}

export interface CustomFormat extends Format {
  template: string;
  accountSeparator: string;
  platformSeparator: string;
  includePlatformName: boolean;
}
