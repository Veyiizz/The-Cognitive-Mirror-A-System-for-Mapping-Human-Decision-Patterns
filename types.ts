
export enum ViewType {
  CHAT = 'CHAT',
  TREE = 'TREE',
  AGENDA = 'AGENDA',
  SETTINGS = 'SETTINGS'
}

export type Gender = 'neutral' | 'feminine' | 'masculine';

export interface BiasAxis {
  certaintyOpenness: number; // -1 to 1
  riskSafety: number; // -1 to 1
  internalExternal: number; // -1 to 1
}

export interface DecisionDriver {
  surfaceReason: string;
  underlyingMotive: string;
  safetyThreshold: number;
}

export interface SwitchTrigger {
  responsibilityThreshold: number;
  stabilityFactor: number;
  opportunityQuality: number;
}

export interface PredictivePattern {
  context: string;
  predictedPath: string;
}

export interface GrowthNode {
  id: string;
  label: string;
  type: 'core' | 'branch' | 'leaf';
  parentId?: string;
  insight?: string;
  logicExpression?: string;
  completed?: boolean;
  isActive?: boolean;
  connections?: string[]; // IDs of nodes this node connects to (causal bonds)
}

export interface Task {
  id: string;
  title: string;
  description: string;
  why: string; // The "reason" behind the task
  value: string; // The "benefit" or "value" of the task
  date: string;
  completed: boolean;
  relatedNodeId?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  image?: string;
  isProactive?: boolean;
}

export interface MirrorState {
  bias: BiasAxis;
  drivers: DecisionDriver[];
  switchTriggers: SwitchTrigger;
  predictivePatterns: PredictivePattern[];
  nodes: GrowthNode[];
  tasks: Task[];
  messages: Message[];
  userName?: string;
  gender?: Gender;
  onboarded: boolean;
  hasGreeted?: boolean;
  emotionalStability: number;
  language: 'zh' | 'en';
  linkedAppsEnabled: boolean;
}
