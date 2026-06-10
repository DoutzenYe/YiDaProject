import { BlueprintData } from "./types";

export const PRESET_BLUEPRINTS: Record<string, BlueprintData> = {
  office_supplies: {
    analysis: {
      corePainPoints: [
        "微信/口头沟通混乱，无书面或系统痕迹，导致月末对账困难",
        "缺乏前置审批把关，员工过度领用，行政成本上升",
        "库存管理完全手工化，无法实时掌控余量，采购滞后频发"
      ],
      domainBoundary: "本应用仅围绕办公用品的‘申请领用’、‘库存台账录入’和‘库存不足自动报警’，不涉及企业外部采购的支付和供应商管理财务线。",
      targetUsers: ["企业全体员工 (发起端)", "部门主管/部门经理 (审批端)", "行政库管员小李 (库存盘点端)", "行政经理/老板 (报表决策端)"],
      yidaValue: "宜搭提供了原生与钉钉通讯录绑定的表单审批流，可在10分钟内搭好并直接投递在企业钉钉工作台，并可通过内置连接器自动向行政群内推送补货通知，完美代替纸质Excel。"
    },
    yidaForm: {
      title: "办公用品领用申请单",
      description: "用于企业员工日常办公消耗品、IT配件及办公耗材的领用申请与库存核销。",
      fields: [
        { name: "领用人", type: "成员", isRequired: true, description: "默认调取当前登录人，不可修改" },
        { name: "所属部门", type: "部门", isRequired: true, description: "系统根据直属主管自动带出" },
        { name: "领用物品分类", type: "下拉单选", isRequired: true, description: "绑定物料主数据：文具/纸张/数码配件/生活日常" },
        { name: "明细：物品名称", type: "下拉单选", isRequired: true, description: "子表单：根据分类联动，获取库存余量提示" },
        { name: "明细：领用数量", type: "数值", isRequired: true, description: "限制不允许输入负数和零，默认为1" },
        { name: "申请原因说明", type: "多行文本", isRequired: false, description: "如领用IT昂贵设备，建议详细描述说明" },
        { name: "预计总金额", type: "金额", isRequired: true, description: "通过关联物料单价，公式自动生成：单价 * 数量" }
      ]
    },
    yidaWorkflow: [
      { nodeName: "员工发起领用", nodeType: "发起人", assignee: "全体员工", conditionRule: "无限制" },
      { nodeName: "直属主管审批", nodeType: "审批人", assignee: "发起人的一级直属主管", conditionRule: "直接流转，核对员工领用合理性" },
      { nodeName: "超150元限额判定", nodeType: "条件分支", assignee: "系统自动触发", conditionRule: "若 '预计总金额' >= 150元" },
      { nodeName: "部门经理二级复核", nodeType: "审批人", assignee: "发起人的部门总监/二级主管", conditionRule: "预计总金额 >= 150元时，由总监审批" },
      { nodeName: "库管员出库核销", nodeType: "审批人", assignee: "行政库管员 (小李)", conditionRule: "审核发放并实际办理库存出库登记" },
      { nodeName: "自动抄送/完成", nodeType: "抄送人", assignee: "发起人、财务部", conditionRule: "完成领用并从台账扣减" }
    ],
    yidaDashboard: {
      title: "企业办公领用分析仪表盘",
      charts: [
        { chartTitle: "今日领用申请总额", chartType: "指标看板", dimension: "申请日期-今日", measure: "合计金额", purpose: "实时监控单日行政耗材开销热度" },
        { chartTitle: "各部门领用大户排行榜", chartType: "柱状图", dimension: "领用部门", measure: "累计领用总金额", purpose: "对比分析各部门开销合理性，精准实施节约计划" },
        { chartTitle: "物料领用分类占比", chartType: "饼图", dimension: "物料分类", measure: "领用数量/总价值", purpose: "了解哪些耗材属于高频消耗，作为季度采购依据" },
        { chartTitle: "库存预警清单", chartType: "列表", dimension: "物料名称", measure: "当前库存数 (<= 10)", purpose: "展示警报，督促库管员立刻开展补货流程" }
      ]
    },
    databaseIntegration: {
      tables: [
        { tableName: "office_supplies_catalog", primaryKey: "item_id (物品唯一编号)", foreignKeys: "关联库存明细" },
        { tableName: "supply_claim_records", primaryKey: "claim_id (申领单单号)", foreignKeys: "item_id 关联 catalog 表" },
        { tableName: "inventory_ledger", primaryKey: "ledger_id (盘点序列)", foreignKeys: "item_id 关联物品库表" }
      ],
      connectors: [
        "钉钉群机器人连接器 (低于10个时自动在‘行政补货通知群’发卡片消息)",
        "钉钉待办连接器 (自动生成待出库任务派发给库管小李)"
      ]
    },
    pmTactics: [
      { phase: "首期沟通", action: "使用‘倒推出表单’的话术，避免和库管员讨论SQL范式关系", userQuestion: "老师，如果您月底要做一份表格向老板汇报库存去向，这表格最左边的头三列应该是什么？我们就设计这几个表单项。" },
      { phase: "共创对齐", action: "在宜搭工作台直接建立分支条件并展示流转逻辑", userQuestion: "当领用金额超过150块钱时，除了您自己，还有哪个级别的人必须要看这项消费？我们要增加分支条件审批节点。" },
      { phase: "测试UAT", action: "快速将1.0临时应用发布在特定钉钉群，安排行政现场发起体验", userQuestion: "小李安装这个应用，现场领一支中性笔走一下流转，整个手机填写配合流程消耗了你多少秒时间？" }
    ]
  },
  travel_expense: {
    analysis: {
      corePainPoints: [
        "事前申请与事后报销撕裂，靠线下人工记忆对比，容易导致虚假报销",
        "超标预算控制靠手工报表事后追溯，容易引发纠纷",
        "手工记账效率极低，数据容易录错"
      ],
      domainBoundary: "本应用涵盖‘出差事前申请’、‘出差编号生成’、‘事后关联消费报销’及‘超额加设审批审批流程’，财务最终出纳打款仍建议在外部网银/财务系统操作，本系统仅通过API回传凭证。",
      targetUsers: ["出差员工 (申请/报销端)", "直属主管 (业务把关)", "财务会计/出纳 (合规审核)", "财务总监 (超额特别审核)"],
      yidaValue: "低代码应用可利用‘表单关联数据源’能力，在“报销单”中直接点击下拉带出未销账的“差旅申请单”，实现预算和花费的100%锁链强绑定。"
    },
    yidaForm: {
      title: "出差报销一体化申请",
      description: "一站式解决员工出差预算审批及后续差物消费核销合规对账。",
      fields: [
        { name: "关联差旅申请", type: "业务关联单", isRequired: true, description: "加载该员工所有已同意的差旅申请单列表" },
        { name: "原始出差预算", type: "金额", isRequired: true, description: "由选中的申请单联动自动带出，不允许修改" },
        { name: "报销总金额", type: "金额", isRequired: true, description: "明细行中所有交通、住宿、餐费发票总和" },
        { name: "发票上传 (OCR)", type: "图片", isRequired: true, description: "支持上传发票，自动识别发票真伪与去重" },
        { name: "是否超额", type: "下拉单选", isRequired: true, description: "公式判定：若 (报销总金额 / 预算金额) > 1.2，则自动标记为‘是’" },
        { name: "超额原因解释", type: "多行文本", isRequired: false, description: "如超额选项勾选了‘是’，此项转为必填，说明缘由" }
      ]
    },
    yidaWorkflow: [
      { nodeName: "出差返程发起报销", nodeType: "发起人", assignee: "出差员工", conditionRule: "必须关联已有出差编号" },
      { nodeName: "部门直属主管审核", nodeType: "审批人", assignee: "业务第一主管", conditionRule: "核对差旅行程报告完成度" },
      { nodeName: "预算判定路由", nodeType: "条件分支", assignee: "系统底层算法", conditionRule: "超支比例超预算20%" },
      { nodeName: "财务总监重大额度审批", nodeType: "审批人", assignee: "财务一级总监", conditionRule: "判定条件为：'是否超额' 等于 '是'" },
      { nodeName: "财务账目初核", nodeType: "审批人", assignee: "财务出纳/会计", conditionRule: "若未超支，则直接由此阶段对票出账" },
      { nodeName: "接口回传记账并通知", nodeType: "结束", assignee: "ERP接口自动调用", conditionRule: "自动抛账入库，并群发支付打款回显" }
    ],
    yidaDashboard: {
      title: "全公司差旅损耗实时监控台",
      charts: [
        { chartTitle: "月度差旅费用总耗损", chartType: "指标看板", dimension: "报销年月-当前", measure: "报销实付总额", purpose: "跟进财务本季度可用库存现金流比例" },
        { chartTitle: "各部门超预算发生比例", chartType: "柱状图", dimension: "项目对应部门", measure: "超支笔数排行", purpose: "哪个部门经常不按预算规划乱花，重点进行季度约谈" },
        { chartTitle: "差旅消费结构分布", chartType: "饼图", dimension: "发票费用分类 (机票/高铁/酒店...)", measure: "费用总合", purpose: "决定是否与连锁酒店/机票服务商签署企业战略大客户合作" }
      ]
    },
    databaseIntegration: {
      tables: [
        { tableName: "travel_plan_apply", primaryKey: "travel_no (出差序列)", foreignKeys: "关联后续报销对账单" },
        { tableName: "expense_reimbursement", primaryKey: "reimb_no (报销流水)", foreignKeys: "travel_no 绑定申请单" }
      ],
      connectors: [
        "财务ERP（用友/金蝶）集成连接器 (在结束节点调用，将报销流水直接生成ERP凭证卡片)",
        "钉钉闪送发票连接器 (直接拉取钉钉卡包里员工保存的高清电子发票)"
      ]
    },
    pmTactics: [
      { phase: "首期探询", action: "以用户的切身报账体验切入，绝不谈论API接口名", userQuestion: "对出差人员来说，贴发票、计算超不超支最磨人。如果我们在宜搭做一个拍照发票识别按钮，帮大家省去手动算发票的时间，大家配合度会不会很高？" },
      { phase: "共创对齐", action: "跟财务总监直接确定超标红线", userQuestion: "当实际花销比预算高出百分之多少的时候，您希望财务系统拉响红牌，必须过您的特批？" }
    ]
  },
  site_inspection: {
    analysis: {
      corePainPoints: [
        "工地现场隐患用微信群拍照，极易刷屏沉底",
        "无法精准溯源工地的具体位置与责任整改，存在安全合规风险",
        "问题派单无闭环、无延时预警，技术整改响应极慢"
      ],
      domainBoundary: "用于工程工地的现场巡检和排故过程录入。设备备件订购与工程施工分包等大型上下游账目不在此处流转处理。",
      targetUsers: ["一线巡检检测工 (提单者)", "属地责任工程师 (整改接单人)", "巡检主管 (二级监控验收人)"],
      yidaValue: "宜搭原生在钉钉APP内运作，支持移动定位、现场手机拍照防伪上传、无缝派发即时钉钉待办。这些特性极度契合工地流动作业。"
    },
    yidaForm: {
      title: "工程现场巡检隐患排查表",
      description: "巡检员在基建、工地或设备现场实时记录发现的安全隐患与故障，并流派指派工单。",
      fields: [
        { name: "巡检项目名称", type: "下拉单选", isRequired: true, description: "绑定当前全国开工项目基础库" },
        { name: "隐患照片现场上传", type: "图片", isRequired: true, description: "设定‘必须现场拍照’，限制不允许从手机相册选取本地图，防止舞弊" },
        { name: "GPS高精度网定位", type: "定位", isRequired: true, description: "自动获取经纬度及对应城市并强制锁定，防止员工隔空打卡提单" },
        { name: "隐患分类及描述", type: "下拉单选", isRequired: true, description: "电气故障/结构损毁/临电不合规/其他" },
        { name: "整改负责人(自动指派)", type: "成员", isRequired: true, description: "联动项目维保人员，根据隐患分类及项目名自动匹配该地区维保工程师" }
      ]
    },
    yidaWorkflow: [
      { nodeName: "发现安全隐患提单", nodeType: "发起人", assignee: "巡检排雷工", conditionRule: "记录现场异常" },
      { nodeName: "整改工程师接单处理", nodeType: "审批人", assignee: "属地派工单对应工程师", conditionRule: "自动下发钉钉卡片，工程师需在手机上传‘整改后比对图’并提交" },
      { nodeName: "发现人原位现场核对", nodeType: "审批人", assignee: "原隐患发起人", conditionRule: "回到现场查验效果，若点击‘不合格’，流转倒退回‘接单处理’项重做" },
      { nodeName: "验收归档与数据统计", nodeType: "结束", assignee: "巡检总办主管", conditionRule: "最终系统关闭工单" }
    ],
    yidaDashboard: {
      title: "全国工地安全隐患数字驾驶舱",
      charts: [
        { chartTitle: "今日新增安全隐患数", chartType: "指标看板", dimension: "今日提单", measure: "单量统计 (高红/黄色预警)", purpose: "及时掌控当前各处工期中产生的合规漏洞量" },
        { chartTitle: "各区域工单平均闭环时长", chartType: "柱状图", dimension: "华东/华北/华南/西南", measure: "平均闭环耗时 (小时)", purpose: "督促维保效率落后的一线分部负责人" },
        { chartTitle: "隐患安全高发类型", chartType: "饼图", dimension: "故障分类", measure: "故障数量", purpose: "判断是现场私拉乱接电较多还是脚手架未搭好较多，用以更新员工培训教材" }
      ]
    },
    databaseIntegration: {
      tables: [
        { tableName: "site_projects_list", primaryKey: "project_id (工程序列)", foreignKeys: "关联施工责任人" },
        { tableName: "inspection_tickets", primaryKey: "ticket_id (工单唯一序列)", foreignKeys: "project_id 绑定项目表" }
      ],
      connectors: [
        "钉钉群联动机器人 (工单流转到整改人时，群里艾特对方并生成任务日历卡片)",
        "高德地图API逆地址解译器 (将定位GPS经纬度自动转化为汉字‘XX路XX项目标段’)"
      ]
    },
    pmTactics: [
      { phase: "首期探询", action: "解决高频提单操作的门槛，降低工人方案抵触情绪", userQuestion: "师傅，在漫天灰尘的工地上，如果你要打字打十多行，你肯定很烦，那如果我们把你常用的话做成快捷选项（例如‘临电异常’等），一键就能勾选，再配上只要拍个照，你会乐意用吗？" },
      { phase: "业务对齐", action: "确定责任人倒逼模型", userQuestion: "如果现场分包商工程师收到隐患通知，24小时不确认，你们希望这个警报发给他的哪一级老板来处理？" }
    ]
  },
  customer_complaints: {
    analysis: {
      corePainPoints: [
        "投诉全部在Excel游走，研发对客服的投诉毫无体感，推诿推三阻四",
        "客诉延误（SLA）无自动化跟踪警报，导致客户退单，引发流失纠纷",
        "缺乏客服回访机制，解决成效好坏完全没有指标度量"
      ],
      domainBoundary: "涵盖从‘外呼/外部投诉登记’、‘客诉分流（软硬件、意见）’、‘时效性警报追踪（SLA）’到‘回访评分对账’。客诉涉诉的法务诉讼不含在低代码流转域内。",
      targetUsers: ["一线呼叫中心/客服代表 (提单端)", "技术保障组/研发排障主管 (处理端)", "客服总监/大区经理 (监控主管)"],
      yidaValue: "钉钉宜搭拥有强大的‘时序自动化（SLA触发器）’：在系统超过2小时未接单时，可在钉钉自动化催办或者钉消息大轰炸，强制拉快交付时钟，保障客户服务信誉。"
    },
    yidaForm: {
      title: "客户投诉管理与时效工单",
      description: "用于保障客户反馈2小时响应机制，实现客诉分流、急速排障及服务质量量化考核。",
      fields: [
        { name: "投诉日期和时间", type: "日期", isRequired: true, description: "精确到分秒，系统在提单时默认全自动捕获" },
        { name: "投诉用户标签", type: "下拉单选", isRequired: true, description: "VIP白金客户/普通商户/个人低频用户 (重要级别分流依据)" },
        { name: "投诉类型分配", type: "下拉单选", isRequired: true, description: "软件死锁/硬件包裹损毁/物流延误/意见吐槽" },
        { name: "客诉事件主详情", type: "多行文本", isRequired: true, description: "写明客户诉求核心描述以及购买商品的单号" },
        { name: "故障指派处理人", type: "成员", isRequired: true, description: "由客服根据故障类型在钉钉组织树一键勾选，默认为该故障专项接口人" },
        { name: "2小时SLA响应标志", type: "单行文本", isRequired: true, description: "隐藏属性：记录技术是否按时接提单。超时则自动变更置为‘已超时触发催办’" }
      ]
    },
    yidaWorkflow: [
      { nodeName: "客服录入客诉", nodeType: "发起人", assignee: "客服代表小李", conditionRule: "录入时选择投诉分流方向" },
      { nodeName: "分配工程师时效排查", nodeType: "审批人", assignee: "对应的研发/技术运维岗", conditionRule: "SLA判定：2小时必须点‘接单响应’并给出初诊策略，否则系统强制往钉群内发布报警" },
      { nodeName: "回访满意度核销评价", nodeType: "审批人", assignee: "原提单客服小小", conditionRule: "完成排故后，客服必须向投诉人致电回访，录入客户评定星级才允许结单" }
    ],
    yidaDashboard: {
      title: "全天候客诉保障中心作战大屏",
      charts: [
        { chartTitle: "今日客诉提报实时总量", chartType: "指标看板", dimension: "当天数据", measure: "累计提报工单笔数", purpose: "实时获知是否发生大面积系统崩溃或断货等极端事件" },
        { chartTitle: "研发个人SLA响应超时率排行", chartType: "柱状图", dimension: "技术工程师姓名", measure: "超时件数/总件数", purpose: "作为月度OKR及核心kpi扣奖依据，彻底整治推诿现象" },
        { chartTitle: "客诉满意度评价占比", chartType: "饼图", dimension: "评价星级 (1星 - 5星)", measure: "数量百分比", purpose: "监督客服及技术整改效果的根本群众投票指标" }
      ]
    },
    databaseIntegration: {
      tables: [
        { tableName: "customer_complaint_tickets", primaryKey: "ticket_sn (工单串码)", foreignKeys: "关联分配履历表" },
        { tableName: "customer_sla_logs", primaryKey: "log_id (时序流水)", foreignKeys: "ticket_sn 绑定" }
      ],
      connectors: [
        "钉钉群多端卡片轰炸连接器 (触发时给对应技术研发组群发带有加急标签的消息卡片)",
        "企业内部CRM系统数据拉取连接器 (直接根据填写的卡号或单号同步出客户在CRM的总消费和VIP会员评级)"
      ]
    },
    pmTactics: [
      { phase: "首期沟通", action: "以解决技术推诿作为抓手，拉技术和客服一起对齐宜搭数据流", userQuestion: "技术老师们，如果我们能让宜搭在大屏上透明列出‘各个问题的平均处理用时排行’，而客服在派单时也打通CRM，不再手动写错单号，这样能帮大家减少50%无谓的踢皮球对账吗？" },
      { phase: "共创探查", action: "设定绝对量尺，防范模糊争议", userQuestion: "‘处理好’这个概念对客户是不统一的。我们把结单条件定为‘电话回访里顾客明确表示不退单且评分大于等于3星’，技术老师您觉得这个标准合适吗？" }
    ]
  }
};
