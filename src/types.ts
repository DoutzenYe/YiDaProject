export interface CorePainPoint {
  text: string;
}

export interface YidaField {
  name: string;
  type: string;
  isRequired: boolean;
  description: string;
}

export interface YidaForm {
  title: string;
  description: string;
  fields: YidaField[];
}

export interface YidaWorkflowNode {
  nodeName: string;
  nodeType: string; // e.g. 发起人, 审批人, 条件分支, 抄送人, 结束
  assignee: string;
  conditionRule: string;
}

export interface YidaChart {
  chartTitle: string;
  chartType: string; // e.g. 柱状图, 饼图, 指标看板, 列表
  dimension: string;
  measure: string;
  purpose: string;
}

export interface YidaDashboard {
  title: string;
  charts: YidaChart[];
}

export interface DatabaseTable {
  tableName: string;
  primaryKey: string;
  foreignKeys: string;
}

export interface DatabaseIntegration {
  tables: DatabaseTable[];
  connectors: string[];
}

export interface PmTactic {
  phase: string;
  action: string;
  userQuestion: string;
}

export interface BlueprintData {
  analysis: {
    corePainPoints: string[];
    domainBoundary: string;
    targetUsers: string[];
    yidaValue: string;
  };
  yidaForm: YidaForm;
  yidaWorkflow: YidaWorkflowNode[];
  yidaDashboard: YidaDashboard;
  databaseIntegration: DatabaseIntegration;
  pmTactics: PmTactic[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  coachingTip?: string;
  timestamp: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  category: string;
  rawRequirement: string;
  summary: string;
}
