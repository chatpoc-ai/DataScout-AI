export interface ExtractedItem {
  value: number;
  originalString: string;
  context: string;
  isDuplicate: boolean;
}

export interface ExtractionResult {
  extractedData: ExtractedItem[];
  summary: string;
  sourceUrl: string;
  timestamp: string;
}

export enum AppState {
  IDLE = 'IDLE',
  FETCHING = 'FETCHING',
  PROCESSING = 'PROCESSING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface Stats {
  totalItems: number;
  duplicateCount: number;
  uniqueCount: number;
}