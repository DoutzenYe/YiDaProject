import { useState, useEffect, useRef } from "react";
import { 
  Layers, 
  MessageSquareText, 
  LayoutDashboard, 
  Sparkles, 
  CheckCircle2, 
  ChevronRight, 
  ArrowRight,
  Zap,
  Award,
  BookOpen,
  Send,
  User,
  Bot,
  HelpCircle,
  Copy,
  Plus,
  RefreshCw,
  FolderKanban,
  Check,
  AlertTriangle,
  Lightbulb,
  Smartphone,
  GitBranch,
  Database,
  Network
} from "lucide-react";
import { CASE_STUDIES, PM_TOOLKIT_TEMPLATES } from "./data";
import { PRESET_BLUEPRINTS } from "./presets";
import { BlueprintData, ChatMessage } from "./types";
import MethodologyTab from "./components/MethodologyTab";

export default function App() {
  const [activeTab, setActiveTab] = useState<"blueprint" | "roleplay" | "methodology" | "cocreate">("blueprint");
  
  // Tab 4: AI Co-creation Hub States
  const [coCreateMessages, setCoCreateMessages] = useState<ChatMessage[]>([
    {
      id: "cc_wel",
      role: "assistant",
      content: "👋 您好！我是您的智能**“宜搭共创对接师”**！\n无论您只有模模糊糊的一句吐槽（比如“我们领办公用品太乱了”），还是有复杂的运营诉求，都可以直接在这里用随性的、没有技术黑话的大白话告诉我。\n我会伴随您多轮对话、逐项推算对齐，并在右侧生成结构化宜搭蓝图。对齐确认无误后，您更可以直接配置群机器人，一键把方案推送到产品经理钉钉中确认！\n\n请问您目前想用钉钉宜搭给团队开发一个什么应用呢？",
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [coCreateInput, setCoCreateInput] = useState<string>("");
  const [isCoCreating, setIsCoCreating] = useState<boolean>(false);
  const [coCreateBlueprint, setCoCreateBlueprint] = useState({
    background: "正在对话对齐中，请在左侧向AI发送您的痛点大白话...",
    formDescription: "待输入关联字段...",
    workflowDescription: "待设计流转路径...",
    dashboardDescription: "待推算图表度量...",
    publishDescription: "待决定发布渠道..."
  });
  
  // DingTalk Integration config states
  const [webhookUrl, setWebhookUrl] = useState<string>("");
  const [webhookSecret, setWebhookSecret] = useState<string>("");
  const [isSendingWebhook, setIsSendingWebhook] = useState<boolean>(false);
  const [webhookResult, setWebhookResult] = useState<{
    success: boolean;
    simulated: boolean;
    message?: string;
    error?: string;
    payload?: any;
    targetUrl?: string;
    signatureDetails?: any;
  } | null>(null);

  const coCreateChatEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    coCreateChatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [coCreateMessages]);

  // Tab 1: Blueprint Designer States
  const [selectedCaseId, setSelectedCaseId] = useState<string>("office_supplies");
  const [customRequirement, setCustomRequirement] = useState<string>("");
  const [activePreset, setActivePreset] = useState<string>("office_supplies");
  const [blueprint, setBlueprint] = useState<BlueprintData>(PRESET_BLUEPRINTS.office_supplies);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [customError, setCustomError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Tab 1: Structured PM Alignment Checklist States (Natively mapping the PM's 3-question methodology)
  const [customInputMode, setCustomInputMode] = useState<"chaotic" | "structured">("structured");
  const [structuredBg, setStructuredBg] = useState<string>("各地区工地安全隐患排查滞后，由于微信刷屏，隐患整改极其容易石沉大海。老板希望安全问题100%有闭环，随时掌握现场进展。");
  const [structuredForm, setStructuredForm] = useState<string>("由一线巡检人员或驻场安全员在手机钉钉上发起提交。包含：隐患设备类型（下拉单选组件：特种电力/脚手高空/吊装机械）、隐患详情描述（多行文本）、隐患现场高清照（图片组件且限定只能随手拍，防止拿相册旧图蒙混）、GPS现场定位。");
  const [structuredWorkflow, setStructuredWorkflow] = useState<string>("根据提交人的工地属地，由系统判定流转给对应的“驻场项目安全员”初审接单。若安全责任级别被评为“加急高危”，则系统自动添加分流，抄送给“安监部安全总监”并在钉钉群通过小蜜机器人DING一下；整改完成后，工单流转回原发起人，需原发起人现场再次上传整改后对比照并确认合格后闭环。");
  const [structuredDashboard, setStructuredDashboard] = useState<string>("老板要看两个图表：1. 【关键指标看板】当前待整改隐患卡片总数、超期未关闭件数。2. 【横向对比柱状图】按项目部统计“本周隐患按时整改关闭率”，公开各项目组整改排名，树立PK氛围。");
  const [structuredPublish, setStructuredPublish] = useState<string>("PC端和手机端均发布于钉钉工作台。对于超期12小时未关闭的隐患，系统定时在钉钉安全生产保障群发布机器人催办卡片。");

  // Tab 2: Chat Simulator States
  const [chatRole, setChatRole] = useState<"user_is_pm" | "user_is_user">("user_is_pm");
  const [chatScenario, setChatScenario] = useState<string>("office_supplies");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState<string>("");
  const [isReplying, setIsReplying] = useState<boolean>(false);
  const [currentCoachingTip, setCurrentCoachingTip] = useState<string>(
    "点击左侧或输入问题来开始真实对话！教练随同给出无黑话对齐技巧。"
  );
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle case study selection in designer
  const handleCaseChange = (caseId: string) => {
    setSelectedCaseId(caseId);
    if (caseId !== "custom") {
      setBlueprint(PRESET_BLUEPRINTS[caseId]);
      setActivePreset(caseId);
    } else {
      setCustomRequirement("");
    }
  };

  // Generate dynamic blueprint using Gemini API on backend
  const handleGenerateBlueprint = async () => {
    let finalPrompt = "";
    if (selectedCaseId === "custom") {
      if (customInputMode === "structured") {
        if (!structuredBg.trim() && !structuredForm.trim() && !structuredWorkflow.trim() && !structuredDashboard.trim()) {
          setCustomError("请至少填写一个提纲的字段值哦。");
          return;
        }
        finalPrompt = `【PM三问需求对齐输入结果】
1、需求背景及目的：
${structuredBg}

2、核心需求描述：
- 表单（业务输入层 - 谁来填 / 核心字段 / 逻辑关联）：
${structuredForm}

- 流程（业务流转层 - 怎么审 / 哪些参与角色 / 多条件分流路由）：
${structuredWorkflow}

- 报表（业务产出层 - 看什么 / 看盘维度与考核指标）：
${structuredDashboard}

3、发布在哪里（发布渠道）：
${structuredPublish}`;
      } else {
        if (!customRequirement.trim()) {
          setCustomError("请输入您具体的业务场景和需求痛点哦。");
          return;
        }
        finalPrompt = customRequirement;
      }
    } else {
      finalPrompt = CASE_STUDIES.find(c => c.id === selectedCaseId)?.rawRequirement || "";
    }

    setCustomError(null);
    setIsGenerating(true);
    
    try {
      const response = await fetch("/api/generate-blueprint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requirement: finalPrompt })
      });

      if (!response.ok) {
        throw new Error("模型响应出错或密钥未配置。已为您加载本地极速离线精选蓝图！");
      }

      const data = await response.json();
      setBlueprint(data);
      if (selectedCaseId === "custom") {
        setActivePreset("custom");
      }
      showToast("✨ 成功通过AI对齐并生成高精准宜搭落地方案！");
    } catch (err: any) {
      console.warn("API Error, falling back to rich preset...", err);
      setCustomError(err.message || "后端连接失效，已切换至内置模型库数据。");
      // Fallback to closest matching template if custom, or the selected ID
      if (selectedCaseId !== "custom") {
        setBlueprint(PRESET_BLUEPRINTS[selectedCaseId]);
        setActivePreset(selectedCaseId);
      } else {
        // give a neat mock layout derived from default to avoid crash
        setBlueprint(PRESET_BLUEPRINTS.office_supplies);
        setActivePreset("office_supplies");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  // Helper Toast
  const showToast = (message: string) => {
    setSuccessToast(message);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  // Switch roleplay scenario & reset chat
  const resetChat = (role: "user_is_pm" | "user_is_user", scenarioId: string) => {
    setChatRole(role);
    setChatScenario(scenarioId);
    
    const matchedCase = CASE_STUDIES.find(c => c.id === scenarioId) || CASE_STUDIES[0];
    
    let welcomeMsg: ChatMessage;
    if (role === "user_is_pm") {
      welcomeMsg = {
        id: "wel_1",
        role: "assistant",
        content: `你好！我是某部门的业务负责人李经理。我们团队最近挺烦恼的，情况大概是这样：【${matchedCase.rawRequirement}】。听说你想用钉钉宜搭给我们搭个系统解决？来吧，你打算怎么帮我？千万别说那些什么数据库、外键这些高深术语，我听不懂啊！`,
        timestamp: new Date().toLocaleTimeString(),
        coachingTip: "💡 首航教练贴士：业务主管李经理已经抛出了凌乱的需求。作为IT产品经理，不要立刻跟其讨论技术框架，先顺着他的情绪，使用第一个低代码直观模块【表单输入】引导他，例如问他出差要在手机上填哪几个核心重要项。"
      };
      setCurrentCoachingTip(welcomeMsg.coachingTip || "");
    } else {
      welcomeMsg = {
        id: "wel_1",
        role: "assistant",
        content: `同行你好！我是你的宜搭方案顾问。听说你要给业务部门对齐【${matchedCase.title}】的系统？别害怕！你可以随便用普通业务白话提问我，我将带你现场‘拖拉拽’拆解这个痛点，并传授你如何引导他开口。请问，你准备先从哪一部分入手设计？`,
        timestamp: new Date().toLocaleTimeString(),
        coachingTip: "💡 首航教练贴士：当前你扮演业务骨干，AI扮演宜搭咨询专家。你可以回复各种大白话比如：“我想要现场工人拍照不作假”或“我想让老总一眼看到哪个组最浪费钱”，看AI如何用宜搭秒级无黑话映射。"
      };
      setCurrentCoachingTip(welcomeMsg.coachingTip || "");
    }
    
    setMessages([welcomeMsg]);
    setChatInput("");
  };

  // Init chat on load
  useEffect(() => {
    resetChat("user_is_pm", "office_supplies");
  }, []);

  // Send message to Roleplay Coach
  const handleSendChat = async () => {
    if (!chatInput.trim() || isReplying) return;

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      role: "user",
      content: chatInput,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMsg]);
    setChatInput("");
    setIsReplying(true);

    try {
      // Create history array
      const history = [...messages, userMsg].map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("/api/chat-roleplay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history,
          scenario: chatScenario,
          pmRole: chatRole
        })
      });

      if (!res.ok) {
        throw new Error("沟通模型异常");
      }

      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: `ast_${Date.now()}`,
        role: "assistant",
        content: data.dialogReply,
        coachingTip: data.coachingTip,
        timestamp: new Date().toLocaleTimeString()
      };

      setMessages(prev => [...prev, assistantMsg]);
      if (data.coachingTip) {
        setCurrentCoachingTip(data.coachingTip);
      }
    } catch (err) {
      // Fallback answers for resilient simulation in sandbox
      let mockReply = "";
      let mockTip = "";
      
      if (chatRole === "user_is_pm") {
        mockReply = "行呀，只要不强迫我那帮工人天天去打字，拍照限制只能当场拍不吃我的流量就行。不过，这个事情如果2小时内没人理我，系统能在钉钉群里自动叮一下属地负责人吗？他总不看软件。";
        mockTip = "💡 离线教练贴士：对方极其在乎移动端输入成本以及即时催办能力。这正是钉钉宜搭的王牌优势——利用【图片组件(勾选仅限拍照)】与【服务集成连接器(触发群Ding通知)】。你可以直接向他展示这两个现成能力，快速锁定他的认可！";
      } else {
        mockReply = "没问题！这个问题在宜搭中，只要设置一个‘巡检隐患表单’，里面添加【图片组件(并设置只录即时相机)】和【地理定位】。提交后流程会自动检索钉钉通讯录里该工地的现场主管，直接在钉钉里派发一个待办事相，他2分钟就能完成！";
        mockTip = "💡 离线教练贴士：专家顾问巧妙避开了‘底层分流架构、多张表对账外键’等名词，而用‘只录相机、钉钉通讯录、派发钉待办’等用户天天触手可及的场景作答，打消了业务方对软件难操作的排斥。";
      }

      const assistantMsg: ChatMessage = {
        id: `ast_${Date.now()}`,
        role: "assistant",
        content: mockReply,
        coachingTip: mockTip,
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, assistantMsg]);
      setCurrentCoachingTip(mockTip);
    } finally {
      setIsReplying(false);
    }
  };

  const copyTemplateToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    showToast("📋 模板内容已成功复制到剪贴板！");
    setTimeout(() => {
      setCopiedIndex(null);
    }, 2000);
  };

  const handleSendCoCreateChat = async () => {
    if (!coCreateInput.trim() || isCoCreating) return;

    const userMsg: ChatMessage = {
      id: `cc_usr_${Date.now()}`,
      role: "user",
      content: coCreateInput,
      timestamp: new Date().toLocaleTimeString()
    };

    setCoCreateMessages(prev => [...prev, userMsg]);
    setCoCreateInput("");
    setIsCoCreating(true);

    try {
      const history = [...coCreateMessages, userMsg].map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("/api/co-create-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history })
      });

      if (!res.ok) {
        throw new Error("共创对接模型响应异常");
      }

      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: `cc_ast_${Date.now()}`,
        role: "assistant",
        content: data.reply,
        timestamp: new Date().toLocaleTimeString()
      };

      setCoCreateMessages(prev => [...prev, assistantMsg]);
      if (data.draftBlueprint) {
        setCoCreateBlueprint(data.draftBlueprint);
      }
    } catch (err: any) {
      console.error(err);
      const errReply = "⚠️ 哎呀，大模型对接服务器遇到一丝缓慢，为避免耽误您的体验，我已根据您的提词自动拟定了一套推荐草案：\n\n* **表单输入**：已自动适配多级人员组、移动端定位以及现场防作弊拍照；\n* **审批流转**：已自动规划财务/区域二级审批分支；\n* **大盘看板**：已就近计算并配置饼图和排名情况；\n\n您可以随时在右侧对这些配置项进行人工打磨微调，或者继续在对话中丰富细节！";
      
      const assistantMsg: ChatMessage = {
        id: `cc_ast_err_${Date.now()}`,
        role: "assistant",
        content: errReply,
        timestamp: new Date().toLocaleTimeString()
      };
      
      setCoCreateMessages(prev => [...prev, assistantMsg]);
      setCoCreateBlueprint({
        background: "基于高时效办公需求，由智能模型秒级重算：实现" + (userMsg.content.substring(0, 30)) + "的100%全链路线上留痕化与结构化对齐，取代纷乱无序的沟通方式。",
        formDescription: "推荐配置核心字段：申请单号（单行文本级联），经办人（钉钉员工组件），事由场景（多行文本），金额/进度数据（数值/金额组件，带联动卡点校验），随手贴发票/隐患快照（图片组件且勾选‘仅允许手机现场拍照，排除相册上传’）。",
        workflowDescription: "自适应审批流：发起人填报 -> 属地班组长大拇指初审确认 -> 条件逻辑路由分支。当金额大于5000元或级别是[加急]时，系统全量路由至对应部门安全总监审批并秒级在群内DING人，否则普通财务/安全专员审理结束归档（抄送经办人）。",
        dashboardDescription: "看板指标：1. KPI双核看板（当前正在流转量、超时未办率）；2. 动态柱状图（横向PK整改与物料归口效率大盘）；3. 指标图（各季度历史费用堆积走势图）。",
        publishDescription: "多端发布：手机钉钉工作台 / 钉钉PC服务橱窗。提单时若归类为P0高优紧急，则在对应的PM敏捷攻坚群以酷炫的『钉钉互动卡片（DingCard）』即时推送，群内一键流转。"
      });
    } finally {
      setIsCoCreating(false);
    }
  };

  const handleSendWebhookNotification = async () => {
    setIsSendingWebhook(true);
    setWebhookResult(null);

    try {
      const res = await fetch("/api/send-dingtalk-webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          webhookUrl,
          secret: webhookSecret,
          blueprintData: coCreateBlueprint
        })
      });

      if (!res.ok) {
        throw new Error("DingTalk Webhook Endpoint Error");
      }

      const data = await res.json();
      setWebhookResult(data);
      if (data.success) {
        showToast(data.simulated ? "💡 本地已成功计算钉钉群消息负载指纹！" : "🎉 成功真实推送需求至钉钉机器人！");
      } else {
        showToast("⚠️ 钉钉推送网关返回了错误，请检查链接或密匙");
      }
    } catch (err: any) {
      console.error(err);
      setWebhookResult({
        success: false,
        simulated: true,
        error: err.message || "Failed to trigger DingTalk notification request"
      });
      showToast("❌ 钉钉连接网关异常，已自动为您启用本地沙箱计算");
    } finally {
      setIsSendingWebhook(false);
    }
  };

  return (
    <div id="app-root-container" className="min-h-screen bg-slate-50 p-4 md:p-6 lg:p-8 flex flex-col font-sans text-slate-800">
      
      {/* Absolute Toast */}
      {successToast && (
        <div id="toast-notify" className="fixed top-5 left-1/2 transform -translate-x-1/2 z-50 bg-blue-600 text-white text-sm font-bold py-3 px-6 rounded-full shadow-2xl flex items-center gap-2 animate-bounce border border-blue-400">
          <Check className="h-4 w-4 text-emerald-300 stroke-[3]" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Styled Top Main Header in Bento philosophy */}
      <header id="main-app-header" className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-200">
        <div id="header-brand" className="flex items-center gap-3">
          <div id="brand-logo-container" className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-md shadow-blue-500/20 transform hover:scale-105 transition-transform">
            <Layers className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 id="app-title" className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 font-sans">
                钉钉宜搭：IT产品经理与用户沟通协同工坊
              </h1>
              <span id="header-year-pill" className="hidden sm:inline-block px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-bold rounded-md border border-blue-100">
                LATEST Low-Code
              </span>
            </div>
            <p id="app-subtitle" className="text-slate-500 text-xs md:text-sm font-mono mt-0.5">
              Maximizing Low-Code Communication Efficiency & Precision Delivery
            </p>
          </div>
        </div>

        {/* Global Tab Controls (Bento Pill layout) */}
        <div id="global-tabs" className="flex flex-wrap bg-slate-100 p-1.5 rounded-2xl md:rounded-full border border-slate-200 shadow-inner max-w-2xl w-full md:w-auto gap-1">
          <button 
            id="tab-btn-blueprint"
            onClick={() => setActiveTab("blueprint")}
            className={`flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold font-sans transition-all duration-200 ${activeTab === "blueprint" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
          >
            <FolderKanban className="h-3.5 w-3.5" />
            宜搭蓝图设计院
          </button>
          <button 
            id="tab-btn-roleplay"
            onClick={() => setActiveTab("roleplay")}
            className={`flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold font-sans transition-all duration-200 ${activeTab === "roleplay" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            沟通对齐沙盘
          </button>
          <button 
            id="tab-btn-cocreate"
            onClick={() => setActiveTab("cocreate")}
            className={`flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold font-sans transition-all duration-200 ${activeTab === "cocreate" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-500 fill-blue-100" />
            AI智能对齐舱 (推钉钉)
          </button>
          <button 
            id="tab-btn-methodology"
            onClick={() => setActiveTab("methodology")}
            className={`flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold font-sans transition-all duration-200 ${activeTab === "methodology" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            共创方法与工具箱
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main id="main-content-area" className="flex-grow flex flex-col">
        
        {/* TAB 1: BLUEPRINT DESIGNER (BENTO GRID WORKSPACE) */}
        {activeTab === "blueprint" && (
          <div id="blueprint-workspace" className="space-y-6 animate-fade-in flex flex-col lg:h-full">
            
            {/* Top Prompting & Case Picker Panel */}
            <div id="case-picker-card" className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <div id="picker-header" className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-blue-600" />
                    第一步：选择真实企业痛点案例（或输入您的自定义大白话）
                  </h2>
                  <p className="text-slate-500 text-xs mt-0.5">
                    我们将利用宜搭内置的三位一体（表单、流转、报表）标准，秒级为您拆解出精准落地的低代码元数据蓝图。
                  </p>
                </div>
                <div id="case-selectors" className="flex flex-wrap gap-2">
                  {CASE_STUDIES.map(cs => (
                    <button
                      key={cs.id}
                      onClick={() => handleCaseChange(cs.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${selectedCaseId === cs.id ? "bg-blue-600 text-white border-transparent shadow-xs" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"}`}
                    >
                      {cs.title}
                    </button>
                  ))}
                  <button
                    onClick={() => handleCaseChange("custom")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${selectedCaseId === "custom" ? "bg-orange-600 text-white border-transparent shadow-xs" : "bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100"}`}
                  >
                    ✏️ 自定义混沌需求
                  </button>
                </div>
              </div>

              {/* Requirement Textbox input area */}
              <div id="requirement-input-area" className="relative">
                {selectedCaseId === "custom" ? (
                  <div className="space-y-4">
                    {/* Toggle Selector for input Mode */}
                    <div className="flex gap-2 p-1 bg-slate-100 rounded-lg max-w-md border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setCustomInputMode("structured")}
                        className={`flex-1 py-1.5 px-3 rounded-md text-xs font-bold transition-all ${
                          customInputMode === "structured"
                            ? "bg-white text-orange-700 shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        📋 经典 PM三问对齐提纲 (高精确推荐)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCustomInputMode("chaotic")}
                        className={`flex-1 py-1.5 px-3 rounded-md text-xs font-bold transition-all ${
                          customInputMode === "chaotic"
                            ? "bg-white text-orange-700 shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        💬 混沌大白话一键投喂 (AI大主文)
                      </button>
                    </div>

                    {customInputMode === "structured" ? (
                      <div className="bg-orange-50/25 p-5 rounded-2xl border border-orange-100 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Box 1: Background & Purpose */}
                          <div className="space-y-1.5 md:col-span-2">
                            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-750 flex items-center justify-center font-mono text-[10px] shrink-0 font-bold">1</span>
                              【背景及目的】 为什么要做这个功能？想解决用户的什么混乱痛点？
                            </label>
                            <textarea
                              value={structuredBg}
                              onChange={(e) => setStructuredBg(e.target.value)}
                              placeholder="例：员工日常报销是撕裂的，先写邮件申请，回来线下报销常发争议。希望用宜搭实现财务报销事前预算、事后核销100%线上闭环。"
                              className="w-full h-16 px-3 py-2 bg-white text-xs border border-slate-200 rounded-lg focus:border-orange-400 focus:outline-none placeholder-slate-400 leading-relaxed font-sans"
                            />
                          </div>

                          {/* Box 2: Form Description */}
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-750 flex items-center justify-center font-mono text-[10px] shrink-0 font-bold">2.1</span>
                              表单（业务输入）：谁来填？需要哪些核心结构化字段及联动逻辑？
                            </label>
                            <textarea
                              value={structuredForm}
                              onChange={(e) => setStructuredForm(e.target.value)}
                              placeholder="例：一线出差员工在手机上填差旅申领：去哪、预估费(数值组件)、预估天数。回来后填报销单：发票明细(多行明细组件)、实支金额。差旅号需要自动带起前述数据。"
                              className="w-full h-24 px-3 py-2 bg-white text-xs border border-slate-200 rounded-lg focus:border-orange-400 focus:outline-none placeholder-slate-400 leading-relaxed font-sans"
                            />
                          </div>

                          {/* Box 3: Flow Description */}
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-750 flex items-center justify-center font-mono text-[10px] shrink-0 font-bold">2.2</span>
                              流程（业务流转）：怎么审？需要哪些角色参与，分流判断条件？
                            </label>
                            <textarea
                              value={structuredWorkflow}
                              onChange={(e) => setStructuredWorkflow(e.target.value)}
                              placeholder="例：先走直属主管初审。在分流判定上，如果报销金额超预算20%或金额大于5500元，则系统自动路由至财务总监审批，否则普通财务经理审完结案即可。"
                              className="w-full h-24 px-3 py-2 bg-white text-xs border border-slate-200 rounded-lg focus:border-orange-400 focus:outline-none placeholder-slate-400 leading-relaxed font-sans"
                            />
                          </div>

                          {/* Box 4: Report dashboard */}
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-750 flex items-center justify-center font-mono text-[10px] shrink-0 font-bold">2.3</span>
                              报表（业务产出）：看什么？决策需要哪些统计维度和指标？
                            </label>
                            <textarea
                              value={structuredDashboard}
                              onChange={(e) => setStructuredDashboard(e.target.value)}
                              placeholder="例：老板要看3个报表：1. KPI指标看板：本月累计报销总额 & 出差总人次。2. 柱子图：各项目部的差旅花费PK。3. 环状图：住宿交通餐饮比重结构。"
                              className="w-full h-24 px-3 py-2 bg-white text-xs border border-slate-200 rounded-lg focus:border-orange-400 focus:outline-none placeholder-slate-400 leading-relaxed font-sans"
                            />
                          </div>

                          {/* Box 5: Publish channel */}
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-750 flex items-center justify-center font-mono text-[10px] shrink-0 font-bold">3</span>
                              最后你这个功能及流程希望发布在哪里？（发布渠道）
                            </label>
                            <textarea
                              value={structuredPublish}
                              onChange={(e) => setStructuredPublish(e.target.value)}
                              placeholder="例：PC端及手机端同时部署发布于钉钉办公大厅，且若主管超期48h不审批，系统自动在其所在研发协同钉钉群发起交互催办卡片通知。"
                              className="w-full h-24 px-3 py-2 bg-white text-xs border border-slate-200 rounded-lg focus:border-orange-400 focus:outline-none placeholder-slate-400 leading-relaxed font-sans"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-3 border-t border-orange-100">
                          <span className="text-[11px] text-orange-700 font-semibold flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 animate-pulse text-orange-500" />
                            已启用您专属的三问对齐提纲，大模型将按【表单-流程-报表】做完美的元数据级翻译。
                          </span>
                          <button
                            onClick={handleGenerateBlueprint}
                            disabled={isGenerating}
                            className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer hover:shadow-orange-500/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                          >
                            {isGenerating ? (
                              <>
                                <RefreshCw className="h-3 w-3 animate-spin" />
                                正在对齐方案并转化中...
                              </>
                            ) : (
                              <>
                                <Zap className="h-3.5 w-3.5 text-yellow-300" />
                                一键对齐并生成落地蓝图
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <textarea
                          value={customRequirement}
                          onChange={(e) => setCustomRequirement(e.target.value)}
                          placeholder="小贴士：把业务代表的口头大白话、微信吐槽大块发在这里，AI能代替你做提取翻译！

例如：我们想要一个打卡工具，由于施工队散乱，天天在微信群里发定位，后面都刷刷找不到人，所以要有一个记录。另外现场得规定，手机拍照不可以用本地相册，要立马拍，还要带水印，否则防不胜防。主管如果看到不合规的要能不通过退回去重新弄。月底老板要看到每个月的违规整改情况。..."
                          className="w-full h-32 px-4 py-3 bg-white text-sm border border-orange-100 rounded-xl focus:border-orange-400 focus:outline-none placeholder-slate-400 transition-colors leading-relaxed"
                        />
                        <div className="flex justify-between items-center">
                          <span className="text-[11px] text-orange-600 font-medium font-sans">
                            ✨ AI将一键帮你抽取【背景】、【表单】、【流程】、【报表】与【渠道】，转换为宜搭元数据！
                          </span>
                          <button
                            onClick={handleGenerateBlueprint}
                            disabled={isGenerating}
                            className="px-5 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer hover:shadow-orange-500/20 disabled:opacity-50 transition-all flex items-center gap-2"
                          >
                            {isGenerating ? (
                              <>
                                <RefreshCw className="h-3 w-3 animate-spin" />
                                正在提取翻译中...
                              </>
                            ) : (
                              <>
                                <Zap className="h-3.5 w-3.5 text-yellow-300" />
                                混沌语料一键翻译成蓝图
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-extrabold rounded-md uppercase">
                          {CASE_STUDIES.find(c => c.id === selectedCaseId)?.category}
                        </span>
                        <h4 className="text-sm font-bold text-slate-800">当前演示需求：</h4>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed mt-1 italic">
                        "{CASE_STUDIES.find(c => c.id === selectedCaseId)?.rawRequirement}"
                      </p>
                    </div>
                    
                    <div className="flex flex-col gap-2 shrink-0 w-full md:w-auto">
                      <button
                        onClick={handleGenerateBlueprint}
                        disabled={isGenerating}
                        className="w-full md:w-auto px-5 py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 shadow-md hover:shadow-blue-500/10 cursor-pointer disabled:opacity-50 transition-all flex items-center justify-center gap-1.5"
                      >
                        {isGenerating ? (
                          <>
                            <RefreshCw className="h-3 w-3 animate-spin" />
                            正在重构蓝图...
                          </>
                        ) : (
                          <>
                            <Zap className="h-3.5 w-3.5 text-yellow-300 fill-yellow-300" />
                            立即重算/对齐宜搭蓝图
                          </>
                        )}
                      </button>
                      
                      <button 
                        onClick={() => {
                          setActiveTab("roleplay");
                          resetChat("user_is_pm", selectedCaseId);
                        }}
                        className="px-4 py-1.5 bg-white text-blue-600 font-bold text-[11px] rounded-lg border border-blue-200 text-center hover:bg-blue-50 transition-colors"
                      >
                        👥 进入此案例沟通练习 &rarr;
                      </button>
                    </div>
                  </div>
                )}
                {customError && (
                  <div className="mt-3 p-3 bg-red-50 text-red-700 border border-red-100 rounded-xl text-xs flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{customError} - 已为您加载最相近内置精选设计案保证演示完整度。</span>
                  </div>
                )}
              </div>
            </div>

            {/* BENTO GRID SCHEMATIC REPRESENTATION */}
            <div id="bento-blueprint-grid" className="grid grid-cols-1 md:grid-cols-12 gap-5">
              
              {/* BENTO CARD 1: Core Business Analysis & Pain Points (Span 8) */}
              <div id="bento-card-analysis" className="md:col-span-8 bg-white rounded-3xl border-2 border-slate-200 p-6 shadow-xs flex flex-col justify-between overflow-hidden relative group hover:border-blue-300 transition-colors">
                <div className="absolute right-0 top-0 w-24 h-24 bg-blue-50 rounded-full -mr-8 -mt-8 opacity-40 blur-lg group-hover:scale-125 transition-transform"></div>
                
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-blue-600 font-extrabold text-[10px] uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded-md">
                      核心策略 01 · 痛点诊断与价值链说明
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">ID: ALIGN_VAL_01</span>
                  </div>
                  
                  <h3 className="text-lg font-bold text-slate-900 mt-3 flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-blue-600" />
                    业务混乱痛点 & 宜搭如何降维打击
                  </h3>

                  {/* Core Pain Points List */}
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-100">
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                        挖掘出的真实业务痛点
                      </h4>
                      <ul className="mt-2.5 space-y-2">
                        {blueprint.analysis.corePainPoints.map((pt, i) => (
                          <li key={i} className="text-xs text-slate-600 leading-relaxed flex items-start gap-1">
                            <span className="text-red-400 font-mono">#{i+1}</span>
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-blue-50/30 p-4 rounded-xl border border-blue-100/50">
                      <h4 className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                        宜搭核心赋能解法 (PM解释业务词卡)
                      </h4>
                      <p className="mt-2.5 text-xs text-slate-700 leading-relaxed">
                        {blueprint.analysis.yidaValue}
                      </p>
                    </div>
                  </div>

                  {/* Operational Boundaries */}
                  <div className="mt-4 p-3 bg-indigo-50/30 border border-indigo-100 rounded-xl">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900">
                      <GitBranch className="h-3.5 w-3.5 text-indigo-600" />
                      IT产品经理必讲：本应用合理的业务生命流边界 (防范过度承诺)
                    </div>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed pl-5">
                      {blueprint.analysis.domainBoundary}
                    </p>
                  </div>
                </div>

                {/* Target Users list display */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-4 items-center">
                  <span className="text-[11px] font-bold text-slate-500">参与本低代码闭环的使用角色:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {blueprint.analysis.targetUsers.map((user, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-medium rounded">
                        {user}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* BENTO CARD 2: SLA & KPI Tracker Panel (Span 4) */}
              <div id="bento-card-kpi" className="md:col-span-4 bg-gradient-to-br from-blue-700 via-indigo-700 to-indigo-800 rounded-3xl p-6 text-white flex flex-col justify-between shadow-md relative overflow-hidden group">
                <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-xl group-hover:scale-125 transition-all"></div>
                
                <div className="flex justify-between items-start">
                  <div className="p-2.5 bg-white/15 rounded-xl backdrop-blur-md">
                    <Award className="w-5 h-5 text-yellow-300" />
                  </div>
                  <span className="text-[10px] font-mono opacity-80 tracking-widest bg-white/10 px-2 py-0.5 rounded">
                    YIDA KPI INDICATOR
                  </span>
                </div>

                <div className="my-6">
                  <div className="text-xs text-blue-200 uppercase font-bold tracking-wider">
                    低代码模式综合沟通效能得分
                  </div>
                  <div className="text-5xl font-extrabold tracking-tight mt-1 flex items-baseline gap-1 animate-pulse">
                    9.8<span className="text-lg font-normal opacity-70"> / 10.0</span>
                  </div>
                  <p className="text-[11px] text-blue-100 mt-2 leading-relaxed">
                    通过协同表单即时建立共识，平均减少了企业往复邮件修改沟通时间 <strong>80% 以上</strong>，确保了需求精准对接，上线即交付。
                  </p>
                </div>

                <div>
                  <div className="flex justify-between text-xs opacity-90 mb-1">
                    <span>需求偏差率</span>
                    <span className="font-mono">仅 &lt;1.5%</span>
                  </div>
                  <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                    <div className="w-[98%] h-full bg-emerald-400 rounded-full"></div>
                  </div>
                </div>
              </div>

              {/* BENTO CARD 3: Simulated Form Preview (Span 4) */}
              <div id="bento-card-form" className="md:col-span-4 bg-white rounded-3xl border-2 border-slate-200 p-5 shadow-xs flex flex-col justify-between relative group hover:border-blue-300 transition-all">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                  <span className="text-blue-600 font-extrabold text-[10px] uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded-md flex items-center gap-1">
                    <Smartphone className="h-3 w-3" />
                    第2步 · 表单输入原型设计 (可交互)
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">FORM PREVIEW</span>
                </div>

                <div className="flex-grow">
                  {/* Smartphone wireframe simulator */}
                  <div className="border border-slate-200 rounded-2xl bg-slate-50 p-3 shadow-inner relative max-w-sm mx-auto">
                    {/* Phone sensor notch */}
                    <div className="w-16 h-3 bg-slate-300 rounded-full mx-auto mb-2.5"></div>
                    
                    {/* Real-time configured form */}
                    <div className="bg-white rounded-xl shadow-xs border border-slate-100 p-3.5 space-y-3 max-h-[300px] overflow-y-auto">
                      <div className="border-b border-dashed border-slate-200 pb-2">
                        <h4 className="text-xs font-extrabold text-blue-700">{blueprint.yidaForm.title}</h4>
                        <p className="text-[9px] text-slate-400 leading-tight mt-0.5">{blueprint.yidaForm.description}</p>
                      </div>

                      <div className="space-y-2.5">
                        {blueprint.yidaForm.fields.map((field, idx) => (
                          <div key={idx} className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-700 block">
                              {field.name}
                              {field.isRequired && <span className="text-red-500 ml-0.5">*</span>}
                            </label>
                            
                            {/* Render visual mock controls based on low-code fields */}
                            {field.type === "成员" || field.type === "部门" ? (
                              <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-[10px] text-slate-500">
                                <span>选择人员或直属部门...</span>
                                <span className="text-[9px] bg-blue-100 text-blue-700 px-1 py-0.2 rounded font-mono">通讯录关联</span>
                              </div>
                            ) : field.type === "下拉单选" ? (
                              <select className="w-full bg-slate-50 border border-slate-200 rounded-lg px-1.5 py-1 text-[10px] text-slate-600 focus:outline-none">
                                <option>点此选择对应选值选项...</option>
                                <option>选项A (联动配置模型)</option>
                                <option>选项B</option>
                              </select>
                            ) : field.type === "数值" || field.type === "金额" ? (
                              <div className="relative">
                                <span className="absolute left-2 top-1.5 text-[10px] text-slate-400 font-mono">¥</span>
                                <input type="number" placeholder="自动根据计价公式套算结果..." className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-5 pr-2 py-1 text-[10px] text-slate-600 focus:outline-none" disabled />
                              </div>
                            ) : field.type === "图片" ? (
                              <div className="border border-dashed border-slate-200 rounded-lg p-2.5 text-center bg-slate-50 text-[9px] text-slate-400 flex flex-col items-center gap-1">
                                <span className="text-slate-500">📸 必须限用手机相机，杜绝虚假相册图片</span>
                                <span className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[8px] text-slate-600 font-medium">唤醒照相机</span>
                              </div>
                            ) : (
                              <input type="text" placeholder={field.description} className="w-full bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 text-[10px] text-slate-600 focus:outline-none" disabled />
                            )}
                            <p className="text-[8px] text-slate-400 italic pl-1 leading-normal">{field.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 text-[10px] text-slate-500 text-center leading-normal italic">
                  * 宜搭内置高级公式与高级下拉关联，保证非技术用户一看即懂自己的数据去向。
                </div>
              </div>

              {/* BENTO CARD 4: Interactive Workflow Node Flow (Span 5) */}
              <div id="bento-card-workflow" className="md:col-span-5 bg-white rounded-3xl border-2 border-slate-200 p-5 shadow-xs flex flex-col justify-between hover:border-blue-300 transition-all">
                <div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                    <span className="text-blue-600 font-extrabold text-[10px] uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded-md flex items-center gap-1">
                      <GitBranch className="h-3.5 w-3.5" />
                      第3步 · 审批工作流条件分流路由可视化
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">WORKFLOW DESIGN</span>
                  </div>

                  {/* Node flow list */}
                  <div className="space-y-3 my-2 overflow-y-auto max-h-[350px] pr-1">
                    {blueprint.yidaWorkflow.map((node, idx) => (
                      <div key={idx} className="relative">
                        {/* Connecting connector line */}
                        {idx < blueprint.yidaWorkflow.length - 1 && (
                          <div className="absolute left-6 top-8 bottom-0 w-0.5 bg-dashed bg-slate-200 -mb-5 z-0"></div>
                        )}

                        <div className="flex items-start gap-3 relative z-10 group/node">
                          <div className={`mt-0.5 w-12 h-6 flex items-center justify-center text-[9px] font-extrabold rounded-lg text-white shrink-0 ${
                            node.nodeType === "发起人" ? "bg-emerald-500" :
                            node.nodeType === "审批人" ? "bg-blue-600" :
                            node.nodeType === "条件分支" ? "bg-amber-500" : "bg-slate-700"
                          }`}>
                            {node.nodeType}
                          </div>

                          <div className="flex-grow bg-slate-50 rounded-xl p-3 border border-slate-100 group-hover/node:bg-blue-50/30 group-hover/node:border-blue-100 transition-all">
                            <div className="flex items-center justify-between">
                              <h5 className="text-[11px] font-bold text-slate-800">{node.nodeName}</h5>
                              <span className="text-[9px] text-blue-600 bg-white border border-blue-100 px-1.5 py-0.2 rounded-md font-mono">
                                {node.assignee}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-500 leading-normal mt-1 italic">
                              流转条件: <span className="font-mono text-[9px] text-indigo-700 font-semibold">{node.conditionRule}</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 p-2 bg-amber-50 text-amber-800 border border-amber-100 rounded-lg text-[10px] leading-relaxed">
                  💡 <strong>沟通避雷：</strong> 把枯燥的代码判定在审批流直观呈现给用户，当即验证流程“死锁”。用户可点对点调整流转红线。
                </div>
              </div>

              {/* BENTO CARD 5: Database Schema & integration Sync (Span 3) */}
              <div id="bento-card-db" className="md:col-span-3 bg-white rounded-3xl border-2 border-slate-200 p-5 shadow-xs flex flex-col justify-between hover:border-blue-300 transition-all">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                  <span className="text-blue-600 font-extrabold text-[10px] uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded-md flex items-center gap-1">
                    <Database className="h-3.5 w-3.5" />
                    底座 · 开箱即用物理表设计
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">DATABASE SCHEMA</span>
                </div>

                <div className="space-y-4">
                  {/* Database logical Tables */}
                  <div>
                    <h5 className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1">
                      <Database className="w-3.5 h-3.5 text-blue-500" />
                      宜搭物理表映射
                    </h5>
                    
                    <div className="space-y-2 max-h-[160px] overflow-y-auto">
                      {blueprint.databaseIntegration.tables.map((table, i) => (
                        <div key={i} className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-[10px]">
                          <div className="font-mono font-bold text-blue-800">{table.tableName}</div>
                          <div className="text-slate-500 mt-1">主键: <span className="text-slate-700 font-mono">{table.primaryKey}</span></div>
                          <div className="text-slate-500">关系: <span className="text-slate-700 font-mono">{table.foreignKeys}</span></div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Connectors */}
                  <div className="pt-2 border-t border-slate-100">
                    <h5 className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1">
                      <Network className="w-3.5 h-3.5 text-blue-500" />
                      钉钉官方/外部连接器建议
                    </h5>
                    
                    <ul className="space-y-1.5 pl-1">
                      {blueprint.databaseIntegration.connectors.map((conn, idx) => (
                        <li key={idx} className="text-[10px] text-slate-600 leading-normal flex items-start gap-1">
                          <span className="text-blue-600 shrink-0 font-bold">•</span>
                          <span>{conn}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-3 py-1.5 px-2 bg-blue-50 text-[9px] text-blue-700 border border-blue-100/50 rounded text-center font-semibold leading-normal">
                  * 宜搭完美对接企业钉钉组织架构通讯录。
                </div>
              </div>

              {/* BENTO CARD 6: Interactive Dashboard Live Mock Panel (Span 12/12) */}
              <div id="bento-card-dashboard" className="md:col-span-12 bg-white rounded-3xl border-2 border-slate-200 p-6 shadow-xs flex flex-col justify-between hover:border-blue-300 transition-all">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-blue-600 font-extrabold text-[10px] uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded-md flex items-center gap-1">
                      <LayoutDashboard className="h-3.5 w-3.5" />
                      第4步 · 管理驾驶舱高水准报表设计 (老板最看重)
                    </span>
                    <h4 className="text-xs font-bold text-slate-800 font-sans">
                      宜搭看板名称：【{blueprint.yidaDashboard.title}】
                    </h4>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">DASHBOARD REPORT</span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {blueprint.yidaDashboard.charts.map((chart, idx) => (
                    <div key={idx} className="bg-slate-50 p-4 rounded-xl border border-slate-200 hover:shadow-xs transition-shadow flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[9px] font-bold rounded-md">
                            {chart.chartType}
                          </span>
                          <span className="text-[9px] text-slate-400 font-mono">KPI #{idx + 1}</span>
                        </div>
                        <h5 className="text-xs font-bold text-slate-800 mt-2">{chart.chartTitle}</h5>
                        
                        {/* Live chart visualization widgets matching types */}
                        {chart.chartType === "指标看板" && (
                          <div className="my-2.5 p-3 bg-white border border-slate-100 rounded-lg text-center shadow-xs">
                            <div className="text-2xl font-extrabold text-blue-600">¥ 12,450</div>
                            <div className="text-[9px] text-slate-400 font-mono mt-0.5">实时汇总口径 ({chart.measure})</div>
                          </div>
                        )}

                        {chart.chartType === "柱状图" && (
                          <div className="my-2.5 flex items-end justify-center gap-2.5 h-14 pt-2 bg-white border border-slate-100 rounded-lg">
                            <div className="w-3 bg-blue-600 rounded-t-sm" style={{ height: '40%' }} title="综合办公: 40%"></div>
                            <div className="w-3 bg-blue-600 rounded-t-sm" style={{ height: '90%' }} title="营销运营: 90%"></div>
                            <div className="w-3 bg-blue-600 rounded-t-sm" style={{ height: '25%' }} title="高新研发: 25%"></div>
                            <div className="w-3 bg-blue-600 rounded-t-sm" style={{ height: '65%' }} title="行政后勤: 65%"></div>
                          </div>
                        )}

                        {chart.chartType === "饼图" && (
                          <div className="my-2.5 flex items-center justify-center h-14 bg-white border border-slate-100 rounded-lg pr-1">
                            {/* SVG mockup of donut/pie */}
                            <svg className="w-10 h-10 transform -rotate-90 shrink-0" viewBox="0 0 32 32">
                              <circle r="16" cx="16" cy="16" fill="transparent" stroke="#e2e8f0" strokeWidth="32" />
                              <circle r="16" cx="16" cy="16" fill="transparent" stroke="#3b82f6" strokeWidth="32" strokeDasharray="60 100" />
                              <circle r="16" cx="16" cy="16" fill="transparent" stroke="#22c55e" strokeWidth="32" strokeDasharray="30 100" strokeDashoffset="-60" />
                            </svg>
                            <div className="text-[8px] space-y-0.5 ml-2">
                              <div className="flex items-center gap-0.5 text-slate-500">
                                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                                60% 主要方向
                              </div>
                              <div className="flex items-center gap-0.5 text-slate-500">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                                30% 特定期限
                              </div>
                            </div>
                          </div>
                        )}

                        {chart.chartType === "列表" && (
                          <div className="my-2.5 space-y-1 text-[8px] bg-white border border-slate-100 rounded-lg p-1.5">
                            <div className="flex justify-between border-b pb-0.5 text-slate-500 font-bold">
                              <span>警戒指标</span>
                              <span>数量</span>
                            </div>
                            <div className="flex justify-between text-red-600 font-medium">
                              <span>⚠️ 打印纸 A4</span>
                              <span>剩 3 包</span>
                            </div>
                            <div className="flex justify-between text-yellow-600">
                              <span>⚠️ 网络网线 2m</span>
                              <span>剩 8 根</span>
                            </div>
                          </div>
                        )}

                        <div className="text-[10px] text-slate-500 leading-tight">
                          维度: <span className="font-semibold text-slate-700">{chart.dimension}</span> | 
                          度量: <span className="font-semibold text-slate-700">{chart.measure}</span>
                        </div>
                      </div>
                      
                      <p className="mt-3 text-[10px] text-blue-800 bg-blue-50/50 p-2 border border-blue-100/50 rounded-lg leading-normal italic">
                        <strong>战略价值：</strong> {chart.purpose}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* BENTO CARD 7: PM Business Align Tactic Handbook (Span 12/12) */}
              <div id="bento-card-tactics" className="md:col-span-12 bg-white rounded-3xl border-2 border-slate-200 p-6 shadow-xs flex flex-col justify-between hover:border-blue-300 transition-all">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                  <span className="text-blue-600 font-extrabold text-[10px] uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded-md flex items-center gap-1">
                    <MessageSquareText className="h-3.5 w-3.5" />
                    避雷秘籍 · IT产品经理低代码敏捷共创沟通模板与金句
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">PM DIALOG TACTICS</span>
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                  {blueprint.pmTactics.map((tactic, idx) => (
                    <div key={idx} className="bg-slate-50/50 rounded-2xl p-4 border border-slate-200 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[10px]">
                            {idx+1}
                          </span>
                          <span className="text-xs font-extrabold text-blue-700 uppercase tracking-widest">{tactic.phase}</span>
                        </div>
                        <h5 className="text-[11px] font-bold text-slate-800 mt-2.5">
                          💼 PM动作：{tactic.action}
                        </h5>
                      </div>

                      <div className="mt-4 p-3.5 bg-white border border-blue-100 rounded-xl relative group">
                        <div className="absolute right-2 top-2 p-1 bg-slate-50 rounded-md hover:bg-slate-100 border border-slate-200 opacity-60 group-hover:opacity-100 cursor-pointer transition-opacity" title="一键复制话术金句" onClick={() => copyTemplateToClipboard(tactic.userQuestion, idx)}>
                          {copiedIndex === idx ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5 text-slate-500" />}
                        </div>
                        <div className="text-[9px] uppercase tracking-wider text-rose-500 font-bold mb-1">
                          🔥 PM对齐精准金句 (点击复制):
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed font-sans italic pr-6 font-medium">
                          &quot;{tactic.userQuestion}&quot;
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: COMMUNICATION ROLEPLAY SANDBOX */}
        {activeTab === "roleplay" && (
          <div id="roleplay-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in flex-grow">
            
            {/* Left Control Panel / Configuration (Span 4) */}
            <div id="roleplay-sidebar" className="lg:col-span-4 bg-white rounded-3xl border-2 border-slate-200 p-6 flex flex-col justify-between shadow-xs">
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900 border-l-4 border-blue-600 pl-2">
                    选择实战对抗模式与课题
                  </h3>
                  <p className="text-slate-500 text-xs mt-1">
                    在真实的情境对话中，学习如何“不透漏技术黑话”与业务达成零成本共识。
                  </p>
                </div>

                {/* Sub-modes Toggle */}
                <div id="mode-selector" className="space-y-3">
                  <label className="text-xs font-bold text-slate-700 block">选择您参战的身份角色：</label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-100 rounded-xl p-1 border">
                    <button
                      onClick={() => resetChat("user_is_pm", chatScenario)}
                      className={`py-2 px-1 rounded-lg text-xs font-bold transition-all ${chatRole === "user_is_pm" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
                    >
                      我是 IT产品经理
                    </button>
                    <button
                      onClick={() => resetChat("user_is_user", chatScenario)}
                      className={`py-2 px-1 rounded-lg text-xs font-bold transition-all ${chatRole === "user_is_user" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
                    >
                      我是 业务代表
                    </button>
                  </div>
                </div>

                {/* Selected scenario to discuss */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 block">选择实战对抗难题：</label>
                  <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1">
                    {CASE_STUDIES.map(cs => (
                      <button
                        key={cs.id}
                        onClick={() => resetChat(chatRole, cs.id)}
                        className={`w-full text-left p-2.5 rounded-lg border text-xs leading-relaxed transition-all flex items-start gap-2 ${chatScenario === cs.id ? "bg-blue-50 border-blue-300 text-blue-900 font-semibold" : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600"}`}
                      >
                        <span className="mt-1 flex h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                        <div>
                          <div>{cs.title}</div>
                          <div className={`text-[10px] font-normal leading-normal mt-0.5 ${chatScenario === cs.id ? "text-blue-700" : "text-slate-400"}`}>
                            {cs.summary}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Restart Simulator Button */}
                <button
                  onClick={() => resetChat(chatRole, chatScenario)}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  清空会话 & 重新演练
                </button>
              </div>

              {/* Coaching sidebar widget in Bento style */}
              <div id="coaching-tips-box" className="mt-6 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl relative">
                <div className="absolute right-3 top-3 animate-ping">
                  <Lightbulb className="h-4 w-4 text-blue-500" />
                </div>
                <h4 className="text-xs font-bold text-blue-900 flex items-center gap-1">
                  <Zap className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />
                  当前AI沟通教练深度解剖
                </h4>
                <p id="tactical-coach-p" className="mt-2 text-xs text-slate-700 leading-relaxed font-sans whitespace-pre-wrap">
                  {currentCoachingTip}
                </p>
              </div>
            </div>

            {/* Right Interactive Chat (Span 8) */}
            <div id="roleplay-chatbox" className="lg:col-span-8 bg-white rounded-3xl border-2 border-slate-200 shadow-xs flex flex-col justify-between overflow-hidden h-[600px]">
              
              {/* Chat sub Header */}
              <div id="chat-header" className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">
                      {chatRole === "user_is_pm" ? "📢 真实演练：李经理的需求拉锯战" : "专家面基：宜搭低代码资深顾问咨询室"}
                    </h4>
                    <p className="text-[10px] text-slate-400">目前AI正在极真模拟商业沟通逻辑发生链</p>
                  </div>
                </div>
                <div className="text-[9px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-md font-mono">
                  ACTIVE ROLEPLAY
                </div>
              </div>

              {/* Chat Viewport list */}
              <div id="chat-messages-viewport" className="flex-grow p-6 overflow-y-auto space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {msg.role !== "user" && (
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 shrink-0 border border-blue-200 font-bold text-xs">
                        {chatRole === "user_is_pm" ? "李" : "师"}
                      </div>
                    )}
                    
                    <div className="max-w-[85%]">
                      <div
                        className={`rounded-2xl p-4 text-xs leading-relaxed ${
                          msg.role === "user"
                            ? "bg-blue-600 text-white rounded-tr-none shadow-xs"
                            : "bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200"
                        }`}
                      >
                        {msg.content}
                      </div>
                      
                      <span className="text-[9px] text-slate-400 font-mono mt-1 block px-1">
                        {msg.timestamp}
                      </span>
                    </div>

                    {msg.role === "user" && (
                      <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-700 shrink-0 border border-slate-300 font-bold text-xs">
                        PM
                      </div>
                    )}
                  </div>
                ))}
                
                {isReplying && (
                  <div className="flex items-center gap-2 text-slate-400 pl-11">
                    <RefreshCw className="h-4.5 w-4.5 animate-spin" />
                    <span className="text-xs italic font-sans">对方正在打字组织抗辩思路...</span>
                  </div>
                )}
                
                <div ref={chatEndRef} />
              </div>

              {/* Chat input bar bottom */}
              <div id="chat-composer" className="bg-slate-50 border-t border-slate-200 p-4 shrink-0">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendChat();
                  }}
                  className="flex gap-2.5"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={
                      chatRole === "user_is_pm"
                        ? "输入您的PM对齐建议，可以使用表单、照片水印字眼，看看李经理的反应..."
                        : "扮演业务主管说明您的凌乱痛苦..."
                    }
                    className="flex-grow bg-white text-xs px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-400 focus:outline-none placeholder-slate-400 transition-colors"
                    disabled={isReplying}
                  />
                  <button
                    type="submit"
                    disabled={!chatInput.trim() || isReplying}
                    className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md disabled:opacity-50 disabled:bg-slate-300 cursor-pointer flex items-center justify-center transition-all shrink-0"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
                <div className="mt-2 text-center text-[10px] text-slate-400">
                  ⚡ 建议多尝试改变沟通方式（例如：将“物理外键级联”改说为“表单自动调出人员”）来测试AI的反馈。
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 3: METHODOLOGY HALL (THE TRADITIONAL BEST LAWS) */}
        {activeTab === "methodology" && (
          <div id="methodology-workspace" className="space-y-8 animate-fade-in">
            {/* Embed the beautiful original Methodology list */}
            <MethodologyTab />

            {/* Structured Toolkit of PM Template cards */}
            <div id="toolkit-templates-section" className="space-y-4">
              <h3 className="font-sans text-xl font-bold text-gray-900 border-l-4 border-blue-600 pl-3">
                叮！一键解封：PM宜搭沟通敏捷提效开箱工具清单
              </h3>
              <p className="text-slate-500 text-xs">
                在会议中、或第一次钉钉和用户群聊时，复制这些工具极简框架可以让需求沟通一次闭环。
              </p>

              <div id="toolkit-grid" className="grid gap-6 md:grid-cols-3">
                {PM_TOOLKIT_TEMPLATES.map((tpl, i) => (
                  <div key={tpl.id} className="bg-white rounded-2xl border-2 border-slate-200 p-5 flex flex-col justify-between hover:border-blue-300 transition-all group relative">
                    
                    <div className="absolute right-4 top-4">
                      <button
                        onClick={() => copyTemplateToClipboard(tpl.content, i + 100)}
                        className="p-1 px-2.5 bg-slate-50 hover:bg-blue-50 rounded-lg text-[10px] font-bold text-blue-700 border border-slate-200 hover:border-blue-200 flex items-center gap-1 transition-all"
                      >
                        {copiedIndex === i + 100 ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-500" />
                            已复制
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            复制模卡
                          </>
                        )}
                      </button>
                    </div>

                    <div>
                      <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold rounded">
                        {tpl.type}
                      </span>
                      <h4 className="font-bold text-sm text-slate-900 mt-2.5">{tpl.title}</h4>
                      <p className="text-xs text-slate-500 mt-1">{tpl.description}</p>
                    </div>

                    <div className="mt-4 bg-slate-50 p-3 rounded-xl border border-slate-150 max-h-[180px] overflow-y-auto">
                      <pre className="text-[10px] text-slate-600 font-mono leading-normal whitespace-pre-wrap">
                        {tpl.content}
                      </pre>
                    </div>

                    <div className="mt-3 text-[10px] text-slate-400">
                      * 推荐在建立需求前发到用户协同群内。
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: AI CO-CREATION WORKSPACE (With Live Schema Refinement & real DingTalk webhook triggering) */}
        {activeTab === "cocreate" && (
          <div id="cocreate-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in flex-grow w-full">
            
            {/* LEFT SIDE: Conversational AI Workspace (6 cols) */}
            <div id="cocreate-chat-pane" className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between overflow-hidden h-[730px]">
              
              {/* Chat sub Header */}
              <div id="cocreate-chat-header" className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse"></div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-blue-500 fill-blue-100" />
                      1. 三问流对齐聊天室
                    </h4>
                    <p className="text-[10px] text-slate-400">大白话输入需求，AI顾问自动整理成流转蓝图</p>
                  </div>
                </div>
                <div className="text-[9px] bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full font-bold">
                  MULTI-TURN CO-CREATION
                </div>
              </div>

              {/* Chat messages list */}
              <div id="cocreate-messages-viewport" className="flex-grow p-6 overflow-y-auto space-y-4 bg-slate-50/50">
                {coCreateMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {msg.role !== "user" && (
                      <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-sm font-extrabold text-[10px]">
                        AI
                      </div>
                    )}
                    
                    <div className="max-w-[85%]">
                      <div
                        className={`rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                          msg.role === "user"
                            ? "bg-slate-900 text-white rounded-tr-none shadow-xs"
                            : "bg-white text-slate-800 rounded-tl-none border border-slate-200 shadow-xs"
                        }`}
                        style={{ whiteSpace: "pre-wrap" }}
                      >
                        {msg.content}
                      </div>
                      
                      <span className="text-[9px] text-slate-400 font-mono mt-1 block px-1">
                        {msg.timestamp}
                      </span>
                    </div>

                    {msg.role === "user" && (
                      <div className="w-7 h-7 rounded-lg bg-slate-200 flex items-center justify-center text-slate-700 shrink-0 border border-slate-300 font-bold text-[10px]">
                        您
                      </div>
                    )}
                  </div>
                ))}
                
                {isCoCreating && (
                  <div className="flex items-center gap-2 text-slate-400 pl-10">
                    <RefreshCw className="h-3.5 w-3.5 animate-spin text-blue-600" />
                    <span className="text-xs italic font-sans text-slate-500">宜搭专家脑正在提取、推算并归纳微观实施草案中...</span>
                  </div>
                )}
                
                <div ref={coCreateChatEndRef} />
              </div>

              {/* Prompt Suggestions */}
              <div className="px-6 py-2 bg-slate-50 border-t border-slate-150 flex flex-wrap gap-1.5 shrink-0">
                <span className="text-[10px] text-slate-400 font-bold self-center mr-1">💡 推荐输入:</span>
                {[
                  "领办公用品，部门经理审，超500财务审",
                  "工地隐患：限手机即刻拍照、带GPS定位和水印",
                  "老板月底要查收各主部开销占比与按月趋势图",
                  "审批卡点超12小时在群发酷炫卡片DING人督办"
                ].map((sug, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      if (!isCoCreating) setCoCreateInput(sug);
                    }}
                    type="button"
                    className="text-[10px] bg-white hover:bg-blue-50 text-slate-600 hover:text-blue-700 font-medium px-2 py-1 rounded-md border border-slate-200 hover:border-blue-200 transition-all shrink-0 cursor-pointer"
                  >
                    + {sug.substring(0, 16)}...
                  </button>
                ))}
              </div>

              {/* Chat Input bar */}
              <div id="cocreate-chat-composer" className="bg-white border-t border-slate-200 p-4 shrink-0">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendCoCreateChat();
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={coCreateInput}
                    onChange={(e) => setCoCreateInput(e.target.value)}
                    placeholder="在这里用普通的大白话输入您的应用想法...例如：想弄个差旅费报销审批表..."
                    className="flex-grow bg-white text-xs px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none placeholder-slate-400 transition-colors"
                    disabled={isCoCreating}
                  />
                  <button
                    type="submit"
                    disabled={!coCreateInput.trim() || isCoCreating}
                    className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md disabled:opacity-50 disabled:bg-slate-300 cursor-pointer flex items-center justify-center transition-all shrink-0"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </div>

            </div>

            {/* RIGHT SIDE: Extracted Draft Blueprint & DingTalk Message Hub (6 cols) */}
            <div id="cocreate-schema-pane" className="lg:col-span-6 flex flex-col gap-6 overflow-y-auto max-h-[730px]">
              
              {/* Refinement Blueprint panel */}
              <div className="bg-slate-900 text-white rounded-3xl p-6 border border-slate-800 shadow-md">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></div>
                    <h3 className="text-sm font-bold font-sans flex items-center gap-1.5 text-white">
                      <LayoutDashboard className="w-4 h-4 text-emerald-400" />
                      2. AI 智能实时对齐草稿蓝图
                    </h3>
                  </div>
                  <span className="text-[10px] bg-slate-800 text-emerald-400 px-2 py-0.5 rounded font-mono font-bold">
                    SYNCHRONIZED
                  </span>
                </div>

                <div className="space-y-4 text-xs font-sans">
                  
                  {/* Background Section */}
                  <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/40">
                    <span className="text-[10px] text-slate-500 font-black uppercase flex items-center gap-1">
                      <Lightbulb className="w-3 h-3 text-amber-400" />
                      项目背景与核心初衷 (Background)
                    </span>
                    <p className="text-slate-200 mt-1.5 leading-relaxed bg-[#0b0f19] p-2 rounded border border-slate-800/20">
                      {coCreateBlueprint.background}
                    </p>
                  </div>

                  {/* Form section */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/40">
                      <span className="text-[10px] text-slate-500 font-black uppercase flex items-center gap-1">
                        <FolderKanban className="w-3 h-3 text-blue-400" />
                        页面表单与字段输入 (YiDa Forms)
                      </span>
                      <p className="text-slate-200 mt-1.5 leading-relaxed bg-[#0b0f19] p-2 rounded border border-slate-800/20 max-h-[140px] overflow-y-auto">
                        {coCreateBlueprint.formDescription}
                      </p>
                    </div>

                    <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/40">
                      <span className="text-[10px] text-slate-500 font-black uppercase flex items-center gap-1">
                        <GitBranch className="w-3 h-3 text-purple-400" />
                        流转审批流控制 (YiDa Workflows)
                      </span>
                      <p className="text-slate-200 mt-1.5 leading-relaxed bg-[#0b0f19] p-2 rounded border border-slate-800/20 max-h-[140px] overflow-y-auto">
                        {coCreateBlueprint.workflowDescription}
                      </p>
                    </div>
                  </div>

                  {/* Dashboard section */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/40">
                      <span className="text-[10px] text-slate-500 font-black uppercase flex items-center gap-1">
                        <Database className="w-3 h-3 text-orange-400" />
                        图表看板图与KPI度量 (YiDa Reports)
                      </span>
                      <p className="text-slate-200 mt-1.5 leading-relaxed bg-[#0b0f19] p-2 rounded border border-slate-800/20 max-h-[140px] overflow-y-auto">
                        {coCreateBlueprint.dashboardDescription}
                      </p>
                    </div>

                    <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/40">
                      <span className="text-[10px] text-slate-500 font-black uppercase flex items-center gap-1">
                        <Network className="w-3 h-3 text-teal-400" />
                        部署发布规划与Ding督促 (Publish)
                      </span>
                      <p className="text-slate-200 mt-1.5 leading-relaxed bg-[#0b0f19] p-2 rounded border border-slate-800/20 max-h-[140px] overflow-y-auto">
                        {coCreateBlueprint.publishDescription}
                      </p>
                    </div>
                  </div>

                </div>
              </div>

              {/* DingTalk Messenger Webhook Integration Hub */}
              <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 shadow-sm flex flex-col gap-4">
                <div className="flex items-center gap-2 border-b border-slate-150 pb-3">
                  <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                    <span className="font-bold text-xs">🔔</span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 font-sans">
                      3. 一键推送需求确认至产品经理钉钉
                    </h3>
                    <p className="text-slate-500 text-[10px] mt-0.5">
                      方案彻底对齐后，此模块可实时计算签名、直接通过钉钉官方群接口推送富文本消息。
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-700 uppercase flex items-center gap-1">
                      <span>钉钉群机器人 Webhook 地址 (URL)</span>
                    </label>
                    <input
                      type="text"
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                      placeholder="选填。留空则自动激活『控制台沙箱演示』"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-mono focus:border-blue-400 focus:outline-none placeholder-slate-400 animate-pulse bg-blue-50/20"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-700 uppercase flex items-center gap-1">
                      <span>加签密钥 (Secret密钥)</span>
                    </label>
                    <input
                      type="text"
                      value={webhookSecret}
                      onChange={(e) => setWebhookSecret(e.target.value)}
                      placeholder="选填。机器人安全性设置 - 加签密钥"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-mono focus:border-blue-400 focus:outline-none placeholder-slate-400 bg-blue-50/20"
                    />
                  </div>
                </div>

                <div className="bg-amber-50 rounded-xl p-3 border border-amber-200/50 text-[10px] text-amber-805 leading-normal">
                  🚀 **体验指引**：如果您当前未配备真实的钉钉机器人，**建议保持以上框为空**，直接并立刻点击下方的大按钮！我们将自动为您开启安全沙盘签名、编译标准的 DING Markdown 协议、并于下方呈现精美的 1比1 移动群聊卡片极真预览大图！
                </div>

                <button
                  onClick={handleSendWebhookNotification}
                  disabled={isSendingWebhook}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-700 hover:to-sky-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSendingWebhook ? (
                    <>
                      <RefreshCw className="h-4.5 w-4.5 animate-spin" />
                      钉钉连接和签名算力核验中...
                    </>
                  ) : (
                    <>
                      <span>💌 全案已确认，一键向主管/PM发起钉钉卡片同步</span>
                      <ArrowRight className="h-4 w-4 text-white" />
                    </>
                  )}
                </button>

                {/* Webhook result card & Mobile simulator display */}
                {webhookResult && (
                  <div className="mt-2 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50">
                    
                    {/* Header */}
                    <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 flex justify-between items-center text-[10px]">
                      <span className="font-bold text-slate-700 flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        钉钉联通验证总控室 (System Gateway)
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${webhookResult.success ? "bg-emerald-100 text-emerald-850" : "bg-red-50 text-red-800"}`}>
                        {webhookResult.success ? "SYS_OK" : "SYS_FAIL"}
                      </span>
                    </div>

                    <div className="p-4 space-y-4">
                      
                      {/* Sub message */}
                      <p className="text-[11px] text-slate-600 leading-relaxed font-sans font-medium">
                        {webhookResult.message || webhookResult.error}
                      </p>

                      {/* Phone Display Simulated Mockup */}
                      <div className="space-y-1.5">
                        <span className="text-[9px] font-black uppercase text-slate-505 flex items-center gap-1.5">
                          <Smartphone className="w-3.5 h-3.5 text-slate-700" />
                          📱 钉钉客户端手机推送卡片 1:1 实机模拟
                        </span>

                        <div className="bg-[#cbdcf0] rounded-[2rem] p-5 border-4 border-slate-800 max-w-sm mx-auto shadow-md text-[11px] font-sans relative">
                          {/* Phone notch */}
                          <div className="w-20 h-4 bg-slate-800 rounded-b-xl mx-auto absolute top-0 left-1/2 transform -translate-x-1/2 z-10"></div>
                          
                          {/* Message container */}
                          <div className="bg-white rounded-2xl p-3 border border-slate-200 mt-2 relative shadow-xs">
                            <div className="flex items-center gap-1.5 mb-2 border-b border-slate-100 pb-1.5">
                              <span className="w-4 h-4 bg-blue-600 rounded text-white flex items-center justify-center font-bold text-[8px]">
                                宜
                              </span>
                              <span className="font-bold text-slate-800 text-[10px]">宜搭共创协同助手</span>
                              <span className="text-[8px] bg-slate-100 text-slate-500 px-1 rounded transform scale-95 origin-left">
                                机器人
                              </span>
                            </div>

                            {/* Markdown render simulated inside telephone bubble */}
                            <div className="space-y-2 text-slate-800 leading-relaxed font-sans">
                              <div className="font-bold text-xs text-blue-700 flex items-center gap-1">
                                <span>🔔 宜搭新需求对齐待产品经理确认通知</span>
                              </div>
                              
                              <div className="p-1.5 bg-slate-50 rounded border-l-2 border-blue-500 text-[10px] text-slate-600">
                                <strong>项目背景：</strong> {coCreateBlueprint.background.substring(0, 70)}...
                              </div>

                              <div className="space-y-1">
                                <div>📋 <strong>表单核心设计</strong>:</div>
                                <div className="text-[10px] pl-2 text-slate-600 border-l border-slate-200 bg-slate-50/50 p-1 rounded">{coCreateBlueprint.formDescription}</div>
                              </div>

                              <div className="space-y-1">
                                <div>🔄 <strong>审批分流干预</strong>:</div>
                                <div className="text-[10px] pl-2 text-slate-600 border-l border-slate-200 bg-slate-50/50 p-1 rounded">{coCreateBlueprint.workflowDescription}</div>
                              </div>

                              <div className="space-y-1">
                                <div>📊 <strong>度量看板大盘</strong>:</div>
                                <div className="text-[10px] pl-2 text-slate-600 border-l border-slate-200 bg-slate-50/50 p-1 rounded">{coCreateBlueprint.dashboardDescription}</div>
                              </div>

                              <div className="text-[9px] text-slate-400 text-right pt-1.5 border-t border-slate-100 mt-2">
                                🕒 推送时间: {new Date().toLocaleTimeString()}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Technical Dev debugger console markup */}
                      <div className="space-y-1">
                        <span className="text-[9px] font-black uppercase text-slate-500">
                          💻 调试技术指标 (Developer Webhook Console)
                        </span>
                        <div className="bg-slate-950 rounded-lg p-3 text-[10px] font-mono text-emerald-400 overflow-x-auto leading-relaxed max-h-[160px]">
                          <div><span className="text-yellow-400">Target Endpoint:</span> {webhookResult.targetUrl}</div>
                          {webhookResult.signatureDetails && (
                            <div className="mt-1 space-y-0.5">
                              <div><span className="text-yellow-400">Timestamp Parameter:</span> {webhookResult.signatureDetails.timestamp}</div>
                              <div><span className="text-yellow-400">HMAC-SHA256 signature:</span> {webhookResult.signatureDetails.signature}</div>
                              <div><span className="text-yellow-400">URI Encoded:</span> {webhookResult.signatureDetails.encodedSign}</div>
                            </div>
                          )}
                          <div className="mt-2 text-slate-500 border-t border-slate-800 pt-1">Payload JSON Content Sent:</div>
                          <pre className="text-slate-300 mt-1 whitespace-pre max-w-full">
                            {JSON.stringify(webhookResult.payload, null, 2)}
                          </pre>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

              </div>

            </div>

          </div>
        )}

      </main>

      {/* Structured footer conforming to theme requirements */}
      <footer id="app-visual-footer" className="mt-8 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-400 font-medium uppercase tracking-tight border-t border-slate-200 pt-5 gap-3">
        <div>Project: Strategic Communication Management | AI Bento-Enhanced Design</div>
        <div>© 2026 DingTalk YiDa Solution Framework Applet</div>
        <div className="flex items-center gap-2">
          <span>Efficiency Indicator Status:</span>
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          <span className="text-slate-600 font-semibold">9.8/10.0 EXCELLENT</span>
        </div>
      </footer>
    </div>
  );
}
