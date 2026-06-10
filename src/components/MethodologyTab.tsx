import { useState } from "react";
import { 
  Layers, 
  MessageSquareText, 
  LayoutDashboard, 
  Sparkles, 
  CheckCircle2, 
  ChevronRight, 
  ArrowRight,
  Zap,
  Award
} from "lucide-react";
import { METHODOLOGY_CARDS, CONTRAST_MATRIX } from "../data";

export default function MethodologyTab() {
  const [activeCardList, setActiveCardList] = useState<number | null>(null);
  const [selectedSolution, setSelectedSolution] = useState<number | null>(0);

  // Map icon names to lucide react components
  const getIcon = (name: string) => {
    switch (name) {
      case "Layers":
        return <Layers className="h-6 w-6 text-blue-600" />;
      case "MessageSquareText":
        return <MessageSquareText className="h-6 w-6 text-sky-600" />;
      case "LayoutDashboard":
        return <LayoutDashboard className="h-6 w-6 text-teal-600" />;
      case "Sparkles":
        return <Sparkles className="h-6 w-6 text-violet-600" />;
      default:
        return <Sparkles className="h-6 w-6 text-blue-600" />;
    }
  };

  return (
    <div id="methodology-section" className="space-y-10 animate-fade-in">
      {/* Top Banner introducing the philosophy */}
      <div id="intro-banner" className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 p-8 text-white shadow-lg">
        <div id="intro-glow" className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-blue-500 opacity-20 blur-2xl"></div>
        <div id="intro-glow-2" className="absolute -bottom-12 -left-12 h-44 w-44 rounded-full bg-indigo-500 opacity-20 blur-2xl"></div>
        
        <div id="intro-badge" className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/30 px-3 py-1 text-xs font-semibold tracking-wide text-white backdrop-blur-md">
          <Zap className="h-3.5 w-3.5 text-yellow-300" />
          低代码时代的产品经理新思维
        </div>
        
        <h1 id="intro-title" className="mt-4 font-sans text-3xl font-bold tracking-tight sm:text-4xl">
          如何将“IT产品经理”与“业务用户”沟通效率最大化？
        </h1>
        <p id="intro-desc" className="mt-3 max-w-3xl text-blue-100 sm:text-lg">
          以<strong>钉钉宜搭 (DingTalk YiDa)</strong>低代码平台为核心案例，分享我们是如何通过
          <span className="text-white font-medium">「组件级拖拉拽即时反馈」</span>与
          <span className="text-white font-medium">「去技术黑话情境对齐」</span>，将传统的“扯皮需求漏斗”升级为<strong>“10分钟在线敏捷共创”</strong>，保证需求不仅对齐，更是精准落地。
        </p>
      </div>

      {/* Grid of Core Philosophies */}
      <div id="method-grid-section" className="space-y-6">
        <h2 id="method-title-heading" className="font-sans text-xl font-bold text-gray-900 border-l-4 border-blue-600 pl-3">
          宜搭低代码需求共创四大底层金律
        </h2>
        
        <div id="method-cards-grid" className="grid gap-6 md:grid-cols-2">
          {METHODOLOGY_CARDS.map((card, idx) => (
            <div 
              id={`method-card-${idx}`}
              key={idx}
              className={`group flex flex-col justify-between rounded-xl bg-white p-6 shadow-sm border border-gray-100 transition-all duration-300 hover:shadow-md hover:border-blue-200 cursor-pointer ${activeCardList === idx ? 'ring-2 ring-blue-500 border-transparent bg-blue-50/20' : ''}`}
              onClick={() => setActiveCardList(activeCardList === idx ? null : idx)}
            >
              <div id={`card-top-${idx}`}>
                <div id={`card-icon-container-${idx}`} className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-50 group-hover:bg-blue-50 transition-colors">
                  {getIcon(card.icon)}
                </div>
                <h3 id={`card-title-${idx}`} className="mt-4 font-sans text-lg font-bold text-gray-800 group-hover:text-blue-700 transition-colors">
                  {idx + 1}. {card.title}
                </h3>
                <p id={`card-desc-${idx}`} className="mt-2 text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                  {card.desc}
                </p>
              </div>
              <div id={`card-footer-${idx}`} className="mt-4 flex items-center text-xs font-semibold text-blue-600 group-hover:translate-x-1 transition-transform">
                <span>{activeCardList === idx ? "收起深入剖析" : "点击查看沟通策略"}</span>
                <ChevronRight className="ml-1 h-3.5 w-3.5" />
              </div>

              {activeCardList === idx && (
                <div id={`card-details-${idx}`} className="mt-4 rounded-lg bg-blue-50/50 p-4 border border-blue-100 text-xs text-gray-700 space-y-2 animate-fade-in">
                  <div className="font-bold text-blue-800">🎯 PM实操避雷指引：</div>
                  {idx === 0 && (
                    <p><strong>不画静态原型：</strong> 直接拉着用户，登录钉钉宜搭测试空间，新建一个空白应用。当着业务经理的面，拖入[下拉单选]、[数字金额]，直接测试流程。现场确定“这里是不是你想要的字样？”，修改仅需2秒钟。</p>
                  )}
                  {idx === 1 && (
                    <p><strong>坚决不谈数据库：</strong> 业务员无法理解“单选值要不要转成整型”或者“数据表需要做三范式关联”。PM要在本子上写“员工”和“所领鼠标”，当面说：“每次李四领鼠标，后台账本上李四那一栏就会写一条记录，剩下的鼠标就会减少，对吗？”</p>
                  )}
                  {idx === 2 && (
                    <p><strong>以报表促表单：</strong> 很多时候业务不知道要填什么。PM切入宜搭可以用“倒推法”：先问老板季度大会需要看到什么大屏（比如各个部门的笔本花销排行）。然后对用户说：“看，为了做出这个漂亮的柱状图，我们领用时必须要让员工选‘所属部门’和‘物品单价’，这两个必须设为必填。”</p>
                  )}
                  {idx === 3 && (
                    <p><strong>“即搭即用”建立信任：</strong> 传统开发提PRD到上线要等两三个月，上线后业务主管兴趣全无。而使用宜搭，下午4点沟通，5点半直接生成流程卡片发在钉钉里给用户测试，高频敏捷循环能十倍放大业务配合度！</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Traditional vs Low-code co-creation table */}
      <div id="contrast-section" className="space-y-6">
        <div id="contrast-header" className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="contrast-title" className="font-sans text-xl font-bold text-gray-900 border-l-4 border-blue-600 pl-3">
            沟通对齐效率颠覆契机：传统IT vs 宜搭低代码共创
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 border border-emerald-200">
            <Award className="h-3.5 w-3.5" />
            效率提升平均高达 80%
          </span>
        </div>

        <div id="contrast-table-container" className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div id="contrast-sub-container" className="overflow-x-auto">
            <table id="contrast-table" className="w-full border-collapse text-left text-sm text-gray-500">
              <thead id="contrast-header-row" className="bg-gray-50 font-sans text-xs font-semibold tracking-wider text-gray-700 uppercase border-b border-gray-200">
                <tr>
                  <th scope="col" className="px-6 py-4">特征对比</th>
                  <th scope="col" className="px-6 py-4 text-red-600">传统PM沟通机制 (易失真)</th>
                  <th scope="col" className="px-6 py-4 text-rgb-blue text-blue-600">宜搭低代码协同方案 (精准)</th>
                  <th scope="col" className="px-6 py-4">落地核心价值</th>
                </tr>
              </thead>
              <tbody id="contrast-body" className="divide-y divide-gray-200">
                {CONTRAST_MATRIX.map((row, idx) => (
                  <tr id={`contrast-row-${idx}`} key={idx} className="hover:bg-gray-50/50 transition-colors">
                    <td id={`contrast-cell-item-${idx}`} className="px-6 py-4 font-semibold text-gray-900 whitespace-nowrap bg-gray-50/30">
                      {row.dimension}
                    </td>
                    <td id={`contrast-cell-trad-${idx}`} className="px-6 py-4 text-gray-600">
                      <div className="flex items-start gap-2">
                        <span className="mt-1 flex h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                        <span>{row.traditional}</span>
                      </div>
                    </td>
                    <td id={`contrast-cell-yida-${idx}`} className="px-6 py-4 text-gray-900 font-medium">
                      <div className="flex items-start gap-2">
                        <span className="mt-1 flex h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                        <span>{row.yidaWay}</span>
                      </div>
                    </td>
                    <td id={`contrast-cell-benefit-${idx}`} className="px-6 py-4">
                      <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                        {row.benefit}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Case Study Case Flow */}
      <div id="case-study-highlight" className="rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50/80 to-indigo-50/50 p-6">
        <h3 id="highlight-header" className="font-sans text-lg font-bold text-gray-900 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-blue-600" />
          钉钉宜搭的核心优势：连接钉钉生态
        </h3>
        <p id="highlight-p" className="mt-2 text-sm text-gray-700 leading-relaxed">
          宜搭不仅仅是一个单一的表单工具，它是钉钉生态的加速器。
          它天生打通了<strong>钉钉组织通讯录</strong>（免去复杂的角色架构同步）、<strong>钉钉消息流与机器人卡片</strong>（实现即时工作流消息通知）、以及<strong>钉钉日程与音视频会议</strong>。
          PM应该引导业务侧充分挖掘这些“钉钉红利”，通过组织协同，实现真正的流程驱动业务。
        </p>
        <div id="highlight-bullets" className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-2 bg-white rounded-lg p-3 border border-blue-100 shadow-xs">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-xs">A</div>
            <div>
              <div className="text-xs font-bold text-gray-900">组织免同步</div>
              <div className="text-[10px] text-gray-500">员工层级全自动获取</div>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white rounded-lg p-3 border border-blue-100 shadow-xs">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-100 text-sky-700 font-bold text-xs">B</div>
            <div>
              <div className="text-xs font-bold text-gray-900">群里直接审</div>
              <div className="text-[10px] text-gray-500">免跳应用直接沟通交互</div>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white rounded-lg p-3 border border-blue-100 shadow-xs">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 text-teal-700 font-bold text-xs">C</div>
            <div>
              <div className="text-xs font-bold text-gray-900">极简低代码大屏</div>
              <div className="text-[10px] text-gray-500">拖拉拽1小时快速决策</div>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Requirements Intake Upgrade Playbook */}
      <div id="solution-playbook" className="space-y-6 pt-4 border-t border-slate-100">
        <h2 id="playbook-title" className="font-sans text-xl font-bold text-gray-900 border-l-4 border-orange-500 pl-3">
          🔥 钉钉宜搭需求收集四大“数字化与AI”进化方案 (Better Solutions)
        </h2>
        <p className="text-sm text-gray-600 leading-relaxed">
          针对您自用并推荐的<strong>「PM 3问/3要素对齐」</strong>工作提纲，我们为您归纳并设计了以下四套可在钉钉宜搭或配合AI实现10倍时效扩容的升级体系。点击下方方案，查看具体的宜搭配置、落地效果与技术实施细节：
        </p>

        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          {[
            {
              title: "① 宜搭自建在线收集中心",
              subtitle: "“用原生的宜搭管理宜搭”",
              icon: <Layers className="h-5 w-5 text-orange-600" />,
              badge: "去文档/防漏失",
              details: {
                logic: "在宜搭内直接新建一个物理表，并对外生成钉钉自主分发链接。包含您提炼的 1、2.1（表单）、2.2（流程）、2.3（报表）、3（渠道）五个结构化多行文本与选项组件。",
                advantage: "告别微信、文档和线下口头无序沟通，历史需求在宜搭管理后台一键拉出Excel。提报后可自动触发钉钉待办，拒绝信息漏斗。",
                yidaTips: "推荐开启「限定人填写」并绑定钉钉组织成员组件。提交后自动路由至PM初审，完成业务到IT的数据闭环。"
              }
            },
            {
              title: "② AI 智能大白话翻译接口",
              subtitle: "“AI助PM一键元数据化”",
              icon: <Sparkles className="h-5 w-5 text-purple-600" />,
              badge: "大模型/一键转化",
              details: {
                logic: "业务方如果抗拒结构化，可直接在“大白话文本域”输入一段混沌微信吐槽。后台挂载我们编写的 Gemini 2.5-flash AI 接口（或宜搭连接器AI节点）进行意图拦截与翻译。",
                advantage: "一毫秒提取出背景目的、物理表所需字段格式、多级审批分支及统计图表类型，产品经理不用再手动提炼PRD，直接在宜搭拉组件。",
                yidaTips: "可由宜搭「连接器API」调用外部AI云服务，并将返回的JSON数据解析填充回前端级表单。"
              }
            },
            {
              title: "③ 「以终为始」维度倒推卡",
              subtitle: "“用老板报表反推表单必填项”",
              icon: <LayoutDashboard className="h-5 w-5 text-teal-600" />,
              badge: "逆向设计/减杂质",
              details: {
                logic: "在提单界面首先提供「预置大盘图表模板组件」（如按项目、按金额、按时长）。让用户像拼乐高一样选择“老板想看哪几个图”。",
                advantage: "只要用户选择‘想在月报上看到部门领用PK柱状图’，系统便自动高亮必填‘领用人部门’。从而从‘产出层’硬性卡点‘输入层’，用户能秒懂字段必填的意义。",
                yidaTips: "利用宜搭的「表单联动规则」以及隐藏/显示公式，实现根据勾选大盘图表自动展开所缺少的收集字段。"
              }
            },
            {
              title: "④ 钉钉卡片交互式快速DING人",
              subtitle: "“利用钉钉超级底座红利”",
              icon: <MessageSquareText className="h-5 w-5 text-sky-600" />,
              badge: "强拉通/零延迟",
              details: {
                logic: "对于加急需求(P0)，宜搭提交成功后不仅发邮件，更可瞬间在对应的PM敏捷沟通群里用【机器人卡片】发布该需求的卡片简报。",
                advantage: "研发或PM在大脑不需要切软件、甚至无需跳转电脑，直接在钉钉群消息框点击‘认领’或‘一键排期’完成反馈，协同效率飞跃。",
                yidaTips: "在宜搭流程中配置【发送钉钉互动卡片】节点，绑定按钮点击回调更新表单行状态。"
              }
            }
          ].map((sol, index) => {
            const isSelected = selectedSolution === index;
            return (
              <div
                key={index}
                className={`flex flex-col justify-between rounded-xl p-5 border text-left cursor-pointer transition-all duration-200 ${
                  isSelected
                    ? "bg-orange-50/50 border-orange-400 ring-2 ring-orange-400/50 shadow-sm"
                    : "bg-white border-slate-100 hover:border-slate-300 hover:shadow-xs"
                }`}
                onClick={() => setSelectedSolution(isSelected ? null : index)}
              >
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <div className="p-1 px-1.5 rounded-lg bg-orange-100/60 shrink-0">
                      {sol.icon}
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                      {sol.badge}
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-slate-800 leading-snug">{sol.title}</h3>
                  <p className="text-[10px] text-slate-500 mt-1">{sol.subtitle}</p>
                </div>
                
                <div className="mt-4 flex items-center justify-between text-[11px] font-semibold text-slate-600">
                  <span>{isSelected ? "收起配置详情" : "查看解决方案"}</span>
                  <ChevronRight className={`h-3 w-3 transition-transform ${isSelected ? "rotate-90 text-orange-600" : ""}`} />
                </div>
              </div>
            );
          })}
        </div>

        {selectedSolution !== null && (
          <div className="bg-orange-50/25 border border-orange-100 rounded-xl p-5 animate-fade-in space-y-3.5 text-left">
            {[
              {
                title: "① 在线统一收集中心：用宜搭自建低代码生命周期管理应用",
                logic: "在钉钉宜搭自主搭建一个「宜搭需求收集系统」。彻底告别零散的Word、脑图及微信碎谈。业务方直接通过钉钉访问此表单进行自主提单：",
                design: "【表单配置】推荐使用宜搭字段：需求名称 (单行文本) | 所属业务领域 (下拉单选) | 业务背景 (多行文本) | 【表单-流程-报表】三板斧描述 (子表组明细) | 推荐优先度 (下拉单选)。",
                advantage: "【宜搭流程】提交后自动路由给IT低代码专家/产品经理进行「首期对齐与方案物化」，通过后分配开发认领，上线后一键更新。需求生命周期完完全全100%线上闭环留痕。"
              },
              {
                title: "② AI 大白话翻译接口：Gemini 驱动的需求自动元数据提炼网关",
                logic: "许多部门负责人（特别是工地领班或传统车间主任）由于不懂低代码专业术语，非常抗拒格式化填单，只会在群里吼：‘领本子不核对、领太多、想要大屏看谁最浪费！’",
                design: "【技术方案】引入我们的「AI一键秒级生成蓝图」底层机制。借助宜搭连接器 API，一键把大白话文本发送至后端 Gemini-2.5-flash 大模型。AI 会秒级将其翻译解构成符合宜搭规范的：1. 表单字段（数值、多单选、限制条件）；2. 工作流判定（金金钱分支或审批人角色）；3. 报表所需维度指标并自动填充回宜搭表单中！",
                advantage: "【核心效果】业务主管享受最极致的大白话填写体验，而低代码 PM 或开发直接获取 100% 格式化的组件蓝图元数据。既降低了用户心智门槛，又为PM省去了繁重的手工梳理工作。"
              },
              {
                title: "③ “以终为始”倒推法：指标和看盘图表反推表单字段",
                logic: "最核心的痛点：业务提单时，经常遗漏字段。比如想要“按按部门分类看本周隐患按时整改关闭率”。但填单时根本没有记录“隐患整改完成时间”及“责任部門”。最终导致报表页成废纸。",
                design: "【升级对齐卡】我们在收集问卷的第一步，让用户勾选「在月度总结时，您最希望能看到哪种类型的统计图？」。系统内置了几大通用指标（费用趋势折线图、部门PK柱子图、物料分类饼图等）。",
                advantage: "【联动控制】只要用户点击了 “按部门统计总金额饼图”，系统利用宜搭内置表单显示联动条件公式，自动高亮并强制阻拦防错：“由于你想看到如上柱状图，因此提单时必须录入【部门组件】与【单个物品单价数值】，否则无法提交。”通过报表页直接训诫和指导输入层，极简优雅。"
              },
              {
                title: "④ 钉钉超级底座融合：群互动卡片 DING 催办机制",
                logic: "低代码的最高终局是实现组织层级的信息流无界流转。传统模式下业务提交申请，PM得经常登后台翻看，回复效率极其滞后，久而久之业务提纯兴致大减。",
                design: "【连接器拉通】在宜搭物理表提报后，自动触发连接器向“研发敏捷群”或“IT团队沟通群”发送实时的【钉钉群自定义互动卡片(Interactive Card)】，卡片上自带带水印照片或GPS定位、高优程度等关键要素摘要。",
                advantage: "【互动卡片】卡片底部直接集成可点击控件 —— ‘确认承接’、‘一键退回’、‘分配排期’。PM在大脑上不用打开额外网页软件，单手在聊天群消息里点一下即可修改宜搭表单的流转状态并自动同步至用户，体验丝活流畅。"
              }
            ][selectedSolution].title && (
              <>
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <Zap className="h-4 w-4 text-orange-500 animate-pulse" />
                    { [
                      "① 宜搭统一登记应用 (原生的“以宜搭治宜搭”)", 
                      "② AI 智能翻译意图网关 (Gemini API 深度解耦)", 
                      "③ 「以终为始」维度倒推法 (大盘驱动字段联动)", 
                      "④ 钉钉全方位底座融合 (群互动卡片即时闭环)"
                    ][selectedSolution] } 实施说明
                  </h4>
                  <span className="text-[10px] bg-amber-100 text-orange-800 px-2.5 py-0.5 rounded-md font-semibold font-mono">
                    YiDa PM Playbook V2.0建议
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2.5 border-t border-orange-100 text-xs">
                  <div className="space-y-1 bg-white p-3 rounded-lg border border-slate-100">
                    <span className="font-bold text-slate-800 flex items-center gap-1">🎯 逻辑与实施方案</span>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      { [
                        "在钉钉宜搭直接拖拽出一个「需求登记」物理表单。左侧放字段组件，右侧在页面配置流程。无需任何纸质或微信介入。全公司统一入口，提单后立刻计入数据库，自动统计需求量与承接耗时，实现真正的数字化驱动。",
                        "集成大语言模型，业务用户由于不懂 IT 流程，只会发一句微信，如：‘我们现场签到能不能防止作弊啊？’。我们的 AI 网关直接拦截并自动把大白话解析拆解，自动填补表单需要 [位置GPS限制] 组件、[图片防旧照] 字段等结构化提纯，让业务方既有‘大白话提报’的丝滑，又有‘元数据规范填写’的专业，PM直接照着抄。",
                        "大部分非技术用户无法一次性想明白要录什么字段。但所有人（尤其是业务部门Boss）对‘大盘报表’情有独钟。我们反转流程：先问‘你们年终跟老板复盘想展示哪两个大盘和指标？’。系统预置了：隐患分布饼图、人均整改时效漏斗图、领用重灾区排行等图表供他们勾选。",
                        "传统模式下业务提交了需求，PM要开会或者点开大后台翻看，存在严重信息断流。宜搭在被钉钉深度融合后，能实现最高效的协同：提单通过钉钉服务网关，立即在PM专属群推送即时卡片(Card)。"
                      ][selectedSolution] }
                    </p>
                  </div>
                  <div className="space-y-1 bg-white p-3 rounded-lg border border-slate-100">
                    <span className="font-bold text-slate-800 flex items-center gap-1">🔧 宜搭对应技术实现</span>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      { [
                        "组件推荐：需求名称（单行文本组件）、说明场景（多行文本组件）、所属业务线（下拉单选级联组件）、核心字段定义（子表单明细行）、抄送成员（人员搜索框）。表单完成后，在流程属性页开启高级自提通知。",
                        "配置方法：在宜搭服务连接器（Connector）配置一个 HTTP 接口。当用户键入文字或在微信群同步输入需求时，把文字一键转发，AI同步生成表单、流程、报表三大要素JSON返回。您在我们的【AI一键秒级生成蓝图】可以体验到该过程！",
                        "物理组件绑定：当用户在提报屏中勾选‘部门领用费用柱状图’，表单下方自动通过「表单联动显示隐藏配置」展开红色高亮的部门（部门组件）与单价、数量（数值组件）。不录入即通过校验卡点不可提交。",
                        "钉钉API拉通：流程设计中配置【发送钉钉群互动卡片】事件。配置卡片 schema，卡片包含认领、加急、转发按钮。群聊天框触发回调，直接改物理表中的 `status = 'UNDER_DEVELOPMENT'` 项目。"
                      ][selectedSolution] }
                    </p>
                  </div>
                  <div className="space-y-1 bg-white p-3 rounded-lg border border-slate-100">
                    <span className="font-bold text-slate-800 flex items-center gap-1">⚡ 协同与对齐优势</span>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      { [
                        "彻底消灭邮件、微信散乱，所有业务需求在物理表自动留痕。PM直接从系统后台导出统一格式的规范宜搭PRD表，支持上线时效及成本的多角度交叉分析。",
                        "让需求收集回归最本质、最轻量的业务白话。大模型可以过滤无逻辑噪音，直接映射为低代码专用的 [表单、路由网关、维度统计] 等基础参数，对齐效率极大提升！",
                        "强制业务方‘以终为始’想清产出，进而配合输入字段，极度精简和提纯不必要或伪字段的设立，彻底解决漏填关键字段或者后期提报人乱填的问题。",
                        "消除沟通距离！PM对新提报在卡片上大拇指点击‘立刻认领建群’。所有人均在对应钉钉消息流直接回复跟进，保持对齐无缝流转，杜绝文档断层。"
                      ][selectedSolution] }
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
