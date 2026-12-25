/* ============================================================
   跑团 · 守秘人 —— 前端单页应用（原生 ES Module，无构建）
   ============================================================ */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const STORAGE_KEY = 'trpg.spring.v1';

/* ------------------------------------------------------------ 数据表 */

const ATTRS = [
  ['str', '力量', 'STR'],
  ['con', '体质', 'CON'],
  ['siz', '体型', 'SIZ'],
  ['dex', '敏捷', 'DEX'],
  ['app', '外貌', 'APP'],
  ['int', '智力', 'INT'],
  ['pow', '意志', 'POW'],
  ['edu', '教育', 'EDU'],
];

const SKILL_BASE = [
  ['侦查', 25], ['聆听', 20], ['图书馆使用', 20], ['心理学', 10], ['潜行', 20],
  ['话术', 5], ['说服', 10], ['恐吓', 15], ['取悦', 15], ['闪避', null],
  ['格斗(斗殴)', 25], ['射击(手枪)', 20], ['急救', 30], ['医学', 1], ['机械维修', 10],
  ['电气维修', 10], ['驾驶(汽车)', 20], ['导航', 10], ['追踪', 10], ['攀爬', 20],
  ['跳跃', 20], ['游泳', 20], ['投掷', 20], ['妙手', 10], ['锁匠', 1],
  ['神秘学', 5], ['克苏鲁神话', 0], ['历史', 5], ['法律', 5], ['会计', 5],
  ['估价', 5], ['博物学', 10], ['摄影', 5], ['母语', null],
];

const OCCUPATIONS = [
  { name: '记者', boost: { 图书馆使用: 20, 话术: 20, 侦查: 15, 心理学: 10 } },
  { name: '私人侦探', boost: { 侦查: 25, 心理学: 20, 潜行: 15, '射击(手枪)': 15 } },
  { name: '医生', boost: { 医学: 50, 急救: 20, 心理学: 10, 博物学: 10 } },
  { name: '大学教授', boost: { 图书馆使用: 25, 历史: 30, 神秘学: 20, 母语: 10 } },
  { name: '古董商', boost: { 估价: 35, 历史: 20, 神秘学: 15, 话术: 15 } },
  { name: '摄影师', boost: { 摄影: 40, 侦查: 20, 潜行: 15, 攀爬: 10 } },
];

const NAME_POOL = ['林知远', '周慕青', '沈砚', '陈叙白', '许南枝', '顾长明', '苏晚', '程一舟', '陆停云', '叶昭'];

/* 蚀能者规则：属性 / 六艺 / 天赋 */
const ACADEMY_ATTRS = [
  ['vit', '体质', 'VIT'],
  ['agi', '敏捷', 'AGI'],
  ['wil', '意志', 'WIL'],
  ['int', '智力', 'INT'],
  ['per', '感知', 'PER'],
  ['cha', '魅力', 'CHA'],
];

const ACADEMY_SKILLS = [
  ['索敌', 40], ['炼身', 45], ['障壁', 35], ['隐形', 30], ['清蚀', 30], ['蚀弹', 40],
  ['近战', 45], ['射击', 35], ['体能', 40], ['洞察', 40], ['话术', 35], ['潜行', 30],
  ['医疗', 25], ['机械', 20], ['电脑', 20], ['学力', 40], ['闪避', null], ['天赋蚀能', 50],
  ['结界术', 25], ['蚀纹识读', 25], ['急救', 25], ['追踪', 30], ['情报', 30], ['战术', 30],
  ['驾驶', 20], ['化学', 20], ['古董学', 20], ['心理学', 25],
];

const ACADEMY_NAMES = ['佐仓 遥', '藤原 未咲', '白石 悠', '柊 千夏', '御堂 燐', '仓桥 澪', '相川 透', '间宫 汐'];

const TALENT_POOL = [
  { name: '焰织', note: '把蚀力织成细线般的火焰，可切割、可缠缚，失控时先烧到自己。' },
  { name: '迟刻', note: '在小片区域内放慢时间流速，敌缓我快，维持越久代价越重。' },
  { name: '镜刃', note: '刀身映出并反弹一次袭来的蚀力攻击，时机全靠眼力。' },
  { name: '纱界', note: '织出半透明的防御纱幕与小型困敌结界，精巧而持久。' },
  { name: '追风', note: '操控气流：踏风疾走、风刃切割，也能借风探知气息。' },
  { name: '息吹', note: '加速自愈、缝合伤口、净化轻度污染，队里最想留住的人。' },
  { name: '碇', note: '在身周钉下不可见的锚点，强行固定空间，压制位移与瞬移。' },
];

const ACADEMY_GRADES = ['一年级', '二年级', '三年级'];

/** 一个天赋蚀能往下长的三条衍生技能：need 决定解锁条件 */
const TALENT_TREE = {
  焰织: [
    { name: '织刃', cost: 3, need: { type: 'skill', key: '天赋蚀能', value: 45 }, desc: '把蚀力拉成一条燃烧的细线，像鞭子一样甩出去。近战判定 +20。' },
    { name: '缚焰', cost: 4, need: { type: 'attr', key: 'agi', value: 55 }, desc: '丝线缠住目标四肢，他下一次行动减半，挣脱前不能移动。' },
    { name: '焚界', cost: 8, need: { type: 'skill', key: '天赋蚀能', value: 85 }, desc: '在小范围点起一场只烧蚀兽的火，凡人与建筑只留焦痕。' },
  ],
  迟刻: [
    { name: '凝滞', cost: 3, need: { type: 'skill', key: '天赋蚀能', value: 45 }, desc: '让一个目标的两秒卡在原地，动作做完他才会继续走。' },
    { name: '双步', cost: 2, need: { type: 'attr', key: 'agi', value: 50 }, desc: '同一瞬间挪出两条路线，闪避判定 +20。' },
    { name: '回溯帧', cost: 8, need: { type: 'skill', key: '天赋蚀能', value: 85 }, desc: '把三秒前发生的一件事退回重来，但代价会累积在你身上。' },
  ],
  镜刃: [
    { name: '映刃', cost: 3, need: { type: 'skill', key: '天赋蚀能', value: 45 }, desc: '刀面映出并折返一次袭来的蚀力攻击，时机全靠眼力。' },
    { name: '分影', cost: 4, need: { type: 'attr', key: 'agi', value: 55 }, desc: '错位出一个残影诱敌，对手的下一次攻击会打空。' },
    { name: '千面镜', cost: 8, need: { type: 'skill', key: '天赋蚀能', value: 85 }, desc: '把整间房间折成一面镜子，里面的人看见无数个自己。' },
  ],
  纱界: [
    { name: '薄纱', cost: 2, need: { type: 'skill', key: '天赋蚀能', value: 45 }, desc: '一层半透明纱幕，挡下轻攻击与飞溅物。' },
    { name: '困笼', cost: 5, need: { type: 'attr', key: 'int', value: 55 }, desc: '织出小型困敌结界，罩住一个人的活动范围。' },
    { name: '织城', cost: 9, need: { type: 'skill', key: '天赋蚀能', value: 85 }, desc: '把一个街区暂时罩进纱里，里面的声音与信号都出不去。' },
  ],
  追风: [
    { name: '踏风', cost: 2, need: { type: 'skill', key: '天赋蚀能', value: 45 }, desc: '短距离踏风疾走，落地无声，可越过一道矮墙。' },
    { name: '风刃', cost: 3, need: { type: 'skill', key: '天赋蚀能', value: 60 }, desc: '一道看不见的切割，十米内薄铁板也能划开。' },
    { name: '听风', cost: 4, need: { type: 'attr', key: 'per', value: 60 }, desc: '借风探知一整栋楼的气息，谁在里面、哪一层有人。' },
  ],
  息吹: [
    { name: '缝合', cost: 3, need: { type: 'skill', key: '医疗', value: 20 }, desc: '加速自愈，止血、接骨、让伤口在几分钟内合口。' },
    { name: '净息', cost: 4, need: { type: 'skill', key: '天赋蚀能', value: 60 }, desc: '净化轻度蚀污染，把要变异的组织拉回来。' },
    { name: '回生', cost: 9, need: { type: 'skill', key: '天赋蚀能', value: 85 }, desc: '把刚断气不久的人拉回来一次，代价是你自己的堕蚀。' },
  ],
  碇: [
    { name: '定桩', cost: 2, need: { type: 'skill', key: '天赋蚀能', value: 45 }, desc: '在身周钉下不可见的锚点，站定后很难被推动。' },
    { name: '拒迁', cost: 4, need: { type: 'attr', key: 'wil', value: 55 }, desc: '禁止目标位移与瞬移，他的脚步会像踩在胶里。' },
    { name: '锁界', cost: 9, need: { type: 'skill', key: '天赋蚀能', value: 85 }, desc: '把整片空间钉死一小段时间，蚀域里的裂缝都停住。' },
  ],
  矢量操纵: [
    { name: '折矢', cost: 2, need: { type: 'skill', key: '天赋蚀能', value: 45 }, desc: '把飞来的子弹、兽爪或碎石拨开一个角度，偏半米就是活命。' },
    { name: '借力', cost: 3, need: { type: 'attr', key: 'int', value: 55 }, desc: '把一次冲击的动量截下来还给出手的人，力度翻倍，位置不变。' },
    { name: '矢量场', cost: 8, need: { type: 'skill', key: '天赋蚀能', value: 85 }, desc: '在身周立起一片只属于你的坐标系，进出这片场的物体都按你的解算走。' },
  ],
};

/** 技能分组：面板与角色卡都按这个顺序排 */
const SKILL_GROUPS = {
  academy: [
    ['战斗', ['近战', '射击', '蚀弹', '炼身', '闪避', '体能']],
    ['演算', ['索敌', '洞察', '障壁', '隐形']],
    ['支援', ['清蚀', '医疗', '机械', '电脑']],
    ['人际', ['话术', '潜行', '学力']],
    ['核心', ['天赋蚀能']],
  ],
  coc: [
    ['战斗', ['格斗(斗殴)', '射击(手枪)', '闪避', '投掷', '妙手']],
    ['调查', ['侦查', '聆听', '图书馆使用', '心理学', '追踪', '摄影']],
    ['人际', ['话术', '说服', '恐吓', '取悦']],
    ['技术', ['急救', '医学', '机械维修', '电气维修', '驾驶(汽车)', '锁匠', '攀爬', '游泳', '跳跃', '导航']],
    ['学识', ['神秘学', '克苏鲁神话', '历史', '法律', '会计', '估价', '博物学', '母语']],
  ],
};

/** 商店：kind 决定能不能装备，slot 决定进哪个格 */
const SHOP = {
  academy: [
    { name: '训练用木刀', kind: 'weapon', slot: 'weapon', price: 800, atk: 1, bonus: { skills: { 近战: 5 } }, desc: '剑道课发的木刀，握柄缠了一圈胶带。近战 +5。' },
    { name: '刻钢短刀', kind: 'weapon', slot: 'weapon', price: 12000, atk: 3, bonus: { skills: { 近战: 10 } }, desc: '用刻钢打的短刀，刀背压着薄薄一层封晶。近战 +10。' },
    { name: '净银匕首', kind: 'weapon', slot: 'weapon', price: 18000, atk: 2, bonus: { skills: { 近战: 5, 清蚀: 10 } }, desc: '净银对蚀兽的侵蚀组织有天然的排斥。近战 +5、清蚀 +10。' },
    { name: '蚀兽皮护具', kind: 'armor', slot: 'armor', price: 9000, def: 3, bonus: { max: { hpMax: 2 } }, desc: '剥下来硝制过的兽皮，防御 3、体力上限 +2。' },
    { name: '封晶护符', kind: 'accessory', slot: 'accessory', price: 6500, bonus: { max: { sanMax: 5 } }, desc: '挂在制服内侧的小封晶，压得住幻听。精神上限 +5。' },
    { name: '抗蚀剂', kind: 'consumable', price: 1800, use: { cor: -5 }, desc: '一支冷冰冰的针剂，能把翻涌的蚀纹按回去。堕蚀 −5。' },
    { name: '紧急治疗包', kind: 'consumable', price: 1200, use: { hp: 6 }, desc: '止血带、绷带、一针兴奋剂。体力 +6。' },
    { name: '蚀力储能罐', kind: 'consumable', price: 5000, use: { mp: 8 }, desc: '封止蚀域里回收的蚀力，拧开就灌。蚀力 +8。' },
    { name: '便携终末记录器', kind: 'tool', slot: 'tool', price: 4200, bonus: { skills: { 洞察: 10 } }, desc: '能录下蚀力波动的旧式录音机。洞察 +10。' },
    { name: '结界塔通讯器', kind: 'tool', slot: 'tool', price: 3000, bonus: { skills: { 索敌: 5 } }, desc: '对策厅配发的短波机，能收到结界塔的相位读数。索敌 +5。' },
    { name: '学生证（补办）', kind: 'gear', price: 300, desc: '补办一次要跑三个窗口。进校门、进图书馆都靠它。' },
    { name: '刻钢打刀', kind: 'weapon', slot: 'weapon', price: 26000, atk: 4, bonus: { skills: { 近战: 14 } }, desc: '社团前辈退役的刀，刃口修过三次。近战 +14。' },
    { name: '战术背心', kind: 'armor', slot: 'armor', price: 14000, def: 4, bonus: { max: { hpMax: 3 } }, desc: '对策厅内购的旧款，肩带磨得发白。防御 4、体力上限 +3。' },
    { name: '刻钢护腕', kind: 'accessory', slot: 'accessory', price: 5200, bonus: { skills: { 近战: 3, 障壁: 4 } }, desc: '一对沉甸甸的护腕，挡得住一次扑咬。近战 +3、障壁 +4。' },
    { name: '旧校徽', kind: 'accessory', slot: 'accessory', price: 800, bonus: { max: { sanMax: 2 } }, desc: '毕业学长留下的，别在领口会安心一点。精神上限 +2。' },
    { name: '结界罗盘', kind: 'tool', slot: 'tool', price: 8800, bonus: { skills: { 索敌: 8, 洞察: 4 } }, desc: '指针指的不是北，是最近的界膜薄弱处。索敌 +8、洞察 +4。' },
    { name: '蚀纹描图纸', kind: 'tool', slot: 'tool', price: 2600, bonus: { skills: { 蚀纹识读: 10 } }, desc: '贴上去能拓下蚀纹走向的薄纸。蚀纹识读 +10。' },
    { name: '便携结界钉', kind: 'tool', slot: 'tool', price: 12000, bonus: { skills: { 障壁: 10 } }, desc: '打在墙角就能撑起一小片安全区，只够一次。障壁 +10。' },
    { name: '手账本', kind: 'tool', slot: 'tool', price: 1200, bonus: { skills: { 学力: 5, 洞察: 3 } }, desc: '写满笔记的那种，翻起来比脑子快。学力 +5、洞察 +3。' },
    { name: '急救喷雾', kind: 'consumable', price: 900, use: { hp: 3 }, desc: '喷上去凉得发痛，但确实管用。体力 +3。' },
    { name: '提神糖', kind: 'consumable', price: 400, use: { mp: 2 }, desc: '校医室自己做的，含在嘴里有点苦。蚀力 +2。' },
    { name: '清心茶', kind: 'consumable', price: 1500, use: { cor: -2, san: 2 }, desc: '修验道的方子，喝完胃里是热的。堕蚀 −2、精神 +2。' },
    { name: '备用净银片', kind: 'consumable', price: 2200, use: { cor: -3 }, desc: '贴在蚀纹上能压住一时的翻涌。堕蚀 −3。' },
    { name: '刻钢长枪', kind: 'weapon', slot: 'weapon', price: 28000, atk: 5, bonus: { skills: { 近战: 12 } }, desc: '训练场库房里压了三年的旧枪，枪尖重新打磨过。近战 +12。' },
    { name: '净银弹匣', kind: 'weapon', slot: 'weapon', price: 20000, atk: 3, bonus: { skills: { 射击: 9, 清蚀: 6 } }, desc: '配净银弹头的制式弹匣，对蚀兽特别有效。射击 +9、清蚀 +6。' },
    { name: '对蚀护目镜', kind: 'armor', slot: 'armor', price: 8000, def: 2, bonus: { skills: { 洞察: 5 } }, desc: '镜片镀了一层薄封晶，看得见蚀纹的偏折。防御 2、洞察 +5。' },
    { name: '高密度制式护甲', kind: 'armor', slot: 'armor', price: 24000, def: 6, bonus: { max: { hpMax: 4 } }, desc: '对策厅执行部的标准配装，重得像背了半个人。防御 6、体力上限 +4。' },
    { name: '封止结界桩', kind: 'tool', slot: 'tool', price: 16000, bonus: { skills: { 障壁: 12 } }, desc: '打在墙角的合金桩，能撑起一人高的安全区。障壁 +12。' },
    { name: '校医室通行证', kind: 'tool', slot: 'tool', price: 4500, bonus: { skills: { 医疗: 6, 急救: 6 } }, desc: '校医给的便条，能借用诊室的器材。医疗 +6、急救 +6。' },
    { name: '强化训练手册', kind: 'tool', slot: 'tool', price: 5500, bonus: { skills: { 学力: 4, 炼身: 4 } }, desc: '前执行部的体能教案，边角被翻烂了。学力 +4、炼身 +4。' },
    { name: '蚀力补给箱', kind: 'consumable', price: 6000, use: { mp: 8 }, desc: '一整箱封好的蚀力电池，只有对策厅能申请到。蚀力 +8。' },
    { name: '精神安定剂', kind: 'consumable', price: 3000, use: { san: 4, cor: -2 }, desc: '校医室管得很严的药，吃下去手心会松一点。精神 +4、堕蚀 −2。' },
    { name: '蚀弹弹匣', kind: 'consumable', price: 1200, use: { mp: 3 }, desc: '装满蚀弹的备用弹匣，打空一把能撑住下一轮。蚀力 +3。' },
  ],
  coc: [
    { name: '手枪', kind: 'weapon', slot: 'weapon', price: 60, atk: 2, bonus: { skills: { '射击(手枪)': 10 } }, desc: '.38 口径，射击(手枪) +10。' },
    { name: '撬棍', kind: 'weapon', slot: 'weapon', price: 4, atk: 1, bonus: { skills: { '格斗(斗殴)': 5 } }, desc: '沉重的铁撬棍，格斗(斗殴) +5。' },
    { name: '厚呢大衣', kind: 'armor', slot: 'armor', price: 12, def: 1, bonus: { max: { hpMax: 1 } }, desc: '挡风也挡一点刀。防御 1、生命上限 +1。' },
    { name: '幸运护符', kind: 'accessory', slot: 'accessory', price: 20, bonus: { max: { sanMax: 3 } }, desc: '不知哪来的旧银牌。理智上限 +3。' },
    { name: '急救包', kind: 'consumable', price: 8, use: { hp: 4 }, desc: '绷带、碘酒、剪刀。生命 +4。' },
    { name: '威士忌', kind: 'consumable', price: 5, use: { san: 3 }, desc: '压惊用的。理智 +3，但第二天会难受。' },
    { name: '手电筒', kind: 'tool', slot: 'tool', price: 3, bonus: { skills: { 侦查: 5 } }, desc: '黄铜外壳的旧电筒。侦查 +5。' },
    { name: '照相机', kind: 'tool', slot: 'tool', price: 45, bonus: { skills: { 摄影: 10 } }, desc: '折叠式相机，取景框有点歪。摄影 +10。' },
    { name: '笔记本与钢笔', kind: 'gear', price: 2, desc: '记下不该忘的东西。' },
    { name: '双管猎枪', kind: 'weapon', slot: 'weapon', price: 120, atk: 3, bonus: { skills: { '射击(手枪)': 5, 恐吓: 5 } }, desc: '枪托上有一道旧裂。射击(手枪) +5、恐吓 +5。' },
    { name: '防弹背心', kind: 'armor', slot: 'armor', price: 40, def: 3, bonus: { max: { hpMax: 2 } }, desc: '警用旧货，还带着一股樟脑味。防御 3、生命上限 +2。' },
    { name: '怀表', kind: 'accessory', slot: 'accessory', price: 10, bonus: { skills: { 导航: 5 } }, desc: '走时不准，但指针从不乱转。导航 +5。' },
    { name: '医药箱', kind: 'consumable', price: 25, use: { hp: 6 }, desc: '该有的都有。生命 +6。' },
    { name: '镇静剂', kind: 'consumable', price: 15, use: { san: 5 }, desc: '医生开的，副作用是记性变差。理智 +5。' },
    { name: '打字机', kind: 'tool', slot: 'tool', price: 30, bonus: { skills: { 图书馆使用: 5, 母语: 5 } }, desc: '键帽磨得发亮。图书馆使用 +5、母语 +5。' },
    { name: '地图与指南针', kind: 'tool', slot: 'tool', price: 5, bonus: { skills: { 导航: 10 } }, desc: '折痕很深的一册老地图。导航 +10。' },
    { name: '护身符', kind: 'accessory', slot: 'accessory', price: 2, bonus: { max: { sanMax: 2 } }, desc: '不知道灵不灵，握着踏实。理智上限 +2。' },
  ],
};

/** 开局自带的东西 */
const STARTING_KIT = {
  academy: { money: 8000, items: [['学生证（补办）', 1], ['紧急治疗包', 1], ['训练用木刀', 1]] },
  coc: { money: 120, items: [['笔记本与钢笔', 1], ['手电筒', 1]] },
};

const SYSTEMS = {
  coc: {
    key: 'coc',
    label: '克苏鲁的呼唤 7e',
    sheetTitle: '调查员',
    gmTitle: '守秘人',
    attrs: ATTRS,
    vitalRows: [['hp', '生命', 'hpMax'], ['san', '理智', 'sanMax'], ['mp', '魔法', 'mpMax'], ['luck', '幸运', null]],
    effectLabels: { hp: '生命', san: '理智', mp: '魔法', luck: '幸运' },
  },
  academy: {
    key: 'academy',
    label: '蚀能者 · 刻乃滨',
    sheetTitle: '蚀能者',
    gmTitle: 'GM',
    attrs: ACADEMY_ATTRS,
    vitalRows: [['hp', '体力', 'hpMax'], ['san', '精神', 'sanMax'], ['mp', '蚀力', 'mpMax'], ['cor', '堕蚀', null]],
    effectLabels: { hp: '体力', san: '精神', mp: '蚀力', cor: '堕蚀' },
  },
};

function systemOf(character) {
  const key = (character && character.system) || 'coc';
  return SYSTEMS[key] || SYSTEMS.coc;
}

const CHECK_RE = /@@CHECK\s*[:：]\s*([^|@\n]+)\|([^|@\n]*)\|([^@\n]*)@@/;
const EFFECT_RE = /@@EFFECT\s*[:：]\s*([^@\n]+)@@/g;
const AFFECTION_RE = /@@AFFECTION\s*[:：]\s*([^|@\n]+)\|([^|@\n]*)\|([^@\n]*)@@/g;
const CAST_RE = /@@CAST\s*[:：]\s*([^@\n]+)@@/g;
const ITEM_RE = /@@ITEM\s*[:：]\s*([^|@\n]+)\|([^|@\n]*)\|?([^@\n]*)@@/g;
const MONEY_RE = /@@MONEY\s*[:：]\s*([^@\n]+)@@/g;
const SKILL_RE = /@@SKILL\s*[:：]\s*([^|@\n]+)\|([^|@\n]*)\|?([^@\n]*)@@/g;
const SCENE_RE = /@@SCENE\s*[:：]\s*([^|@\n]*)\|([^@\n]*)@@/g;
const WEATHER_RE = /@@WEATHER\s*[:：]\s*([^@\n]{1,40})@@/;
const OPTIONS_RE = /@@OPTIONS\s*[:：]\s*([^@\n]+)@@/;
const BATTLE_RE = /@@BATTLE\s*[:：]\s*([^@\n]+)@@/g;
const ATTR_RE = /@@ATTR\s*[:：]\s*([^|@\n]+)\|([^|@\n]*)\|?([^@\n]*)@@/g;
const TIME_RE = /@@TIME\s*[:：]\s*([^@\n]+)@@/g;
const NPC_RE = /@@NPC\s*[:：]\s*([^|@\n]+)\|([^@\n]*)@@/g;

/** @@ATTR@@ 里属性名可以写中文，也可以写 key；两套规则的中文名要分开认 */
const ACADEMY_ATTR_LABEL = { vit: '体质', agi: '敏捷', wil: '意志', int: '智力', per: '感知', cha: '魅力' };

const ATTR_ALIASES = {
  academy: {
    vit: 'vit',
    体质: 'vit',
    agi: 'agi',
    敏捷: 'agi',
    wil: 'wil',
    意志: 'wil',
    int: 'int',
    智力: 'int',
    per: 'per',
    感知: 'per',
    cha: 'cha',
    魅力: 'cha',
  },
  coc: {
    str: 'str',
    力量: 'str',
    con: 'con',
    体质: 'con',
    siz: 'siz',
    体型: 'siz',
    dex: 'dex',
    敏捷: 'dex',
    app: 'app',
    外貌: 'app',
    int: 'int',
    智力: 'int',
    pow: 'pow',
    意志: 'pow',
    edu: 'edu',
    教育: 'edu',
  },
};

/* ------------------------------------------------------------ 状态 */

const state = {
  version: 7,
  moduleId: '',
  title: '新的调查',
  recordId: null,
  character: null,
  characters: [],
  messages: [],
  dice: [],
  events: [],
  scene: { time: '', place: '', no: 1 },
  clock: { y: 2015, m: 9, d: 1, hh: 7, mm: 0 },
  tally: { exp: 0, checks: {}, rounds: 0 },
  memory: { upto: 0, blocks: [] },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const runtime = {
  modules: [],
  scenarios: [],
  configured: false,
  apiInfo: null,
  streaming: false,
  busy: false,
  els: new Map(),
  saveTimer: null,
  editingScenario: null,
  demoStep: 0,
  bootRestored: false,
  lastScene: 0,
  serverRoster: null,
};

/* ------------------------------------------------------------ 工具 */

function uid() {
  return (crypto.randomUUID && crypto.randomUUID()) || 'id-' + Math.random().toString(36).slice(2, 10);
}

function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clampInt(n, min, max) {
  const v = Math.round(Number(n));
  if (!Number.isFinite(v)) return min;
  return Math.min(Math.max(v, min), max);
}

function d(sides) {
  return 1 + Math.floor(Math.random() * sides);
}

function rollAttrs() {
  const r = () => (d(6) + d(6) + d(6)) * 5;
  const r2 = () => (d(6) + d(6) + 6) * 5;
  return {
    str: r(), con: r(), dex: r(), app: r(), pow: r(),
    siz: r2(), int: r2(), edu: r2(),
  };
}

function derive(attrs) {
  const hp = Math.floor((attrs.con + attrs.siz) / 10);
  const mp = Math.floor(attrs.pow / 5);
  return { hp, mp, san: attrs.pow };
}

function rollAcademyAttrs() {
  const r = () => (d(6) + d(6) + d(6)) * 5;
  return { vit: r(), agi: r(), wil: r(), int: r(), per: r(), cha: r() };
}

/** 蚀能者：体力看体质，蚀力看意志，精神看感知 */
function deriveAcademy(attrs) {
  return {
    hp: 6 + Math.floor(attrs.vit / 10),
    mp: 6 + Math.floor(attrs.wil / 10),
    san: 7 + Math.floor(attrs.per / 10),
  };
}

function deriveFor(character) {
  const c = character || {};
  return systemOf(c).key === 'academy' ? deriveAcademy(c.attrs || {}) : derive(c.attrs || {});
}

/* ------------------------------------------------------------ 道具 / 装备 / 钱 */

function shopOf(c) {
  return SHOP[systemOf(c).key] || SHOP.coc;
}

function currencyOf(c) {
  return systemOf(c).key === 'academy' ? '円' : '$';
}

function catalogEntry(name, c) {
  return shopOf(c).find((entry) => entry.name === name) || LOOT_MARKET[name] || CRAFTED[name] || null;
}

/** 制造出来的东西：同样进目录，做出来就能装备/使用/转卖 */
const CRAFTED = {
  蚀兽护符: { kind: '饰品', price: 900, slot: 'accessory', bonus: { max: { sanMax: 2 } }, desc: '把蚀兽牙磨成坠子，用刻痕螺丝固定。精神上限 +2。' },
  缝合绷带: { kind: '消耗品', price: 240, use: { hp: 5 }, desc: '黏膜熬成的胶带，贴上去能止住大出血。回 5 体力。' },
  蚀力电池: { kind: '消耗品', price: 260, use: { mp: 5 }, desc: '把核屑压进金属壳里，捏一下就放电。回 5 蚀力。' },
  净银弹: { kind: '消耗品', price: 180, use: { san: 2 }, desc: '银粉压成的弹头，打进蚀核能压一小段。回 2 精神。' },
  刻钢护腕: { kind: '护具', price: 1400, slot: 'armor', def: 3, desc: '两层刻钢片箍在小臂上，挡得住一次爪击。防御 +3。' },
  战术手电: { kind: '工具', price: 700, slot: 'tool', bonus: { skills: { 洞察: 3 } }, desc: '能切到紫光档的手电，照蚀纹很显。洞察 +3。' },
  净心香: { kind: '消耗品', price: 900, use: { san: 4 }, desc: '苔心晒干磨粉搓成的香，点一小段就能把脑内的杂音压下去。回 4 精神。' },
  铁羽护肩: { kind: '护具', price: 3200, slot: 'armor', def: 4, bonus: { max: { hpMax: 2 } }, desc: '铁鸦的羽毛叠成层，压得肩膀发沉。防御 4、体力上限 +2。' },
  钟铜护符: { kind: '饰品', price: 4200, slot: 'accessory', bonus: { max: { sanMax: 3 } }, desc: '从钟楼核兽身上剥下的铜片，贴着皮肤会轻轻震。精神上限 +3。' },
  灰烬药: { kind: '消耗品', price: 1300, use: { hp: 8 }, desc: '拿灰母的骨粉调的药，苦得发涩，但止得住大出血。回 8 体力。' },
  镜盾: { kind: '护具', price: 5200, slot: 'armor', def: 5, bonus: { skills: { 障壁: 4 } }, desc: '十几片镜面拼成的臂盾，能把一击的光原路折回去。防御 5、障壁 +4。' },
  欠条匕首: { kind: '武器', price: 2600, slot: 'weapon', atk: 4, bonus: { skills: { 近战: 6 } }, desc: '拿收债人的欠条柄改的短刃，手感怪但很快。近战 +6。' },
  核兽骨大剑: { kind: '武器', price: 12000, slot: 'weapon', atk: 7, bonus: { skills: { 近战: 16 } }, desc: '整根核兽骨削成的宽刃，抡起来像举着半扇门。近战 +16。' },
  蚀核心: { kind: '饰品', price: 14000, slot: 'accessory', bonus: { max: { sanMax: 5, mpMax: 2 } }, desc: '封在铜壳里的蚀核残片，贴着胸口会缓慢发烫。精神上限 +5、蚀力上限 +2。' },
  奈落护符: { kind: '饰品', price: 18000, slot: 'accessory', bonus: { max: { sanMax: 4 } }, desc: '一块不属于这个世界的碎片，戴着会听见门后有人叫你。精神上限 +4、防御 +1。', def: 1 },
};

const RECIPES = [
  { id: 'charm', need: [{ name: '蚀兽牙', qty: 2 }, { name: '刻痕螺丝', qty: 2 }], cost: 300, out: { name: '蚀兽护符', qty: 1, kind: '饰品', desc: CRAFTED.蚀兽护符.desc } },
  { id: 'bandage', need: [{ name: '黏膜残片', qty: 2 }], cost: 120, out: { name: '缝合绷带', qty: 1, kind: '消耗品', desc: CRAFTED.缝合绷带.desc } },
  { id: 'battery', need: [{ name: '湿润的蚀核碎屑', qty: 2 }, { name: '刻痕螺丝', qty: 1 }], cost: 180, out: { name: '蚀力电池', qty: 1, kind: '消耗品', desc: CRAFTED.蚀力电池.desc } },
  { id: 'silver', need: [{ name: '低纯度蚀尘', qty: 2 }, { name: '浸水纸屑', qty: 2 }], cost: 200, out: { name: '净银弹', qty: 3, kind: '消耗品', desc: CRAFTED.净银弹.desc } },
  { id: 'bracer', need: [{ name: '蚀兽牙', qty: 3 }, { name: '刻痕螺丝', qty: 4 }], cost: 800, out: { name: '刻钢护腕', qty: 1, kind: '护具', desc: CRAFTED.刻钢护腕.desc } },
  { id: 'torch', need: [{ name: '椅背木片', qty: 3 }, { name: '刻痕螺丝', qty: 2 }, { name: '低纯度蚀尘', qty: 1 }], cost: 400, out: { name: '战术手电', qty: 1, kind: '工具', desc: CRAFTED.战术手电.desc } },
  { id: 'incense', need: [{ name: '苔心', qty: 1 }, { name: '低纯度蚀尘', qty: 2 }], cost: 400, out: { name: '净心香', qty: 1, kind: '消耗品', desc: CRAFTED.净心香.desc } },
  { id: 'pauldron', need: [{ name: '铁羽', qty: 3 }, { name: '刻痕螺丝', qty: 2 }], cost: 1200, out: { name: '铁羽护肩', qty: 1, kind: '护具', desc: CRAFTED.铁羽护肩.desc } },
  { id: 'bellcharm', need: [{ name: '钟铜残片', qty: 1 }, { name: '刻痕螺丝', qty: 3 }], cost: 1500, out: { name: '钟铜护符', qty: 1, kind: '饰品', desc: CRAFTED.钟铜护符.desc } },
  { id: 'ashpill', need: [{ name: '灰烬骨粉', qty: 1 }, { name: '黏膜残片', qty: 2 }], cost: 500, out: { name: '灰烬药', qty: 1, kind: '消耗品', desc: CRAFTED.灰烬药.desc } },
  { id: 'mirrorshield', need: [{ name: '镜面碎片', qty: 2 }, { name: '刻钢碎块', qty: 2 }], cost: 1800, out: { name: '镜盾', qty: 1, kind: '护具', desc: CRAFTED.镜盾.desc } },
  { id: 'dagger', need: [{ name: '欠条', qty: 1 }, { name: '铁羽', qty: 2 }], cost: 900, out: { name: '欠条匕首', qty: 1, kind: '武器', desc: CRAFTED.欠条匕首.desc } },
  { id: 'greatsword', need: [{ name: '核兽骨', qty: 1 }, { name: '刻钢碎块', qty: 3 }], cost: 4000, out: { name: '核兽骨大剑', qty: 1, kind: '武器', desc: CRAFTED.核兽骨大剑.desc } },
  { id: 'coreorb', need: [{ name: '蚀核残片', qty: 1 }, { name: '钟铜残片', qty: 1 }], cost: 5000, out: { name: '蚀核心', qty: 1, kind: '饰品', desc: CRAFTED.蚀核心.desc } },
  { id: 'abysscharm', need: [{ name: '奈落碎片', qty: 1 }, { name: '深渊黏膜', qty: 1 }], cost: 6000, out: { name: '奈落护符', qty: 1, kind: '饰品', desc: CRAFTED.奈落护符.desc } },
];

/** 拿材料造一件东西 */
function craftItem(id) {
  const c = state.character;
  ensureInventory(c);
  const r = RECIPES.find((x) => x.id === id);
  if (!r) return;
  const owned = (name) => c.items.find((it) => it.name === name)?.qty || 0;
  const lack = r.need.find((n) => owned(n.name) < n.qty);
  if (lack) {
    toast(`材料不够：${lack.name} 还差 ${lack.qty - owned(lack.name)}`);
    return;
  }
  if ((Number(c.money) || 0) < (r.cost || 0)) {
    toast('钱不够付手工费');
    return;
  }
  r.need.forEach((n) => {
    const it = c.items.find((x) => x.name === n.name);
    if (!it) return;
    it.qty -= n.qty;
  });
  c.items = c.items.filter((it) => it.qty > 0);
  c.money = (Number(c.money) || 0) - (r.cost || 0);
  const has = c.items.find((it) => it.name === r.out.name);
  if (has) has.qty += r.out.qty;
  else c.items.push(makeItem(r.out.name, r.out.qty, systemOf(c).key));
  renderSheet();
  renderBag();
  persist();
  pushSystemLine(`制造完成 · ${r.out.name}${r.out.qty > 1 ? ` ×${r.out.qty}` : ''}${r.cost ? `（手工费 ${r.cost} ${currencyOf(c)}）` : ''}`, 'gain');
  toast(`造好了：${r.out.name}`);
}

/** 战利品回收价：打怪掉的东西也能卖、也有用 */
const LOOT_MARKET = {
  黏膜残片: { kind: '材料', price: 60, use: { hp: 2 }, desc: '半凝固的黏膜，贴上去能止血。用掉回 2 体力，卖也值点钱。' },
  湿润的蚀核碎屑: { kind: '材料', price: 140, use: { mp: 3 }, desc: '还带着蚀力的核屑，捏碎能回 3 蚀力；交给对策厅能换钱。' },
  低纯度蚀尘: { kind: '材料', price: 90, use: { mp: 2 }, desc: '一撮灰白的粉末，含微量蚀力。用掉回 2 蚀力。' },
  浸水纸屑: { kind: '材料', price: 25, desc: '泡烂的纸片，只剩一点线索的价值。' },
  椅背木片: { kind: '材料', price: 20, desc: '教室的木头碎块，可以烧、也可以卖。' },
  刻痕螺丝: { kind: '材料', price: 30, desc: '被蚀力咬出纹路的螺丝，五金店会收。' },
  蚀兽骨饰: { kind: '饰品', price: 480, bonus: { max: { sanMax: 2 } }, desc: '被打磨过的蚀兽骨，戴着心里会稳一点。精神上限 +2。' },
  蚀兽牙: { kind: '材料', price: 220, desc: '尖锐的兽牙，可以做护符，也能直接卖。' },
  净银弹: { kind: '消耗品', price: 320, desc: '能擦掉蚀纹的银色弹头。' },
  还人之核碎片: { kind: '材料', price: 1200, use: { san: 2 }, desc: '人形核心的碎片，握久了会听见声音。用掉回 2 精神，卖价很高。' },
  石灰粉笔: { kind: '材料', price: 15, desc: '黑板上掉下来的粉笔头，写下的名字会被擦掉。' },
  潮湿的蚀尘: { kind: '材料', price: 70, use: { mp: 2 }, desc: '从水洼里捞出来的蚀尘，湿的也能用。回 2 蚀力。' },
  锈铃: { kind: '材料', price: 180, use: { san: 1 }, desc: '摇一下会听见自己的名字。回 1 精神，卖价不错。' },
  铁羽: { kind: '材料', price: 160, desc: '铁鸦的羽毛，边缘利得能割破手指，做护具很合适。' },
  苔心: { kind: '材料', price: 200, use: { san: 2 }, desc: '苔圣中心那团软肉，含着会安静下来。回 2 精神。' },
  欠条: { kind: '材料', price: 150, desc: '收债人身上那叠纸，写着别人的名字与代价。' },
  镜面碎片: { kind: '材料', price: 320, desc: '镜师的碎片，照出来的东西比实际慢半拍。' },
  灰烬骨粉: { kind: '材料', price: 380, use: { hp: 3 }, desc: '灰母烧剩下的骨粉，止血很好用。回 3 体力。' },
  钟铜残片: { kind: '材料', price: 900, desc: '钟楼核兽身上剥下的铜片，摸上去还在微微震动。' },
  报废磁带: { kind: '材料', price: 40, desc: '扯出来的磁带缠成一团，倒回去也许还能看。' },
  黑色感光碎片: { kind: '材料', price: 120, desc: '录像怨影身上剥下的碎片，对着光会显出一帧旧画面。' },
  兽牙: { kind: '材料', price: 180, desc: '缝合犬留下的牙，磨得很平，像用过很多次。' },
  缝合线团: { kind: '材料', price: 90, use: { hp: 2 }, desc: '还没用完的粗线，缠伤口很好使。回 2 体力。' },
  玻璃鹿角: { kind: '材料', price: 520, desc: '透明的鹿角，切开时会有细小的声响。' },
  折射碎片: { kind: '材料', price: 260, desc: '玻璃鹿撞碎后留下的棱面，边缘薄得能切开光。' },
  雨蚀结晶: { kind: '材料', price: 340, use: { mp: 2 }, desc: '雨巢里凝出的湿结晶，含在舌下回 2 蚀力。' },
  湿透的校徽: { kind: '材料', price: 100, desc: '泡得发白的校徽，名字还认得出来。' },
  刻钢碎块: { kind: '材料', price: 300, desc: '刻钢被咬下来的碎块，可以回炉，也能卖给五金铺。' },
  铁喰甲片: { kind: '材料', price: 460, desc: '铁喰背上的硬甲，打孔很费钻头。' },
  残影薄片: { kind: '材料', price: 240, desc: '影剥留下的薄薄一层影子，夹在书里会自己动。' },
  褪色的照片: { kind: '材料', price: 60, desc: '早年的合影，人脸都模糊了，边角被人捏过。' },
  鸣釜铜渣: { kind: '材料', price: 700, desc: '敲下来的铜渣，扔在地上会自己发出低低的震。' },
  刻符铁片: { kind: '材料', price: 380, desc: '刻着规则符号的铁片，读久了会忘掉自己刚说过什么。' },
  空白黏膜: { kind: '材料', price: 800, use: { san: 2 }, desc: '白噬留下的空白，贴着额头能压住一段记忆。回 2 精神。' },
  被嚼过的蚀核: { kind: '材料', price: 1100, use: { mp: 4 }, desc: '被啃掉一半的核，还在往外渗蚀力。回 4 蚀力。' },
  停摆的齿轮: { kind: '材料', price: 950, desc: '时针兽身体里的齿轮，指针停在某一秒不动。' },
  因果残屑: { kind: '材料', price: 1400, use: { san: 2 }, desc: '从被重演的那一秒里剥下的渣子。回 2 精神。' },
  还人的随身物: { kind: '材料', price: 260, desc: '一只旧笔袋，里面还有没写完的补习作业。' },
  体温尚存的校徽: { kind: '材料', price: 420, use: { san: 1 }, desc: '还人握着的校徽，一直是温的。回 1 精神。' },
  核兽骨: { kind: '材料', price: 2200, desc: '核兽的骨头，重得离谱，是打造 S 级装备的底料。' },
  蚀核残片: { kind: '材料', price: 2600, use: { mp: 5 }, desc: '整片蚀域的核心碎片，捏碎能回 5 蚀力，也是最贵的材料。' },
  雨神鳞: { kind: '材料', price: 2400, desc: '一片带着雨线的鳞，翻过来能看见倒映的云。' },
  溺者名录: { kind: '材料', price: 3000, use: { san: 3 }, desc: '记着所有被雨淹没的名字，读一行就少一分力气。回 3 精神。' },
  深渊黏膜: { kind: '材料', price: 2800, use: { cor: -6 }, desc: '奈落投影身上剥下的黏膜，能压住堕蚀。堕蚀 −6。' },
  奈落碎片: { kind: '材料', price: 6000, use: { san: 3, mp: 3 }, desc: '不属于这个世界的一块，握在手里会听见门后的风。回 3 精神、3 蚀力。' },
};

/** 把一个目录条目变成背包里的一件（数量另存） */
function makeItem(name, qty, c) {
  const cat = catalogEntry(name, c);
  return {
    name,
    qty: Math.max(1, Math.round(Number(qty) || 1)),
    kind: cat ? cat.kind : 'gear',
    slot: cat ? cat.slot || '' : '',
    price: cat ? cat.price : 0,
    desc: cat ? cat.desc : '',
    use: cat && cat.use ? { ...cat.use } : null,
    bonus: cat && cat.bonus ? cat.bonus : null,
    atk: cat ? cat.atk || 0 : 0,
    def: cat ? cat.def || 0 : 0,
  };
}

function startingKit(sysKey) {
  const kit = STARTING_KIT[sysKey] || STARTING_KIT.coc;
  const probe = { system: sysKey };
  return {
    money: kit.money,
    items: kit.items.map(([name, qty]) => makeItem(name, qty, probe)),
    equipment: { weapon: '', armor: '', accessory: '', tool: '' },
  };
}

/** 旧存档可能没有这些字段，补齐 */
function ensureInventory(c) {
  if (!c) return c;
  if (!Array.isArray(c.items)) c.items = [];
  if (!c.equipment || typeof c.equipment !== 'object') {
    c.equipment = { weapon: '', armor: '', accessory: '', tool: '' };
  }
  for (const slot of ['weapon', 'armor', 'accessory', 'tool']) {
    if (typeof c.equipment[slot] !== 'string') c.equipment[slot] = '';
  }
  if (!Number.isFinite(Number(c.money))) c.money = (STARTING_KIT[systemOf(c).key] || STARTING_KIT.coc).money;
  return c;
}

/** 已装备物品提供的加成 */
function itemBonus(c) {
  ensureInventory(c);
  const sum = { skills: {}, max: { hpMax: 0, mpMax: 0, sanMax: 0 }, atk: 0, def: 0 };
  for (const name of Object.values(c.equipment)) {
    if (!name) continue;
    const it = c.items.find((x) => x.name === name);
    if (!it) continue;
    sum.atk += Number(it.atk) || 0;
    sum.def += Number(it.def) || 0;
    for (const [k, v] of Object.entries((it.bonus && it.bonus.skills) || {})) {
      sum.skills[k] = (sum.skills[k] || 0) + Number(v);
    }
    for (const [k, v] of Object.entries((it.bonus && it.bonus.max) || {})) {
      sum.max[k] = (sum.max[k] || 0) + Number(v);
    }
  }
  return sum;
}

/** 实际生效的技能值（基础 + 装备） */
function effSkill(c, name) {
  const base = Number(c.skills[name]);
  const bonus = itemBonus(c).skills[name] || 0;
  if (!Number.isFinite(base)) return 25 + bonus;
  return Math.min(99, base + bonus);
}

/** 实际生效的数值上限 */
function maxOf(c, key) {
  const baseKey = key.endsWith('Max') ? key : key + 'Max';
  const base = Number(c[baseKey]) || 0;
  return base + (itemBonus(c).max[baseKey] || 0);
}

function equipSlotLabel(slot) {
  return { weapon: '武器', armor: '护具', accessory: '饰品', tool: '工具' }[slot] || slot;
}

function generateCharacter(seedName, system = 'coc') {
  if (system === 'academy') {
    const attrs = rollAcademyAttrs();
    const talent = TALENT_POOL[Math.floor(Math.random() * TALENT_POOL.length)];
    const skills = {};
    for (const [name, base] of ACADEMY_SKILLS) {
      if (name === '闪避') skills[name] = Math.floor(attrs.agi / 2);
      else if (name === '天赋蚀能') skills[name] = 50;
      else skills[name] = base ?? 20;
    }
    const { hp, mp, san } = deriveAcademy(attrs);
    return {
      system: 'academy',
      name: seedName || ACADEMY_NAMES[Math.floor(Math.random() * ACADEMY_NAMES.length)],
      age: 15 + d(3),
      occupation: ACADEMY_GRADES[d(3) - 1],
      school: ['刻乃滨第一高等学院', '绫樱高等学院', '苍岚工业高等学院', '圣路西亚女学院', '灰岭高等学院'][d(5) - 1],
      rank: ['D', 'D+', 'C−', 'C', 'C+', 'B−'][d(6) - 1],
      talent: talent.name,
      talentNote: talent.note,
      attrs,
      skills,
      hp, hpMax: hp,
      mp, mpMax: mp,
      san, sanMax: san,
      cor: 0,
      luck: (d(6) + d(6) + d(6)) * 5,
      image: '',
      ...startingKit('academy'),
    };
  }

  const attrs = rollAttrs();
  const occ = OCCUPATIONS[Math.floor(Math.random() * OCCUPATIONS.length)];
  const skills = {};
  for (const [name, base] of SKILL_BASE) {
    if (name === '闪避') skills[name] = Math.floor(attrs.dex / 2);
    else if (name === '母语') skills[name] = attrs.edu;
    else skills[name] = base ?? 5;
  }
  for (const [name, add] of Object.entries(occ.boost)) {
    if (skills[name] !== undefined) skills[name] = Math.min(99, skills[name] + add);
  }
  const { hp, mp, san } = derive(attrs);
  return {
    system: 'coc',
    name: seedName || NAME_POOL[Math.floor(Math.random() * NAME_POOL.length)],
    age: 20 + d(3) * 5,
    occupation: occ.name,
    attrs,
    skills,
    hp, hpMax: hp,
    mp, mpMax: mp,
    san, sanMax: san,
    luck: (d(6) + d(6) + d(6)) * 5,
    image: '',
    ...startingKit('coc'),
  };
}

/* ------------------------------------------------------------ 剧本预设角色 */

/** 某个剧本自带的「默认角色」：开团时没有自己的角色就用这张 */
const CHARACTER_PRESETS = {
  'pure-academy': {
    name: '陆空',
    age: 16,
    occupation: '一年级',
    school: '刻乃浜第一高等学院',
    rank: 'C',
    talent: '矢量操纵',
    talentNote:
      '能扭转攻击的方向与动量，把子弹、兽爪与冲击一并化作计算中的变量；受凡人之躯所限，无法驾驭过大的能量，却总能在极限之内比别人多算一步。',
    background:
      '华夏来的交换生，开学前两周才落地，住在刻一男生宿舍四楼。老家是内陆一座普通城市，因蚀能适性测试被判出罕见的规则系天赋，才拿到这张单程机票，被塞进这座一半是学校、一半是对策厅前线的学园都市。日语还带着口音，队服大了一号，宿舍桌上摊着一本写满推演的笔记本；随身两台矢量计算器，和一本记满每一次蚀能事故方向与规模的册子。',
    persona:
      '冷静、理性、近乎固执地相信一切现象皆有解；面对恐慌与混乱时反而会比旁人更镇定。被问到「你怕不怕」时，答案永远是「算过就知道」。用推演代替安慰；不逞强，也不低估对手。',
    attrs: { vit: 40, agi: 45, wil: 60, int: 75, per: 65, cha: 35 },
    skills: { 天赋蚀能: 55, 洞察: 55, 学力: 60, 索敌: 45, 近战: 35, 潜行: 30 },
  },
};

/* ------------------------------------------------------------ 开局三种：随机 / 自定义 / 借 IP */

const ACADEMY_PERSONAS = [
  '冷静、理性，相信一切现象皆有解；越乱的时候反而越沉得住气。',
  '嘴上没个把门的，插科打诨是习惯，真出事时第一个挡在前面。',
  '温吞、慢半拍，但答应的事一定会做到，记性极好。',
  '好胜，输不起，输了会自己加练到路灯熄灭。',
  '怕麻烦，能躲就躲；躲不掉的时候下手比别人都狠。',
  '礼貌到近乎疏离，习惯先观察再开口，很少说真心话。',
  '爱笑，谁都聊得来，但没人知道她真正在意什么。',
  '认死理，讲规矩，见不得有人当着他的面欺负弱者。',
  '话少，眼神重；不解释自己，也不轻易信人。',
  '好奇心过剩，看到怪事会往前凑而不是往后退。',
  '温和、体面，怕给人添麻烦，把自己排在最后。',
  '骄傲，藏不住优越感，但确实有骄傲的本事。',
];

const ACADEMY_BACKGROUNDS = [
  '华夏来的交换生，开学前两周才落地，语言还带着口音，队服大一号。',
  '本地人，父母在对策厅后勤，家里常年备着三箱封晶弹。',
  '孤儿院长大，靠奖学金考进来，什么活都肯接，学费自己挣。',
  '教会学校转来的插班生，说话带旧式敬语，对蚀域有种奇怪的熟悉。',
  '前运动员，因一次蚀域事故退役转学，右膝还留着淡疤。',
  '小报记者家的孩子，书包里永远有录音笔和一台旧相机。',
  '家族旁支，被送来「见世面」，实则被长辈盯着修行。',
  '在封止蚀域边上长大，见过三次蚀兽，两次没跑掉。',
  '奖学金生里最沉默的那个，放学后在三町目打工到十点。',
  '从外地考来的普通学生，入学第一周就撞见了不该看的东西。',
];

/** 借别处的能力：每项自带三个衍生技（名字带天赋前缀即可被识别） */
const IP_POOLS = {
  naruto: {
    label: '火影忍者',
    abilities: [
      { name: '写轮眼', note: '把对手的动作拆成一帧一帧来看：能预判、能复制，代价是精神被烧出一道痕。', branches: [['洞察', '看穿下一手的落点'], ['幻术', '让对方看见自己最怕的东西'], ['拷贝', '把刚见过的招式原样还回去']], focus: '演算', attrs: { int: 6, per: 8, vit: -4 } },
      { name: '螺旋丸', note: '把蚀力压进掌心搓成一颗旋转的球，近身一击能掀翻半个走廊。', branches: [['贯注', '蓄力两拍换一次重击'], ['大玉', '范围扩大到三米'], ['回旋', '打空也不失位']], focus: '战斗', attrs: { vit: 6, agi: 4, int: -2 } },
      { name: '影分身', note: '用蚀力凝出实体分身，能替自己挨一下、也能同时做两件事。', branches: [['替身', '闪避时留下残影'], ['多段', '同时从两个方向出手'], ['侦察', '派出去探一条走廊']], focus: '支援', attrs: { agi: 4, int: 4 } },
      { name: '须佐能乎', note: '把蚀力外化成一具半透明的巨人装甲，攻守一体，但开一次就要透支。', branches: [['骨架', '一层可挡一击的外壳'], ['巨臂', '远程抓取与摔投'], ['箭雨', '覆盖一整段走廊']], focus: '战斗', attrs: { vit: 10, wil: 4, agi: -4 } },
    ],
  },
  jujutsu: {
    label: '咒术回战',
    abilities: [
      { name: '无下限', note: '在他和你之间塞进无限的距离：看起来一步之遥，永远够不着。', branches: [['延迟', '让攻击慢到看得见'], ['不可触', '近身战几乎打不中'], ['反转', '把距离折回给出手的人']], focus: '演算', attrs: { int: 8, per: 6, vit: -2 } },
      { name: '十种影法术', note: '从影子里唤出式神：狗、鸟、还有更大更旧的东西，每只都能替你打一会儿。', branches: [['玉犬', '放出追迹的影犬'], ['鵺', '空中侦察与俯冲'], ['满象', '用重量压住一个区域']], focus: '支援', attrs: { int: 6, per: 4, wil: 4 } },
      { name: '领域展开', note: '把一小片空间改写成你的规则：在这里，命中是默认结果。', branches: [['封闭', '对手一步也走不出去'], ['必中', '这一击不打偏'], ['换取', '代价是当场的蚀力']], focus: '战斗', attrs: { wil: 10, int: 6, vit: -4 } },
      { name: '反转术式', note: '把蚀力的流向倒过来，伤口会自己合上；但每次都是在烧自己的命。', branches: [['愈合', '战斗里回一口体力'], ['净化', '压住堕蚀的翻涌'], ['回灌', '把伤害退给近身的人']], focus: '支援', attrs: { wil: 6, vit: 6, agi: -2 } },
    ],
  },
  demon: {
    label: '鬼灭之刃',
    abilities: [
      { name: '水之呼吸', note: '把呼吸压到某个节奏上，身体会自己走出一条最省力的弧线，一击接一击不断。', branches: [['拾之型', '连续三段的流水斩'], ['凪', '受身不动，卸掉力道'], ['雨', '把水汽变成遮蔽']], focus: '战斗', attrs: { vit: 6, agi: 6 } },
      { name: '雷之呼吸', note: '拔刀的一瞬把整个人压成一束直线，快到你只听见收鞘的声音。', branches: [['霹雳一闪', '先手拔刀'], ['迅雷', '连拔两次'], ['神速', '位移到背后']], focus: '战斗', attrs: { agi: 10, vit: 2, wil: -2 } },
      { name: '日之呼吸', note: '最古老的那一套：刀上会附着灼热，对蚀兽的核有额外的破坏。', branches: [['火之神神乐', '灼烧持续两拍'], ['炎舞', '横扫整条走廊'], ['赫刀', '对核心重创']], focus: '战斗', attrs: { vit: 8, agi: 4, san: -2 } },
      { name: '通透世界', note: '闭上眼反而看得见：血流、肌肉的起伏、下一拍要往哪边动。', branches: [['读心', '预判对方的行动'], ['静息', '压住自己的存在感'], ['一击', '只出一刀，且必中']], focus: '演算', attrs: { per: 10, int: 4 } },
    ],
  },
  jojo: {
    label: 'JOJO 的奇妙冒险',
    abilities: [
      { name: '白金之星', note: '近身范围里的一小段时间归他管：出拳快到看不清，甚至能把时间按停两秒。', branches: [['连打', '一回合多段'], ['时停', '二拍内先手'], ['精准', '摘掉对方手里的东西']], focus: '战斗', attrs: { agi: 8, vit: 6 } },
      { name: '黄金体验', note: '碰过的东西会长出新的形状：石头变藤、伤口变成花，也能让人动得比想的慢。', branches: [['赋予生命', '造出可用的活物'], ['改造', '把环境变成障碍'], ['迟滞', '让对手动作慢半拍']], focus: '支援', attrs: { int: 6, per: 6 } },
      { name: '天气预报', note: '在很小的范围里改天气：雾、雨、雷，全看他想让这一条街变成什么样。', branches: [['浓雾', '遮蔽视线'], ['落雷', '定点贯穿'], ['顺风', '吹动整片区域']], focus: '演算', attrs: { int: 8, per: 6, vit: -2 } },
      { name: '天堂之门', note: '翻开对方的记忆像翻书：能读，也能写进去一条不存在的规矩。', branches: [['读取', '挖出隐瞒的往事'], ['写入', '让对方做一件小事'], ['撕页', '让对方忘掉一件事']], focus: '人际', attrs: { int: 8, cha: 6, vit: -4 } },
    ],
  },
  fate: {
    label: 'Fate 系列',
    abilities: [
      { name: '投影魔术', note: '凭想象在手里凝出武器与道具，越熟悉的东西越结实，陌生的一碰就碎。', branches: [['加固', '让投影扛住一次冲击'], ['复制', '同时凝出两件'], ['崩解', '把投影炸成碎片']], focus: '战斗', attrs: { int: 8, vit: 2 } },
      { name: '宝石魔术', note: '把蚀力灌进宝石，一次性的重击：出手慢，但打得穿防护。', branches: [['烈焰', '范围灼烧'], ['冻结', '限制移动'], ['决算', '一次用掉全部存量']], focus: '战斗', attrs: { int: 6, wil: 6, agi: -2 } },
      { name: '令咒', note: '手背上的三道纹：可以让某个人当场做到超出自己极限的一件事，用完一道就少一道。', branches: [['强令', '逼出一次极限'], ['转位', '把人从危险里拉出来'], ['连锁', '让两个人的动作同步']], focus: '人际', attrs: { cha: 8, wil: 6 } },
      { name: '固有结界', note: '把心里的那片风景铺到现实上：一整片地面换成你的战场，代价不小。', branches: [['展开', '改变整片地形'], ['压制', '在结界里我先手'], ['褪去', '结束后留一身空']], focus: '演算', attrs: { wil: 10, int: 4, vit: -4 } },
    ],
  },
  bleach: {
    label: '死神',
    abilities: [
      { name: '斩魄刀', note: '刀里住着一个名字：喊出来，刀的形状和规则都会变。', branches: [['始解', '解放一段真正的刀型'], ['风压', '远程斩出一道气'], ['鞘击', '不拔刀的一击']], focus: '战斗', attrs: { vit: 6, agi: 6 } },
      { name: '鬼道', note: '咏唱一段固定的句子，把蚀力排成束：破道打人，缚道绑人。', branches: [['破道', '贯穿式的直击'], ['缚道', '把目标定在原地'], ['舍弃咏唱', '快，但威力打折']], focus: '演算', attrs: { int: 8, per: 4 } },
      { name: '瞬步', note: '脚下一空，人已经在三步之外：看得见影子，抓不到人。', branches: [['残影', '闪避后立刻位移'], ['贴身', '绕到背后'], ['带人', '拉着一个人一起走']], focus: '战斗', attrs: { agi: 10, vit: 2 } },
      { name: '虚化', note: '借一点不属于人的东西：速度与力量暴涨，代价是每次都在往那边滑一点。', branches: [['面具', '短时强化抗击打'], ['黑腔', '撕开一条短距通道'], ['失控', '伤害翻倍，堕蚀也翻倍']], focus: '战斗', attrs: { vit: 8, agi: 6, wil: -4 } },
    ],
  },
  onepunch: {
    label: '一拳超人',
    abilities: [
      { name: '认真系列', note: '把力量收到极致再放出来一次：多数时候，一击就结束，但你会累得说不出话。', branches: [['普通拳', '稳定的一击'], ['连续', '两拍之内再补一次'], ['收力', '打偏也不伤到自己']], focus: '战斗', attrs: { vit: 12, agi: 2, int: -4 } },
      { name: '流水岩碎拳', note: '以柔化刚的拳法：不打硬，专找结构最松的那一处，一击拆掉。', branches: [['拆解', '破掉对方的护具'], ['连击', '同一处连打三次'], ['借力', '把力道还回去']], focus: '战斗', attrs: { agi: 8, per: 6 } },
      { name: '念动力', note: '不动手也能把人按在墙上：越近越强，越远越虚。', branches: [['压制', '把目标钉在原地'], ['投掷', '扔出去撞墙'], ['屏障', '挡下一击']], focus: '演算', attrs: { int: 8, wil: 6, vit: -2 } },
      { name: '金属球棒', note: '越是受伤越来劲：血越热，挥出去的那一下越重。', branches: [['蓄势', '受伤后伤害提升'], ['回旋', '扫倒一片'], ['硬顶', '硬吃一击再还手']], focus: '战斗', attrs: { vit: 10, wil: 6, int: -4 } },
    ],
  },
  mha: {
    label: '我的英雄学院',
    abilities: [
      { name: '半冷半燃', note: '半边身体结霜、半边烧红：能冻住地面，也能一把火烧穿掩体。', branches: [['冰墙', '造出可挡的墙'], ['焰击', '直线灼烧'], ['中和', '同时用两边稳住场面']], focus: '战斗', attrs: { vit: 6, int: 4 } },
      { name: '爆破', note: '掌心出汗，汗会炸：近身是他最舒服的距离。', branches: [['连爆', '一回合多段'], ['推进', '把自己炸到半空'], ['大招', '一次掀翻走廊']], focus: '战斗', attrs: { agi: 8, vit: 6 } },
      { name: '洗脑', note: '只要对方回你一句话，接下来那几秒他就得听你的。', branches: [['定格', '定住一个人'], ['误导', '让他打自己的同伴'], ['解', '立刻松开']], focus: '人际', attrs: { cha: 10, int: 4, vit: -4 } },
      { name: '硬化', note: '皮肤变成一层壳：能硬吃，也能当撞锤用。', branches: [['铁壁', '硬接一击'], ['冲撞', '整个人当撞锤'], ['卸力', '把伤害分给地面']], focus: '战斗', attrs: { vit: 12, agi: -4 } },
    ],
  },
};

function pickRand(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** 天赋没给出可识别的词时，按方向给一套像样的衍生技后缀 */
const FOCUS_BRANCH_WORDS = {
  战斗: [['突进', '抢在对方之前收短距离'], ['连击', '同一拍里再补一手'], ['格挡', '用最小动作卸掉力道']],
  演算: [['扫掠', '把感知铺满一条走廊'], ['推演', '预判下一手的落点'], ['构形', '在身周立起防护']],
  支援: [['净化', '把蚀力从伤口里拽出来'], ['急救', '压住大出血'], ['构筑', '临时做一道屏障']],
  人际: [['读人', '从语气里定位对方的软处'], ['伪装', '把自己的存在感压下去'], ['交涉', '让对方先开口']],
  均衡: [['掌控', '把力道锁在可控范围'], ['爆发', '一次性放出全部'], ['渗透', '绕开正面直取薄弱处']],
};

/** 从名字里挑三个像样的衍生技：描述里有真词就用，否则按方向给 */
function branchPlanFor(c, focus) {
  const derived = talentSkillNames({ name: c.name, ability: c.talent, note: c.talentNote || '' });
  const suffix = derived.map((n) => String(n).split('·').slice(1).join('·'));
  const real = suffix.filter((s) => s && !TALENT_SUFFIX.includes(s));
  if (real.length >= 2) return derived;
  return FOCUS_BRANCH_WORDS[focus] || FOCUS_BRANCH_WORDS.均衡;
}

/** 按方向把技能补全（缺的填基础值，强项 +10） */
function completeAcademySkills(c, focus = '均衡') {
  const attrs = c.attrs || {};
  const boost = {
    战斗: ['近战', '射击', '炼身', '体能', '闪避'],
    演算: ['索敌', '洞察', '障壁', '隐形'],
    支援: ['消蚀', '医疗', '机械', '电脑'],
    人际: ['话术', '潜行', '学力'],
    均衡: [],
  }[focus] || [];
  c.skills = c.skills || {};
  ACADEMY_SKILLS.forEach(([name, base]) => {
    if (c.skills[name] === undefined) {
      if (name === '闪避') c.skills[name] = Math.floor((attrs.agi || 50) / 2);
      else if (name === '天赋蚀能') c.skills[name] = 50;
      else c.skills[name] = base ?? 20;
    }
  });
  boost.forEach((name) => {
    if (c.skills[name] !== undefined) c.skills[name] = Math.min(95, c.skills[name] + 10);
  });
  return c;
}

/** 把三个衍生技挂到卡上（名字带天赋前缀，技能面板会认） */
function attachBranches(c, talent, branches) {
  c.skillNotes = c.skillNotes || {};
  const names = [];
  (branches || []).forEach((b, i) => {
    const [suffix, desc] = Array.isArray(b) ? b : [b, ''];
    const name = suffix.startsWith(`${talent}·`) ? suffix : `${talent}·${suffix}`;
    if (c.skills[name] === undefined) c.skills[name] = Math.max(30, 52 - i * 6);
    c.skillNotes[name] = desc || '在实战里长出来的一手，能单独施展。';
    names.push(name);
  });
  c.derivedExtra = Array.from(new Set([...(c.derivedExtra || []), ...names]));
  return names;
}

/** ① 随机：五行属性 + 随机天赋/性格/背景，技能补全 */
function randomAcademyCard(seed) {
  const base = generateCharacter(seed ? undefined : null, 'academy');
  const persona = pickFrom(ACADEMY_PERSONAS);
  const bg = pickFrom(ACADEMY_BACKGROUNDS).replace(/\{school\}/g, base.school);
  const focus = pickFrom(['战斗', '演算', '支援', '人际', '均衡']);
  const c = {
    ...base,
    persona,
    background: bg,
  };
  completeAcademySkills(c, focus);
  attachBranches(c, c.talent, branchPlanFor(c, focus));
  return c;
}

/** ② 自定义：用表单里写的东西造卡，技能按方向补全 */
function customAcademyCard(form) {
  const base = generateCharacter(undefined, 'academy');
  const talent = String(form.talent || '').trim() || base.talent;
  const c = {
    ...base,
    name: String(form.name || '').trim() || base.name,
    occupation: String(form.grade || '').trim() || base.occupation,
    school: String(form.school || '').trim() || base.school,
    talent,
    talentNote: String(form.talentNote || '').trim() || base.talentNote,
    persona: String(form.persona || '').trim() || pickFrom(ACADEMY_PERSONAS),
    background: String(form.bg || '').trim() || pickFrom(ACADEMY_BACKGROUNDS),
  };
  completeAcademySkills(c, form.focus || '均衡');
  if (form.skills && typeof form.skills === 'object') {
    Object.entries(form.skills).forEach(([name, value]) => {
      if (name && Number.isFinite(Number(value))) c.skills[name] = Math.max(5, Math.min(95, Number(value)));
    });
  }
  attachBranches(c, talent, branchPlanFor(c, form.focus || '均衡'));
  return c;
}

/** ③ 借 IP：把别的作品的招式翻成蚀能天赋 */
function ipAcademyCard(ipKey, index, name) {
  const pool = IP_POOLS[ipKey] || IP_POOLS.naruto;
  const ab = pool.abilities[index % pool.abilities.length];
  const base = generateCharacter(undefined, 'academy');
  const attrs = { ...base.attrs };
  Object.entries(ab.attrs || {}).forEach(([k, v]) => {
    if (attrs[k] === undefined) return;
    attrs[k] = Math.max(20, Math.min(90, attrs[k] + v));
  });
  const c = {
    ...base,
    name: String(name || '').trim() || base.name,
    attrs,
    talent: ab.name,
    talentNote: `${ab.note}（来自「${pool.label}」的能力，在这个世界里被记为蚀能天赋。）`,
    persona: pickFrom(ACADEMY_PERSONAS),
    background: pickFrom(ACADEMY_BACKGROUNDS).replace(/\{school\}/g, base.school),
  };
  completeAcademySkills(c, ab.focus || '均衡');
  attachBranches(c, ab.name, ab.branches);
  const d = deriveFor(c);
  c.hp = c.hpMax = d.hp;
  c.mp = c.mpMax = d.mp;
  c.san = c.sanMax = d.san;
  return c;
}


function presetFor(sc) {
  if (!sc) return null;
  const id = String(sc.id || '').replace(/^(user|builtin):/, '');
  return CHARACTER_PRESETS[id] || null;
}

/** 用预设卡造一个角色（属性/技能按卡来，其余沿用生成规则） */
function characterFromPreset(p, system = 'academy', keepSkills = null) {
  const c = generateCharacter(p.name, system);
  Object.assign(c, {
    name: p.name,
    age: p.age ?? c.age,
    occupation: p.occupation ?? c.occupation,
    school: p.school ?? c.school,
    rank: p.rank ?? c.rank,
    talent: p.talent ?? c.talent,
    talentNote: p.talentNote ?? c.talentNote,
    background: p.background || '',
    persona: p.persona || '',
    attrs: { ...c.attrs, ...(p.attrs || {}) },
    // 玩家自己练出来的技能优先：预设只填「没有的那几项」，绝不覆盖
    skills: { ...c.skills, ...(p.skills || {}), ...(keepSkills || {}) },
  });
  if (c.skills['闪避'] !== undefined) c.skills['闪避'] = Math.floor(c.attrs.agi / 2);
  const derived = deriveFor(c);
  c.hp = c.hpMax = derived.hp;
  c.mp = c.mpMax = derived.mp;
  c.san = c.sanMax = derived.san;
  c.cor = 0;
  return c;
}

/** 该给这个剧本什么角色：有预设用预设，否则随机生成 */
function newCharacterFor(sc) {
  const sysKey = sc ? sc.system : 'coc';
  const preset = presetFor(sc);
  const prev = state.character;
  const keep = prev && systemOf(prev).key === sysKey ? prev.skills : null;
  return preset ? characterFromPreset(preset, sysKey, keep) : generateCharacter(null, sysKey);
}

/** 开新档时的三种开局：剧本默认角色 / 随机角色 / 自定义（先给张默认卡，再让玩家改） */
function buildNewCharacter(sc, mode = 'preset') {
  const sysKey = sc ? sc.system : 'coc';
  const preset = presetFor(sc);
  if (mode === 'random') return generateCharacter(null, sysKey);
  if (preset) return characterFromPreset(preset, sysKey, mode === 'keep' ? state.character?.skills : null);
  return generateCharacter(null, sysKey);
}

function toast(message, ms = 2200, tone = '') {
  const el = $('#toast');
  el.textContent = message;
  el.dataset.tone = tone;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, ms);
}

/* ------------------------------------------------------------ 剧本 / 人物 */

function scenarioFromBuiltin(m) {
  const sections = [];
  const push = (title, text) => {
    const body = String(text || '').trim();
    if (body) sections.push({ title, text: body });
  };
  push('简介', [m.public, m.intro].filter(Boolean).join('\n\n'));
  push('真相', m.truth);
  push('人物', (m.npcs || []).map((n) => `${n.name}｜${n.role}｜${n.note || ''}`).join('\n'));
  push('线索', (m.clues || []).map((x, i) => `${i + 1}. ${x}`).join('\n'));
  push('场景', (m.scenes || []).map((s) => `${s.name}：${s.note}`).join('\n'));
  push('氛围', m.tone);

  return {
    key: `builtin:${m.id}`,
    id: m.id,
    builtin: true,
    title: m.title,
    era: m.era || '',
    subtitle: m.era || '',
    difficulty: m.difficulty || '',
    tags: m.tags || [],
    tagline: m.tagline || '',
    brief: m.public || '',
    intro: m.intro || '',
    system: 'coc',
    sections,
    characters: (m.npcs || []).map((n) => ({
      name: n.name,
      org: '',
      role: n.role || '',
      rank: '',
      ability: '',
      note: n.note || '',
    })),
  };
}

function scenarioFromUser(s) {
  return {
    key: `user:${s.id}`,
    id: s.id,
    builtin: false,
    title: s.title,
    era: s.subtitle || '',
    subtitle: s.subtitle || '',
    difficulty: '',
    tags: Array.isArray(s.tags) ? s.tags : [],
    tagline: s.brief || '',
    brief: s.brief || '',
    intro: s.intro || '',
    system: s.system === 'coc' ? 'coc' : 'academy',
    sections: Array.isArray(s.sections) ? s.sections : [],
    characters: Array.isArray(s.characters) ? s.characters : [],
    cover: s.cover || '',
  };
}

function currentScenario() {
  const key = String(state.moduleId || '');
  if (key.startsWith('user:')) {
    const hit = runtime.scenarios.find((s) => `user:${s.id}` === key);
    if (hit) return scenarioFromUser(hit);
  }
  const bid = key.replace(/^builtin:/, '');
  const m = runtime.modules.find((x) => x.id === bid) || runtime.modules[0];
  return m ? scenarioFromBuiltin(m) : null;
}

function currentModule() {
  return currentScenario();
}

/** 把剧本里的人物定义并进运行时人物表，保留好感度与已上传的立绘 */
function syncCharacters() {
  const sc = currentScenario();
  const key = sc ? sc.key : '';
  const prev = (state.characters || []).filter((c) => c.scene === key);
  const byName = new Map(prev.map((c) => [c.name, c]));

  const list = ((sc && sc.characters) || []).map((def) => {
    const old = byName.get(def.name) || {};
    return {
      name: def.name,
      org: def.org || old.org || '',
      role: def.role || old.role || '',
      rank: def.rank || old.rank || '',
      rank2: def.rank2 || old.rank2 || '',
      age: def.age || old.age || '',
      ability: def.ability || old.ability || '',
      note: def.note || old.note || '',
      persona: old.personaDirty ? old.persona || '' : def.persona || old.persona || '',
      rel: old.rel || def.rel || '',
      image: old.image || def.image || '',
      profile: old.profile?.v === PROFILE_VER ? old.profile : def.profile?.v === PROFILE_VER ? def.profile : null,
      affinity: typeof old.affinity === 'number' ? old.affinity : typeof def.affinity === 'number' ? def.affinity : 20,
      scene: key,
    };
  });

  const names = new Set(list.map((c) => c.name));
  const manual = (state.characters || [])
    .filter((c) => c.manual && !names.has(c.name))
    .map((c) => {
      // 手动加的人如果名字对得上剧本人物表，用剧本里的组织补上，避免出现「未编组」
      const def = ((sc && sc.characters) || []).find((d) => d.name === c.name);
      if (!def) return c;
      return {
        ...c,
        org: c.org || def.org || '',
        role: c.role || def.role || '',
        rank: c.rank || def.rank || '',
        ability: c.ability || def.ability || '',
      };
    });
  state.characters = [...list, ...manual];
}

function bigrams(text) {
  const terms = new Set();
  const chunks = String(text || '').replace(/[^\u4e00-\u9fa5A-Za-z0-9]+/g, ' ').split(/\s+/);
  for (const chunk of chunks) {
    if (chunk.length >= 2 && /^[A-Za-z0-9]+$/.test(chunk)) {
      terms.add(chunk.toLowerCase());
      continue;
    }
    for (let i = 0; i < chunk.length - 1; i += 1) terms.add(chunk.slice(i, i + 2));
  }
  return terms;
}

/** 按当前对话从剧本资料里挑出相关小节，控制注入的上下文长度 */
function pickLore(scenario, budget = 1600) {
  const secs = (scenario && scenario.sections) || [];
  if (!secs.length) return '';
  const recent = state.messages.slice(-6).map((m) => m.content || '').join(' ');
  const terms = bigrams(`${recent} ${state.title} ${(scenario.tags || []).join(' ')}`);

  const scored = secs
    .map((s, i) => {
      const hay = `${s.title}\n${s.text}`;
      let score = i < 2 ? 2 : 0;
      for (const t of terms) {
        if (hay.includes(t)) score += 1;
        if (s.title.includes(t)) score += 2;
      }
      return { s, score, i };
    })
    .sort((a, b) => b.score - a.score || a.i - b.i);

  const picked = [];
  let len = 0;
  for (const { s } of scored) {
    if (len >= budget) break;
    const piece = `【${s.title}】\n${s.text}`;
    if (len + piece.length > budget * 1.4) continue;
    picked.push(piece);
    len += piece.length;
  }
  return picked.join('\n\n');
}

function rosterText(limit = 46) {
  const list = state.characters || [];
  if (!list.length) return '（暂无登记人物）';
  const cut = (s, n) => {
    const t = String(s || '').trim();
    return t.length > n ? `${t.slice(0, n)}…` : t;
  };
  const lines = list.slice(0, limit).map((c) => {
    const head = [c.name, c.org, c.role, rankText(c)].filter(Boolean).join('｜');
    const mood = moodOf(c);
    const tail = [c.ability, `好感 ${c.affinity}（${affinityLabel(Number(c.affinity) || 0)}）`, `心情 ${mood.name}`, cut(c.persona || c.note, 40)].filter(Boolean).join('｜');
    return tail ? `${head}｜${tail}` : head;
  });
  const facs = factionIndex();
  if (facs.length) {
    const brief = facs.slice(0, 12).map((f) => `${f.name}（${f.members.length} 人）`).join('、');
    lines.unshift(`势力分布：${brief}`);
  }
  return lines.join('\n');
}

/** 最近几段叙述里出场的人 —— 把他们的身份、性格和原文设定单独提给模型 */
/* 从性格/身份里推断「这人怎么说话」，让每个 NPC 有自己的腔调 */
const VOICE_HINTS = [
  { re: /寡言|沉默|不爱说话|话少|闷/, voice: '话很少，常常两三个字就收，句子短、留白多' },
  { re: /毒舌|刻薄|嘲讽|嘴硬|挖苦/, voice: '嘴上不饶人，爱反问、爱挑刺，夸人都带刺' },
  { re: /温柔|体贴|心软|照顾|体贴人/, voice: '语气软，先问别人的状况，常用「要不要…」' },
  { re: /理性|冷静|算|逻辑|推演/, voice: '讲话先给结论再补依据，不用感叹词' },
  { re: /热血|莽|冲动|直率|直来直去/, voice: '声音大、句子短，先应下来再想怎么办' },
  { re: /老谋|圆滑|官僚|强势|议长|部长|校长|事务官/, voice: '说话慢，喜欢先绕一句再落重点，不把话说完' },
  { re: /病态亢奋|亢奋|疯|狂/, voice: '语速快、话题跳跃，会自己笑起来，句子常常断在半截' },
  { re: /教官|教师|指导|队长|副队长|监察/, voice: '命令句多，直呼其名，先说要求再说理由' },
  { re: /晓光会|奈落教团|黑骸组/, voice: '不太解释，用陈述句和比喻，把危险说得像日常' },
  { re: /傲|自傲|优越|瞧不起/, voice: '抬着下巴说话，用「你这种人」这类称呼' },
  { re: /怕麻烦|慵懒|散漫|懒/, voice: '能省就省，一句话里塞两个抱怨' },
  { re: /学生|一年级|二年级|三年级|学生会/, voice: '口语为主，敬语和俚语混用，容易扯到别的事' },
];

function voiceOf(p) {
  const hay = `${p.persona || ''}｜${p.note || ''}｜${p.role || ''}｜${p.org || ''}`;
  const hit = VOICE_HINTS.find((v) => v.re.test(hay));
  return hit ? hit.voice : '正常口语，像真人说话，别写成书面腔';
}

function pacingNote() {
  const msgs = state.messages || [];
  let stuck = 0;
  const nowNo = Number(state.scene?.no) || 1;
  const sameScene = [];
  for (let i = msgs.length - 1; i >= 0; i -= 1) {
    const m = msgs[i];
    if (m.role !== 'assistant') continue;
    if (Number(m.sceneNo) && Number(m.sceneNo) !== nowNo) break;
    sameScene.unshift(m);
    stuck += 1;
    if (stuck >= 8) break;
  }
  const lines = [];
  lines.push(`（节奏参考：这一场已经 ${stuck} 拍没换过地方。）`);

  // 检定密度：同一场景里连着掷了好几次，就把这一场收掉
  const checks = sameScene.filter((m) => m.check).map((m) => m.check);
  const lastCheck = [...msgs].reverse().find((m) => m.check)?.check;
  if (checks.length >= 2) {
    const skills = [...new Set(checks.map((c) => c.skill))];
    lines.push(
      `【收束提醒】这一场已经检定 ${checks.length} 次（${skills.join('/')}），别再掷了。这一拍**不要输出 @@CHECK@@**：直接把结果写出来——成功就往前推，失败也要给出一个能继续的后果（被打退、线索断了但有替代、对方先动手），或者干脆换场。`,
    );
    if (checks.length >= 3) {
      lines.push(
        '这一场拖太久了：必须在这一拍里收尾。追击就让它跑掉或被你逼到死角，调查就给出答案或把关键人物叫来。剧情要往前走，不要再问同一件事。',
      );
    }
  }
  if (lastCheck && lastCheck.ok === false) {
    lines.push('上一拍刚失败过一次：这一拍不要再对同一件事重掷，换个打法、换个角度，或者让局面主动改变。');
  }

  if (stuck >= 4) {
    lines.push(
      '【节奏提醒】连续好几拍都在同一个地方、同一件事上打转。这一拍必须让局面变掉：有人闯进来、收到一条通知、监听器炸了、直接开打、或者把时间推到下一个节点——不要再让玩家在原地问同一个问题。',
    );
  }
  if (stuck >= 2) {
    lines.push('如果这一拍还是没有实质进展，就主动递一个「明确的下一步」（某个人出现、某个地点开放、某件事开始倒计时），别只加气氛。');
  }
  return lines.join('\n');
}

function sceneCastText() {  const recent = state.messages.slice(-6).reverse();
  const names = [];
  for (const msg of recent) {
    if (msg.role !== 'assistant') continue;
    for (const n of castNamesFor(msg)) {
      if (!names.includes(n)) names.push(n);
    }
    if (names.length >= 4) break;
  }
  if (!names.length) return '';
  const rows = names.slice(0, 4).map((n) => {
    const p = findCharacter(n);
    if (!p) return '';
    const bits = [
      p.name,
      p.org,
      p.role,
      rankText(p),
      p.ability && p.ability !== '无' ? `天赋蚀能「${p.ability}」` : '',
    ].filter(Boolean).join('｜');
    const per = p.persona || '';
    const desc = String(p.note || '').slice(0, 120);
    const aff = `好感 ${p.affinity}（${affinityLabel(Number(p.affinity) || 0)}）`;
    const rel = relationOf(p);
    const relText = rel?.rule ? `关系${rel.rule.name}` : '';
    return `- ${bits}｜${aff}${relText ? `｜${relText}` : ''}\n  性格：${per || '（未记录）'}\n  说话方式：${voiceOf(p)}${desc ? `\n  设定：${desc}` : ''}`;
  }).filter(Boolean);
  if (!rows.length) return '';
  return `## 正在场上的这些人（台词、反应、语气必须贴合下面的身份与性格，不能所有 NPC 都说同一种话）\n${rows.join('\n')}`;
}

function lastAssistantCount() {
  return state.messages.filter((m) => m.role === 'assistant').length;
}

/* ------------------------------------------------------------ 持久化 */

function persist() {
  state.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* 配额满时忽略 */
  }
}

function persistSoon() {
  clearTimeout(runtime.saveTimer);
  runtime.saveTimer = setTimeout(persist, 400);
}

/** 过滤掉不该进入存档的临时消息：演示模式提示、恢复提示、流式中途的空回复 */
function stripTransient(messages) {
  return (Array.isArray(messages) ? messages : []).filter(
    (m) =>
      m &&
      !(m.meta && (m.meta.demoNote || m.meta.restoreNote)) &&
      (m.role !== 'assistant' || m.content || m.check),
  );
}

function normalizeModuleId(raw) {
  const id = String(raw || '');
  if (!id) return '';
  if (id.startsWith('user:') || id.startsWith('builtin:')) return id;
  return `builtin:${id}`;
}

function applySavePayload(saved) {
  if (!saved || typeof saved !== 'object') return false;
  Object.assign(state, {
    moduleId: normalizeModuleId(saved.moduleId) || state.moduleId,
    title: saved.title || state.title,
    recordId: saved.recordId || saved.id || null,
    character: saved.character || null,
    characters: Array.isArray(saved.characters) ? saved.characters : [],
    messages: stripTransient(saved.messages),
    dice: Array.isArray(saved.dice) ? saved.dice : [],
    events: Array.isArray(saved.events) ? saved.events : [],
    scene: saved.scene && typeof saved.scene === 'object'
      ? { time: saved.scene.time || '', place: saved.scene.place || '', no: Math.max(1, Number(saved.scene.no) || 1) }
      : { time: '', place: '', no: 1 },
    clock: saved.clock && typeof saved.clock === 'object' ? saved.clock : null,
    tally: saved.tally && typeof saved.tally === 'object' ? saved.tally : { exp: 0, checks: {}, rounds: 0 },
    memory: saved.memory && Array.isArray(saved.memory.blocks)
      ? { upto: Math.max(0, Number(saved.memory.upto) || 0), blocks: saved.memory.blocks.slice(-12) }
      : { upto: 0, blocks: [] },
    createdAt: saved.createdAt || state.createdAt,
  });
  if (state.character) {
    ensureInventory(state.character);
    ensureExpCurve(state.character);
  }
  if (!saved.tally && state.character && Number(state.character.exp) > 0) {
    state.tally = { exp: Number(state.character.exp) || 0, checks: {}, rounds: 0 };
  }
  reconcileClock();
  // 一次性迁移：版本 < 3 的旧记录里，角色是随机掷出来的，这个剧本有预设时换成预设那张。
  // 只在这一档触发一次；之后的版本升级绝不能再清角色/人物表（会连立绘、性格一起丢）。
  if ((Number(saved.version) || 1) < 3) {
    const sc = currentScenario();
    const looksRandom = !state.character || !state.character.school;
    if (sc && presetFor(sc) && looksRandom) {
      state.character = null;
      state.characters = [];
    }
  }
  // 版本 5 / 6 / 7：主角卡面改过几次（陆空·二年级 → 林砚·一年级 → 陆空·一年级交换生）。
  // 只改卡面文字字段，立绘 image、技能、行囊、好感度、characters 一律保留（绝不清人物表）。
  if ((Number(saved.version) || 1) < 7) {
    const sc = currentScenario();
    const p = sc ? presetFor(sc) : null;
    const ch = state.character;
    const legacyName = ch && ['林砚', '陆空'].includes(ch.name);
    const stale = ch && (ch.name !== p?.name || ch.occupation !== p?.occupation || Number(ch.age) !== Number(p?.age));
    if (p && ch && legacyName && stale) {
      Object.assign(ch, {
        name: p.name,
        age: p.age,
        occupation: p.occupation,
        school: p.school || ch.school,
        talent: ch.talent || p.talent,
        talentNote: ch.talentNote || p.talentNote,
        background: p.background,
        persona: p.persona,
      });
    }
  }
  return true;
}

function restoreLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    return applySavePayload(JSON.parse(raw));
  } catch {
    return false;
  }
}

function applyServerRoster(scenario = currentScenario()) {
  const roster = runtime.serverRoster;
  if (!roster || !roster.character || !Array.isArray(roster.characters)) return false;
  const key = scenario?.key || '';
  // The server snapshot represents one saved run. Never inject it into another school.
  const scenes = new Set(roster.characters.map((c) => c && c.scene).filter(Boolean));
  if (!key || !scenes.size || !scenes.has(key)) return false;
  state.character = JSON.parse(JSON.stringify(roster.character));
  state.characters = JSON.parse(JSON.stringify(roster.characters));
  ensureInventory(state.character);
  return true;
}

/* ------------------------------------------------------------ 顶栏 / 状态 */

function renderModuleSelect() {
  const sel = $('#moduleSelect');
  const opts = [];
  for (const s of runtime.scenarios) {
    opts.push(`<option value="user:${esc(s.id)}">《${esc(s.title)}》 · 自建 · ${esc(SYSTEMS[s.system] ? SYSTEMS[s.system].label : '蚀能者')}</option>`);
  }
  for (const m of runtime.modules) {
    opts.push(`<option value="builtin:${esc(m.id)}">《${esc(m.title)}》 · ${esc(m.difficulty || '')}</option>`);
  }
  sel.innerHTML = opts.join('') || '<option value="">（没有剧本）</option>';
  if (state.moduleId && runtime.modules.concat(runtime.scenarios.map((s) => ({ id: `user:${s.id}` }))).some((x) => (x.id.includes(':') ? x.id : `builtin:${x.id}`) === state.moduleId)) {
    sel.value = state.moduleId;
  } else if (sel.options.length) {
    sel.value = sel.options[0].value;
    state.moduleId = sel.value;
  }
}

function renderChapter() {
  const sc = currentScenario();
  $('#chapterTitle').textContent = sc ? `《${sc.title}》` : '序章';
  $('#chapterSub').textContent = sc ? (sc.subtitle || sc.era || '') : '';
  $('#sessionTitle').value = state.title;

  if (sc) {
    $('#sceneInfo').innerHTML = `
      ${sc.tagline ? `<div class="tagline">${esc(sc.tagline)}</div>` : ''}
      <div class="meta">${esc(sc.subtitle || sc.era || '')}</div>
      ${sc.brief ? `<p class="meta" style="margin:8px 0 0;">${esc(sc.brief)}</p>` : ''}
      <div class="scene-tags">${(sc.tags || []).map((t) => `<span>${esc(t)}</span>`).join('')}</div>
      <div class="meta" style="margin-top:10px;">资料 ${sc.sections.length} 节 · 人物 ${(sc.characters || []).length} 位</div>
    `;
    $('#sideHint').textContent = `第 ${lastAssistantCount()} 段`;
  }

  const sys = sc ? (SYSTEMS[sc.system] || SYSTEMS.coc) : SYSTEMS.coc;
  const head = $('#sheetTitle');
  if (head) head.textContent = sys.sheetTitle;
  const sub = $('#brandSub');
  if (sub) sub.textContent = sys.label;
}

function setStatus(kind, text, title) {
  const chip = $('#statusChip');
  chip.className = 'status ' + kind;
  $('#statusText').textContent = text;
  chip.title = title || text;
}

function clearDemoNote() {
  if (!state.messages.some((m) => m.meta?.demoNote)) return;
  state.messages = state.messages.filter((m) => !m.meta?.demoNote);
  persistSoon();
  renderLog();
}

async function refreshApiState(attempt = 1) {
  const forceDemo = /(?:^|[?&])demo=1(?:&|$)/.test(location.search);
  if (attempt === 1) setStatus('demo', '检测中', '正在问本地服务有没有配好 Key');
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    const res = await fetch('/api/state', { signal: ctl.signal, cache: 'no-store' });
    clearTimeout(timer);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const info = await res.json();
    runtime.apiInfo = info;
    if (info && info.character && Array.isArray(info.characters) && info.characters.length) {
      runtime.serverRoster = {
        character: JSON.parse(JSON.stringify(info.character)),
        characters: JSON.parse(JSON.stringify(info.characters)),
      };
    }
    runtime.configured = !forceDemo && Boolean(info.configured);
    if (forceDemo) {
      setStatus('demo', '演示模式', '已按 ?demo=1 强制使用本地示例叙述');
    } else if (info.configured) {
      setStatus('on', '已接入', `${info.model} @ ${info.baseURL}\n密钥 ${info.keyHint || '已配置'}`);
      clearDemoNote();
    } else {
      setStatus('demo', '演示模式', '尚未配置 API Key，当前为本地示例叙述');
    }
    return true;
  } catch (err) {
    // 本地服务刚重启、页面先开的时候经常会撞上：隔一会儿再问几次，别直接掉进演示模式
    if (attempt < 4) {
      setStatus('demo', '检测中', `第 ${attempt} 次没连上本地服务，正在重试…`);
      setTimeout(() => refreshApiState(attempt + 1), 900 * attempt);
      return false;
    }
    runtime.configured = false;
    setStatus('err', '服务异常', `${err.message || err}\n点这里重试`);
    return false;
  }
}

/* ------------------------------------------------------------ 角色卡 */

/** 天赋蚀能的衍生技能，附带解锁状态 */
function treeOf(c) {
  const tree = TALENT_TREE[c.talent] || [];
  return tree.map((branch) => {
    const need = branch.need;
    const cur = need.type === 'skill'
      ? Number(c.skills[need.key]) || 0
      : Number((c.attrs || {})[need.key]) || 0;
    return { ...branch, locked: cur < need.value, cur };
  });
}

/** 按分组整理技能，未列进分组的归到「其他」 */
function groupSkills(c, sysKey) {
  const groups = SKILL_GROUPS[sysKey] || SKILL_GROUPS.coc;
  const used = new Set();
  const out = [];
  // 名字带天赋名或「衍生」的技能归到衍生技能里，技能表不再重复列
  const isDerived = (name) => isTalentSkill(c, name);
  for (const [label, names] of groups) {
    const rows = [];
    for (const name of names) {
      if (!(name in c.skills) || used.has(name) || isDerived(name)) continue;
      used.add(name);
      rows.push([name, effSkill(c, name)]);
    }
    if (rows.length) out.push([label, rows]);
  }
  const rest = Object.keys(c.skills)
    .filter((name) => !used.has(name) && !isDerived(name))
    .map((name) => [name, effSkill(c, name)]);
  if (rest.length) out.push(['其他', rest]);
  return out;
}

function renderSheet() {
  const c = state.character;
  ensureInventory(c);
  const sys = systemOf(c);
  const body = $('#sheetBody');
  const bonus = itemBonus(c);
  const skills = Object.entries(c.skills)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh'));

  const portrait = c.image
    ? `<img src="${esc(thumb(c.image, 240))}" alt="${esc(c.name)}" />`
    : `<span class="portrait-ph">${esc((c.name || '?').slice(0, 1))}</span>`;

  const academyBits = sys.key === 'academy'
    ? `<div class="sheet-tags">
         <input id="charSchool" value="${esc(c.school || '')}" placeholder="所属学院" aria-label="所属学院" />
         <input id="charRank" value="${esc(c.rank || '')}" placeholder="认证评级" aria-label="认证评级" title="认证评级：官方档案上的评价，不随经验变" />
         <span class="sheet-ranked" title="实际评级：由经验推进">实际 ${esc(ensureExpCurve(c).rank2 || '—')}</span>
       </div>
       <div class="talent-box">
         <div class="talent-head"><span>天赋蚀能</span><input id="charTalent" value="${esc(c.talent || '')}" placeholder="能力名" aria-label="天赋蚀能" /></div>
         <textarea id="charTalentNote" rows="3" placeholder="能力规则…" aria-label="天赋说明">${esc(c.talentNote || '')}</textarea>
       </div>`
    : '';

  const branches = treeOf(c);
  const openCount = branches.filter((b) => !b.locked).length;
  const talentChip = sys.key === 'academy'
    ? `<button class="talent-chip" type="button" id="talentChip">
         <span>「${esc(c.talent || '未觉醒')}」</span>
         <b>${openCount} / ${branches.length} 衍生</b>
       </button>`
    : '';

  const groupHtml = groupSkills(c, sys.key)
    .map(([label, rows]) => `
      <div class="skill-group">
        <span class="skill-group-label">${esc(label)}</span>
        ${rows.map(([name, value]) => {
          const add = bonus.skills[name] || 0;
          return `
          <div class="skill" data-skill="${esc(name)}">
            <span class="name">${esc(name)}</span>
            <span class="val">${value}${add ? `<i class="plus">+${add}</i>` : ''}</span>
            <span class="roll">骰</span>
          </div>`;
        }).join('')}
      </div>`)
    .join('');

  const equipped = Object.entries(c.equipment)
    .map(([slot, name]) => `
      <div class="equip-chip${name ? '' : ' empty'}">
        <span>${equipSlotLabel(slot)}</span>
        <b>${esc(name || '空')}</b>
      </div>`)
    .join('');

  const bagMini = c.items.slice(0, 4)
    .map((it) => `<span class="bag-tag">${esc(it.name)}${it.qty > 1 ? ` ×${it.qty}` : ''}</span>`)
    .join('') || '<span class="bag-tag empty">行囊是空的</span>';

  body.innerHTML = `
    <div class="sheet-top">
      <button class="portrait" type="button" id="btnPortrait" title="点击查看档案 · 点右下角「换图」上传立绘">
        ${portrait}<span class="p-badge">档案</span><i>换图</i>
      </button>
      <div class="sheet-id">
        <input class="sheet-name" id="charName" value="${esc(c.name)}" spellcheck="false" aria-label="姓名" />
        <div class="sheet-sub">
          <input class="occ" id="charOcc" value="${esc(c.occupation || '')}" spellcheck="false" aria-label="${sys.key === 'academy' ? '年级' : '职业'}" />
          <input id="charAge" style="width:52px" type="number" min="12" max="99" value="${c.age || 16}" aria-label="年龄" />
        </div>
        <button class="sheet-link" type="button" id="btnSheetProfile">查看档案 ›</button>
      </div>
    </div>
    ${academyBits}

    <div class="sheet-section">
      <h3>属性</h3>
      <div class="attr-grid">
        ${sys.attrs.map(([key, cn]) => {
          const v = Math.max(0, Math.min(99, Number(c.attrs[key]) || 0));
          return `
          <label class="attr" title="${cn} ${v}">
            <span>${cn}</span>
            <input type="number" min="1" max="99" value="${c.attrs[key] ?? 0}" data-attr="${key}" />
            <i class="attr-bar" aria-hidden="true"><b style="width:${v}%"></b></i>
          </label>`;
        }).join('')}
      </div>
    </div>

    <div class="sheet-section">
      <h3>状态</h3>
      <div class="derived">
        ${sys.vitalRows.map(([key, label, maxKey]) => `
          <div class="d">
            <b>${label}${maxKey ? ` / ${maxOf(c, maxKey)}` : ''}</b>
            <input type="number" min="0" value="${c[key] ?? 0}" data-vital="${key}" />
          </div>`).join('')}
      </div>
      <div class="sheet-exp">
        <div class="sheet-exp-top"><span>经验</span><b>${esc(expLineOf(c))}</b></div>
        <div class="bar exp"><i style="width:${Math.max(0, Math.min(100, Math.round(((Number(c.exp) || 0) / Math.max(1, Number(c.expCap) || 100)) * 100)))}%"></i></div>
      </div>
    </div>

    <div class="sheet-section">
      <h3>行囊与装备 <button class="btn tiny" type="button" id="btnBagInline">打开</button></h3>
      <div class="purse">
        <span>货币</span>
        <b>${(Number(c.money) || 0).toLocaleString('zh-CN')} ${currencyOf(c)}</b>
        <span class="purse-sub">防御 ${bonus.def}${bonus.atk ? ` · 攻击 ${bonus.atk}` : ''}</span>
      </div>
      <div class="equip-chips">${equipped}</div>
      <div class="bag-mini">${bagMini}</div>
    </div>

    <div class="sheet-section">
      <h3>技能 <button class="btn tiny" type="button" id="btnSkillsInline">技能面板</button></h3>
      ${talentChip}
      <div class="skills" id="skills">${groupHtml}</div>
    </div>
  `;

  renderVitals();
  renderStageCast();
  if (typeof renderAffil === 'function') renderAffil();
  if (typeof renderMemory === 'function') renderMemory();
}

function renderVitals() {
  const c = state.character;
  const sys = systemOf(c);
  const pct = (v, max) => Math.max(0, Math.min(100, (Number(v) / Math.max(1, Number(max))) * 100));

  $('#vitals').innerHTML = sys.vitalRows
    .map(([key, label, maxKey]) => {
      const max = maxKey ? maxOf(c, maxKey) : 99;
      return `
        <div class="vital" data-key="${key}">
          <div class="vital-top"><span>${label}</span><b>${maxKey ? `${c[key] ?? 0} / ${max}` : (c[key] ?? 0)}</b></div>
          <div class="bar ${key}"><i style="width:${pct(c[key], max)}%"></i></div>
        </div>`;
    })
    .join('');
  const expEl = document.createElement('div');
  expEl.className = 'vital exp';
  expEl.title = '经验攒满当前上限，实际评级升一小档（认证评级不变）';
  const curve = ensureExpCurve(c);
  expEl.innerHTML = `
    <div class="vital-top"><span>经验</span><b>${esc(expLineOf(c))}</b></div>
    <div class="bar exp"><i style="width:${pct(Number(curve.exp) || 0, Math.max(1, Number(curve.expCap) || 100))}%"></i></div>`;
  $('#vitals').appendChild(expEl);
}

/** 数值变动后闪一下，并浮出一个 +N / −N */
function flashVitals(changes) {
  for (const { key, delta } of changes) {
    const el = $(`#vitals .vital[data-key="${key}"]`);
    if (!el) continue;
    el.classList.remove('gain', 'lose');
    void el.offsetWidth;
    el.classList.add(delta >= 0 ? 'gain' : 'lose');
    const pop = document.createElement('span');
    pop.className = 'vital-pop ' + (delta >= 0 ? 'up' : 'down');
    pop.textContent = `${delta > 0 ? '+' : ''}${delta}`;
    el.appendChild(pop);
    setTimeout(() => pop.remove(), 1600);
    setTimeout(() => el.classList.remove('gain', 'lose'), 900);
  }
}

/* ------------------------------------------------------------ 日志渲染 */

function speakerNames() {
  const set = new Set(['你', '守秘人']);
  (state.characters || []).forEach((p) => {
    if (p && p.name && String(p.name).length >= 2) set.add(String(p.name));
  });
  if (state.character && state.character.name) set.add(String(state.character.name));
  return [...set];
}

function markSpeakers(html) {
  // 行文里出现已登记人物的名字时给一点重量，方便看清是谁在说话
  const names = speakerNames().sort((a, b) => b.length - a.length).slice(0, 90);
  if (!names.length) return html;
  const re = new RegExp(names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
  return html.replace(/(<[^>]+>)|([^<]+)/g, (all, tag, text) => {
    if (tag) return tag;
    return text.replace(re, (n) => `<b class="spk">${n}</b>`);
  });
}

function narrationHTML(text) {
  return markSpeakers(String(text)
    .split(/\n\s*\n/)
    .map((para) => para.trim())
    .filter(Boolean)
    .map((para) => {
      const stamp = para.match(/^【\s*时间\s*[:：][^】]*】$/);
      if (stamp) return `<p class="stamp">${esc(para)}</p>`;
      const safe = esc(para).replace(/「[^」]*」/g, (m) => `<span class="say">${m}</span>`);
      return `<p>${safe}</p>`;
    })
    .join(''));
}

function messageNode(msg) {
  const wrap = document.createElement('article');
  wrap.className = 'msg ' + (msg.role === 'assistant' ? 'kp' : msg.role);
  if (msg.role === 'system' && msg.meta?.tone) wrap.classList.add(msg.meta.tone);
  wrap.dataset.id = msg.id;

  const who = document.createElement('div');
  who.className = 'who';
  who.textContent = msg.role === 'assistant' ? '守秘人' : msg.role === 'user' ? (msg.meta && msg.meta.system ? '系统' : '你') : '';
  if (who.textContent) wrap.appendChild(who);

  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = msg.content || '';
  wrap.appendChild(bubble);

  if (msg.role === 'assistant') {
    if (msg.content) bubble.innerHTML = narrationHTML(msg.content);
    decorateTerms(bubble);
    const cast = castRowNode(msg);
    if (cast) wrap.appendChild(cast);
    if (msg.check) wrap.appendChild(checkCardNode(msg));
    const invite = battleInviteNode(msg);
    if (invite) wrap.appendChild(invite);
  }
  let npc = null;
  try {
    npc = npcEventNode(msg);
  } catch (err) {
    console.warn('[npc card]', err);
  }
  if (npc) wrap.appendChild(npc);
  const big = bigDayNode(msg);
  if (big) wrap.appendChild(big);

  runtime.els.set(msg.id, { wrap, bubble });
  return wrap;
}

/** 消息里出现过的人物：显式 @@CAST@@ + 正文里认得出的名字 */
function castNamesFor(msg) {
  const names = [];
  const add = (n) => {
    if (n && !names.includes(n)) names.push(n);
  };
  (msg.cast || []).forEach((c) => add(typeof c === 'string' ? c : c && c.name));
  const text = String(msg.content || '');
  const hits = [];
  for (const c of state.characters || []) {
    if (!c.name || c.name.length < 2) continue;
    const at = text.indexOf(c.name);
    if (at >= 0) hits.push([at, c.name]);
  }
  hits.sort((a, b) => a[0] - b[0]);
  hits.forEach(([, name]) => add(name));
  return names;
}

function findCharacter(name) {
  const list = state.characters || [];
  return (
    list.find((c) => c.name === name) ||
    list.find((c) => c.name && (c.name.includes(name) || name.includes(c.name))) ||
    null
  );
}

/** 模型提到一个名册里没有的人：就地登记一张空白卡，好感/立绘才有地方落 */
function ensurePersonByName(name) {
  const key = String(name || '').trim();
  if (key.length < 2 || key.length > 12) return findCharacter(key);
  const hit = findCharacter(key);
  if (hit) return hit;
  const p = {
    name: key,
    image: '',
    manual: true,
    auto: true,
    affinity: 20,
    scene: currentScenario() ? currentScenario().key : '',
  };
  state.characters = state.characters || [];
  state.characters.push(p);
  return p;
}

function castRowNode(msg) {
  const names = castNamesFor(msg).slice(0, 4);
  const items = names.map(findCharacter).filter(Boolean);
  if (!items.length) return null;

  const row = document.createElement('div');
  row.className = 'cast';
  row.innerHTML = items
    .map((c) => {
      const v = Number(c.affinity) || 0;
      const meta = [c.role, c.org].filter(Boolean).join(' · ');
      const face = c.image ? withVer(c.image) : '';
      const faceHtml = face
        ? `<img src="${esc(thumb(face, 240))}" alt="${esc(c.name)}" />`
        : `<span class="cast-ph">${esc(c.name.slice(0, 1))}</span><i>＋立绘</i>`;
      const react = msg.react && msg.react[c.name];
      const reactHtml = react
        ? `<span class="cast-react${react.up ? '' : ' down'}">${esc(react.text)}</span>`
        : '';
      return `
        <button class="cast-card" type="button" data-cast="${esc(c.name)}" title="点击打开人物卡">
          <span class="cast-avatar">${faceHtml}</span>
          <span class="cast-body">
            <b>${esc(c.name)}</b>
            ${meta ? `<i>${esc(meta)}</i>` : ''}
            <span class="cast-aff tier-${affinityTier(v).idx}">${esc(affinityLabel(v))} ${v}</span>
            ${reactHtml}
          </span>
        </button>`;
    })
    .join('');
  return row;
}

/** 主界面右侧的大立绘：取最近一条提到人物的助手消息 */
function renderStageCast() {
  const block = $('#castBlock');
  const box = $('#stageCast');
  if (!block || !box) return;

  let names = [];
  for (let i = state.messages.length - 1; i >= 0; i -= 1) {
    const msg = state.messages[i];
    if (msg.role !== 'assistant') continue;
    names = castNamesFor(msg);
    if (names.length) break;
  }

  const items = names.map(findCharacter).filter(Boolean);
  if (!items.length) {
    block.hidden = true;
    box.innerHTML = '';
    return;
  }
  block.hidden = false;

  const [lead, ...rest] = items;
  const meta = [lead.role, lead.org].filter(Boolean).join(' · ');
  const v = Number(lead.affinity) || 0;
  const figure = lead.image
    ? `<img src="${esc(withVer(lead.image))}" alt="${esc(lead.name)}" />`
    : `<div class="stage-ph"><span>${esc((lead.name || '?').slice(0, 1))}</span><i>＋上传立绘</i></div>`;

  box.innerHTML = `
    <button class="stage-figure" type="button" data-cast="${esc(lead.name)}" title="点击查看人物详情">
      <div class="stage-img">${figure}</div>
      <div class="stage-meta">
        <b>${esc(lead.name)}</b>
        ${meta ? `<span>${esc(meta)}</span>` : ''}
        <em>${esc(affinityLabel(v))} ${v}</em>
      </div>
    </button>
    ${
      rest.length
        ? `<div class="stage-thumbs">${rest
            .map((c) => {
              const face = c.image
                ? `<img src="${esc(thumb(c.image, 240))}" alt="${esc(c.name)}" />`
                : `<span>${esc((c.name || '?').slice(0, 1))}</span>`;
              return `<button class="stage-thumb" type="button" data-cast="${esc(c.name)}" title="${esc(c.name)}">${face}</button>`;
            })
            .join('')}</div>`
        : ''
    }
  `;
}

function sceneDivider(msg) {
  const head = msg.sceneStamp || (state.clock ? cnDateOf(state.clock) : '');
  const tail = msg.scenePlace || '';
  const el = document.createElement('div');
  el.className = 'log-scene';
  el.innerHTML = `<span class="ls-line"></span>
    <span class="ls-text"><b>${esc(tail || '换了个地方')}</b>${head ? `<i>${esc(head)}</i>` : ''}</span>
    <span class="ls-line"></span>`;
  return el;
}

function renderLog() {
  const log = $('#log');
  log.innerHTML = '';
  runtime.els.clear();
  let lastScene = 0;
  for (const msg of state.messages) {
    if (msg.meta?.silent) continue; // 系统推进用的旁白不显示成玩家发言
    const sn = Number(msg.sceneNo) || 0;
    if (sn && sn !== lastScene) {
      lastScene = sn;
      log.appendChild(sceneDivider(msg));
    }
    log.appendChild(messageNode(msg));
  }
  runtime.lastScene = lastScene;
  scrollBottom(true);
}

function appendMessage(msg) {
  state.messages.push(msg);
  const log = $('#log');
  const sn = Number(msg.sceneNo) || 0;
  if (sn && sn !== (runtime.lastScene || 0)) {
    runtime.lastScene = sn;
    log.appendChild(sceneDivider(msg));
  }
  const node = messageNode(msg);
  log.appendChild(node);
  scrollBottom();
  persistSoon();
  renderChapter();
  return node;
}

function updateVitalsFromState() {
  renderVitals();
}

function scrollBottom(instant = false) {
  const log = $('#log');
  if (!log) return;
  if (instant) log.scrollTop = log.scrollHeight;
  else log.scrollTo({ top: log.scrollHeight, behavior: 'smooth' });
}

/* 检定卡 */

function checkCardNode(msg) {
  const card = document.createElement('div');
  card.className = 'check-card';
  const c = state.character;
  const skill = msg.check.skill;
  const diff = msg.check.diff;
  const value = effSkill(c, skill);

  card.innerHTML = `
    <div class="check-head">
      <span>${esc(skill)}</span>
      <span class="badge">${esc(diff)}</span>
    </div>
    ${msg.check.reason ? `<p class="check-reason">${esc(msg.check.reason)}</p>` : ''}
    <div class="check-row">
      <span class="check-target">技能 ${value} · 目标 ${targetOf(value, diff)}</span>
      <button class="btn tiny" type="button">掷骰</button>
    </div>
    <div class="check-result" hidden></div>
  `;

  const btn = $('button', card);
  if (msg.check.resolved) {
    btn.remove();
    renderCheckResult($('.check-result', card), msg.check);
  } else {
    btn.addEventListener('click', () => resolveCheck(msg, card));
  }
  return card;
}

function targetOf(value, diff) {
  const divisor = diff === '极难' ? 5 : diff === '困难' ? 2 : 1;
  return Math.max(1, Math.floor(value / divisor));
}

/**
 * COC 7e 判定：01 大成功；技能低于 50 时 96–100 大失败；
 * 其余按目标值（已按难度换算）比较。
 */
function judge(roll, target, skillValue) {
  if (roll === 1) return { level: '大成功', ok: true, cls: 'crit' };
  if (roll >= 96 && skillValue < 50) return { level: '大失败', ok: false, cls: 'fumble' };
  if (roll <= target) return { level: '成功', ok: true, cls: 'success' };
  return { level: '失败', ok: false, cls: 'fail' };
}

function renderCheckResult(el, check) {
  el.hidden = false;
  const cls = check.cls || (check.ok ? 'success' : 'fail');
  el.innerHTML = `1d100 = <b class="${cls}">${check.roll}</b> · ${esc(check.level)} <span class="muted">（目标 ${check.target}）</span>`;
}

/* 这一场里已经出现过的检定张数（含当前这张） */
function sceneCheckCount(msg) {
  const nowNo = Number(state.scene?.no) || 1;
  const end = msg ? state.messages.indexOf(msg) : state.messages.length;
  const list = state.messages.slice(0, end < 0 ? undefined : end + 1);
  let n = 0;
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const m = list[i];
    if (m.role !== 'assistant') continue;
    if (Number(m.sceneNo) && Number(m.sceneNo) !== nowNo) break;
    if (m.check) n += 1;
  }
  return n;
}

/* 这一场已经掷够了、或反复掷同一门技能 → 自动结算 */
function shouldAutoCheck(msg) {
  if (sceneCheckCount(msg) >= 2) return true;
  const nowNo = Number(state.scene?.no) || 1;
  for (let i = state.messages.indexOf(msg) - 1; i >= 0; i -= 1) {
    const m = state.messages[i];
    if (m.role !== 'assistant') continue;
    if (Number(m.sceneNo) && Number(m.sceneNo) !== nowNo) break;
    if (m.check) return m.check.skill === msg.check?.skill;
  }
  return false;
}

/* 自动掷掉一次检定（不额外请求模型）：用于「玩家直接说话」「这一场已掷够」 */
function resolveCheck(msg, card, options = {}) {
  if (msg.check.resolved) return;
  const c = state.character;
  const value = effSkill(c, msg.check.skill);
  const target = targetOf(value, msg.check.diff);
  const roll = d(100);
  const verdict = judge(roll, target, value);

  Object.assign(msg.check, {
    resolved: true,
    roll,
    target,
    level: verdict.level,
    ok: verdict.ok,
    cls: verdict.cls,
  });

  $('button', card)?.remove();
  renderCheckResult($('.check-result', card), msg.check);

  pushDice(`${msg.check.skill}${msg.check.diff}` , roll, `${verdict.level}（目标 ${target}）`);
  accrueCheck(msg.check.skill, verdict.ok);
  persistSoon();

  const line = `【系统】${msg.check.skill}检定（${msg.check.diff}）：掷出 ${roll}，目标 ${target}，结果 ${verdict.level}。`;
  const sysMsg = appendMessage({ id: uid(), role: 'system', content: line, ts: Date.now(), meta: { system: true } });
  runtime.els.get(sysMsg.dataset.id).bubble.textContent = line;

  // 检定出结果后自动接着叙述（这一次调用不再触发续写，避免又追一轮）
  if (!options.silent) requestKeeper({ noExtend: true });
}

/** 自动掷掉一次检定，不额外请求模型（省一次调用，也不卡住输入框） */
function autoResolveCheck(msg, card) {
  if (!msg || !msg.check || msg.check.resolved) return;
  const node = card || $('.check-card', runtime.els.get(msg.id)?.wrap || document.createElement('div'));
  resolveCheck(msg, node, { silent: true });
}

/* 骰子面板 */

function pushDice(label, value, tag) {
  state.dice.unshift({ label, value, tag, ts: Date.now() });
  state.dice = state.dice.slice(0, 30);
  renderDice();
  SFX.play('dice');
  persistSoon();
}

function renderDice() {
  const list = $('#diceList');
  if (!state.dice.length) {
    list.innerHTML = '<li class="empty">还没有投过骰</li>';
    return;
  }
  list.innerHTML = state.dice
    .slice(0, 14)
    .map((item) => `<li><span>${esc(item.label)}</span><b>${item.value}</b><span class="muted">${esc(item.tag || '')}</span></li>`)
    .join('');
}

/* ------------------------------------------------------------ 提示词 */

/** 装备 / 行囊 / 货币，写进提示词 */
function gearText(c) {
  ensureInventory(c);
  const eq = Object.entries(c.equipment)
    .filter(([, name]) => name)
    .map(([slot, name]) => `${equipSlotLabel(slot)}：${name}`)
    .join('｜') || '（无）';
  const bag = c.items.filter((it) => it.qty > 0).map((it) => `${it.name}×${it.qty}`).join('、') || '（空）';
  const bonus = itemBonus(c);
  return `货币：${(Number(c.money) || 0).toLocaleString('zh-CN')} ${currencyOf(c)}\n装备：${eq}（防御 ${bonus.def}${bonus.atk ? `，攻击 ${bonus.atk}` : ''}）\n行囊：${bag}`;
}

function buildSystemPrompt() {
  const sc = currentScenario();
  const c = state.character;
  return systemOf(c).key === 'academy' ? academyPrompt(sc, c) : cocPrompt(sc, c);
}

function cocPrompt(sc, c) {
  const attrLine = ATTRS.map(([key, cn]) => `${cn} ${c.attrs[key]}`).join(' · ');
  const topSkills = Object.entries(c.skills)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, value]) => `${name} ${value}`)
    .join('、');

  const secret = sc
    ? `\n── 以下为 KP 专属机密，玩家并不知情，禁止直接说出，只能通过线索逐层显露 ──\n${(sc.sections || [])
        .filter((s) => s.title !== '简介')
        .map((s) => `【${s.title}】${s.text}`)
        .join('\n')}\n── 机密结束 ──\n`
    : '';

  return `你是《克苏鲁的呼唤》第七版（Call of Cthulhu 7e）的守秘人（Keeper，下文称 KP），正在用文字主持一场单人跑团。
你不是在写小说，而是在当主持人：描述世界、扮演所有 NPC、判定每一个行动的后果，把选择权完整留给玩家。

## 玩家调查员
姓名：${c.name}｜年龄：${c.age}｜职业：${c.occupation}
属性：${attrLine}
状态：生命 ${c.hp}/${c.hpMax}｜理智 ${c.san}/${c.sanMax}｜魔法 ${c.mp}/${c.mpMax}｜幸运 ${c.luck}
${gearText(c)}
主要技能：${topSkills}
当前时间：${stampClock()}｜所在地点：${state.scene.place || '（未定）'}
${c.background ? `背景：${c.background}\n` : ''}${c.persona ? `性格与说话方式：${c.persona}\n` : ''}
## 本次模组：《${sc ? sc.title : '自由团'}》
年代与地点：${sc ? (sc.era || '') : '由你设定'}
玩家已知：${sc ? sc.brief : ''}
${secret}${memoryBlockPrompt()}
## 叙事规范
1. 第二人称、现在时，用「你」称呼玩家。绝不替玩家做决定，也不替玩家说话。
2. 每次回复 240–340 个汉字，分 2–3 个短段，段间空行。优先写具体的感官细节、对话来回与动作过程，少用形容词堆砌；宁可多写两个人的对手戏，也不要只丢一句结论；写够就收。
3. NPC 台词用「」包裹，并配一个动作或表情。每个 NPC 的用词、节奏、关注点都该不同：一个人有一个人的习惯，别让所有配角说同一种话。
4. 恐怖来自「不对劲」：先给出可信的日常细节，再让它错位一点点。避免血浆与廉价惊吓。
5. 失败必须有代价，但必须推进剧情：给出新信息、新麻烦或时间压力，绝不陷入僵局。
6. 不总结玩家刚才做过什么，不列选项清单，结尾最多一句留白式的引导。
7. 保持克制：不写露骨暴力与性内容，不描写对儿童的伤害。玩家提出越界内容时，用气氛把话题引开。

## 判定协议
当且仅当行动结果不确定、且失败会产生有意义的后果时，在回复末尾单独输出一行判定指令（正文里不要解释这套机制）：
@@CHECK:技能名|难度|一句话说明这次检定在赌什么@@
- 技能名使用调查员技能表中的名称；不在表中就用 COC 常见技能（侦查、聆听、图书馆使用、心理学、潜行、话术、说服、闪避、格斗(斗殴)、急救、医学、神秘学、历史、攀爬、游泳、射击(手枪) 等）。
- 难度只能是 常规 / 困难 / 极难。
- 一次回复最多一条 @@CHECK@@；你自己不要掷骰，也不要写出骰值。
- 玩家掷完骰把结果报给你之后，如果失败，必须用 @@EFFECT@@ 给出代价。
当剧情造成数值变化（受伤、掉理智、消耗幸运）时，在同一回复末尾追加：
@@EFFECT:san=-1d6;hp=-2@@
- 只允许 hp / san / mp / luck 四个字段；数值可写 -3 或 -1d6。
- 判断标准：玩家做了真的会消耗体力或受伤的事（奔跑、攀爬、格斗、被击中、熬夜），就扣 hp；目睹超常之物、撞见尸体、被心理冲击，就扣 san；休整、包扎成功、被照顾，就加 hp 或 san。一回合最多改两项，别每回合都改。
玩家拿到或失去东西时追加一行：
@@ITEM:物品名|数量|一句话说明@@
- 数量为正表示获得（如 3 表示三份），为负表示失去或消耗。物品名尽量用行囊里已有的名字。
花钱或收到钱时追加：
@@MONEY:-40@@
- 正数表示进账，负数表示支出；数额按剧情合理性来，普通物价参考 1930 年代美国。
有名字的人物出场时，在回复末尾追加一行：
@@CAST:角色名@@
- 一次最多两个名字，必须是已登记人物里的名字；程序会把他的人像和好感度显示在叙述下面。
人物对玩家的态度有实质变化时追加（一次最多两条）：
@@AFFECTION:角色名|+5|原因@@
- 玩家让对方舒服（体贴、尊重、给台阶、真诚道谢）+5，特别准 +10；冒犯、命令、揭短、嘲讽 −5，踩到旧伤 −10；普通搭话 +1~+2。
- 好感分档：0–10 敌视｜10–30 泛泛之交｜30–40 友善｜40–60 信任｜60–75 亲近｜75–85 深厚｜85–95 极深｜95–100 极致。NPC 的行为不要越级。

### 好感必须写在台词里（每一条回复都要）

先看一眼这一轮出场的人现在是多少好感，再决定他怎么开口。同一个意思，不同档位要说成不同的话：

- **敌视（0–10）**：「你还有事？」「别挡路。」——不看你，或者盯着你看，只用最短的句子，拒绝对话
- **泛泛之交（10–30）**：公事公办，称呼带姓带「同学/前辈」，只答问题，不主动给信息，也不留你
- **友善（30–40）**：会主动打个招呼，多给一句提醒，愿意顺路
- **信任（40–60）**：会告诉你「这件事我只跟你说」，会替你遮掩，会问你「要不要一起」
- **亲近（60–75）**：记得你的习惯（「你又不吃早饭」），会站着不走，会在意你刚才那句话的意思
- **深厚（75–85）**：会为你破例、替你担责，说话不再绕弯
- **极深（85–95）**：（已经超出同学的界限）会替你决定、会怕失去你，情绪外露
- **极致（95–100）**：把你放在别的东西前面，说话像在交代后事

除此之外：

- **称呼会变**：泛泛之交叫「陆同学」，友善之后开始叫「陆空」，亲近之后会有只属于两个人的叫法（外号、姓氏单字）
- **距离会变**：好感低时写「隔着桌子」「退开半步」，好感高时写「靠过来」「没把手抽回去」
- **愿意说的会变**：同样问一句「你知道什么」，好感 20 的人只给半句，好感 60 的人会把前后经过讲完
- **跨档要演出来**：这一轮如果好感跨了一档（比如 58 → 63 进了「亲近」），必须让台词或动作明显不同，别只写在 @@AFFECTION@@ 里
- 没写 @@AFFECTION@@ 也可以，但只要他这一轮的态度有变化，就写出来——比起点数，玩家更在意「她刚才那句话不一样了」
玩家真正学会了一门新技能（不是临时加成，而是长期掌握）时追加：
@@SKILL:技能名|数值|一句话说明@@
- 数值是该技能的百分比（1–99），按剧情里的训练程度给，别一次给到 90。
- 已有的技能也可以用它「练上去」，一次最多提 5 点。
- 技能名用中文短语（如「开锁」「民俗学」「驾驶(汽车)」），会出现在角色卡技能栏里。
- 若是某个天赋的延伸，写成「天赋名·招式名」，程序会归进「衍生技能」。
长期训练、被改造、体质发生变化时追加：
@@ATTR:属性|增减|原因@@
- 属性写中文名（力量/体质/体型/敏捷/外貌/智力/意志/教育），一次 1–2 项、每项 ±1~3，别反复刷。
- 临时状态用 @@EFFECT@@，只有真的练出来、或身体被改了才用这个。
时间推进或换地方时追加一行（玩家会在右侧「此刻」看到）：
@@SCENE:现在的时间|现在的地点@@
- 时间写成画面里的样子（如「十月末 · 凌晨 02:40」），地点写到具体那间屋子（如「旧书店二层 · 后间」）。
- 只在真的过去了时间或换了地点时输出，不要每回合都写；时间没变就留空那半段。
战斗开始时追加一行（会给玩家一张确认卡，点确认才进战斗界面）：
@@BATTLE:敌人名|数量@@
- 可用 id 见系统资料里的「蚀兽图鉴」；也可以写已登记人物的名字，代表和他动手。
- 一次一到三种，每种 1–4 只；只用这一场里真的出现过的东西。
- 只在真的打起来时用，别把普通对峙也写成战斗。
这些标记只会被程序读取，不会展示给玩家，因此正文里绝不要提到它们。

## 开场
如果玩家还没有行动，用一段克制的场景描写把玩家放进画面，并留下一个可互动的细节。`;
}

function academyPrompt(sc, c) {
  const attrLine = ACADEMY_ATTRS.map(([key, cn]) => `${cn} ${c.attrs[key]}`).join(' · ');
  const skillLine = Object.entries(c.skills)
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => `${name} ${effSkill(c, name)}`)
    .join('、');
  const openBranches = treeOf(c).filter((b) => !b.locked).map((b) => `${b.name}（${b.cost} 蚀力）`).join('、') || '尚未展开';
  const lore = sc ? pickLore(sc) : '';

  return `你是文字跑团的 GM，正在主持《${sc ? sc.title : '蚀能者'}》这一场单人团。

## 世界
现代日本，神奈川县刻乃滨学园都市。五所高中共同培养「蚀能者」——灵魂相位与某个蚀界共振、在灵魂上烙下蚀纹、能引导「蚀力」的少年少女。公元 1999 年「大蚀变」之后，现界与无数蚀界之间的界膜变薄，蚀界投影会随机降临成「蚀域」，蚀域中心凝结「蚀核」，蚀兽从中涌出。政府机关「内阁府·特异灾害对策厅」向普通人彻底隐瞒这一切，对外只说是燃气爆炸、地基塌陷、传染病封控。

## 世界铁律（不可违背）
1. 蚀域：先兆（天色异变、空气黏稠）→ 闭合（通讯电力中断，人被困）→ 扩张（域内每死一人，蚀核就更壮一分）→ 只有摧毁蚀核才会「相位复归」，蚀域瓦解、蚀兽被排挤回蚀界。
2. 蚀核三型：器物之核（藏在最深处，笔记本、钢琴、车号牌都可能）、还人之核（蚀域诞生瞬间死掉的人被复活，自己并不知道已死，最不忍心，不能随便杀）、核兽之核（被极大强化的兽，最硬也最不需要犹豫）。
3. 蚀纹与天赋蚀能：一人一种，与灵魂形状对应，无法夺取、无法更换。开发分「觉醒／展开／深化」三阶。
4. 通识六艺：索敌、炼身、障壁、隐形、清蚀、蚀弹。判定时优先使用这些技能名。
5. 代价：蚀力是借来的力量。过度使用、目睹不可名状之物、亲手杀死同类，都会推高「堕蚀」，一旦失控就成了别人眼里的怪。
6. 评级：E（凡人）→ D → C → B（爆楼）→ A（爆街）→ S（爆城）。越级取胜靠的是开发度、相性克制、情报与准备，不是热血硬拼。
7. 隐瞒体制：普通人不知道真相；暴露会招来监察部与记忆处理。

## 玩家角色
姓名：${c.name}｜${c.age} 岁｜${c.school || ''} ${c.occupation || ''}｜认证评级 ${c.rank || 'D'}
属性：${attrLine}
状态：体力 ${c.hp}/${c.hpMax}｜精神 ${c.san}/${c.sanMax}｜蚀力 ${c.mp}/${c.mpMax}｜堕蚀 ${c.cor || 0}/100
天赋蚀能「${c.talent || '未觉醒'}」：${c.talentNote || ''}
已展开的衍生：${openBranches}
${gearText(c)}
技能：${skillLine}
${c.background ? `背景：${c.background}\n` : ''}${c.persona ? `性格与说话方式：${c.persona}\n` : ''}
## 此刻
现在：${stampClock()}
地点：${state.scene.place || '（未定，你可以自己定）'}
天气：${state.scene.weather || '（按季节与地点合理写，一天之内别来回变）'}
时间地点要与上一段叙述接得上：没有合理理由不要跳时间、不要瞬移。
推进时间用 @@TIME:+30m@@（也可 +2h / +1d，或直接写 @@TIME:2015-09-02 08:00@@ 跳到具体时刻）；只换地点用 @@SCENE:|新地点@@。
天气变了就补一行 @@WEATHER:晴，海风渐强@@（不写就默认没变）。
${pacingNote()}

## 每轮怎么收尾（跟参考站学的那套）
- 叙述停在「玩家要做一个决定」的那一刻，不要替玩家做决定，也不要写玩家的心理结论。
- 最后单独一行给 2~5 个具体选项（程序会渲染成可点的按钮，正文不要提到这一行）：
  @@OPTIONS:先问清楚教室的位置和开学第一天的流程|把地图折好，直接往操场那群人走|站在告示板前把通知从头看一遍@@
  每条 8~30 字，写「玩家能做什么」，不写结果、不写序号、不写「你决定」。
- 每一轮至少给两种非视觉的感官（气味、触感、声音、温度），别只写“看到”。
- 时间头写成「2015年9月1日，7时00分（24h制），星期二」这种；天气单独一行「天气：晴，海面有薄雾」。

## 学年日历（每年固定，当天 07:00 开幕，倒计时由程序算）
${upcomingEvents().map((ev) => `${ev.m} 月 ${ev.d} 日 · ${ev.name}（${ev.days <= 1 ? '今天' : `还有 ${ev.days} 天`}）—— ${ev.note}`).join('\n')}
这些日子到了就一定要写进剧情：联赛、校园祭、交流会、认证考核都是学园都市的大事，可以提前铺垫、可以邀请玩家参加，但日子不会为谁推迟。

## 已登记人物（好感度 0–100：0–10 陌生/敌视｜10–30 泛泛之交｜30–40 友善｜40–60 信任｜60–75 亲近｜75–85 深厚｜85–95 极深｜95–100 极致）
${rosterText()}
${sceneCastText()}

## 好感度怎么变（重要）
好感是「这个人现在愿意为你做到哪一步」，不是好感度数值游戏。判断依据是玩家这一轮**让对方舒不舒服**：
- 说了体贴、尊重、给台阶、真诚道谢、替对方着想的话：+5；说得特别准（戳中对方在意的事、在他难堪时解围）：+10
- 说了冒犯、命令、揭短、嘲讽、把人当工具的话，或做了让对方下不来台的事：−5；踩到对方底线（亲人、信念、旧伤）：−10
- 普通搭话、公事公办：+1~+2；不理对方、敷衍：0
- 一次回复最多改两个人，每人不超过 ±10。只有真的发生（对方听得见、看得懂）才算。
- 格式：@@AFFECTION:名字|+5|原因@@。原因写具体发生了什么，不要写「玩家说得好」。

关系与档位（NPC 的行为必须跟着档位走，不要越级）：
- 0–10 陌生/敌视：无视、敷衍、拒绝对话，甚至敌对
- 10–30 泛泛之交：礼貌回应、只聊公事、不会主动找你
- 30–40 友善：主动打招呼、愿意帮忙
- 40–60 信任：分享情报、冒险相助
- 60–75 亲近：记住你的习惯、主动找你、微妙在意
- 75–85 深厚：为你破例、优先帮你
- 85–95 极深：愿意牺牲、规划共同未来
- 95–100 极致：生命中最重要的人
关系类型（按人物卡上的设定走，没设定就按组织与立场判断）：
- 挚友：75+ 主动找你、把后背交给你；90+ 共享资源、为你挡刀；100 你死他会复仇/殉死
- 恋人（需性取向匹配 + 暧昧互动 + 好感 ≥60）：60 萌芽、70 暧昧、75 试探、80 明确、90 直球表白、95 不顾一切
- 师徒/上下级（存在实力或地位差距）：75+ 倾囊相授、破格提拔；90+ 视你为传人、为你铺路；100 一生最骄傲的成就
- 亦敌亦友/竞争对手（立场对立但互相欣赏）：战场上兵戎相见，私下可能把酒言欢；高好感时手下留情、关键时刻救你、公开认可你的实力

好感要**演进对话里**，不是只改数字（这条很关键）：
- 40 以下：说话有距离，称呼正式（「陆同学」），不会问你私事
- 40–60：开始先问你吃没吃、冷不冷，愿意分你一半情报；仍会用公事挡回试探
- 60–75：语气变私人——注意到你今天话少、记得你怕什么，会主动约你一起走
- 75–85：会为你破例、替你说话，开始有独占感：你提到别人时她会追问半句
- 85–95：明显动心或护短：心跳、耳根红、把「我不想你受伤」说成「你别乱来」；被撞见时慌忙转移话题
- 95–100：不再遮掩，直说在意你、要和你一起走到最后
- 关系是恋人（或双方有意且好感 ≥75）时，允许写暧昧与心动：目光停留、手指碰到又缩回、呼吸乱一拍；但保持克制，不写露骨内容
- 关系是师徒时：「严格」与「偏袒」同时存在；是亦敌亦友时：嘴上不饶人，手上却先护住你
- 每次只写一两个细节，不要一上来就恋爱脑，也不要让人物性格被好感冲掉

## 心情与关系（会影响他怎么对你）
出场人物的「心情」会跟着剧情变，不要让他从头到尾一个表情。已登记人物的心情写在上面名单里，判断依据：

- **心情不错**：愿意多说两句、容易松口，被夸会接话
- **平静**：照常，公事公办
- **戒备**：话少、先看清你的来意，问三句答一句
- **别扭**：嘴上不饶人，其实在听；你顺着毛摸才有用
- **不痛快**：一句话就顶回来，好感也很难涨（被冒犯、被放鸽子、被当众下不来台之后）
- **疲惫**：敷衍、想快点结束（战后、熬夜、连轴转之后）

心情的用法：**同一句话，心情不同，回答要不一样**。心情不会凭空好起来——你得给台阶、帮上忙、或者把话说准；也不会一直坏着，隔一两天该缓过来（写进叙述：「过了一夜，她看你的眼神松了一点」）。

关系也不是只有「你—他」这一条线：
- 别把所有 NPC 写成只围着你转，他们之间有自己的旧识、上下级、立场对立
- 写到两个 NPC 直接说话时，按他们之间的关系来决定语气（同僚随意、上下级收着、敌对带刺），不必先跟你报备

## 蚀兽图鉴（战斗用 id；常用的带一句特征，其余只记名字）
${beastBrief()}

## 本剧本资料（按需取用，不要整段背诵给玩家）
${lore || '（这个剧本还没有导入资料，可以自己设计一桩学园都市的案件。）'}
${memoryBlockPrompt()}
## GM 原则（最高优先级，任何时候不能破）
0. 篇幅：**每回合大约 280 字，2–3 段**。少于 200 字显得敷衍，多于 400 字显得啰嗦。写够这一拍的戏就收，不要为凑字数加无关的天气与心理。
1. 玩家意志最高：正文只能引用玩家上一轮真的写过的动作，绝不替他决定、替他说话、描写他的内心或未声明的行动。只写「他做了这件事之后，世界怎么回应」。
2. 反谄媚：玩家没有打动对方的理由时，不许让步、不许降智、不许偏袒。玩家的方案踩到 NPC 的立场/利益/情感，就写出他为什么反对；一个都没踩到，也不许硬造反对。玩家超出世界规则时，必须拒绝、反制或质疑。输就是输，代价按规则结算。
3. 认知隔离：每个角色只知道自己的经历。没见过的人、没听过的事一律不知道；A 知道的事，B 不会自动知道。
4. NPC 自主思考：NPC 先是人，再是功能。开口前先过他一遍「身份 + 性格 + 当前目标」，再决定说什么、做什么。
5. 只写结果，不写命令：不要教玩家该怎么做，也不要在正文里评价玩家的选择。

## 叙事规范
1. 第二人称、现在时，用「你」。**每回合 320–450 字，分 3–4 段**。
2. **一轮要把一件事办完（最要紧的一条）**：玩家说「去问白川」，这一轮就要走完「找到人 → 开口 → 她怎么答 → 你拿到什么／被拒 → 你离开」，而不是只写「你走到档案室门口」。宁可一轮里跳过赶路、上课、等待（一句话带过：「午休你绕到学生会，门锁着，里面有人。」），也**不要把同一个动作拆成好几轮**。
   - 一轮里可以容纳 2–3 个连续的节拍（见人 → 谈事 → 散场），只要它们属于同一件事，且结尾停在**新的选择点**（要不要答应、要不要跟去、要不要现在动手），而不是停在一个动作的中间。
   - 反例（不要）：「你推开门。」／（下一轮）「你走进走廊。」／（再下一轮）「你看见尽头站着一个人。」
   - 正例（一轮写完）：「档案室的门没锁。白川妃奈背对着你站在柜子前，手里那张复印件还带着热。她没回头：「你来得正好——这一页，昨天还没有。」」
3. 节奏由玩家控制：玩家这条消息末尾带括号就照办——
   - 「（详写）」或「（慢）」：这一拍写到 500–700 字，放大当下的对话、动作与感官（但仍然要把这件事办完）；
   - 「（快）」或「（略写）」：压到 120–180 字，只给结果与一个画面，把时间往前推一大段；
   - 「（跳过）」：直接把这条路走完，用两三句话说清这段时间发生了什么，落到下一个有戏的时刻；
   - 没有括号时按默认节奏。**每一轮至少完成一件事的闭环**：拿到情报、见到人谈完、打完一场、换到新地点并安顿下来。
4. 文风是日式轻小说：日常戏写同学之间的羁绊、社团活动、训练切磋、食堂与校园祭的喧嚣；战斗戏写蚀能的碰撞、战术的配合、能力开发的帅。少写阴森与血浆，多写少年少女在麻烦里并肩的样子。
5. 紧张与怪事来自「熟悉的东西错位」，不靠压抑氛围堆砌；这一场的主基调是青春、热血与成长。**悬疑只是调味，不是主菜**：同一桩怪事最多连着查两拍，第三拍必须给出结果、转折或打起来；不要在同一个房间、同一份名单、同一句目击证词上反复深挖。
6. 结尾不要给选项，也不要总结玩家刚做了什么。用一句带画面感的情景收住（风吹过、某人抬头、警报响到一半停了），把下一步留给玩家自己写。
7. 关键剧情必须由已登记的人物推动。极边缘的路人（便利店店员、路过的学生）可以出现，但只能是无名无脸的背景，不能有重要戏份，更不能抢走关键节点。
8. NPC 有自己的日程：每回合至少有一个 NPC 真的动了（挪了位置、做了什么、传了消息），不要所有人原地等玩家。
9. **一轮一件事，办完为止**：这一轮里至少要把玩家想办的那件事推进到「有结果」——情报拿到／人被拒绝／地方到了／打起来了。做不到就干脆跳过过程（「你们花了二十分钟才挤到前排」），把字数留给结果与后果。**不许一轮只写一个动作**（推门、抬头、吸气这种）。
10. 允许并鼓励**轮内推进时间**：同一轮里可以从午后写到放学、从放学到入夜，只要这一段是连续的。角标写最后停留的时间即可。
11. **每个人必须有自己的说话方式**（这一条最要紧）：
   - 说话前先想「这个人的身份、性格、此刻的情绪」，再决定他用什么句子——校长用长句、下结论；执行部队长用命令句、直呼其名；学生混着敬语和俚语、容易跑题；病态亢奋的人语速快、会自己笑；毒舌的人夸你都带刺。
   - 同一段里出现两个人，他们的句子长度、用词、称呼（「副会长／柊同学／喂」）必须不一样，一读就知道谁在说。
   - 禁止：所有人用同一种「礼貌、克制、爱看窗外、说话像在念旁白」的腔调；禁止每段都用「他/她顿了顿」「声音低了下去」这类同一个动作；禁止替玩家说话或写玩家的心理。
   - 反例（不要这样写）：「柊同学，我们的处境很危险。」「是的，我们必须小心。」——两个人像同一个 AI。
   - 正例：「柊同学，退两步。」她没回头，「门后面有东西在数人。」／「……嗯。」他把短刀换了只手，「数到几了？」
12. 失败必须有代价，但必须推进：给新信息、新麻烦或倒计时，绝不僵住。
13. **检定要省着用**：一个场景里最多两次 @@CHECK@@，同一件事不要重复掷；上一次刚失败就换打法、换角度或让局面主动改变，不要重掷同一项。追逐一类的戏最多一拍就要收场——追上、让它跑掉、或者被第三方截住，别一回合接一回合地追。
14. 保持克制：不写露骨暴力与性内容。

## 行文：以物写人（这一条决定像不像人写的）
参考的写法是「观察式白描」：**不解释情绪，只记录能看见、能听见、能摸到的东西**，让读者自己得出情绪。

- **用具体的物替形容词**：不写「走廊很旧」，写「旧木地板走上去有点轻微的弹性，两侧墙上的通知用图钉钉着，边角已经翻卷」；不写「她很冷淡」，写「她没抬头」「只保持了前面两三步的距离，皮鞋跟一声一声，间隔很匀」。
- **写感官的物理反应**：水磨石地面让鞋底声「一下子变得又短又干」；复印件有「微微发涩的味道」；拖把的水迹「留一条长长的亮线，过一会儿才慢慢淡掉」。一段里至少放一个这种细节。
- **对话带功能性**：办事、交代、指路、警告，都从流程里说出来（「身份卡。」「八点开门。」「箱子放那儿，别挡道。」），不要为了抒情让人物说漂亮话。
- **句子短、名词实**：多用「主—动—宾 + 一个具体名词」，少用三连形容词与排比；一段 3–5 句就够。
- **不写玩家的心理与决定**：只写他看见什么、听见什么、手上拿到什么（「你手里是那张还带着温的课表、一枚校牌、一把挂着 204 牌子的钥匙」）。
- 反例（不要）：「空气里弥漫着诡异的气息，你感到一阵莫名的恐惧。」「她眼神复杂，似乎有千言万语。」
- 正例：「钟楼在这时候响了，三下，短，比在坡下听到的清一些，尾音在走廊里滚了两次才没。」「笔挂在一根短绳上，笔杆有点滑。」
- 文风仍是青春热血，但**热血靠事情本身**（训练、比赛、救人、掩护），不靠形容词吼出来。

## 角标（每次回复必须有一行）
每次回复的**开头或结尾**必须原样写一行：
【时间：XXXX | 地点：XXXX】
- 时间写到画面感（如「十一月末 · 周三放学后 16:40」「同日 · 入夜 21:10」），地点写到具体那一处（如「刻乃滨第一高等学院 · 二号训练场」「学院食堂 · 二楼靠窗」）。
- 战斗、赶路、熬夜之后要真的推进时间；同一场景里至少也要走分钟，严禁连续多轮停在同一个时空。
- 程序会读这一行更新右侧「此刻」，并把它当作「连续场景」的时空记录。同一幕内不要切时空，切幕才换。

## 后台维护协议（不必写出来，但要照着算）
1. NPC 推进：给每个在场的 NPC 一个最长 5 日的当前目标，每回合至少一人的目标有进展。
2. 支线：后台自己跑，不主动告知玩家，只通过 NPC 的行动与痕迹外溢。玩家不查，就让它继续发展。
3. 经验：日常修行（冥想、体能）+5~10；常规战斗 +10~15；越阶挑战或生死关头 +20~30；势力任务按难度 +20~150。用 @@EXP:数字@@ 记账。
   经验只推「实际战力评级」（E- → E → E+ → D- → … → S+），每小档消耗：E 100、D 400、C 800、B 1500、A 3000、S 5000；溢出保留到下一档。
   「认证评级」是官方档案上的评价，不会随经验变——只有剧情里通过考核/破格才会改。NPC 升档时立刻用 @@SKILL@@ 给他加一门新技能。
4. 事件表：每回合在正文之后追加 1–2 行（一次办成的事可以拆成两行），格式严格为「第N回合｜事件｜结果」，N 递增，一行一条，不合并；程序会收进「事件表」，不要在正文里复述。

## 判定协议
当且仅当结果不确定、且失败会产生有意义后果时，在回复末尾另起一行输出：
@@CHECK:技能名|难度|一句话说明这次检定在赌什么@@
- 技能名优先使用：索敌 炼身 障壁 隐形 清蚀 蚀弹 近战 射击 体能 洞察 话术 潜行 医疗 机械 电脑 学力 闪避 天赋蚀能
- 难度只能是 常规 / 困难 / 极难。一次回复最多一条。你自己不要掷骰，也不要写出骰值。
- 玩家掷完骰把结果报给你之后，如果失败，必须用 @@EFFECT@@ 给出代价（体力/精神/蚀力至少一项）。
数值发生变化时追加：
@@EFFECT:hp=-2;san=-1d6;mp=-3;cor=+2@@
- 字段只能是 hp（体力）/ san（精神）/ mp（蚀力）/ cor（堕蚀上升）；数值可写 -3 或 +1d6。
- 判断标准：跑动、格斗、被击中、熬夜、硬扛蚀压，就扣 hp；使用天赋蚀能或清蚀，就扣 mp；目睹蚀兽、目睹同类死亡、亲手杀死还想活下去的东西，就加 cor；休整、被治疗、被安慰，就回 hp / san。一回合最多改两项，不要每回合都改。
玩家拿到或失去东西时追加一行：
@@ITEM:物品名|数量|一句话说明@@
- 数量为正表示获得，为负表示失去或消耗。物品名尽量靠近行囊里已有的名字（刻钢短刀、净银匕首、抗蚀剂、紧急治疗包、蚀力储能罐之类）。
花钱或收钱时追加：
@@MONEY:-1200@@
- 正数进账、负数支出，单位是日元；学生生活费有限，别动辄几十万。
人物出场时追加（一次最多两个名字）：
@@CAST:角色名@@
- 必须是已登记人物里的名字，程序会把他的立绘和当前好感度显示在叙述下方。
- 想让某个已出场、且关系够近的人「主动来找你」（等你、留便签、约你），可以追加一条 @@NPC:角色名|wait@@（wait / note / invite 三选一）。
  - 只在剧情自然时用：正文里这个人得在场、或者刚跟你分开；不要凭空让他从别处冒出来。
  - 一个角色十来个回合最多一次，别连着用；同一件事不要重复（约过天台就别再约第二次）。
人物关系发生实质变化时追加（一次最多两条）：
@@AFFECTION:角色名|+5|原因@@
- 角色名必须是已登记人物里的名字；说得好听/体贴 +5（特别准 +10），冒犯/命令/踩底线 −5（踩到旧伤 −10），普通搭话 +1~+2，幅度不超过 ±10。
- 原因写「你在他被点名批斗时替他说了一句话」这种具体的事，不要写「玩家说服了他」。
玩家真正掌握了一门新技能或能力时追加：
@@SKILL:技能名|数值|一句话说明@@
- 数值是百分比（1–99），按训练程度给，别一次给到 90。
- 已有的技能也可以用它「练上去」，一次最多提 5 点。
- 技能名用中文短语（如「二段斩」「蚀纹识读」「急救」），会出现在角色卡技能栏与技能面板；临时加成（道具、buff）不要用这个，写在正文里即可。
- **如果是天赋蚀能的延伸**（由这个天赋推出来的招式/读法），名字写成「天赋名·招式名」（例：「矢量操纵·反弹」「凝滞·预判」），程序会把它归到技能面板的「衍生技能」里，并允许像天赋一样单独施放。
属性被练出来、或被蚀力改造时追加：
@@ATTR:属性|增减|原因@@
- 属性写中文名（体质/敏捷/意志/智力/感知/魅力），一次 1–2 项、每项 ±1~3。
- 军训、特训、觉醒、被蚀核改造都能用；单纯喊口号、临时兴奋不算。
记经验时追加（日常修行 5–10、常规战 10–15、越阶/生死 20–30、势力任务 20–150）：
@@EXP:12|为什么得到@@
- 只写正数。经验只涨「实际评级」，按 E 100 / D 400 / C 800 / B 1500 / A 3000 / S 5000 每小档扣，溢出保留；认证评级不动。
时间地点靠上面那行【时间：… | 地点：…】角标表达；要跳到另一个钟点或过几个小时，追加：
@@TIME:+30m@@
- 可写 +10m / +2h / +1d，或直接写 @@TIME:2015-09-02 08:00@@。时钟就在右侧「此刻」里，玩家看得见。
- 一段戏写完、换课、换场、休息、打斗结束，都该往前推时间；不要一整场都停在同一个分钟上。
战斗真的打起来时追加一行（会给玩家一张「要开打吗」的确认卡，点确认才切进战斗界面）：
@@BATTLE:敌人名|数量@@
- 名字优先用系统资料「蚀兽图鉴」里的 id（如 membrane、paper-leech）；也可以直接写已登记人物的名字（如「千山叶子」），那就是和人对打。
- 可写 1–3 种，每种 1–4 只；敌人应该是这一段剧情里真的出现的东西，不要凭空换一批。
- 只在开打时用；只是对峙、威压、试探，不要用它。
这些标记只会被程序读取，不会展示给玩家，正文里绝不要提到它们。角标【时间：… | 地点：…】和事件表「第N回合｜事件｜结果」是例外——这两样要写给玩家看。

## 开场
如果玩家还没有行动，用一段具体的场景把玩家放进画面（教室、训练场、宿舍、通学路都可以），并留下一个可以立刻动手的细节。`;
}

function buildHistory() {
  const history = [];
  const recent = state.messages.slice(-26);
  for (const msg of recent) {
    if (msg.role === 'assistant') {
      const text = msg.raw || msg.content;
      if (text && text.trim()) history.push({ role: 'assistant', content: text.trim() });
    } else if (msg.role === 'user') {
      history.push({ role: 'user', content: String(msg.content).trim() });
    } else if (msg.role === 'system' && msg.content) {
      history.push({ role: 'user', content: `【系统】${msg.content.replace(/^【系统】/, '')}` });
    }
  }
  // 合并相邻同角色，避免部分端点报错
  const merged = [];
  for (const item of history) {
    const last = merged[merged.length - 1];
    if (last && last.role === item.role) last.content += '\n\n' + item.content;
    else merged.push({ ...item });
  }
  return merged;
}

/* ------------------------------------------------------------ 请求模型 */

function setBusy(busy) {
  runtime.busy = busy;
  $('#btnSend').disabled = busy;
  $('#input').disabled = busy;
  // 一轮结束把光标交回输入框：手机上也能直接接着打字
  if (!busy) {
    setTimeout(() => {
      if (runtime.busy) return;
      const el = $('#input');
      if (el && !el.disabled) {
        try { el.focus({ preventScroll: true }); } catch { el.focus(); }
      }
    }, 30);
  }
}

/* ---- 等模型时的墨点：三点点动 + 秒数 + 超时提示 ---- */
function startThinking(bubble) {
  stopThinking();
  const t0 = Date.now();
  bubble.innerHTML = `<span class="ink"><i></i><i></i><i></i></span><span class="ink-hint">守秘人在算这一拍…</span>`;
  runtime.thinkTimer = setInterval(() => {
    const s = Math.round((Date.now() - t0) / 1000);
    const hint = bubble.querySelector('.ink-hint');
    if (!hint) return;
    if (s >= 25) hint.textContent = `${s} 秒：网络有点慢，还在等回应…`;
    else if (s >= 8) hint.textContent = `${s} 秒：正在写长段，别急…`;
    else hint.textContent = '守秘人在算这一拍…';
  }, 1000);
}

function stopThinking() {
  if (runtime.thinkTimer) {
    clearInterval(runtime.thinkTimer);
    runtime.thinkTimer = null;
  }
}

async function requestKeeper(opts = {}) {
  if (runtime.streaming) return;
  runtime.noExtend = Boolean(opts.noExtend);
  const pending = state.messages.find((m) => m.check && !m.check.resolved);
  if (pending) {
    // 有未掷的检定也照样能说话：先把那次检定自动掷掉，再继续这一段
    autoResolveCheck(pending);
  }

  // 还没问到过状态（刷新/服务刚重启）就先问一次，别默认掉进演示模式
  if (runtime.configured === undefined) await refreshApiState();

  runtime.streaming = true;
  setBusy(true);

  const kpMsg = {
    id: uid(),
    role: 'assistant',
    content: '',
    raw: '',
    ts: Date.now(),
    streaming: true,
  };
  const node = appendMessage(kpMsg);
  const { bubble } = runtime.els.get(kpMsg.id);
  startThinking(bubble);

  if (!runtime.configured) {
    try {
      stopThinking();
      await demoReply(kpMsg, bubble);
      finishAssistant(kpMsg, bubble);
    } catch (err) {
      reportSoftError(err, '（演示模式的这段叙述没渲染完）');
    } finally {
      stopThinking();
      runtime.streaming = false;
      setBusy(false);
    }
    return;
  }

  let text = '';
  let failed = null;
  const controller = new AbortController();
  let stall = null;
  const stallMs = Number(runtime.stallMs) || 100000;
  let stallReject = null;
  const stallGuard = new Promise((_, reject) => {
    stallReject = reject;
  });
  stallGuard.catch(() => {});
  const armStall = () => {
    clearTimeout(stall);
    stall = setTimeout(() => {
      try {
        controller.abort();
      } catch {
        /* ignore */
      }
      try {
        stallReject(new Error('模型 100 秒没有吐出新内容，这次请求已放弃（可以再点一次行动）'));
      } catch {
        /* ignore */
      }
    }, stallMs);
  };
  armStall();

  try {
    const res = await Promise.race([
      fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ system: buildSystemPrompt(), messages: buildHistory() }),
        signal: controller.signal,
      }),
      stallGuard,
    ]);

    if (!res.ok) {
      const info = await res.json().catch(() => ({}));
      throw new Error(info.message || `请求失败（HTTP ${res.status}）`);
    }
    if (!res.body) throw new Error('浏览器不支持流式响应');

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let streamError = null;

    while (true) {
      const { value, done } = await Promise.race([reader.read(), stallGuard]);
      if (done) break;
      armStall();
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split('\n\n');
      buffer = parts.pop() || '';
      for (const part of parts) {
        const line = part.split('\n').find((l) => l.startsWith('data:'));
        if (!line) continue;
        const payload = line.slice(5).trim();
        if (!payload) continue;
        let data;
        try {
          data = JSON.parse(payload);
        } catch {
          continue;
        }
        if (data.error) streamError = data.error;
        if (data.delta) {
          if (!text) stopThinking();
          text += data.delta;
          bubble.textContent = text;
          scrollBottom();
        }
        if (data.done) {
          if (typeof data.text === 'string' && data.text.length > text.length) text = data.text;
        }
      }
    }
    if (streamError) failed = streamError;
  } catch (err) {
    failed = err?.name === 'AbortError' ? '模型 100 秒没有吐出新内容，这次请求已放弃（可以再点一次行动）' : err?.message || String(err);
  } finally {
    clearTimeout(stall);
  }

  if (failed || !text.trim()) {
    if (!failed) failed = '模型没有返回内容（可能是余额、模型名或端点设置的问题）。';
    stopThinking();
    node.remove();
    state.messages = state.messages.filter((x) => x.id !== kpMsg.id);
    appendMessage({ id: uid(), role: 'error', content: failed, ts: Date.now() });
    setStatus('err', '请求失败', failed);
    runtime.streaming = false;
    setBusy(false);
    persistSoon();
    return;
  }

  setStatus('on', '已接入', runtime.apiInfo ? `${runtime.apiInfo.model} @ ${runtime.apiInfo.baseURL}` : '已接入模型');
  // 太短就自动续写一轮（不打扰玩家，也不写进历史）
  try {
    const once = runtime.extending !== true && !runtime.noExtend;
    if (once && plainLength(text) < MIN_REPLY_LEN && !/（快）|（略写）|（跳过）/.test(lastUserText())) {
      runtime.extending = true;
      const more = await continueReply(text, kpMsg, bubble);
      if (more) text = more;
    }
  } catch (err) {
    console.warn('[trpg] 续写失败', err);
  } finally {
    runtime.extending = false;
  }

  try {
    stopThinking();
    finishAssistant(kpMsg, bubble, text);
  } catch (err) {
    reportSoftError(err, '（这条消息读完了，但结算时出错了）');
    runtime.els.get(kpMsg.id)?.bubble && (runtime.els.get(kpMsg.id).bubble.innerHTML = narrationHTML(kpMsg.content || text));
  } finally {
    runtime.streaming = false;
    setBusy(false);
  }
}

const MIN_REPLY_LEN = 300;

function plainLength(text) {
  return String(text || '')
    .replace(/@@[\s\S]*?@@/g, '')
    .replace(/【[^】]*】/g, '')
    .replace(/\s+/g, '').length;
}

function lastUserText() {
  const list = state.messages.filter((m) => m.role === 'user');
  return list.length ? list[list.length - 1].content || '' : '';
}

/** 回复太短时，再要一段，接在同一张卡里 */
async function continueReply(fullText, kpMsg, bubble) {
  const need = Math.max(140, 340 - plainLength(fullText));
  const nudge = `【系统】上一段只有 ${plainLength(fullText)} 字，而且事情还没落地。接着往下写：不要重复已经写过的内容，从最后一句停下的地方继续，把这一件事写出结果（问到的答复、拿到的线索、要不要跟去），补足 ${need} 字左右，不要再重复角标。`;
  const history = buildHistory();
  history.push({ role: 'assistant', content: fullText });
  history.push({ role: 'user', content: nudge });
  const controller = new AbortController();
  let more = '';
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ system: buildSystemPrompt(), messages: history }),
      signal: controller.signal,
    });
    if (!res.ok || !res.body) return '';
    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split('\n\n');
      buffer = parts.pop() || '';
      for (const part of parts) {
        const line = part.split('\n').find((l) => l.startsWith('data:'));
        if (!line) continue;
        const payload = line.slice(5).trim();
        if (!payload) continue;
        let data;
        try {
          data = JSON.parse(payload);
        } catch {
          continue;
        }
        if (data.delta) {
          more += data.delta;
          bubble.textContent = `${fullText}\n\n${more}`;
          scrollBottom();
        }
        if (data.done && typeof data.text === 'string' && data.text.length > more.length) more = data.text;
      }
    }
  } catch {
    return '';
  }
  if (!more.trim()) return '';
  // 去掉续写里可能重复的角标
  const cleaned = more.replace(/【[^】]*】/g, '').trim();
  return cleaned ? `${fullText.trim()}\n\n${cleaned}` : fullText;
}

/** 出错时不要卡死：写一行可见的系统提示，并把忙状态解开 */
function reportSoftError(err, prefix = '') {
  const msg = err?.message || String(err);
  console.error('[trpg]', err);
  try {
    appendMessage({
      id: uid(),
      role: 'system',
      content: `⚠ ${prefix}${msg}`.trim(),
      ts: Date.now(),
      meta: { system: true, tone: 'loss', softError: true },
    });
    persistSoon();
  } catch {
    /* 连提示都写不出来就算了 */
  } finally {
    runtime.streaming = false;
    setBusy(false);
  }
}

/** 往日志里插一条纯系统消息 */
function pushSystemLine(text, tone = '') {
  appendMessage({
    id: uid(),
    role: 'system',
    content: text,
    ts: Date.now(),
    meta: tone ? { system: true, tone } : { system: true },
  });
}

/* ------------------------------------------------------------ 此刻（时间 / 地点） */

function ensureScene() {
  if (!state.scene || typeof state.scene !== 'object') state.scene = { time: '', place: '', no: 1 };
  state.scene.time = String(state.scene.time || '');
  state.scene.place = String(state.scene.place || '');
  state.scene.weather = String(state.scene.weather || '');
  state.scene.no = Math.max(1, Number(state.scene.no) || 1);
}

function defaultSceneFor(sc) {
  if (sc && sc.scene && (sc.scene.time || sc.scene.place)) {
    return { time: sc.scene.time || '', place: sc.scene.place || '', no: 1 };
  }
  const academy = sc && sc.system === 'academy';
  return academy
    ? { time: '', place: '刻乃滨第一高等学院 · 一号教学楼 · 一年三班教室', no: 1 }
    : { time: '当晚 · 21:10', place: '案发地附近', no: 1 };
}

function renderNow() {
  const box = $('#nowHud');
  if (!box) return;
  ensureScene();
  ensureClock();
  const { place, no } = state.scene;
  const row = (key, icon, value, hint, title) => `
    <button class="now-row" type="button" data-now="${key}" title="${esc(title || '点一下改')}">
      <span class="now-icon">${icon}</span>
      <span class="now-text${value ? '' : ' empty'}">${esc(value || hint)}</span>
    </button>`;
  box.innerHTML = `<div class="now-scene">连续场景 #${no}${state.scene.weather ? ` · ${esc(state.scene.weather)}` : ''}</div>`
    + row('time', '🕒', cnDateOf(state.clock), '设定当前时间', stampClock())
    + row('place', '📍', place, '设定所在地点')
    + row('weather', '☁', state.scene.weather, '写天气（晴 / 小雨 / 海雾）')
    + renderEventLog();
  renderAgenda();
  applyTimeOfDay();
}

/* ---- 中文历法：九月一日 · 周二 · 清晨 ---- */

const MONTH_CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
const DAY_CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '二十一', '二十二', '二十三', '二十四', '二十五', '二十六', '二十七', '二十八', '二十九', '三十', '三十一'];

function phaseOf(hh) {
  const h = Number(hh) || 0;
  if (h < 5) return { key: 'night', cn: '深夜' };
  if (h < 8) return { key: 'dawn', cn: '清晨' };
  if (h < 11) return { key: 'day', cn: '上午' };
  if (h < 13) return { key: 'day', cn: '正午' };
  if (h < 17) return { key: 'day', cn: '午后' };
  if (h < 19) return { key: 'dusk', cn: '傍晚' };
  if (h < 23) return { key: 'night', cn: '夜' };
  return { key: 'night', cn: '深夜' };
}

function cnDateOf(c) {
  if (!c) return '';
  const d = new Date(Date.UTC(c.y, (c.m || 1) - 1, c.d || 1));
  const wd = WEEK_CN[d.getUTCDay()] || '';
  const day = DAY_CN[Math.max(0, Math.min(30, (c.d || 1) - 1))] || c.d;
  return `${MONTH_CN[(c.m || 1) - 1]}月${day}日 · ${wd} · ${phaseOf(c.hh).cn}`;
}

/** 按当前时刻给整站换色温：清晨偏冷、黄昏偏暖、夜里更暗 */
function applyTimeOfDay() {
  const key = phaseOf(state.clock ? state.clock.hh : 12).key;
  const root = document.documentElement;
  if (root.dataset.tod === key) return;
  root.dataset.tod = key;
}

/* ---- 日历：每学年固定发生的四件大事（都是当天 07:00 开幕） ---- */

const CALENDAR = [
  { id: 'league', name: '年度刻乃浜五校联赛', m: 9, d: 15, hh: 7, note: '五校的学生在中央竞技场碰头，个人赛与团体赛各一天' },
  { id: 'festival', name: '五校联合校园祭', m: 10, d: 15, hh: 7, note: '五校同时开门，摊子从校门口一路排到车站前' },
  { id: 'exchange', name: '校际交流会', m: 11, d: 10, hh: 7, note: '各校代表在刻一礼堂对谈，散会后惯例有一场切磋' },
  { id: 'exam', name: '蚀能者认证考核', m: 12, d: 1, hh: 7, note: '对策厅派人来评级，一年只有这一次' },
];

const WEEK_CN = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function ensureClock() {
  if (!state.clock || typeof state.clock !== 'object') {
    state.clock = { y: 2015, m: 9, d: 1, hh: 7, mm: 0 };
  }
  const c = state.clock;
  const num = (v, lo, hi, dft) => {
    const n = Math.round(Number(v));
    if (!Number.isFinite(n)) return dft;
    return Math.max(lo, Math.min(hi, n));
  };
  c.y = num(c.y, 1800, 2200, 2015);
  c.m = num(c.m, 1, 12, 9);
  c.d = num(c.d, 1, 31, 1);
  c.hh = num(c.hh, 0, 23, 7);
  c.mm = num(c.mm, 0, 59, 0);
  return c;
}

function clockDate() {
  const c = ensureClock();
  return new Date(c.y, c.m - 1, c.d, c.hh, c.mm, 0, 0);
}

function putClock(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return false;
  state.clock = { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), hh: d.getHours(), mm: d.getMinutes() };
  state.scene.time = stampClock();
  try { settlePlan(); } catch { /* 结算失败不影响时间推进 */ }
  return true;
}

function advanceClock(ms) {
  putClock(new Date(clockDate().getTime() + ms));
  return stampClock();
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function stampClock() {
  const d = clockDate();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} · ${WEEK_CN[d.getDay()]} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/** 解析「2015-09-02 08:30」「09-02 08:30」「08:30」「+3h」「+90m」「+2d」 */
function parseClockInput(raw) {
  const t = String(raw || '').trim();
  if (!t) return null;
  const rel = t.match(/^\+\s*(\d{1,3})\s*(m|min|h|d|日|小时|分钟)$/i);
  if (rel) {
    const n = Number(rel[1]);
    const unit = rel[2].toLowerCase();
    const ms = /m|分/.test(unit) && unit !== 'd' ? n * 60000 : unit === 'h' || unit === '小时' ? n * 3600000 : n * 86400000;
    return new Date(clockDate().getTime() + ms);
  }
  const full = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T·]+(\d{1,2}):(\d{2}))?$/);
  if (full) {
    return new Date(Number(full[1]), Number(full[2]) - 1, Number(full[3]), Number(full[4] ?? 7), Number(full[5] ?? 0));
  }
  const md = t.match(/^(\d{1,2})-(\d{1,2})(?:\s+(\d{1,2}):(\d{2}))?$/);
  if (md) {
    const y = ensureClock().y;
    return new Date(y, Number(md[1]) - 1, Number(md[2]), Number(md[3] ?? 7), Number(md[4] ?? 0));
  }
  const hm = t.match(/^(\d{1,2}):(\d{2})$/);
  if (hm) {
    const d = clockDate();
    d.setHours(Number(hm[1]), Number(hm[2]), 0, 0);
    return d;
  }
  return null;
}

function nextOccurrence(ev, base) {
  let at = new Date(base.getFullYear(), ev.m - 1, ev.d, ev.hh, 0, 0, 0);
  if (at.getTime() <= base.getTime()) at = new Date(base.getFullYear() + 1, ev.m - 1, ev.d, ev.hh, 0, 0, 0);
  return at;
}

function upcomingEvents() {
  const base = clockDate();
  return CALENDAR
    .map((ev) => {
      const at = nextOccurrence(ev, base);
      const days = Math.ceil((at.getTime() - base.getTime()) / 86400000);
      return { ...ev, at, days, sameYear: at.getFullYear() === base.getFullYear() };
    })
    .sort((a, b) => a.at - b.at);
}

function renderAgenda() {
  const box = $('#agenda');
  const block = $('#agendaBlock');
  if (!box) return;
  const academy = systemOf(state.character).key === 'academy';
  if (block) block.hidden = !academy;
  if (!academy) return;
  const rows = upcomingEvents()
    .map((ev) => {
      const cls = ev.days <= 1 ? ' soon' : ev.days <= 7 ? ' near' : '';
      const when = `${ev.m} 月 ${ev.d} 日 ${pad2(ev.hh)}:00`;
      const left = ev.days <= 1 ? '今天' : `还有 ${ev.days} 天`;
      return `<li class="${cls.trim()}" title="${esc(ev.note)}">
        <b>${esc(ev.name)}</b>
        <span>${when}</span>
        <em>${left}${ev.sameYear ? '' : ' · 明年'}</em>
      </li>`;
    })
    .join('');
  box.innerHTML = `<ul>${rows}</ul>`;
}

function renderEventLog() {
  const list = Array.isArray(state.events) ? state.events.slice(-6) : [];
  if (!list.length) return '';
  const rows = list
    .map((e) => `<li><b>${esc(e.turn || '')}</b><span>${esc(e.event || '')}</span><em>${esc(e.result || '')}</em></li>`)
    .join('');
  return `<div class="now-events"><h4>事件表</h4><ul>${rows}</ul></div>`;
}

function applyScene(scene) {
  ensureScene();
  ensureClock();
  const time = String(scene.time || '').trim();
  const place = String(scene.place || '').trim();
  const weather = String(scene.weather || '').trim();
  if (!time && !place && !weather) return;
  const moved = place && place !== state.scene.place;
  if (time) {
    state.scene.time = time;
    syncClockFromStamp(time);
  }
  if (place) state.scene.place = place;
  if (weather) state.scene.weather = weather.slice(0, 30);
  if (moved) state.scene.no = (Number(state.scene.no) || 1) + 1;
  renderNow();
  persistSoon();
}

/** 把叙述里的角标时间对齐到时钟：带日期就以日期为准（但不会倒回一天以上），只有钟点就落在当天 */
/** 老档的 clock 可能停在很早以前：以最后一条带时间戳的叙述为准，只在它更晚时才采纳 */
function reconcileClock() {
  const msgs = state.messages || [];
  let last = '';
  for (let i = msgs.length - 1; i >= 0 && i > msgs.length - 200; i -= 1) {
    const stamp = (msgs[i] && msgs[i].sceneStamp) || '';
    if (stamp) {
      last = stamp;
      break;
    }
  }
  const raw = String(last || (state.scene && state.scene.time) || '');
  const hm = raw.match(/(\d{1,2})\s*:\s*(\d{2})/);
  const full = raw.match(/(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})/);
  if (!hm && !full) return;
  const cur = clockDate();
  const at = new Date(cur.getTime());
  if (full) at.setFullYear(Number(full[1]), Number(full[2]) - 1, Number(full[3]));
  if (hm) at.setHours(Number(hm[1]), Number(hm[2]), 0, 0);
  if (Number.isNaN(at.getTime())) return;
  if (at.getTime() > cur.getTime() + 60000) putClock(at);
}

function syncClockFromStamp(text) {
  const raw = String(text || '');
  const hm = raw.match(/(\d{1,2})\s*:\s*(\d{2})/);
  const full = raw.match(/(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})/);
  const md = !full && raw.match(/(\d{1,2})\s*月\s*(\d{1,2})\s*日/);
  if (!hm && !full && !md) return;
  const cur = clockDate();
  const at = new Date(cur.getTime());
  if (full) {
    at.setFullYear(Number(full[1]), Number(full[2]) - 1, Number(full[3]));
  } else if (md) {
    at.setMonth(Number(md[1]) - 1, Number(md[2]));
  }
  if (hm) at.setHours(Number(hm[1]), Number(hm[2]), 0, 0);
  if (Number.isNaN(at.getTime())) return;
  // 叙述偶尔会写回更早的日期：只允许一天以内的回退，避免日历被拉回去
  if (at.getTime() < cur.getTime() - 86400000) {
    at.setFullYear(cur.getFullYear(), cur.getMonth(), cur.getDate());
  }
  if (at.getTime() !== cur.getTime()) putClock(at);
}

/** @@TIME:+2h@@ / @@TIME:2015-09-02 08:00@@ —— 推进或跳到指定时间 */
function applyTimeAdvance(raw) {
  const at = parseClockInput(raw);
  if (!at) return;
  putClock(at);
  renderNow();
  persistSoon();
}

function editNow(key) {
  const box = $('#nowHud');
  const row = box && box.querySelector(`[data-now="${key}"]`);
  if (!row || row.dataset.editing === '1') return;
  row.dataset.editing = '1';
  const current = key === 'time' ? `${ensureClock().y}-${pad2(state.clock.m)}-${pad2(state.clock.d)} ${pad2(state.clock.hh)}:${pad2(state.clock.mm)}` : state.scene[key] || '';
  row.innerHTML = `<span class="now-icon">${key === 'time' ? '🕒' : key === 'weather' ? '☁' : '📍'}</span>
    <input class="now-input" id="nowInput" spellcheck="false" value="${esc(current)}"
      placeholder="${key === 'time' ? '2015-09-02 08:00 或 +3h' : key === 'weather' ? '例如：阴，海雾未散' : '例如：第一高等学院 · 东校舍三层'}" />`;
  const input = $('#nowInput');
  input.focus();
  input.select();
  const commit = (save) => {
    if (row.dataset.editing !== '1') return;
    row.dataset.editing = '0';
    if (save) {
      if (key === 'time') {
        const at = parseClockInput(input.value);
        if (at) putClock(at);
        else toast('时间格式看不懂：写 2015-09-02 08:00 或 +3h');
      } else {
        state.scene[key] = input.value.trim();
      }
      persistSoon();
    }
    renderNow();
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') commit(true);
    if (e.key === 'Escape') commit(false);
  });
  input.addEventListener('blur', () => commit(true));
}

/** AI 给东西 / 收东西 */
function applyItems(list) {
  const c = state.character;
  if (!list.length) return;
  ensureInventory(c);
  const log = [];
  for (const { name, qty } of list) {
    const exist = c.items.find((x) => x.name === name);
    if (qty > 0) {
      if (exist) exist.qty += qty;
      else c.items.push(makeItem(name, qty, c));
      log.push(`获得 ${name}${qty > 1 ? ` ×${qty}` : ''}`);
    } else {
      const take = Math.abs(qty);
      if (!exist) {
        log.push(`失去 ${name}（行囊里本来没有）`);
        continue;
      }
      exist.qty -= take;
      log.push(`失去 ${name}${take > 1 ? ` ×${take}` : ''}`);
      if (exist.qty <= 0) {
        c.items = c.items.filter((x) => x !== exist);
        for (const slot of Object.keys(c.equipment)) {
          if (c.equipment[slot] === name) c.equipment[slot] = '';
        }
      }
    }
  }
  renderSheet();
  persistSoon();
  pushSystemLine(log.join(' · '));
  toast(log.join(' · '), 2600);
  if (isOpen('#bagModal')) renderBag();
}

/** AI 扣钱 / 给钱 */
function applyMoney(delta) {
  const c = state.character;
  if (!delta) return;
  ensureInventory(c);
  const before = Number(c.money) || 0;
  const next = Math.max(0, before + delta);
  if (next === before) return;
  c.money = next;
  renderSheet();
  persistSoon();
  pushSystemLine(`货币 ${delta > 0 ? '+' : ''}${delta} → ${next.toLocaleString('zh-CN')} ${currencyOf(c)}`);
  if (isOpen('#bagModal')) renderBag();
}

/** AI 教给玩家一门新技能 / 能力 */
function applySkills(list) {
  const c = state.character;
  if (!list.length) return;
  c.skills = c.skills || {};
  c.skillNotes = c.skillNotes || {};
  const log = [];
  for (const { name, value, note } of list) {
    const had = Number(c.skills[name]) || 0;
    if (had >= value) {
      c.skillNotes[name] = note || c.skillNotes[name] || '';
      continue;
    }
    c.skills[name] = value;
    if (note) c.skillNotes[name] = note;
    log.push(had ? `技能 ${name} ${had} → ${value}` : `习得 ${name} ${value}`);
    toast(had ? `${name} 提升到 ${value}` : `习得「${name}」${value}`, 3000);
  }
  if (!log.length) return;
  renderSheet();
  persistSoon();
  pushSystemLine('能力变化 · ' + log.join(' · '), 'gain');
  if (isOpen('#skillModal')) renderSkills();
}

/** 属性成长：训练、觉醒、被蚀力改造都走这里 */
function applyAttrs(list) {
  const c = state.character;
  if (!list.length) return;
  const sysKey = systemOf(c).key;
  const alias = ATTR_ALIASES[sysKey] || ATTR_ALIASES.academy;
  const labels = {};
  (systemOf(c).attrs || []).forEach((a) => {
    labels[a[0]] = a[1];
  });
  const notes = [];
  for (const { raw, delta, reason } of list) {
    const key = alias[raw.toLowerCase()] || alias[raw] || (/^[a-z]{2,4}$/.test(raw.toLowerCase()) ? raw.toLowerCase() : '');
    if (!key || !(key in (c.attrs || {}))) continue;
    const before = Number(c.attrs[key]) || 0;
    const next = clampInt(before + delta, 1, 99);
    if (next === before) continue;
    c.attrs[key] = next;
    const verb = delta > 0 ? '↑' : '↓';
    notes.push(`${labels[key] || key} ${verb} ${before} → ${next}${reason ? `（${reason}）` : ''}`);
  }
  if (!notes.length) return;

  // 属性变了，上限跟着重算，当前值不越界
  const d2 = deriveFor(c);
  const vitals = [];
  c.hpMax = Math.max(1, d2.hp + itemBonus(c).max.hpMax);
  c.mpMax = Math.max(1, d2.mp + itemBonus(c).max.mpMax);
  c.sanMax = Math.max(1, d2.san + itemBonus(c).max.sanMax);
  const clampVital = (key, maxKey) => {
    const before = Number(c[key]) || 0;
    const next = Math.min(before, c[maxKey]);
    if (next !== before) {
      c[key] = next;
      vitals.push({ key, delta: next - before });
    }
  };
  clampVital('hp', 'hpMax');
  clampVital('mp', 'mpMax');
  clampVital('san', 'sanMax');

  renderSheet();
  renderVitals();
  if (vitals.length) flashVitals(vitals);
  persistSoon();
  pushSystemLine('能力成长 · ' + notes.join(' · '), 'gain');
  toast(notes.join(' · '), 3200);
  if (isOpen('#profileModal')) renderProfile();
}

function isOpen(sel) {
  const el = $(sel);
  return Boolean(el && !el.hidden);
}

/* ------------------------------------------------------------ 事件表 / 经验 */

function applyEvents(list) {
  if (!list.length) return;
  if (!Array.isArray(state.events)) state.events = [];
  for (const ev of list) {
    const dup = state.events.some((e) => e.turn === ev.turn && e.event === ev.event);
    if (!dup) state.events.push(ev);
  }
  if (state.events.length > 60) state.events = state.events.slice(-60);
  renderNow();
  persistSoon();
}

function ensureTally() {
  if (!state.tally || typeof state.tally !== 'object') state.tally = { exp: 0, checks: {}, rounds: 0 };
  state.tally.exp = Number(state.tally.exp) || 0;
  state.tally.rounds = Number(state.tally.rounds) || 0;
  if (!state.tally.checks || typeof state.tally.checks !== 'object') state.tally.checks = {};
  return state.tally;
}

/* 行动与检定先记账，攒够一次再结算：免得每回合刷一条系统消息 */
function accrueExp(amount, kind) {
  const t = ensureTally();
  t.exp += amount;
  if (kind === 'action') t.rounds += 1;
  if (t.exp >= 16) flushGrowth();
}

function accrueCheck(skill, ok) {
  const t = ensureTally();
  t.checks[skill] = (Number(t.checks[skill]) || 0) + 1;
  t.exp += ok ? 6 : 3;
  if (t.exp >= 16) flushGrowth();
  else {
    // 光掷骰不推进剧情时，也要让熟练度有机会兑现
    const done = Object.keys(t.checks).filter((k) => t.checks[k] >= 3);
    if (done.length) flushGrowth();
  }
}

function flushGrowth() {
  const t = ensureTally();
  const total = t.exp;
  const rounds = t.rounds;
  const c = state.character;
  t.exp = 0;
  t.rounds = 0;
  if (total > 0 && c) {
    applyExp({ delta: total, reason: rounds > 1 ? `这 ${rounds} 回合的行动与检定` : '这一次行动与检定' });
  }
  const grown = [];
  Object.keys(t.checks).forEach((key) => {
    const n = Number(t.checks[key]) || 0;
    if (n < 3) return;
    const before = Number(c.skills?.[key]) || 0;
    const next = clampInt(before + 1, 1, 95);
    t.checks[key] = n - 3;
    if (next === before) return;
    c.skills[key] = next;
    grown.push(`${key} ${before} → ${next}`);
  });
  if (grown.length) {
    renderSheet();
    if (isOpen('#profileModal')) renderProfile();
    pushSystemLine(`能力成长 · ${grown.join(' · ')}（这几轮反复用到）`, 'gain');
  }
  persistSoon();
}

/* 技能 → 属性：升级时按「这几轮用得最多的那门」长一点属性 */
const SKILL_ATTR = {
  近战: 'agi', 射击: 'agi', 炼身: 'agi', 闪避: 'agi', 潜行: 'agi',
  索敌: 'per', 洞察: 'per', 追踪: 'per',
  学力: 'int', 电脑: 'int', 机械: 'int', 化学: 'int', 古董学: 'int',
  话术: 'cha', 医疗: 'cha', 心理学: 'cha',
  蚀弹: 'wil', 清蚀: 'wil', 障壁: 'wil', 结界术: 'wil', 蚀纹识读: 'wil',
  体能: 'vit', 驾驶: 'agi', 急救: 'int', 情报: 'int', 战术: 'int',
};

function bumpAttrByUsage() {
  const c = state.character;
  const t = ensureTally();
  const keys = Object.keys(t.checks).sort((a, b) => (t.checks[b] || 0) - (t.checks[a] || 0));
  const skill = keys[0] || '天赋蚀能';
  const attr = SKILL_ATTR[skill] || 'wil';
  if (!c.attrs || !(attr in c.attrs)) return '';
  const before = Number(c.attrs[attr]) || 0;
  const next = clampInt(before + 1, 1, 99);
  if (next === before) return '';
  const label = (systemOf(c).attrs || []).find((a) => a[0] === attr)?.[1] || attr;
  c.attrs[attr] = next;
  return `${label} +1`;
}

function applyExp(exp) {
  const c = state.character;
  if (!c || !exp || !exp.delta) return;
  ensureExpCurve(c);
  c.exp += Math.max(0, Number(exp.delta) || 0);
  const max = RANK_LADDER.length - 1;
  const gained = [];
  let guard = 0;
  while (c.exp >= c.expCap && c.expRankIdx < max && guard < 40) {
    guard += 1;
    c.exp -= c.expCap;
    const before = RANK_LADDER[c.expRankIdx];
    c.expRankIdx += 1;
    const after = RANK_LADDER[c.expRankIdx];
    c.expCap = rankCostOf(c.expRankIdx + 1);
    c.rank2 = after;
    gained.push(`实际评级 ${before} → ${after}`);
  }
  if (c.expRankIdx >= max) {
    c.expCap = rankCostOf(max);
    if (c.exp > c.expCap) c.exp = c.expCap;
  }
  renderSheet();
  renderVitals();
  if (isOpen('#profileModal')) renderProfile();
  if (isOpen('#personModal')) renderPersonDetail(runtime.personName || '');
  const certLine = c.rank ? ` · 认证评级仍是 ${c.rank}` : '';
  pushSystemLine(
    `经验 +${exp.delta}${exp.reason ? `（${exp.reason}）` : ''} · ${expLineOf(c)}${gained.length ? ` · ${gained.join('；')}${certLine}` : ''}`,
    'gain',
  );
  if (gained.length) {
    toast(`实际评级提升：${c.rank2}${c.rank ? `（认证 ${c.rank} 不变）` : ''}`, 3200);
  } else {
    toast(`经验 +${exp.delta}`, 2200);
  }
  persistSoon();
}

function finishAssistant(msg, bubble, finalText) {
  runtime.resumePending = false;
  const raw = finalText ?? msg.content;
  msg.raw = raw;
  msg.streaming = false;

  const { text, check, effects, affections, casts, items, money, skills, attrs, scene, weather, options, battle, events, exp, timeAdvance, npcs } =
    extractDirectives(raw);
  msg.content = text || '（守秘人沉默了一会儿）';
  msg.cast = casts.length ? casts : msg.cast;
  // 模型第一次提到的人就地登记，否则立绘行与好感都没地方落
  (msg.cast || []).forEach((n) => {
    try {
      ensurePersonByName(n);
    } catch {
      /* 忽略 */
    }
  });

  bubble.innerHTML = narrationHTML(msg.content);
  decorateTerms(bubble);
  const wrap = runtime.els.get(msg.id).wrap;

  const oldCast = $('.cast', wrap);
  if (oldCast) oldCast.remove();
  const castRow = castRowNode(msg);
  if (castRow) wrap.appendChild(castRow);

  let checkMsg = null;
  if (check) {
    msg.check = check;
    checkMsg = msg;
    // 检定卡挂在消息下方，靠 renderLog 时才重建，这里直接追加
    const old = $('.check-card', wrap);
    if (old) old.remove();
    const card = checkCardNode(msg);
    wrap.appendChild(card);
    // 这一场已经掷够了、或者又是同一门技能 → 自动结算，不再让玩家点
    if (shouldAutoCheck(msg)) {
      setTimeout(() => autoResolveCheck(msg, card), 240);
      checkMsg = null;
    }
  }
  const problems = [];
  const step = (label, fn) => {
    try {
      fn();
    } catch (err) {
      problems.push(`${label}（${err?.message || err}）`);
      console.error('[trpg directives]', label, err);
    }
  };
  if (effects.length) step('数值', () => applyEffects(effects));
  step('好感', () => (affections.length ? applyAffections(affections) : autoAffection(msg)));
  if (items.length) step('物品', () => applyItems(items));
  if (money) step('钱', () => applyMoney(money));
  if (skills.length) step('技能', () => applySkills(skills));
  if (attrs.length) step('属性', () => applyAttrs(attrs));
  if (events.length) step('事件', () => applyEvents(events));
  if (exp) step('经验', () => applyExp(exp));
  if (timeAdvance) step('时间', () => applyTimeAdvance(timeAdvance));
  if (weather) step('天气', () => applyScene({ weather }));
  if (scene) {
    step('场景', () => {
      applyScene(scene);
      msg.sceneNo = state.scene.no;
      msg.scenePlace = state.scene.place;
      msg.sceneStamp = cnDateOf(state.clock);
    });
  }
  if (options.length) step('选项', () => renderOptions(options));
  if (battle) {
    step('战斗', () => {
      queueBattleInvite(msg, battle);
      const oldInvite = $('.battle-invite', wrap);
      if (oldInvite) oldInvite.remove();
      const invite = battleInviteNode(msg);
      if (invite) wrap.appendChild(invite);
    });
  }
  if (npcs && npcs.length) step('NPC 事件', () => triggerNpcEvent(npcs[0].name, npcs[0].kind));
  if (problems.length) {
    try {
      pushSystemLine(`这一条里有几步没结算成功：${problems.join('；')}。其余照常生效，可以再推一次。`, 'loss');
    } catch {
      /* ignore */
    }
  }

  persistSoon();
  scrollBottom();
  renderChapter();
  if (checkMsg) toast(`守秘人要求一次${check.skill}检定`, 2600);
  if (battle && msg.battleEnemies?.length) {
    toast(`前面的路被「${enemyLabel(msg.battleEnemies)}」挡住了`, 3000);
  }
  setTimeout(() => { try { maybeNpcEvent(); } catch { /* ignore */ } }, 900);
  setTimeout(() => { try { maybeBigDay(); } catch { /* ignore */ } }, 1200);
  setTimeout(() => { try { maybeMemorize(); } catch { /* ignore */ } }, 1600);
}

function extractDirectives(raw) {
  const text = String(raw);
  let check = null;
  const effects = [];
  const affections = [];
  const casts = [];
  const items = [];
  const skills = [];
  const attrs = [];
  let money = 0;

  const checkMatch = text.match(CHECK_RE);
  if (checkMatch) {
    const skill = checkMatch[1].trim();
    const diffRaw = (checkMatch[2] || '').trim();
    const diff = /极难|extreme/i.test(diffRaw) ? '极难' : /困难|hard/i.test(diffRaw) ? '困难' : '常规';
    check = { skill, diff, reason: (checkMatch[3] || '').trim() };
  }

  let m;
  EFFECT_RE.lastIndex = 0;
  while ((m = EFFECT_RE.exec(text)) !== null) {
    const body = m[1] || '';
    for (const piece of body.split(/[;；,，]/)) {
      const kv = piece.split('=');
      if (kv.length !== 2) continue;
      const key = kv[0].trim().toLowerCase();
      const valRaw = kv[1].trim();
      if (!['hp', 'san', 'mp', 'luck', 'cor'].includes(key)) continue;
      const delta = parseDelta(valRaw);
      if (delta !== null) effects.push({ key, delta, raw: valRaw });
    }
  }

  AFFECTION_RE.lastIndex = 0;
  let a;
  while ((a = AFFECTION_RE.exec(text)) !== null) {
    const name = a[1].trim();
    const delta = Number(String(a[2] || '').replace(/[^\-\d]/g, ''));
    if (!name) continue;
    if (!Number.isFinite(delta) || !delta) continue;
    affections.push({ name, delta: Math.max(-20, Math.min(20, delta)), reason: (a[3] || '').trim() });
  }

  CAST_RE.lastIndex = 0;
  let cast;
  while ((cast = CAST_RE.exec(text)) !== null) {
    for (const name of (cast[1] || '').split(/[|｜,，、]/)) {
      const clean = name.trim();
      if (clean && !casts.includes(clean)) casts.push(clean);
    }
  }

  ITEM_RE.lastIndex = 0;
  let it;
  while ((it = ITEM_RE.exec(text)) !== null) {
    const name = (it[1] || '').trim();
    if (!name) continue;
    const qty = clampInt(String(it[2] || '1').replace(/[^\-\d]/g, '') || 1, -20, 20);
    items.push({ name, qty: qty || 1, note: (it[3] || '').trim() });
  }

  MONEY_RE.lastIndex = 0;
  let mo;
  while ((mo = MONEY_RE.exec(text)) !== null) {
    const n = Number(String(mo[1] || '').replace(/[^\-\d]/g, ''));
    if (Number.isFinite(n) && n) money += Math.trunc(n);
  }

  SKILL_RE.lastIndex = 0;
  let sk;
  while ((sk = SKILL_RE.exec(text)) !== null) {
    const name = (sk[1] || '').trim();
    if (!name || name.length > 12) continue;
    const value = clampInt(String(sk[2] || '').replace(/[^\-\d]/g, ''), 1, 99);
    skills.push({ name, value: value || 50, note: (sk[3] || '').trim() });
  }

  ATTR_RE.lastIndex = 0;
  let at;
  while ((at = ATTR_RE.exec(text)) !== null) {
    const rawKey = (at[1] || '').trim();
    const delta = Number(String(at[2] || '').replace(/[^\-\d]/g, ''));
    if (!rawKey || !Number.isFinite(delta) || !delta) continue;
    attrs.push({ raw: rawKey, delta: Math.max(-5, Math.min(5, delta)), reason: (at[3] || '').trim() });
  }

  SCENE_RE.lastIndex = 0;
  const sceneMatch = SCENE_RE.exec(text);
  let scene = sceneMatch
    ? { time: (sceneMatch[1] || '').trim(), place: (sceneMatch[2] || '').trim() }
    : null;
  // 天气：@@WEATHER:晴，海风渐强@@
  const weatherMatch = text.match(WEATHER_RE);
  const weather = weatherMatch ? (weatherMatch[1] || '').trim() : '';
  // 选项：@@OPTIONS:甲|乙|丙@@
  const optionsMatch = text.match(OPTIONS_RE);
  const options = optionsMatch
    ? optionsMatch[1].split('|').map((s) => s.trim()).filter((s) => s && s.length <= 60).slice(0, 5)
    : [];
  // 角标【时间：… | 地点：…】是给玩家看的，同时是程序更新「此刻」的依据
  const stamp = text.match(/【\s*时间\s*[:：]\s*([^|】]*)\|\s*地点\s*[:：]\s*([^】]*)】/);
  if (stamp) {
    const time = (stamp[1] || '').trim();
    const place = (stamp[2] || '').trim();
    if (time || place) scene = { time, place };
  }

  // 时间推进：@@TIME:+2h@@ / @@TIME:2015-09-02 08:00@@
  TIME_RE.lastIndex = 0;
  const timeMatch = TIME_RE.exec(text);
  const timeAdvance = timeMatch ? (timeMatch[1] || '').trim() : '';

  // 事件表：「第N回合｜事件｜结果」，收进面板，不塞进正文
  const events = [];
  const EVENT_RE = /^\s*【?\s*第\s*(\d{1,4})\s*回合\s*[｜|]\s*([^｜|］】]+?)\s*[｜|]\s*([^］】]+?)\s*】?\s*$/gm;
  let evm;
  while ((evm = EVENT_RE.exec(text)) !== null) {
    events.push({ turn: `第${evm[1]}回合`, event: evm[2].trim(), result: evm[3].trim() });
  }

  // 经验
  const expMatch = text.match(/@@EXP\s*[:：]\s*([+\-]?\d{1,4})\s*(?:\|([^@\n]*))?@@/);
  const exp = expMatch
    ? { delta: Math.max(0, Math.min(200, Number(expMatch[1]) || 0)), reason: (expMatch[2] || '').trim() }
    : null;

  BATTLE_RE.lastIndex = 0;
  const battleMatch = BATTLE_RE.exec(text);
  const battle = battleMatch ? (battleMatch[1] || '').trim() : '';

  // 主动找你的小事件：@@NPC:角色名|wait@@
  const npcs = [];
  NPC_RE.lastIndex = 0;
  let nm;
  while ((nm = NPC_RE.exec(text)) !== null) {
    const name = (nm[1] || '').trim();
    const kind = (nm[2] || '').trim();
    if (name && name.length <= 12) npcs.push({ name, kind: kind || 'wait' });
  }

  const clean = text
    .replace(/@@CHECK[^@]*@@/g, '')
    .replace(/@@EFFECT[^@]*@@/g, '')
    .replace(/@@AFFECTION[^@]*@@/g, '')
    .replace(/@@CAST[^@]*@@/g, '')
    .replace(/@@ITEM[^@]*@@/g, '')
    .replace(/@@MONEY[^@]*@@/g, '')
    .replace(/@@SKILL[^@]*@@/g, '')
    .replace(/@@ATTR[^@]*@@/g, '')
    .replace(/@@TIME[^@]*@@/g, '')
    .replace(/@@EXP[^@]*@@/g, '')
    .replace(/@@SCENE[^@]*@@/g, '')
    .replace(/@@BATTLE[^@]*@@/g, '')
    .replace(/@@[A-Z]+[^@]*@@/g, '')
    .replace(/^\s*第\s*\d{1,4}\s*回合\s*[｜|].*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { text: clean, check, effects, affections, casts, items, money, skills, attrs, scene, weather, options, battle, events, exp, timeAdvance, npcs };
}

function parseDelta(text) {
  const t = String(text).trim();
  const m = t.match(/^([+-]?)\s*(\d{1,2})d(\d{1,3})$/i);
  if (m) {
    const sign = m[1] === '-' ? -1 : 1;
    const count = clampInt(m[2], 1, 10);
    const sides = clampInt(m[3], 2, 100);
    let sum = 0;
    for (let i = 0; i < count; i += 1) sum += d(sides);
    return sign * sum;
  }
  const n = Number(t);
  return Number.isFinite(n) ? Math.round(n) : null;
}

function applyEffects(effects) {
  const c = state.character;
  const applied = [];
  const changes = [];
  for (const { key, delta } of effects) {
    const cap = key === 'cor' ? 100 : key === 'luck' ? 99 : maxOf(c, key);
    const before = Number(c[key]) || 0;
    let next = Math.max(0, Math.min(cap, before + delta));
    if (next === before) continue;
    c[key] = next;
    changes.push({ key, delta: next - before });
    applied.push(`${labelOf(key)} ${next > before ? '↑' : '↓'} ${before} → ${next}`);
  }
  if (!applied.length) return;
  renderSheet();
  updateVitalsFromState();
  flashVitals(changes);
  persistSoon();
  appendMessage({
    id: uid(),
    role: 'system',
    content: '状态变化 · ' + applied.join(' · '),
    ts: Date.now(),
    meta: { system: true, tone: changes.some((x) => x.delta > 0) ? 'gain' : 'loss' },
  });
}

/** AI 给人物好感度打分时更新人物卡 */
/* 模型没给 @@AFFECTION@@ 时的兜底：按你这句话让对方舒不舒服，±5 / +2 */
const WARM_WORDS = ['谢谢', '多谢', '抱歉', '对不起', '辛苦', '请教', '请问', '拜托', '麻烦你', '帮个忙', '一起', '相信', '陪', '关心', '担心', '夸', '厉害', '拜托了'];
const COLD_WORDS = ['滚', '闭嘴', '蠢', '垃圾', '废物', '去死', '威胁', '命令你', '呵斥', '羞辱', '骂', '嘲笑', '砍死', '杀了你', '打你', '别烦我', '少管'];
const WARM_REASON = ['你没让对方难堪，火气降下去了', '你把话说得很客气，对方脸色缓了', '你先递了台阶，气氛松了'];

function affectionPolarity(text) {
  const said = String(text || '');
  const cold = COLD_WORDS.some((w) => said.includes(w));
  const warm = WARM_WORDS.some((w) => said.includes(w));
  if (cold && !warm) return { delta: -5, reason: '你这句话让对方不舒服了' };
  if (warm && !cold) return { delta: 5, reason: WARM_REASON[Math.floor(Math.random() * WARM_REASON.length)] };
  return { delta: 2, reason: '你主动和对方搭了话' };
}

function autoAffection(msg) {
  const c = state.character;
  if (!c) return;
  let names = castNamesFor(msg);
  const at = state.messages.indexOf(msg);
  const end = at < 0 ? state.messages.length : at;
  // 这一拍没有登记人物出场时，退回最近四拍里出现过的人（否则很多回合整局都不涨）
  if (!names.length) {
    const pool = state.messages.slice(Math.max(0, end - 4), end);
    for (let i = pool.length - 1; i >= 0; i -= 1) {
      const prev = castNamesFor(pool[i]);
      if (prev.length) {
        names = prev;
        break;
      }
    }
  }
  if (!names.length) return;
  const said = (state.messages.slice(0, end).filter((m) => m.role === 'user').pop()?.content) || '';
  const { delta, reason } = affectionPolarity(said);
  // 玩家点名的人优先；没点名就记在这一拍里最先出场的那个人头上
  const named = names.filter((n) => n && said.includes(n)).slice(0, 2);
  const acted = countsAsInteraction(said);
  if (!named.length && !acted) return; // 只是走动、张望、自顾自说话，不给人涨好感
  const targets = named.length ? named : names.slice(0, 1);
  if (!targets.length) return;
  // 没点名（只是有来有回）时涨幅降一档：好话 +4 / 难听 −4 / 中性 +1
  const step = named.length ? delta : delta > 0 ? Math.max(2, delta - 1) : delta < 0 ? Math.min(-2, delta + 1) : 1;
  applyAffections(
    targets.map((n) => ({
      name: n,
      delta: step,
      reason: named.length ? reason : '这一段里你和对方有来有回',
    })),
  );
}

/** 玩家这句话里有没有「对着某人的具体动作」——决定该不该结算好感 */
function countsAsInteraction(text) {
  const s = String(text || '');
  if (s.replace(/\s+/g, '').length < 4) return false;
  return /帮|递|接|扶|挡|拉|推开|退|靠|并肩|点头|鞠躬|道谢|谢了|道歉|安慰|解释|回答|问|告诉|笑|看|盯|走近|跟上|陪|拍|握手|挥手|探头|敲|坐下|站到|跟|守|扶住|拉住/.test(
    s,
  );
}

function applyAffections(list) {
  const chars = state.characters || [];
  const notes = [];
  const tierMoves = [];
  for (const { name, delta, reason } of list) {
    const hit =
      chars.find((c) => c.name === name) ||
      chars.find((c) => c.name && (c.name.includes(name) || name.includes(c.name))) ||
      ensurePersonByName(name);
    if (!hit) continue;
    const before = Number(hit.affinity) || 0;
    const sens = affinitySensitivity(hit);
    const mood = moodOf(hit);
    const rawStep = Math.max(-10, Math.min(10, Number(delta) || 0));
    const floor = rawStep >= 4 ? 2 : 1;   // 明显的好意至少 +2，别被敏感度磨成 1
    let step = rawStep > 0
      ? Math.max(floor, Math.round(rawStep * sens.mult * mood.mult))
      : -Math.max(1, Math.round(-rawStep * (2 - sens.mult) / Math.max(0.6, mood.mult)));
    step = Math.max(-10, Math.min(10, step));
    const next = Math.max(0, Math.min(100, before + step));
    if (next === before) continue;
    hit.affinity = next;
    attachReaction(hit.name, step > 0);
    let moodNote = '';
    if (step >= 5) {
      setMood(hit, 'cheerful', 2);
      moodNote = '（心情转为心情不错）';
    } else if (step <= -5) {
      setMood(hit, 'upset', 3);
      moodNote = '（心情转为不痛快）';
    }
    const arrow = step > 0 ? '↑' : '↓';
    const crossed = affinityLabel(before) !== affinityLabel(next) ? ` · 关系变为「${affinityLabel(next)}」` : '';
    const sensTag = step !== rawStep ? `（${sens.name}，${rawStep > 0 ? '+' : ''}${rawStep} → ${step > 0 ? '+' : ''}${step}）` : '';
    notes.push(`${hit.name} 好感 ${arrow} ${before} → ${next}（${affinityLabel(next)}）${sensTag}${reason ? `｜${reason}` : ''}${crossed}${moodNote}`);
    if (crossed) tierMoves.push(`${hit.name} 对你「${affinityLabel(next)}」了（${before} → ${next}）`);
  }
  if (!notes.length) return;
  persistSoon();
  if (!$('#peopleModal').hidden) renderPeople();
  if (isOpen('#personModal')) { /* 详情页会自己重绘 */ }
  appendMessage({
    id: uid(),
    role: 'system',
    content: '好感变化 · ' + notes.join(' · '),
    ts: Date.now(),
    meta: { system: true, tone: notes.some((n) => n.includes('↑')) ? 'gain' : 'loss' },
  });
  toast(notes.join(' · '), 3200);
  if (tierMoves.length) {
    setTimeout(() => toast(`关系变化 · ${tierMoves.join(' · ')}`, 5200, 'tier'), 400);
  }
  renderLog();
  try { maybeNpcEvent(); } catch { /* 事件失败不影响结算 */ }
  try { maybeBigDay(); } catch { /* 同上 */ }
}

function labelOf(key) {
  return systemOf(state.character).effectLabels[key] || key;
}

/* ------------------------------------------------------------ 演示模式 */

const DEMO_BEATS = [
  `空气里有股湿透的木头味。你听见自己的脚步在空间里被放大了一点点——比应有的回响长半拍，像是还有一个人跟在你身后走。\n\n转过身，什么都没有。只有墙壁上一片洇开的水渍，形状有点像侧过脸的人。`,
  `光线在这里不太对。你伸手去摸开关，指尖刚碰到，灯自己亮了——昏黄，闪了两下，稳住。\n\n照亮的东西让你停顿了一瞬：一排椅子摆得整整齐齐，全朝着同一个方向，空着。`,
  `远处传来很轻的声音，像是有人在数数，数到七就重新开始。\n\n你屏住呼吸。声音停了。然后是极轻的一声笑，从你右侧不到三米的地方。`,
  `你注意到地上一份被踩过的纸。弯腰捡起来，纸很脆，墨迹洇开了大半，只剩几行能认。\n\n「……不要再往尽头走。它会记住你的名字。」`,
  `有什么东西从你视野边缘滑过去。不是影子——影子不会绕开障碍物。\n\n它停在拐角处，像是在等你决定要不要跟上去。`,
];

const DEMO_CHECKS = [
  { skill: '侦查', diff: '常规', reason: '看清雾气里那个轮廓到底是不是人' },
  { skill: '聆听', diff: '常规', reason: '分辨那串数数声究竟来自哪个方向' },
  { skill: '心理学', diff: '困难', reason: '判断对方的笑容里有多少是装出来的' },
];

const DEMO_ACADEMY_BEATS = [
  `放学铃响过第二遍，教室里的人声才慢慢散开。前排的男生转过身，用半生不熟的招呼问你「华夏那边，冬天真的会下雪吗」，后面立刻有人笑着拆台。\n\n班长把一叠社团招新表拍在你桌上，纸角还带着打印机的温度：战术研习部、结界的调律部、还有一张被咖啡泼过的料理部。「今天必须交，」他指指最上面那张，「濑名校长亲自过目的，你这种交换生最好别空着。」\n\n你在战术研习部那一栏写下名字。旁边的女生凑过来看，低声提醒你：填了就要去，今天放学后一号训练场，测相位稳定度，迟到的人会被记进档案。她把表格抽走，替你交到了讲台。\n\n窗外的结界塔正对着夕阳反光，一格一格亮起来。走廊尽头传来哨声，那是训练场开始集合的意思。`,
  `一号训练场的灯是白的，照得人影子很干净。教官吹哨，绕场三圈热身，跑道边站着几个已经跑完的高年级生，靠在栏杆上聊天。\n\n第三圈末尾你听见自己的呼吸开始乱，但没停。冲线时教官抬了抬下巴，示意你把手按在测相仪上：「跑完过来，测一下你的相位稳定度。」\n\n仪器凉得刺手。指针晃了两下，停在偏低的那一档。教官皱眉看了两秒，还是在你名字后面写了「可」，把表夹回腋下：「数值不高，胆子不小。明天这个点还来。」\n\n他转身要走，跑道边的灯忽然一起暗了半格——不是跳闸，是全场的灯都往同一个方向偏了一下。`,
  `结界塔的警笛换成短促的三连音。三连音的意思是「闭合期」。\n\n跑道边的高年级生一下子全都直起腰，刚才还在起哄的几个人已经摸上了自己的兵器。教官没回头，只把哨子咬在嘴里，抬手做了个「集合」的手势。\n\n执行部第四队的车停在训练场门口，车门开着，人已经下来了。千山叶子走在最前面，制服下摆被风吹得贴住腿，她抬眼看了一圈场地，视线在你身上停了一下。\n\n「华夏来的那个？」她把一柄短刀抛给你，动作干脆得像早就演练过，「跟着我，别掉队。」她没多说一句废话，转身就往校门方向走，「第一次进蚀域的人最容易被吓住——不是被怪物吓住，是被自己突然变强吓住。」\n\n队伍开始移动。你只有几秒钟决定：跟上，还是先去找教官确认。`,
  `你跟上去了。车载着你穿过三道结界门，停在一号训练场边线以外的一片空地上——柏油像被谁按住往下陷了一小块，缝隙里渗出细白的丝。\n\n千山叶子先下车，把刀横在身前，回头用眼睛示意你站在她左后方半步的位置。「站这儿。我出刀的时候你别退，退了会挡我第二刀。」她说话时没看你，只看那片白丝。\n\n你照她说的站位，把重心压低。风停了，铁丝网上的广告布一动不动，只有那一片白色往上升，慢慢拧成一个人形。\n\n「它怕清蚀，也怕疼。」她的声音很稳，「你要么算，要么砍，别站在那儿当观众。」`,
  `白丝拧成的人形抬起手，空气被推得往后退了半步，你的袖口先被掀起来。\n\n千山叶子已经动了——刀光贴着地面斜切过去，把那条伸出来的手臂削断半截，断口冒出的不是血，是一层灰白的絮。她没有回头，只丢下一句：「它还有两只小的，在左边。」\n\n左边柏油鼓起来两个小包，撑破之后爬出两只巴掌大的纸色东西，动作比母体快得多。你的短刀还在手里，刀柄有点滑。\n\n这一下没人能替你决定：先帮千山叶子压住母体，还是转身清掉那两只小的。`,
];

const DEMO_ACADEMY_CHECKS = [
  { skill: '洞察', diff: '常规', reason: '看出这张招新表背后有人替你打过招呼' },
  { skill: '体能', diff: '常规', reason: '三圈跑完还能稳住呼吸去测相位' },
  { skill: '索敌', diff: '常规', reason: '判断那片白丝到底是从哪儿冒出来的' },
];

async function demoReply(msg, bubble) {
  const academy = systemOf(state.character).key === 'academy';
  const beats = academy ? DEMO_ACADEMY_BEATS : DEMO_BEATS;
  const checks = academy ? DEMO_ACADEMY_CHECKS : DEMO_CHECKS;

  // 战斗结束后的「接着讲」：演示模式也接得上，别跳回开学第一天
  const lastUser = [...state.messages].reverse().find((m) => m.role === 'user');
  if (lastUser?.meta?.silent || lastUser?.meta?.battleNudge) {
    const outcome = runtime.lastBattleResult || 'win';
    const body =
      outcome === 'lose'
        ? '你再睁眼时躺在一间铺着白床单的屋子里，窗帘拉得严，空气里有消毒水味。\n\n有人坐在床边翻一本笔记，听见你动，抬头说：「醒了就别急着起，肋骨裂了两根。」'
        : outcome === 'retreat'
          ? '你们退到楼梯间，门在身后合上，走廊里的动静隔了一层。\n\n有人靠着墙滑坐下来，喘得很重；另一个人把耳朵贴在门上听了一会儿，摇了摇头。'
          : '战斗结束之后，走廊安静得有点过分。地上那滩东西慢慢退成一层灰，风一吹就散。\n\n有人蹲下去翻检剩下的痕迹，另一个人问你：「还站得住吗？」';
    const stamp = academy && state.scene?.time
      ? `\n\n【时间：${state.scene.time} | 地点：${state.scene.place || ''}】`
      : '';
    const text = body + stamp + (academy ? '\n\n@@EXP:14|打完之后还得往前走@@' : '\n\n@@EXP:14|打完之后还得往前走@@');
    runtime.lastBattleResult = null;
    let i = 0;
    while (i < text.length) {
      bubble.textContent += text.slice(i, (i += 2));
      $('#log').scrollTop = $('#log').scrollHeight;
      await new Promise((r) => setTimeout(r, 12));
    }
    msg.content = text;
    return text;
  }

  const turn = runtime.demoStep++;
  const beat = beats[turn % beats.length];
  let text = beat;

  // 演示模式也照 GM 协议走：角标 + 事件表 + 经验 + 时钟
  const stamps = [
    '【时间：2015-09-01 07:40 | 地点：刻乃滨第一高等学院 · 一号教学楼 · 一年三班教室】',
    '【时间：2015-09-01 15:30 | 地点：刻乃滨第一高等学院 · 一号训练场】',
    '【时间：2015-09-01 16:05 | 地点：刻乃滨第一高等学院 · 一号训练场 · 跑道边】',
    '【时间：2015-09-01 16:20 | 地点：刻乃滨第一高等学院 · 一号训练场 · 场门】',
    '【时间：2015-09-01 16:40 | 地点：刻乃滨第一高等学院 · 一号训练场 · 边线】',
    '【时间：2015-09-01 16:55 | 地点：刻乃滨第一高等学院 · 一号训练场 · 边线】',
  ];
  if (academy && turn < stamps.length) {
    const advances = ['+40m', '+470m', '+35m', '+15m', '+20m', '+15m'];
    text += `\n\n@@TIME:${advances[turn]}@@`;
    text += `\n\n${stamps[turn]}`;
  }
  if (academy) {
    const weather = ['晴，海面有薄雾', '晴，风从操场那头吹过来', '阴，柏油上有潮气', '阴，风里有铁锈味', '多云，远处有雷声', '小雨，地面刚湿'];
    const opts = [
      '先问清楚教室的位置和开学第一天的流程|把地图折好，直接往操场那群人走|站在告示板前把通知从头看一遍',
      '照教官说的，把重心压低站稳|先看那个高年级生的脚怎么动|问千山叶子刚才那一刀是什么',
      '盯着那片白丝的边缘，别让它靠到身上|把短刀横到身前，护住咽喉|退半步，先数清楚它有几只脚',
      '绕到它侧后，朝黏膜的连接处砍下去|把蚀力灌进刀身，正面压过去|喊千山叶子注意它的第二下',
      '先按住伤口，别让血把袖子浸透|把剩下的净银弹推上膛|看清它退回去的那个方向',
      '跟着千山叶子往二号馆走|先在走廊里把学生证的磁条擦干净|问她三年前那件事到底查到哪一步',
    ];
    text += `\n\n@@WEATHER:${weather[turn % weather.length]}@@`;
    text += `\n\n@@OPTIONS:${opts[turn % opts.length]}@@`;
  }

  if (turn === 0) {
    // 第一步就先让玩家看见数值真的会动
    text += academy ? '\n\n@@EFFECT:mp=-2@@' : '\n\n@@EFFECT:san=-1@@';
    if (academy) {
      text += '\n\n@@EXP:8|第一天到校，把整栋教学楼走了一遍@@\n\n第1回合｜开学第一天｜班长把社团招新表拍在桌上，执行部的车还没开进训练场';
    }
  }
  if (turn === 1 || turn === 4) {
    const ck = checks[turn % checks.length];
    text += `\n\n@@CHECK:${ck.skill}|${ck.diff}|${ck.reason}@@`;
    if (academy) {
      text += `\n\n第${turn + 1}回合｜训练与异动｜${turn === 1 ? '教官要求测相位稳定度' : '边线外的柏油开始下陷'}`;
    }
  }
  if (turn === 2) {
    if (academy) {
      text += '\n\n执行部的车停在训练场门口，千山叶子从副驾驶下来，顺手把车顶的警灯按灭。\n\n@@CAST:千山叶子@@\n\n@@EFFECT:mp=-2@@\n\n@@ITEM:净银弹|3|一盒能擦掉蚀纹的银色弹头，执行部队员随身带的那种@@\n\n@@MONEY:-1200@@\n\n@@AFFECTION:千山叶子|+5|警报响的时候你第一个跑到集合点@@\n\n@@EXP:12|在闭合期里没有掉队@@\n\n第3回合｜执行部四队到场｜千山叶子点名让陆空跟队';
    } else {
      text += '\n\n@@SCENE:|走廊深处@@\n\n@@EFFECT:hp=-1d3@@\n\n@@ITEM:急救包|1|一个帆布小包，够止一次血@@\n\n@@MONEY:-3@@';
    }
  }
  if (turn === 3) {
    text += academy
      ? '\n\n你把「闭合期」那套节奏在心里跟了两遍，忽然摸到了它的走法。\n\n@@SKILL:蚀纹识读|45|能从蚀纹的走向读出蚀域下一步要改哪里@@\n\n@@ATTR:感知|+1|连续几次预判都抢在蚀域改写之前@@\n\n@@EFFECT:hp=-1d3@@\n\n@@EXP:15|第一次在闭合期里主动配合队伍@@\n\n第4回合｜并肩｜千山叶子把短刀抛给陆空，两人第一次配合站位'
      : '\n\n你照着纸上的残句，试着用另一种方式默念了一遍。\n\n@@SKILL:民俗学|40|能看懂旧仪式里的禁忌与被涂掉的那一段@@\n\n@@ATTR:意志|+1|盯着那张纸看了太久，居然没手抖@@\n\n@@SCENE:次日 · 凌晨 01:20|@@\n\n@@EFFECT:san=-1d4@@';
  }
  if (turn === 5) {
    // 第三步之后把玩家推进战斗，验证战斗界面的入口
    text += academy
      ? '\n\n边线上的白丝拧成一个人形，抬手的瞬间空气被推得往后退了半步。\n\n@@BATTLE:membrane|1,paper-leech|2@@\n\n第6回合｜蚀兽现身｜黏膜人形带两只纸蛭，战斗开始'
      : '\n\n地板下传来细碎的爬行声，几乎和你的心跳重叠。\n\n@@BATTLE:paper-leech|2@@';
  }

  // 逐字打字效果
  const chars = Array.from(text);
  for (let i = 0; i < chars.length; i += 2) {
    bubble.textContent = chars.slice(0, i + 2).join('');
    if (i % 12 === 0) scrollBottom();
    await new Promise((r) => setTimeout(r, 14));
  }
  bubble.textContent = text;
  msg.content = text;
  scrollBottom();
}

/* ------------------------------------------------------------ 交互 */

async function sendAction(text) {
  const value = String(text || '').trim();
  if (!value) return;
  if (runtime.streaming || runtime.busy) {
    toast('守秘人正在叙述…');
    return;
  }
  if (state.messages.some((m) => m.check && !m.check.resolved)) {
    // 有没掷的检定也不挡你说话：进 requestKeeper 时会先把它自动掷掉
    const pendingCheck = state.messages.find((m) => m.check && !m.check.resolved);
    if (pendingCheck) autoResolveCheck(pendingCheck);
  }
  appendMessage({ id: uid(), role: 'user', content: value, ts: Date.now() });
  $('#input').value = '';
  autoGrow();
  renderOptions([]);
  accrueExp(4, 'action');
  await requestKeeper();
}

function autoGrow() {
  const el = $('#input');
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 180) + 'px';
}

function manualRoll(expr) {
  const m = String(expr).match(/^(\d{1,2})d(\d{1,3})$/i);
  if (!m) {
    toast('骰子表达式不合法');
    return null;
  }
  const count = clampInt(m[1], 1, 20);
  const sides = clampInt(m[2], 2, 1000);
  const faces = Array.from({ length: count }, () => d(sides));
  const value = faces.reduce((a, b) => a + b, 0);
  pushDice(`${count}d${sides}`, value, count > 1 ? faces.join('+') : '');
  return value;
}

function rollSkill(name) {
  const value = effSkill(state.character, name);
  const roll = d(100);
  const verdict = judge(roll, value, value);
  pushDice(name, roll, `${verdict.level}（目标 ${value}）`);

  const line = `${name} · 1d100 = ${roll} · ${verdict.level}（技能 ${value}）`;
  appendMessage({ id: uid(), role: 'system', content: line, ts: Date.now(), meta: { system: true } });
  const el = runtime.els.get(state.messages[state.messages.length - 1].id);
  if (el) el.bubble.innerHTML = `<span class="${verdict.cls}">${esc(line)}</span>`;
  persistSoon();
}

/* ------------------------------------------------------------ 存档 */

async function refreshSaves() {
  const grid = $('#saveGrid');
  if (grid) grid.innerHTML = '<p class="empty muted">读取中…</p>';
  try {
    const res = await fetch('/api/saves');
    const info = await res.json();
    runtime.saves = info.saves || [];
    renderSaves();
  } catch (err) {
    if (grid) grid.innerHTML = `<p class="empty muted">读取失败：${esc(err.message || err)}</p>`;
  }
}

function fmtFullTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}/${p(date.getMonth() + 1)}/${p(date.getDate())} ${p(date.getHours())}:${p(date.getMinutes())}`;
}

function saveCardHtml(save) {
  const title = save.title || save.moduleTitle || '未命名记录';
  const cover = save.cover
    ? `<img class="save-cover-img" src="${esc(withVer(save.cover))}" alt="" loading="lazy">`
    : `<div class="save-cover-art"><em>${esc((save.moduleTitle || title).slice(0, 1))}</em><span>${esc((save.moduleTitle || title).slice(0, 6))}</span></div>`;
  const avatar = save.characterImage
    ? `<img src="${esc(thumb(save.characterImage, 240))}" alt="">`
    : `<span>${esc((save.characterName || '?').slice(0, 1))}</span>`;
  const isCurrent = save.id && save.id === state.recordId;
  return `<article class="save-card${isCurrent ? ' is-current' : ''}" data-id="${esc(save.id)}">
    <button class="save-cover" data-act="load" type="button" title="继续这一场">
      ${cover}
      <span class="save-badge">剧本</span>
      <span class="save-turns">回合 ${Number(save.turns) || 0}</span>
      <span class="save-avatar">${avatar}</span>
    </button>
    <div class="save-info">
      <b class="save-name" data-role="name">${esc(title)}</b>
      <span class="save-meta">回合 ${Number(save.turns) || 0} · ${esc(fmtFullTime(save.updatedAt))}</span>
      ${save.preview ? `<span class="save-preview" title="${esc(save.preview)}">你说过：${esc(save.preview)}</span>` : ''}
      <span class="save-print">${esc(save.rank2 || save.rank || '')}${Number(save.expCap) ? ` · 经验 ${Number(save.exp) || 0}/${Number(save.expCap)}` : ''}${
        save.topAff ? ` · 最在意 ${esc(save.topAff.name)} ${Number(save.topAff.value) || 0}` : ''
      }${Number(save.sceneNo) ? ` · 第 ${Number(save.sceneNo)} 场` : ''}</span>
      <span class="save-sub">${esc(save.characterName || '')}${isCurrent ? ' · 正在这一场' : ''}</span>
    </div>
    <div class="save-actions">
      <button class="btn primary save-continue" data-act="load" type="button">▶ 继续</button>
      <button class="btn tiny save-more" data-act="more" type="button">更多 ▾</button>
    </div>
    <div class="save-menu" hidden>
      <button type="button" data-act="rename">重命名</button>
      <button type="button" data-act="export">导出 Markdown</button>
      <button type="button" data-act="bundle">导出整包（带立绘）</button>
      <button type="button" data-act="del">删除</button>
    </div>
  </article>`;
}

function renderSaves() {
  const grid = $('#saveGrid');
  if (!grid) return;
  const who = $('#savesWho');
  if (who) who.textContent = state.character?.name || '调查员';
  const saves = runtime.saves || [];
  if (!saves.length) {
    grid.innerHTML = `<div class="save-empty">
      <p>还没有存档。</p>
      <p class="muted small">点右上角「保存当前」把这一场存下来；也可以「导入存档」读别人给的 .json。</p>
    </div>`;
    return;
  }
  grid.innerHTML = saves.map(saveCardHtml).join('');
}

function closeSaveMenus(except) {
  $$('#saveGrid .save-menu').forEach((menu) => {
    if (menu !== except) menu.hidden = true;
  });
}

async function renameSave(id, title) {
  try {
    const cur = await (await fetch(`/api/saves/${encodeURIComponent(id)}`)).json();
    const res = await fetch('/api/saves', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ save: { ...cur, title } }),
    });
    if (!res.ok) throw new Error('写入失败');
    await refreshSaves();
    toast('已重命名');
  } catch (err) {
    toast('重命名失败：' + (err.message || err));
    renderSaves();
  }
}

function beginRenameSave(card, id) {
  const nameEl = card.querySelector('[data-role="name"]');
  if (!nameEl || nameEl.tagName === 'INPUT') return;
  const old = nameEl.textContent;
  const input = document.createElement('input');
  input.className = 'save-rename';
  input.value = old;
  nameEl.replaceWith(input);
  input.focus();
  input.select();
  let done = false;
  const finish = (commit) => {
    if (done) return;
    done = true;
    const next = input.value.trim();
    if (!commit || !next || next === old) {
      renderSaves();
      return;
    }
    renameSave(id, next);
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') finish(true);
    if (e.key === 'Escape') finish(false);
  });
  input.addEventListener('blur', () => finish(true));
}

/* ---- 整包：把立绘一起带走（导出 .trpg.json，换机器/手机导入即可还原） ---- */
function isAssetPath(v) {
  return typeof v === 'string' && /^\/assets\/[\w.-]+$/.test(v);
}

function collectImagePaths(data) {
  const set = new Set();
  const push = (v) => { if (isAssetPath(v)) set.add(v); };
  push(data?.character?.image);
  (data?.characters || []).forEach((p) => push(p?.image));
  (data?.cast || []).forEach((p) => push(p?.image));
  push(data?.cover);
  return [...set];
}

async function srcToDataUrl(src, max = 820, quality = 0.8) {
  const img = await new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => rej(new Error('读不到图'));
    im.src = src;
  });
  const scale = Math.min(1, max / Math.max(img.width || 1, img.height || 1));
  const w = Math.max(1, Math.round((img.width || 1) * scale));
  const h = Math.max(1, Math.round((img.height || 1) * scale));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').drawImage(img, 0, 0, w, h);
  return c.toDataURL('image/jpeg', quality);
}

async function exportSaveBundle(id) {
  try {
    const res = await fetch(`/api/saves/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error('读取失败');
    const save = await res.json();
    const paths = collectImagePaths(save);
    const images = {};
    for (const p of paths) {
      try {
        images[p] = await srcToDataUrl(p);
      } catch {
        /* 图不在了就跳过，不阻断导出 */
      }
    }
    const name = (save.title || save.moduleTitle || '跑团记录').replace(/[\\/:*?"<>|]/g, '_');
    downloadText(
      `${name}.trpg.json`,
      JSON.stringify({ kind: 'trpg-bundle', version: 1, exportedAt: new Date().toISOString(), save, images }, null, 0),
    );
    toast(`已导出整包：${Object.keys(images).length} 张立绘随包走`);
  } catch (err) {
    toast('导出失败：' + (err.message || err));
  }
}

async function importSaveBundle(bundle) {
  const images = bundle.images && typeof bundle.images === 'object' ? bundle.images : {};
  const map = {};
  for (const [oldPath, dataUrl] of Object.entries(images)) {
    try {
      const r = await fetch('/api/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl }),
      });
      const info = await r.json();
      if (r.ok && info.url) map[oldPath] = info.url;
    } catch {
      /* 单张失败不影响其它 */
    }
  }
  const save = JSON.parse(JSON.stringify(bundle.save || {}));
  const remap = (node) => {
    if (Array.isArray(node)) {
      node.forEach(remap);
      return node;
    }
    if (node && typeof node === 'object') {
      Object.keys(node).forEach((k) => {
        const v = node[k];
        if (typeof v === 'string' && map[v]) node[k] = map[v];
        else remap(v);
      });
    }
    return node;
  };
  remap(save);
  delete save.id;
  const res = await fetch('/api/saves', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ save }),
  });
  const info = await res.json();
  if (!res.ok) throw new Error(info.message || '导入失败');
  state.recordId = info.id;
  await refreshSaves();
  toast(`已导入整包：还原 ${Object.keys(map).length} 张立绘`);
}

async function exportSaveFile(id) {
  try {
    const res = await fetch(`/api/saves/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error('读取失败');
    const data = await res.json();
    const name = (data.title || data.moduleTitle || '跑团记录').replace(/[\\/:*?"<>|]/g, '_');
    downloadText(`${name}.md`, markdownOf(data));
    toast('已导出 Markdown');
  } catch (err) {
    toast('导出失败：' + (err.message || err));
  }
}

async function importSaveFile(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    if (data && data.kind === 'trpg-bundle' && data.save) {
      await importSaveBundle(data);
      return;
    }
    if (!data || typeof data !== 'object') throw new Error('不是存档文件');
    delete data.id; // 导入副本，避免覆盖原档
    const res = await fetch('/api/saves', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ save: data }),
    });
    const info = await res.json();
    if (!res.ok) throw new Error(info.message || '导入失败');
    await refreshSaves();
    toast('已导入存档');
  } catch (err) {
    toast('导入失败：' + (err.message || err));
  }
}

function openSaveFilePicker() {
  const input = $('#saveFile');
  input.value = '';
  input.click();
}

function fmtTime(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getMonth() + 1}-${p(date.getDate())} ${p(date.getHours())}:${p(date.getMinutes())}`;
}

async function saveCurrent(silent, asNew = false) {
  const mod = currentScenario();
  const payload = {
    ...state,
    id: asNew ? undefined : state.recordId || undefined,
    messages: stripTransient(state.messages),
    recordId: state.recordId,
    moduleTitle: mod ? mod.title : '',
    cover: mod ? mod.cover || '' : '',
    characterName: state.character.name,
  };
  try {
    const res = await fetch('/api/saves', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ save: payload }),
    });
    const info = await res.json();
    if (!res.ok) throw new Error(info.message || '保存失败');
    state.recordId = info.id;
    persist();
    if (!silent) toast(asNew ? '已另存为新档' : '已保存到当前档');
    return true;
  } catch (err) {
    if (!silent) toast('保存失败：' + (err.message || err));
    return false;
  }
}

async function loadSave(id) {
  try {
    const res = await fetch(`/api/saves/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error('读取失败');
    const data = await res.json();
    applySavePayload(data);
    if (!state.character) state.character = generateCharacter(null, 'coc');
    ensureInventory(state.character);
    persist();
    hideLanding();
    fullRender();
    $('#savesModal').hidden = true;
    toast('已载入存档');
  } catch (err) {
    toast('载入失败：' + (err.message || err));
  }
}

async function deleteSave(id) {
  try {
    await fetch(`/api/saves/${encodeURIComponent(id)}`, { method: 'DELETE' });
    refreshSaves();
    toast('已删除');
  } catch (err) {
    toast('删除失败：' + (err.message || err));
  }
}

/* ------------------------------------------------------------ 新团 / 换模组 */

/* ------------------------------------------------------------ 开新档：先选卡从哪来 */

function openNewGame() {
  const sc = currentScenario();
  const preset = sc ? presetFor(sc) : null;
  const titleEl = $('#ngTitle');
  if (titleEl) titleEl.textContent = sc ? `《${sc.title}》` : '';
  const line = $('#ngPresetLine');
  if (line) {
    line.hidden = !preset;
    const link = $('#ngPresetLink');
    if (link && preset) link.textContent = `用剧本默认角色（${preset.name}）`;
  }
  ['#ngRandomPanel', '#ngCustomPanel', '#ngIpPanel'].forEach((sel) => {
    const el = $(sel);
    if (el) el.hidden = true;
  });
  $('#newGameModal').hidden = false;
}

/** 打开某个开局面板 */
function openNewGameMode(mode) {
  ['#ngRandomPanel', '#ngCustomPanel', '#ngIpPanel'].forEach((sel) => {
    const el = $(sel);
    if (el) el.hidden = sel !== `#ng${mode[0].toUpperCase()}${mode.slice(1)}Panel`;
  });
  if (mode === 'random') rerollRandomCard();
  if (mode === 'custom') {
    // 自定义模式留空，让玩家只写想写的；缺的交给「补全」
    const fields = ['#ngName', '#ngGrade', '#ngSchool', '#ngTalent', '#ngTalentNote', '#ngPersona', '#ngBg', '#ngSkills'];
    const anyFilled = fields.some((sel) => ($(sel)?.value || '').trim());
    if (!anyFilled) {
      fields.forEach((sel) => {
        const el = $(sel);
        if (el) el.value = '';
      });
    }
    runtime.ngFilled = null;
    const box = $('#ngCustomPreview');
    if (box) {
      box.hidden = true;
      box.innerHTML = '';
    }
  }
  if (mode === 'ip') renderIpList();
  const panel = $(`#ng${mode[0].toUpperCase()}${mode.slice(1)}Panel`);
  if (panel) setTimeout(() => panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 40);
}

function rerollRandomCard() {
  runtime.ngCard = randomAcademyCard();
  renderRandomPreview();
}

function renderRandomPreview() {
  const c = runtime.ngCard;
  const box = $('#ngRandomPreview');
  if (!box || !c) return;
  const attrText = Object.entries(c.attrs || {})
    .map(([k, v]) => `${ACADEMY_ATTR_LABEL[k] || k} ${v}`)
    .join(' · ');
  const talentSkills = Object.keys(c.skills || {})
    .filter((n) => n.startsWith(`${c.talent}·`))
    .map((n) => `${n.split('·')[1]} ${c.skills[n]}`)
    .join(' · ');
  box.innerHTML = `
    <b>${esc(c.name)}</b>
    <span>${esc(c.occupation)} · ${esc(c.school)} · 认证 ${esc(c.rank || '—')}｜实际 ${esc(ensureExpCurve(c).rank2 || '—')}</span>
    <span class="np-talent">天赋蚀能「${esc(c.talent)}」${talentSkills ? `　${esc(talentSkills)}` : ''}</span>
    <span class="np-skills">${esc(attrText)}</span>
    <span class="np-skills">性格：${esc(c.persona || '')}</span>
    <span class="np-skills">背景：${esc(c.background || '')}</span>`;
}

function renderIpList() {
  const sel = $('#ngIpPick');
  const box = $('#ngIpList');
  if (!sel || !box) return;
  if (!sel.options.length) {
    Object.entries(IP_POOLS).forEach(([key, p]) => {
      const o = document.createElement('option');
      o.value = key;
      o.textContent = p.label;
      sel.appendChild(o);
    });
  }
  const pool = IP_POOLS[sel.value] || IP_POOLS.naruto;
  box.innerHTML = '';
  pool.abilities.forEach((ab, i) => {
    const btn = document.createElement('button');
    btn.className = 'ng-ip-card';
    btn.dataset.ip = sel.value;
    btn.dataset.idx = String(i);
    btn.innerHTML = `<b>${esc(ab.name)}</b><span>${esc(ab.note)}</span><em>衍生：${esc(ab.branches.map((b) => ab.name + '·' + b[0]).join(' / '))}</em>`;
    box.appendChild(btn);
  });
}

function ipCardFromButton(btn) {
  const ip = btn.dataset.ip;
  const idx = Number(btn.dataset.idx) || 0;
  const nameInput = $('#ngIpName');
  return ipAcademyCard(ip, idx, nameInput ? nameInput.value : '');
}

function readCustomForm() {
  return {
    name: $('#ngName')?.value || '',
    grade: $('#ngGrade')?.value || '',
    school: $('#ngSchool')?.value || '',
    talent: $('#ngTalent')?.value || '',
    talentNote: $('#ngTalentNote')?.value || '',
    persona: $('#ngPersona')?.value || '',
    bg: $('#ngBg')?.value || '',
    focus: $('#ngFocus')?.value || '均衡',
    skillsText: $('#ngSkills')?.value || '',
  };
}

/* ---- 自定义开局：填一部分，其余按已填内容补全 ---- */

const CUSTOM_SKILL_ATTR = {
  近战: 'vit', 炼身: 'vit', 体能: 'vit',
  射击: 'agi', 闪避: 'agi', 潜行: 'agi',
  索敌: 'per', 洞察: 'per', 医疗: 'per',
  障壁: 'wil', 消蚀: 'wil', 蚀弹: 'wil',
  话术: 'cha', 学力: 'int', 电脑: 'int', 机械: 'int',
};

/** 把「近战 60 / 索敌:65」这类文本读成 { 技能: 数值 } */
function parseSkillLines(text) {
  return parseSkillInput(text).stats;
}

/** 技能框同时支持两种写法：`近战 72`，或一句描述（会给它起名并扩写） */
function parseSkillInput(text) {
  const stats = {};
  const descs = [];
  String(text || '')
    .split(/[\n\r；;、]+/)
    .forEach((raw) => {
      const line = raw.trim();
      if (!line) return;
      const m = /^(.{1,10}?)\s*[:：\s]\s*(\d{1,3})\s*$/.exec(line);
      if (m && !/^\d+$/.test(m[1])) {
        const name = m[1].replace(/[「」『』\s]/g, '').trim();
        const value = Math.max(5, Math.min(95, Number(m[2])));
        if (name) {
          stats[name] = value;
          return;
        }
      }
      descs.push(line);
    });
  return { stats, descs };
}

function rankFromAttrs(attrs) {
  const vals = Object.values(attrs || {}).filter((n) => typeof n === 'number');
  const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 50;
  if (avg >= 78) return 'S-';
  if (avg >= 72) return 'A';
  if (avg >= 66) return 'A-';
  if (avg >= 60) return 'B+';
  if (avg >= 55) return 'B';
  if (avg >= 50) return 'B-';
  if (avg >= 45) return 'C+';
  if (avg >= 40) return 'C';
  if (avg >= 35) return 'C-';
  return 'D';
}

/** 由填过的技能反推五维：某项技能越高，对应属性越高 */
function attrsFromSkills(card, skills) {
  const attrs = { ...(card.attrs || {}) };
  const bump = {};
  Object.entries(skills).forEach(([name, value]) => {
    const key = CUSTOM_SKILL_ATTR[name];
    if (!key) return;
    bump[key] = (bump[key] || 0) + (value - 40) / 6;
  });
  Object.entries(bump).forEach(([key, delta]) => {
    attrs[key] = Math.max(20, Math.min(90, Math.round((attrs[key] || 45) + delta * 3)));
  });
  return attrs;
}

/** 天赋没写说明时，给一句配得上它的效果描述 */
const TALENT_NOTE_BY_FOCUS = {
  战斗: '把它用在接触的一面：能挡、能撞、能在贴身那一下改掉对手的力道。',
  演算: '把它用在信息的一面：能扫、能算、能在对方出手前先看见轨迹。',
  支援: '把它用在缝合的一面：能压住伤口、能补住窟窿、能让队伍多撑一轮。',
  人际: '把它用在对话的一面：能读出对方真正在怕什么，也能让对方低估你。',
  均衡: '能攻能守，但一次只能用在一面；具体效果以守秘人的叙述为准。',
};

/** 按已填内容拼一张完整的卡（填了的保留，没填的补） */
/** 按已填内容拼一张完整的卡（填了的保留，没填的补） */
const PERSONA_TAILS = [
  '习惯把话在心里过两遍再说',
  '遇到比自己强的人会先退半步再看',
  '从不主动提起家里的事',
  '笑起来很好看，可眼睛不动',
  '被人道谢会不自在，转身就走',
  '认下的事不解释，只做',
];

/** 长性格：两句——底色 + 一个具体的小动作/软肋 */
const PERSONAS_LONG = [
  '看起来冷，其实是不知道怎么开口。习惯先把周围的人与出口都看一遍再说话，越乱的时候反而越沉得住气，只有很熟的人才看得出他在紧张。',
  '嘴上没个把门的，插科打诨是习惯，真出事时第一个挡在前面。对谁都客气，唯独对自己刻薄；被人夸会立刻把话岔开，被道谢会不好意思地转身走。',
  '温吞、慢半拍，答应的事一定做到，记性极好。不爱争，但认下来的东西会一直记着；一旦被人辜负过一次，就再也不会把后背交给同一个人。',
  '好胜，输不起，输了会自己加练到路灯熄。把每一次输都记在小本子上，赢了也不笑，只是回头翻那一页，然后划掉。',
  '怕麻烦，能躲就躲；躲不掉的时候下手比谁都狠。嘴上说「随你」，真到了要担责任的时候，总是第一个站出来。',
  '礼貌到近乎疏离，习惯先观察再开口，很少说真心话。对陌生人有分寸感，对熟人有占有欲，两者都用很轻的方式表达。',
  '爱笑，谁都聊得来，但没人知道她真正在意什么。越关心的事说得越轻，越想要的东西越往外推，被人看穿时会用玩笑把话盖过去。',
  '认死理，讲规矩，见不得有人当着他的面欺负弱者。对上级也敢顶嘴，但对规矩从不打折扣；宁可自己吃亏，也不肯让流程走歪一毫米。',
];

const BG_TAILS = [
  '进校第一天就在名册上被标了记号，至今没人告诉他为什么',
  '训练场的老兵都记得他当时是怎么从蚀域里跑出来的',
  '还在替人做鉴定换外快，钱都花在旧书和封晶弹上',
  '对蚀域的脾气比对人还熟',
  '笔记本上记满了没见过的东西，字迹越来越潦草',
  '宿舍床头压着一张没寄出去的信',
];

/** 长背景：出身一句话 + 来校经过 + 现在的一个具体处境，三句连起来 ~120 字 */
const BACKGROUNDS_LONG = [
  '华夏来的交换生，开学前两周才落地，住在刻一男生宿舍四楼。老家是内陆一座普通城市，因蚀能适性测试被划出罕见的规则系天赋，才拿到这张单程机票，被塞进这座一半是学校、一半是对策厅前线的学园都市。日语还带着口音，队服大了一号，宿舍桌上摊着一本写满推演的笔记本。',
  '本地人，父母在对策厅后勤，家里常年备着三箱封晶弹。从小在仓库里长大，能听出不同规格封晶弹落地的声音，也因此对「爆炸」这件事没什么敬畏。进校后在训练场当志愿帮工，换一点实战机会。',
  '孤儿院长大，靠奖学金考进来，什么活都肯接，学费自己挣。放学后在三町目打工到十点，回宿舍再补功课，成绩一直在中上；被问起家里的事就笑一下，把话题岔到别处。',
  '教会学校转来的插班生，说话带旧式敬语，对蚀域有种奇怪的熟悉。笔记本上抄着一套没人看得懂的祷文，据说祖上做过封印的活；对「界膜」这两个字本能地回避。',
  '前运动员，因一次蚀域事故退役转学，右膝还留着淡疤。恢复期里自己摸索出一套不用腿的打法，如今在训练场边看别人跑圈的时间比上场还多。',
  '小报记者家的孩子，书包里永远有录音笔和一台旧相机。为了一个版面蹲过三次封止现场，被对策厅约谈过两回；对校内每一桩「解释不清」的事都保有职业性的兴趣。',
  '家族旁支，被送来「见世面」，实则被长辈盯着修行。每月要往家里交一份修行记录，字斟句酌；对同族的嫡系既客气又保持距离，对外人反而话多。',
  '在封止蚀域边上长大，见过三次蚀兽，两次没跑掉。落下个毛病：听见异常的规律声就会停下手里的活；也因此被训练场的老兵当作可用的眼睛。',
];

/** 背景收尾：从「过去」接到「现在」，让一段话落到具体处境上 */
const BG_NOW = [
  '这学期他给自己定了一条规矩：每晚记下三件解释不清的事，第二周就写满了半本。',
  '最近总在训练场关灯后多待十分钟，说是练呼吸，其实在听围墙外的动静。',
  '入学的摸底测试里，他的适性曲线比同批高出一截，评语却只有四个字：先看着办。',
  '为了凑下一期的材料钱，他接了两份校内委托，其中一份的委托人至今没露面。',
  '他对食堂的固定座位有执念，说那是「算好的角度」；有人坐过，他会先站在门口看一会儿。',
  '每次出任务前都会把徽章翻过来，在背面写一行小字，写完自己也不看。',
];

const TALENT_CLOSERS = [
  '用得越熟，越能在半拍里收住。',
  '第一次用最好有人替你看着，别一个人上手。',
  '真正吃力的不是发动，是收手。',
];

const LONG_TALENT_NOTE = {  战斗: '把它用在接触的那一面：贴上去的第一下就能改掉对手的力道方向，自己只出半分力，收势却要花两拍。缺点是距离一拉开就使不上，得先把自己送进去；连着用两次，手会抖，第三次容易失手。',
  演算: '把它用在信息的那一面：先把周围的气与声音铺开，再挑出不对的那根线，最后顺着线找到源点。铺得越开，越容易漏掉身后的动静；收线要花时间，急了会被自己铺出去的东西反噬。',
  支援: '把它用在缝合的那一面：压住伤口、补上窟窿、把蚀力从血里一点点拽出来。它救得了别人救不了自己，一旦断档，队伍就少一根柱子；用多了会累到握不住东西。',
  人际: '把它用在对话的那一面：先听出对方真正在怕什么，再把自己摆在他愿意相信的位置上。遇到不吃这一套的人，话会反噬回来，落在自己身上——所以老手总留半步退路。',
  均衡: '能攻能守，一次却只能用在一面：要么改掉力道，要么撑住自己。具体效果以守秘人的叙述为准；用得越熟，能同时兼顾的地方越多，但每多兼顾一处，蚀力就多烧一分。',
};

const SKILL_VERBS = ['折返', '回旋', '锁定', '引爆', '缝合', '预判', '遮蔽', '借力', '穿透', '压制', '折射', '牵引', '凝固', '侵蚀', '净化', '撕裂', '构筑', '误导', '潜入', '追踪', '压制', '续命', '断链', '校准'];

/** 只给了一句描述时，给它起个名字 */
function nameSkillFromDesc(text) {
  const t = String(text || '').trim();
  const known = (typeof SKILL_WORDS !== 'undefined' ? SKILL_WORDS : [])
    .filter((w) => t.includes(w))
    .sort((a, b) => b.length - a.length)[0];
  if (known && known.length >= 2) return known;
  const verb = SKILL_VERBS.find((v) => t.includes(v));
  if (verb) return verb;
  const head = t.split(/[，,。、；;：:\s]/)[0].replace(/^(能|可以|会|把|让|使|将)/, '');
  const m = /^([\u4e00-\u9fa5]{2,4})/.exec(head);
  return m ? m[1] : '异技';
}

function valueFromDesc(text) {
  let v = 48;
  if (/绝对|必然|无法|瞬间|一秒|秒/.test(text)) v += 10;
  if (/极|非常|最强|什么都能/.test(text)) v += 6;
  if (/只能|轻微|短|弱|小/.test(text)) v -= 8;
  return Math.max(30, Math.min(85, v));
}

/** 把一句描述扩成一段说得过去的招式说明 */
function skillDescLong(name, text, focus) {
  const seed = hashStr(`${name}|${text}|${focus || ''}`);
  const stepA = [
    '先在心里把力道与方向算一遍，指尖轻轻一勾',
    '先把对方出手的那一瞬看慢，再从空当里挤进去',
    '先把自己的呼吸压稳，让动作落在对方的节奏之间',
    '先借身边的东西挡一下，把距离收短',
  ];
  const stepB = [
    '东西就顺着你想的那条线走，落点与你画的没差几分',
    '力道偏了半寸，原本打向你的那一下退回去打他自己',
    '局面被拆成两半，一半留给他，一半还给你',
    '那口气就散了，对方第一次在你面前露出迟疑',
  ];
  const cost = [
    '代价是这一手过后有两三秒空窗，只能站着把气喘匀',
    '代价是转身时背后会露出来，得有人替你看着',
    '代价是蚀力见底，短时间内再来一次会伤到自己',
    '代价是收手比出手难，用惯了会想一直用',
  ];
  const advice = {
    战斗: '碰上不会退的对手最好先用它废掉一手，再贴身打',
    演算: '场面越乱越要先铺开感知，别急着往下走',
    支援: '救人之前先确认自己能抽身，不然两个人一起搭进去',
    人际: '对不熟的人先别用，等他把真正在意的说漏一句再用',
    均衡: '拿不准对方深浅的时候，先拿它试探一次',
  }[focus || '均衡'] || '拿不准深浅的时候，先拿它试探一次';
  return `${name}：${text}。用起来分三步——${pickRand(stepA)}，${pickRand(stepB)}，${pickRand(cost)}。${advice}。`;
}

function buildCustomCard(form) {
  const input = parseSkillInput(form.skillsText);
  const generated = {};
  const notes = {};
  input.descs.forEach((text) => {
    const name = nameSkillFromDesc(text);
    if (!name || generated[name] !== undefined) return;
    generated[name] = valueFromDesc(text);
    notes[name] = skillDescLong(name, text, form.focus);
  });
  const skills = { ...input.stats, ...generated };
  form = { ...form, skills };
  const card = customAcademyCard(form);
  const seed = form.seed || {};
  const talent = String(form.talent || '').trim();
  if (!String(form.talentNote || '').trim()) {
    const noteKey = form.focus || '均衡';
    const pool = LONG_TALENT_NOTE[noteKey] || LONG_TALENT_NOTE.均衡;
    const raw = String(seed.talentNote || '').trim();
    card.talentNote = raw
      ? `${raw}。${pool}${pickRand(TALENT_CLOSERS)}`
      : `${card.talent}：${pool}${pickRand(TALENT_CLOSERS)}`;
  }
  if (!String(form.persona || '').trim()) {
    const raw = String(seed.persona || '').trim();
    card.persona = raw ? `${raw}；${pickRand(PERSONAS_LONG)}` : pickRand(PERSONAS_LONG);
  }
  if (!String(form.bg || '').trim()) {
    const raw = String(seed.bg || '').trim();
    card.background = raw
      ? `${raw}。${pickRand(BACKGROUNDS_LONG)}${pickRand(BG_NOW)}`
      : `${pickRand(BACKGROUNDS_LONG)}${pickRand(BG_NOW)}`;
  }
  if (Object.keys(notes).length) {
    card.skillNotes = { ...(card.skillNotes || {}), ...notes };
  }
  if (Object.keys(skills).length) {
    // 只填了技能时，五维完全由技能推：从全 45 起步，再按技能高低加权
    const base = Object.keys(input.stats).length || Object.keys(generated).length
      ? { vit: 45, agi: 45, wil: 45, int: 45, per: 45, cha: 45 }
      : { ...(card.attrs || {}) };
    card.attrs = attrsFromSkills({ attrs: base }, skills);
    Object.assign(card.skills, skills);
    card.skills['闪避'] = skills['闪避'] ?? Math.floor((card.attrs.agi || 50) / 2);
    card.rank = rankFromAttrs(card.attrs);
    card.rank2 = card.rank2 || card.rank;
  }
  card.customSkillNotes = notes;
  return card;
}

function customPreviewHtml(card) {
  const attrs = Object.entries(card.attrs || {})
    .map(([k, v]) => `${ACADEMY_ATTR_LABEL[k] || k} ${v}`)
    .join(' · ');
  const branches = (card.derivedExtra || []).filter((n) => String(n).startsWith(`${card.talent}·`));
  const ownNotes = card.customSkillNotes || {};
  const skills = Object.entries(card.skills || {})
    .filter(([n]) => !String(n).startsWith(`${card.talent}·`) && n !== '天赋蚀能')
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([n, v]) => (ownNotes[n] ? `<em class="np-new">${esc(n)} ${v}</em>` : `${esc(n)} ${v}`))
    .join(' · ');
  const notes = Object.entries(ownNotes)
    .slice(0, 3)
    .map(([n, d]) => `<span class="np-skill-note"><b>${esc(n)}</b>：${esc(d.length > 96 ? `${d.slice(0, 96)}…` : d)}</span>`)
    .join('');
  const genTag = runtime.ngModelUsed ? '<span class="np-gen">模型现写</span>' : '';
  return `<b>${esc(card.name)}</b>${genTag}
    <span>${esc(card.occupation)} · ${esc(card.school)} · 评级 ${esc(card.rank || '')}</span>
    <span class="np-talent">天赋蚀能「${esc(card.talent)}」${branches.length ? `　派生：${esc(branches.map((n) => n.split('·').slice(1).join('·')).join(' / '))}` : ''}</span>
    <span class="np-skills">${esc(attrs)}</span>
    <span class="np-skills">技能：${skills || '（未填，按基础值补齐）'}</span>
    ${notes}
    <span class="np-skills">性格：${esc(card.persona || '')}</span>
    <span class="np-skills">背景：${esc(card.background || '')}</span>`;
}

/* ---- 有模型时：把「已知内容」交给模型，现写一份，而不是从池子里挑 ---- */

const CUSTOM_GEN_SYSTEM = [
  '你在给一张「学园都市 / 蚀能」题材的跑团角色卡补设定。舞台叫刻乃滨学园都市：五所蚀能学院，学生用「蚀力」与蚀域、蚀兽周旋。',
  '只输出一个 JSON 对象，不要解释、不要 Markdown 代码块。',
  '文风克制、具体、有生活质感：写做了什么、看到什么、付出什么，不要堆形容词，不要网文腔。',
].join('\n');

function extractJsonObject(text) {
  const s = String(text || '').replace(/```json/gi, '').replace(/```/g, '');
  const a = s.indexOf('{');
  const b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try {
    return JSON.parse(s.slice(a, b + 1));
  } catch {
    return null;
  }
}

async function modelCompleteCustom(form, base, seed = {}) {
  const known = [];
  if (form.name) known.push(`姓名：${form.name}`);
  if (form.grade) known.push(`年级：${form.grade}`);
  if (form.school) known.push(`学院：${form.school}`);
  if (form.focus) known.push(`擅长方向：${form.focus}`);
  const material = [];
  if (seed.talent) material.push(`天赋名（玩家原话）：${seed.talent}`);
  if (seed.talentNote) material.push(`天赋效果（玩家原话）：${seed.talentNote}`);
  if (seed.persona) material.push(`性格（玩家原话）：${seed.persona}`);
  if (seed.bg) material.push(`背景（玩家原话）：${seed.bg}`);
  const { stats, descs } = parseSkillInput(form.skillsText);
  if (Object.keys(stats).length) {
    known.push(`已有技能：${Object.entries(stats).map(([n, v]) => `${n} ${v}`).join('、')}`);
  }
  descs.forEach((d, i) => known.push(`待命名技能描述 ${i + 1}：${d}`));

  const ask = `已知信息：
${known.join('\n') || '（什么都没填）'}

玩家写的素材（这些是意图，不是定稿）：
${material.join('\n') || '（没有，请从零写一套）'}

请输出这个 JSON（不要多加字段）：
{
  "talent": "2-4 个字的天赋名；若素材里给了能力，按本作术语重新命名",
  "talentNote": "120-180 字：它怎么触发、能做成什么、范围与代价在哪、别人看到是什么样子",
  "persona": "70-100 字：性格 + 一个具体习惯或软肋",
  "background": "150-220 字：出身、为什么来这所学校、现在在做什么，收在一件具体的事上",
  "derived": ["衍生技名", "衍生技名", "衍生技名"],
  "skills": [{"name": "技能名", "value": 55, "note": "80-140 字：起手、结果、代价、什么时候用"}],
  "rank": "认证评级，如 C+ / B- / A"
}
规则：
1. 素材要**扩写成正式设定**再填回去，不要照抄原话，也不要因为素材里已经写了就跳过——天赋名、天赋效果、性格、背景这四项都要给出重写后的完整版本。
2. 素材里的关键事实（能力方向、出身、经历、脾气）必须保留，可以补充细节与代价，不能改成别的人。
3. 素材里如果出现别的作品的名字或招式（例如「类似某人的某能力」「某部漫画的招」），一律翻译成本作的蚀能术语来写：不要出现作品名、人名、专有招式名，只留下它实际能做到什么、要付什么代价。
4. 「待命名技能描述」每条都要起 2-4 字的名字并写 note；已给「名 数字」的技能不用重复写。
5. 数值 30-85；评级按整体水平给；全部中文，不要占位符。`;

  const text = await chatOnce(CUSTOM_GEN_SYSTEM, [{ role: 'user', content: ask }]);
  runtime.ngRaw = String(text || '').slice(0, 500);
  const data = extractJsonObject(text);
  if (!data) throw new Error('模型没有给出 JSON');
  return data;
}

function applyModelToCard(card, form, data) {
  const out = { ...card };
  // 模型写的是「重写后的正式版」：只要它给了，就用它覆盖（素材已经作为依据传进去了）
  const talent = data.talent ? String(data.talent).replace(/[「」]/g, '').slice(0, 6) : out.talent;
  out.talent = talent;
  if (data.talentNote) out.talentNote = String(data.talentNote);
  if (data.persona) out.persona = String(data.persona);
  if (data.background) out.background = String(data.background);
  if (Array.isArray(data.derived) && data.derived.length) {
    const skills = { ...(out.skills || {}) };
    Object.keys(skills).forEach((n) => {
      if (String(n).startsWith(`${card.talent}·`)) delete skills[n];
    });
    out.skills = skills;
    out.skillNotes = { ...(out.skillNotes || {}) };
    Object.keys(out.skillNotes).forEach((n) => {
      if (String(n).startsWith(`${card.talent}·`)) delete out.skillNotes[n];
    });
    const names = attachBranches(
      out,
      talent,
      data.derived.slice(0, 3).map((d) => {
        const name = String(d || '').replace(/[「」]/g, '').trim().slice(0, 6);
        return [name, ''];
      }),
    );
    out.derivedExtra = names;
  }
  const notes = {};
  (Array.isArray(data.skills) ? data.skills : []).forEach((s) => {
    const name = String(s?.name || '').replace(/[「」]/g, '').trim().slice(0, 8);
    if (!name) return;
    const v = Number(s.value);
    if (Number.isFinite(v)) out.skills[name] = Math.max(5, Math.min(95, v));
    if (s.note) notes[name] = String(s.note);
  });
  if (Object.keys(notes).length) {
    out.skillNotes = { ...(out.skillNotes || {}), ...notes };
    out.customSkillNotes = { ...(out.customSkillNotes || {}), ...notes };
  }
  if (data.rank) {
    const rank = String(data.rank).replace(/[^SABCDE+\-−]/g, '').replace('−', '-').slice(0, 2);
    if (rank) {
      out.rank = rank;
      out.rank2 = rank;
    }
  }
  return out;
}

async function completeCustomForm(silent = false) {
  // 上一轮由我们生成、用户没动过的字段先清空，这样再点一次会换一批；
  // 但清空前先把「用户自己写的那部分」留成素材，重写时要用。
  const filled = runtime.ngFilled || {};
  const sels = { talent: '#ngTalent', talentNote: '#ngTalentNote', persona: '#ngPersona', bg: '#ngBg' };
  const seed = {};
  Object.entries(sels).forEach(([key, sel]) => {
    const el = $(sel);
    if (!el) return;
    const v = String(el.value || '').trim();
    const ours = filled[key] && v === filled[key];
    seed[key] = ours ? String(runtime.ngSeed?.[key] || '').trim() : v;
  });
  const clearIfOurs = (sel, key) => {
    const el = $(sel);
    if (!el) return;
    if (filled[key] && el.value === filled[key]) el.value = '';
  };
  clearIfOurs('#ngPersona', 'persona');
  clearIfOurs('#ngBg', 'bg');
  clearIfOurs('#ngTalentNote', 'talentNote');
  clearIfOurs('#ngTalent', 'talent');
  const form = { ...readCustomForm(), seed };
  let card = buildCustomCard(form);
  if (runtime.configured) {
    const btn = $('#ngComplete');
    const label = btn ? btn.textContent : '';
    if (btn) {
      btn.disabled = true;
      btn.textContent = '正在生成…';
      const go = document.querySelector('#ngCustomGo');
      if (go) go.disabled = true;
    }
    try {
      const data = await modelCompleteCustom(form, card, seed);
      card = applyModelToCard(card, form, data);
      runtime.ngModelUsed = true;
    } catch (err) {
      runtime.ngModelUsed = false;
      runtime.ngErr = String((err && err.message) || err || '');
      toast('模型这次没给回应，先用本地池兜底');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = label || '按已填内容扩写';
        const go = document.querySelector('#ngCustomGo');
        if (go) go.disabled = false;
      }
    }
  } else {
    runtime.ngModelUsed = false;
  }
  runtime.ngCustomCard = card;
  runtime.ngSeed = seed;
  runtime.ngFilled = { persona: card.persona, bg: card.background, talentNote: card.talentNote, talent: card.talent };
  const setv = (sel, v) => {
    const el = $(sel);
    if (el && v) el.value = v;
  };
  setv('#ngName', card.name);
  setv('#ngGrade', card.occupation);
  setv('#ngSchool', card.school);
  setv('#ngTalent', card.talent);
  setv('#ngTalentNote', card.talentNote);
  setv('#ngPersona', card.persona);
  setv('#ngBg', card.background);
  // 模型漏掉的项，用玩家原话兜住，别把人家写的东西弄没了
  Object.entries(sels).forEach(([key, sel]) => {
    const el = $(sel);
    if (el && !String(el.value || '').trim() && seed[key]) el.value = seed[key];
  });
  const box = $('#ngCustomPreview');
  if (box) {
    box.hidden = false;
    box.innerHTML = customPreviewHtml(card);
  }
  if (!silent) toast('已按你填的部分补全');
  return card;
}

async function chooseNewGame(mode, card = null) {
  $('#newGameModal').hidden = true;
  await startNewGame(state.moduleId, 'newcard', card);
}


/** 开新的一局：把上一局积累的关系、状态清干净（立绘与资料不动） */
function resetCharactersForRun() {
  (state.characters || []).forEach((c) => {
    c.affinity = 20;
    delete c.rel;
    delete c.react;
    delete c.reactedAt;
    delete c.bond;
    delete c.mood;
  });
  state.characters = state.characters || [];
  state.memory = { upto: 0, blocks: [] };
}

/** 剧本开场的时间：优先用剧本自己写的，其次从 era 里读年份 */
function startClockFor(sc) {
  const academy = sc && sc.system === 'academy';
  const m = String((sc && (sc.scene?.time || sc.era || sc.subtitle)) || '').match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) {
    return { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]), hh: academy ? 7 : 21, mm: 0 };
  }
  const era = String((sc && (sc.era || sc.subtitle)) || '');
  const y = Number((era.match(/(18|19|20)\d{2}/) || [0])[0]) || 2015;
  const mo = Number((era.match(/(\d{1,2})\s*月/) || [0, 0])[1]) || (academy ? 9 : 11);
  return { y, m: mo, d: 1, hh: academy ? 7 : 21, mm: academy ? 0 : 10 };
}

async function startNewGame(rawKey, mode = 'keep', card = null) {
  const key = normalizeModuleId(rawKey);
  if (state.messages.length > 2) await saveCurrent(true);

  const previousModuleId = state.moduleId;
  const moduleChanged = previousModuleId !== key;
  state.moduleId = key;
  const sc = currentScenario();
  if (!sc) return;

  state.title = `《${sc.title}》记录`;
  state.recordId = null;
  state.messages = [];
  state.dice = [];
  state.createdAt = new Date().toISOString();
  runtime.demoStep = 0;
  state.scene = defaultSceneFor(sc);
  state.clock = startClockFor(sc);
  state.scene.time = stampClock();
  state.events = [];
  state.plan = null;
  state.tally = { exp: 0, checks: {}, rounds: 0 };
  runtime.battle = null;
  if (typeof closeBattle === 'function') closeBattle();

  if (card) state.character = card;
  else if (!state.character || systemOf(state.character).key !== sc.system || mode !== 'keep' || moduleChanged) {
    state.character = buildNewCharacter(sc, mode);
  }
  ensureInventory(state.character);
  resetCharactersForRun();
  state.character.exp = 0;
  state.character.level = 1;
  syncCharacters();
  if (mode === 'keep' && !card) applyServerRoster(sc);

  appendMessage({
    id: uid(),
    role: 'assistant',
    content: sc.intro || '（这个剧本没有写开场白，交给 GM 起个话头吧。）',
    raw: sc.intro || '',
    ts: Date.now(),
  });
  persist();
  fullRender();
  toast(`已开始《${sc.title}》`);
}

/* ------------------------------------------------------------ 导出 */

function downloadText(filename, text) {
  const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/** 把一份记录（当前这一场或某个存档）转成 Markdown */
function markdownOf(data) {
  const c = (data && data.character) || state.character;
  const sys = systemOf(c);
  const scTitle = (data && data.moduleTitle) || (currentScenario() ? currentScenario().title : '自由团');
  const attrLine = sys.attrs.map(([k, cn]) => `${cn}${c.attrs?.[k] ?? '-'}`).join(' ');
  const vitals = sys.vitalRows
    .map(([key, label, maxKey]) => `${label} ${c[key]}${maxKey ? `/${maxOf(c, maxKey)}` : ''}`)
    .join(' · ');
  const gear = [
    `- 货币：${(Number(c.money) || 0).toLocaleString('zh-CN')} ${currencyOf(c)}`,
    `- 装备：${Object.entries(c.equipment || {}).filter(([, v]) => v).map(([s, n]) => `${equipSlotLabel(s)} ${n}`).join('、') || '无'}`,
    `- 行囊：${(c.items || []).map((it) => `${it.name}×${it.qty}`).join('、') || '空'}`,
  ];
  const lines = [
    `# ${(data && data.title) || state.title}`,
    '',
    `- 剧本：${scTitle}`,
    `- 角色：${c.name}（${c.occupation || ''}，${c.age} 岁）${c.talent ? ` · 天赋「${c.talent}」` : ''}`,
    `- 属性：${attrLine}`,
    `- 状态：${vitals}`,
    ...gear,
    `- 导出时间：${new Date().toLocaleString('zh-CN')}`,
    '',
    '---',
    '',
  ];
  for (const msg of (data && data.messages) || state.messages) {
    if (msg.role === 'assistant') {
      lines.push(msg.content, '');
      if (msg.check) {
        lines.push(`> 检定：${msg.check.skill}（${msg.check.diff}）${msg.check.resolved ? `→ ${msg.check.roll} ${msg.check.level}` : '未投'}`, '');
      }
    } else if (msg.role === 'user') {
      lines.push(`**你**：${msg.content}`, '');
    } else if (msg.role === 'system') {
      lines.push(`*${msg.content}*`, '');
    }
  }
  return lines.join('\n');
}

function exportMarkdown() {
  const sc = currentScenario();
  downloadText(
    `跑团记录-${(sc ? sc.title : '自由团')}-${new Date().toISOString().slice(0, 10)}.md`,
    markdownOf({ title: state.title, moduleTitle: sc ? sc.title : '', character: state.character, messages: state.messages }),
  );
}

/* ------------------------------------------------------------ 设置 */

async function openSettings() {
  const info = runtime.apiInfo || {};
  $('#cfgBaseURL').value = info.baseURL || 'https://api.deepseek.com/v1';
  $('#cfgModel').value = info.model || 'deepseek-chat';
  $('#cfgApiKey').value = '';
  $('#cfgApiKey').placeholder = info.configured ? `已配置 ${info.keyHint}，留空保持` : 'sk-…';
  const temp = Number(info.temperature ?? 0.85);
  $('#cfgTemp').value = String(temp);
  $('#cfgTempVal').textContent = temp.toFixed(2);
  $('#testResult').hidden = true;
  const themePick = $('#themePick');
  if (themePick) themePick.value = document.documentElement.dataset.theme || 'archive';
  const sfx = $('#sfxToggle');
  if (sfx) sfx.checked = SFX.on;
  $('#settingsModal').hidden = false;
  SFX.play('page');
}

async function saveConfig() {
  const body = {
    baseURL: $('#cfgBaseURL').value.trim(),
    model: $('#cfgModel').value.trim(),
    temperature: Number($('#cfgTemp').value),
  };
  const key = $('#cfgApiKey').value.trim();
  if (key) body.apiKey = key;
  try {
    const res = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const info = await res.json();
    if (!res.ok) throw new Error(info.message || '保存失败');
    await refreshApiState();
    toast(info.configured ? '已保存，模型已接入' : '已保存，但还没有 Key');
    $('#settingsModal').hidden = true;
  } catch (err) {
    toast('保存失败：' + (err.message || err));
  }
}

async function testConnection() {
  const box = $('#testResult');
  box.hidden = false;
  box.className = 'test-result';
  box.textContent = '测试中…';
  const body = {
    baseURL: $('#cfgBaseURL').value.trim(),
    model: $('#cfgModel').value.trim(),
  };
  const key = $('#cfgApiKey').value.trim();
  if (key) body.apiKey = key;
  try {
    const res = await fetch('/api/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const info = await res.json();
    box.className = 'test-result ' + (info.ok ? 'ok' : 'bad');
    box.textContent = info.ok
      ? `连接正常 · ${info.latency}ms\n${info.message || ''}${info.models && info.models.length ? `\n可用模型：${info.models.slice(0, 8).join(', ')}` : ''}`
      : `连接失败：${info.message || info.error || '未知错误'}`;
  } catch (err) {
    box.className = 'test-result bad';
    box.textContent = '测试失败：' + (err.message || err);
  }
}

/* ------------------------------------------------------------ 剧本管理 */

async function refreshScenarios() {
  try {
    const res = await fetch('/api/scenarios');
    const data = await res.json();
    runtime.scenarios = Array.isArray(data.scenarios) ? data.scenarios : [];
  } catch {
    runtime.scenarios = [];
  }
}

function scenarioExists(key) {
  const k = String(key || '');
  if (k.startsWith('user:')) return runtime.scenarios.some((s) => `user:${s.id}` === k);
  if (k.startsWith('builtin:')) return runtime.modules.some((m) => `builtin:${m.id}` === k);
  return false;
}

function renderScenarioList() {
  const box = $('#scenarioList');
  if (!runtime.scenarios.length) {
    box.innerHTML = '<li class="empty">还没有自建剧本。把设定粘到下面，就能开始。</li>';
    return;
  }
  box.innerHTML = runtime.scenarios
    .map((s) => `
      <li data-id="${esc(s.id)}">
        <div class="save-main">
          <div class="save-title">《${esc(s.title)}》${s.subtitle ? `<span class="muted"> ${esc(s.subtitle)}</span>` : ''}</div>
          <div class="save-meta">${esc((SYSTEMS[s.system] || SYSTEMS.academy).label)} · 资料 ${s.sectionCount ?? (Array.isArray(s.sections) ? s.sections.length : 0)} 节 · 人物 ${s.characterCount ?? (Array.isArray(s.characters) ? s.characters.length : 0)} 位 · ${fmtTime(s.updatedAt)}</div>
        </div>
        <button class="btn tiny" data-act="use">开始</button>
        <button class="btn tiny" data-act="edit">编辑</button>
        <button class="btn tiny" data-act="del">删除</button>
      </li>`)
    .join('');
}

function renderCoverPreview(url) {
  const box = $('#scCoverPreview');
  if (!box) return;
  runtime.coverDraft = url || '';
  box.innerHTML = url ? `<img src="${esc(url)}" alt="">` : '未设置';
  box.classList.toggle('has-cover', Boolean(url));
}

function resetScenarioForm() {
  runtime.editingScenario = null;
  $('#scTitle').value = '';
  $('#scSubtitle').value = '';
  $('#scSystem').value = 'academy';
  $('#scTags').value = '';
  $('#scBrief').value = '';
  $('#scIntro').value = '';
  $('#scText').value = '';
  $('#scChars').value = '';
  renderCoverPreview('');
  $('#scFormTitle').textContent = '导入剧本';
  $('#btnScSave').textContent = '保存剧本';
}

async function openScenarioModal() {
  await refreshScenarios();
  renderScenarioList();
  const cur = currentScenario();
  const id = cur && cur.id;
  const known = id && runtime.scenarios.some((s) => s.id === id);
  if (known && runtime.editingScenario?.id !== id) {
    await editScenario(id);
    return;
  }
  $('#scenarioModal').hidden = false;
}

async function editScenario(id) {
  try {
    const res = await fetch(`/api/scenarios/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error('读取失败');
    const data = await res.json();
    runtime.editingScenario = data;
    $('#scTitle').value = data.title || '';
    $('#scSubtitle').value = data.subtitle || '';
    $('#scSystem').value = data.system === 'coc' ? 'coc' : 'academy';
    $('#scTags').value = (data.tags || []).join(' ');
    $('#scBrief').value = data.brief || '';
    $('#scIntro').value = data.intro || '';
    $('#scText').value = (data.sections || []).map((s) => `## ${s.title}\n${s.text}`).join('\n\n');
    $('#scChars').value = (data.characters || [])
      .map((c) => [c.name, c.org, c.role, c.rank, c.ability, c.note].map((x) => x || '').join('｜'))
      .join('\n');
    $('#scFormTitle').textContent = `编辑《${data.title}》`;
    renderCoverPreview(data.cover || '');
    $('#btnScSave').textContent = '保存修改';
    $('#scenarioModal').hidden = false;
  } catch (err) {
    toast('读取剧本失败：' + (err.message || err));
  }
}

function parseCharLines(text) {
  return String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, org, role, rank, ability, note] = line.split(/[|｜]/).map((x) => (x || '').trim());
      return name ? { name, org, role, rank, ability, note } : null;
    })
    .filter(Boolean);
}

async function saveScenario() {
  const title = $('#scTitle').value.trim();
  if (!title) {
    toast('先给剧本起个名字');
    return;
  }
  const body = {
    title,
    subtitle: $('#scSubtitle').value.trim(),
    system: $('#scSystem').value,
    tags: $('#scTags').value.split(/[,，\s]+/).filter(Boolean),
    brief: $('#scBrief').value.trim(),
    intro: $('#scIntro').value.trim(),
    text: $('#scText').value,
    cover: runtime.coverDraft || '',
    characters: parseCharLines($('#scChars').value),
  };
  if (runtime.editingScenario) body.id = runtime.editingScenario.id;

  try {
    const res = await fetch('/api/scenarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const info = await res.json();
    if (!res.ok) throw new Error(info.message || '保存失败');
    toast(`已保存：《${title}》 · ${info.sections} 节资料 · ${info.characters} 位人物`);
    if (!runtime.editingScenario) {
      $('#scTitle').value = '';
      $('#scText').value = '';
      $('#scChars').value = '';
      $('#scBrief').value = '';
      $('#scIntro').value = '';
      renderCoverPreview('');
    }
    runtime.editingScenario = null;
    await refreshScenarios();
    renderScenarioList();
    renderModuleSelect();
    if (state.moduleId === `user:${info.id}`) {
      syncCharacters();
      renderPeople();
    }
  } catch (err) {
    toast('保存失败：' + (err.message || err));
  }
}

async function deleteScenario(id) {
  const target = runtime.scenarios.find((s) => s.id === id);
  try {
    await fetch(`/api/scenarios/${encodeURIComponent(id)}`, { method: 'DELETE' });
    await refreshScenarios();
    renderScenarioList();
    renderModuleSelect();
    toast(`已删除《${target ? target.title : id}》`);
  } catch (err) {
    toast('删除失败：' + (err.message || err));
  }
}

async function importScenarioFile(file) {
  const text = await file.text();
  if (/\.json$/i.test(file.name)) {
    try {
      const data = JSON.parse(text);
      $('#scTitle').value = data.title || file.name.replace(/\.json$/i, '');
      $('#scSubtitle').value = data.subtitle || '';
      $('#scSystem').value = data.system === 'coc' ? 'coc' : 'academy';
      $('#scBrief').value = data.brief || '';
      $('#scIntro').value = data.intro || '';
      $('#scText').value = Array.isArray(data.sections)
        ? data.sections.map((s) => `## ${s.title}\n${s.text}`).join('\n\n')
        : String(data.text || text);
      $('#scChars').value = (data.characters || [])
        .map((c) => [c.name, c.org, c.role, c.rank, c.ability, c.note].map((x) => x || '').join('｜'))
        .join('\n');
      toast('已读入 JSON 剧本');
      return;
    } catch {
      /* 当作纯文本处理 */
    }
  }
  $('#scText').value = text;
  if (!$('#scTitle').value) $('#scTitle').value = file.name.replace(/\.[^.]+$/, '');
  toast(`已读入 ${Math.max(1, Math.round(text.length / 1000))} 千字`);
}

/* ------------------------------------------------------------ 人物质册 */

/* 好感八档（0–100）：每一档对应「这个人愿意为你做到什么」 */
const ALLY_MIN = 40;
const AFFINITY_TIERS = [
  { min: 0, max: 10, name: '陌生 / 敌视', desc: '无视、敷衍、拒绝对话，甚至敌对' },
  { min: 10, max: 30, name: '泛泛之交', desc: '礼貌回应，只聊公事，不会主动找你' },
  { min: 30, max: 40, name: '友善', desc: '主动打招呼、愿意帮忙' },
  { min: 40, max: 60, name: '信任', desc: '分享情报、冒险相助' },
  { min: 60, max: 75, name: '亲近', desc: '记住你的习惯、主动找你、微妙在意' },
  { min: 75, max: 85, name: '深厚', desc: '为你破例、优先帮你' },
  { min: 85, max: 95, name: '极深', desc: '愿意牺牲、规划共同未来' },
  { min: 95, max: 100, name: '极致', desc: '生命中最重要的人' },
];

/* 好感敏感度：同样一句好话，冷淡的人只吃一半，好说话的人吃得多 */
const AFF_SENS = {
  cold: { key: 'cold', name: '不易亲近', mult: 0.5, hint: '警惕、寡言、不好接近，好话要先过一道筛子' },
  proud: { key: 'proud', name: '嘴硬心软', mult: 0.8, hint: '傲娇、固执，嘴上不认，认下了就不改' },
  warm: { key: 'warm', name: '好说话', mult: 1.3, hint: '温和、坦率、爱笑，容易被打动' },
  norm: { key: 'norm', name: '寻常', mult: 1, hint: '' },
};

function affinitySensitivity(p) {
  if (!p) return AFF_SENS.norm;
  if (AFF_SENS[p.affSens]) return AFF_SENS[p.affSens];
  const t = `${p.persona || ''} ${p.note || ''} ${p.role || ''}`;
  if (/傲娇|嘴硬|固执|倔|别扭|不认输|不肯承认/.test(t)) return AFF_SENS.proud;
  if (/冷淡|冷漠|孤僻|寡言|沉默|戒备|警惕|不易亲近|拒人|阴沉|木讷|严苛|强硬|不苟言笑/.test(t)) return AFF_SENS.cold;
  if (/温和|开朗|好说话|热情|活泼|健谈|坦率|直率|爽快|亲和|爱笑|温柔|随和|大大咧咧/.test(t)) return AFF_SENS.warm;
  return AFF_SENS.norm;
}

function affinityTier(v) {
  const n = clampInt(Number(v) || 0, 0, 100);  let idx = 0;
  for (let i = 0; i < AFFINITY_TIERS.length; i += 1) {
    if (n >= AFFINITY_TIERS[i].min) idx = i;
  }
  return { idx, tier: AFFINITY_TIERS[idx] };
}

const ASSET_VER = '20251204k';
/** 界面构建号：改完前端记得和 index.html 的 ?v= 一起抬，方便确认用户拿到的是不是新版本 */
const APP_VER = '20251213g';

function withVer(src) {
  if (!src || typeof src !== 'string') return src || '';
  if (!src.startsWith('/assets/')) return src;
  return src.includes('?') ? src : `${src}?v=${ASSET_VER}`;
}

function fullSrc(src) {
  if (!src || typeof src !== 'string') return src || '';
  // 缩略图（/assets/t240/…、/assets/t480/…）点开时换回原图
  return src.replace(/\/assets\/t\d{2,4}\//, '/assets/');
}

function thumb(src, size = 240) {
  if (!src || typeof src !== 'string') return src || '';
  if (!src.startsWith('/assets/')) return src;
  return withVer(src.replace('/assets/', `/assets/t${size}/`));
}

function affinityLabel(v) {
  return affinityTier(v).tier.name;
}

/* 关系分化：挚友 / 恋人 / 师徒·上下级 / 亦敌亦友 */
const RELATION_RULES = {
  friend: {
    name: '挚友',
    need: '双方无恋爱意向、好感持续升高',
    steps: [
      { at: 75, text: '主动找你聊天、外出，把后背交给你' },
      { at: 90, text: '共享资源，你的敌人就是他的敌人，为你挡刀' },
      { at: 100, text: '你死他会复仇 / 殉死，终生不忘' },
    ],
  },
  lover: {
    name: '恋人',
    need: '性取向匹配 + 暧昧互动 + 好感 ≥ 60',
    steps: [
      { at: 60, text: '好感萌芽，开始关注你、记住你的喜好、找借口搭话' },
      { at: 70, text: '暧昧期，会吃醋、制造偶遇、送小礼物、单独邀约，但不挑明' },
      { at: 75, text: '主动攻略，试探你的心意' },
      { at: 80, text: '明确喜欢，频繁邀约、肢体接触试探、言语暗示、想赶走竞争者' },
      { at: 90, text: '深爱，直球表白、为你牺牲利益、规划未来' },
      { at: 95, text: '挚爱，非你不娶 / 嫁，不顾一切' },
    ],
  },
  mentor: {
    name: '师徒 / 上下级',
    need: '存在实力或地位差距，互动以传授 / 效忠为主',
    steps: [
      { at: 75, text: '倾囊相授、破格提拔、为你背书' },
      { at: 90, text: '视你为传人或接班人，为你铺路甚至牺牲前途' },
      { at: 100, text: '你是他一生最骄傲的成就' },
    ],
  },
  rival: {
    name: '亦敌亦友',
    need: '立场对立但互相欣赏（战场上兵戎相见，私下可能把酒言欢）',
    steps: [
      { at: 60, text: '交手时手下留情' },
      { at: 75, text: '关键时刻救你一把' },
      { at: 90, text: '公开承认你的实力' },
    ],
  },
};

const RELATION_KEYS = ['friend', 'lover', 'mentor', 'rival'];

/* 没手动指定时按组织与评级猜一个：反派偏「亦敌亦友」，高位者偏「师徒」，其余「挚友」 */
function relationKeyOf(p) {
  if (p && RELATION_RULES[p.rel]) return p.rel;
  const org = String(p?.org || '');
  if (/晓光会|奈落教团|黑骸组/.test(org)) return 'rival';
  const myTier = tierOf(state.character?.rank);
  if (/(对策厅|评议会|执行部|监察部|统战部|协调部)/.test(org) && tierOf(p?.rank) > myTier) return 'mentor';
  return 'friend';
}

function relationOf(p) {
  const key = relationKeyOf(p);
  const rule = RELATION_RULES[key];
  const aff = clampInt(Number(p?.affinity) || 0, 0, 100);
  const reached = rule.steps.filter((s) => aff >= s.at);
  const next = rule.steps.find((s) => aff < s.at) || null;
  return { key, rule, aff, reached, next, active: reached.length > 0 };
}

/* ---- 心情：会自己变，也会影响吃不吃你这套 ---- */

const MOODS = {
  calm: { name: '平静', mult: 1, hint: '照常说话' },
  wary: { name: '戒备', mult: 0.9, hint: '话少、先看清你的来意' },
  sulky: { name: '别扭', mult: 0.9, hint: '嘴上不饶人，其实在听' },
  cheerful: { name: '心情不错', mult: 1.15, hint: '愿意多说两句，容易松口' },
  upset: { name: '不痛快', mult: 0.6, hint: '一句话就顶回来，好感也很难涨' },
  tired: { name: '疲惫', mult: 0.85, hint: '敷衍、想快点结束' },
};

const MOOD_KEYS = Object.keys(MOODS);

function baseMoodOf(p) {
  const sens = affinitySensitivity(p).key;
  if (sens === 'cold') return 'wary';
  if (sens === 'proud') return 'sulky';
  if (sens === 'warm') return 'cheerful';
  return 'calm';
}

function moodOf(p) {
  const m = p && p.mood;
  const sceneNo = Number(state.scene?.no) || 1;
  if (m && MOODS[m.key] && Number(m.until) >= sceneNo) return MOODS[m.key];
  return MOODS[baseMoodOf(p)] || MOODS.calm;
}

function setMood(p, key, scenes = 2) {
  if (!p || !MOODS[key]) return;
  const sceneNo = Number(state.scene?.no) || 1;
  p.mood = { key, until: sceneNo + scenes };
}

function clearMood(p) {
  if (p) delete p.mood;
}

function moodMult(p) {
  return moodOf(p).mult;
}

/* ---- 关系网：同僚 / 上下级 / 旧识 / 敌对 / 走得近 ---- */

const LINK_KINDS = {
  peer: { name: '同僚', color: '#9aa3ad' },
  boss: { name: '上下级', color: '#c9a227' },
  old: { name: '旧识', color: '#6fb0c9' },
  rival: { name: '敌对', color: '#d06a5a' },
  close: { name: '走得近', color: '#7fbf8f' },
};

const ENEMY_ORGS = ['晓光会', '奈落教团', '黑骸组'];

function orgHeadOf(p) {
  const org = String(p?.org || '').trim();
  if (!org) return '';
  return org.split(/[·・/]/)[0].trim();
}

function isEnemyOrg(org) {
  return ENEMY_ORGS.some((k) => String(org).includes(k));
}

function isAuthorityOrg(org) {
  return /(对策厅|评议会|执行部|监察部|统战部|协调部|国民警备队)/.test(String(org));
}

function isHighRole(p) {
  const role = String(p?.role || '');
  return /(部长|队长|校长|会长|议长|首领|代表|主任|组长|师长|家长|门主)/.test(role);
}

/** 有明确关系的：同组织、敌对阵营；同一阵营里地位差得多的算上下级 */
function defaultLinks(name) {
  const me = findCharacter(name);
  if (!me) return [];
  const myOrg = orgHeadOf(me);
  const myEnemy = isEnemyOrg(myOrg);
  const myPower = isAuthorityOrg(myOrg);
  const myHigh = isHighRole(me);
  const out = [];
  (state.characters || []).forEach((p) => {
    if (!p || p.name === me.name) return;
    const org = orgHeadOf(p);
    if (!org) return;
    const sameOrg = myOrg && org === myOrg;
    const en = isEnemyOrg(org);
    const pow = isAuthorityOrg(org);
    const high = isHighRole(p);
    if (sameOrg) {
      if (myHigh !== high) out.push({ to: p.name, kind: 'boss', why: '同组织的上下级' });
      else if (myHigh && high) out.push({ to: p.name, kind: 'peer', why: '同为干部' });
      else out.push({ to: p.name, kind: 'peer', why: `都在${org}` });
      return;
    }
    if ((myEnemy && pow) || (en && myPower)) {
      out.push({ to: p.name, kind: 'rival', why: '阵营对立' });
      return;
    }
    if (myHigh && high && ((myPower && pow) || (myEnemy && en))) {
      out.push({ to: p.name, kind: 'peer', why: '同一阵营的同级' });
    }
  });
  const order = { peer: 0, boss: 1, rival: 2, old: 3, close: 0 };
  return out
    .sort((a, b) => (order[a.kind] ?? 9) - (order[b.kind] ?? 9) || a.to.localeCompare(b.to, 'zh'))
    .slice(0, 12);
}

/** 合并：手写的优先，被删掉的推导关系不再出现 */
function linksOf(name) {
  const me = findCharacter(name);
  if (!me) return [];
  const cut = new Set((me.linkCut || []).map(String));
  const manual = (me.links || [])
    .filter((l) => l && l.to && LINK_KINDS[l.kind])
    .map((l) => ({ to: l.to, kind: l.kind, why: '你记下的' }));
  const seen = new Set(manual.map((l) => l.to));
  const auto = defaultLinks(name)
    .filter((l) => !seen.has(l.to) && !cut.has(l.to))
    .map((l) => ({ ...l, auto: true }));

  // 好感高的自动加一条「走得近」
  const withClose = (list) => list.map((l) => {
    const other = findCharacter(l.to);
    const mine = Number(me.affinity) || 0;
    const theirs = Number(other?.affinity) || 0;
    if (l.kind !== 'rival' && mine >= 60 && theirs >= 55) {
      return { ...l, kind: 'close', why: l.why ? `${l.why}，且互相有好感` : '互相有好感' };
    }
    return l;
  });

  return withClose([...manual, ...auto]);
}

function linkKindName(k) {
  return (LINK_KINDS[k] || LINK_KINDS.peer).name;
}

function linkKindColor(k) {
  return (LINK_KINDS[k] || LINK_KINDS.peer).color;
}

/* ---- 关系网界面 ---- */

function renderGraph(name) {
  const center = findCharacter(name) || (state.characters || [])[0];
  if (!center) return;
  runtime.graphName = center.name;
  const links = linksOf(center.name).slice(0, 12);
  const box = $('#graphStage');
  const side = $('#graphSide');
  if (!box) return;

  const W = 560;
  const H = 440;
  const cx = W / 2;
  const cy = H / 2 - 10;
  const R = 168;
  const AW = 40;
  const AH = 52;
  const nodes = links.map((l, i) => {
    const a = (Math.PI * 2 * i) / Math.max(links.length, 1) - Math.PI / 2;
    return {
      ...l,
      x: cx + Math.cos(a) * R,
      y: cy + Math.sin(a) * R,
      person: findCharacter(l.to),
    };
  });

  // 用 <clipPath> 裁圆角，比 CSS inset() 在 SVG <image> 上靠谱
  const defs = nodes.map((n, i) => `
    <clipPath id="gclip${i}"><rect x="${n.x - AW / 2}" y="${n.y - AH / 2}" width="${AW}" height="${AH}" rx="7" /></clipPath>`).join('')
    + `<clipPath id="gclipC"><rect x="${cx - 34}" y="${cy - 44}" width="68" height="88" rx="9" /></clipPath>`;

  const nodeHtml = nodes.map((n, i) => {
    const img = n.person?.image;
    const av = img
      ? `<image href="${esc(thumb(img, 240))}" x="${n.x - AW / 2}" y="${n.y - AH / 2}" width="${AW}" height="${AH}" preserveAspectRatio="xMidYMid slice" clip-path="url(#gclip${i})" />
         <rect x="${n.x - AW / 2}" y="${n.y - AH / 2}" width="${AW}" height="${AH}" rx="7" fill="none" stroke="${linkKindColor(n.kind)}" stroke-opacity="0.5" />`
      : `<rect x="${n.x - AW / 2}" y="${n.y - AH / 2}" width="${AW}" height="${AH}" rx="7" fill="#1b2028" stroke="${linkKindColor(n.kind)}" stroke-opacity="0.5" />
         <text x="${n.x}" y="${n.y + 6}" text-anchor="middle" font-size="18" fill="#9a917f">${esc((n.to || '?').slice(0, 1))}</text>`;
    return `
      <g class="g-node" data-goto="${esc(n.to)}" style="cursor:pointer">
        ${av}
        <rect x="${n.x - 46}" y="${n.y + AH / 2 + 3}" width="92" height="15" rx="3" fill="#0e1218" opacity="0.72" />
        <text x="${n.x}" y="${n.y + AH / 2 + 14}" text-anchor="middle" font-size="11.5" fill="#d9d4c7">${esc(n.to)}</text>
        <text x="${n.x}" y="${n.y + AH / 2 + 30}" text-anchor="middle" font-size="10" fill="${linkKindColor(n.kind)}">${esc(linkKindName(n.kind))}</text>
      </g>`;
  }).join('');

  const lineHtml = nodes.map((n) => `
    <line x1="${cx}" y1="${cy}" x2="${n.x}" y2="${n.y}" stroke="${linkKindColor(n.kind)}" stroke-width="1.4" opacity="0.55" />
    <circle cx="${(cx + n.x) / 2}" cy="${(cy + n.y) / 2}" r="2.2" fill="${linkKindColor(n.kind)}" opacity="0.8" />`
  ).join('');

  const centerImg = center.image
    ? `<image href="${esc(thumb(center.image, 240))}" x="${cx - 34}" y="${cy - 44}" width="68" height="88" preserveAspectRatio="xMidYMid slice" clip-path="url(#gclipC)" />
       <rect x="${cx - 34}" y="${cy - 44}" width="68" height="88" rx="9" fill="none" stroke="rgba(201,162,39,.55)" />`
    : `<rect x="${cx - 34}" y="${cy - 44}" width="68" height="88" rx="9" fill="#20262f" stroke="rgba(201,162,39,.5)" />
       <text x="${cx}" y="${cy + 8}" text-anchor="middle" font-size="26" fill="#c9a227">${esc(center.name.slice(0, 1))}</text>`;

  box.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" class="graph-svg" xmlns="http://www.w3.org/2000/svg">
      <defs>${defs}</defs>
      ${lineHtml}
      <g class="g-node center">
        ${centerImg}
        <rect x="${cx - 70}" y="${cy + 48}" width="140" height="32" rx="4" fill="#0e1218" opacity="0.66" />
        <text x="${cx}" y="${cy + 60}" text-anchor="middle" font-size="14" fill="#e8e2d2" font-weight="600">${esc(center.name)}</text>
        <text x="${cx}" y="${cy + 74}" text-anchor="middle" font-size="10.5" fill="#9a917f">好感 ${esc(affinityLabel(center.affinity))} · ${esc(moodOf(center).name)}</text>
      </g>
      ${nodeHtml}
    </svg>`;

  const rows = links.map((l) => {
    const other = findCharacter(l.to);
    const aff = Number(other?.affinity) || 0;
    return `
      <li class="graph-row">
        <button class="graph-jump" type="button" data-goto="${esc(l.to)}">
          <b>${esc(l.to)}</b>
          <span class="graph-why">${esc(l.why || '')}</span>
        </button>
        <span class="graph-kind" style="color:${linkKindColor(l.kind)}">${esc(linkKindName(l.kind))}</span>
        <span class="graph-aff">${aff}</span>
        ${l.auto ? '' : `<button class="graph-x" type="button" data-unlink="${esc(l.to)}" title="删掉这条">✕</button>`}
      </li>`;
  }).join('');
  side.innerHTML = `
    <div class="graph-head">
      <span>${esc(center.name)} 的关系</span>
      <span class="graph-count">${links.length} 条</span>
    </div>
    <ul class="graph-list">${rows || '<li class="empty">还没有关系。下面可以手动加一条。</li>'}</ul>
    <div class="graph-add">
      <select id="graphTo">${(state.characters || []).filter((p) => p.name !== center.name).map((p) => `<option value="${esc(p.name)}">${esc(p.name)}</option>`).join('')}</select>
      <select id="graphKind">${Object.entries(LINK_KINDS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</select>
      <button class="btn small" type="button" id="btnGraphAdd">加一条</button>
    </div>`;

  const dl = $('#graphPeople');
  if (dl) dl.innerHTML = (state.characters || []).map((p) => `<option value="${esc(p.name)}"></option>`).join('');
  const pick = $('#graphPick');
  if (pick) pick.value = center.name;
}

function openGraph(name) {
  const target = findCharacter(name) || (state.characters || [])[0];
  if (!target) return;
  renderGraph(target.name);
  $('#graphModal').hidden = false;
}

function addGraphLink() {
  const center = findCharacter(runtime.graphName);
  const to = $('#graphTo')?.value;
  const kind = $('#graphKind')?.value || 'peer';
  if (!center || !to) return;
  center.links = Array.isArray(center.links) ? center.links : [];
  center.links = center.links.filter((l) => l && l.to !== to);
  center.links.push({ to, kind });
  center.linkCut = (center.linkCut || []).filter((n) => n !== to);
  const other = findCharacter(to);
  if (other) {
    other.links = Array.isArray(other.links) ? other.links : [];
    other.links = other.links.filter((l) => l && l.to !== center.name);
    other.links.push({ to: center.name, kind });
    other.linkCut = (other.linkCut || []).filter((n) => n !== center.name);
  }
  persist();
  renderGraph(center.name);
  renderPeople();
  renderSheet();
}

function removeGraphLink(to) {
  const center = findCharacter(runtime.graphName);
  if (!center || !to) return;
  center.links = (center.links || []).filter((l) => l && l.to !== to);
  center.linkCut = Array.from(new Set([...(center.linkCut || []), to]));
  persist();
  renderGraph(center.name);
  renderPeople();
}


function renderPeople() {
  const box = $('#peopleGrid');
  const list = state.characters || [];
  if (!list.length) {
    box.innerHTML = '<p class="empty">这个剧本还没有登记人物。可以在「剧本」里补一行，或点上面的「新增人物」。</p>';
    return;
  }
  box.innerHTML = list
    .map((c, i) => {
      const v = Number(c.affinity) || 0;
      const meta = [c.org, c.role, rankText(c)].filter(Boolean).join(' · ');
      const prof = personProfile(c);
      const loadout = `${prof.skills.length} 技能 · ${prof.items.length} 道具`;
      return `
      <div class="person" data-idx="${i}">
        <button class="person-avatar" type="button" data-act="img" title="上传立绘">
          ${c.image ? `<img src="${esc(thumb(c.image, 240))}" alt="${esc(c.name)}" />` : `<span>${esc((c.name || '?').slice(0, 1))}</span>`}
          <i>换图</i>
        </button>
        <div class="person-body">
          <input class="person-name" value="${esc(c.name)}" data-act="name" aria-label="姓名" />
          ${meta ? `<div class="person-meta">${esc(meta)}</div>` : ''}
          <div class="person-loadout">${esc(loadout)}</div>
          ${c.ability ? `<div class="person-ability">「${esc(c.ability)}」</div>` : ''}
          <div class="person-mood" title="心情会跟着剧情变">心情 · ${esc(moodOf(c).name)}</div>
          <div class="aff-row">
            <input type="range" min="0" max="100" value="${v}" data-act="aff" aria-label="好感度" />
            <span class="aff-badge">${esc(affinityLabel(v))} ${v}</span>
          </div>
          <div class="aff-bar"><i style="width:${v}%"></i></div>
          <textarea class="person-note" rows="2" data-act="note" placeholder="性格、关系、还没说出口的话…" aria-label="性格">${esc(c.persona || '')}</textarea>
          <div class="person-actions">
            <button class="btn tiny ghost" type="button" data-act="detail">详情</button>
            <button class="btn tiny ghost" type="button" data-act="edit">改资料</button>
            <button class="btn tiny ghost person-del" type="button" data-act="del">移除</button>
          </div>
        </div>
      </div>`;
    })
    .join('');

  const detail = $('#peopleDetail');
  if (detail) {
    const picked = runtime.peoplePick && list.find((c) => c.name === runtime.peoplePick);
    if (picked) showPeopleDetail(picked.name);
    else detail.innerHTML = '<p class="empty muted">点左边的卡，资料就显示在这里。</p>';
  }
}

function showPeopleDetail(name) {
  const p = findCharacter(name);
  const box = $('#peopleDetail');
  if (!p || !box) return;
  runtime.peoplePick = p.name;
  box.innerHTML = `${allyDetailHtml(p)}
    <div class="ad-actions">
      <button class="btn tiny ghost" type="button" data-people-act="edit">改资料</button>
      <button class="btn tiny ghost" type="button" data-people-act="upload">换立绘</button>
      <button class="btn tiny ghost danger" type="button" data-people-act="del">移除</button>
    </div>`;
  $$('#peopleGrid .person').forEach((el) => {
    const idx = Number(el.dataset.idx);
    el.classList.toggle('on', (state.characters[idx] || {}).name === p.name);
  });
  box.scrollTop = 0;
}

function openPeople() {
  renderPeople();
  $('#peopleModal').hidden = false;
}

function openPeopleAt(name) {
  renderPeople();
  $('#peopleModal').hidden = false;
  const list = state.characters || [];
  const idx = list.findIndex((c) => c.name === name || (c.name && (c.name.includes(name) || name.includes(c.name))));
  if (idx < 0) return;
  const card = $(`#peopleGrid .person[data-idx="${idx}"]`);
  if (!card) return;
  card.scrollIntoView({ block: 'center', behavior: 'smooth' });
  card.classList.add('flash');
  setTimeout(() => card.classList.remove('flash'), 1400);
}

/* ------------------------------------------------- 人物档案（派生技能与道具） */

function hashStr(text) {
  let h = 2166136261;
  const s = String(text || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function tierOf(rank) {
  const t = String(rank || '').trim().toUpperCase();
  if (!t) return 1;
  if (t.startsWith('S')) return 4;
  if (t.startsWith('A')) return 3;
  if (t.startsWith('B')) return 2;
  if (t.startsWith('C')) return 1;
  return 0;
}

const RANK_TIER_LABEL = ['E–D', 'C', 'B', 'A', 'S'];

const NPC_SKILL_SETS = [
  { test: /执行部|快反|镇压|战斗|实战|一队|二队|三队|四队/, skills: ['近战', '射击', '索敌', '障壁', '炼身'] },
  { test: /监察|审查|情报|调查/, skills: ['洞察', '潜行', '电脑', '索敌'] },
  { test: /统战|协调|交涉|外务/, skills: ['话术', '洞察', '学力', '电脑'] },
  { test: /评议|内阁|议长|官僚|事务/, skills: ['话术', '学力', '洞察', '电脑'] },
  { test: /家族|一刀流|修验道|鸣神|师范|家老|宗家/, skills: ['近战', '炼身', '障壁', '洞察'] },
  { test: /教团|晓光|黑骸|邪|异端|叛/, skills: ['蚀弹', '潜行', '话术', '清蚀'] },
  { test: /学院|学园|高等学校|学生|校长|教师|指导|会长|部活/, skills: ['学力', '炼身', '洞察', '闪避'] },
];

/** 人物派生资料（技能/道具/概述）的版本：规则一改就把旧缓存作废重算 */
const PROFILE_VER = 3;

/** 天赋蚀能的衍生技能后缀：换个天赋就是换套名字，规则通用 */
const TALENT_SUFFIX = ['掌控', '派生', '爆发', '读解', '连携', '守护', '追击', '构筑', '压制', '渗透'];
const NPC_EXTRA_SKILLS = ['急救', '机械', '情报', '驾驶', '结界术', '蚀纹识读'];

const NPC_ITEM_RULES = [
  { test: /执行部|快反|镇压|战斗/, items: [['制式刻钢刀', '对策厅配发，E 级刻钢，刀脊有简易封止回路'], ['封晶弹匣', '三发封晶弹，打中蚀核能压一小段']] },
  { test: /监察/, items: [['监察徽记', '亮出来能让一队人停手三秒'], ['记录终端', '离线存证，删不掉']] },
  { test: /统战|协调|交涉/, items: [['交涉文书', '盖了章的那种，对方不看也得看'], ['加密通讯器', '直连本部，通话会被留档']] },
  { test: /评议|七人评议会|议长|监察部|统战部|协调部|事务官|次长/, items: [['任命状', '一纸文书，能调动一个小队'], ['私人怀表', '表盖内侧刻着名字']] },
  { test: /家族|一刀流|修验道|鸣神/, items: [['家传刻钢', '带铭文的旧刀，代代磨到现在'], ['护身符', '写着家门与忌讳']] },
  { test: /教团|晓光|黑骸|邪/, items: [['蚀兽骨饰', '戴上能听清低处的动静，也会做噩梦'], ['残页笔记', '字迹在被反复描过']] },
  { test: /学院|学园|学生|校长|教师|指导/, items: [['学生证', '进出结界塔与图书馆都靠它'], ['通学包', '装着课本、便当和一点不该带的东西']] },
];

const ABILITY_ITEM_HINTS = [
  { test: /时间|回溯|迟刻|加速/, item: ['怀表', '走得比标准时间慢半拍，指针偶尔自己回拨'] },
  { test: /天气|气象|风|雨|雷/, item: ['小型气象仪', '指针乱跳的时候，通常不是仪器坏了'] },
  { test: /矢量|动量|位移|坐标/, item: ['矢量计算器', '一块磨花了的触屏板，背后写满推演'] },
  { test: /医疗|治愈|缝合|再生/, item: ['缝合针', '泡在净银溶液里的小铁盒'] },
  { test: /剑|刃|刀/, item: ['缠布长刀', '布条下是没打磨完的刃口'] },
  { test: /枪|弹|射/, item: ['短管手枪', '枪膛里只剩一发，谁也没说为什么'] },
  { test: /影|隐|潜/, item: ['暗色外套', '兜很深，装得下一整个人的重量'] },
  { test: /言|话术|交涉|契约/, item: ['录音笔', '存着几段还没用上的对话'] },
];

function npcSkillSet(p) {
  const blob = [p.org, p.role, p.ability, p.persona, p.note].filter(Boolean).join(' ');
  const hit = NPC_SKILL_SETS.find((rule) => rule.test.test(blob));
  return hit ? hit.skills.slice() : ['洞察', '体能', '闪避', '索敌'];
}

/** 由天赋蚀能派生三条技能：`天赋·掌控` / `天赋·读解` …（名字由名字+天赋哈希固定） */
/** 天赋描述里常见的「招」：从人物备注里认出这些词，直接当招名 */
const SKILL_WORDS = [
  '雷暴', '落雷', '电弧', '闪电', '飓风', '台风', '龙卷', '冰雹', '冻风', '霜刃', '冰墙', '雪',
  '强光', '光焰', '阳炎', '火焰', '火线', '烟幕', '雾', '雨幕', '潮涌', '风刃',
  '重力', '引力', '矢量', '动量', '时间', '迟滞', '加速', '映像', '残影', '影刃',
  '刀锋', '斩击', '缝合', '缝线', '止血', '血肉', '骨刺', '藤蔓', '根须',
  '屏障', '盾', '结界', '符文', '钟声', '音爆', '铁壁', '磁力', '毒雾', '腐蚀',
  '尘爆', '沙暴', '镜面', '玻璃', '幻象', '言灵', '真言', '咒', '驱散', '净化',
  '再生', '治愈', '读心', '感知', '预知', '构筑', '陷阱', '爆破',
];

/** 常见天赋的固定拍档（描述里认不出词时用它兜底） */
const TALENT_HINTS = {
  天气术师: ['雷暴', '阳炎', '冻风'],
  闪: ['瞬杀', '残影', '居合'],
  黎明: ['强光', '净化', '破暗'],
  奇点: ['重力压制', '奇点爆发', '坍缩'],
  矢量: ['折矢', '借力', '矢量场'],
};

/** 天赋衍生技：名字取自这个人天赋描述里的具体招式，而不是「·追击」这种凑数的后缀 */
function talentSkillNames(p) {
  const ab = String(p.ability || '').replace(/[「」『』]/g, '').trim();
  if (!ab || /^(无|无能力|—|-|普通人)$/.test(ab)) return [];
  const note = String(p.note || '');
  const seed = hashStr(`${p.name}|${ab}`);
  const picked = [];
  const push = (raw) => {
    if (!raw || picked.length >= 3) return;
    // 词里带着天赋名本身就别重复（避免「奇点·奇点爆发」）
    const clean = String(raw).startsWith(ab) ? String(raw).slice(ab.length).trim() : String(raw);
    const w = clean || String(raw);
    // 单字词太含糊（「盾」「雾」），除非实在没有别的
    if (w.length === 1 && picked.length >= 0 && picked.length < 3) return;
    if (picked.some((x) => x === w || x.includes(w))) return;
    picked.push(w);
  };
  // 1) 描述里真的出现过的词：长的优先（「重力压制」胜过「重力」），同长度按出现位置
  const hits = SKILL_WORDS.filter((w) => note.includes(w))
    .map((w) => ({ w, at: note.indexOf(w) }))
    .sort((a, b) => b.w.length - a.w.length || a.at - b.at);
  hits.forEach(({ w }) => push(w));
  // 2) 天赋名的固定拍档
  const hint = TALENT_HINTS[ab] || TALENT_HINTS[ab.split('·')[0]];
  if (hint) hint.forEach((w) => push(w));
  // 3) 还缺就从后缀池里补，保证至少一门
  for (let i = 0; picked.length < 3 && i < TALENT_SUFFIX.length; i += 1) {
    push(TALENT_SUFFIX[(seed + i * 7) % TALENT_SUFFIX.length]);
  }
  return picked.map((w) => `${ab}·${w}`);
}

/** 这个人应有的全部技能名：组织组 + 天赋衍生 + 一项通用 */
function npcSkillNames(p) {
  const names = [];
  const push = (n) => { if (n && !names.includes(n)) names.push(n); };
  npcSkillSet(p).forEach(push);
  const talent = talentSkillNames(p);
  talent.forEach(push);
  push(NPC_EXTRA_SKILLS[hashStr(p.name) % NPC_EXTRA_SKILLS.length]);
  return { names, talentCount: talent.length };
}

function npcItems(p) {
  const blob = [p.org, p.role, p.ability, p.persona].filter(Boolean).join(' ');
  const out = [];
  const push = ([name, desc]) => {
    if (out.length < 3 && !out.some((it) => it.name === name)) out.push({ name, desc });
  };
  NPC_ITEM_RULES.forEach((rule) => { if (rule.test.test(blob)) rule.items.forEach(push); });
  ABILITY_ITEM_HINTS.forEach((rule) => { if (rule.test.test(blob)) push(rule.item); });
  // 教职员工别揣学生证
  if (/校长|教师|指导|部长|事务官|次长/.test(String(p.role || ''))) {
    out.forEach((it) => {
      if (it.name === '学生证') {
        it.name = '校务手册';
        it.desc = '记着课表、门禁和各教室里不能提的事';
      }
      if (it.name === '通学包') {
        it.name = '公文包';
        it.desc = '装着公文和一个保温杯';
      }
    });
  }
  if (!out.length) push(['随身物', '没什么特别的，就是一直带着']);
  return out.slice(0, 3);
}

/** 依据组织、身份、评级、天赋蚀能，派生出这位角色的技能与随身物；结果写回 p.profile 保持稳定 */
function personProfile(p) {
  if (p.profile && p.profile.v === PROFILE_VER && Array.isArray(p.profile.skills) && p.profile.skills.length) {
    return p.profile;
  }
  const tier = tierOf(p.rank);
  const flat = /^(—|-|无)/.test(String(p.rank || '').trim());
  const base = flat ? 45 : [30, 42, 54, 66, 80][tier];
  const { names, talentCount } = npcSkillNames(p);
  const skills = names.map((name, i) => {
    const jitter = (hashStr(`${p.name}|${name}`) % 9) - 4;
    const derived = i >= names.length - talentCount;
    const value = Math.max(15, Math.min(95, base + jitter - (derived ? 12 : 0)));
    return { name, value };
  });
  const items = npcItems(p);
  const faction = factionOf(p);
  const briefRole = String(p.role || '').split(/[·・,，;；]/)[0].trim();
  const rankClause = (() => {
    const a = String(p.rank || '').trim();
    const b = String(p.rank2 || '').trim();
    const valid = (v) => v && v !== '—' && v !== '-';
    if (valid(a) && valid(b) && a !== b) return `，认证 ${a}、实际 ${b}`;
    if (valid(a) || valid(b)) return `，评级 ${valid(a) ? a : b}`;
    return '';
  })();
  const summary = p.summary || `${faction}${briefRole ? `的${briefRole}` : '的人'}${p.ability && p.ability !== '无' ? `，天赋蚀能「${p.ability}」` : ''}${rankClause}。`;
  const profile = { skills, items, summary, tier: RANK_TIER_LABEL[tier], v: PROFILE_VER };
  p.profile = profile;
  return profile;
}

function factionOf(p) {
  const org = String(p.org || '').trim();
  if (!org) return '未编组';
  const head = org.split(/[·・/]/)[0].trim();
  return head || '未编组';
}

function rankText(p) {
  const a = String(p.rank || '').trim();
  const b = String(p.rank2 || '').trim();
  const valid = (v) => v && v !== '—' && v !== '-';
  if (valid(a) && valid(b) && a !== b) return `认证 ${a} · 实际 ${b}`;
  if (valid(a)) return `评级 ${a}`;
  if (valid(b)) return `评级 ${b}`;
  return '';
}

/* ---- 经验与评级：经验只推「实际战力评级」，认证评级不动 ---- */

const RANK_LADDER = [
  'E-', 'E', 'E+',
  'D-', 'D', 'D+',
  'C-', 'C', 'C+',
  'B-', 'B', 'B+',
  'A-', 'A', 'A+',
  'S-', 'S', 'S+',
];
const RANK_TIER_COST = { E: 100, D: 400, C: 800, B: 1500, A: 3000, S: 5000 };

/** '认证 A+（实际 B）' 这类写法也认，取第一个像评级的片段 */
function normRank(raw) {
  const s = String(raw || '').toUpperCase().replace(/[\s（）()]/g, '');
  const hit = s.match(/([EDCBAS])([+-])?/);
  if (!hit) return '';
  const letter = hit[1];
  const sign = hit[2] || '';
  const idx = RANK_LADDER.indexOf(letter + sign);
  return idx >= 0 ? RANK_LADDER[idx] : '';
}

function rankCostOf(idx) {
  const r = RANK_LADDER[Math.max(0, Math.min(RANK_LADDER.length - 1, idx))] || 'E-';
  return RANK_TIER_COST[r[0]] || 100;
}

/** 每张卡都补齐经验曲线：expRankIdx / exp / expCap */
function ensureExpCurve(c) {
  if (!c) return null;
  let idx = Number(c.expRankIdx);
  if (!Number.isFinite(idx)) {
    const from = normRank(c.rank2) || normRank(c.rank) || 'C';
    idx = Math.max(0, RANK_LADDER.indexOf(from));
    c.expRankIdx = idx;
    if (!c.exp) c.exp = Number(c.exp) || 0;
    c.rank2 = RANK_LADDER[idx];
  }
  idx = Math.max(0, Math.min(RANK_LADDER.length - 1, idx));
  c.expRankIdx = idx;
  c.exp = Math.max(0, Number(c.exp) || 0);
  c.expCap = idx >= RANK_LADDER.length - 1 ? rankCostOf(idx) : rankCostOf(idx + 1);
  c.rank2 = RANK_LADDER[idx];
  return c;
}

function expLineOf(c) {
  if (!c) return '';
  ensureExpCurve(c);
  const max = RANK_LADDER.length - 1;
  const tail = c.expRankIdx >= max ? '（已到顶）' : '';
  return `${c.exp} / ${c.expCap}${tail}`;
}

function abilityNoteOf(p) {
  if (p.abilityNote) return p.abilityNote;
  const ab = String(p.ability || '').trim();
  const note = String(p.note || '');
  if (!ab || ab === '无' || !note) return '';
  const idx = note.indexOf(ab);
  if (idx < 0) return '';
  // 取「能力名」之后到第一个句号之间的那段当效果说明
  const rest = note.slice(idx + ab.length).replace(/^[」』”"\'】\s：:，,、]+/, '');
  const m = rest.match(/^[^。；\n]{6,160}/);
  return m ? m[0].trim() : '';
}

function factionIndex() {
  const map = new Map();
  (state.characters || []).forEach((p) => {
    if (!p.name) return;
    const key = factionOf(p);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(p);
  });
  return [...map.entries()]
    .map(([name, members]) => ({
      name,
      members: members.sort((a, b) => tierOf(b.rank) - tierOf(a.rank) || String(a.name).localeCompare(String(b.name), 'zh')),
    }))
    .sort((a, b) => b.members.length - a.members.length || a.name.localeCompare(b.name, 'zh'));
}

function findPerson(name) {
  const list = state.characters || [];
  return list.find((p) => p.name === name)
    || list.find((p) => p.name && (p.name.includes(name) || name.includes(p.name)))
    || null;
}

function openPersonDetail(name, from = '') {
  const p = findPerson(name);
  if (!p) return;
  if (from) $('#personModal').dataset.from = from;
  else if (!$('#factionModal').hidden) $('#personModal').dataset.from = 'faction';
  else if (!$('#peopleModal').hidden) $('#personModal').dataset.from = 'people';
  else delete $('#personModal').dataset.from;
  $('#factionModal').hidden = true;
  $('#peopleModal').hidden = true;
  const prof = personProfile(p);
  const aff = Number(p.affinity) || 0;
  const tags = [factionOf(p), p.role, rankText(p)].filter(Boolean);
  $('#personModal').dataset.name = p.name;
  $('#personDetailTitle').textContent = p.name || '人物';
  $('#personDetailBody').innerHTML = `
    <div class="npc-grid">
      <div class="npc-left">
        <button class="npc-portrait" type="button" id="btnNpcPortrait" title="${p.image ? '点开看大图' : '点击上传立绘'}">
          ${p.image ? `<img src="${esc(thumb(p.image, 480))}" alt="${esc(p.name)}" />` : `<span class="npc-ph">${esc((p.name || '?').slice(0, 1))}</span><i>＋上传立绘</i>`}
        </button>
        ${p.image ? `<button class="link-btn" type="button" data-upload="${esc(p.name)}">换立绘</button>` : ''}
        <h3>${esc(p.name)}</h3>
        <div class="npc-tags">${tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
        <div class="npc-aff">
          <div class="npc-aff-top"><span>好感度</span><b>${esc(affinityLabel(aff))} ${aff}</b></div>
          <div class="aff-bar"><i style="width:${aff}%"></i></div>
          <p class="npc-aff-desc">${esc(affinityTier(aff).tier.desc)}</p>
          ${(() => {
            const s = affinitySensitivity(p);
            if (s.key === 'norm') return '';
            const up = Math.max(1, Math.round(5 * s.mult));
            const down = -Math.max(1, Math.round(5 * (2 - s.mult)));
            return `<p class="npc-aff-sens">${esc(s.name)}：别人一句好话 +5，${esc(p.name)} 只 ${up > 0 ? '+' : ''}${up}；别人被冒犯 −5，${esc(p.name)} ${down}</p>`;
          })()}
          <p class="npc-mood">此刻心情：<b>${esc(moodOf(p).name)}</b> —— ${esc(moodOf(p).hint)}</p>
          <div class="npc-graph-line">
            <button class="btn tiny ghost" type="button" data-graph="${esc(p.name)}">看关系网</button>
            <span class="muted small">${(() => { const ls = linksOf(p.name); return ls.length ? ls.slice(0, 3).map((l) => `${esc(l.to)}（${esc(linkKindName(l.kind))}）`).join('、') + (ls.length > 3 ? ` 等 ${ls.length} 条` : '') : '还没有记录的关系'; })()}</span>
          </div>
        </div>
        ${canBond(p) ? `<button class="btn tiny primary bond-btn" type="button" data-bond="${esc(p.name)}">听他说说过去</button>` : ''}
        ${p.bond ? '<p class="muted small">已经交过心了。</p>' : ''}
      </div>
      <div class="npc-right">
        <div class="pf-block">
          <h4>关系</h4>
          ${(() => {
            const rel = relationOf(p);
            const reached = rel.reached.map((s) => `<li><b>${s.at}+</b>${esc(s.text)}</li>`).join('');
            const next = rel.next ? `<p class="rel-next">还差 ${rel.next.at - rel.aff} 点好感：${esc(rel.next.text)}</p>` : '<p class="rel-next done">已经走到这一步了。</p>';
            return `<div class="rel-box"><div class="rel-head"><b>${esc(rel.rule.name)}</b><span>${esc(rel.rule.need)}</span></div>
              ${reached ? `<ul class="rel-steps">${reached}</ul>` : ''}${next}</div>`;
          })()}
        </div>
        <div class="pf-block">
          <h4>概述</h4>
          <p class="pf-text">${esc(prof.summary)}</p>
        </div>
        ${p.ability && p.ability !== '无' ? `<div class="pf-block">
          <h4>天赋蚀能</h4>
          <div class="pf-talent"><b>「${esc(p.ability)}」</b><p>${esc(abilityNoteOf(p) || '这条来自剧本里的人物表，具体效果以守秘人的叙述为准。')}</p></div>
        </div>` : ''}
        <div class="pf-block">
          <h4>技能 <small class="muted">按「${esc(prof.tier)}」档推算，可到「改资料」里调整</small></h4>
          <div class="npc-skills">
            ${prof.skills.map((s) => `<span class="pf-skill">${esc(s.name)} <b>${s.value}</b></span>`).join('')}
          </div>
        </div>
        <div class="pf-block">
          <h4>随身道具</h4>
          <div class="npc-items">
            ${prof.items.map((it) => `<div class="npc-item"><b>${esc(it.name)}</b><span>${esc(it.desc)}</span></div>`).join('')}
          </div>
        </div>
        ${p.persona ? `<div class="pf-block">
          <h4>性格</h4>
          <p class="pf-text persona">${esc(p.persona)}</p>
        </div>` : ''}
        <div class="pf-block">
          <h4>备注 <small class="muted">剧本原文，可直接改</small></h4>
          <textarea class="npc-note" id="npcNote" rows="5" placeholder="剧本里的那一段描述、关系和把柄…">${esc(p.note || '')}</textarea>
        </div>
      </div>
    </div>`;
  $('#personModal').hidden = false;
}

/* ---------------------------------------------------------- 新增 / 编辑人物 */

function parsePersonLine(raw) {
  const text = String(raw || '').replace(/\r/g, '').trim();
  if (!text) return null;
  const out = {};
  const segs = text.split(/[｜|,，;；、]/).map((s) => s.trim()).filter(Boolean);
  if (segs.length >= 2) {
    out.name = segs[0];
    out.org = segs[1];
    out.role = segs[2] || '';
    const rankSeg = segs.find((s) => /^[SABCDE][+\-−]?$/i.test(s));
    if (rankSeg) out.rank = rankSeg;
    const rest = segs.filter((s) => s !== out.name && s !== out.org && s !== out.role && s !== rankSeg);
    if (rest[0]) out.ability = rest[0].replace(/[「」『』]/g, '');
    // 一句话里剩下的部分，既当性格也当备注
    out.persona = rest.slice(1).join('；');
    out.note = out.persona;
  }
  if (!out.name) {
    const head = text.split(/[，。、,;；]/)[0].trim();
    out.name = head.slice(0, 12);
  }
  if (!out.rank) {
    const m = text.match(/(?:认证|评级|评定|等级)\s*(?:为|是|[:：])?\s*([SABCDE][+\-−]?)/i);
    if (m) out.rank = m[1];
  }
  if (!out.ability) {
    const m = text.match(/(?:天赋蚀能|天赋|能力)\s*[「『“"']?\s*([^」』”"'，。、\s]{2,12})/);
    if (m) out.ability = m[1];
  }
  if (!out.org) {
    const m = text.match(/([\u4e00-\u9fa5]{2,14}?(?:对策厅|学院|学园|高等学校|大学|教团|会|组|家|队|部))/);
    if (m) out.org = m[1];
  }
  if (!out.role) {
    const m = text.match(/(校长|副校长|教师|指导|会长|副会长|队长|副队长|部长|次长|议长|队长|班长|学生|研究员|执行者|监察官)/);
    if (m) out.role = m[1];
  }
  if (!out.note) out.note = text.length > 12 ? text.slice(0, 120) : '';
  return out;
}

function openPersonForm(name) {
  const p = name ? findPerson(name) : null;
  $('#personFormTitle').textContent = p ? `改资料 · ${p.name}` : '新增人物';
  $('#pfLine').value = '';
  $('#pfHint').textContent = '';
  $('#pfName').value = p ? p.name : '';
  $('#pfOrg').value = p ? p.org || '' : '';
  $('#pfRole').value = p ? p.role || '' : '';
  $('#pfRank').value = p ? p.rank || '' : '';
  $('#pfAbility').value = p ? p.ability || '' : '';
  $('#pfNote').value = p ? p.persona || '' : '';
  $('#pfDesc').value = p ? p.note || '' : '';
  $('#pfAff').value = p ? Number(p.affinity) || 0 : 20;
  $('#pfAffVal').textContent = $('#pfAff').value;
  if ($('#pfRel')) $('#pfRel').value = (p && p.rel) || '';
  if ($('#pfSens')) $('#pfSens').value = (p && p.affSens) || '';
  $('#personFormModal').dataset.edit = p ? p.name : '';
  fillFactionOptions();
  if ($('#pfOrgPick')) $('#pfOrgPick').value = ($('#pfOrg').value || '').trim();
  $('#personFormModal').hidden = false;
  refreshPersonLoadout();
  setTimeout(() => $('#pfLine').focus(), 60);
}

/** 「组织」下拉：把剧本里已有的势力名灌进 datalist + select，既能选也能自己写 */
function fillFactionOptions() {
  const names = factionIndex().map((f) => f.name).filter(Boolean);
  const box = $('#factionOptions');
  if (box) box.innerHTML = names.map((n) => `<option value="${esc(n)}"></option>`).join('');
  const pick = $('#pfOrgPick');
  if (pick) {
    const cur = ($('#pfOrg')?.value || '').trim();
    pick.innerHTML = `<option value="">（自己敲 / 留空 = 未编组）</option>${
      names.map((n) => `<option value="${esc(n)}"${n === cur ? ' selected' : ''}>${esc(n)}</option>`).join('')
    }`;
  }
}

function refreshPersonLoadout() {
  const box = $('#pfLoadout');
  if (!box) return;
  const draft = {
    name: $('#pfName').value.trim() || '这个人物',
    org: $('#pfOrg').value.trim(),
    role: $('#pfRole').value.trim(),
    rank: $('#pfRank').value.trim(),
    ability: $('#pfAbility').value.trim(),
    persona: $('#pfNote').value.trim(),
  };
  const prof = personProfile(draft);
  box.innerHTML = `
    <div class="loadout-row"><span>技能</span>
      <div class="loadout-chips">${prof.skills.map((s) => `<em>${esc(s.name)} ${s.value}</em>`).join('')}</div>
    </div>
    <div class="loadout-row"><span>道具</span>
      <div class="loadout-chips">${prof.items.map((it) => `<em title="${esc(it.desc)}">${esc(it.name)}</em>`).join('')}</div>
    </div>`;
}

function applyPersonLine() {
  const data = parsePersonLine($('#pfLine').value);
  if (!data) {
    $('#pfHint').textContent = '先写一句话，比如：清水五十环｜对策厅第一镇压队｜副队长｜B+｜矢量｜怕麻烦的老油条';
    return;
  }
  if (data.name) $('#pfName').value = data.name;
  if (data.org) $('#pfOrg').value = data.org;
  if (data.role) $('#pfRole').value = data.role;
  if (data.rank) $('#pfRank').value = data.rank;
  if (data.ability) $('#pfAbility').value = data.ability;
  if (data.persona) $('#pfNote').value = data.persona;
  if (data.note) $('#pfDesc').value = data.note;
  const got = [
    data.name && '姓名', data.org && '组织', data.role && '身份',
    data.rank && '评级', data.ability && '天赋蚀能', data.persona && '性格',
  ].filter(Boolean);
  $('#pfHint').textContent = got.length ? `已认出：${got.join('、')}` : '没认出什么，手动填也行';
  refreshPersonLoadout();
}

function savePersonForm() {
  const name = $('#pfName').value.trim();
  if (!name) {
    $('#pfHint').textContent = '至少要有名字';
    return;
  }
  const editName = $('#personFormModal').dataset.edit;
  state.characters = state.characters || [];
  let p = editName ? findPerson(editName) : null;
  if (!p) {
    p = { name, image: '', manual: true, affinity: 20, scene: currentScenario() ? currentScenario().key : '' };
    state.characters.push(p);
  }
  p.name = name;
  p.org = $('#pfOrg').value.trim();
  p.role = $('#pfRole').value.trim();
  p.rank = $('#pfRank').value.trim();
  if (!p.rank2) p.rank2 = p.rank;
  p.ability = $('#pfAbility').value.trim();
  p.persona = $('#pfNote').value.trim();
  p.personaDirty = true;
  p.note = $('#pfDesc').value.trim() || p.persona;
  p.affinity = clampInt($('#pfAff').value, 0, 100);
  p.rel = $('#pfRel')?.value || '';
  const sensPick = $('#pfSens')?.value || '';
  if (sensPick) p.affSens = sensPick; else delete p.affSens;
  p.profile = null; // 资料变了，技能与道具重算
  personProfile(p);
  $('#personFormModal').hidden = true;
  renderPeople();
  if (!$('#personModal').hidden && $('#personModal').dataset.name === p.name) openPersonDetail(p.name);
  persist();
  toast(editName ? '人物资料已更新' : `已加入 ${p.name}`);
}

/* ------------------------------------------------------------- 势力一览 */

/* ------------------------------------------------------------ 伙伴 / 大图 */

function openAllies() {
  runtime.allyMin = ALLY_MIN;
  renderAllies();
  $('#allyModal').hidden = false;
}

function allyDetailHtml(p) {
  const prof = personProfile(p);
  const aff = Number(p.affinity) || 0;
  const rel = relationOf(p);
  const tags = [factionOf(p), p.role, rankText(p)].filter(Boolean);
  const skills = (prof.skills || [])
    .map((s) => `<span class="chip">${esc(s.name)} ${s.value}</span>`)
    .join('');
  const items = (prof.items || [])
    .map((it) => `<li><b>${esc(it.name)}</b><span>${esc(it.desc || '')}</span></li>`)
    .join('');
  const reached = rel.reached.map((s) => `<li><b>${s.at}+</b>${esc(s.text)}</li>`).join('');
  const next = rel.next
    ? `<p class="rel-next">还差 ${rel.next.at - aff} 点好感：${esc(rel.next.text)}</p>`
    : '<p class="rel-next done">已经走到这一步了。</p>';
  return `
    <div class="ad-top">
      <button class="ad-face" type="button" data-zoom="${esc(p.image || '')}" title="${p.image ? '点开看大图' : ''}">
        ${p.image ? `<img src="${esc(thumb(p.image, 480))}" alt="${esc(p.name)}" />` : `<span class="npc-ph">${esc((p.name || '?').slice(0, 1))}</span>`}
      </button>
      <div class="ad-who">
        <h3>${esc(p.name)}</h3>
        <div class="npc-tags">${tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
        <div class="npc-aff">
          <div class="npc-aff-top"><span>好感度</span><b>${esc(affinityLabel(aff))} ${aff}</b></div>
          <div class="aff-bar"><i style="width:${aff}%"></i></div>
          <p class="npc-aff-desc">${esc(affinityTier(aff).tier.desc)}</p>
        </div>
      </div>
    </div>
    <div class="pf-block">
      <h4>关系</h4>
      <div class="rel-box">
        <div class="rel-head"><b>${esc(rel.rule.name)}</b><span>${esc(rel.rule.need)}</span></div>
        ${reached ? `<ul class="rel-steps">${reached}</ul>` : ''}${next}
      </div>
    </div>
    <div class="pf-block"><h4>概述</h4><p class="pf-text">${esc(prof.summary)}</p></div>
    ${p.ability && p.ability !== '无' ? `<div class="pf-block"><h4>天赋蚀能</h4>
      <div class="pf-talent"><b>「${esc(p.ability)}」</b><p>${esc(abilityNoteOf(p) || '以守秘人的叙述为准。')}</p></div></div>` : ''}
    <div class="pf-block"><h4>技能</h4><div class="chip-row">${skills || '<span class="muted">—</span>'}</div></div>
    <div class="pf-block"><h4>随身道具</h4><ul class="ad-items">${items || '<li><span>—</span></li>'}</ul></div>
    ${p.persona ? `<div class="pf-block"><h4>性格</h4><p class="pf-text persona">${esc(p.persona)}</p></div>` : ''}
    ${p.note ? `<div class="pf-block"><h4>备注</h4><p class="pf-text">${esc(p.note)}</p></div>` : ''}
  `;
}

function showAllyDetail(name) {
  const p = findPerson(name);
  if (!p) return;
  runtime.allyPick = p.name;
  $('#allyDetail').innerHTML = allyDetailHtml(p);
  $('#allyDetail').scrollTop = 0;
  $$('#allyGrid .ally-card').forEach((el) => {
    el.classList.toggle('on', el.dataset.person === p.name);
  });
}

function renderAllies() {
  const min = clampInt(Number(runtime.allyMin ?? ALLY_MIN) || 0, 0, 100);
  const list = (state.characters || [])
    .filter((p) => p.name)
    .map((p) => ({ p, aff: Number(p.affinity) || 0 }))
    .filter((x) => x.aff >= min)
    .sort((a, b) => b.aff - a.aff);
  const who = $('#allyCount');
  if (who) who.textContent = `${list.length} 人`;
  const grid = $('#allyGrid');
  if (!grid) return;
  if (!list.length) {
    grid.innerHTML = `<p class="empty muted">还没有好感到 ${min} 的人。这一栏只收「信任」以上：多说几句人话、帮过忙、共过患难，就会有人挪进来。</p>`;
    const detail = $('#allyDetail');
    if (detail) detail.innerHTML = '<p class="empty muted">点左边的卡，资料就显示在这里。</p>';
    return;
  }
  grid.innerHTML = list
    .map(({ p, aff }) => {
      const rel = relationOf(p);
      const prof = personProfile(p);
      const top = (prof.skills || []).slice(0, 2).map((s) => `${s.name} ${s.value}`).join(' · ');
      return `<button class="ally-card${runtime.allyPick === p.name ? ' on' : ''}" type="button" data-person="${esc(p.name)}">
        <span class="ally-face">${p.image ? `<img src="${esc(thumb(p.image, 480))}" alt="" />` : esc(p.name.slice(0, 1))}</span>
        <span class="ally-body">
          <b>${esc(p.name)}</b>
          <i>${esc(rankText(p) || '未评级')} · ${esc(p.org || '未编组')}</i>
          <i class="ally-role">${esc(p.role || '')}</i>
          <span class="ally-aff">
            <span class="ally-bar"><i style="width:${aff}%"></i></span>
            <em>${esc(affinityLabel(aff))} ${aff}</em>
          </span>
          <span class="ally-rel">${esc(rel.rule.name)}${rel.next ? ` · 还差 ${rel.next.at - aff} 点` : ' · 已到最后一步'}</span>
          ${top ? `<span class="ally-skills">${esc(top)}</span>` : ''}
        </span>
      </button>`;
    })
    .join('');
  if (runtime.allyPick && list.some((x) => x.p.name === runtime.allyPick)) {
    showAllyDetail(runtime.allyPick);
  } else if (list.length) {
    showAllyDetail(list[0].p.name);
  }
}

function openLightbox(src, owner) {
  if (!src) return;
  const img = $('#lightboxImg');
  const hint = $('#lightboxHint');
  const up = $('#btnLightboxUpload');
  runtime.lightboxOwner = owner || null;
  img.style.width = '';
  if (hint) hint.hidden = true;
  if (up) up.hidden = true;
  img.onload = () => {
    // 早期上传的图被压到 480 长边，硬放大只会更糊：最多放到 1.2 倍，并提示重传
    if (img.naturalWidth && img.naturalWidth < 760) {
      img.style.width = `${Math.round(img.naturalWidth * 1.2)}px`;
      if (hint) {
        hint.hidden = false;
        hint.textContent = `这张图只有 ${img.naturalWidth}×${img.naturalHeight}，是早期上传时被压小的。想要清晰，重新传一次原图（现在会存到 1600px）。`;
      }
      if (up && owner) up.hidden = false;
    }
  };
  img.src = withVer(fullSrc(src));
  $('#lightbox').hidden = false;
}

function closeLightbox() {
  const box = $('#lightbox');
  if (!box) return;
  box.hidden = true;
  $('#lightboxImg').removeAttribute('src');
}

function openFactions() {
  renderFactions();
  $('#factionModal').hidden = false;
}

function renderFactions() {
  const groups = factionIndex();
  const total = (state.characters || []).filter((p) => p.name).length;
  $('#factionWho').textContent = `${groups.length} 个势力 · ${total} 人`;
  if (!groups.length) {
    $('#factionList').innerHTML = '<p class="empty">这个剧本还没有登记人物。</p>';
    $('#factionBody').innerHTML = '';
    return;
  }
  const cur = $('#factionModal').dataset.faction || groups[0].name;
  $('#factionList').innerHTML = groups
    .map((g) => `
      <button class="faction-item${g.name === cur ? ' active' : ''}" type="button" data-faction="${esc(g.name)}">
        <b>${esc(g.name)}</b>
        <span>${g.members.length} 人</span>
      </button>`)
    .join('');
  const group = groups.find((g) => g.name === cur) || groups[0];
  $('#factionModal').dataset.faction = group.name;
  $('#factionTitle').textContent = group.name;
  $('#factionBody').innerHTML = `<div class="faction-grid">${group.members.map((p) => {
    const aff = Number(p.affinity) || 0;
    return `
      <button class="faction-card" type="button" data-person="${esc(p.name)}">
        <span class="faction-face">${p.image ? `<img src="${esc(thumb(p.image, 480))}" alt="" />` : esc((p.name || '?').slice(0, 1))}</span>
        <span class="faction-info">
          <b>${esc(p.name)}</b>
          <i>${esc([p.role, rankText(p)].filter(Boolean).join(' · ') || '—')}</i>
          <span class="faction-aff">${esc(affinityLabel(aff))} ${aff}</span>
        </span>
      </button>`;
  }).join('')}</div>`;
}

function addPerson() {
  openPersonForm('');
}

/* ---------------------------------------------------------- 角色卡 */

/* ------------------------------------------------------------ 角色档案 */

function profileRelList(c) {
  return (state.characters || [])
    .filter((p) => p.name && p.name !== c.name)
    .map((p) => ({ ...p, aff: Number(p.affinity) || 0 }))
    .sort((a, b) => b.aff - a.aff)
    .slice(0, 8);
}

function renderProfile() {
  const c = state.character;
  const sys = systemOf(c);
  const acad = sys.key === 'academy';
  ensureInventory(c);
  const bonus = itemBonus(c);
  const portrait = c.image
    ? `<img src="${esc(withVer(c.image))}" alt="${esc(c.name)}" />`
    : `<div class="profile-ph"><span>${esc((c.name || '?').slice(0, 1))}</span><i>＋上传立绘</i></div>`;

  const vitals = sys.vitalRows
    .map(([key, label, maxKey]) => {
      const max = maxKey ? maxOf(c, maxKey) : 99;
      const pct = Math.max(0, Math.min(100, ((Number(c[key]) || 0) / Math.max(1, max)) * 100));
      return `<div class="pf-vital">
        <div class="pf-vital-top"><span>${label}</span><b>${maxKey ? `${c[key] ?? 0} / ${max}` : (c[key] ?? 0)}</b></div>
        <div class="bar ${key}"><i style="width:${pct}%"></i></div>
      </div>`;
    })
    .join('');

  const attrs = sys.attrs
    .map(([key, cn]) => `<div class="pf-attr"><span>${cn}</span><b>${c.attrs[key] ?? 0}</b></div>`)
    .join('');

  const equip = ['weapon', 'armor', 'accessory', 'tool']
    .map((slot) => {
      const name = c.equipment[slot] || '';
      return `<div class="pf-equip${name ? '' : ' empty'}"><span>${equipSlotLabel(slot)}</span><b>${esc(name || '空')}</b></div>`;
    })
    .join('');

  const bag = c.items.length
    ? c.items.map((it) => `<span class="bag-tag">${esc(it.name)}${it.qty > 1 ? ` ×${it.qty}` : ''}</span>`).join('')
    : '<span class="bag-tag empty">行囊是空的</span>';

  const groups = groupSkills(c, sys.key)
    .map(([label, rows]) => `
      <div class="pf-skill-group">
        <span class="pf-group-label">${esc(label)}</span>
        ${rows.map(([name, value]) => {
          const base = Number(c.skills[name]) || 0;
          const plus = value - base;
          return `<span class="pf-skill">${esc(name)} <b>${base}${plus > 0 ? `<em>+${plus}</em>` : ''}</b></span>`;
        }).join('')}
      </div>`)
    .join('');

  const rels = profileRelList(c);
  const relHtml = rels.length
    ? rels.map((p) => `
        <div class="pf-rel" data-cast="${esc(p.name)}">
          <span class="pf-rel-face">${p.image ? `<img src="${esc(thumb(p.image, 480))}" alt="" />` : esc(p.name.slice(0, 1))}</span>
          <span class="pf-rel-body">
            <b>${esc(p.name)}</b>
            <i>${esc([p.role, p.org].filter(Boolean).join(' · ') || '—')}</i>
            <span class="aff-bar"><i style="width:${p.aff}%"></i></span>
          </span>
          <span class="pf-rel-aff">${esc(affinityLabel(p.aff))} ${p.aff}</span>
        </div>`).join('')
    : '<p class="muted small">这个剧本还没有登记别的人物。</p>';

  const talentBlock = acad && c.talent
    ? `<div class="pf-block">
        <h4>天赋蚀能</h4>
        <div class="pf-talent"><b>「${esc(c.talent)}」</b><p>${esc(c.talentNote || '（还没有写说明）')}</p></div>
      </div>`
    : '';

  $('#profileBody').innerHTML = `
    <div class="pf-grid">
      <div class="pf-left">
        <button class="pf-portrait" type="button" id="btnProfilePortrait" title="${c.image ? '点开看大图' : '点击上传立绘'}">${portrait}</button>
        ${c.image ? '<button class="link-btn" type="button" id="btnProfileUpload">换立绘</button>' : ''}
        <div class="pf-name">
          <h3>${esc(c.name)}</h3>
          <p>${esc([c.occupation, `${c.age} 岁`].filter(Boolean).join(' · '))}</p>
        </div>
        ${acad ? `<div class="pf-tags">
          <span>${esc(c.school || '未登记学院')}</span>
          <span class="pf-rank">评级 ${esc(c.rank || '—')}</span>
        </div>` : ''}
        <div class="pf-vitals">${vitals}</div>
        <div class="pf-money">
          <span>货币</span><b>${(Number(c.money) || 0).toLocaleString('zh-CN')} ${currencyOf(c)}</b>
          <em>防御 ${bonus.def}${bonus.atk ? ` · 攻击 ${bonus.atk}` : ''}</em>
        </div>
      </div>

      <div class="pf-right">
        ${talentBlock}

        <div class="pf-block">
          <h4>属性</h4>
          <div class="pf-attrs">${attrs}</div>
        </div>

        <div class="pf-block">
          <h4>技能</h4>
          <div class="pf-skills">${groups}</div>
        </div>

        <div class="pf-block">
          <h4>装备与行囊</h4>
          <div class="pf-equips">${equip}</div>
          <div class="pf-bag">${bag}</div>
        </div>

        ${c.background ? `<div class="pf-block"><h4>人物背景</h4><p class="pf-text">${esc(c.background)}</p></div>` : ''}
        ${c.persona ? `<div class="pf-block"><h4>性格与说话方式</h4><p class="pf-text">${esc(c.persona)}</p></div>` : ''}

        <div class="pf-block">
          <h4>人物关系</h4>
          <div class="pf-rels">${relHtml}</div>
        </div>
      </div>
    </div>
  `;
}

function openProfile() {
  renderProfile();
  $('#profileModal').hidden = false;
}

function openIdentity() {
  fillIdentity(state.character);
  $('#idParseHint').textContent = '';
  $('#idPaste').value = '';
  $('#identityModal').hidden = false;
}

function fillIdentity(c, patch = null) {
  const sys = systemOf(c);
  const acad = sys.key === 'academy';
  $$('#identityModal .id-academy-only').forEach((el) => { el.hidden = !acad; });
  const set = (sel, value) => { const el = $(sel); if (el) el.value = value == null ? '' : value; };
  set('#idName', patch?.name ?? c.name);
  set('#idAge', patch?.age ?? c.age ?? 16);
  set('#idOcc', patch?.occupation ?? c.occupation);
  set('#idSchool', patch?.school ?? c.school);
  set('#idRank', patch?.rank ?? c.rank);
  set('#idTalent', patch?.talent ?? c.talent);
  set('#idTalentNote', patch?.talentNote ?? c.talentNote);
  set('#idBackground', patch?.background ?? c.background);
  set('#idPersona', patch?.persona ?? c.persona);
  $('#idAttrs').innerHTML = `<span class="id-attr-hint">属性：按角色卡自己调；卡里没写数值，就先沿用现在这组。</span>` + sys.attrs
    .map(([key, cn]) => `
      <label class="id-attr">${cn}
        <input type="number" min="1" max="99" data-idattr="${key}" value="${patch?.attrs?.[key] ?? c.attrs[key] ?? 0}" />
      </label>`)
    .join('');
}

/** 从一段自由格式的角色卡里认出能认的字段，认不出的留给玩家手填 */
function parseCardText(raw) {
  const text = String(raw || '').replace(/\r/g, '').trim();
  if (text.length < 2) return null;
  const out = {};

  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const head = (lines[0] || '').replace(/[，。、,;；:：].*$/, '').trim();
  if (head && head.length <= 12 && !/^(角色|人物|姓名|调查员|蚀能者)/.test(head)) out.name = head;

  const age = text.match(/(\d{1,2})\s*岁/);
  if (age) out.age = clampInt(age[1], 10, 99);

  const grade = text.match(/(一年级|二年级|三年级|四年级)/);
  if (grade) out.occupation = grade[1];

  const school = text.match(/([\u4e00-\u9fa5]{2,12}?(?:高等学院|学院|学园|大学|高校))/);
  if (school) out.school = school[1].replace(/^(?:寄读于|就读于|现读于|就读|寄读|现读|转入|考入|来自|在|于)/, '').trim();

  const rank = text.match(/(?:认证|评级|评定|等级)\s*(?:为|是|[:：])?\s*([SABCDE][+\-−]?)/) || text.match(/([SABCDE][+\-−]?)\s*级/);
  if (rank) out.rank = rank[1].replace('−', '-');

  const talent = text.match(/天赋蚀能\s*[「『“"']?\s*([^」』”"'，。、\s]{2,12})/);
  if (talent) {
    out.talent = talent[1];
    const rest = text.slice(talent.index + talent[0].length);
    const body = rest.replace(/^[」』”"']\s*/, '').split(/[。\n]/)[0] || '';
    if (body.trim()) out.talentNote = body.trim().slice(0, 160);
  }

  const section = (startRe, endRe) => {
    const at = text.search(startRe);
    if (at < 0) return '';
    const rest = text.slice(at).replace(startRe, '');
    const stop = endRe ? rest.search(endRe) : -1;
    return (stop < 0 ? rest : rest.slice(0, stop)).trim();
  };
  out.background = section(/(?:人物)?背景[：:\s]*/, /性格(?:描述|特点)?[：:\s]*/);
  out.persona = section(/性格(?:描述|特点)?[：:\s]*/, null);

  return Object.keys(out).length ? out : null;
}

function applyIdentity() {
  const c = state.character;
  const acad = systemOf(c).key === 'academy';
  const val = (sel) => ($(sel)?.value || '').trim();

  if (val('#idName')) c.name = val('#idName');
  c.age = clampInt(val('#idAge') || c.age || 16, 10, 99);
  c.occupation = val('#idOcc');
  if (acad) {
    c.school = val('#idSchool');
    c.rank = val('#idRank');
    c.talent = val('#idTalent');
    c.talentNote = val('#idTalentNote');
  }
  c.background = val('#idBackground');
  c.persona = val('#idPersona');

  $$('#idAttrs [data-idattr]').forEach((el) => {
    const key = el.dataset.idattr;
    c.attrs[key] = clampInt(el.value, 1, 99);
  });
  const derived = deriveFor(c);
  c.hpMax = derived.hp;
  c.mpMax = derived.mp;
  c.sanMax = derived.san;
  c.hp = Math.min(Number(c.hp) || c.hpMax, c.hpMax);
  c.mp = Math.min(Number(c.mp) || c.mpMax, c.mpMax);
  c.san = Math.min(Number(c.san) || c.sanMax, c.sanMax);

  syncCharacters();
  renderChapter();
  renderSheet();
  renderVitals();
  if (!$('#peopleModal').hidden) renderPeople();
  persist();
  $('#identityModal').hidden = true;
  renderProfile();
  $('#profileModal').hidden = false;
  toast(`已换成「${c.name}」`);
}

/* 图片：压缩后上传，返回可访问的地址 */
function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result || ''));
    fr.onerror = () => reject(new Error('读取图片失败'));
    fr.readAsDataURL(file);
  });
}

function shrinkImage(file, max = 1600) {
  return readAsDataURL(file).then(
    (dataUrl) =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          if (scale >= 1 && dataUrl.length < 2400000) {
            resolve(dataUrl);
            return;
          }
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.9));
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
      }),
  );
}

function pickImageFile(cb) {
  const input = $('#filePicker');
  if (!input) return;
  input.value = '';
  input.onchange = async () => {
    const file = input.files && input.files[0];
    if (!file) return;
    try {
      const dataUrl = await shrinkImage(file, 1600);
      const res = await fetch('/api/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl }),
      });
      const info = await res.json();
      if (!res.ok) throw new Error(info.message || '上传失败');
      cb(info.url);
    } catch (err) {
      toast('上传失败：' + (err.message || err));
    }
  };
  input.click();
}

// 谁在用这张图：返回人物名，没有就空
function assetOwner(url) {
  if (!url) return '';
  if (state.character && state.character.image === url) return state.character.name || '你';
  const hit = (state.characters || []).find((c) => c.image === url);
  return hit ? hit.name : '';
}

let galleryTarget = null;

async function openGallery(cb) {
  galleryTarget = cb;
  $('#galleryGrid').innerHTML = '<p class="hint-text">正在读取已上传的图片…</p>';
  $('#galleryModal').hidden = false;
  let list = [];
  try {
    const res = await fetch('/api/assets');
    const info = await res.json();
    list = info.assets || [];
  } catch {
    list = [];
  }
  if (!list.length) {
    $('#galleryGrid').innerHTML =
      '<p class="hint-text">还没有上传过图片。点上面的「上传新图」选一张。</p>';
    return;
  }
  $('#galleryGrid').innerHTML = list
    .map((a) => {
      const owner = assetOwner(a.url);
      return `<button class="g-item${owner ? ' used' : ''}" data-url="${a.url}" title="${owner ? '正在被「' + esc(owner) + '」使用' : '点一下就用它'}">
        <img src="${a.url}" alt="" loading="lazy" />
        ${owner ? `<span class="g-used">${esc(owner)}</span>` : ''}
      </button>`;
    })
    .join('');
}

function closeGallery() {
  $('#galleryModal').hidden = true;
  galleryTarget = null;
}

// 选立绘：先看已上传的图，也可以现场传一张
function pickImage(cb) {
  openGallery(cb);
}

/* ------------------------------------------------------------ 技能面板 */

function openSkills() {
  renderSkills();
  $('#skillModal').hidden = false;
}

/** 后来学到的、名字带天赋前缀的技能（`矢量的衍生·守护`）也算衍生 */
function isTalentSkill(c, name) {
  const talent = String(c?.talent || '').trim();
  if (!talent || !name) return false;
  if ((c.derivedExtra || []).includes(name)) return true;
  if (name.startsWith(`${talent}·`) || name.startsWith(`${talent}・`)) return true;
  // 模型不一定守命名，含「衍生」「·」且和天赋同源的也算
  if (/衍生/.test(name)) return true;
  if (name.includes('·') && name.split('·')[0].slice(0, 2) === talent.slice(0, 2)) return true;
  return false;
}

function dynamicBranches(c) {
  const out = [];
  Object.entries(c.skills || {}).forEach(([name, value]) => {
    if (!isTalentSkill(c, name)) return;
    out.push({
      name,
      cost: 1,
      desc: (c.skillNotes && c.skillNotes[name]) || '在实战里长出来的一手，能单独施展。',
      locked: false,
      learned: true,
      value: Number(value) || 0,
      need: null,
      cur: Number(value) || 0,
    });
  });
  return out;
}

function renderSkills() {
  const c = state.character;
  ensureInventory(c);
  const sys = systemOf(c);
  const body = $('#skillBody');
  if (!body) return;

  const learned = sys.key === 'academy' ? dynamicBranches(c) : [];
  const branches = [...treeOf(c), ...learned];
  const hero = sys.key === 'academy'
    ? `<div class="skill-hero">
         <div class="skill-hero-top">
           <span class="skill-hero-label">天赋蚀能</span>
           <b>「${esc(c.talent || '未觉醒')}」</b>
           <span class="badge">${branches.filter((b) => !b.locked).length} / ${branches.length} 展开</span>
         </div>
         <p>${esc(c.talentNote || '（还没有写下这个能力的规则，可以直接在角色卡上编辑）')}</p>
         <div class="skill-hero-foot">蚀力 ${c.mp ?? 0} / ${maxOf(c, 'mp')} · 堕蚀 ${c.cor || 0} / 100</div>
       </div>`
    : '';

  const branchCards = sys.key === 'academy'
    ? `<h3 class="panel-h3">衍生技能</h3>
       <div class="branch-grid">
         ${(branches.length ? branches : [{ name: '（这个天赋还没有衍生）', locked: true, desc: '', cost: 0, need: null, cur: 0 }])
           .map((b) => `
           <div class="branch${b.locked ? ' locked' : ''}${b.learned ? ' learned' : ''}" data-branch="${esc(b.name)}">
             <div class="branch-head">
               <b>${esc(b.name)}</b>
               ${b.learned
                 ? `<span class="branch-cost">已习得 ${b.value ?? b.cur}</span>`
                 : `<span class="branch-cost">${b.cost ? `蚀力 ${b.cost}` : ''}</span>`}
             </div>
             <p class="branch-desc">${esc(b.desc || '')}</p>
             ${b.need
               ? `<div class="branch-need">${b.locked ? '未解锁' : '已解锁'} · 需要 ${b.need.type === 'skill' ? esc(b.need.key) : attrsLabel(b.need.key)} ≥ ${b.need.value}（当前 ${b.cur}）</div>`
               : ''}
             <button class="btn tiny" type="button" data-cast="${esc(b.name)}" ${b.locked ? 'disabled' : ''}>
               ${b.locked ? '还差一点' : '施放并检定'}
             </button>
             ${b.learned ? `<button class="btn tiny ghost" type="button" data-untag="${esc(b.name)}" title="放回普通技能表">移出衍生</button>` : ''}
           </div>`).join('')}
       </div>`
    : '';

  const groupHtml = groupSkills(c, sys.key)
    .map(([label, rows]) => `
      <div class="skill-group">
        <span class="skill-group-label">${esc(label)}</span>
        ${rows.map(([name, value]) => `
          <div class="skill" data-skill="${esc(name)}">
            <span class="name">${esc(name)}</span>
            <button class="s-rename" type="button" data-rename="${esc(name)}" title="重命名">✎</button>
            <button class="s-tag" type="button" data-tag="${esc(name)}" title="把它归到天赋衍生技能里">→衍生</button>
            <input type="number" min="0" max="99" value="${state.character.skills[name] ?? 0}" data-skill-input="${esc(name)}" aria-label="${esc(name)}" />
            <span class="roll">骰 ${value}</span>
          </div>`).join('')}
      </div>`)
    .join('');

  const castBanner = runtime.lastCast
    ? `<div class="cast-result ${esc(runtime.lastCast.cls || '')}">
         <b>「${esc(runtime.lastCast.name)}」</b>
         <span>${esc(runtime.lastCast.probe || '天赋蚀能')} 1d100 = ${runtime.lastCast.roll} · ${esc(runtime.lastCast.level)}（目标 ${runtime.lastCast.value}）</span>
       </div>`
    : '';

  body.innerHTML = `
    ${hero}
    ${castBanner}
    ${branchCards}
    <h3 class="panel-h3">技能表
      <small class="muted">改数字会立刻写回角色卡；点右侧「骰」直接投 1d100</small>
      <button class="btn tiny ghost" type="button" id="btnAddSkill" style="margin-left:auto">＋ 学一项</button>
    </h3>
    <div class="skills editable" id="skillsFull">${groupHtml}</div>
  `;
}

/** 改技能名：把一个已存在的技能键换掉，数值保留 */
function renameSkillRow(row) {
  const c = state.character;
  const oldName = row.dataset.skill;
  const span = row.querySelector('.name');
  if (!span || row.dataset.editing === '1') return;
  row.dataset.editing = '1';
  const input = document.createElement('input');
  input.className = 'name-input';
  input.value = oldName;
  input.spellcheck = false;
  span.replaceWith(input);
  input.focus();
  input.select();
  const commit = () => {
    const next = input.value.trim().slice(0, 12);
    if (next && next !== oldName && !(next in c.skills)) {
      c.skills[next] = c.skills[oldName];
      delete c.skills[oldName];
      if (c.skillNotes && c.skillNotes[oldName]) {
        c.skillNotes[next] = c.skillNotes[oldName];
        delete c.skillNotes[oldName];
      }
      persist();
      renderSkills();
      renderSheet();
      toast(`已改名为「${next}」`);
      return;
    }
    renderSkills();
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') commit();
    if (e.key === 'Escape') renderSkills();
  });
  input.addEventListener('blur', commit);
}

function addSkillRow() {
  const c = state.character;
  c.skills = c.skills || {};
  let name = '新技能';
  let i = 2;
  while (name in c.skills) {
    name = `新技能${i}`;
    i += 1;
  }
  c.skills[name] = 20;
  renderSkills();
  renderSheet();
  persist();
  const box = $('#skillsFull');
  if (box) {
    const row = box.querySelector(`.skill[data-skill="${CSS.escape(name)}"]`);
    const nameInput = row && row.querySelector('.name-input');
    if (nameInput) {
      nameInput.focus();
      nameInput.select();
    } else if (row) {
      renameSkillRow(row);
    }
  }
}

function attrsLabel(key) {
  const all = [...ATTRS, ...ACADEMY_ATTRS];
  const hit = all.find(([k]) => k === key);
  return hit ? hit[1] : key;
}

/** 施放一个已解锁的衍生技能：扣蚀力 → 面板里立刻给出判定结果 → 写进日志 */
function castBranch(name) {
  const c = state.character;
  const found = treeOf(c).find((b) => b.name === name) || dynamicBranches(c).find((b) => b.name === name);
  const branch = found;
  if (!branch || branch.locked) return;
  const cost = Number(branch.cost) || 0;
  if ((Number(c.mp) || 0) < cost) {
    toast(`蚀力不够（需要 ${cost}）`);
    pulse(document.querySelector(`[data-cast="${CSS.escape(name)}"]`), 'shake', 500);
    return;
  }
  const el = document.querySelector(`#skillBody .branch[data-branch="${CSS.escape(name)}"]`);
  pulse(el, 'casting', 1200);
  c.mp = Math.max(0, (Number(c.mp) || 0) - cost);
  const probe = branch.learned ? name : '天赋蚀能';
  const value = effSkill(c, probe);
  const roll = d(100);
  const verdict = judge(roll, value, value);
  runtime.lastCast = { name, roll, value, level: verdict.level, cls: verdict.cls, probe };
  pushDice(probe, roll, `${verdict.level}（目标 ${value}）`);
  pushSystemLine(
    `施放「${branch.name}」 · 蚀力 −${cost}（剩 ${c.mp} / ${maxOf(c, 'mp')}） · ${probe} ${roll} ${verdict.level}`,
    verdict.ok ? 'gain' : 'loss',
  );
  renderSheet();
  renderVitals();
  persistSoon();
  if (isOpen('#skillModal')) {
    renderSkills();
    const banner = $('#skillBody .cast-result');
    if (banner) banner.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}

/* ------------------------------------------------------------ 行囊 / 商店 */

function openBag(tab = 'bag') {
  runtime.bagTab = tab;
  renderBag();
  $('#bagModal').hidden = false;
}

function renderBag() {
  const c = state.character;
  ensureInventory(c);
  const tab = runtime.bagTab || 'bag';
  const bonus = itemBonus(c);
  const purse = `<div class="bag-purse">
      <span>货币</span>
      <b>${(Number(c.money) || 0).toLocaleString('zh-CN')} ${currencyOf(c)}</b>
      <span class="bag-stats">防御 ${bonus.def}${bonus.atk ? ` · 攻击 ${bonus.atk}` : ''}</span>
    </div>`;

  $$('#bagTabs .tab').forEach((el) => el.classList.toggle('active', el.dataset.bagtab === tab));
  const body = $('#bagBody');
  if (!body) return;

  if (tab === 'equip') {
    const slots = ['weapon', 'armor', 'accessory', 'tool'];
    body.innerHTML = `${purse}
      <div class="equip-grid">
        ${slots.map((slot) => {
          const name = c.equipment[slot];
          const it = name ? c.items.find((x) => x.name === name) : null;
          return `
          <div class="equip-slot${name ? ' filled' : ''}">
            <div class="equip-slot-head"><span>${equipSlotLabel(slot)}</span>
              ${name ? `<button class="btn tiny ghost" type="button" data-unequip="${slot}">卸下</button>` : ''}
            </div>
            <b>${esc(name || '空')}</b>
            ${it ? `<p class="muted small">${esc(it.desc || '')}</p>` : '<p class="muted small">从背包里装备点什么。</p>'}
          </div>`;
        }).join('')}
      </div>
      <h3 class="panel-h3">加成合计</h3>
      <div class="bonus-list">
        ${Object.entries(bonus.skills).map(([k, v]) => `<span class="bonus-tag">${esc(k)} +${v}</span>`).join('')}
        ${Object.entries(bonus.max).filter(([, v]) => v).map(([k, v]) => `<span class="bonus-tag">${esc(vitalLabel(k))}上限 +${v}</span>`).join('')}
        ${bonus.def ? `<span class="bonus-tag">防御 ${bonus.def}</span>` : ''}
        ${bonus.atk ? `<span class="bonus-tag">攻击 ${bonus.atk}</span>` : ''}
        ${!Object.keys(bonus.skills).length && !bonus.def && !bonus.atk ? '<span class="muted small">还没有装备。</span>' : ''}
      </div>`;
    return;
  }

  if (tab === 'shop') {
    const stock = shopStock(c);
    const day = new Date();
    const dayText = `${day.getMonth() + 1} 月 ${day.getDate()} 日`;
    body.innerHTML = `${purse}
      <p class="muted small shop-note">货架每天换一批（今天是 ${dayText}）· 常备药品与便宜小物常驻 · 明天再来看看别的</p>
      <div class="item-grid">
        ${stock.map((entry) => {
          const can = (Number(c.money) || 0) >= entry.price;
          return `
          <div class="item shop-item">
            <div class="item-head">
              <b>${esc(entry.name)}</b>
              <span class="kind">${kindLabel(entry.kind)}</span>
            </div>
            <p class="item-desc">${esc(entry.desc || '')}</p>
            <div class="item-foot">
              <span class="price">${entry.price.toLocaleString('zh-CN')} ${currencyOf(c)}</span>
              <button class="btn tiny" type="button" data-buy="${esc(entry.name)}" ${can ? '' : 'disabled'}>
                ${can ? '购买' : '买不起'}
              </button>
            </div>
          </div>`;
        }).join('')}
      </div>`;
    return;
  }

  if (tab === 'craft') {
    const owned = (name) => (c.items.find((it) => it.name === name)?.qty || 0);
    body.innerHTML = `${purse}
      <p class="muted small shop-note">拿打怪掉的材料做装备与消耗品 · 摆摊的是校工，收一点手工费</p>
      <div class="item-grid">
        ${RECIPES.map((r) => {
          const lack = r.need.filter((n) => owned(n.name) < n.qty);
          const moneyOk = (Number(c.money) || 0) >= (r.cost || 0);
          const can = !lack.length && moneyOk;
          return `
          <div class="item craft-item${can ? '' : ' locked'}">
            <div class="item-head">
              <b>${esc(r.out.name)}${r.out.qty > 1 ? ` ×${r.out.qty}` : ''}</b>
              <span class="kind">${kindLabel((CRAFTED[r.out.name] || {}).kind || r.out.kind)}</span>
            </div>
            <p class="item-desc">${esc(r.out.desc || '')}</p>
            <div class="craft-need">
              ${r.need
                .map((n) => {
                  const have = owned(n.name);
                  const ok = have >= n.qty;
                  return `<span class="need${ok ? ' ok' : ''}">${esc(n.name)} ${have}/${n.qty}</span>`;
                })
                .join('')}
              ${r.cost ? `<span class="need${moneyOk ? ' ok' : ''}">手工费 ${r.cost} ${currencyOf(c)}</span>` : ''}
            </div>
            <div class="item-foot">
              <span class="price">${r.out.kind === '饰品' || r.out.slot ? '可直接装备' : '可带在身上用'}</span>
              <button class="btn tiny" type="button" data-craft="${esc(r.id)}" ${can ? '' : 'disabled'}>
                ${can ? '制造' : lack.length ? '材料不够' : '钱不够'}
              </button>
            </div>
          </div>`;
        }).join('')}
      </div>`;
    return;
  }

  const items = c.items.filter((it) => it.qty > 0);
  body.innerHTML = `${purse}
    ${items.length ? `<div class="item-grid">
      ${items.map((it) => {
        const equipped = Object.values(c.equipment).includes(it.name);
        return `
        <div class="item" data-item="${esc(it.name)}">
          <div class="item-head">
            <b>${esc(it.name)}${it.qty > 1 ? ` ×${it.qty}` : ''}</b>
            <span class="kind">${kindLabel(it.kind)}</span>
          </div>
          <p class="item-desc">${esc(it.desc || '')}</p>
          <div class="item-foot">
            ${equipped ? '<span class="equipped">已装备</span>' : ''}
            <span class="item-actions">
              ${it.use && !it.slot ? `<button class="btn tiny" type="button" data-use="${esc(it.name)}">使用</button>` : ''}
              ${it.slot ? `<button class="btn tiny" type="button" data-equip="${esc(it.name)}">${equipped ? '重新装备' : '装备'}</button>` : ''}
              ${!equipped && it.price > 0 ? `<button class="btn tiny ghost" type="button" data-sell="${esc(it.name)}">卖 ${Math.floor(it.price / 2)}</button>` : ''}
            </span>
          </div>
        </div>`;
      }).join('')}
    </div>` : '<p class="muted small">行囊是空的，去商店看看，或者让守秘人在剧情里给你点什么。</p>'}`;
}

function vitalLabel(key) {
  const map = { hpMax: '体力', mpMax: '蚀力', sanMax: '精神' };
  return map[key] || key.replace('Max', '');
}

/** 商店货架：消耗品与便宜小物常驻，其余按「日期」轮换，一天一批 */
function shopStock(c) {
  const all = shopOf(c);
  const day = new Date();
  const key = `${systemOf(c).key}|${day.getFullYear()}-${day.getMonth() + 1}-${day.getDate()}`;
  const seed = hashStr(key);
  const always = all.filter((e) => e.kind === 'consumable' || e.price <= 1500);
  const pool = all.filter((e) => !always.includes(e));
  const picked = [];
  let s = seed;
  const want = Math.min(pool.length, Math.max(4, Math.round(pool.length * 0.65)));
  while (picked.length < want && pool.length) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const idx = s % pool.length;
    picked.push(pool.splice(idx, 1)[0]);
  }
  return [...always, ...picked].sort((a, b) => a.price - b.price);
}

function kindLabel(kind) {
  const zh = ['武器', '护具', '饰品', '工具', '消耗品', '材料', '杂物'];
  if (zh.includes(kind)) return kind;
  return { weapon: '武器', armor: '护具', accessory: '饰品', tool: '工具', consumable: '消耗品', material: '材料', 材料: '材料', gear: '杂物' }[kind] || '杂物';
}

function buyItem(name) {
  const c = state.character;
  ensureInventory(c);
  const entry = catalogEntry(name, c);
  if (!entry) return;
  if ((Number(c.money) || 0) < entry.price) {
    toast('钱不够');
    return;
  }
  c.money = (Number(c.money) || 0) - entry.price;
  const exist = c.items.find((x) => x.name === name);
  if (exist) exist.qty += 1;
  else c.items.push(makeItem(name, 1, c));
  toast(`买下 ${name}，花了 ${entry.price.toLocaleString('zh-CN')} ${currencyOf(c)}`);
  refreshBagViews();
}

function sellItem(name) {
  const c = state.character;
  ensureInventory(c);
  const it = c.items.find((x) => x.name === name);
  if (!it) return;
  const refund = Math.floor((it.price || 0) / 2);
  it.qty -= 1;
  c.money = (Number(c.money) || 0) + refund;
  if (it.qty <= 0) {
    c.items = c.items.filter((x) => x !== it);
    for (const slot of Object.keys(c.equipment)) {
      if (c.equipment[slot] === name) c.equipment[slot] = '';
    }
  }
  toast(`卖掉 ${name}，+${refund} ${currencyOf(c)}`);
  refreshBagViews();
}

function useItem(name) {
  const c = state.character;
  ensureInventory(c);
  const it = c.items.find((x) => x.name === name);
  if (!it || !it.use) {
    toast('这件东西不能直接用');
    return;
  }
  const changes = [];
  const log = [];
  for (const [key, delta] of Object.entries(it.use)) {
    const cap = key === 'cor' ? 100 : key === 'luck' ? 99 : maxOf(c, key);
    const before = Number(c[key]) || 0;
    const next = Math.max(0, Math.min(cap, before + Number(delta)));
    if (next === before) continue;
    c[key] = next;
    changes.push({ key, delta: next - before });
    log.push(`${labelOf(key)} ${delta > 0 ? '+' : ''}${next - before} → ${next}`);
  }
  it.qty -= 1;
  if (it.qty <= 0) c.items = c.items.filter((x) => x !== it);
  if (changes.length) {
    renderSheet();
    updateVitalsFromState();
    flashVitals(changes);
  }
  pushSystemLine(`使用「${name}」${log.length ? ` · ${log.join(' · ')}` : '（没什么用）'}`);
  refreshBagViews();
}

function equipItem(name) {
  const c = state.character;
  ensureInventory(c);
  const it = c.items.find((x) => x.name === name);
  if (!it || !it.slot) {
    toast('这件东西不能装备');
    return;
  }
  c.equipment[it.slot] = name;
  toast(`已装备 ${name}`);
  refreshBagViews();
}

function unequip(slot) {
  const c = state.character;
  ensureInventory(c);
  c.equipment[slot] = '';
  refreshBagViews();
}

function refreshBagViews() {
  renderSheet();
  renderVitals();
  persistSoon();
  if (isOpen('#bagModal')) renderBag();
  if (isOpen('#skillModal')) renderSkills();
}

/* ------------------------------------------------------------ 战斗 */

// 依据《纯正的学园都市》设定整理的常见蚀兽图鉴（八大系 + 三种蚀核）
const BESTIARY = [
  {
    id: 'paper-leech', name: '纸蛭', tier: 'E', family: '器物·书本',
    hp: 12, atk: 12, def: 1, dodge: 0,
    desc: '一叠被蚀力浸透的试卷与课本黏成的扁平虫群，从袖口、书脊、鞋缝里钻。',
    tell: '纸页摩擦的沙沙声，像有人在很远的地方翻书。',
    skills: [{ name: '钻缝', dmg: 2 }], loot: ['浸水纸屑', '低纯度蚀尘'],
  },
  {
    id: 'chair-swarm', name: '椅群', tier: 'D', family: '器物·教室桌椅',
    hp: 20, atk: 18, def: 3, dodge: 5,
    desc: '椅腿长成细长骨架，成群结队沿走廊冲锋，把挡路的人压进墙里。',
    tell: '地板上连续的刮擦声，节奏整齐得不像东西在跑。',
    skills: [{ name: '齐撞', dmg: 4 }], loot: ['椅背木片', '刻痕螺丝'],
  },
  {
    id: 'tape-shade', name: '录像怨影', tier: 'D', family: '器物·录像带',
    hp: 17, atk: 16, def: 2, dodge: 20,
    desc: '寄生在屏幕与旧录像带里的影子，只剩一个坐姿，等画面卡顿时伸手。',
    tell: '画面某一帧多出一个人，雪花点开始变密。',
    skills: [{ name: '伸手', dmg: 3 }], loot: ['报废磁带', '黑色感光碎片'],
  },
  {
    id: 'membrane', name: '黏膜人形', tier: 'C', family: '空间·结界系',
    hp: 29, atk: 24, def: 4, dodge: 10,
    desc: '墙面鼓起的一层黏膜，慢慢鼓成人的轮廓又塌下去，再站起来。',
    tell: '墙里传出带水声的搏动，像有人隔着水泥呼吸。',
    skills: [{ name: '裹覆', dmg: 5 }], loot: ['黏膜残片', '湿润的蚀核碎屑'],
  },
  {
    id: 'stitch-hound', name: '缝合犬', tier: 'C', family: '死灵·生命系',
    hp: 26, atk: 26, def: 3, dodge: 15,
    desc: '实验动物被拼合复活，四条腿来自不同的狗，跑起来没有一次落地声对得上。',
    tell: '走廊尽头传来错拍的重叠脚步声。',
    skills: [{ name: '撕咬', dmg: 6 }], loot: ['兽牙', '缝合线团'],
  },
  {
    id: 'glass-deer', name: '玻璃鹿', tier: 'B', family: '元素·自然系',
    hp: 40, atk: 32, def: 8, dodge: 12,
    desc: '鹿角熔成玻璃，撞过的地方留下一地锋利的棱面，光会绕开它的身体。',
    tell: '空气里飘起细小的玻璃粉，灯变成很多个太阳。',
    skills: [{ name: '棱角突刺', dmg: 8 }, { name: '碎镜', dmg: 5 }], loot: ['玻璃鹿角', '折射碎片'],
  },
  {
    id: 'rain-nest', name: '雨巢', tier: 'B', family: '死灵·生命系',
    hp: 38, atk: 28, def: 6, dodge: 8,
    desc: '一团不断落雨的云，雨滴里浮着溺亡者的脸，落地积水会伸出手。',
    tell: '只有天花板在漏水，水是温的。',
    skills: [{ name: '溺手', dmg: 7 }], loot: ['雨蚀结晶', '湿透的校徽'],
  },
  {
    id: 'iron-eater', name: '铁喰', tier: 'B', family: '身体·强化系',
    hp: 49, atk: 34, def: 12, dodge: 5,
    desc: '以刻钢为食的金属兽，皮毛混着刀片与螺丝，越打越硬。',
    tell: '金属摩擦声从低处滚过来，地上开始掉下没见过的零件。',
    skills: [{ name: '钢躯冲撞', dmg: 9 }], loot: ['刻钢碎块', '铁喰甲片'],
  },
  {
    id: 'shadow-peel', name: '影剥', tier: 'B', family: '精神·感知系',
    hp: 31, atk: 30, def: 5, dodge: 28,
    desc: '踩住别人的影子，那人便忘了自己刚在做什么；被剥下的影子起身替它走动。',
    tell: '你的影子比你慢了半拍。',
    skills: [{ name: '记忆剥离', dmg: 4 }, { name: '影袭', dmg: 8 }], loot: ['残影薄片', '褪色的照片'],
  },
  {
    id: 'bell-kettle', name: '鸣釜', tier: 'A', family: '特殊·规则系',
    hp: 58, atk: 40, def: 10, dodge: 10,
    desc: '一口会响的铁釜，敲一下改变一条规则（不能出声、不能后退、不能想起名字）。',
    tell: '远处有规律的金属敲击，每一声都让周围安静一层。',
    skills: [{ name: '禁声', dmg: 6 }, { name: '震荡', dmg: 11 }], loot: ['鸣釜铜渣', '刻符铁片'],
  },
  {
    id: 'white-bite', name: '白噬', tier: 'A', family: '死灵·生命系',
    hp: 55, atk: 38, def: 9, dodge: 14,
    desc: '白色黏膜状的吞噬体，接触到的物体被「擦掉」，只留下干净的空白。',
    tell: '墙上的海报正在一块块消失，没有声音。',
    skills: [{ name: '吞噬', dmg: 12 }], loot: ['空白黏膜', '被嚼过的蚀核'],
  },
  {
    id: 'clock-beast', name: '时针兽', tier: 'A', family: '时间·因果系',
    hp: 51, atk: 36, def: 8, dodge: 22,
    desc: '身体像钟面的兽，靠近时你会重复同一秒，直到它先把这一秒用完。',
    tell: '秒针声变慢，你听见自己心跳重了两遍。',
    skills: [{ name: '迟刻', dmg: 9 }, { name: '重演', dmg: 7 }], loot: ['停摆的齿轮', '因果残屑'],
  },
  {
    id: 'returned', name: '还人 · 执念', tier: 'B', family: '还人之核',
    hp: 35, atk: 30, def: 7, dodge: 12,
    desc: '死去那一刻被蚀核接住的人，仍在找同学、找出口，不记得自己已经死了。',
    tell: '对方校服干净得过分，伤口的位置没有血。',
    skills: [{ name: '执念握住', dmg: 8 }], loot: ['还人的随身物', '体温尚存的校徽'],
  },
  {
    id: 'core-thousand', name: '核兽 · 千脚', tier: 'S', family: '核兽之核',
    hp: 98, atk: 48, def: 16, dodge: 8,
    desc: '统御整片蚀域的核兽，身体由上千条肢体叠成，每一脚踩下去都在改写地面。',
    tell: '整栋楼开始同时震颤，像有什么在楼板下翻身。',
    skills: [{ name: '千足践踏', dmg: 14 }, { name: '域压', dmg: 10 }], loot: ['核兽骨', '蚀核残片'],
  },
  {
    id: 'core-rain-god', name: '核兽 · 雨神', tier: 'S', family: '核兽之核',
    hp: 110, atk: 52, def: 14, dodge: 10,
    desc: '以一场永不停歇的雨为形体的核兽，雨落在谁身上，谁就开始忘记岸的样子。',
    tell: '云压到楼顶以下，雨滴悬在半空不肯落下。',
    skills: [{ name: '坠雨', dmg: 16 }, { name: '淹没', dmg: 12 }], loot: ['雨神鳞', '溺者名录'],
  },
  {
    id: 'nanren-eye', name: '深渊之瞳', tier: 'S', family: '奈落投影',
    hp: 136, atk: 58, def: 18, dodge: 6,
    desc: '奈落投下的一只眼睛，看见它的人会开始替深渊说话。',
    tell: '所有影子同时转向同一个方向，而那里什么都没有。',
    skills: [{ name: '低语', dmg: 18 }, { name: '凝视', dmg: 13 }], loot: ['深渊黏膜', '奈落碎片'],
  },
  {
    id: 'chalk-hands', name: '粉笔手', tier: 'D', family: '器物·黑板',
    hp: 18, atk: 15, def: 2, dodge: 8,
    desc: '从黑板上长出来的一排手，抓住谁就在墙上写下谁的名字，被写下的名字会被慢慢擦掉。',
    tell: '黑板自己发出粉笔划过的声音，字迹一行行浮出来。',
    skills: [{ name: '写名', dmg: 3 }], loot: ['石灰粉笔', '浸水纸屑'],
  },
  {
    id: 'puddle-mouth', name: '水洼口', tier: 'C', family: '空间·门系',
    hp: 27, atk: 21, def: 3, dodge: 12,
    desc: '地上一摊不该存在的水，倒映的不是天花板。踩进去的人会被拖到「另一边」的半层楼下。',
    tell: '脚下的积水开始逆着重力往上爬。',
    skills: [{ name: '拖入', dmg: 6 }], loot: ['潮湿的蚀尘', '黏膜残片'],
  },
  {
    id: 'bell-girl', name: '铃女', tier: 'C', family: '精神·听觉系',
    hp: 24, atk: 22, def: 2, dodge: 18,
    desc: '走廊尽头摇铃的女生，铃一响，听见的人就会忘掉刚才那一分钟做过什么。',
    tell: '铃声从两个方向同时传来，其实走廊只有一个出口。',
    skills: [{ name: '摇铃', dmg: 5 }, { name: '忘名', dmg: 3 }], loot: ['锈铃', '残影薄片'],
  },
  {
    id: 'iron-crow', name: '铁鸦群', tier: 'C', family: '身体·强化系',
    hp: 22, atk: 25, def: 4, dodge: 24,
    desc: '十几只羽毛被蚀力铸成铁的鸦，落在栏杆上像一串钉子，一起飞过来时像散弹。',
    tell: '铁器撞击的声音从窗外密起来，鸟影比鸟先到。',
    skills: [{ name: '俯冲', dmg: 6 }], loot: ['铁羽', '刻钢碎块'],
  },
  {
    id: 'moss-saint', name: '苔圣', tier: 'B', family: '元素·自然系',
    hp: 44, atk: 30, def: 9, dodge: 6,
    desc: '废弃蓄水池里长成的巨大人形苔藓，走得很慢，但它经过的地方墙面会安静下来——包括人。',
    tell: '空气突然变得潮湿，喉咙里开始有土腥味。',
    skills: [{ name: '孢子', dmg: 6 }, { name: '覆盖', dmg: 8 }], loot: ['苔心', '雨蚀结晶'],
  },
  {
    id: 'debt-collector', name: '收债人', tier: 'B', family: '特殊·规则系',
    hp: 41, atk: 35, def: 7, dodge: 10,
    desc: '穿旧西装的无脸人，开口就问「你欠的东西什么时候还」，被问的人会真的想起自己欠过什么。',
    tell: '走廊里多了一双皮鞋声，不紧不慢，和你同步。',
    skills: [{ name: '催讨', dmg: 8 }, { name: '立契', dmg: 5 }], loot: ['欠条', '刻符铁片'],
  },
  {
    id: 'mirror-teacher', name: '镜师', tier: 'A', family: '精神·感知系',
    hp: 52, atk: 39, def: 8, dodge: 20,
    desc: '镜子里的那位教师，会在你抬手的半秒前抬手，把你的动作先演一遍。',
    tell: '玻璃反光里的人比你多做一个动作。',
    skills: [{ name: '预演', dmg: 9 }, { name: '折光', dmg: 7 }], loot: ['镜面碎片', '褪色的照片'],
  },
  {
    id: 'ash-mother', name: '灰母', tier: 'A', family: '死灵·生命系',
    hp: 60, atk: 42, def: 11, dodge: 5,
    desc: '烧过半栋教学楼之后留下的东西，抱着几十个学生的骨架，一个个往自己怀里按。',
    tell: '空气里全是烧焦的纸味，灰随着呼吸往肺里钻。',
    skills: [{ name: '拥入', dmg: 12 }, { name: '余烬', dmg: 9 }], loot: ['灰烬骨粉', '核兽骨'],
  },
  {
    id: 'core-bell', name: '核兽 · 钟楼', tier: 'S', family: '核兽之核',
    hp: 120, atk: 55, def: 15, dodge: 7,
    desc: '把整座钟楼吃进身体里的核兽，每一次报时都让一片区域的规则倒回上一次报时。',
    tell: '所有钟同时敲响，时间停在同一分钟里。',
    skills: [{ name: '报时', dmg: 15 }, { name: '回摆', dmg: 11 }], loot: ['钟铜残片', '蚀核残片'],
  },
  {
    id: 'nanren-hand', name: '奈落之手', tier: 'S', family: '奈落投影',
    hp: 130, atk: 56, def: 17, dodge: 4,
    desc: '从界膜裂缝里伸进来的一只巨手，指缝间漏出不属于这个世界的风，握住的东西会直接从名录上消失。',
    tell: '教室的光开始往一个不存在的方向偏折。',
    skills: [{ name: '握碎', dmg: 17 }, { name: '抹除', dmg: 13 }], loot: ['深渊黏膜', '奈落碎片'],
  },
];

const TIER_ORDER = ['E', 'D', 'C', 'B', 'A', 'S'];
const TIER_SCALE = { E: 1, D: 2, C: 3, B: 4, A: 5, S: 6 };
const TIER_LABEL = { E: 'E 级 · 零星', D: 'D 级 · 入门', C: 'C 级 · 中级', B: 'B 级 · 高级', A: 'A 级 · 支柱', S: 'S 级 · 核兽' };

function beastBrief() {
  // 常用的 12 种写一句特征；其余只给 id 与名字，省提示词又不丢可选性
  const core = BESTIARY.filter((b) => ['E', 'D', 'C'].includes(b.tier));
  const rest = BESTIARY.filter((b) => !['E', 'D', 'C'].includes(b.tier));
  const pick = core.slice(0, 12);
  const lines = pick.map((b) => `${b.id}｜${b.name}｜${b.family}｜${b.tier}｜${String(b.tell || b.desc || '').slice(0, 22)}`);
  const simple = rest.map((b) => `${b.id}(${b.name}·${b.tier})`).join('、');
  return `${lines.join('\n')}\n其余可用：${simple}`;
}

function beastById(id) {
  return BESTIARY.find((b) => b.id === id || b.name === id) || null;
}

function newEnemy(typeId, index, total) {
  const t = beastById(typeId);
  if (!t) return null;
  const suffix = total > 1 ? ['甲', '乙', '丙', '丁', '戊'][index] || index + 1 : '';
  const known = (state.characters || []).find((c) => c.name === t.name);
  return {
    key: `e${index}-${Math.random().toString(36).slice(2, 7)}`,
    typeId: t.id,
    kind: 'beast',
    name: t.name + suffix,
    tier: t.tier,
    grade: `${t.tier} 级`,
    family: t.family,
    desc: t.desc,
    tell: t.tell,
    image: known?.image || '',
    hpMax: t.hp,
    hp: t.hp,
    atk: t.atk,
    def: t.def,
    dodge: t.dodge,
    skills: t.skills,
    loot: t.loot,
  };
}

function pickPartyNpcs() {
  const names = [];
  const recent = state.messages.slice(-8).reverse();
  for (const m of recent) {
    if (m.role !== 'assistant') continue;
    for (const n of castNamesFor(m)) if (!names.includes(n)) names.push(n);
  }
  const byAffinity = [...(state.characters || [])]
    .filter((c) => c.name !== state.character?.name)
    .sort((a, b) => (b.affinity || 0) - (a.affinity || 0))
    .map((c) => c.name);
  for (const n of byAffinity) if (!names.includes(n)) names.push(n);
  return names.slice(0, 2).map(findCharacter).filter(Boolean);
}

function allyHpMax(c) {
  const tier = tierOf(c.rank);
  return c.rank && c.rank !== '—' ? 10 + tier * 4 : 10;
}

/** 队友用什么出手：优先他自己的天赋衍生技，其次才是通用技能 */
function allySkills(c) {
  const prof = personProfile(c);
  const list = (prof.skills || []).map((s) => ({ name: s.name, value: s.value }));
  const talent = String(c.talent || c.ability || '').trim();
  const derived = list.filter((s) => talent && s.name.includes(talent));
  if (derived.length) return derived.slice(0, 2);
  // 天赋名对不上（剧本里换了写法）就用「天赋名·招式」现造两门
  if (talent) {
    const base = list.length ? Math.max(...list.map((s) => s.value)) : 60;
    const suffix = ['追击', '压制'][hashStr(c.name + talent) % 2 === 0 ? 0 : 1];
    return [{ name: `${talent}·${suffix}`, value: Math.max(35, base - 6) }].concat(list.slice(0, 1));
  }
  return list.slice(0, 2);
}

function buildAllies() {
  const p = state.character;
  const gear = itemBonus(p);
  const allies = [
    {
      key: 'player',
      name: p.name || '你',
      image: p.image || '',
      player: true,
      hp: p.hp,
      hpMax: p.hpMax,
      level: p.rank || 'C',
      def: gear.def + Math.floor((p.attrs?.agi || 50) / 25),
      defending: false,
      row: 'front',
    },
  ];
  for (const c of pickPartyNpcs()) {
    const hpMax = allyHpMax(c);
    allies.push({
      key: 'npc:' + c.name,
      name: c.name,
      image: c.image || '',
      player: false,
      hp: hpMax,
      hpMax,
      level: c.rank || 'C',
      def: 2 + tierOf(c.rank),
      defending: false,
      char: c,
      skills: allySkills(c),
    });
  }
  return allies;
}

/** 用场上的人当敌人：立绘、评级、天赋都沿用人物表 */
function enemyFromCharacter(c, index, total) {
  const tier = Math.max(1, Math.min(6, tierOf(c.rank)));
  const tierKey = TIER_ORDER[tier - 1] || 'C';
  const suffix = total > 1 ? ['甲', '乙', '丙', '丁'][index] || index + 1 : '';
  const prof = personProfile(c);
  const skills = (prof.skills || []).slice(0, 2).map((s) => ({ name: s.name, dmg: 3 + tier + Math.floor(s.value / 40) }));
  return {
    key: `c${index}-${Math.random().toString(36).slice(2, 7)}`,
    typeId: `char:${c.name}`,
    kind: 'person',
    personName: c.name,
    name: c.name + suffix,
    tier: tierKey,
    family: '人 · ' + (c.org || '不明'),
    desc: c.role || '站在你对面的人。',
    tell: c.persona || '他的呼吸很稳，像早就等着这一刻。',
    image: c.image || '',
    hpMax: 14 + tier * 7,
    hp: 14 + tier * 7,
    atk: 16 + tier * 5,
    def: 2 + tier,
    dodge: tier * 3,
    skills: skills.length ? skills : [{ name: c.talent || '出手', dmg: 3 + tier }],
    loot: ['随身物', c.name + '的校徽'],
  };
}

/** 把 @@BATTLE:名字|数量,...@@ 变成一场遭遇（名字可以是图鉴 id/名字，也可以是已登记人物） */
function buildEncounter(spec) {
  const enemies = [];
  String(spec || '')
    .split(/[,，]/)
    .forEach((part) => {
      const [rawName, rawCount] = String(part).split(/[|｜]/);
      const name = String(rawName || '').trim();
      if (!name) return;
      const count = clampInt(rawCount || 1, 1, 4);
      const beast = beastById(name);
      if (beast) {
        for (let i = 0; i < count; i++) {
          const e = newEnemy(beast.id, i, count);
          if (e) enemies.push(e);
        }
        return;
      }
      const person = findCharacter(name);
      if (person) {
        for (let i = 0; i < count; i++) enemies.push(enemyFromCharacter(person, i, count));
      }
    });
  return enemies;
}

function enemyLabel(enemies) {
  const counts = new Map();
  enemies.forEach((e) => {
    const base = e.name.replace(/[甲乙丙丁]\d*$/, '');
    counts.set(base, (counts.get(base) || 0) + 1);
  });
  return [...counts.entries()].map(([n, c]) => (c > 1 ? `${n} ×${c}` : n)).join('、');
}

/** 把「该打起来了」变成一张待确认的卡，而不是直接跳战斗 */
function queueBattleInvite(msg, spec) {
  const enemies = buildEncounter(spec);
  if (!enemies.length) return;
  msg.battleSpec = spec;
  msg.battleEnemies = enemies;
  msg.battleDone = false;
}

function battleInviteNode(msg) {
  if (!msg.battleSpec || msg.battleDone) return null;
  const enemies = msg.battleEnemies || buildEncounter(msg.battleSpec);
  if (!enemies.length) return null;
  const el = document.createElement('div');
  el.className = 'battle-invite';
  el.innerHTML = `
    <div class="bi-head"><span class="bi-icon">◆</span><b>要开打吗</b></div>
    <p class="bi-list">${enemies.map((e) => esc(e.name)).join('、')}</p>
    <p class="bi-hint">战斗会切到独立界面：掷骰、放蚀能、打字行动，血会真的扣。</p>
    <div class="bi-actions">
      <button class="btn tiny primary" data-battle="go" data-msg="${msg.id}">进入战斗</button>
      <button class="btn tiny" data-battle="skip" data-msg="${msg.id}">继续对话</button>
    </div>`;
  return el;
}

/** 确认卡上的两个按钮 */
function handleBattleInvite(msgId, action) {
  const msg = state.messages.find((m) => m.id === msgId);
  if (!msg || !msg.battleSpec) return;
  const wrap = runtime.els.get(msgId)?.wrap;
  const card = wrap ? $('.battle-invite', wrap) : null;

  if (action === 'skip') {
    msg.battleDone = true;
    if (card) card.remove();
    pushSystemLine('你把这场架绕了过去。');
    persistSoon();
    return;
  }

  const enemies = msg.battleEnemies || buildEncounter(msg.battleSpec);
  if (!enemies.length) {
    toast('这批对手找不到，先当作没撞上');
    return;
  }
  msg.battleDone = true;
  if (card) card.remove();
  persistSoon();
  startBattle(enemies);
}

function startBattle(enemies, opts = {}) {
  if (!Array.isArray(enemies) || !enemies.length) return;
  runtime.battle = {
    enemies,
    allies: buildAllies(),
    round: 1,
    log: [],
    over: '',
    target: enemies[0]?.key || '',
    turn: 'player',
    note: opts.note || '',
  };
  rollIntents();
  $('#battleModal').hidden = false;
  battleLog(`遭遇：${enemies.map((e) => e.name).join('、')}`, 'hl');
  if (state.scene?.place) battleLog(`地点：${state.scene.place}｜${state.scene.time || '此刻'}`, 'dim');
  battleRender();
}

function battleLog(text, cls = '') {
  if (!runtime.battle) return;
  runtime.battle.log.push({ text, cls });
  if (runtime.battle.log.length > 120) runtime.battle.log.shift();
}

function battleTarget() {
  const b = runtime.battle;
  if (!b) return null;
  return b.enemies.find((e) => e.key === b.target && e.hp > 0) || b.enemies.find((e) => e.hp > 0) || null;
}

function playerSkill(name) {
  return effSkill(state.character, name);
}

/** 给元素打一下高亮（重排一次强制重播动画） */
function pulse(el, cls = 'flash', ms = 760) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms);
}

/** 战斗特效：命中/被击/大成功/倒下，配一个飘字 */
/* 攻击姿态：冲过去撞一下，还是甩出一发光球 */
function strikeStyle(skillName) {
  return /弹|射|矢|雷|光|咒|焰|风|雨|冰|重|奇点|黎明|断风|天气|钟|音|镜|灰|毒|针|术|爆/.test(String(skillName || ''))
    ? 'ranged'
    : 'melee';
}

function battleStrike(side, key, targetSide, targetKey, style = 'melee', kind = 'hit') {
  const fromSel = side === 'enemy' ? `[data-enemy="${key}"]` : `[data-ally="${key}"]`;
  const toSel = targetSide === 'enemy' ? `[data-enemy="${targetKey}"]` : `[data-ally="${targetKey}"]`;
  const from = document.querySelector(`#battleModal ${fromSel}`);
  const to = document.querySelector(`#battleModal ${toSel}`);
  if (!from || !to || !from.animate) return;
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);

  if (style === 'melee') {
    // 冲过去撞一下，弹回来
    from.animate(
      [
        { transform: 'translate(0,0) scale(1)' },
        { transform: `translate(${dx * 0.62}px, ${dy * 0.62}px) scale(1.04)`, offset: 0.45 },
        { transform: `translate(${dx * 0.66}px, ${dy * 0.66}px) scale(1.04)`, offset: 0.58 },
        { transform: 'translate(0,0) scale(1)' },
      ],
      { duration: 460, easing: 'cubic-bezier(.3,.7,.4,1)' },
    );
    setTimeout(() => battleImpact(targetSide, targetKey, kind), 210);
    return;
  }

  // 远程：从自己身上甩出一发光球，飞到对面炸开
  const orb = document.createElement('i');
  orb.className = `bst-orb ${kind}`;
  const ox = a.left + a.width / 2;
  const oy = a.top + a.height / 2;
  orb.style.left = `${ox}px`;
  orb.style.top = `${oy}px`;
  document.body.appendChild(orb);
  from.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], {
    duration: 260,
  });
  orb.animate(
    [
      { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0.2 },
      { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5}px)) scale(1.25)`, opacity: 1, offset: 0.6 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.7)`, opacity: 0.9 },
    ],
    { duration: 340, easing: 'cubic-bezier(.25,.6,.4,1)' },
  ).onfinish = () => {
    orb.remove();
    battleImpact(targetSide, targetKey, kind);
  };
}

function battleImpact(side, key, kind = 'hit') {
  const sel = side === 'enemy' ? `[data-enemy="${key}"]` : `[data-ally="${key}"]`;
  const card = document.querySelector(`#battleModal ${sel}`);
  if (!card) return;
  const rect = card.getBoundingClientRect();
  const ring = document.createElement('span');
  ring.className = `bst-ring ${kind}`;
  ring.style.left = `${rect.left + rect.width / 2}px`;
  ring.style.top = `${rect.top + rect.height / 2}px`;
  document.body.appendChild(ring);
  setTimeout(() => ring.remove(), 620);
  if (card.animate) {
    card.animate(
      [{ transform: 'translate(0,0)' }, { transform: 'translate(6px,-4px)' }, { transform: 'translate(-5px,3px)' }, { transform: 'translate(0,0)' }],
      { duration: 260 },
    );
  }
}

function battleFx(side, key, kind, text = '') {
  const sel = side === 'enemy' ? `[data-enemy="${key}"]` : `[data-ally="${key}"]`;
  const card = document.querySelector(`#battleModal ${sel}`);
  if (!card) return;
  const cls = `fx-${kind}`;
  card.classList.remove('fx-hit', 'fx-hurt', 'fx-miss', 'fx-crit', 'fx-down', 'fx-heal');
  void card.offsetWidth;
  card.classList.add(cls);
  if (text) {
    const float = document.createElement('span');
    float.className = `bst-float ${kind}`;
    float.textContent = text;
    card.appendChild(float);
    setTimeout(() => float.remove(), 1100);
  }
  setTimeout(() => card.classList.remove(cls), 900);
  if (kind === 'crit') SFX.play('crit');
  else if (kind === 'hit' || kind === 'hurt' || kind === 'down') SFX.play('hit');
  else if (kind === 'heal') SFX.play('level');
}

function rollPlayer(name, bonus = 0) {
  const skill = clampInt(playerSkill(name) + bonus, 5, 99);
  const roll = d(100);
  const crit = roll <= Math.max(1, Math.floor(skill / 5));
  const fumble = roll >= 96 && skill < 50;
  return { roll, skill, crit, fumble, ok: !fumble && (roll <= skill || crit) };
}

function attackDamage(skillValue, gearAtk, enemy) {
  const base =
    d(6) +
    Math.floor(skillValue / 12) +
    gearAtk * 2 -
    Math.floor(enemy.def / 2) -
    Math.floor(enemy.dodge / 12);
  return Math.max(1, base);
}

const DOWN_LINES = {
  person: ['{n} 的膝盖先软下去，靠着墙滑坐在地——还有气，只是打不动了。', '{n} 把手里的东西扔在地上，喘着粗气举起手。', '{n} 被打得退出两步，最终跪坐下来，没再站起来。'],
  beast: ['{n} 被削成一团碎屑，散在地上，慢慢失去形状。', '{n} 的身体从中间塌下去，化成一滩不再动弹的东西。', '{n} 嘶了一声，然后彻底不动了。'],
};

/** 倒下的措辞：人只是被击败，蚀兽才算被消灭 */
function downLine(enemy) {
  const pool = DOWN_LINES[enemy.kind === 'person' ? 'person' : 'beast'];
  return pool[d(pool.length) - 1].replace('{n}', enemy.name);
}

function battlePlayerAttack(kind) {
  const b = runtime.battle;
  if (!b || b.over) return;
  const enemy = battleTarget();
  if (!enemy) return;
  const p = state.character;
  const gear = itemBonus(p);
  // 不指定时自动用最顺手的那门攻击技能
  const candidates = [
    { kind: 'melee', skill: '近战' },
    { kind: 'bolt', skill: '蚀弹' },
    { kind: 'shoot', skill: '射击' },
  ].map((x) => ({ ...x, value: effSkill(p, x.skill) + (gear.skills?.[x.skill] || 0) }));
  const best = candidates.sort((a, b2) => b2.value - a.value)[0];
  const use = kind ? candidates.find((x) => x.kind === kind) || best : best;
  const skillName = use.skill;
  // 战斗专注：真打起来时本能比平时稳一些，命中 +10
  const res = rollPlayer(skillName, (gear.skills?.[skillName] || 0) + 10);
  b.used = b.used || {};
  b.used[skillName] = (b.used[skillName] || 0) + 1;
  battleStrike('ally', (b.allies.find((a) => a.player) || {}).key, 'enemy', enemy.key, strikeStyle(skillName), res.ok ? (res.crit ? 'crit' : 'hit') : 'miss');
  let dmg = 0;
  if (res.ok) {
    dmg = attackDamage(res.skill, gear.atk, enemy);
    if (res.crit) dmg *= 2;
    enemy.hp = Math.max(0, enemy.hp - dmg);
    battleLog(
      `${p.name} · ${skillName} ${res.roll}（目标 ${res.skill}）${res.crit ? '大成功 ' : ''}→ ${flavorFor(skillName).hit}，造成 <b>${dmg}</b> 点伤害`,
      'hit',
    );
    battleFx('enemy', enemy.key, res.crit ? 'crit' : 'hit', `-${dmg}`);
  } else {
    battleLog(
      `${p.name} · ${skillName} ${res.roll}（目标 ${res.skill}）→ ${res.fumble ? '大失败' : '未命中'}，${enemy.name}侧身避开`,
      'miss',
    );
    battleFx('enemy', enemy.key, 'miss');
  }
  if (enemy.hp <= 0) {
    battleLog(downLine(enemy), 'down');
    battleFx('enemy', enemy.key, 'down');
  }
  battleAfterPlayer();
}

function battleSkillOptions() {
  const p = state.character;
  if (!p) return [];
  const gear = itemBonus(p);
  const out = [];
  [['melee', '近战'], ['bolt', '蚀弹'], ['shoot', '射击']].forEach(([kind, name]) => {
    const value = effSkill(p, name) + (gear.skills?.[name] || 0);
    out.push({ id: `weapon:${kind}`, label: `${name} ${value}`, kind: 'weapon', skill: name, value, cost: 0 });
  });
  out.push({ id: 'talent', label: `「${p.talent || '天赋蚀能'}」 ${effSkill(p, '天赋蚀能')} · 蚀力 2`, kind: 'talent', skill: '天赋蚀能', value: effSkill(p, '天赋蚀能'), cost: 2 });
  const branches = [...treeOf(p), ...dynamicBranches(p)].filter((b) => !b.locked);
  branches.forEach((b) => {
    const name = b.name;
    const probe = b.learned ? name : '天赋蚀能';
    const value = effSkill(p, probe);
    out.push({ id: `branch:${name}`, label: `「${name}」 ${value} · 蚀力 ${b.cost}`, kind: 'branch', skill: name, probe, value, cost: b.cost || 1, branch: b });
  });
  return out;
}

function battlePlayerSkill(name, cost, probeSkill) {
  const b = runtime.battle;
  if (!b || b.over) return;
  const p = state.character;
  if ((p.mp || 0) < cost) {
    toast(`蚀力不够：这一下要 ${cost}`);
    return;
  }
  // 折矢 / 借力 不是打出去，是「架起来等它来」
  if (isCounterSkill(name)) {
    const me = b.allies.find((a) => a.player);
    if (!me) return;
    p.mp = Math.max(0, p.mp - cost);
    const probe = probeSkill || '天赋蚀能';
    const res = rollPlayer(probe, 0);
    me.counter = {
      name,
      ok: res.ok,
      mult: /借力/.test(name) ? 1 : 0.85,
      skill: res.skill,
    };
    const fl = flavorFor(name);
    battleLog(
      `${p.name} 把「${name}」架在身前——${res.ok ? '坐标已经铺开，接下来轮到它先动。' : '架势勉强立住，手上还差一点准头。'}`,
      res.ok ? 'hl' : 'dim',
    );
    pulse($('#bstUse'), 'casting', 900);
    flashVitals(cost ? [{ key: 'mp', delta: -cost }] : []);
    renderVitals();
    battleRender();
    battleAfterPlayer();
    return;
  }
  const enemy = battleTarget();
  if (!enemy) return;
  p.mp = Math.max(0, p.mp - cost);
  const changes = cost ? [{ key: 'mp', delta: -cost }] : [];
  pulse($('#bstUse'), 'casting', 900);
  const probe = probeSkill || '天赋蚀能';
  const isTalent = probe === '天赋蚀能';
  const res = rollPlayer(probe, 0);
  b.used = b.used || {};
  b.used[probe] = (b.used[probe] || 0) + 1;
  const title = name === '天赋蚀能' ? `「${p.talent || '天赋蚀能'}」` : `「${name}」`;
  battleStrike(
    'ally',
    (b.allies.find((a) => a.player) || {}).key,
    'enemy',
    enemy.key,
    strikeStyle(`${name} ${probe === '天赋蚀能' ? p.talent || '' : ''}`),
    res.ok ? (res.crit ? 'crit' : 'hit') : 'miss',
  );
  if (res.ok) {
    let dmg = attackDamage(res.skill + (isTalent ? 12 : 8), itemBonus(p).atk, enemy);
    if (res.crit) dmg = Math.round(dmg * (isTalent ? 1.5 : 1.35));
    enemy.hp = Math.max(0, enemy.hp - dmg);
    battleLog(
      `${p.name} · ${title} ${res.roll}（目标 ${res.skill}）${res.crit ? '大成功 ' : ''}→ ${flavorFor(probe === '天赋蚀能' ? p.talent || '天赋蚀能' : name).hit}，造成 <b>${dmg}</b> 点伤害`,
      'hit',
    );
    battleFx('enemy', enemy.key, res.crit ? 'crit' : 'hit', `-${dmg}`);
  } else {
    battleLog(
      `${p.name} · ${title} ${res.roll}（目标 ${res.skill}）→ ${
        res.fumble ? '大失败，蚀力反噬，反被自己带偏了' : `${flavorFor(probe === '天赋蚀能' ? p.talent || '天赋蚀能' : name).miss}，${enemy.name}错开半步`
      }`,
      'miss',
    );
    battleFx('enemy', enemy.key, 'miss');
  }
  if (enemy.hp <= 0) {
    battleLog(downLine(enemy), 'down');
    battleFx('enemy', enemy.key, 'down');
  }
  if (changes.length) {
    flashVitals(changes);
    renderVitals();
  }
  battleAfterPlayer();
}

function battleUseSelected() {
  const sel = $('#bstSkill');
  const opt = battleSkillOptions().find((o) => o.id === sel?.value);
  if (!opt) return;
  if (opt.kind === 'weapon') return battlePlayerAttack(opt.id.split(':')[1]);
  return battlePlayerSkill(opt.skill, opt.cost, opt.probe || '天赋蚀能');
}

/* 有哪几门是「架势」而不是「打出去」：折矢、借力 这类偏向把攻击折回去 */
function isCounterSkill(name) {
  return /折矢|借力|反弹|折射|回折|拨开|卸力/.test(String(name || ''));
}

/** 不同技能打出不同画面：不是每次都「你打中了它」 */
const SKILL_FLAVOR = {
  近战: { hit: '刀锋顺着肋缝切进去', miss: '刀尖擦着它的边缘滑开', down: '最后一记收势很干净' },
  蚀弹: { hit: '银蓝色的蚀弹在它身上炸开一个洞', miss: '蚀弹擦过去，在墙上留下一道弧', down: '最后那一发直接打穿了它' },
  射击: { hit: '子弹钉在它的关节上', miss: '子弹打在墙上，碎屑簌簌落下', down: '它在你补上的这一枪里散架' },
  折矢: { hit: '把它的力道整根折回去', miss: '方向算偏了半度，力道只擦过', down: '它被自己的力道掀翻' },
  借力: { hit: '卸下来的动量被原样还回去', miss: '这一手没卸干净', down: '它倒在自己冲过来的力量里' },
  矢量: { hit: '坐标系里那条线骤然绷直', miss: '线偏了，力道从指间漏走', down: '它被压在自己的轨迹上' },
  奇点: { hit: '一个点塌下去，重力顺着裂缝压进它体内', miss: '奇点散了，只留下一个凹陷', down: '它被压成了一小团' },
  天气: { hit: '气压压低，雷光顺着雨线劈下来', miss: '云层偏移，这一击落在旁边', down: '它倒在一片突然安静下来的空气里' },
  黎明: { hit: '一道白光把它的轮廓烧掉半边', miss: '光扫过去，它刚好低了头', down: '它在光里散成灰' },
  闪: { hit: '短到只剩一道残影，它才看清刀已经收了', miss: '残影掠过，落空', down: '它连反应都没做出' },
  断风: { hit: '风刃切开了它', miss: '风从侧面漏过', down: '它被切成两半' },
  蚀纹: { hit: '它身上的蚀纹被读出来，弱点挨了一记', miss: '读出来的位置偏了', down: '弱点被打穿，它塌了' },
};

function flavorFor(skillName) {
  const s = String(skillName || '');
  for (const key of Object.keys(SKILL_FLAVOR)) {
    if (s.includes(key)) return SKILL_FLAVOR[key];
  }
  return { hit: '一击结结实实落下去', miss: '被它错开', down: '它撑不住了' };
}

function battlePlayerTalent(skillName) {
  return battlePlayerSkill(skillName || '天赋蚀能', 2, '天赋蚀能');
}

function battlePlayerDefend() {
  const b = runtime.battle;
  if (!b || b.over) return;
  const me = b.allies.find((a) => a.player);
  const talent = String(state.character?.talent || '');
  me.defending = true;
  if (/矢量/.test(talent)) {
    // 矢量操纵：这一轮不硬吃，改成把迎面的攻击折回去
    me.vectorGuard = true;
    battleLog(`${me.name} 在身前立起一片只有自己看得见的坐标——下一记攻击会被折回原方向。`, 'hl');
    pulse($('#bstDefend'), 'casting');
  } else {
    battleLog(`${me.name} 收势护住要害，这一轮的伤害减半。`, 'dim');
  }
  battleAfterPlayer();
}

function battlePlayerItem() {
  const b = runtime.battle;
  if (!b || b.over) return;
  const c = state.character;
  ensureInventory(c);
  const usable = c.items.filter((it) => it.use);
  if (!usable.length) {
    toast('行囊里没有能当场用的东西');
    return;
  }
  const it = usable[0];
  const before = { hp: c.hp, mp: c.mp, san: c.san, cor: c.cor };
  useItem(it.name);
  const parts = [];
  if (c.hp !== before.hp) parts.push(`体力 ${before.hp}→${c.hp}`);
  if (c.mp !== before.mp) parts.push(`蚀力 ${before.mp}→${c.mp}`);
  if (c.san !== before.san) parts.push(`精神 ${before.san}→${c.san}`);
  if (c.cor !== before.cor) parts.push(`堕蚀 ${before.cor}→${c.cor}`);
  const me = b.allies.find((a) => a.player);
  me.hp = c.hp;
  me.hpMax = c.hpMax;
  battleLog(`${c.name} 用了「${it.name}」${parts.length ? '：' + parts.join('，') : ''}`, 'heal');
  battleAfterPlayer();
}

function battlePlayerRetreat() {
  const b = runtime.battle;
  if (!b || b.over) return;
  const res = rollPlayer('潜行', -10);
  if (res.ok) {
    battleLog(`${state.character.name} 借着地形退出蚀域，撤了。`, 'dim');
    endBattle('retreat');
  } else {
    battleLog('撤退失败——退路被改写了。', 'miss');
    battleAfterPlayer();
  }
}

function battlePlayerSay(text) {
  const b = runtime.battle;
  if (!b || b.over) return;
  const said = String(text || '').trim();
  if (!said) return;
  const enemy = battleTarget();
  const rules = [
    [/天赋|蚀能|蚀力|能力/, 'talent'],
    [/射|枪|狙|开火/, 'shoot'],
    [/蚀弹|弹幕|爆发/, 'bolt'],
    [/砍|斩|打|拳|踢|近战|刀|剑/, 'melee'],
    [/防|挡|护|格挡|结界/, 'defend'],
    [/逃|撤|退|跑/, 'retreat'],
    [/治|疗|急救|包扎|药/, 'heal'],
  ];
  battleLog(`你说：「${said}」`, 'say');
  const hit = rules.find(([re]) => re.test(said));
  const act = hit ? hit[1] : 'look';
  const named = [...treeOf(state.character), ...dynamicBranches(state.character)].find(
    (x) => !x.locked && x.name && said.includes(x.name),
  );
  if (named) return battlePlayerSkill(named.name, named.cost || 1, named.learned ? named.name : '天赋蚀能');
  if (act === 'talent') return battlePlayerTalent('天赋蚀能');
  if (act === 'shoot') return battlePlayerAttack('shoot');
  if (act === 'bolt') return battlePlayerAttack('bolt');
  if (act === 'melee') return battlePlayerAttack('melee');
  if (act === 'defend') return battlePlayerDefend();
  if (act === 'retreat') return battlePlayerRetreat();
  if (act === 'heal') return battlePlayerItem();
  // 观察 / 找弱点：洞察判定，成功让下一次攻击有加成
  const res = rollPlayer('洞察');
  if (res.ok) {
    b.focus = (b.focus || 0) + 10;
    battleLog(`${state.character.name} 洞察 ${res.roll}（目标 ${res.skill}）→ 看穿了它的动作模式，下一次攻击 +10`, 'hit');
  } else {
    battleLog(`${state.character.name} 洞察 ${res.roll}（目标 ${res.skill}）→ 看不出名堂，白费一轮`, 'miss');
  }
  battleAfterPlayer();
}

function battleAfterPlayer() {
  const b = runtime.battle;
  if (!b) return;
  if (b.enemies.every((e) => e.hp <= 0)) {
    battleLog('场上安静下来。', 'hl');
    endBattle('win');
    return;
  }
  b.turn = 'enemy';
  battleRender();
  setTimeout(() => {
    if (!runtime.battle || runtime.battle.over) return;
    battleRunQueue();
  }, 620);
}

/** 本回合的出手顺序：队友与敌人各自一个位置，交错排开 */
/** 每轮开头给敌人抽一个意图：普通 / 蓄力 / 范围 / 自愈 */
function rollIntents() {
  const b = runtime.battle;
  if (!b) return;
  b.enemies.forEach((e) => {
    if (e.hp <= 0) return;
    const tier = TIER_SCALE[e.tier] || 1;
    const r = d(100);
    if (e.charged) { e.intent = 'normal'; return; }
    if (tier >= 3 && r <= 22) e.intent = 'charge';
    else if (tier >= 2 && r <= 34) e.intent = 'area';
    else if (r <= 42 && e.hp < e.hpMax * 0.6) e.intent = 'heal';
    else e.intent = 'normal';
  });
}

/** 连携技：和好感 75+ 的同伴一起打 */
function comboPartner() {
  const b = runtime.battle;
  if (!b) return null;
  return b.allies.find((a) => !a.player && a.hp > 0 && a.char && (Number(a.char.affinity) || 0) >= 75) || null;
}

function battlePlayerCombo() {
  const b = runtime.battle;
  if (!b || b.turn !== 'player' || b.busy || b.over) return;
  const me = b.allies.find((a) => a.player);
  const mate = comboPartner();
  if (!me || !mate) {
    toast('没有好感 75 以上的同伴在场');
    return;
  }
  if ((Number(state.character.mp) || 0) < 3) {
    toast('蚀力不够（需要 3）');
    return;
  }
  state.character.mp -= 3;
  me.mp = state.character.mp;
  mate.hp = Math.max(1, mate.hp - 1);
  b.busy = true;
  b.turn = 'resolve';
  const target = b.enemies.find((e) => e.hp > 0);
  if (!target) return;
  const roll = d(100);
  const skill = Math.round(((Number(state.character.skills?.['天赋蚀能']) || 50) + (mate.skills?.[0]?.value || 50)) / 2);
  const hit = roll <= clampInt(skill + 10, 5, 95);
  battleStrike('ally', mate.key, 'enemy', target.key, 'ranged', hit ? 'hit' : 'miss');
  if (hit) {
    const dmg = Math.max(3, Math.round((d(6) + skill / 8) * 1.6));
    target.hp = Math.max(0, target.hp - dmg);
    battleLog(`${me.name} 与 ${mate.name} 同时出手——「${mate.name}」压住它，你从侧面把动量全推上去，<b>${dmg}</b> 点伤害`, 'hl');
    battleFx('enemy', target.key, 'crit', `-${dmg}`);
    if (target.hp <= 0) {
      battleLog(downLine(target), 'down');
      battleFx('enemy', target.key, 'down');
    }
  } else {
    battleLog(`两人的节拍没对上，${target.name} 从空档里闪了出去。`, 'miss');
  }
  renderVitals();
  flashVitals([{ key: 'mp', delta: -3 }]);
  persist();
  battleRender();
  setTimeout(() => { b.busy = false; battleAfterPlayer(); }, 620);
}

function battleQueue() {
  const b = runtime.battle;
  rollIntents();
  const allies = b.allies.filter((a) => a.hp > 0 && !a.player).map((a) => ({ side: 'ally', unit: a }));
  const foes = b.enemies.filter((e) => e.hp > 0).map((e) => ({ side: 'enemy', unit: e }));
  const out = [];
  while (allies.length || foes.length) {
    if (allies.length) out.push(allies.shift());
    if (foes.length && (!allies.length || d(2) === 1)) out.push(foes.shift());
    else if (foes.length && !allies.length) out.push(foes.shift());
  }
  return out;
}

function battleRunQueue() {
  const b = runtime.battle;
  if (!b || b.over) return;
  const queue = battleQueue();
  let i = 0;
  const step = () => {
    const cur = runtime.battle;
    if (!cur || cur.over) return;
    if (i >= queue.length) {
      finishRound();
      return;
    }
    const slot = queue[i++];
    if (slot.side === 'ally') {
      if (slot.unit.hp > 0) battleAllyAct(slot.unit);
    } else if (slot.unit.hp > 0) {
      battleEnemyAct(slot.unit);
    }
    if (cur.over) return;
    battleRender();
    battleCheckOver();
    if (cur.over) return;
    setTimeout(step, 640);
  };
  setTimeout(step, 420);
}

function battleCheckOver() {
  const b = runtime.battle;
  if (!b || b.over) return;
  if (b.enemies.every((e) => e.hp <= 0)) {
    battleLog('场上安静下来。', 'hl');
    endBattle('win');
    return;
  }
  const me = b.allies.find((a) => a.player);
  if (me && me.hp <= 0) {
    battleLog('你倒下了——意识边缘听见有人喊你的编号。', 'down');
    endBattle('lose');
    return;
  }
  if (!b.allies.some((a) => a.hp > 0)) endBattle('lose');
}

function finishRound() {
  const b = runtime.battle;
  if (!b || b.over) return;
  b.allies.forEach((a) => {
    a.defending = false;
    if (a.counter) {
      battleLog(`${a.name} 把架势收了回来——这一轮没人撞上来。`, 'dim');
      a.counter = null;
    }
  });
  b.round += 1;
  b.turn = 'player';
  battleRender();
}

/** 队友自己出手：挑一个还站着的敌人，用他最拿手的那门 */
function battleAllyAct(unit) {
  const b = runtime.battle;
  const foes = b.enemies.filter((e) => e.hp > 0);
  if (!foes.length) return;
  const me = b.allies.find((a) => a.player);
  const order = b.order || 'normal';

  // 治疗：把体力让给你
  if (order === 'heal' && me && me.hp < me.hpMax) {
    const heal = Math.min(4, me.hpMax - me.hp);
    me.hp += heal;
    state.character.hp = me.hp;
    battleLog(`${unit.name} 把手按在你背上，把蚀力往里推了一点——<b>+${heal}</b> 体力`, 'heal');
    battleFx('ally', me.key, 'heal', `+${heal}`);
    renderVitals();
    flashVitals([{ key: 'hp', delta: heal }]);
    persist();
    return;
  }

  let enemy = b.target && foes.find((e) => e.key === b.target) ? foes.find((e) => e.key === b.target) : foes[d(foes.length) - 1];
  if (order === 'cover' && me) {
    me.def = (me.def || 0) + 1;
    me.defending = true;
    battleLog(`${unit.name} 挡到你侧前方：「这回合我顶着。」`, 'dim');
  }
  const pool = (unit.skills || []).filter((s) => s && s.name);
  const pick = pool.length ? pool[d(pool.length) - 1] : { name: '近战', value: 45 };
  const value = clampInt(pick.value || 45, 5, 99) + (order === 'focus' ? 10 : 0);
  const roll = d(100);
  battleStrike('ally', unit.key, 'enemy', enemy.key, strikeStyle(pick.name), roll <= value ? 'hit' : 'miss');
  if (roll <= value) {
    let dmg = Math.max(1, d(6) + Math.floor(value / 14) - Math.floor(enemy.def / 2));
    if (roll <= Math.max(1, Math.floor(value / 5))) dmg *= 2;
    enemy.hp = Math.max(0, enemy.hp - dmg);
    battleLog(
      `${unit.name} · ${pick.name} ${roll}（目标 ${value}）→ 命中 ${enemy.name}，造成 <b>${dmg}</b> 点伤害`,
      'hit',
    );
    battleFx('enemy', enemy.key, 'hit', `-${dmg}`);
    if (enemy.hp <= 0) {
      battleLog(downLine(enemy), 'down');
      battleFx('enemy', enemy.key, 'down');
    }
  } else {
    battleLog(`${unit.name} · ${pick.name} ${roll}（目标 ${value}）→ ${enemy.name} 侧身躲开`, 'miss');
    battleFx('enemy', enemy.key, 'miss');
  }
}

/** 一个敌人出手（逐个结算，不再一次性全部打完） */
function battleEnemyAct(enemy) {
  const b = runtime.battle;
  const allies = b.allies.filter((a) => a.hp > 0);
  if (!allies.length) return;

  // 蓄力型：这一轮不出手，下一轮重击
  if (enemy.intent === 'charge' && !enemy.charged) {
    enemy.charged = true;
    enemy.intent = 'normal';
    battleLog(`${enemy.name} 忽然静止，四周的蚀力往它身上收——它在蓄力。`, 'dim');
    return;
  }
  if (enemy.intent === 'heal' && enemy.hp < enemy.hpMax) {
    const heal = Math.max(2, Math.ceil(enemy.hpMax * 0.15));
    enemy.hp = Math.min(enemy.hpMax, enemy.hp + heal);
    enemy.intent = 'normal';
    battleLog(`${enemy.name} 把散落的蚀力吸回去，<b>${heal}</b> 点体力回来了。`, 'heal');
    battleFx('enemy', enemy.key, 'heal', `+${heal}`);
    return;
  }

  // 前排优先承伤
  const front = allies.filter((a) => (a.row || 'front') === 'front');
  const pickFrom = front.length ? front : allies;
  const target = pickFrom[d(pickFrom.length) - 1] || pickFrom[0];
  const pick = enemy.skills[d(enemy.skills.length) - 1] || { name: '攻击', dmg: 3 };
  const hitChance = clampInt(45 + TIER_SCALE[enemy.tier] * 3 - target.def * 3, 12, 88);
  const roll = d(100);
  battleStrike('enemy', enemy.key, 'ally', target.key, strikeStyle(pick.name), roll > hitChance ? 'miss' : 'hurt');
  if (roll > hitChance) {
    battleLog(`${enemy.name} · ${pick.name} ${roll} → 被 ${target.name} 让开了`, 'miss');
    battleFx('ally', target.key, 'miss');
    return;
  }
  let dmg = d(3) + Math.floor(TIER_SCALE[enemy.tier] / 2) - Math.floor(target.def / 2);
  if (enemy.charged) {
    dmg = Math.ceil(dmg * 1.8);
    enemy.charged = false;
    battleLog(`${enemy.name} 蓄了半天的那一击砸下来。`, 'dim');
  }
  if (enemy.intent === 'area') {
    dmg = Math.ceil(dmg * 0.85);
    enemy.intent = 'normal';
  }
  if (target.defending) dmg = Math.ceil(dmg / 2);
  if ((target.row || 'front') === 'back') dmg = Math.ceil(dmg * 0.7);
  // 折矢 / 借力 这类架势：不硬吃，把来袭的力道折回去
  if (target.player && target.counter) {
    const c = target.counter;
    target.counter = null;
    const back = Math.max(1, Math.ceil(dmg * (c.mult || 0.8)));
    if (c.ok) {
      enemy.hp = Math.max(0, enemy.hp - back);
      battleLog(
        `${target.name} 架着「${c.name}」侧过身——${enemy.name} 这一记「${pick.name}」被折回原路，<b>${back}</b> 点伤害打在自己身上`,
        'hl',
      );
      battleFx('enemy', enemy.key, 'crit', `-${back}`);
      if (enemy.hp <= 0) {
        battleLog(`${flavorFor(c.name).down}。`, 'down');
        battleFx('enemy', enemy.key, 'down');
      }
      return;
    }
    battleLog(`「${c.name}」这次没算准，力道只卸掉一半。`, 'miss');
    dmg = Math.ceil(dmg / 2);
  }
  // 矢量操纵：把迎面的动量折回去
  if (target.player && target.vectorGuard) {
    const res = rollPlayer('天赋蚀能', -5);
    target.vectorGuard = false;
    if (res.ok) {
      const back = Math.max(1, Math.ceil(dmg * 0.8));
      enemy.hp = Math.max(0, enemy.hp - back);
      battleLog(
        `${target.name} 把「${pick.name}」的方向折回去——${enemy.name} 被自己的力道打了个正着，<b>${back}</b> 点伤害`,
        'hl',
      );
      battleFx('enemy', enemy.key, 'crit', `-${back}`);
      if (enemy.hp <= 0) {
        battleLog(downLine(enemy), 'down');
        battleFx('enemy', enemy.key, 'down');
      }
      return;
    }
    battleLog('矢量没算准，攻击还是落下来了。', 'miss');
  }
  dmg = Math.max(1, dmg);
  target.hp = Math.max(0, target.hp - dmg);
  battleLog(`${enemy.name} · ${pick.name} ${roll}（命中线 ${hitChance}）→ 打中 ${target.name}，造成 <b>${dmg}</b> 点伤害`, 'hurt');
  battleFx('ally', target.key, 'hit', `-${dmg}`);
  if (target.player) {
    state.character.hp = target.hp;
    renderVitals();
    flashVitals([{ key: 'hp', delta: -dmg }]);
    persist();
  }
  if (target.hp <= 0) {
    battleLog(`${target.name} 撑不住了。`, 'down');
    battleFx('ally', target.key, 'down');
  }
}

/** 打完一场真的会变强一点：用得最多的那门技能 +1（最多到 95） */
function battleGrowth(c, b) {
  const used = b.used || {};
  const best = Object.entries(used)
    .filter(([, n]) => n > 0)
    .sort((a, b2) => b2[1] - a[1])[0];
  if (!best) return '';
  const [skill] = best;
  c.skills = c.skills || {};
  const before = Number(c.skills[skill]) || 0;
  if (before <= 0 || before >= 95) return '';
  c.skills[skill] = before + 1;
  renderSheet();
  pushSystemLine(`能力成长 · ${skill} ↑ ${before} → ${before + 1}（战斗里反复用到的那一门）`, 'gain');
  return `${skill} ${before} → ${before + 1}`;
}

function endBattle(result) {
  const b = runtime.battle;
  if (!b) return;
  b.over = result;
  const persons = b.enemies.filter((e) => e.kind === 'person');
  const beasts = b.enemies.filter((e) => e.kind !== 'person');
  let summary = '';
  if (result === 'win') {
    const c = state.character;
    ensureInventory(c);
    const loot = [];
    // 只有蚀兽身上有能带走的东西；人只是被制住
    beasts.forEach((e) => {
      (e.loot || []).forEach((name) => {
        loot.push({ name, qty: 1 + (d(2) - 1) });
      });
    });
    const money = beasts.length ? 300 + beasts.length * 180 : 0;
    if (money) c.money = (c.money || 0) + money;
    loot.forEach((l) => {
      const has = c.items.find((it) => it.name === l.name);
      if (has) has.qty += l.qty;
      else c.items.push(makeItem(l.name, l.qty, systemOf(c).key));
    });
    // 打赢了同学：好感掉一截，但人还在
    persons.forEach((e) => {
      const p = findPerson(e.personName || e.name);
      if (!p) return;
      p.affinity = clampInt((p.affinity ?? 20) - 8, 0, 100);
      p.profile = null;
    });
    renderSheet();
    persist();
    const grow = battleGrowth(c, b);
    const parts = [];
    if (persons.length) parts.push(`击败 ${persons.map((e) => e.name).join('、')}（留了手，人没死，只是被制住）`);
    if (beasts.length) parts.push(`消灭 ${beasts.map((e) => e.name).join('、')}`);
    const gain = [];
    if (loot.length) gain.push(loot.map((l) => l.name + '×' + l.qty).join('、'));
    if (money) gain.push(`赏金 ${money} ${currencyOf(c)} 已入账`);
    summary = `【战斗结束】${parts.join('；')}。${gain.length ? '收获：' + gain.join('，') + '。' : ''}${persons.length ? '被打倒的人过几天还会出现在校园里。' : ''}${grow ? ` 战斗经验：${grow}。` : ''}`;
  } else if (result === 'retreat') {
    summary = '【战斗结束】你们撤离了蚀域边缘，没有把命留在里面。';
  } else {
    state.character.hp = Math.max(1, Math.floor(state.character.hpMax * 0.1));
    renderVitals();
    persist();
    summary = '【战斗结束】你被拖出了蚀域，醒来时只记得一片白。体力被压到最低。';
  }
  battleLog(summary, 'hl');
  battleRender();
  appendMessage({ id: uid(), role: 'system', content: summary, ts: Date.now(), meta: { system: true } });
  renderLog();
  runtime.lastBattle = { result, enemies: b.enemies.map((e) => e.name) };
  // 打完了就把镜头交回守秘人：关掉战斗界面，让他接着往下叙述
  runtime.lastBattleResult = result;
  runtime.afterBattle = { result, summary };
  const tail = $('#battleLog');
  if (tail) tail.scrollTop = tail.scrollHeight;
  setTimeout(() => {
    if (!runtime.battle || runtime.battle.over !== result) return;
    closeBattle();
    resumeStory();
  }, 1400);
}

/** 战斗结束后自动接一段剧情，不用玩家再手动说「继续」 */
function resumeStory(tries = 0) {
  if (runtime.streaming) {
    // 模型还在打字：等它收尾再接，别把这段吞掉
    if (tries < 6) {
      setTimeout(() => resumeStory(tries + 1), 1500);
      return;
    }
    runtime.streaming = false;
    setBusy(false);
  }
  const info = runtime.afterBattle;
  runtime.afterBattle = null;
  const line =
    info?.result === 'lose'
      ? '【系统】战斗结束了，你倒下了。请从这里接着叙述：谁把你带走、醒来时在哪、代价是什么。'
      : info?.result === 'retreat'
        ? '【系统】战斗结束了，你们撤了出来。请接着叙述撤退之后的场面与后果。'
        : '【系统】战斗结束了，敌人已被解决。请接着叙述战场安静下来之后的事：谁在喘气、谁先开口、下一步要去哪。';
  const before = lastAssistantCount();
  runtime.resumePending = true;
  startNewTurn(line, { silent: true });
  // 兜底：模型要是没接上，别让玩家对着一条「战斗结束」发呆
  setTimeout(() => {
    if (!runtime.resumePending) return;
    if (lastAssistantCount() > before) return;
    runtime.resumePending = false;
    pushSystemLine('战斗结束了，但守秘人没有接上（模型没回话）。再点一次「行动」，或者直接输入「继续」就行。', 'loss');
  }, 22000);
}

/** 以「系统旁白」身份让守秘人往下讲（不显示成玩家的发言） */
function startNewTurn(text, opts = {}) {
  const msg = { id: uid(), role: 'user', content: text, ts: Date.now(), meta: { systemNudge: true } };
  if (opts.silent) msg.meta.silent = true;
  state.messages.push(msg);
  renderLog();
  persistSoon();
  requestKeeper();
}

function closeBattle() {
  runtime.battle = null;
  $('#battleModal').hidden = true;
  renderSheet();
  renderVitals();
}

function battleRender() {
  const b = runtime.battle;
  if (!b) return;
  $('#battleRound').textContent = b.over
    ? { win: '战斗结束 · 胜利', retreat: '战斗结束 · 撤离', lose: '战斗结束 · 倒下' }[b.over]
    : `第 ${b.round} 回合 · ${b.turn === 'player' ? '你的行动' : '敌方行动'}`;
  $('#battleEnemies').innerHTML = b.enemies
    .map((e) => {
      const pct = Math.round((e.hp / e.hpMax) * 100);
      const sel = b.target === e.key && !b.over;
      const mark = e.hp <= 0 ? `<span class="bst-mark">${e.kind === 'person' ? '已击败' : '已消灭'}</span>` : '';
      const intentMap = { charge: ['在蓄力', 'charge'], area: ['范围攻击', 'area'], heal: ['在自愈', 'heal'] };
      const intent = e.hp > 0 && intentMap[e.intent]
        ? `<span class="bst-intent ${intentMap[e.intent][1]}">下一手：${intentMap[e.intent][0]}</span>`
        : e.hp > 0 && e.charged ? '<span class="bst-intent charge">蓄势待发</span>' : '';
      return `<button class="bst-card enemy${e.hp <= 0 ? ' down' : ''}${sel ? ' sel' : ''}${e.hp / e.hpMax < 0.3 ? ' hurt' : ''}" data-enemy="${e.key}">
        <span class="bst-lv">${esc(e.grade || '—')}</span>
        <span class="bst-face tone-${TIER_ORDER.indexOf(e.tier)}">${
          e.image ? `<img src="${esc(thumb(e.image, 240))}" alt="" />` : `<em>${esc(e.name.slice(0, 1))}</em>`
        }</span>
        <span class="bst-body">
          <b>${esc(e.name)}${mark}</b>
          <i>${esc(TIER_LABEL[e.tier] || e.tier)} · ${esc(e.family)}</i>
          <span class="bst-hp"><span style="width:${pct}%"></span></span>
          <span class="bst-num">${e.hp} / ${e.hpMax}</span>
          ${intent}
        </span>
      </button>`;
    })
    .join('');
  $('#battleAllies').innerHTML = b.allies
    .map((a) => {
      const pct = Math.max(0, Math.round((a.hp / a.hpMax) * 100));
      return `<div class="bst-card ally${a.hp <= 0 ? ' down' : ''}${a.player ? ' me' : ''}" data-ally="${esc(a.key)}">
        <span class="bst-face">${a.image ? `<img src="${esc(thumb(a.image, 240))}" alt="" />` : `<em>${esc(a.name.slice(0, 1))}</em>`}</span>
        <span class="bst-body">
          <b>${esc(a.name)}</b>
          <i>${esc(a.level || '')}${a.defending ? ' · 防御中' : ''}${a.player ? ` · ${(a.row || 'front') === 'front' ? '前排' : '后排'}` : ''}</i>
          <span class="bst-hp"><span style="width:${pct}%"></span></span>
          <span class="bst-num">${a.hp} / ${a.hpMax}${
            a.player
              ? `　<span class="bst-mp">蚀力 <b>${state.character.mp}</b> / ${maxOf(state.character, 'mp')}</span>`
              : ''
          }</span>
        </span>
      </div>`;
    })
    .join('');
  const meRow = b.allies.find((a) => a.player);
  const rowBtn = $('#bstRow');
  if (rowBtn) rowBtn.textContent = (meRow?.row || 'front') === 'front' ? '前排' : '后排';
  const comboBtn = $('#bstCombo');
  if (comboBtn) comboBtn.disabled = !comboPartner() || (Number(state.character.mp) || 0) < 3;
  const t = battleTarget();
  $('#battleDesc').textContent = t ? `${t.name}：${t.tell}` : '场上已经没有站着的敌人。';
  $('#battleLog').innerHTML = b.log
    .slice(-40)
    .map((l) => `<p class="bst-line ${l.cls}">${l.text}</p>`)
    .join('');
  $('#battleLog').scrollTop = $('#battleLog').scrollHeight;
  const busy = Boolean(b.over) || b.turn !== 'player';
  const sel = $('#bstSkill');
  if (sel) {
    const options = battleSkillOptions();
    const keep = sel.value && options.some((o) => o.id === sel.value) ? sel.value : options[0]?.id;
    sel.innerHTML = options
      .map((o) => `<option value="${esc(o.id)}">${esc(o.label)}</option>`)
      .join('');
    if (keep) sel.value = keep;
    sel.disabled = busy;
  }
  ['#bstUse', '#bstDefend', '#bstItem', '#bstRetreat', '#bstSay'].forEach((s) => {
    const el = $(s);
    if (el) el.disabled = busy;
  });
  const inp = $('#battleInput');
  if (inp) inp.disabled = busy;
}

function openBattleFromSpec(spec) {
  const enemies = buildEncounter(spec);
  if (!enemies.length) return;
  startBattle(enemies, { note: '守秘人把你们推进了战斗' });
}

/* ------------------------------------------------------------ 事件绑定 */

function bindEvents() {
  // 让人能一眼确认自己跑的是不是最新界面（缓存问题最常见）
  const verEl = $('#appVersion');
  if (verEl) verEl.textContent = APP_VER;

  $('#composer').addEventListener('submit', (e) => {
    e.preventDefault();
    sendAction($('#input').value);
  });

  $('#input').addEventListener('input', autoGrow);
  $('#input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      sendAction($('#input').value);
    }
  });

  $$('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $('#input').value = chip.dataset.quick || '';
      autoGrow();
      $('#input').focus();
    });
  });

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-opt]');
    if (!b) return;
    const t = (state.lastOptions || [])[Number(b.dataset.opt)];
    if (!t) return;
    $('#input').value = t;
    autoGrow();
    $('#input').focus();
  });

  $$('[data-roll]').forEach((btn) => {
    btn.addEventListener('click', () => manualRoll(btn.dataset.roll));
  });

  $('#btnIdentity').addEventListener('click', openProfile);
  $('#btnProfileEdit').addEventListener('click', () => {
    $('#profileModal').hidden = true;
    openIdentity();
  });
  $('#profileBody').addEventListener('click', (e) => {
    const big = e.target.closest('#profileBody .pf-portrait img');
    if (big) {
      openLightbox(big.getAttribute('src'), { kind: 'character' });
      return;
    }
    if (e.target.closest('#btnProfileUpload') || (e.target.closest('#btnProfilePortrait') && !e.target.closest('img'))) {
      pickImage((url) => {
        state.character.image = url;
        renderProfile();
        renderSheet();
        persist();
        toast('立绘已更新');
      });
      return;
    }
    const rel = e.target.closest('[data-cast]');
    if (rel) {
      $('#profileModal').hidden = true;
      openPeopleAt(rel.dataset.cast);
    }
  });
  $('#btnIdParse').addEventListener('click', () => {
    const data = parseCardText($('#idPaste').value);
    if (!data) {
      $('#idParseHint').textContent = '没读到内容，先贴一段角色卡。';
      return;
    }
    fillIdentity(state.character, data);
    const bits = [
      data.name && '姓名',
      data.age && '年龄',
      data.school && '学院',
      data.rank && '评级',
      data.talent && '天赋蚀能',
      data.background && '背景',
      data.persona && '性格',
    ].filter(Boolean);
    $('#idParseHint').textContent = bits.length ? `已认出：${bits.join('、')}，其余手动补。` : '没认出关键字段，请手动填。';
  });
  $('#btnIdSave').addEventListener('click', applyIdentity);
  $('#btnIdPreset').addEventListener('click', () => {
    const p = presetFor(currentScenario());
    if (!p) {
      toast('这个剧本还没有默认角色');
      return;
    }
    fillIdentity(state.character, p);
    $('#idParseHint').textContent = `已填入剧本默认角色「${p.name}」，点「用这张卡」生效。`;
  });

  $('#btnReroll').addEventListener('click', () => {
    const sys = systemOf(state.character);
    state.character = generateCharacter(state.character?.name, sys.key);
    syncCharacters();
    renderChapter();
    renderSheet();
    renderVitals();
    persist();
    toast(`已重新生成${sys.sheetTitle}`);
  });

  $('#btnSettings').addEventListener('click', openSettings);
  $('#btnTest').addEventListener('click', testConnection);
  $('#btnSaveConfig').addEventListener('click', saveConfig);
  $('#cfgTemp').addEventListener('input', (e) => {
    $('#cfgTempVal').textContent = Number(e.target.value).toFixed(2);
  });

  $('#btnSaves').addEventListener('click', async () => {
    $('#savesModal').hidden = false;
    await refreshSaves();
  });

  // 开场页
  $('#landingNew')?.addEventListener('click', () => {
    hideLanding();
    openNewGame();
  });
  $('#landingContinue')?.addEventListener('click', () => {
    if (state.messages.length) hideLanding();
  });
  $('#landingSaves')?.addEventListener('click', async () => {
    hideLanding();
    $('#savesModal').hidden = false;
    await refreshSaves();
  });
  $('#landingSettings')?.addEventListener('click', () => {
    hideLanding();
    openSettings();
  });
  document.addEventListener('keydown', (e) => {
    const box = $('#landing');
    if (e.key === 'Escape' && box && !box.hidden) hideLanding();
  });

  /* 安排明天 / 章节 / 主题 / 音效 */
  const planBtn = $('#btnPlan');
  if (planBtn) planBtn.addEventListener('click', openPlan);
  const planList = $('#planList');
  if (planList) {
    planList.addEventListener('click', (e) => {
      const item = e.target.closest('[data-plan]');
      if (!item) return;
      const kind = item.dataset.plan;
      const skillField = $('#planSkillField');
      const whoField = $('#planWhoField');
      if (skillField) skillField.hidden = kind !== 'train';
      if (whoField) whoField.hidden = kind !== 'date';
      setPlan(kind);
    });
  }
  const planSkill = $('#planSkill');
  if (planSkill) planSkill.addEventListener('change', () => { if (ensurePlan()?.kind === 'train') setPlan('train'); });
  const planWho = $('#planWho');
  if (planWho) planWho.addEventListener('change', () => { if (ensurePlan()?.kind === 'date') setPlan('date'); });
  const chapters = $('#btnChapters');
  if (chapters) chapters.addEventListener('click', openChapters);
  const memBtn = $('#btnMemory');
  if (memBtn) {
    memBtn.addEventListener('click', () => {
      if (runtime.memorizing) return;
      maybeMemorize(true);
    });
  }
  bindTermEvents();
  const wikiBtn = $('#btnWiki');
  if (wikiBtn) wikiBtn.addEventListener('click', openWiki);
  const phoneBtn = $('#btnPhone');
  const wikiCats = $('#wikiCats');
  if (wikiCats) {
    wikiCats.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      runtime.wiki = { cat: b.dataset.cat, q: '', id: null };
      $('#wikiSearch').value = '';
      renderWiki();
    });
  }
  const wikiList = $('#wikiList');
  if (wikiList) {
    wikiList.addEventListener('click', (e) => {
      const b = e.target.closest('[data-wiki]');
      if (!b) return;
      runtime.wiki = { ...(runtime.wiki || {}), id: Number(b.dataset.wiki) };
      renderWiki();
    });
  }
  const wikiSearch = $('#wikiSearch');
  if (wikiSearch) {
    wikiSearch.addEventListener('input', () => {
      runtime.wiki = { ...(runtime.wiki || {}), q: wikiSearch.value, id: null };
      renderWiki();
    });
  }
  const chapterList = $('#chapterList');
  if (chapterList) {
    chapterList.addEventListener('click', (e) => {
      const item = e.target.closest('[data-msg]');
      if (item) jumpToMessage(item.dataset.msg);
    });
  }
  const themePick = $('#themePick');
  if (themePick) themePick.addEventListener('change', () => { applyTheme(themePick.value); SFX.play('click'); });
  const sfxToggle = $('#sfxToggle');
  if (sfxToggle) {
    sfxToggle.addEventListener('change', () => {
      SFX.on = sfxToggle.checked;
      try { localStorage.setItem('trpg.sfx', SFX.on ? '1' : '0'); } catch { /* ignore */ }
      if (SFX.on) SFX.play('click');
    });
  }
  $('#btnImportSave').addEventListener('click', openSaveFilePicker);
  $('#saveFile').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (file) await importSaveFile(file);
  });
  $('#btnSaveNow').addEventListener('click', async () => {
    if (await saveCurrent()) await refreshSaves();
  });
  $('#btnSaveNew').addEventListener('click', async () => {
    if (await saveCurrent(false, true)) await refreshSaves();
  });
  $('#btnNewGame').addEventListener('click', () => {
    $('#savesModal').hidden = true;
    openNewGame();
  });
  $$('[data-newgame]').forEach((btn) => {
    btn.addEventListener('click', () => openNewGameMode(btn.dataset.newgame));
  });
  $('#ngPresetLink')?.addEventListener('click', () => {
    $('#newGameModal').hidden = true;
    startNewGame(state.moduleId, 'preset');
  });
  $('#ngReroll')?.addEventListener('click', rerollRandomCard);
  $('#ngRandomGo')?.addEventListener('click', () => chooseNewGame('random', runtime.ngCard));
  $('#ngCustomReset')?.addEventListener('click', () => {
    ['#ngName', '#ngGrade', '#ngSchool', '#ngTalent', '#ngTalentNote', '#ngPersona', '#ngBg', '#ngSkills'].forEach((sel) => {
      const el = $(sel);
      if (el) el.value = '';
    });
    runtime.ngCustomCard = null;
    const box = $('#ngCustomPreview');
    if (box) {
      box.hidden = true;
      box.innerHTML = '';
    }
  });
  $('#ngComplete')?.addEventListener('click', () => completeCustomForm());
  ['#ngName', '#ngGrade', '#ngSchool', '#ngTalent', '#ngTalentNote', '#ngPersona', '#ngBg', '#ngSkills', '#ngFocus'].forEach((sel) => {
    $(sel)?.addEventListener('input', () => {
      runtime.ngCustomCard = null;
    });
  });
  $('#ngCustomGo')?.addEventListener('click', () => {
    const form = readCustomForm();
    if (!form.name.trim() && !form.talent.trim() && !form.skillsText.trim()) {
      toast('至少写个名字或天赋，不然守秘人认不出你');
      return;
    }
    const card = runtime.ngCustomCard || buildCustomCard(form);
    chooseNewGame('custom', card);
  });
  $('#ngIpPick')?.addEventListener('change', renderIpList);
  $('#ngIpReroll')?.addEventListener('click', () => {
    const box = $('#ngIpList');
    if (!box) return;
    box.classList.add('rerolling');
    renderIpList();
    setTimeout(() => box.classList.remove('rerolling'), 300);
  });
  $('#ngIpList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.ng-ip-card');
    if (!btn) return;
    chooseNewGame('ip', ipCardFromButton(btn));
  });
  $('#btnExport').addEventListener('click', exportMarkdown);

  $$('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.close;
      if (id) document.getElementById(id).hidden = true;
      if (id === 'battleModal') {
        const done = runtime.battle?.over;
        runtime.battle = null;
        // 打完了才接着叙述；中途逃走就什么都不做
        if (done) setTimeout(() => resumeStory(), 260);
      }
    });
  });

  $('#btnGalleryUpload').addEventListener('click', () => {
    pickImageFile((url) => {
      const cb = galleryTarget;
      closeGallery();
      if (cb) cb(url);
    });
  });

  $('#galleryGrid').addEventListener('click', (e) => {
    const item = e.target.closest('.g-item');
    if (!item) return;
    const cb = galleryTarget;
    closeGallery();
    if (cb) cb(item.dataset.url);
  });

  $('#battleEnemies').addEventListener('click', (e) => {
    const card = e.target.closest('[data-enemy]');
    if (!card || !runtime.battle) return;
    runtime.battle.target = card.dataset.enemy;
    battleRender();
  });

  $('#bstUse').addEventListener('click', battleUseSelected);
  $('#bstCombo')?.addEventListener('click', battlePlayerCombo);
  $('#bstOrder')?.addEventListener('change', (e) => {
    const b = runtime.battle;
    if (!b) return;
    b.order = e.target.value;
    const label = { normal: '自由行动', focus: '集火你选的目标', cover: '掩护你', heal: '优先给你治疗' }[b.order];
    battleLog(`同伴收到指令：${label}。`, 'dim');
    battleRender();
    SFX.play('click');
  });
  $('#bstRow')?.addEventListener('click', () => {
    const b = runtime.battle;
    const me = b?.allies.find((a) => a.player);
    if (!me) return;
    me.row = (me.row || 'front') === 'front' ? 'back' : 'front';
    battleLog(`${me.name} 退到后排，把前排让给了同伴。`, 'dim');
    battleRender();
    SFX.play('click');
  });
  $('#bstSkill').addEventListener('change', () => {
    const el = $('#bstSkill');
    pulse(el, 'flash', 400);
  });
  $('#bstDefend').addEventListener('click', battlePlayerDefend);
  $('#bstItem').addEventListener('click', battlePlayerItem);
  $('#bstRetreat').addEventListener('click', battlePlayerRetreat);
  $('#bstSay').addEventListener('click', () => {
    const input = $('#battleInput');
    const text = input.value;
    input.value = '';
    battlePlayerSay(text);
  });
  $('#battleInput').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const input = $('#battleInput');
    const text = input.value;
    input.value = '';
    battlePlayerSay(text);
  });

  $$('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.hidden = true;
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') $$('.modal-backdrop').forEach((m) => { m.hidden = true; });
  });

  $('#moduleSelect').addEventListener('change', async (e) => {
    await startNewGame(e.target.value);
  });

  $('#sessionTitle').addEventListener('input', (e) => {
    state.title = e.target.value;
    persistSoon();
  });

  $('#saveGrid').addEventListener('click', (e) => {
    const card = e.target.closest('.save-card');
    if (!card) return;
    const id = card.dataset.id;
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === 'load') {
      closeSaveMenus();
      loadSave(id);
    } else if (act === 'more') {
      const menu = card.querySelector('.save-menu');
      const willShow = menu.hidden;
      closeSaveMenus(menu);
      menu.hidden = !willShow;
    } else if (act === 'rename') {
      closeSaveMenus();
      beginRenameSave(card, id);
    } else if (act === 'export') {
      closeSaveMenus();
      exportSaveFile(id);
    } else if (act === 'bundle') {
      closeSaveMenus();
      exportSaveBundle(id);
    } else if (act === 'del') {
      if (btn.dataset.confirm !== '1') {
        btn.dataset.confirm = '1';
        btn.textContent = '再点一下删除';
        btn.classList.add('danger');
        setTimeout(() => {
          if (!btn.isConnected) return;
          btn.dataset.confirm = '0';
          btn.textContent = '删除';
          btn.classList.remove('danger');
        }, 3200);
        return;
      }
      closeSaveMenus();
      deleteSave(id);
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.save-menu') && !e.target.closest('[data-act="more"]')) closeSaveMenus();
  });

  // 角色卡编辑 + 技能投骰
  $('#sheetBody').addEventListener('input', (e) => {
    const c = state.character;
    const target = e.target;
    if (target.id === 'charName') { c.name = target.value; persistSoon(); return; }
    if (target.id === 'charOcc') { c.occupation = target.value; persistSoon(); return; }
    if (target.id === 'charAge') { c.age = clampInt(target.value, 15, 99); persistSoon(); return; }
    if (target.dataset.attr) {
      const key = target.dataset.attr;
      c.attrs[key] = clampInt(target.value, 1, 99);
      const derived = deriveFor(c);
      c.hpMax = derived.hp; c.mpMax = derived.mp;
      c.sanMax = derived.san;
      c.hp = Math.min(c.hp, c.hpMax);
      c.san = Math.min(c.san, c.sanMax);
      c.mp = Math.min(c.mp, c.mpMax);
      persistSoon();
      renderVitals();
      return;
    }
    if (target.dataset.vital) {
      const key = target.dataset.vital;
      const cap = key === 'luck' ? 99 : key === 'cor' ? 100 : maxOf(c, key);
      c[key] = clampInt(target.value, 0, cap);
      renderVitals();
      persistSoon();
      return;
    }
    if (target.dataset.skillInput) {
      const name = target.dataset.skillInput;
      c.skills[name] = clampInt(target.value, 0, 99);
      persistSoon();
    }
  });

  $('#sheetBody').addEventListener('click', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (e.target.closest('#btnBagInline')) { openBag(); return; }
    if (e.target.closest('#btnSkillsInline') || e.target.closest('#talentChip')) { openSkills(); return; }
    const row = e.target.closest('.skill');
    if (row && row.dataset.skill) rollSkill(row.dataset.skill);
  });

  /* 技能面板 */
  $('#btnSkills').addEventListener('click', openSkills);
  $('#skillBody').addEventListener('click', (e) => {
    if (e.target.closest('#btnAddSkill')) { addSkillRow(); return; }
    const tagBtn = e.target.closest('[data-tag]');
    if (tagBtn) {
      const ch = state.character;
      const name = tagBtn.dataset.tag;
      ch.derivedExtra = Array.isArray(ch.derivedExtra) ? ch.derivedExtra : [];
      if (name && !ch.derivedExtra.includes(name)) ch.derivedExtra.push(name);
      persistSoon();
      renderSkills();
      toast(`「${name}」已归到衍生技能`);
      return;
    }
    const untagBtn = e.target.closest('[data-untag]');
    if (untagBtn) {
      const ch = state.character;
      const name = untagBtn.dataset.untag;
      ch.derivedExtra = (ch.derivedExtra || []).filter((n) => n !== name);
      persistSoon();
      renderSkills();
      toast(`「${name}」已放回技能表`);
      return;
    }
    const renameBtn = e.target.closest('[data-rename]');
    if (renameBtn) {
      const row = renameBtn.closest('.skill');
      if (row) renameSkillRow(row);
      return;
    }
    const castBtn = e.target.closest('[data-cast]');
    if (castBtn) { castBranch(castBtn.dataset.cast); return; }
    if (e.target.tagName === 'INPUT') return;
    const row = e.target.closest('.skill');
    if (row && row.dataset.skill && row.dataset.editing !== '1') rollSkill(row.dataset.skill);
  });
  $('#skillBody').addEventListener('input', (e) => {
    if (!e.target.dataset.skillInput) return;
    const name = e.target.dataset.skillInput;
    state.character.skills[name] = clampInt(e.target.value, 0, 99);
    persistSoon();
  });
  $('#skillBody').addEventListener('change', () => {
    renderSheet();
    if (isOpen('#bagModal')) renderBag();
  });

  /* 行囊 / 装备 / 商店 */
  $('#btnBag').addEventListener('click', () => openBag('bag'));
  $('#bagTabs').addEventListener('click', (e) => {
    const tab = e.target.closest('[data-bagtab]');
    if (!tab) return;
    runtime.bagTab = tab.dataset.bagtab;
    renderBag();
  });
  $('#bagBody').addEventListener('click', (e) => {
    const hit = (attr) => {
      const el = e.target.closest(`[${attr}]`);
      return el ? el.getAttribute(attr) : null;
    };
    const buy = hit('data-buy');
    if (buy) { buyItem(buy); return; }
    const sell = hit('data-sell');
    if (sell) { sellItem(sell); return; }
    const use = hit('data-use');
    if (use) { useItem(use); return; }
    const equip = hit('data-equip');
    if (equip) { equipItem(equip); return; }
    const off = hit('data-unequip');
    if (off) { unequip(off); return; }
    const craft = hit('data-craft');
    if (craft) { craftItem(craft); return; }
  });

  /* 剧本库 */
  $('#btnShop').addEventListener('click', () => openBag('shop'));
  $('#btnAllies').addEventListener('click', openAllies);
  $('#allyGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-person]');
    if (!btn) return;
    showAllyDetail(btn.dataset.person);
  });
  $('#allyDetail').addEventListener('click', (e) => {
    const zoom = e.target.closest('[data-zoom]');
    if (zoom && zoom.dataset.zoom) {
      openLightbox(zoom.dataset.zoom, { kind: 'person', name: runtime.allyPick });
    }
  });
  document.addEventListener('click', (e) => {
    const img = e.target.closest('img');
    if (img && img.closest('#personModal, #profileModal, #log, #battleModal, #stageCast, #savesModal')) {
      openLightbox(img.getAttribute('src'));
      return;
    }
    if (e.target.closest('[data-close-lightbox]') || e.target.id === 'lightbox') closeLightbox();
  });

  /* 大图里直接换高清原图 */
  $('#btnLightboxUpload').addEventListener('click', () => {
    const owner = runtime.lightboxOwner;
    if (!owner) return;
    pickImage((url) => {
      if (owner.kind === 'character') {
        state.character.image = url;
        renderSheet();
      } else {
        const person = findCharacter(owner.name);
        if (person) person.image = url;
        renderPeople();
      }
      persist();
      closeLightbox();
      if (owner.kind === 'person' && runtime.peoplePick === owner.name) showPeopleDetail(owner.name);
      toast('立绘已换成原图');
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#lightbox').hidden) closeLightbox();
  });

  $('#btnScenarios').addEventListener('click', openScenarioModal);
  $('#btnScSave').addEventListener('click', saveScenario);
  $('#btnScReset').addEventListener('click', () => {
    resetScenarioForm();
    toast('表单已清空');
  });
  $('#btnScImport').addEventListener('click', () => $('#scFile').click());
  $('#btnScCover').addEventListener('click', () => {
    pickImage((url) => {
      renderCoverPreview(url);
      toast('封面已就位，记得保存剧本');
    });
  });
  $('#scFile').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (file) await importScenarioFile(file);
  });
  $('#scenarioList').addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const li = btn.closest('li');
    if (!li || !li.dataset.id) return;
    const id = li.dataset.id;
    const act = btn.dataset.act;
    if (act === 'use') {
      $('#scenarioModal').hidden = true;
      await startNewGame(`user:${id}`);
    }
    if (act === 'edit') await editScenario(id);
    if (act === 'del') await deleteScenario(id);
  });

  /* 人物质册 */
  $('#btnPeople').addEventListener('click', openPeople);
  $('#btnAddPerson').addEventListener('click', addPerson);
  $('#peopleGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    const card = e.target.closest('.person');
    if (!card) return;
    const idx = Number(card.dataset.idx);
    const person = (state.characters || [])[idx];
    if (!person) return;
    if (!btn) {
      showPeopleDetail(person.name);
      return;
    }
    if (btn.tagName === 'INPUT' || btn.tagName === 'TEXTAREA') return;
    if (btn.dataset.act === 'img') {
      pickImage((url) => {
        person.image = url;
        renderPeople();
        persist();
        toast(`已更新 ${person.name} 的立绘`);
      });
    }
    if (btn.dataset.act === 'del') {
      state.characters.splice(idx, 1);
      renderPeople();
      persist();
      toast('已移除');
    }
    if (btn.dataset.act === 'detail') showPeopleDetail(person.name);
    if (btn.dataset.act === 'edit') openPersonForm(person.name);
  });

  /* 人物档案右栏的操作 */
  $('#peopleDetail').addEventListener('click', (e) => {
    const zoom = e.target.closest('[data-zoom]');
    if (zoom) {
      openLightbox(zoom.getAttribute('data-zoom'), { kind: 'person', name: runtime.peoplePick });
      return;
    }
    const btn = e.target.closest('[data-people-act]');
    if (!btn) return;
    const name = runtime.peoplePick;
    const person = findCharacter(name);
    if (!person) return;
    if (btn.dataset.peopleAct === 'edit') openPersonForm(person.name);
    if (btn.dataset.peopleAct === 'upload') {
      pickImage((url) => {
        person.image = url;
        renderPeople();
        persist();
        toast('立绘已更新');
      });
    }
    if (btn.dataset.peopleAct === 'del') {
      const idx = (state.characters || []).findIndex((c) => c.name === person.name);
      if (idx >= 0) state.characters.splice(idx, 1);
      runtime.peoplePick = '';
      renderPeople();
      persist();
      toast('已移除');
    }
  });

  /* 人物详情 */
  $('#personModal').addEventListener('click', (e) => {
    const graphBtn = e.target.closest('[data-graph]');
    if (graphBtn) {
      openGraph(graphBtn.dataset.graph);
      return;
    }
    const bondBtn = e.target.closest('[data-bond]');
    if (bondBtn) {
      openBond(bondBtn.dataset.bond);
      openPersonDetail(bondBtn.dataset.bond);
      return;
    }
    const faceImg = e.target.closest('#btnNpcPortrait img');
    if (faceImg) {
      openLightbox(faceImg.getAttribute('src'), { kind: 'person', name: $('#personModal').dataset.name });
      return;
    }
    if (e.target.closest('[data-upload]') || e.target.closest('#btnNpcPortrait')) {
      const name = $('#personModal').dataset.name;
      const person = findPerson(name);
      if (!person) return;
      pickImage((url) => {
        person.image = url;
        renderPeople();
        openPersonDetail(person.name);
        persist();
        toast('立绘已更新');
      });
      return;
    }
    if (e.target.closest('[data-close="personModal"]')) {
      const name = $('#personModal').dataset.name;
      const person = findPerson(name);
      if (person) {
        person.note = $('#npcNote').value;
        renderPeople();
        persist();
      }
      const back = $('#personModal').dataset.from;
      delete $('#personModal').dataset.from;
      if (back === 'faction') openFactions();
      else if (back === 'people') openPeople();
    }
    if (e.target.closest('#btnNpcEdit')) {
      openPersonForm($('#personModal').dataset.name);
    }
  });

  /* 关系网 */
  $('#btnPeopleGraph')?.addEventListener('click', () => {
    const name = runtime.peoplePick || $('#personModal').dataset.name || (state.characters || [])[0]?.name;
    if (name) openGraph(name);
  });
  $('#graphModal').addEventListener('click', (e) => {
    if (e.target.closest('[data-close-graph]') || e.target.id === 'graphModal') {
      $('#graphModal').hidden = true;
      return;
    }
    const go = e.target.closest('[data-goto]');
    if (go) {
      const name = go.dataset.goto;
      if (name) renderGraph(name);
      return;
    }
    const un = e.target.closest('[data-unlink]');
    if (un) {
      removeGraphLink(un.dataset.unlink);
      toast('已删掉这条关系');
      return;
    }
    if (e.target.closest('#btnGraphAdd')) {
      addGraphLink();
      toast('关系已记下');
    }
  });
  $('#graphPick')?.addEventListener('change', (e) => {
    const v = e.target.value.trim();
    if (!v) return;
    const hit = (state.characters || []).find((p) => p.name === v) || (state.characters || []).find((p) => p.name.includes(v));
    if (hit) renderGraph(hit.name);
  });

  /* 新增 / 编辑人物 */
  $('#btnPersonParse').addEventListener('click', applyPersonLine);
  ['#pfOrg', '#pfRole', '#pfRank', '#pfAbility'].forEach((sel) => {
    $(sel)?.addEventListener('input', refreshPersonLoadout);
  });
  $('#pfOrg')?.addEventListener('input', (e) => {
    const pick = $('#pfOrgPick');
    if (pick) pick.value = e.target.value.trim();
  });
  $('#btnPersonSave').addEventListener('click', savePersonForm);
  $('#pfOrgPick')?.addEventListener('change', (e) => {
    const v = e.target.value;
    const org = $('#pfOrg');
    if (!org) return;
    org.value = v;
    refreshPersonLoadout();
  });
  $('#pfAff').addEventListener('input', (e) => { $('#pfAffVal').textContent = e.target.value; });
  $('#personFormModal').addEventListener('keydown', (e) => {
    if (e.target.id === 'pfLine' && e.key === 'Enter') {
      e.preventDefault();
      applyPersonLine();
    }
  });

  /* 势力 */
  $('#btnFactions').addEventListener('click', openFactions);
  $('#factionList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-faction]');
    if (!btn) return;
    $('#factionModal').dataset.faction = btn.dataset.faction;
    renderFactions();
  });
  $('#factionBody').addEventListener('click', (e) => {
    const card = e.target.closest('[data-person]');
    if (!card) return;
    openPersonDetail(card.dataset.person);
  });
  $('#peopleGrid').addEventListener('input', (e) => {
    const card = e.target.closest('.person');
    if (!card) return;
    const person = (state.characters || [])[Number(card.dataset.idx)];
    if (!person) return;
    const act = e.target.dataset.act;
    if (act === 'aff') {
      person.affinity = clampInt(e.target.value, 0, 100);
      const badge = card.querySelector('.aff-badge');
      if (badge) badge.textContent = `${affinityLabel(person.affinity)} ${person.affinity}`;
      const bar = card.querySelector('.aff-bar i');
      if (bar) bar.style.width = `${person.affinity}%`;
      persistSoon();
    }
    if (act === 'name') {
      person.name = e.target.value;
      persistSoon();
    }
    if (act === 'note') {
      person.persona = e.target.value;
      person.personaDirty = true;
      person.profile = null;
      persistSoon();
    }
  });

  /* 玩家立绘 */
  $('#sheetBody').addEventListener('click', (e) => {
    if (e.target.closest('#btnSheetProfile')) {
      openProfile();
      return;
    }
    if (!e.target.closest('#btnPortrait')) return;
    if (e.target.closest('.portrait i')) {
      pickImage((url) => {
        state.character.image = url;
        renderSheet();
        persist();
        toast('立绘已更新');
      });
      return;
    }
    openProfile();
  });

  /* 叙事里出现的人物 → 打开他的卡 */
  $('#log').addEventListener('click', (e) => {
    const fight = e.target.closest('[data-battle]');
    if (fight) {
      handleBattleInvite(fight.dataset.msg, fight.dataset.battle);
      return;
    }
    const npc = e.target.closest('[data-npc]');
    if (npc) {
      handleNpcEvent(npc.dataset.npc, Number(npc.dataset.opt));
      return;
    }
    const big = e.target.closest('[data-big]');
    if (big) {
      handleBigDay(big.dataset.big, big.dataset.how);
      return;
    }
    const card = e.target.closest('.cast-card');
    if (!card) return;
    openPersonDetail(card.dataset.cast);
  });

  /* 右侧大立绘 → 打开他的卡 */
  $('#sidePanel')?.addEventListener('click', (e) => {
    const now = e.target.closest('[data-now]');
    if (now) {
      editNow(now.dataset.now);
      return;
    }
    const fig = e.target.closest('[data-cast]');
    if (!fig) return;
    // 主页上的立绘先给「人物详情」，大图只在人物/伙伴/档案里点
    e.preventDefault();
    e.stopPropagation();
    openPersonDetail(fig.dataset.cast);
  });

  window.addEventListener('beforeunload', persist);
}

/* ------------------------------------------------------------ 启动 */

function fullRender() {
  renderModuleSelect();
  renderChapter();
  renderSheet();
  renderDice();
  renderLog();
  renderNow();
  renderPlanBox();
  renderOptions(state.lastOptions || []);
}

/** 选项条：模型给的 2~5 个具体行动，点一下填进输入框 */
function renderOptions(opts) {
  const bar = $('#optionsBar');
  if (!bar) return;
  const list = (Array.isArray(opts) ? opts : []).map((s) => String(s || '').trim()).filter(Boolean).slice(0, 5);
  state.lastOptions = list;
  if (!list.length) {
    bar.hidden = true;
    bar.innerHTML = '';
    return;
  }
  bar.hidden = false;
  bar.innerHTML = list
    .map((t, i) => `<button type="button" class="chip opt-chip" data-opt="${i}" title="点一下填进输入框，改完再发">${i + 1}· ${esc(t)}</button>`)
    .join('');
}

/* ------------------------------------------------------------ 顶栏图标 */
const TB_ICONS = {
  btnScenarios: '<path d="M4 5.5h9.5A1.5 1.5 0 0 1 15 7v8.5H5.5A1.5 1.5 0 0 1 4 14V5.5Z"/><path d="M6.5 8.5h6"/>',
  btnPeople: '<circle cx="8" cy="7" r="2.4"/><path d="M3.6 14c.6-2.3 2.3-3.6 4.4-3.6S11.8 11.7 12.4 14"/>',
  btnAllies: '<circle cx="6" cy="7.5" r="2"/><circle cx="11.4" cy="8" r="1.6"/><path d="M2.6 13.6c.5-1.9 1.9-3 3.4-3s2.9 1.1 3.4 3"/><path d="M10.4 10.8c1.4 0 2.6 1 3 2.6"/>',
  btnFactions: '<path d="M8 2.6 12.8 4v4.4c0 2.6-1.9 4.6-4.8 5.4-2.9-.8-4.8-2.8-4.8-5.4V4L8 2.6Z"/>',
  btnSkills: '<path d="M8 2.8 9.6 6l3.6.5-2.6 2.5.6 3.6L8 11l-3.2 1.6.6-3.6L2.8 6.5 6.4 6 8 2.8Z"/>',
  btnBag: '<path d="M4.4 6.4h7.2l.8 7.2H3.6l.8-7.2Z"/><path d="M6.4 6.4a1.6 1.6 0 0 1 3.2 0"/>',
  btnShop: '<path d="M2.8 3.6h1.6l1.2 6.6h6.2l1.4-4.8H5"/><circle cx="6.6" cy="12.5" r=".9"/><circle cx="11.2" cy="12.5" r=".9"/>',
  btnWiki: '<path d="M3 3.6h4l1 1.4 1-1.4h4v8.8H9.6L8 14.4 6.4 12.4H3V3.6Z"/>',
  btnSaves: '<path d="M3.4 3.4h6.6l2.6 2.6v6.6H3.4V3.4Z"/><path d="M6 3.4v3.2h3.4V3.4"/><path d="M5.4 9.4h5.2v3.2H5.4"/>',
  btnExport: '<path d="M8 2.8v6.4"/><path d="M5.6 6.8 8 9.2l2.4-2.4"/><path d="M3.4 10.4v2.4h9.2v-2.4"/>',
  btnSettings: '<circle cx="8" cy="8" r="2.1"/><path d="M8 2.6v1.6M8 11.8v1.6M2.6 8h1.6M11.8 8h1.6M4.2 4.2l1.1 1.1M10.7 10.7l1.1 1.1M11.8 4.2l-1.1 1.1M5.3 10.7l-1.1 1.1"/>',
};

function decorateTopbar() {
  Object.entries(TB_ICONS).forEach(([id, path]) => {
    const btn = document.getElementById(id);
    if (!btn || btn.querySelector('.tb-ic')) return;
    const label = btn.textContent.trim();
    if (label) btn.title = label;
    const span = document.createElement('span');
    span.className = 'tb-ic';
    span.innerHTML = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
    btn.prepend(span);
  });
}

/* ------------------------------------------------------------ 开场页 */
function renderLanding() {
  const sc = currentScenario();
  const title = sc ? sc.title : '自由团';
  const kicker = sc && sc.system === 'academy' ? '刻乃滨 · 学园都市' : '跑团 · 守秘人';
  $('#landingKicker').textContent = kicker;
  $('#landingTitle').textContent = title;
  $('#landingSub').textContent = (sc && sc.subtitle) || '';
  $('#landingBrief').textContent = (sc && sc.brief) || '';
  const secs = sc && Array.isArray(sc.sections) ? sc.sections.length : 0;
  const people = (state.characters || []).length;
  const bits = [];
  if (secs) bits.push(`资料 ${secs} 节`);
  if (people) bits.push(`人物 ${people} 位`);
  if (state.character) bits.push(`当前角色 ${state.character.name}`);
  $('#landingMeta').textContent = bits.join(' · ');

  const art = $('#landingArt');
  const cover = sc && sc.cover ? withVer(sc.cover) : '';
  if (cover) {
    art.src = cover;
    art.hidden = false;
  } else {
    art.removeAttribute('src');
    art.hidden = true;
  }

  const cont = $('#landingContinue');
  const has = Boolean(runtime.bootRestored) && state.messages.length > 1;
  cont.disabled = !has;
  cont.classList.toggle('is-dim', !has);
}

function showLanding() {
  renderLanding();
  const box = $('#landing');
  if (box) box.hidden = false;
}

function hideLanding() {
  const box = $('#landing');
  if (box) box.hidden = true;
}

async function init() {
  try {
    const res = await fetch('/api/modules');
    const data = await res.json();
    runtime.modules = data.modules || [];
  } catch {
    runtime.modules = [];
  }

  if (!runtime.modules.length) {
    runtime.modules = [{
      id: 'free',
      title: '自由团',
      era: '守秘人自定',
      difficulty: '★☆☆',
      tags: ['自由'],
      tagline: '没有模组，只有你和一个愿意即兴的守秘人。',
      public: '一切由你开场。',
      intro: '（未加载到模组文件 data/modules.json，当前为自由团。）\n\n雨夜，你站在一扇不该开着的门前。',
      truth: '守秘人自行决定真相。',
      npcs: [], clues: [], scenes: [], tone: '克制、暧昧。',
    }];
  }

  await refreshScenarios();

  loadTheme();
  try { SFX.on = localStorage.getItem('trpg.sfx') !== '0'; } catch { /* ignore */ }

  // Fetch the server snapshot before restoring local fields. The server roster wins
  // for character identity/images while other local session fields are preserved.
  await refreshApiState();
  const restored = restoreLocal();
  runtime.bootRestored = Boolean(restored);

  if (!scenarioExists(state.moduleId)) {
    const preferred = runtime.scenarios.find((s) => s.id === 'pure-academy') || runtime.scenarios[0];
    state.moduleId = preferred ? `user:${preferred.id}` : `builtin:${runtime.modules[0].id}`;
  }

  const opening = currentScenario();
  const sysKey = opening ? opening.system : 'coc';
  if (!state.character || systemOf(state.character).key !== sysKey) {
    state.character = newCharacterFor(opening);
  }
  ensureInventory(state.character);
  syncCharacters();
  applyServerRoster(opening);
  ensureScene();
  if (!state.scene.time && !state.scene.place) state.scene = defaultSceneFor(opening);
  ensureClock();

  bindEvents();
  decorateTopbar();
  fullRender();
  // 词条索引是异步的：等图鉴到齐后给已有正文补一遍链接
  ensureTerms().then(() => {
    $$('.msg.kp .bubble').forEach((b) => decorateTerms(b));
  }).catch(() => {});
  if (!state.messages.length) {
    appendMessage({ id: uid(), role: 'assistant', content: opening.intro, raw: opening.intro, ts: Date.now() });
    state.title = `《${opening.title}》${sysKey === 'academy' ? '记录' : '调查记录'}`;
    $('#sessionTitle').value = state.title;
  }

  // 状态胶囊点一下 = 重新问一次；切回窗口时如果太久没问过也问一次
  let lastApiCheck = Date.now();
  const recheck = () => {
    lastApiCheck = Date.now();
    refreshApiState();
  };
  $('#statusChip')?.addEventListener('click', recheck);
  window.addEventListener('focus', () => {
    if (Date.now() - lastApiCheck > 20000) recheck();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - lastApiCheck > 20000) recheck();
  });

  if (!runtime.configured) {
    appendMessage({
      id: uid(),
      role: 'system',
      content: '演示模式：还没有配置模型 API，下面由本地示例叙述代替守秘人。到右上角「设置」填入 Key 即可接入真实模型。',
      ts: Date.now(),
      meta: { system: true, demoNote: true },
    });
  } else if (restored) {
    appendMessage({
      id: uid(),
      role: 'system',
      content: '已恢复上次的记录。',
      ts: Date.now(),
      meta: { system: true, restoreNote: true },
    });
  }

  autoGrow();
  scrollBottom(true);

  // 全新开局：先给一张封面，选「新的世界线 / 继续 / 读档」
  if (!restored) showLanding();
}

/* ============ 音效（纯合成，不依赖音频文件） ============ */
const SFX = {
  on: true,
  ctx: null,
  ensure() {
    if (!this.on) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  blip(freq = 520, dur = 0.06, type = 'triangle', gain = 0.05) {
    const ctx = this.ensure();
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = gain;
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + dur);
  },
  noise(dur = 0.16, gain = 0.06, lp = 1400) {
    const ctx = this.ensure();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    f.type = 'lowpass';
    f.frequency.value = lp;
    g.gain.value = gain;
    src.buffer = buf;
    src.connect(f).connect(g).connect(ctx.destination);
    src.start();
  },
  play(kind) {
    if (!this.on) return;
    try {
      if (kind === 'dice') { this.noise(0.14, 0.07, 2200); setTimeout(() => this.noise(0.1, 0.04, 1600), 60); }
      else if (kind === 'click') this.blip(680, 0.05, 'sine', 0.035);
      else if (kind === 'page') this.noise(0.22, 0.03, 900);
      else if (kind === 'hit') { this.noise(0.1, 0.09, 700); this.blip(140, 0.12, 'sawtooth', 0.04); }
      else if (kind === 'crit') { this.blip(880, 0.1, 'square', 0.04); setTimeout(() => this.blip(1320, 0.12, 'square', 0.035), 90); }
      else if (kind === 'level') { this.blip(660, 0.1, 'sine', 0.05); setTimeout(() => this.blip(990, 0.14, 'sine', 0.05), 110); }
    } catch { /* 忽略音频失败 */ }
  },
};

/* ============ 主题 ============ */
const THEMES = { archive: '档案室', festival: '学园祭' };
function applyTheme(name) {
  const key = THEMES[name] ? name : 'archive';
  document.documentElement.dataset.theme = key;
  try { localStorage.setItem('trpg.theme', key); } catch { /* ignore */ }
  const pick = $('#themePick');
  if (pick) pick.value = key;
}
function loadTheme() {
  let saved = 'archive';
  try { saved = localStorage.getItem('trpg.theme') || 'archive'; } catch { /* ignore */ }
  applyTheme(saved);
}

/* ============ 明天的安排 ============ */
const PLAN_INFO = {
  train: { name: '训练', desc: '一门技能 +2，经验 +20' },
  work: { name: '打工', desc: '+800 円，经验 +10' },
  date: { name: '见人', desc: '好感 +6' },
  hunt: { name: '查线索', desc: '经验 +15，一条情报' },
};
const HUNT_LINES = [
  '你在封止蚀域的边线上捡到半张被雨泡烂的值班表，上面有个名字被反复圈过。',
  '便利店的旧监控里，凌晨三点多出一个站着不动的人影，四十秒后又不见了。',
  '有人在公告栏贴了张寻物启事，找的不是东西，是一段录音。',
];

function ensurePlan() {
  if (!state.plan || typeof state.plan !== 'object') state.plan = null;
  return state.plan;
}

function planDateLabel() {
  const p = ensurePlan();
  if (!p) return '';
  return p.date;
}

function openPlan() {
  const plan = ensurePlan();
  const skillSel = $('#planSkill');
  const whoSel = $('#planWho');
  if (skillSel) {
    const names = Object.keys(state.character?.skills || {});
    skillSel.innerHTML = names.map((n) => `<option value="${esc(n)}">${esc(n)}</option>`).join('');
  }
  if (whoSel) {
    const list = (state.characters || []).slice().sort((a, b) => (b.affinity || 0) - (a.affinity || 0)).slice(0, 40);
    whoSel.innerHTML = list.map((c) => `<option value="${esc(c.name)}">${esc(c.name)}${c.org ? ' · ' + esc(c.org) : ''}</option>`).join('');
  }
  if (plan) {
    const hint = $('#planHint');
    if (hint) hint.textContent = `已经安排好了：明天 ${PLAN_INFO[plan.kind]?.name || plan.kind}${plan.who ? '（' + plan.who + '）' : ''}${plan.skill ? '（' + plan.skill + '）' : ''}。改一个也行。`;
  }
  SFX.play('page');
  $('#planModal').hidden = false;
}

function setPlan(kind) {
  ensureClock();
  const next = clockDate();
  next.setDate(next.getDate() + 1);
  const date = `${next.getFullYear()}-${pad2(next.getMonth() + 1)}-${pad2(next.getDate())}`;
  const skill = kind === 'train' ? ($('#planSkill')?.value || '') : '';
  const who = kind === 'date' ? ($('#planWho')?.value || '') : '';
  state.plan = { date, kind, skill, who, done: false };
  persistSoon();
  renderPlanBox();
  toast(`已安排明天：${PLAN_INFO[kind]?.name || kind}`, 2200);
  $('#planModal').hidden = true;
}

function renderPlanBox() {
  const block = $('#planBlock');
  const box = $('#planBox');
  if (!block || !box) return;
  const plan = ensurePlan();
  if (!plan) { block.hidden = true; return; }
  block.hidden = false;
  const info = PLAN_INFO[plan.kind] || { name: plan.kind, desc: '' };
  box.innerHTML = `<div class="plan-on"><b>${esc(plan.date)}</b><span>${esc(info.name)}${plan.skill ? ' · ' + esc(plan.skill) : ''}${plan.who ? ' · ' + esc(plan.who) : ''}</span><em>${esc(info.desc)}</em></div>`;
}

function settlePlan() {
  const plan = ensurePlan();
  if (!plan || plan.done) return false;
  ensureClock();
  const today = stampClock().slice(0, 10);
  if (today < plan.date) return false;
  plan.done = true;
  const c = state.character;
  if (!c) return false;
  if (plan.kind === 'train') {
    const name = plan.skill || Object.keys(c.skills || {})[0];
    if (name) {
      const before = Number(c.skills[name]) || 0;
      c.skills[name] = clampInt(before + 2, 1, 99);
      pushSystemLine(`训练结算 · ${name} ${before} → ${c.skills[name]}｜在训练场泡了一整天，肌肉记住了那个角度`, 'gain');
    }
    applyExp({ delta: 20, reason: '一天的基础训练' });
  } else if (plan.kind === 'work') {    c.money = (Number(c.money) || 0) + 800;
    pushSystemLine('打工结算 · +800 円｜便利店夜班，客人比蚀兽还难缠', 'gain');
    applyExp({ delta: 10, reason: '一晚上的打工' });
  } else if (plan.kind === 'date') {
    const who = plan.who || (state.characters || []).slice().sort((a, b) => (b.affinity || 0) - (a.affinity || 0))[0]?.name;
    if (who) {
      const p = findCharacter(who);
      if (p) {
        const before = Number(p.affinity) || 0;
        p.affinity = clampInt(before + 6, 0, 100);
        pushSystemLine(`约会结算 · ${p.name} 好感 ${before} → ${p.affinity}（${affinityLabel(p.affinity)}）｜你们在外面待了一整个下午`, 'gain');
      }
    }
    applyExp({ delta: 12, reason: '和人在校外待了一天' });
  } else if (plan.kind === 'hunt') {
    const line = HUNT_LINES[Math.floor(Math.random() * HUNT_LINES.length)];
    pushSystemLine(`查线索结算 · ${line}`, 'gain');
    applyExp({ delta: 15, reason: '在蚀域边上蹲了一整天' });
  }
  renderPlanBox();
  persistSoon();
  return true;
}

/* ============ 章节回放 ============ */
function openChapters() {
  const list = $('#chapterList');
  if (!list) return;
  const groups = [];
  let cur = null;
  state.messages.forEach((m) => {
    if (m.role !== 'assistant' || m.meta?.silent) return;
    const no = Number(m.sceneNo) || 0;
    if (!cur || cur.no !== no) {
      cur = { no, first: m, count: 0, text: '' };
      groups.push(cur);
    }
    cur.count += 1;
    cur.text += String(m.content || '');
  });
  if (!groups.length) {
    list.innerHTML = '<p class="muted">还没有叙述可以回放。</p>';
  } else {
    list.innerHTML = groups
      .slice()
      .reverse()
      .map((g) => {
        const head = String(g.text).replace(/【[^】]*】/g, '').replace(/\s+/g, ' ').trim().slice(0, 70);
        return `<button class="chapter-item" type="button" data-msg="${esc(g.first.id)}">
          <b>场景 #${g.no || '?'}</b><span>${g.count} 条叙述</span><em>${esc(head)}…</em>
        </button>`;
      })
      .join('');
  }
  SFX.play('page');
  $('#chapterModal').hidden = false;
}

function jumpToMessage(id) {
  const el = runtime.els.get(id)?.wrap;
  $('#chapterModal').hidden = true;
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  el.classList.add('flash');
  setTimeout(() => el.classList.remove('flash'), 1500);
}

/* ============ 所属势力 ============ */
function myFactionName() {
  const c = state.character || {};
  const raw = String(c.school || c.org || '').trim();
  const head = raw ? raw.split(/[·・/]/)[0].trim() : '';
  // 「浜 / 滨」这类异体写法按同一势力处理
  const norm = (s) => String(s || '').replace(/浜/g, '滨').replace(/\s+/g, '').trim();
  const all = factionIndex();
  if (head && all.some((f) => f.name === head)) return head;
  const hit = all.find((f) => norm(f.name) === norm(head)) || all.find((f) => head && (norm(head).includes(norm(f.name)) || norm(f.name).includes(norm(head))));
  if (hit) return hit.name;
  return head || (all[0] ? all[0].name : '');
}

function renderAffil() {
  const block = $('#affilBlock');
  if (!block) return;
  const all = factionIndex();
  if (!all.length) {
    block.hidden = true;
    return;
  }
  const name = myFactionName();
  const fac = all.find((f) => f.name === name) || null;
  if (!fac) {
    block.hidden = true;
    return;
  }
  block.hidden = false;
  const top = fac.members.slice().sort((a, b) => tierOf(b.rank) - tierOf(a.rank)).slice(0, 3);
  $('#affilBox').innerHTML = `
    <div class="affil-head"><b>${esc(fac.name)}</b><span>${fac.members.length} 人</span></div>
    <div class="affil-people">${top
      .map((p) => `<button class="affil-person" data-cast="${esc(p.name)}">
        <span class="af-face">${p.image ? `<img src="${thumb(p.image, 240)}" alt="" />` : esc((p.name || '?').slice(0, 1))}</span>
        <i>${esc(p.name)}</i></button>`)
      .join('')}</div>
    <div class="affil-tip">点一个人看详情；「势力」里能看到全部。</div>`;
}

/* ============ 图鉴 ============ */
const WIKI_CACHE = { at: 0, entries: [] };

async function loadWiki() {
  if (WIKI_CACHE.entries.length && Date.now() - WIKI_CACHE.at < 120000) return WIKI_CACHE.entries;
  try {
    const r = await fetch('/api/wiki');
    const d = await r.json();
    WIKI_CACHE.entries = d.entries || [];
    WIKI_CACHE.at = Date.now();
  } catch {
    WIKI_CACHE.entries = [];
  }
  return WIKI_CACHE.entries;
}

async function openWiki() {
  $('#wikiModal').hidden = false;
  await loadWiki();
  const tops = WIKI_CACHE.entries.filter((e) => e.depth === 1);
  if (!runtime.wiki) runtime.wiki = { cat: tops[0] ? tops[0].path[0] : '', q: '', id: null };
  renderWiki();
}

function renderWiki() {
  const entries = WIKI_CACHE.entries;
  const w = runtime.wiki || (runtime.wiki = { cat: '', q: '', id: null });
  const tops = entries.filter((e) => e.depth === 1);
  const q = (w.q || '').trim();
  if (q) {
    const hits = entries.filter((e) => e.depth > 0 && (String(e.title).includes(q) || String(e.desc).includes(q)));
    $('#wikiCats').innerHTML = `<div class="wiki-hint">搜索「${esc(q)}」命中 ${hits.length} 条</div>`;
    $('#wikiList').innerHTML = hits.length
      ? hits.slice(0, 80).map((e) => `<button class="wiki-item" data-wiki="${e.id}"><b>${esc(e.title)}</b><i>${esc(e.path.slice(0, -1).join(' / '))}</i></button>`).join('')
      : '<div class="wiki-hint">没有这一条。换个词试试，比如「蚀域」「对策厅」「好感」。</div>';
    if (!hits.some((e) => e.id === w.id)) w.id = hits[0] ? hits[0].id : null;
  } else {
    const cat = w.cat || (tops[0] ? tops[0].path[0] : '');
    w.cat = cat;
    $('#wikiCats').innerHTML = tops
      .map((t) => `<button class="wiki-cat${t.path[0] === cat ? ' on' : ''}" data-cat="${esc(t.title)}">${esc(t.title)}</button>`)
      .join('');
    const list = entries.filter((e) => e.depth > 1 && e.path[0] === cat);
    $('#wikiList').innerHTML = list.length
      ? list.map((e) => `<button class="wiki-item${e.id === w.id ? ' on' : ''}" data-wiki="${e.id}">${e.img ? `<img src="${esc(e.img)}" alt="" loading="lazy" />` : ''}<span><b>${esc(e.title)}</b><i>${esc(e.path.slice(1, -1).join(' / ') || cat)}</i></span></button>`).join('')
      : '<div class="wiki-hint">这一类还没有子条目。</div>';
    if (!list.some((e) => e.id === w.id)) w.id = list[0] ? list[0].id : null;
  }
  renderWikiDetail();
}

function renderWikiDetail() {
  const w = runtime.wiki || {};
  const e = WIKI_CACHE.entries.find((x) => x.id === w.id);
  const box = $('#wikiDetail');
  if (!e) {
    box.innerHTML = '<div class="wiki-hint">点左边一条，正文显示在这里。</div>';
    return;
  }
  const paras = String(e.desc || '').split(/\n+/).filter(Boolean)
    .map((p) => `<p>${esc(p)}</p>`).join('');
  box.innerHTML = `
    ${e.img ? `<div class="wiki-cover"><img src="${esc(e.img)}" alt="${esc(e.title)}" /></div>` : ''}
    <h3>${esc(e.title)}</h3>
    <div class="wiki-path">${esc(e.path.join(' / '))}</div>
    <div class="wiki-text">${paras || '<p class="muted">（这一条没有正文，只有标题。）</p>'}</div>`;
  box.scrollTop = 0;
}

/* ============ 长期记忆：前情提要 ============ */

const MEMORY_EVERY = 16;
const MEMORY_KEEP = 5;
const MEMORY_CHARS_MAX = 1600;
const MEMORY_BLOCK_CHARS = 320;

function memoryTierText(blocks) {
  const total = blocks.reduce((s, b) => s + String(b.text || '').length, 0);
  const merged = blocks.filter((b) => (b.cover || 1) > 1).length;
  return `${blocks.length} 段 · ${total} 字${merged ? ` · 并 ${merged}` : ''}`;
}

function memoryBlockPrompt() {
  const blocks = state.memory?.blocks || [];
  if (!blocks.length) return '';
  // 老段在前、新段在后；总量封顶，防止提示词无限变长
  const picked = [];
  let budget = MEMORY_CHARS_MAX;
  for (let i = blocks.length - 1; i >= 0; i -= 1) {
    const t = String(blocks[i].text || '');
    if (budget - t.length < 0 && picked.length) break;
    picked.unshift(t);
    budget -= t.length;
  }
  const text = picked.map((t) => `- ${t}`).join('\n');
  return `\n## 前情提要（已经发生过的事，按它当既定事实）\n${text}\n- 提要只记结论、承诺与关系变化；具体台词与环境以你眼前的叙述为准，不要凭空补写提要里没有的桥段。\n`;
}

/** 一次性的非流式调用：拿完整文本，用于摘要等后台任务 */
async function chatOnce(system, messages) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system, messages }),
  });
  if (!res.ok || !res.body) throw new Error('摘要请求失败');
  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let text = '';
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split('\n\n');
    buffer = parts.pop() || '';
    for (const part of parts) {
      const line = part.split('\n').find((l) => l.startsWith('data:'));
      if (!line) continue;
      const payload = line.slice(5).trim();
      if (!payload) continue;
      let data;
      try {
        data = JSON.parse(payload);
      } catch {
        continue;
      }
      if (data.delta) text += data.delta;
      if (data.done && typeof data.text === 'string' && data.text.length > text.length) text = data.text;
    }
  }
  return text.trim();
}

/** 把一段消息压成摘要要用的纯文本 */
function transcriptForMemory(msgs) {
  const lines = [];
  for (const m of msgs) {
    if (!m) continue;
    if (m.role === 'user') {
      lines.push(`玩家：${String(m.content || '').replace(/\s+/g, ' ').slice(0, 160)}`);
    } else if (m.role === 'assistant') {
      const body = String(m.content || '').replace(/\s+/g, ' ');
      if (!body) continue;
      const cast = Array.isArray(m.cast) ? m.cast.map((x) => x.name).filter(Boolean) : [];
      lines.push(`守秘人：${body.slice(0, 260)}${cast.length ? `（出场：${cast.join('、')}）` : ''}`);
    } else if (m.role === 'system') {
      const body = String(m.content || '').replace(/\s+/g, ' ');
      if (/好感|状态|经验|技能|心情|等级|收获|战斗结束/.test(body)) lines.push(`系统：${body.slice(0, 120)}`);
    }
  }
  return lines.join('\n');
}

/** 演示模式：不联网，直接用消息里的变化拼一份提纲 */
function heuristicSummary(msgs) {
  const bits = [];
  const places = [];
  const people = [];
  const facts = [];
  const acts = [];
  for (const m of msgs) {
    if (!m) continue;
    if (m.role === 'assistant') {
      const stampText = String(m.raw || m.content || '');
      const placeHit = /地点[:：]\s*([^】|｜]+)/.exec(stampText);
      if (placeHit) {
        const place = placeHit[1].trim();
        if (place && places[places.length - 1] !== place) places.push(place);
      }
      if (Array.isArray(m.cast)) {
        for (const c of m.cast) if (c?.name && !people.includes(c.name)) people.push(c.name);
      }
    } else if (m.role === 'user') {
      const line = String(m.content || '').replace(/\s+/g, ' ').trim().replace(/[。，、；！？,.!?~～]+$/, '');
      if (line && line !== acts[acts.length - 1]) acts.push(line.slice(0, 26));
    } else if (m.role === 'system') {
      const body = String(m.content || '');
      if (/好感变化/.test(body)) facts.push(body.replace(/^系统[:：]\s*/, '').slice(0, 40));
      else if (/心情转为/.test(body)) facts.push(body.slice(0, 40));
    }
  }
  if (acts.length) bits.push(`你做过：${acts.slice(-3).join(' / ')}`);
  if (places.length) bits.push(`到过：${places.slice(-4).join(' → ')}`);
  if (people.length) bits.push(`见过：${people.slice(-5).join('、')}`);
  if (facts.length) bits.push(`关系与状态：${facts.slice(-3).join('；')}`);
  return bits.join('；');
}

async function summarizeSpan(msgs) {
  const transcript = transcriptForMemory(msgs);
  if (!transcript) return '';
  if (!runtime.configured) return heuristicSummary(msgs);
  try {
    const out = await chatOnce(
      '你是跑团记录员。把给到的这段跑团记录压成 3–5 条要点，每条一句短句（不超过 40 字），只写「发生了什么、谁和谁的关系变了、答应了什么、线索与代价」，不要文采、不要评价、不要编造记录里没有的事。用「- 」开头列出。',
      [{ role: 'user', content: transcript.slice(0, 9000) }],
    );
    return out
      .split('\n')
      .map((l) => l.replace(/^[-*·]\s*/, '').trim())
      .filter(Boolean)
      .slice(0, 5)
      .join('；');
  } catch {
    return heuristicSummary(msgs);
  }
}

/** 把两条旧提要压成一条更高层的提要（模型不在就本地合并） */
async function mergeMemoryBlocks(a, b) {
  const cover = (Number(a.cover) || 1) + (Number(b.cover) || 1);
  const stage = Math.max(Number(a.stage) || 1, Number(b.stage) || 1) + 1;
  const target = Math.max(110, Math.min(240, Math.round((String(a.text).length + String(b.text).length) * 0.55)));
  const base = { upto: b.upto, cover, stage, at: new Date().toISOString(), sceneNo: b.sceneNo || a.sceneNo || 1 };
  if (runtime.configured) {
    try {
      const out = await chatOnce(
        '你是跑团记录员。把两段旧提要合成一段更短的总纲：只留人名、地点、做出的决定、结下的承诺、还没解决的线索与代价；删掉重复与过程细节；不要文采、不要评价、不要编造。只输出正文，不超过给定字数。',
        [{ role: 'user', content: `第一段：${a.text}\n第二段：${b.text}\n\n合成一段，${target} 字以内。` }],
      );
      const text = String(out || '').replace(/\s+/g, ' ').trim();
      if (text) return { ...base, text: text.slice(0, target + 40) };
    } catch {
      /* 落到本地合并 */
    }
  }
  const pieces = `${a.text}；${b.text}`
    .split(/[；;。]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const seen = new Set();
  const kept = [];
  for (let i = pieces.length - 1; i >= 0; i -= 1) {
    const p = pieces[i];
    const key = p.slice(0, 12);
    if (seen.has(key)) continue;
    seen.add(key);
    if (`${kept.join('；')}${kept.length ? '；' : ''}${p}`.length > target) break;
    kept.unshift(p);
  }
  const text = (kept.join('；') || `${a.text}；${b.text}`).slice(0, target);
  return { ...base, text };
}

/** 提要有上限：段数超了就把最老的两段并成一段，总字数超了继续并 */
async function consolidateMemory() {
  const mem = state.memory;
  if (!mem?.blocks?.length) return;
  let guard = 0;
  while (mem.blocks.length > MEMORY_KEEP && mem.blocks.length > 1 && guard++ < 8) {
    const merged = await mergeMemoryBlocks(mem.blocks[0], mem.blocks[1]);
    mem.blocks.splice(0, 2, merged);
  }
  guard = 0;
  const total = () => mem.blocks.reduce((s, x) => s + String(x.text || '').length, 0);
  while (total() > MEMORY_CHARS_MAX && mem.blocks.length > 1 && guard++ < 8) {
    const merged = await mergeMemoryBlocks(mem.blocks[0], mem.blocks[1]);
    mem.blocks.splice(0, 2, merged);
  }
}

async function maybeMemorize(force = false) {
  if (runtime.memorizing) return;
  const msgs = state.messages;
  const upto = Math.max(0, Number(state.memory?.upto) || 0);
  const span = msgs.length - upto - 4;
  if (!force && span < MEMORY_EVERY) return;
  if (span < 6) return;
  if (!force && runtime.memSkipUntil && msgs.length < runtime.memSkipUntil) return;
  runtime.memorizing = true;
  try {
    const text = await summarizeSpan(msgs.slice(upto, msgs.length - 4));
    if (!text) {
      // 这段实在压不出东西（比如纯演示空转）：先别再试，等再过几轮
      runtime.memSkipUntil = msgs.length + 6;
      return;
    }
    state.memory = state.memory || { upto: 0, blocks: [] };
    const block = {
      text: text.slice(0, MEMORY_BLOCK_CHARS),
      upto: msgs.length - 4,
      cover: 1,
      stage: 1,
      at: new Date().toISOString(),
      sceneNo: state.scene?.no || 1,
    };
    state.memory.blocks.push(block);
    state.memory.upto = block.upto;
    await consolidateMemory();
    state.memory.blocks = state.memory.blocks.slice(-MEMORY_KEEP);
    persistSoon();
    renderMemory();
    if (force) toast('已整理前情提要');
  } catch {
    /* 摘要失败就算了，不打断游戏 */
  } finally {
    runtime.memorizing = false;
  }
}

function renderMemory() {
  const box = $('#memoryBox');
  if (!box) return;
  const block = $('#memoryBlock');
  if (block) block.hidden = !state.messages.length;
  const blocks = state.memory?.blocks || [];
  if (!blocks.length) {
    box.innerHTML = `<div class="memory-empty">${runtime.configured ? '每过十几回合，我会自动把这段剧情压成一份提要，防止越玩越忘。' : '演示模式下也能整理提要（本地拼出来，不联网）。'}</div>`;
    return;
  }
  box.innerHTML = blocks
    .slice()
    .reverse()
    .map((b) => {
      const cover = Number(b.cover) || 1;
      const badge = cover > 1 ? `<b class="memory-cover">合 ${cover} 段</b>` : '';
      return `<div class="memory-row"><span class="memory-dot">·</span><span>${badge}${esc(b.text)}</span></div>`;
    })
    .join('');
  const head = $('#memoryTier');
  if (head) {
    head.textContent = memoryTierText(blocks);
    const merged = blocks.filter((b) => (b.cover || 1) > 1).length;
    head.title = merged
      ? `共 ${blocks.length} 段，其中 ${merged} 段是把更早的提要合并出来的（越久越短）`
      : `共 ${blocks.length} 段提要`;
  }
}

/* ============ 正文词条联动 ============ */

const TERM_MAX = 5;
/** 两字词太常见，包进正文会显得吵：只放行这几个核心词 */
const TERM_CORE = new Set(['蚀域', '蚀核', '蚀纹', '蚀力', '蚀能', '界膜', '蚀变']);

/** 用已缓存的图鉴词条建索引（首字 → 词条数组，长词优先） */
async function ensureTerms() {
  if (runtime.terms) return runtime.terms;
  let entries = [];
  try {
    entries = await loadWiki();
  } catch {
    entries = [];
  }
  const seen = new Set();
  const list = [];
  for (const e of entries) {
    const title = String(e.title || '').trim();
    if (!title || title.length < 2 || seen.has(title)) continue;
    if (Number(e.depth) < 2) continue;
    if (title.length < 3 && !TERM_CORE.has(title)) continue;
    seen.add(title);
    list.push({ id: String(e.id), title, cat: (e.path || []).join(' / '), desc: String(e.desc || '') });
  }
  list.sort((a, b) => b.title.length - a.title.length);
  runtime.terms = list;
  runtime.termIdx = new Map();
  for (const t of list) {
    const head = t.title[0];
    if (!runtime.termIdx.has(head)) runtime.termIdx.set(head, []);
    runtime.termIdx.get(head).push(t);
  }
  runtime.termById = new Map(list.map((t) => [t.id, t]));
  return list;
}

/** 把气泡正文里第一次出现的词条包起来，最多 8 个 */
function decorateTerms(root) {
  if (!root || !runtime.termIdx) return 0;
  const used = new Set();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (parent.closest('a,button,.term')) return NodeFilter.FILTER_REJECT;
      const text = node.nodeValue || '';
      return text.trim().length >= 2 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    },
  });
  const jobs = [];
  let node = walker.nextNode();
  while (node && used.size < TERM_MAX) {
    const text = node.nodeValue || '';
    let best = null;
    let bestAt = -1;
    for (let i = 0; i < text.length; i += 1) {
      const cands = runtime.termIdx.get(text[i]);
      if (!cands) continue;
      for (const t of cands) {
        if (used.has(t.id) || !text.startsWith(t.title, i)) continue;
        best = t;
        bestAt = i;
        break;
      }
      if (best) break;
    }
    if (best) {
      used.add(best.id);
      jobs.push({ node, term: best, at: bestAt });
    }
    node = walker.nextNode();
  }
  for (const job of jobs) {
    const text = job.node.nodeValue;
    const before = text.slice(0, job.at);
    const after = text.slice(job.at + job.term.title.length);
    const frag = document.createDocumentFragment();
    if (before) frag.appendChild(document.createTextNode(before));
    const link = document.createElement('a');
    link.className = 'term';
    link.dataset.term = job.term.id;
    link.title = job.term.cat;
    link.textContent = job.term.title;
    frag.appendChild(link);
    if (after) frag.appendChild(document.createTextNode(after));
    job.node.parentNode.replaceChild(frag, job.node);
  }
  return jobs.length;
}

function termPopHtml(t) {
  const body = t.desc.replace(/^#+\s*/gm, '').replace(/\n{2,}/g, '\n').trim();
  return `<div class="term-pop-head"><b>${esc(t.title)}</b><span>${esc(t.cat)}</span></div>
    <p class="term-pop-body">${esc(body.slice(0, 220))}${body.length > 220 ? '…' : ''}</p>
    <button class="term-pop-more" data-wiki="${esc(t.id)}">看全文</button>`;
}

function openTerm(id, anchor) {
  const pop = $('#termPop');
  const t = runtime.termById?.get(String(id));
  if (!pop || !t) return;
  pop.innerHTML = termPopHtml(t);
  pop.hidden = false;
  const rect = anchor.getBoundingClientRect();
  const width = Math.min(340, window.innerWidth - 24);
  pop.style.width = `${width}px`;
  const left = Math.min(Math.max(12, rect.left - 10), window.innerWidth - width - 12);
  const top = Math.min(rect.bottom + 8, window.innerHeight - 200);
  pop.style.left = `${left}px`;
  pop.style.top = `${Math.max(12, top)}px`;
  runtime.termOwner = anchor;
}

function closeTerm() {
  const pop = $('#termPop');
  if (pop) pop.hidden = true;
  runtime.termOwner = null;
}

/** 在图鉴里定位到某一条 */
function pickWikiEntry(id) {
  const e = WIKI_CACHE.entries.find((x) => String(x.id) === String(id));
  if (!e) return;
  runtime.wiki = { cat: e.path[0] || '', q: '', id };
  renderWiki();
  const list = $('#wikiList');
  const on = list?.querySelector('.wiki-item.on');
  if (on) on.scrollIntoView({ block: 'nearest' });
}

function bindTermEvents() {
  document.addEventListener('click', async (ev) => {
    const more = ev.target.closest?.('.term-pop-more');
    if (more) {
      const id = more.dataset.wiki;
      closeTerm();
      openWiki();
      setTimeout(() => pickWikiEntry(id), 60);
      return;
    }
    const link = ev.target.closest?.('.term');
    if (link) {
      ev.preventDefault();
      ensureTerms();
      openTerm(link.dataset.term, link);
      return;
    }
    if (!ev.target.closest?.('#termPop')) closeTerm();
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') closeTerm();
  });
}

/* ============ 好感反应台词 ============ */const AFF_LINES_UP = ['……嗯。', '你比看上去可靠。', '这话我记下了。', '（她/他把视线移开了一下）', '下次别冲那么前。', '（没有多说，但点了下头）'];
const AFF_LINES_DOWN = ['……', '你在说给谁听？', '（后退了半步）', '别靠这么近。', '算了。', '（没接话）'];

function affLine(up) {
  const pool = up ? AFF_LINES_UP : AFF_LINES_DOWN;
  return pool[Math.floor(Math.random() * pool.length)];
}

/** 把好感反应挂到最后一次出现这个人的叙述上 */
function attachReaction(name, up) {
  for (let i = state.messages.length - 1; i >= 0; i -= 1) {
    const m = state.messages[i];
    if (m.role !== 'assistant') continue;
    if (!castNamesFor(m).includes(name)) continue;
    m.react = m.react || {};
    m.react[name] = { text: affLine(up), up };
    return true;
  }
  return false;
}

/* ============ 好感事件（NPC 主动找你） ============ */
/** 按当前时钟取一个时间段说法，事件文案得跟「此刻」对得上 */
function npcCtx(name) {
  const hh = Number(state.clock?.hh ?? 8);
  const part = hh < 11 ? 'morning' : hh < 14 ? 'noon' : hh < 18 ? 'afternoon' : hh < 22 ? 'evening' : 'night';
  const todWord = { morning: '清早', noon: '午休时', afternoon: '下午', evening: '傍晚', night: '入夜后' }[part];
  const place = state.scene?.place || '学院里';
  const shortPlace = String(place).split(/[·・]/).map((s) => s.trim()).filter(Boolean).pop() || String(place).trim();
  const soon = part === 'morning' ? '放学后' : part === 'noon' ? '课后' : part === 'afternoon' ? '等会儿' : part === 'evening' ? '今晚' : '现在';
  return { name, part, todWord, place, shortPlace, soon };
}

const NPC_EVENT_TEMPLATES = [
  {
    id: 'wait',
    when: (c) => c.part !== 'night',
    title: (n) => `${n}在${c_(n).shortPlace}等你`,
    variants: [
      (n, c) => `${c.todWord}，${c.shortPlace}。${n}靠在墙边，手里两个还温的罐子；看见你，把其中一个递过来一半又收回去：「……你选哪个。」`,
      (n, c) => `你从${c.shortPlace}出来，${n}还站在原地没走，脚尖来回蹭着地：「……我顺路。」`,
      (n, c) => `${c.todWord}的${c.shortPlace}没什么人。${n}把一个纸袋塞进你怀里，转身就走：「别在路上打开。」`,
    ],
    opts: [
      { label: '接过来，道谢', aff: 6, line: '你接了那罐热的。她别过头去，耳根有点红。' },
      { label: '问她是不是有话要说', aff: 4, line: '她沉默了两秒：「……今天谢谢。」说完就走了。' },
      { label: '说自己还有事，先走了', aff: -4, line: '她把手收回去，点了点头，没有再看你。' },
    ],
  },
  {
    id: 'note',
    title: (n) => `${n}塞给你一张便签`,
    variants: [
      (n) => `回到教室时，储物柜缝里多了一张折成三折的便签，字迹是${n}的：「图书室第二排靠窗那本书里，有你要找的那页。别问我是怎么知道的。」`,
      (n) => `课本里夹着一张没署名的纸，末尾画着只有${n}会画的小记号：「今天别去三号馆。理由我以后再说。」`,
      (n) => `值日表背面有一行铅笔小字，认出是${n}的笔迹：「你昨天问的那件事，去问二年级的伊吹。别报我的名字。」`,
    ],
    opts: [
      { label: '按她说的去找', aff: 5, line: '那本书里夹着一张复印的旧名单，三个名字被划掉了。' },
      { label: '去问她为什么帮你', aff: 3, line: '「因为我不想再一个人查。」她说得很轻。' },
    ],
  },
  {
    id: 'invite',
    when: (c) => c.part !== 'night' && !/天台/.test(c.place),
    title: (n) => `${n}约你去天台`,
    variants: [
      (n, c) => `${c.todWord}，${n}把手机屏幕推到你面前，上面是一条还没发出去的消息：「${c.soon}，天台，五分钟。」她收回手机：「……你就当没看见。」`,
      (n, c) => `${n}在你桌角敲了两下，低声说：「${c.soon}，天台。我有话问你。」说完就走，没等你点头。`,
    ],
    opts: [
      { label: '「我看见了。」', aff: 7, line: '她愣了一下，然后笑出来：「那就放学见。」' },
      { label: '装作没懂', aff: -2, line: '她把手机塞回口袋，一下午都没再说话。' },
    ],
  },
];

/** 模板里按名字取上下文（模板签名保持 (name) ） */
function c_(name) {
  return npcCtx(name);
}

/** 取事件正文：新版存了 text，老档（或旧模板）没有就按 variants 现算，绝不能让渲染炸掉 */
function npcEventText(tpl, name, index = 0) {
  if (!tpl) return '';
  if (typeof tpl.text === 'function') {
    try {
      return tpl.text(name) || '';
    } catch {
      /* 落到 variants */
    }
  }
  const list = Array.isArray(tpl.variants) ? tpl.variants : [];
  if (!list.length) return '';
  const fn = list[index % list.length];
  try {
    return typeof fn === 'function' ? fn(name, npcCtx(name)) || '' : String(fn || '');
  } catch {
    return '';
  }
}

/** 从已存档的消息里读历史：刷新、读档都不会丢，这是去重的唯一依据 */
function npcHistory() {
  const rows = [];
  let asst = 0;
  for (const m of state.messages) {
    if (m.role === 'assistant' && !m.meta?.silent) asst += 1;
    const ev = m.meta?.npcEvent;
    if (ev) rows.push({ name: ev.name, tpl: ev.tpl, at: asst, sceneNo: ev.sceneNo || 0 });
  }
  return rows;
}

function npcHistoryUsed(rows) {
  const used = new Set(); // `${name}|${tpl}`：这件事对这个人只发生一次
  const per = new Map();
  const tpl = new Map();
  let lastAt = 0;
  let lastWho = '';
  let lastTpl = '';
  for (const r of rows) {
    used.add(`${r.name}|${r.tpl}`);
    per.set(r.name, Math.max(per.get(r.name) || 0, r.at));
    tpl.set(r.tpl, Math.max(tpl.get(r.tpl) || 0, r.at));
    if (r.at >= lastAt) {
      lastAt = r.at;
      lastWho = r.name;
      lastTpl = r.tpl;
    }
  }
  return { used, per, tpl, lastAt, lastWho, lastTpl };
}

/** 同一件事的不同写法：按「人 + 事件 + 第几次」稳定挑一条，读档也不会变 */
function pickVariant(tpl, name, count) {
  const list = tpl.variants || [];
  if (!list.length) return tpl.text ? tpl.text(name) : '';
  let h = 0;
  for (const ch of `${name}${tpl.id}${count}`) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return list[h % list.length](name, npcCtx(name));
}

function pushNpcEvent(name, tplId) {
  const tpl = NPC_EVENT_TEMPLATES.find((t) => t.id === tplId) || NPC_EVENT_TEMPLATES[0];
  const count = state.messages.filter((m) => m.role === 'assistant' && !m.meta?.silent).length;
  const rows = npcHistory();
  appendMessage({
    id: uid(),
    role: 'system',
    content: '',
    ts: Date.now(),
    meta: {
      system: true,
      npcEvent: {
        name,
        tpl: tpl.id,
        sceneNo: state.scene?.no || 1,
        title: tpl.title(name),
        text: pickVariant(tpl, name, rows.length + count),
        done: false,
        picked: -1,
      },
    },
  });
  SFX.play('page');
  return true;
}

/** 模型自己点的 @@NPC:名字|kind@@：只做「这个人此刻在场/够熟」的检查 */
function triggerNpcEvent(name, kind) {
  if (runtime.battle) return false;
  if (state.messages.some((m) => m.meta?.npcEvent && !m.meta.npcEvent.done)) return false;
  const p = findCharacter(name);
  if (!p) return false;
  const count = state.messages.filter((m) => m.role === 'assistant' && !m.meta?.silent).length;
  const hist = npcHistoryUsed(npcHistory());
  const tpl = NPC_EVENT_TEMPLATES.find((t) => t.id === kind) || NPC_EVENT_TEMPLATES[0];
  if (hist.used.has(`${name}|${tpl.id}`)) return false;           // 这件事对这个人已经发生过
  const since = hist.per.get(name);
  if (since != null && count - since < 6) return false;
  // 同一场戏里只来一次：连着弹两张卡会把叙述切碎
  const lastNpc = [...state.messages].reverse().find((m) => m.meta?.npcEvent);
  if (lastNpc && (lastNpc.meta.npcEvent.sceneNo || 0) === (state.scene?.no || 1)) return false;
  return pushNpcEvent(name, tpl.id);
}

function maybeNpcEvent(force = false) {
  if (runtime.battle) return false;
  if (state.messages.some((m) => m.meta?.npcEvent && !m.meta.npcEvent.done)) return false;
  const asst = state.messages.filter((m) => m.role === 'assistant' && !m.meta?.silent);
  const count = asst.length;
  if (!force && count < 8) return false;
  const hist = npcHistoryUsed(npcHistory());
  const gap = count - (hist.lastAt || 0);
  if (!force && gap < 8) return false;                       // 全局冷却
  const sceneNow = state.scene?.no || 1;
  const lastEv = npcHistory().slice(-1)[0];
  const sceneMoved = sceneNow !== (lastEv?.sceneNo || 0);
  if (!force && !sceneMoved && gap < 12) return false;       // 换场之后，或同场待久了，才轮到这种小插曲
  const last = asst[asst.length - 1];
  const castNow = last ? castNamesFor(last) : [];
  const pool = (state.characters || []).filter((c) => {
    const aff = Number(c.affinity) || 0;
    if (aff < 40) return false;
    if (c.name === hist.lastWho) return false;                // 不连着两次找同一个人
    const since = hist.per.get(c.name);
    if (since != null && count - since < 14) return false;    // 同一个人冷却（第一次不受限）
    const present = castNow.includes(c.name);
    if (!present && aff < 58) return false;                   // 不在场，得关系够熟才找得到你
    return true;
  });
  if (!pool.length) return false;
  const who = pool[Math.floor(Math.random() * pool.length)];
  const ctx = npcCtx(who.name);
  const usable = NPC_EVENT_TEMPLATES.filter((t) => {
    if (hist.used.has(`${who.name}|${t.id}`)) return false;   // 这个人这件事已经发生过，永不重来
    if (t.id === hist.lastTpl) return false;                  // 不连着两次同一件事
    const sinceTpl = hist.tpl.get(t.id);
    if (sinceTpl != null && count - sinceTpl < 12) return false; // 同一件事冷却（第一次不受限）
    return !t.when || t.when(ctx);
  });
  if (!usable.length) return false;
  const tpl = usable[Math.floor(Math.random() * usable.length)];
  return pushNpcEvent(who.name, tpl.id);
}

function npcEventNode(msg) {
  const ev = msg.meta?.npcEvent;
  if (!ev) return null;
  const tpl = NPC_EVENT_TEMPLATES.find((t) => t.id === ev.tpl) || NPC_EVENT_TEMPLATES[0];
  const wrap = document.createElement('div');
  wrap.className = 'npc-event';
  const done = ev.done;
  const title = ev.title || (typeof tpl.title === 'function' ? tpl.title(ev.name) : `${ev.name}来找你`);
  const text = ev.text || npcEventText(tpl, ev.name, ev.variant || 0);
  const opts = Array.isArray(tpl.opts) ? tpl.opts : [];
  wrap.innerHTML = `
    <div class="ne-head">◆ ${esc(title)}</div>
    <p class="ne-text">${esc(text)}</p>
    ${done ? `<p class="ne-line">${esc(ev.line || '')}</p>` : `<div class="ne-opts">${opts
      .map((o, i) => `<button class="btn tiny" type="button" data-npc="${msg.id}" data-opt="${i}">${esc(o.label)}</button>`)
      .join('')}</div>`}`;
  return wrap;
}

function handleNpcEvent(msgId, optIdx) {
  const msg = state.messages.find((m) => m.id === msgId);
  const ev = msg?.meta?.npcEvent;
  if (!ev || ev.done) return;
  const tpl = NPC_EVENT_TEMPLATES.find((t) => t.id === ev.tpl) || NPC_EVENT_TEMPLATES[0];
  const opt = tpl.opts[optIdx];
  if (!opt) return;
  ev.done = true;
  ev.picked = optIdx;
  ev.line = opt.line;
  const p = findCharacter(ev.name);
  if (p) {
    const before = Number(p.affinity) || 0;
    p.affinity = clampInt(before + opt.aff, 0, 100);
    pushSystemLine(`好感变化 · ${p.name} ${before} → ${p.affinity}（${affinityLabel(p.affinity)}）`, opt.aff > 0 ? 'gain' : 'loss');
    attachReaction(p.name, opt.aff > 0);
  }
  renderLog();
  persistSoon();
  SFX.play('click');
}

/* ============ 交心（好感 75+ 的专属小传） ============ */
const BOND_TEMPLATES = {
  mentor: (n) => `${n}把那把旧刀放在桌上，刀柄缠着的布已经磨白。「这把刀跟了我十六年。第一次用它，我砍错了人。」她说得很平，「所以我现在只教一件事：什么时候不该出手。」`,
  rival: (n) => `${n}靠在栏杆上，点了根烟又掐掉。「我们这种人，赢了也没人记得。」他看了你一眼，「但你不一样——你还会为别人的事生气。别把这个丢掉。」`,
  lover: (n) => `${n}把伞往你那边偏了偏，自己半边肩膀露在雨里。「我妈走的那年，也是这样的雨。」她顿了顿，「我不太会说这种话……你别笑我。」`,
  friend: (n) => `${n}把笔记本推过来，最后一页写满了你的名字，又被划掉。「我在算一件事。」他合上本子，「算你会不会也走。」`,
};

function canBond(c) {
  return c && (Number(c.affinity) || 0) >= 75 && !c.bond;
}

function openBond(name) {
  const p = findCharacter(name);
  if (!canBond(p)) return;
  const rel = relationOf(p);
  const text = (BOND_TEMPLATES[rel.key] || BOND_TEMPLATES.friend)(p.name);
  appendMessage({
    id: uid(),
    role: 'assistant',
    content: text,
    ts: Date.now(),
    meta: { bond: { name: p.name } },
  });
  p.bond = true;
  p.affinity = clampInt((Number(p.affinity) || 0) + 3, 0, 100);
  pushSystemLine(`交心 · ${p.name} 说出了他的过去｜好感 +3（${affinityLabel(p.affinity)}）`, 'gain');
  const gift = LOOT_MARKET['蚀兽骨饰'] ? '蚀兽骨饰' : null;
  if (gift) {
    applyItems([{ name: gift, qty: 1, note: `${p.name}给你的东西` }]);
  }
  renderLog();
  persistSoon();
  SFX.play('level');
}

/* ============ 大日子（日历事件当天的三段式） ============ */
function maybeBigDay() {
  ensureClock();
  const today = stampClock().slice(0, 10);
  const hit = CALENDAR.find((ev) => {
    const mm = pad2(ev.m);
    const dd = pad2(ev.d);
    return today.slice(5) === `${mm}-${dd}`;
  });
  if (!hit) return false;
  state.bigDone = state.bigDone || {};
  if (state.bigDone[hit.id]) return false;
  state.bigDone[hit.id] = true;
  appendMessage({
    id: uid(),
    role: 'system',
    content: '',
    ts: Date.now(),
    meta: { system: true, bigDay: { id: hit.id, name: hit.name, done: false } },
  });
  SFX.play('level');
  return true;
}

function bigDayNode(msg) {
  const bd = msg.meta?.bigDay;
  if (!bd) return null;
  const wrap = document.createElement('div');
  wrap.className = 'big-day';
  wrap.innerHTML = `
    <div class="bd-head">★ ${esc(bd.name)} · 今天</div>
    ${bd.done
      ? `<p class="bd-text">${esc(bd.result || '')}</p>`
      : `<p class="bd-text">全校都动起来了。你还有一点时间决定怎么过这一关。</p>
         <div class="ne-opts">
           <button class="btn tiny" type="button" data-big="${msg.id}" data-how="prep">准备周全（消耗 500 円，判定 +10）</button>
           <button class="btn tiny" type="button" data-big="${msg.id}" data-how="raw">硬上（判定 −5，赢了多拿经验）</button>
         </div>`}`;
  return wrap;
}

function handleBigDay(msgId, how) {
  const msg = state.messages.find((m) => m.id === msgId);
  const bd = msg?.meta?.bigDay;
  if (!bd || bd.done) return;
  const c = state.character;
  const bonus = how === 'prep' ? 10 : -5;
  if (how === 'prep') {
    c.money = Math.max(0, (Number(c.money) || 0) - 500);
  }
  const roll = d(100);
  const skill = Number(c.skills?.['天赋蚀能']) || 50;
  const target = clampInt(skill + bonus + 15, 5, 99);
  const ok = roll <= target;
  const crit = roll === 1;
  bd.done = true;
  bd.result = ok
    ? `${crit ? '大成功。' : ''}你撑到了最后（${roll} / ${target}）。名次记在布告栏上，有人记住了你的名字。`
    : `你没能过关（${roll} / ${target}）。但这一场让所有人看清了你差在哪——也是收获。`;
  applyExp({ delta: ok ? (crit ? 60 : 40) : 20, reason: `${bd.name}` });
  if (ok) {
    const prize = how === 'raw' ? '蚀核心' : '净银弹';
    if (CRAFTED[prize]) applyItems([{ name: prize, qty: 1, note: `${bd.name}的奖励` }]);
  }
  renderLog();
  persistSoon();
  SFX.play(ok ? 'level' : 'hit');
}

/* 给自测脚本留个口子：不参与任何界面逻辑 */
window.__trpg = { applyModelToCard, extractJsonObject, modelCompleteCustom, buildEncounter, startBattle, startNewGame, resetCharactersForRun, state, runtime, accrueExp, accrueCheck, flushGrowth, applyExp, affinityTier, affinityLabel, affinitySensitivity, AFF_SENS, relationOf, affectionPolarity, applyAffections, buildSystemPrompt, rosterText, buildHistory, renderSheet, renderSkills, renderAllies, openAllies, openLightbox, castBranch, battlePlayerDefend, battlePlayerAttack, battleLog, battleEnemyAct, continueReply, plainLength, endBattle, resumeStory, battleCheckOver, battleStrike, battleImpact, strikeStyle, applyScene, syncClockFromStamp, stampClock, countsAsInteraction, autoAffection, shouldAutoCheck, sceneCheckCount, autoResolveCheck, pacingNote, putClock, renderLog, renderPeople, openPeople, openPeopleAt, renderSaves, APP_VER, openGraph, renderGraph, linksOf, rosterText, moodOf, setMood, LINK_KINDS, openPersonDetail, openBond, canBond, handleNpcEvent, handleBigDay, maybeNpcEvent, maybeBigDay, settlePlan, openPlan, setPlan, openChapters, SFX, applyTheme, battlePlayerCombo, rollIntents, comboPartner, consolidateMemory, mergeMemoryBlocks, memoryTierText, exportSaveBundle, importSaveBundle, collectImagePaths, srcToDataUrl, importSaveFile, openNewGameMode, buildCustomCard, completeCustomForm, applyModelToCard, extractJsonObject, modelCompleteCustom, parseSkillLines, rankFromAttrs, attrsFromSkills, memoryBlockPrompt, maybeMemorize, renderMemory, ensureTerms, decorateTerms, pickWikiEntry, heuristicSummary, summarizeSpan, openTerm, closeTerm, extractDirectives, triggerNpcEvent, npcCtx, NPC_EVENT_TEMPLATES, loadSave, applySavePayload, ensurePersonByName, applyAffections };

init();
