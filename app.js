const state = {
  score: Number(localStorage.getItem("scienceScore") || 0),
  answered: new Set(JSON.parse(localStorage.getItem("scienceAnswered") || "[]")),
  wrong: JSON.parse(localStorage.getItem("scienceWrong") || "[]"),
  photoIndex: 0,
  geranium: {
    dark: false,
    light: false,
    iodine: false,
    frame: "intro"
  }
};

let starchAnimation = null;

const labRules = [
  {
    id: "pour",
    title: "倾倒液体",
    scenario: "要把试剂倒入试管，怎样拿试剂瓶最规范？",
    options: ["瓶塞正放，标签随便朝外", "瓶塞倒放，标签向手心，瓶口紧挨试管口", "瓶口离试管很远，快速倒入"],
    answer: 1,
    tip: "瓶塞倒放防污染，标签向手心防腐蚀标签，瓶口紧挨试管口防洒出。"
  },
  {
    id: "lamp-on",
    title: "点燃酒精灯",
    scenario: "两盏酒精灯都在桌上，应该怎样点燃？",
    options: ["用一盏酒精灯去点另一盏", "用火柴点燃", "用嘴吹一吹再点"],
    answer: 1,
    tip: "酒精灯必须用火柴点燃，对点容易引发火灾。"
  },
  {
    id: "lamp-off",
    title: "熄灭酒精灯",
    scenario: "实验结束，怎样熄灭酒精灯？",
    options: ["用灯帽盖灭，最好盖 2 次", "用嘴吹灭", "用水浇灭"],
    answer: 0,
    tip: "灯帽盖灭，盖 2 次能防止下次打不开或回火风险。"
  },
  {
    id: "volume",
    title: "读取体积",
    scenario: "量筒里有液体，眼睛应该怎么看？",
    options: ["俯视凹液面", "仰视凹液面", "平视凹液面最低处"],
    answer: 2,
    tip: "平视凹液面最低处。俯视偏大，仰视偏小。"
  },
  {
    id: "dropper",
    title: "滴加液体",
    scenario: "用滴管往试管里加液体，滴管应在哪里？",
    options: ["伸进试管里，保证滴准", "悬空在试管口上方", "贴住试管内壁摩擦"],
    answer: 1,
    tip: "滴管悬空，不能伸入试管，否则容易污染试剂。"
  },
  {
    id: "smell",
    title: "闻气味",
    scenario: "想闻一闻产生的气体，应该怎么闻？",
    options: ["凑近试管口深吸", "用手轻轻扇闻", "直接对着鼻子倒出来"],
    answer: 1,
    tip: "扇闻法，不能凑近，防止中毒或刺激。"
  },
  {
    id: "temp",
    title: "测量水温",
    scenario: "用温度计测水温，玻璃泡应该怎样放？",
    options: ["浸入液体，不碰容器底和壁", "压在杯底，稳定读数", "露出水面，只测空气温度"],
    answer: 0,
    tip: "玻璃泡浸入液体，不碰底壁，读数才准确，也不易破裂。"
  }
];

const lensQuestions = [
  { id: "lens1", q: "目镜 16×，物镜 10×，总放大倍数是多少？", options: ["26 倍", "160 倍", "16 倍"], answer: 1, tip: "显微镜放大倍数 = 目镜 × 物镜。" },
  { id: "lens2", q: "目镜 5×，物镜 40×，总放大倍数是多少？", options: ["45 倍", "200 倍", "8 倍"], answer: 1, tip: "5 × 40 = 200。" }
];

const focusSteps = [
  { id: "focus1", q: "找物像时先用哪个？", options: ["粗准焦螺旋", "细准焦螺旋"], answer: 0, tip: "先用粗准焦螺旋找到物像。" },
  { id: "focus2", q: "物像已经找到，要调清楚用哪个？", options: ["粗准焦螺旋", "细准焦螺旋"], answer: 1, tip: "再用细准焦螺旋把物像调清晰。" }
];

const photoSteps = [
  { key: "暗处理", purpose: "黑暗处放一昼夜，消耗原有淀粉。" },
  { key: "光照", purpose: "阳光下照射几小时，让光合作用进行。" },
  { key: "摘叶", purpose: "摘取叶片，选生长状况相同的。" },
  { key: "脱色", purpose: "隔水加热酒精，溶解叶绿素。酒精易燃，不能直接加热。" },
  { key: "漂洗", purpose: "清水漂洗，洗去酒精，避免影响碘液。" },
  { key: "碘液", purpose: "滴加碘液，检验淀粉，遇碘变蓝。" },
  { key: "观察", purpose: "观察颜色，变蓝说明有淀粉，发生了光合作用。" }
];

const variableCards = [
  { id: "co2-naoh", title: "氢氧化钠吸收 CO2", text: "一组叶片周围 CO2 被氢氧化钠吸收，另一组正常。变量是什么？", answer: "CO2", options: ["光", "CO2", "叶绿素"], tip: "氢氧化钠吸收 CO2，所以变量是 CO2。" },
  { id: "light-card", title: "黑卡纸遮光", text: "同一片叶一部分被黑卡纸遮住，一部分接受光照。变量是什么？", answer: "光", options: ["光", "水", "温度"], tip: "黑卡纸改变的是光照条件。" },
  { id: "chlorophyll", title: "银边天竺葵", text: "银边部分没有叶绿素，绿色部分有叶绿素。变量是什么？", answer: "叶绿素", options: ["CO2", "叶绿素", "酒精"], tip: "银边天竺葵常用来证明光合作用需要叶绿素。" },
  { id: "contrast", title: "对照实验金句", text: "甲乙形成对照时，除了变量，其他条件应该怎样？", answer: "相同", options: ["全部不同", "相同", "越多越好"], tip: "对照实验只能改变一个变量，其他条件相同。" }
];

const geraniumQuestions = [
  {
    id: "geranium-dark",
    q: "银边天竺葵实验开始前，为什么要把植物放在黑暗处一昼夜？",
    options: ["让叶片更绿", "消耗原有淀粉，排除干扰", "让碘液更容易变色"],
    answer: 1,
    tip: "暗处理的标准答案：消耗叶片中原有淀粉，排除干扰。"
  },
  {
    id: "geranium-variable",
    q: "银边天竺葵的绿色部分和银边部分形成对照，变量是什么？",
    options: ["光", "叶绿素", "二氧化碳"],
    answer: 1,
    tip: "银边没有叶绿素，绿色部分有叶绿素，所以变量是叶绿素。"
  },
  {
    id: "geranium-cover",
    q: "同一片叶中，被黑卡纸遮住的绿色部分和未遮住的绿色部分形成对照，变量是什么？",
    options: ["光", "叶绿素", "水"],
    answer: 0,
    tip: "黑卡纸改变的是光照，所以变量是光。"
  },
  {
    id: "geranium-blue",
    q: "滴加碘液后，哪一部分最可能变蓝？",
    options: ["银边部分", "被黑卡纸遮住的绿色部分", "未遮光的绿色部分"],
    answer: 2,
    tip: "只有有叶绿素、又接受光照的部分能产生淀粉，遇碘变蓝。"
  },
  {
    id: "geranium-conclusion",
    q: "银边不变蓝、绿色见光部分变蓝，能说明什么？",
    options: ["光合作用需要叶绿素", "光合作用不需要水", "碘液可以检验蛋白质"],
    answer: 0,
    tip: "银边没有叶绿素，不产生淀粉；绿色部分有叶绿素并见光，产生淀粉。"
  }
];

const conceptQuestions = [
  { id: "cell1", q: "植物细胞有、动物细胞没有的三样结构是？", options: ["细胞壁、液泡、叶绿体", "细胞膜、细胞质、细胞核", "细胞核、液泡、线粒体"], answer: 0, tip: "口诀：植物有壁泡叶。" },
  { id: "energy1", q: "电瓶车充电时的能量转化是？", options: ["电能转化学能", "化学能转动能", "光能转电能"], answer: 0, tip: "充电是把电能储存为化学能。" },
  { id: "energy2", q: "光合作用中的能量转化是？", options: ["热能转光能", "光能转化学能", "化学能转电能"], answer: 1, tip: "光能转化为化学能，储存在淀粉中。" },
  { id: "heat1", q: "铁锅烫手主要是哪种热传递？", options: ["传导", "对流", "辐射"], answer: 0, tip: "固体直接接触，高温向低温传递，是传导。" },
  { id: "heat2", q: "晒太阳主要是哪种热传递？", options: ["传导", "对流", "辐射"], answer: 2, tip: "辐射不需要介质，可以直线传播。" },
  { id: "energy3", q: "下列属于不可再生能源的是？", options: ["风能", "水能", "天然气"], answer: 2, tip: "煤、石油、天然气是化石能源，用一点少一点。" },
  { id: "birth1", q: "新生命的起点是？", options: ["胎儿", "受精卵", "子宫"], answer: 1, tip: "新生命起点是受精卵。" },
  { id: "disease1", q: "接种疫苗属于预防传染病的哪个环节？", options: ["控制传染源", "切断传播途径", "保护易感人群"], answer: 2, tip: "接种疫苗是保护易感人群。" }
];

const cellQuestions = [
  { id: "cell-special-1", q: "植物细胞特有、动物细胞一般没有的是哪一组？", options: ["细胞壁、液泡、叶绿体", "细胞膜、细胞质、细胞核", "细胞膜、液泡、细胞核"], answer: 0, tip: "口诀：植物有壁泡叶。" },
  { id: "cell-special-2", q: "控制物质进出细胞的是？", options: ["细胞壁", "细胞膜", "叶绿体"], answer: 1, tip: "细胞膜像门卫，控制物质进出。" },
  { id: "cell-special-3", q: "进行光合作用的结构是？", options: ["叶绿体", "细胞核", "细胞质"], answer: 0, tip: "叶绿体是光合作用的场所。" },
  { id: "cell-special-4", q: "遗传控制中心是？", options: ["液泡", "细胞核", "细胞壁"], answer: 1, tip: "细胞核是遗传控制中心。" }
];

const heatQuestions = [
  { id: "heat-special-1", q: "铁锅把热传到手上，主要是哪种热传递？", options: ["传导", "对流", "辐射"], answer: 0, tip: "固体直接接触传热，是传导。" },
  { id: "heat-special-2", q: "烧开水时，热水上升、冷水下降，主要是哪种热传递？", options: ["传导", "对流", "辐射"], answer: 1, tip: "液体或气体中热升冷降，是对流。" },
  { id: "heat-special-3", q: "晒太阳感到热，主要是哪种热传递？", options: ["传导", "对流", "辐射"], answer: 2, tip: "辐射不需要介质，可以从太阳传到人身上。" },
  { id: "heat-special-4", q: "哪种热传递不需要介质？", options: ["传导", "对流", "辐射"], answer: 2, tip: "辐射不需要介质。" }
];

const humanQuestions = [
  { id: "human-villi", q: "小肠绒毛又多又细，主要好处是什么？", options: ["增加吸收面积", "让食物更硬", "产生性激素"], answer: 0, tip: "小肠绒毛增大表面积，有利于营养物质充分吸收。" },
  { id: "human-villi-wall", q: "小肠绒毛壁很薄，通常只有几层细胞厚？", options: ["一层", "十层", "越厚越好"], answer: 0, tip: "绒毛壁只有一层细胞厚，营养物质容易进入毛细血管。" },
  { id: "human-eye-retina", q: "眼球中接收光刺激、形成视觉信息的是？", options: ["视网膜", "虹膜", "玻璃体"], answer: 0, tip: "视网膜上有感光细胞，能接收光刺激。" },
  { id: "human-eye-pupil", q: "瞳孔大小变化主要由哪一部分控制？", options: ["虹膜", "晶状体", "视神经"], answer: 0, tip: "虹膜可以调节瞳孔大小，控制进入眼内的光量。" },
  { id: "human-protein", q: "检测食物中蛋白质常用哪组试剂？", options: ["碘液", "氢氧化钠溶液和硫酸铜溶液", "澄清石灰水"], answer: 1, tip: "蛋白质检测使用氢氧化钠溶液和硫酸铜溶液。" },
  { id: "human-birth", q: "新生命的起点是？", options: ["受精卵", "胎儿", "胎盘"], answer: 0, tip: "精子和卵子结合形成受精卵，这是新生命的起点。" },
  { id: "human-cord", q: "胎儿通过什么结构与胎盘相连？", options: ["脐带", "输卵管", "视神经"], answer: 0, tip: "胎儿通过脐带与胎盘相连，获得氧气和营养。" },
  { id: "human-vitamin", q: "蔬菜、水果在健康饮食中的重要原因是富含什么？", options: ["维生素", "脂肪", "酒精"], answer: 0, tip: "蔬菜水果富含维生素。" }
];

const planetData = [
  ["水星", "第 1，离太阳最近。口诀开头：水。", "1"],
  ["金星", "第 2，排在地球前面。口诀：水金。", "2"],
  ["地球", "第 3，我们生活的行星。考试重点：地球到太阳的平均距离是 1 个天文单位。", "3"],
  ["火星", "第 4，在地球外侧。考试重点：常和地球比较生命条件，也是火星车登陆的行星。", "4"],
  ["木星", "第 5，太阳系最大行星。口诀中在火星后面。", "5"],
  ["土星", "第 6，有明显光环。", "6"],
  ["天王星", "第 7。记在土星后、海王星前。", "7"],
  ["海王星", "第 8，口诀最后一颗。", "8"]
];

const spaceQuestions = [
  { id: "space-star", q: "下列天体中属于恒星的是？", options: ["太阳", "地球", "月球"], answer: 0, tip: "太阳能自己发光发热，是恒星。" },
  { id: "space-au", q: "1 个天文单位指的是？", options: ["地球到太阳的平均距离", "地球到月球的平均距离", "光一年走过的距离"], answer: 0, tip: "天文单位是地球到太阳的平均距离。" },
  { id: "space-mars-order", q: "太阳系中，火星是从太阳向外数第几颗行星？", options: ["第 3", "第 4", "第 5"], answer: 1, tip: "顺序：水金地火木土天海，火星第 4。" },
  { id: "space-life", q: "比较金星、地球、火星时，火星更接近地球的常见依据是？", options: ["自转周期和部分温度条件", "距离太阳最近", "一定有海洋"], answer: 0, tip: "火星自转周期接近地球，温度条件也比金星更接近地球。" },
  { id: "space-panel", q: "火星车太阳能电池板的能量转化是？", options: ["光能转化为电能", "电能转化为声能", "热能转化为光能"], answer: 0, tip: "太阳能电池板把光能转化为电能。" },
  { id: "space-controller", q: "火星车系统中的控制器相当于人体的什么？", options: ["大脑", "肌肉", "皮肤"], answer: 0, tip: "控制器负责处理信息和发出控制信号，类似大脑。" }
];

const energyItems = [
  { name: "煤炭", type: "化石能源" },
  { name: "石油", type: "化石能源" },
  { name: "天然气", type: "化石能源" },
  { name: "风能", type: "新能源/非化石能源" },
  { name: "太阳能", type: "新能源/非化石能源" },
  { name: "水能", type: "新能源/非化石能源" }
];

const carbonQuestions = [
  { id: "carbon-peak", q: ""碳达峰"的意思更接近哪一个？", options: ["二氧化碳排放量达到峰值后不再增长并逐步下降", "二氧化碳立刻变成 0", "煤炭使用量无限增加"], answer: 0, tip: "碳达峰是排放量达到峰值后逐步下降。" },
  { id: "carbon-neutral", q: ""碳中和"强调的是？", options: ["通过减排和吸收达到相对零排放", "只使用煤炭", "完全不需要能源"], answer: 0, tip: "碳中和是排放和吸收抵消，达到相对零排放。" },
  { id: "carbon-fossil", q: "下列属于化石能源的是？", options: ["天然气", "风能", "太阳能"], answer: 0, tip: "煤、石油、天然气是化石能源。" },
  { id: "carbon-trend", q: "非化石能源占比上升，对实现碳中和目标通常是？", options: ["有利", "不利", "没有任何关系"], answer: 0, tip: "非化石能源占比上升，有助于减少二氧化碳排放。" },
  { id: "carbon-source", q: "研究风力发电站建设时，最可靠的信息来源是？", options: ["国家能源局官网", "随便刷到的自媒体", "只问一个同学"], answer: 0, tip: "国家机构官网通常比自媒体更可靠。" },
  { id: "carbon-life", q: "下列哪项生活建议有利于碳中和？", options: ["随手关灯、绿色出行", "空调开门使用", "一次性用品越多越好"], answer: 0, tip: "节约用电、绿色出行都有利于减少碳排放。" }
];

const engineeringQuestions = [
  { id: "eng-kettle", q: "电热水壶工作时主要把电能转化成什么？", options: ["热能", "声能", "光能"], answer: 0, tip: "电热水壶主要把电能转化为热能。" },
  { id: "eng-sound-vacuum", q: "声音能在真空中传播吗？", options: ["不能", "能", "只在晚上能"], answer: 0, tip: "声音传播需要介质，不能在真空中传播。" },
  { id: "eng-sound-energy", q: "下列关于声音正确的是？", options: ["声音具有能量", "声音可以在真空中传播", "有振动就一定能被人听见"], answer: 0, tip: "声音具有能量，但传播需要介质，人耳还有听觉范围限制。" },
  { id: "eng-electric", q: "比较用电器一天耗电量时，最关键的计算是？", options: ["功率 × 使用时间", "只看功率大小", "只看外观大小"], answer: 0, tip: "耗电量与功率和使用时间都有关。" },
  { id: "eng-material", q: "选择火星车车体材料时，高优先级通常是？", options: ["强韧性和轻量化", "只要外表美观", "颜色越多越好"], answer: 0, tip: "复杂地形需要强韧性，太空运输也要求轻量化。" },
  { id: "eng-optimize", q: "工程测试中某车"越障不达标"，优化建议应该针对什么？", options: ["提高离地间隙或改进轮子", "只换漂亮颜色", "删掉测试项目"], answer: 0, tip: "优化建议要针对不达标项目提出。" }
];

const mistakeQuestions = [
  { id: "mist1", q: "显微镜放大倍数应该相加。", options: ["正确", "错误"], answer: 1, tip: "错误。显微镜放大倍数相乘：目镜 × 物镜。" },
  { id: "mist2", q: "物像在右上角，玻片要往左下移动。", options: ["正确", "错误"], answer: 1, tip: "错误。物像在哪就往哪移，玻片往右上移。" },
  { id: "mist3", q: "脱色时，大烧杯装水，小烧杯装酒精，隔水加热。", options: ["正确", "错误"], answer: 0, tip: "正确。酒精易燃，不能直接加热。" },
  { id: "mist4", q: "碘液用来检验淀粉。", options: ["正确", "错误"], answer: 0, tip: "正确。淀粉遇碘变蓝。" },
  { id: "mist5", q: "核能是可再生能源。", options: ["正确", "错误"], answer: 1, tip: "错误。铀矿有限，核能不是可再生能源。" },
  { id: "mist6", q: "所有生物都能自由移动。", options: ["正确", "错误"], answer: 1, tip: "错误。植物不能自由移动，但也是生物。" }
];

function saveState() {
  localStorage.setItem("scienceScore", String(state.score));
  localStorage.setItem("scienceAnswered", JSON.stringify([...state.answered]));
  localStorage.setItem("scienceWrong", JSON.stringify(state.wrong));
}

function updateScore(points = 0, id = "") {
  if (id && state.answered.has(id)) return;
  if (id) state.answered.add(id);
  state.score = Math.min(100, state.score + points);
  document.getElementById("scoreText").textContent = `${state.score} / 100`;
  document.getElementById("scoreBar").style.width = `${state.score}%`;
  saveState();
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 1600);
}

function addWrong(item, tip) {
  if (!state.wrong.some((x) => x.item === item)) {
    state.wrong.push({ item, tip });
  }
  saveState();
  renderWrongBook();
}

function renderOptions(container, item, points = 4) {
  item.options.forEach((option, index) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = option;
    btn.addEventListener("click", () => {
      const correct = index === item.answer;
      btn.classList.add(correct ? "correct" : "wrong");
      if (correct) {
        updateScore(points, item.id);
        showToast(`答对了：${item.tip}`);
      } else {
        addWrong(item.q || item.title, item.tip);
        showToast(`再想想：${item.tip}`);
      }
    });
    container.appendChild(btn);
  });
}

function renderLabRules() {
  const grid = document.getElementById("labRuleGrid");
  grid.innerHTML = "";
  labRules.forEach((rule) => {
    const card = document.createElement("article");
    card.className = "challenge-card";
    card.innerHTML = `<h3>${rule.title}</h3><p class="scenario">${rule.scenario}</p><div class="option-list"></div><div class="card-result"></div>`;
    const list = card.querySelector(".option-list");
    renderOptions(list, { ...rule, q: rule.title }, 4);
    grid.appendChild(card);
  });
}

function renderQuiz(targetId, questions, points = 4) {
  const list = document.getElementById(targetId);
  list.innerHTML = "";
  questions.forEach((item) => {
    const card = document.createElement("article");
    card.className = "quiz-card";
    card.innerHTML = `<strong>${item.q}</strong><div class="option-list"></div>`;
    renderOptions(card.querySelector(".option-list"), item, points);
    list.appendChild(card);
  });
}

function renderFocus() {
  renderQuiz("lensQuiz", lensQuestions, 4);
  renderQuiz("focusSteps", focusSteps, 4);
}

function renderPhotoSteps() {
  const wrap = document.getElementById("photoSteps");
  wrap.innerHTML = "";
  const shuffled = [...photoSteps].sort(() => Math.random() - 0.5);
  shuffled.forEach((step) => {
    const btn = document.createElement("button");
    btn.className = "step-pill";
    btn.textContent = step.key;
    btn.addEventListener("click", () => {
      const expected = photoSteps[state.photoIndex];
      if (step.key === expected.key) {
        btn.classList.add("done");
        document.getElementById("photoFeedback").textContent = `${expected.key}：${expected.purpose}`;
        applyPhotoAnimation(expected.key);
        updateScore(5, `photo-${expected.key}`);
        state.photoIndex += 1;
        if (state.photoIndex >= photoSteps.length) {
          showToast("光合作用实验流程通关。记住：暗、光、摘、脱、漂、碘、观。");
          state.photoIndex = 0;
          window.setTimeout(renderPhotoSteps, 900);
        }
      } else {
        addWrong("光合作用实验步骤", `下一步应是：${expected.key}。口诀：暗、光、摘、脱、漂、碘、观。`);
        showToast(`顺序不对，下一步是：${expected.key}`);
      }
    });
    wrap.appendChild(btn);
  });
}

function applyPhotoAnimation(key) {
  const leaf = document.getElementById("leaf");
  const drop = document.getElementById("iodineDrop");
  if (key === "暗处理") leaf.classList.add("dark");
  if (key === "光照") leaf.classList.remove("dark");
  if (key === "碘液") {
    drop.classList.remove("drop");
    void drop.offsetWidth;
    drop.classList.add("drop");
  }
  if (key === "观察") leaf.classList.add("blue");
  if (key === "暗处理") leaf.classList.remove("blue");
}

function renderVariables() {
  const grid = document.getElementById("variableCards");
  grid.innerHTML = "";
  variableCards.forEach((item) => {
    const card = document.createElement("article");
    card.className = "variable-card";
    card.innerHTML = `<h3>${item.title}</h3><p>${item.text}</p><div class="answer-row"></div>`;
    const row = card.querySelector(".answer-row");
    item.options.forEach((option) => {
      const chip = document.createElement("button");
      chip.className = "answer-chip";
      chip.textContent = option;
      chip.addEventListener("click", () => {
        if (option === item.answer) {
          chip.classList.add("correct");
          updateScore(4, item.id);
          showToast(`变量判断正确：${item.tip}`);
        } else {
          chip.classList.add("wrong");
          addWrong(item.title, item.tip);
          showToast(item.tip);
        }
      });
      row.appendChild(chip);
    });
    grid.appendChild(card);
  });
}

function updateGeraniumVisual() {
  const leaf = document.getElementById("geraniumLeaf");
  const blackCard = document.getElementById("blackCard");
  const inference = document.getElementById("geraniumInference");
  const timelineFill = document.getElementById("timelineFill");
  const { dark, light, iodine } = state.geranium;

  leaf.classList.toggle("is-dark", dark && !light);
  leaf.classList.toggle("is-lit", light);
  leaf.classList.toggle("has-iodine", iodine);
  blackCard.classList.toggle("card-on", light);

  document.getElementById("darkStatus").textContent = dark ? "已暗处理：原有淀粉被消耗" : "未暗处理";
  document.getElementById("lightStatus").textContent = light ? "已光照：开始制造淀粉" : "未光照";
  document.getElementById("iodineStatus").textContent = iodine ? "已滴碘：可观察蓝色" : "未滴碘";
  timelineFill.style.width = `${(Number(dark) + Number(light) + Number(iodine)) * 33.34}%`;

  if (!dark) {
    inference.innerHTML = "<strong>第一步：</strong>先暗处理。标准目的：消耗原有淀粉，排除干扰。";
    updateAnswerTemplate("____", "____", "____");
    renderStarchParticles(false, false);
    return;
  }
  if (!light) {
    inference.innerHTML = "<strong>第二步：</strong>再光照。光合作用需要在光照下进行。";
    updateAnswerTemplate("叶绿素 / 光", "____", "____");
    renderStarchParticles(false, false);
    return;
  }
  if (!iodine) {
    inference.innerHTML = "<strong>第三步：</strong>脱色、漂洗后滴碘液。碘液用来检验淀粉。";
    updateAnswerTemplate("叶绿素 / 光", "未遮光绿色部分", "继续滴碘观察");
    renderStarchParticles(true, false);
    return;
  }
  inference.innerHTML = `
    <strong>观察结论：</strong>
    <br>未遮光的绿色部分：有叶绿素 + 有光照 → 产生淀粉 → 遇碘变蓝。
    <br>银边部分：无叶绿素 → 不产生淀粉 → 不变蓝。
    <br>遮光绿色部分：无光照 → 不产生淀粉 → 不变蓝。
  `;
  updateAnswerTemplate("叶绿素或光", "未遮光的绿色部分", "光合作用需要叶绿素和光，产生的淀粉遇碘变蓝");
  renderStarchParticles(true, true);
}

function setupGeraniumLab() {
  document.getElementById("darkBtn").addEventListener("click", () => {
    state.geranium.dark = true;
    updateScore(3, "geranium-step-dark");
    updateGeraniumVisual();
    showToast("暗处理：消耗原有淀粉，排除干扰。");
  });
  document.getElementById("lightBtn").addEventListener("click", () => {
    if (!state.geranium.dark) {
      addWrong("银边天竺葵实验顺序", "先暗处理，再光照。暗处理用于消耗原有淀粉。");
      showToast("先暗处理，再光照。");
      return;
    }
    state.geranium.light = true;
    updateScore(3, "geranium-step-light");
    updateGeraniumVisual();
    showToast("光照：让光合作用进行。黑卡纸遮住的部分没有光。");
  });
  document.getElementById("iodineBtn").addEventListener("click", () => {
    if (!state.geranium.dark || !state.geranium.light) {
      addWrong("银边天竺葵实验顺序", "滴碘观察前要先暗处理、光照、摘叶、脱色、漂洗。");
      showToast("还没到滴碘观察。先暗处理和光照。");
      return;
    }
    state.geranium.iodine = true;
    updateScore(4, "geranium-step-iodine");
    updateGeraniumVisual();
    showToast("滴碘后：有淀粉的地方变蓝。");
  });
  document.getElementById("playGeranium").addEventListener("click", playGeraniumTimeline);
  document.getElementById("geraniumReset").addEventListener("click", () => {
    state.geranium = { dark: false, light: false, iodine: false, frame: "intro" };
    updateGeraniumVisual();
  });
  document.querySelectorAll(".frame-chip").forEach((button) => {
    button.addEventListener("click", () => setGeraniumFrame(button.dataset.frame));
  });
  renderQuiz("geraniumQuiz", geraniumQuestions, 4);
  updateGeraniumVisual();
}

function setupHeatTabs() {
  const explain = document.getElementById("heatExplain");
  const copy = {
    conduction: "<strong>传导：</strong>固体直接接触，高温传向低温。例子：铁锅烫手、暖水袋。",
    convection: "<strong>对流：</strong>发生在液体或气体里，热的上升、冷的下降，形成循环。例子：烧开水、暖风机、空调。",
    radiation: "<strong>辐射：</strong>不需要介质，热量可以像光线一样直线传播。例子：晒太阳、烤火、微波炉。"
  };
  document.querySelectorAll(".heat-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".heat-tab").forEach((item) => item.classList.toggle("active", item === tab));
      explain.innerHTML = copy[tab.dataset.heat];
    });
  });
}

function setupPlanets() {
  const row = document.getElementById("planetRow");
  const explain = document.getElementById("spaceExplain");
  row.innerHTML = "";
  planetData.forEach(([name, tip, order], index) => {
    const button = document.createElement("button");
    button.className = `planet-chip planet-${index + 1}`;
    button.innerHTML = `<span>${order}</span><strong>${name}</strong>`;
    button.addEventListener("click", () => {
      document.querySelectorAll(".planet-chip").forEach((item) => item.classList.toggle("active", item === button));
      const focus = name === "地球" ? "这就是"地球第 3"和"天文单位"的考点。" : name === "火星" ? "这就是"火星第 4"和"火星车综合题"的考点。" : "顺着口诀复习即可。";
      explain.innerHTML = `<strong>${name}：第 ${order} 颗。</strong><br>${tip}<br><span class="result-note">${focus}</span>`;
      if (name === "地球" || name === "火星") updateScore(2, `planet-${name}`);
    });
    row.appendChild(button);
  });
}

function setupEnergySorter() {
  const row = document.getElementById("energyChips");
  const feedback = document.getElementById("energyFeedback");
  row.innerHTML = "";
  energyItems.forEach((item) => {
    const chip = document.createElement("button");
    chip.className = "answer-chip energy-chip";
    chip.textContent = item.name;
    chip.addEventListener("click", () => {
      chip.classList.add(item.type === "化石能源" ? "wrong" : "correct");
      feedback.innerHTML = `<strong>${item.name}：</strong>${item.type}。${item.type === "化石能源" ? "使用时会增加二氧化碳排放。" : "有利于减少化石能源依赖。"}`;
      updateScore(2, `energy-${item.name}`);
    });
    row.appendChild(chip);
  });
}

function setupCarbonImageNotes() {
  const note = document.getElementById("carbonImageNote");
  if (!note) return;
  const copy = {
    fossil: "<strong>化石能源：</strong>煤炭、石油、天然气。用得越多，二氧化碳排放通常越多。",
    curve: "<strong>排放曲线：</strong>先升到最高点叫"达峰"，之后逐步下降，目标是"碳中和"。",
    clean: "<strong>清洁能源：</strong>风能、太阳能、水能等。占比上升，有利于减少碳排放。"
  };
  document.querySelectorAll("[data-carbon-note]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-carbon-note]").forEach((item) => item.classList.toggle("active", item === button));
      note.innerHTML = copy[button.dataset.carbonNote];
      updateScore(2, `carbon-note-${button.dataset.carbonNote}`);
    });
  });
}

function setupHumanImageNotes() {
  const note = document.getElementById("humanImageNote");
  if (!note) return;
  const copy = {
    villi: "<strong>小肠吸收：</strong>绒毛多，表面积大；绒毛壁薄，营养容易进入毛细血管。",
    eye: "<strong>眼球结构：</strong>视网膜接收光刺激；虹膜调节瞳孔大小。",
    food: "<strong>营养检测：</strong>蔬菜水果富含维生素；检测蛋白质用氢氧化钠和硫酸铜。",
    life: "<strong>新生命起点：</strong>精子和卵子结合形成受精卵；胎儿通过脐带和胎盘获得营养。"
  };
  document.querySelectorAll("[data-human-note]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-human-note]").forEach((item) => item.classList.toggle("active", item === button));
      note.innerHTML = copy[button.dataset.humanNote];
      updateScore(2, `human-note-${button.dataset.humanNote}`);
    });
  });
}

function setupSpaceImageNotes() {
  const note = document.getElementById("spaceImageNote");
  if (!note) return;
  const copy = {
    sun: "<strong>太阳：</strong>能自己发光发热，所以太阳是恒星。",
    earth: "<strong>地球：</strong>从太阳向外数第 3 颗；地球到太阳的平均距离是 1 个天文单位。",
    mars: "<strong>火星：</strong>从太阳向外数第 4 颗，在地球外侧；常和地球比较生命条件。",
    rover: "<strong>火星车：</strong>太阳能板把光能转电能；控制器像大脑，电机让车运动。"
  };
  document.querySelectorAll("[data-space-note]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-space-note]").forEach((item) => item.classList.toggle("active", item === button));
      note.innerHTML = copy[button.dataset.spaceNote];
      updateScore(2, `space-note-${button.dataset.spaceNote}`);
    });
  });
}

function setupEngineeringLab() {
  setupEngineeringImageNotes();
  const soundToggle = document.getElementById("soundToggle");
  const soundFeedback = document.getElementById("soundFeedback");
  soundToggle.addEventListener("click", () => {
    document.querySelector(".sound-demo").classList.toggle("is-playing");
    soundFeedback.textContent = "声波在空气中向外传播，但到真空区域就不能继续传播。";
    updateScore(2, "sound-demo");
  });

  const roverDot = document.getElementById("roverDot");
  const roverFeedback = document.getElementById("roverFeedback");
  const testResult = document.getElementById("testResult");
  const testFix = document.getElementById("testFix");
  const testBadge = document.getElementById("testBadge");
  const roverTest = document.querySelector(".rover-test");
  const copy = {
    slope: {
      left: "42%",
      result: "不达标：爬坡中途停住",
      fix: "增强动力 / 增大摩擦 / 降低重心",
      text: "爬坡不达标，说明动力或摩擦不足。可增强电机动力、增大轮胎摩擦，或降低车身重心。"
    },
    obstacle: {
      left: "68%",
      result: "不达标：越障时被卡住",
      fix: "增大轮径 / 提高底盘 / 改进悬挂",
      text: "越障不达标，说明离地间隙或轮子结构不合适。可提高底盘、增大轮径，或改进悬挂。"
    },
    straight: {
      left: "88%",
      result: "基本达标：能走直线",
      fix: "保持左右轮转速一致",
      text: "走直线基本达标。若偏离路线，应检查左右轮转速、车体重心和轮轴是否对称。"
    }
  };
  document.querySelectorAll(".rover-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const item = copy[button.dataset.test];
      document.querySelectorAll(".rover-btn").forEach((btn) => btn.classList.toggle("active", btn === button));
      roverTest.dataset.mode = button.dataset.test;
      roverDot.style.left = "8%";
      void roverDot.offsetWidth;
      roverDot.style.left = item.left;
      testBadge.textContent = button.textContent;
      testResult.textContent = item.result;
      testFix.textContent = item.fix;
      roverFeedback.innerHTML = `<strong>会考答案：</strong>${item.text}`;
      updateScore(2, `rover-${button.dataset.test}`);
    });
  });
}

function setupEngineeringImageNotes() {
  const note = document.getElementById("engineeringImageNote");
  if (!note) return;
  const copy = {
    kettle: "<strong>电热水壶：</strong>电能转化为热能。会考常问"主要能量转化是什么"。",
    sound: "<strong>声音传播：</strong>声音由振动产生，传播需要空气、水、固体等介质。",
    vacuum: "<strong>真空不传声：</strong>没有介质，声音不能传播。这个点很容易考选择题。",
    rover: "<strong>工程测试：</strong>看爬坡、越障、走直线等是否达标；优化建议要针对失败项目。"
  };
  document.querySelectorAll("[data-eng-note]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-eng-note]").forEach((item) => item.classList.toggle("active", item === button));
      note.innerHTML = copy[button.dataset.engNote];
      updateScore(2, `eng-note-${button.dataset.engNote}`);
    });
  });
}

function updateAnswerTemplate(variable, phenomenon, conclusion) {
  [
    ["templateVariable", variable],
    ["templatePhenomenon", phenomenon],
    ["templateConclusion", conclusion]
  ].forEach(([id, value]) => {
    const el = document.getElementById(id);
    el.textContent = value;
    el.classList.toggle("is-empty", value.includes("____") || value.includes("等待"));
  });
}

function setGeraniumFrame(frame) {
  state.geranium.frame = frame;
  const leaf = document.getElementById("geraniumLeaf");
  leaf.dataset.frame = frame;
  document.querySelectorAll(".frame-chip").forEach((button) => {
    button.classList.toggle("active", button.dataset.frame === frame);
  });
  const copy = {
    intro: "<strong>镜头 1：</strong>先认叶片。中间绿色部分有叶绿素，左右银边没有叶绿素。",
    control: "<strong>镜头 2：</strong>找对照。绿色 vs 银边，变量是叶绿素；遮光 vs 未遮光，变量是光。",
    iodine: "<strong>镜头 3：</strong>看现象。滴碘后，只有有叶绿素又见光的地方变蓝。",
    answer: "<strong>镜头 4：</strong>写答案。变量、现象、结论三句话不能漏。"
  };
  document.getElementById("geraniumInference").innerHTML = copy[frame];
}

function playGeraniumTimeline() {
  state.geranium = { dark: false, light: false, iodine: false, frame: "intro" };
  updateGeraniumVisual();
  setGeraniumFrame("intro");
  const steps = [
    [700, () => {
      state.geranium.dark = true;
      setGeraniumFrame("control");
      updateGeraniumVisual();
    }],
    [1700, () => {
      state.geranium.light = true;
      setGeraniumFrame("iodine");
      updateGeraniumVisual();
    }],
    [2900, () => {
      state.geranium.iodine = true;
      setGeraniumFrame("answer");
      updateGeraniumVisual();
      updateScore(4, "geranium-played");
    }]
  ];
  steps.forEach(([delay, fn]) => window.setTimeout(fn, delay));
}

function renderStarchParticles(show, blue) {
  const canvas = document.getElementById("starchCanvas");
  const ctx = canvas.getContext("2d");
  if (starchAnimation) cancelAnimationFrame(starchAnimation);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!show) return;

  const particles = Array.from({ length: 52 }, (_, index) => ({
    x: 250 + Math.random() * 220,
    y: 135 + Math.random() * 145,
    r: 2 + Math.random() * 4,
    phase: Math.random() * Math.PI * 2,
    speed: 0.015 + Math.random() * 0.018,
    index
  }));

  function draw(t = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      const pulse = Math.sin(t * p.speed + p.phase) * 0.45 + 0.85;
      ctx.beginPath();
      ctx.arc(p.x + Math.sin(t * p.speed + p.phase) * 5, p.y + Math.cos(t * p.speed) * 4, p.r * pulse, 0, Math.PI * 2);
      ctx.fillStyle = blue ? "rgba(46, 70, 170, 0.74)" : "rgba(255, 212, 90, 0.82)";
      ctx.fill();
    });
    starchAnimation = requestAnimationFrame(draw);
  }
  draw();
}

function setupMovePad() {
  document.querySelectorAll(".move-pad button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const specimen = document.getElementById("specimen");
      if (btn.dataset.move === "right-up") {
        specimen.style.top = "50%";
        specimen.style.right = "50%";
        specimen.style.transform = "translate(50%, -50%) scale(1.08)";
        updateScore(5, "microscope-move");
        showToast("对。物像在哪，玻片就往哪移。");
      } else {
        addWrong("显微镜物像移动", "物像在右上，玻片也往右上移，物像才能到中央。");
        showToast("显微镜题记口诀：物像在哪就往哪移。");
      }
    });
  });
}

function renderWrongBook() {
  const box = document.getElementById("wrongBook");
  if (!state.wrong.length) {
    box.textContent = "还没有错题，保持住。";
    return;
  }
  box.innerHTML = "";
  state.wrong.forEach((wrong) => {
    const div = document.createElement("div");
    div.className = "wrong-item";
    div.innerHTML = `<strong>${wrong.item}</strong><br>${wrong.tip}`;
    box.appendChild(div);
  });
}

function setupNavigation() {
  const sections = document.querySelectorAll(".section");
  const navs = document.querySelectorAll(".nav-item");
  function go(target) {
    sections.forEach((section) => section.classList.toggle("active", section.id === target));
    navs.forEach((nav) => nav.classList.toggle("active", nav.dataset.target === target));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  navs.forEach((nav) => nav.addEventListener("click", () => go(nav.dataset.target)));
  document.querySelectorAll("[data-jump]").forEach((btn) => btn.addEventListener("click", () => go(btn.dataset.jump)));
}

function setupReset() {
  document.getElementById("resetBtn").addEventListener("click", () => {
    state.score = 0;
    state.answered = new Set();
    state.wrong = [];
    state.photoIndex = 0;
    localStorage.removeItem("scienceScore");
    localStorage.removeItem("scienceAnswered");
    localStorage.removeItem("scienceWrong");
    updateScore();
    renderWrongBook();
    renderPhotoSteps();
    showToast("已重置，可以重新闯关。");
  });
  document.getElementById("clearWrong").addEventListener("click", () => {
    state.wrong = [];
    saveState();
    renderWrongBook();
  });
}

function init() {
  setupNavigation();
  setupReset();
  renderLabRules();
  renderFocus();
  setupMovePad();
  renderPhotoSteps();
  renderVariables();
  setupGeraniumLab();
  renderQuiz("cellQuiz", cellQuestions, 4);
  renderQuiz("heatQuiz", heatQuestions, 4);
  setupHeatTabs();
  renderQuiz("humanQuiz", humanQuestions, 4);
  setupHumanImageNotes();
  setupPlanets();
  renderQuiz("spaceQuiz", spaceQuestions, 4);
  setupSpaceImageNotes();
  setupEnergySorter();
  setupCarbonImageNotes();
  renderQuiz("carbonQuiz", carbonQuestions, 4);
  setupEngineeringLab();
  renderQuiz("engineeringQuiz", engineeringQuestions, 4);
  renderQuiz("conceptQuiz", conceptQuestions, 3);
  renderQuiz("mistakeQuiz", mistakeQuestions, 3);
  renderWrongBook();
  updateScore();
}

init();
