import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

// Lazily initialize GoogleGenAI to prevent server-load failures if key is not active yet
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing. Please configure it in your Secrets / Settings.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // 1. API Endpoint: Requirements Blueprint Translator
  app.post("/api/generate-blueprint", async (req, res) => {
    try {
      const { requirement } = req.body;
      if (!requirement || typeof requirement !== "string") {
        return res.status(400).json({ error: "requirement string is required" });
      }

      const ai = getGeminiClient();
      
      const systemPrompt = `You are an expert IT Product Manager & Senior DingTalk YiDa (钉钉宜搭) Solution Architect. 
Your goal is to parse a chaotic, informal business requirement from a non-technical user and translate it into a structured, highly optimized DingTalk YiDa application blueprint.
YiDa is a low-code platform by Alibaba/DingTalk. Its core elements are:
1. Forms (表单设计): fields (like TextField 单行文本, TextArea 多行文本, Number&Currency 数字或金额, DateField 日期, Select 下拉单选, Employee 成员等), validations, and associations.
2. Approval Workflows (流程设计): multi-node approval paths with logical step conditions (e.g., budget > 100 RMB goes to VP) and copy-to (抄送) actions.
3. Dashboards & Reports (报表设计): pie charts, bar charts, lists, and summary cards.
4. Schema & Data Table Bindings: keys, relationship, and integration connectors.

Translate the chaotic business request into a structured JSON response matching the provided schema. Speak Chinese in descriptions. Do not invent schemas outside the structure. Ensure the response matches exact JSON structure.`;

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          analysis: {
            type: Type.OBJECT,
            properties: {
              corePainPoints: { type: Type.ARRAY, items: { type: Type.STRING }, description: "核心业务痛点列表" },
              domainBoundary: { type: Type.STRING, description: "业务领域的边界说明" },
              targetUsers: { type: Type.ARRAY, items: { type: Type.STRING }, description: "主要使用者角色" },
              yidaValue: { type: Type.STRING, description: "为什么选择宜搭低代码平台解决该场景，核心痛点是什么" }
            },
            required: ["corePainPoints", "domainBoundary", "targetUsers", "yidaValue"]
          },
          yidaForm: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "表单名称" },
              description: { type: Type.STRING, description: "表单用途介绍" },
              fields: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "字段在界面显示的名称 (e.g., 领用物品名称, 预算金额)" },
                    type: { type: Type.STRING, description: "宜搭字段类型 (e.g., " +
                      "单行文本, 多行文本, 数值, 金额, 日期, 成员, 下拉单选)" },
                    isRequired: { type: Type.BOOLEAN, description: "是否必填" },
                    description: { type: Type.STRING, description: "字段填写指导或默认逻辑" }
                  },
                  required: ["name", "type", "isRequired", "description"]
                }
              }
            },
            required: ["title", "description", "fields"]
          },
          yidaWorkflow: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                nodeName: { type: Type.STRING, description: "流程节点名称 (e.g., 主管审批, 财务复核, 超预算判断)" },
                nodeType: { type: Type.STRING, description: "节点类型 (e.g., 发起人, 审批人, 条件分支, 抄送人, 结束)" },
                assignee: { type: Type.STRING, description: "该步骤的处理人或角色描述" },
                conditionRule: { type: Type.STRING, description: "流转规则条件 (若非分支节点，写'无')" }
              },
              required: ["nodeName", "nodeType", "assignee", "conditionRule"]
            },
            description: "流程流转路径设计"
          },
          yidaDashboard: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "大屏或报表页名称" },
              charts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    chartTitle: { type: Type.STRING, description: "图表标题" },
                    chartType: { type: Type.STRING, description: "图表类型 (e.g., 柱状图, 饼图, 指标看板, 列表)" },
                    dimension: { type: Type.STRING, description: "报表统计维度 (X轴)" },
                    measure: { type: Type.STRING, description: "报表度量值 (Y轴)" },
                    purpose: { type: Type.STRING, description: "该图表的管理监控价值" }
                  },
                  required: ["chartTitle", "chartType", "dimension", "measure", "purpose"]
                }
              }
            },
            required: ["title", "charts"]
          },
          databaseIntegration: {
            type: Type.OBJECT,
            properties: {
              tables: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    tableName: { type: Type.STRING, description: "业务物理表名 (e.g., office_supply_records)" },
                    primaryKey: { type: Type.STRING, description: "主键说明" },
                    foreignKeys: { type: Type.STRING, description: "外键/关联关系说明" }
                  },
                  required: ["tableName", "primaryKey", "foreignKeys"]
                }
              },
              connectors: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "需要联动的钉钉连接器或外部接口API建议 (e.g., 钉钉群推送, 外部ERP同步)"
              }
            },
            required: ["tables", "connectors"]
          },
          pmTactics: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                phase: { type: Type.STRING, description: "沟通阶段 (e.g., 首期探询, 共创对齐, UAT测试)" },
                action: { type: Type.STRING, description: "PM要做的具体落地动作" },
                userQuestion: { type: Type.STRING, description: "PM应向业务方提问的精准金句以激发更深思维" }
              },
              required: ["phase", "action", "userQuestion"]
            },
            description: "降低IT与业务用户沟通误差、实现秒级共创交付的PM避雷金句指南"
          }
        },
        required: ["analysis", "yidaForm", "yidaWorkflow", "yidaDashboard", "databaseIntegration", "pmTactics"]
      };

      const result = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Translate the following business requirement into the YiDa low-code blueprint in Chinese:
---
${requirement}
---`,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: responseSchema,
          temperature: 0.1
        }
      });

      const responseText = result.text;
      if (!responseText) {
        return res.status(500).json({ error: "Empty response from Gemini AI" });
      }

      const parsedData = JSON.parse(responseText.trim());
      res.json(parsedData);
    } catch (error: any) {
      console.error("Blueprint generation error:", error);
      res.status(500).json({ error: error.message || "Failed to process requirements blueprint" });
    }
  });

  // 2. API Endpoint: Chat Simulation / Roleplay Coach
  app.post("/api/chat-roleplay", async (req, res) => {
    try {
      const { messages, scenario, pmRole } = req.body;
      // pmRole: "user_is_pm" (AI is business user) or "user_is_user" (AI is Low-Code PM Coach)
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "messages array is required" });
      }

      const ai = getGeminiClient();

      let systemInstruction = "";
      if (pmRole === "user_is_pm") {
        systemInstruction = `You are a real-world non-technical business user named Manager Li (李经理) working in marketing/operations/HR.
You have complex administrative requirements but have no technical background. You speak in a slightly messy, chaotic way, focusing on business symptoms rather than technical terms (e.g., you say "just make things run fast and let me know when people spend too much money, instead of 'data structure validation'").
The human talking to you is an IT Product Manager trying to build a solution for you on DingTalk YiDa.
Your goal is to engage in a realistic requirement communication dialog. 
Reply reasonably to the Product Manager's questions. 
Do not agree too quickly. Challenge them slightly on actual user experience (e.g., "But my staff are on site, typing too many fields will make them hate this! Can we make it automatic?").
Keep replies conversational, concise (2-4 sentences is best), and authentic. 
Always include a special JSON-formatted tag at the end of your response with coaching tips for the Product Manager on how they could have communicated better.
Wait, output format:
We need a JSON response with:
{
  "dialogReply": "Your response as Li Jingli",
  "coachingTip": "An professional low-code PM coaching insight explaining why this turn went well or how the PM can guide you better next (e.g., 'PM should ask for specific thresholds rather than database type designs')"
}`;
      } else {
        systemInstruction = `You are a highly experienced Low-Code Product Manager & DingTalk YiDa Solution Expert.
The human talking to you is a Business User who has a rough operational issue they want to automate.
Your job is to demonstrate EXTREME empathy, avoid heavy tech jargon, and guide them in real-time co-creation.
You use "DingTalk YiDa" modules (表单, 流程, 报表) conceptually. For example, explain: "We can put a digital form inside your team chat, so people can fill it out on their phones in 5 seconds."
Help them refine their flow, establish business logic thresholds, and capture key reports.
Keep your response supportive, structured, engaging, and professional. 
Always output in JSON format with:
{
  "dialogReply": "Your expert guide or question to the user",
  "coachingTip": "A sidebar explanation for other PMs observation on why this communication strategy is effective (e.g., 'By avoiding relational database terms and talking about mobile layouts first, we establish high business trust')"
}`;
      }

      // Convert chat history to match Gemini Chat formats
      // Our chat history from client is { role: "user" | "model", content: string }
      // Map to Gemini: parts: [{ text: content }]
      const geminiContents = messages.map(msg => {
        return {
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.content }]
        };
      });

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          dialogReply: { type: Type.STRING, description: "对话回复内容" },
          coachingTip: { type: Type.STRING, description: "PM沟通心得与提效注解" }
        },
        required: ["dialogReply", "coachingTip"]
      };

      const result = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: geminiContents,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema,
          temperature: 0.7
        }
      });

      const text = result.text;
      if (!text) {
        return res.status(500).json({ error: "Empty response from Gemini AI chat" });
      }

      res.json(JSON.parse(text.trim()));
    } catch (error: any) {
      console.error("Chat simulator error:", error);
      res.status(500).json({ error: error.message || "Failed to process chat roleplay" });
    }
  });

  // 3. API Endpoint: Co-Creation AI Hub (Multi-turn requirement co-creation assistant)
  app.post("/api/co-create-chat", async (req, res) => {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "messages array is required" });
      }

      const ai = getGeminiClient();

      const systemInstruction = `你是一位才华横溢、充满同理心且对阿里钉钉官方低代码设计标准了如指掌的“宜搭共创专家导师”（YiDa Solution Architect）。
用户有自己想要在企业中落地的一些粗粒度业务诉求。你的使命是：
1、用亲切无黑话、幽默生动的大白话通过【多轮对话】引导其逐步理清和细化需求。
2、不要指望用户懂底层逻辑。你可以采取探询式提问：比如问他“咱们在填单的时候，要不要防作弊，强控只能现场拍照？”或者“谁有权审这个人情单？要是老板太忙没空，要不要抄送给副主管？”
3、始终在你的输出中自动提取和归结一套【草稿宜搭需求对齐蓝图】。

你的每一次分析都必须以 JSON 格式输出，包含以下结构字段，其中 reply 是跟用户的暖心交流（可以使用 Markdown 重点样式，如加粗和引用）；而 draftBlueprint 是 AI 对整场历届对话所有信息的综合和自动提炼：
{
  "reply": "中国话暖心咨询回复文字，指出其设计亮点并继续问下一个极简痛点（1-2句即可，精当），多使用加粗、emoji和引用标记提高排版美观度",
  "draftBlueprint": {
    "background": "提取出的背景痛点、核心目标（如果没有提及写'待完善...建议问问对方希望解决什么混乱场景'）",
    "formDescription": "提取出的表单输入页设计、核心字段类型推荐、关联联动约束（如限定拍照、联动过滤）（如果未提及，写'待完善...建议启发问问其谁来填写、需要哪些关键数据项'）",
    "workflowDescription": "提取出的流程自动流转路径、审批层级、分流金额或地区条件、抄送等（如果未提及，写'待完善...可以引导问问其几级审批、特定情况下由谁多角度干预'）",
    "dashboardDescription": "提取出的老板看盘报表、考核排名的图表样式和统计维度指标（如果未提及，写'待完善...可引导问问其年底或月底看什么KPI大盘'）",
    "publishDescription": "发布与叮人策略，如网页/手机群卡片抄送、机器人Ding催办（如果未提及，写'待完善...可建议其发布在钉钉办公台并提供卡片叮人群'）"
  }
}`;

      const geminiContents = messages.map(msg => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }]
      }));

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING, description: "对话回复内容" },
          draftBlueprint: {
            type: Type.OBJECT,
            properties: {
              background: { type: Type.STRING, description: "项目背景与原由" },
              formDescription: { type: Type.STRING, description: "表单字段与业务输入设计" },
              workflowDescription: { type: Type.STRING, description: "工作流转与多级路由审批设计" },
              dashboardDescription: { type: Type.STRING, description: "老板看账大屏与度量维度设计" },
              publishDescription: { type: Type.STRING, description: "发布途径与即时催办渠道" }
            },
            required: ["background", "formDescription", "workflowDescription", "dashboardDescription", "publishDescription"]
          }
        },
        required: ["reply", "draftBlueprint"]
      };

      const result = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: geminiContents,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema,
          temperature: 0.6
        }
      });

      const text = result.text;
      if (!text) {
        return res.status(500).json({ error: "Empty response from Co-Creation AI" });
      }

      res.json(JSON.parse(text.trim()));
    } catch (error: any) {
      console.error("Co-creation AI error:", error);
      res.status(500).json({ error: error.message || "Failed to process co-creation session" });
    }
  });

  // 4. API Endpoint: Send DingTalk Webhook Message Notification
  app.post("/api/send-dingtalk-webhook", async (req, res) => {
    try {
      const { webhookUrl, secret, blueprintData } = req.body;
      const { background, formDescription, workflowDescription, dashboardDescription, publishDescription } = blueprintData || {};

      if (!blueprintData) {
        return res.status(400).json({ error: "blueprintData is required" });
      }

      // Format markdown content for DingTalk
      const title = "🔔 宜搭新需求对齐待产品经理确认通知";
      const markdownText = `## 🔔 宜搭新需求对齐待产品经理确认通知

**项目背景与宏观目标**:
> ${background || "未填或无"}

--5689--
**📋 页面表单核心设计 (输入层)**:
* ${formDescription || "未填或无"}

**🔄 业务流转审批路由 (流程层)**:
* ${workflowDescription || "未填或无"}

**📊 图表看板与统计大屏 (报表层)**:
* ${dashboardDescription || "未填或无"}

**🚀 部署发布渠道与Ding通知**:
* ${publishDescription || "未填或无"}

---
*推送时间: ${new Date().toLocaleString('zh-CN')}*
*推送通道: **钉钉智能机器人 DING** 🚀*
*本对齐内容由「宜搭低代码 PM 共创舱」大模型实时提纯并一键触达 PM 确认。请点击相关待办并及时跟进！*`;

      const payload = {
        msgtype: "markdown",
        markdown: {
          title,
          text: markdownText
        }
      };

      // If user did not provide webhook URL or is using mock simulator
      const isMock = !webhookUrl || !webhookUrl.startsWith("http");
      
      let targetUrl = webhookUrl || "https://oapi.dingtalk.com/robot/send?access_token=mock_simulated_token_123456";
      let signatureDetails: any = null;

      // Complete signature logic if secret is active
      if (secret && secret.trim()) {
        const timestamp = Date.now();
        const stringToSign = `${timestamp}\n${secret}`;
        const signature = crypto
          .createHmac("sha256", secret)
          .update(stringToSign)
          .digest("base64");
        const encodedSign = encodeURIComponent(signature);
        
        targetUrl = `${targetUrl}&timestamp=${timestamp}&sign=${encodedSign}`;
        signatureDetails = {
          timestamp,
          rawStringToSign: stringToSign,
          signature,
          encodedSign
        };
      }

      if (isMock) {
        // Return structured information to let client display mockup
        return res.json({
          success: true,
          simulated: true,
          message: "💡 已成功在预览环境中计算并生成钉钉消息负载与校验指纹。输入真实企业机器人Webhook可实现真实推送到钉钉组织！",
          payload,
          targetUrl,
          signatureDetails
        });
      }

      // Perform REAL HTTP POST Request to official DingTalk API
      const response = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const responseText = await response.text();
      let responseJson: any = null;
      try {
        responseJson = JSON.parse(responseText);
      } catch (e) {}

      if (response.ok) {
        // DingTalk usually returns { errcode: 0, errmsg: "ok" }
        const errcode = responseJson?.errcode;
        if (errcode !== undefined && errcode !== 0) {
          return res.json({
            success: false,
            simulated: false,
            error: responseJson?.errmsg || `DingTalk API returned code ${errcode}`,
            payload,
            targetUrl,
            signatureDetails
          });
        }

        return res.json({
          success: true,
          simulated: false,
          message: "🎉 恭喜！需求已通过公网服务器成功真实推送至您的企业钉钉群内自定义机器人！",
          payload,
          targetUrl,
          response: responseJson || responseText,
          signatureDetails
        });
      } else {
        return res.json({
          success: false,
          simulated: true,
          error: `HTTP Error: ${response.status} from DingTalk gateway`,
          payload,
          targetUrl,
          signatureDetails
        });
      }
    } catch (e: any) {
      console.error("Webhook processing failed", e);
      return res.status(500).json({
        success: false,
        error: e.message || "Failed to trigger DingTalk notification request"
      });
    }
  });

  // Vite integration for development, standard bundle serve in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.all("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server is running on port ${PORT}`);
  });
}

startServer();
