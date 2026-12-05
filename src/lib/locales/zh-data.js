// Simplified Chinese for the exercise and meal libraries, keyed by language-independent IDs.
const EX = (name, muscle, instructions, cues) => ({ name, muscle, instructions, cues })

export const zhExercises = {
  squat: EX('自重深蹲', '股四头肌 · 臀肌 · 核心',
    ['双脚与髋同宽站立，脚尖略微向外。', '收紧核心，像向后坐椅子一样屈髋下蹲。', '整个脚掌发力站起，全程保持挺胸。'],
    ['向后坐，挺胸', '脚掌推地站起', '膝盖与脚尖方向一致']),
  goblet: EX('高脚杯深蹲', '股四头肌 · 臀肌 · 核心',
    ['双手将一只哑铃竖直贴在胸前。', '控制下蹲，躯干保持直立。', '双脚发力站直，顶端收紧臀部。'],
    ['哑铃贴近胸部', '底部时肘部在膝盖内侧', '顶端站直']),
  lunge: EX('后撤箭步蹲', '股四头肌 · 臀肌 · 平衡',
    ['站直，有控制地向后迈一步，前脚掌着地。', '后腿膝盖向地面下落，直到两侧膝盖都约成 90 度。', '前脚跟发力回到站立，每次换边。'],
    ['躯干保持直立', '前膝与脚尖方向一致', '前脚跟发力']),
  hinge: EX('髋部铰链', '腘绳肌 · 臀肌 · 下背部',
    ['站立，膝盖微屈，双手放在髋部。', '臀部向后推，背部保持平直，躯干随之前倾。', '感到腘绳肌拉伸时停下，再向前顶髋站直。'],
    ['臀部向后，而不是向下', '脊柱保持平直', '收紧臀部站起']),
  rdl: EX('哑铃罗马尼亚硬拉', '腘绳肌 · 臀肌 · 背部',
    ['双手各持一只哑铃放在大腿前侧，双脚与髋同宽。', '臀部向后推，背部平直，让哑铃沿着双腿下滑。', '下降到腘绳肌的活动极限后，向前顶髋站直。'],
    ['哑铃贴近双腿', '全程背部平直', '由髋部带动动作']),
  bridge: EX('臀桥', '臀肌 · 腘绳肌 · 核心',
    ['仰卧，屈膝，双脚平放，与髋同宽。', '收紧核心，抬起臀部，直到肩到膝呈一条直线。', '控制下落，避免下背部过度反弓。'],
    ['脚跟发力', '顶端收紧臀部', '不要过度反弓腰部']),
  curl: EX('哑铃弯举', '肱二头肌 · 前臂',
    ['站直，双手各持一只哑铃，掌心向前，肘部贴近身体两侧。', '向上弯举，不要摆动身体或移动上臂。', '缓慢下放至手臂几乎伸直，保持肱二头肌的张力。'],
    ['肘部固定在身体两侧', '不要借力摆动，保持挺直', '控制下放']),
  press: EX('哑铃肩上推举', '肩部 · 肱三头肌',
    ['将哑铃举至肩部高度，屈肘，掌心向前。', '向上推起直到手臂伸直，不要耸肩。', '控制下放回到肩部高度。'],
    ['收紧核心，不要后仰', '向上并略向内推起', '控制下放']),
  pushup: EX('上斜俯卧撑', '胸部 · 肱三头肌 · 肩部',
    ['双手放在稳固的凳子、台阶或墙壁上，略宽于肩。', '身体从头到脚保持一条直线，胸部靠近支撑面。', '推回直到手臂伸直。'],
    ['身体成一条直线', '肘部与躯干约成 45 度', '支撑面越高越轻松']),
  row: EX('俯身哑铃划船', '背部 · 肱二头肌',
    ['屈髋，背部平直，双手各持一只哑铃垂于肩下。', '将哑铃向髋部方向拉起，两侧肩胛骨向中间收紧。', '控制下放，躯干不要扭转。'],
    ['背部平直，颈部中立', '向髋部方向拉', '收紧肩胛骨']),
  bandrow: EX('坐姿弹力带划船', '背部 · 肱二头肌',
    ['坐在地上，双腿伸直，弹力带套在脚上。', '坐直，将弹力带拉向下肋，两侧肩胛骨向中间收紧。', '缓慢还原。'],
    ['坐直', '拉向下肋', '控制还原']),
  plank: EX('平板支撑', '核心 · 肩部',
    ['用前臂和脚尖支撑，肘部位于肩部正下方。', '从头到脚保持一条直线，收紧核心。', '平稳呼吸，无法保持正确姿势时即停止。'],
    ['骨盆略微后倾', '不要塌腰', '保持呼吸']),
  march: EX('站姿提膝', '核心 · 髋屈肌 · 平衡',
    ['站直，双脚与髋同宽。', '一侧膝盖提至髋部高度，稍作停顿，再控制下放。', '双腿交替，躯干保持稳定。'],
    ['保持挺直', '缓慢且有控制', '需要时可轻扶身旁物体保持平衡']),
  reach: EX('站姿过头伸展', '肩部 · 脊柱活动度',
    ['站直，双臂放在身体两侧。', '吸气，双臂向上举过头顶，身体侧面向上延展。', '呼气，缓慢放下手臂。'],
    ['向上延展，不要耸肩', '配合呼吸', '保持放松']),
}

const M = (name, instructions, nutrition, substitutions, budgetTip) => ({ name, instructions, nutrition, substitutions, budgetTip })

export const zhMeals = {
  oatmeal: M('浆果燕麦碗',
    ['将燕麦和牛奶用中火煮 5 分钟，边煮边搅拌。', '倒入碗中，放上浆果、奇亚籽，淋少许蜂蜜。'],
    '燕麦提供缓释碳水化合物，为上午供能；牛奶补充蛋白质和钙；浆果富含膳食纤维和维生素 C。',
    [['牛奶', '燕麦奶或豆奶'], ['蜂蜜', '枫糖浆']], '冷冻浆果比新鲜浆果便宜，效果同样好。'),
  scramble: M('蔬菜炒蛋吐司',
    ['用黄油将菠菜和对半切开的小番茄炒 2 分钟至变软。', '倒入打散的鸡蛋，用小火轻推至刚凝固。', '盛在烤好的吐司上。'],
    '鸡蛋提供优质完全蛋白质，全麦面包补充富含膳食纤维的碳水化合物，蔬菜则提供维生素和矿物质。',
    [['黄油', '橄榄油'], ['全麦面包', '无麸质面包']], '普通鸡蛋和当季番茄就能让这餐很实惠。'),
  overnight: M('花生酱隔夜燕麦',
    ['将燕麦、奇亚籽和燕麦奶放入罐中拌匀，冷藏过夜。', '早上放上香蕉片和花生酱即可。'],
    '提前准备的早餐，兼顾碳水化合物、植物蛋白和健康脂肪，让你整个上午都有饱腹感。',
    [['花生酱', '葵花籽酱'], ['燕麦奶', '任何你喜欢的奶']], '自有品牌燕麦和花生酱是多数厨房里最实惠的蛋白质来源。'),
  chickenbowl: M('烤鸡肉糙米碗',
    ['按包装说明煮好糙米。', '将调味后的鸡胸肉烤或煎每面 6–7 分钟，切片。', '西兰花和毛豆蒸 4 分钟。装碗，淋上酱油，撒上芝麻。'],
    '瘦蛋白帮助肌肉修复，全谷物碳水化合物帮助训练后补充能量，蔬菜提供膳食纤维和微量元素。',
    [['鸡胸肉', '豆腐或鹰嘴豆'], ['酱油', '椰子氨基酱油']], '批量购买鸡胸肉，分份冷冻更划算。'),
  quinoa: M('鹰嘴豆藜麦沙拉',
    ['藜麦冲洗后煮 15 分钟，放凉。', '加入沥干的鹰嘴豆、黄瓜块、小番茄和欧芹拌匀。', '撒上菲达奶酪，用柠檬汁和橄榄油调味。'],
    '鹰嘴豆和藜麦共同提供植物蛋白和膳食纤维；菲达奶酪补充钙；橄榄油提供健康脂肪。',
    [['菲达奶酪', '橄榄']], '干鹰嘴豆浸泡一夜后煮，比罐装便宜得多。'),
  tunawrap: M('金枪鱼牛油果卷饼',
    ['将金枪鱼与酸奶和少许柠檬汁拌匀。', '在饼皮上依次放生菜、金枪鱼和牛油果片，卷紧。'],
    '金枪鱼是低脂高蛋白食物；牛油果提供健康脂肪和膳食纤维；全麦卷饼提供能量所需的碳水化合物。',
    [['希腊酸奶', '牛油果泥'], ['全麦卷饼', '玉米饼']], '水浸罐装金枪鱼是最实惠的蛋白质之一。'),
  tofu: M('豆腐炒碎配吐司',
    ['将豆腐捏碎，与橄榄油和姜黄一起下锅炒 5 分钟。', '加入菠菜和小番茄炒至变软，盛在吐司上。'],
    '大豆蛋白帮助肌肉修复，面包提供碳水化合物，蔬菜补充铁和维生素。',
    [['全麦面包', '无麸质面包'], ['豆腐', '炒鸡蛋']], '按每克蛋白质计算，豆腐通常比肉类便宜。'),
  soba: M('毛豆荞麦面沙拉',
    ['煮好荞麦面，用冷水冲洗。', '加入毛豆、蔬菜丝、酱油和香油拌匀。'],
    '荞麦面提供碳水化合物，毛豆补充完全植物蛋白，生鲜蔬菜提供膳食纤维和维生素。',
    [['荞麦面', '米粉'], ['酱油', '日式溜酱油']], '冷冻毛豆价格实惠，可保存数月。'),
  salmon: M('三文鱼配红薯和四季豆',
    ['红薯切块，200°C 烤 25 分钟。', '三文鱼调味后与红薯一起再烤 10–12 分钟。', '四季豆与蒜末炒 4 分钟，配柠檬角享用。'],
    '三文鱼提供蛋白质和欧米伽-3 脂肪，红薯提供碳水化合物和 β-胡萝卜素，四季豆补充膳食纤维和叶酸。',
    [['三文鱼柳', '鸡腿肉或豆腐']], '冷冻三文鱼柳通常比新鲜的便宜很多。'),
  stirfry: M('牛肉蔬菜炒米粉',
    ['按包装说明泡发米粉。', '大火将牛肉炒 3 分钟，盛出备用。', '蔬菜炒 4 分钟，牛肉回锅，加酱油，放入米粉拌匀。撒上葱花和芝麻。'],
    '牛肉提供蛋白质和铁，米粉补充促进恢复的碳水化合物，多种蔬菜带来丰富的维生素。',
    [['牛肉条', '豆腐或天贝'], ['酱油', '日式溜酱油']], '炒肉专用的便宜部位非常适合这道菜。'),
  curry: M('扁豆蔬菜咖喱',
    ['锅中炒香咖喱酱，加入扁豆、椰奶、胡萝卜和水，小火煮 20 分钟。', '加入鹰嘴豆和菠菜煮至变软。', '浇在米饭上，撒上香菜。'],
    '扁豆和鹰嘴豆提供植物蛋白和膳食纤维，椰奶增添浓郁口感，胡萝卜和菠菜补充维生素 A 和铁。',
    [['椰奶', '罐装番茄']], '扁豆、米饭和罐装鹰嘴豆让这道晚餐非常经济实惠。'),
  'bowl-fallback': M('自选谷物碗',
    ['煮好谷物，加热豆子和蔬菜。', '全部装入碗中，用橄榄油和柠檬调味，按口味加盐和香料。'],
    '一碗灵活搭配的餐食，包含植物蛋白、碳水化合物和蔬菜，可根据厨房现有食材随意调整。',
    [['黑豆', '任何你能耐受的豆类或扁豆'], ['米饭或藜麦', '土豆或意面']], '用常备食材就能完成，非常经济。'),
  yoghurt: M('希腊酸奶配水果', ['将酸奶盛入碗中，放上切好的水果。'], '高蛋白酸奶帮助两次训练之间的肌肉修复；水果补充碳水化合物和维生素。', [['希腊酸奶', '豆奶酸奶']], '大盒装比小杯装更划算。'),
  applepb: M('苹果配花生酱', ['苹果切片，蘸花生酱食用。'], '富含膳食纤维的水果搭配含蛋白质和健康脂肪的酱料，提供平稳的能量。', [['花生酱', '杏仁酱或葵花籽酱']], null),
  hummus: M('胡萝卜条配鹰嘴豆泥', ['胡萝卜切条，配鹰嘴豆泥食用。'], '鹰嘴豆泥提供植物蛋白和膳食纤维；胡萝卜补充维生素 A 和爽脆口感。', [['鹰嘴豆泥', '牛油果酱']], null),
  trailmix: M('什锦果仁', ['将所有食材放入小容器中拌匀。'], '便于携带的健康脂肪、蛋白质和碳水化合物组合，适合忙碌的训练日。', [['混合坚果', '南瓜籽和葵花籽']], null),
  'eggs-snack': M('水煮蛋配饼干', ['鸡蛋煮 8 分钟，过凉、剥壳，配饼干食用。'], '鸡蛋提供优质完全蛋白质，饼干补充碳水化合物，是一份令人满足的加餐。', [['全麦饼干', '米饼']], null),
}

export const zhItems = {
  'Rolled oats': '燕麦片', Milk: '牛奶', 'Mixed berries': '混合浆果', 'Chia seeds': '奇亚籽', Honey: '蜂蜜',
  Eggs: '鸡蛋', 'Whole-grain bread': '全麦面包', 'Baby spinach': '嫩菠菜', 'Cherry tomatoes': '小番茄', Butter: '黄油',
  'Oat milk': '燕麦奶', 'Peanut butter': '花生酱', Banana: '香蕉', 'Chicken breast': '鸡胸肉', 'Brown rice': '糙米',
  Broccoli: '西兰花', 'Edamame beans': '毛豆', 'Soy sauce': '酱油', 'Sesame seeds': '芝麻', Quinoa: '藜麦',
  Chickpeas: '鹰嘴豆', Cucumber: '黄瓜', 'Feta cheese': '菲达奶酪', Parsley: '欧芹', Lemon: '柠檬', 'Olive oil': '橄榄油',
  'Canned tuna': '罐装金枪鱼', 'Whole-wheat tortilla': '全麦卷饼', Avocado: '牛油果', Lettuce: '生菜', 'Greek yoghurt': '希腊酸奶',
  'Salmon fillet': '三文鱼柳', 'Sweet potato': '红薯', 'Green beans': '四季豆', Garlic: '大蒜', 'Beef strips': '牛肉条',
  'Rice noodles': '米粉', 'Red bell pepper': '红甜椒', 'Snap peas': '甜脆豆', 'Spring onion': '小葱', 'Red lentils': '红扁豆',
  'Coconut milk': '椰奶', Carrot: '胡萝卜', 'Curry paste': '咖喱酱', Rice: '大米', Cilantro: '香菜',
  'Rice or quinoa': '米饭或藜麦', 'Black beans': '黑豆', 'Frozen mixed vegetables': '冷冻混合蔬菜', 'Herbs or spices': '香草或香料',
  'Seasonal fruit': '当季水果', Apple: '苹果', Hummus: '鹰嘴豆泥', Carrots: '胡萝卜', 'Mixed nuts': '混合坚果',
  'Dried fruit': '果干', 'Dark chocolate chips': '黑巧克力豆', 'Whole-grain crackers': '全麦饼干', 'Firm tofu': '老豆腐',
  Turmeric: '姜黄', 'Soba noodles': '荞麦面', 'Sesame oil': '香油', Spinach: '菠菜',
  'Oat or soy milk': '燕麦奶或豆奶', 'Maple syrup': '枫糖浆', 'Gluten-free bread': '无麸质面包', 'Sunflower seed butter': '葵花籽酱',
  'Any milk you prefer': '任何你喜欢的奶', 'Tofu or chickpeas': '豆腐或鹰嘴豆', 'Coconut aminos': '椰子氨基酱油', Olives: '橄榄',
  'Mashed avocado': '牛油果泥', 'Corn tortillas': '玉米饼', 'Chicken thigh or tofu': '鸡腿肉或豆腐', Tamari: '日式溜酱油',
  'Tinned tomatoes': '罐装番茄', 'Any beans or lentils you tolerate': '任何你能耐受的豆类或扁豆', 'Potatoes or pasta': '土豆或意面',
  'Soy yoghurt': '豆奶酸奶', 'Almond or sunflower seed butter': '杏仁酱或葵花籽酱', Guacamole: '牛油果酱',
  'Pumpkin and sunflower seeds': '南瓜籽和葵花籽', 'Rice cakes': '米饼', 'Scrambled eggs': '炒鸡蛋', Tofu: '豆腐', 'Tofu or tempeh': '豆腐或天贝',
}

const QTY = {
  'a handful': '一把', 'a few leaves': '几片', 'a pinch': '一小撮', 'to serve': '装饰用', 'to taste': '适量',
  '1 medium': '1 个（中等大小）', '1 clove': '1 瓣', '1 piece': '1 个', '½': '半个', '½ can': '半罐', '1 can': '1 罐', '2 slices': '2 片',
}

export function zhQuantity(q) {
  if (QTY[q]) return QTY[q]
  let s = q
    .replace(/(\d+)\s*g dry$/, '$1 克（干重）')
    .replace(/(\d+)\s*g$/, '$1 克')
    .replace(/(\d+)\s*ml$/, '$1 毫升')
    .replace(/(\d+)\s*tbsp$/, '$1 汤匙')
    .replace(/(\d+)\s*tsp$/, '$1 茶匙')
  if (/^\d+$/.test(s)) s += ' 个'
  return s
}

export const zhSubNotes = {
  'if gluten is a concern': '如需避免麸质',
  'for a plant-based version': '改为植物性版本',
  'to make it dairy-free and vegan': '改为无乳制品的纯素版本',
  'for a dairy-free version': '改为无乳制品版本',
  'if you eat eggs': '如果你吃鸡蛋',
  'for gluten-free': '改为无麸质',
  'if you do not eat fish': '如果你不吃鱼',
  'for a lighter sauce': '让酱汁更清淡',
  'for a sesame-free option': '改为不含芝麻',
  'for a nut-free version': '改为不含坚果',
}

// Fixed English sentences that the planner stores inside plans.
export const zhSentences = {
  'Full-Body Strength': '全身力量', 'Upper Body Focus': '上肢重点', 'Lower Body Focus': '下肢重点',
  'Full-Body Circuit': '全身循环', 'Upper Body Circuit': '上肢循环', 'Lower Body Circuit': '下肢循环',
  'Mobility & Core': '活动度与核心', 'Gentle Strength': '温和力量', 'Balance & Control': '平衡与控制',
  'Full-Body Basics': '全身基础', 'Core & Posture': '核心与体态', 'Light Full-Body': '轻度全身',
  'Recovery & Mobility': '恢复与活动度',
  'Breakfast Grain Bowl': '早餐谷物碗', 'Lunch Grain Bowl': '午餐谷物碗', 'Dinner Grain Bowl': '晚餐谷物碗',
  'Running…': '运行中…',
  'You reported being very sore, so every session is set to low intensity this week.': '你报告了明显的酸痛，因此本周所有训练都设为低强度。',
  'You reported mild soreness, so intensity is capped at moderate this week.': '你报告了轻微酸痛，因此本周强度上限设为中等。',
  'Pain reported: the next session is replaced with a low-intensity recovery workout and painful movements are removed.': '已记录疼痛：下一次训练将替换为低强度的恢复性训练，并移除引起疼痛的动作。',
  'Stop any activity that causes pain and consider seeking guidance from a qualified professional.': '请停止任何引起疼痛的活动，并考虑寻求合格专业人士的指导。',
  'Session felt easy with low fatigue, so the next workout progresses slightly (a few more reps or one set).': '上次训练感觉轻松且疲劳度低，因此下一次训练小幅进阶（多几次或多一组）。',
  'Session felt hard, so the next workout holds volume steady rather than increasing it.': '上次训练感觉吃力，因此下一次训练保持现有训练量，不再增加。',
  'High fatigue reported, so volume is reduced and rest increased to prioritise recovery.': '你报告了较高的疲劳度，因此减少了训练量并增加了休息，以恢复为先。',
  'Feedback was within a comfortable range, so the plan continues as scheduled.': '反馈处于舒适范围内，计划按原安排继续。',
  high: '高', moderate: '中等', low: '低',
  '3–5 minutes of easy marching and arm circles before the first set.': '第一组之前，先做 3–5 分钟轻松的原地踏步和绕肩。',
  'Recovery-focused: lighter intensity and more rest between sets.': '以恢复为主：强度更低，组间休息更长。',
  'Pain was reported after the last session. This is a gentle recovery session: skip anything that hurts and seek professional guidance if pain continues.':
    '上次训练后你报告了疼痛。本次为轻度恢复训练：任何引起疼痛的动作都请跳过；如果疼痛持续，请寻求专业医疗建议。',
  'You reported pain. The plan now avoids the affected intensity. Stop any activity that hurts and consider speaking with a qualified healthcare professional.':
    '你报告了疼痛，计划已降低相应强度。请停止任何引起疼痛的活动，并考虑咨询合格的医疗专业人员。',
  'Learn the movement pattern with a comfortable range.': '先用舒适的活动范围学会动作模式。',
  'Use a load that leaves about 2 reps in reserve on the final set.': '选择一个在最后一组还能标准完成约 2 次的重量。',
  'Take working sets close to technical failure while keeping every rep clean.': '在保证每次动作标准的前提下，把正式组做到接近技术性力竭。',
  'Keep at least one full rest day each week.': '每周至少保留一个完整的休息日。',
  'Meals are planned for a training day: carbohydrate at each meal supports your session and recovery.':
    '餐食按训练日安排：每餐的碳水化合物为训练和恢复提供支持。',
  'Meals are planned for a rest day, with a steady mix of protein, carbohydrate and vegetables.':
    '餐食按休息日安排，均衡搭配蛋白质、碳水化合物和蔬菜。',
  'Resistance band: choose a tension where the last 2 reps are challenging with clean form.':
    '弹力带：选择一个最后 2 次有挑战但动作仍标准的阻力。',
  'Dumbbells: start light. The last 2 reps should feel challenging but never sloppy.':
    '哑铃：从轻重量开始。最后 2 次应有挑战，但动作不能变形。',
  'Bodyweight first. Add a dumbbell held at your chest once 12 reps feel comfortable.':
    '先完成自重动作。12 次感觉轻松后，可在胸前抱一只哑铃增加负荷。',
  'Bodyweight only — prioritise control and a comfortable range of motion.': '仅使用自重——优先保证控制和舒适的活动范围。',
  'Reduced by one set because recent reps fell short of target.': '因最近完成次数未达目标，减少了一组。',
  'Progressed slightly: last session felt easy with low fatigue.': '小幅进阶：上次训练感觉轻松且疲劳度低。',
  'Volume reduced to support recovery after a high-fatigue session.': '上次训练疲劳度较高，已减少训练量以支持恢复。',
  'Passed: exercise volume, rest, limitations and allergen checks.': '通过：训练量、休息、受限部位和过敏原检查均无问题。',
  'Beginners should keep at least 2 rest days.': '新手应至少保留 2 个休息日。',
  'Rule-based planner': '规则引擎规划', 'Rule-based planner · no LLM': '规则引擎规划 · 不使用大语言模型',
  'Nice control — a little deeper next time if comfortable.': '控制得很好——如果舒适，下次可以再蹲深一点。',
  'Great depth, smooth and controlled.': '深度很好，流畅且可控。',
  'Elbows stayed quiet — keep it up.': '肘部保持稳定——继续保持。',
}
