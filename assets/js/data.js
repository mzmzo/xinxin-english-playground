/* ============================================================
   歆歆英语乐园 · 内容数据
   ============================================================ */

export const NAV = [
  { id:'classroom',ico:'🎓', label:'课堂', title:'互动课堂' },
  { id:'home',     ico:'🏠', label:'首页', title:'歆歆英语乐园' },
  { id:'letters',  ico:'🔤', label:'字母', title:'字母启蒙' },
  { id:'abc',      ico:'🅰️', label:'字母表', title:'字母表' },
  { id:'words',    ico:'🃏', label:'单词', title:'单词闪卡' },
  { id:'phrases',  ico:'💬', label:'短句', title:'日常短句' },
  { id:'intro',    ico:'🗣️', label:'介绍', title:'自我介绍' },
  { id:'books',    ico:'📚', label:'绘本', title:'英语绘本' },
  { id:'games',    ico:'🎮', label:'游戏', title:'游戏乐园' },
  { id:'checkin',  ico:'✅', label:'打卡', title:'启蒙打卡' },
  { id:'progress', ico:'📈', label:'进度', title:'学习进度' },
  { id:'badges',   ico:'🏅', label:'徽章', title:'成就徽章' },
  { id:'favorites',ico:'⭐', label:'词本', title:'我的单词本' },
  { id:'settings', ico:'⚙️', label:'设置', title:'家长设置' }
];

/* 26 个字母 + 例词 */
export const LETTERS = [
  ['A','a','Apple','苹果','🍎'], ['B','b','Ball','球','⚽'], ['C','c','Cat','小猫','🐱'],
  ['D','d','Dog','小狗','🐶'], ['E','e','Egg','鸡蛋','🥚'], ['F','f','Fish','小鱼','🐟'],
  ['G','g','Grape','葡萄','🍇'], ['H','h','Hat','帽子','🧢'], ['I','i','Ice','冰','🧊'],
  ['J','j','Juice','果汁','🧃'], ['K','k','Kite','风筝','🪁'], ['L','l','Lion','狮子','🦁'],
  ['M','m','Moon','月亮','🌙'], ['N','n','Nose','鼻子','👃'], ['O','o','Orange','橙子','🍊'],
  ['P','p','Pig','小猪','🐷'], ['Q','q','Queen','王后','👑'], ['R','r','Rabbit','兔子','🐰'],
  ['S','s','Sun','太阳','☀️'], ['T','t','Tiger','老虎','🐯'], ['U','u','Umbrella','雨伞','☂️'],
  ['V','v','Van','小货车','🚐'], ['W','w','Water','水','💧'], ['X','x','Box','盒子','📦'],
  ['Y','y','Yo-yo','溜溜球','🪀'], ['Z','z','Zebra','斑马','🦓']
];

/* 8 大类 173 个单词：[英文, 中文, emoji] */
export const CATEGORIES = [
  { id:'animals', name:'动物', ico:'🐾', color:'#fab1a0' },
  { id:'food',    name:'食物', ico:'🍎', color:'#ffd08a' },
  { id:'colors',  name:'颜色', ico:'🌈', color:'#74b9ff' },
  { id:'numbers', name:'数字', ico:'🔢', color:'#b8a4f0' },
  { id:'family',  name:'家人', ico:'👨‍👩‍👧', color:'#ff9ec4' },
  { id:'vehicles',name:'交通', ico:'🚗', color:'#55c6ef' },
  { id:'shapes',  name:'形状', ico:'⭐', color:'#ffeaa7' },
  { id:'daily',   name:'日常', ico:'🧸', color:'#55efc4' }
];

export const WORDS = {
  animals: [
    ['cat','猫','🐱'],['dog','狗','🐶'],['rabbit','兔子','🐰'],['bear','熊','🐻'],['panda','熊猫','🐼'],
    ['lion','狮子','🦁'],['tiger','老虎','🐯'],['elephant','大象','🐘'],['monkey','猴子','🐵'],['horse','马','🐴'],
    ['cow','奶牛','🐮'],['pig','猪','🐷'],['sheep','绵羊','🐑'],['chicken','小鸡','🐔'],['duck','鸭子','🦆'],
    ['goose','鹅','🦢'],['fish','鱼','🐟'],['bird','鸟','🐦'],['turtle','乌龟','🐢'],['frog','青蛙','🐸'],
    ['snake','蛇','🐍'],['mouse','老鼠','🐭'],['squirrel','松鼠','🐿️'],['fox','狐狸','🦊'],['wolf','狼','🐺']
  ],
  food: [
    ['apple','苹果','🍎'],['banana','香蕉','🍌'],['orange','橙子','🍊'],['grape','葡萄','🍇'],['strawberry','草莓','🍓'],
    ['watermelon','西瓜','🍉'],['pear','梨','🍐'],['peach','桃子','🍑'],['lemon','柠檬','🍋'],['cherry','樱桃','🍒'],
    ['bread','面包','🍞'],['milk','牛奶','🥛'],['egg','鸡蛋','🥚'],['rice','米饭','🍚'],['noodle','面条','🍜'],
    ['cake','蛋糕','🍰'],['cookie','饼干','🍪'],['candy','糖果','🍬'],['ice cream','冰淇淋','🍦'],['cheese','奶酪','🧀'],
    ['butter','黄油','🧈'],['tomato','番茄','🍅'],['potato','土豆','🥔'],['carrot','胡萝卜','🥕'],['corn','玉米','🌽']
  ],
  colors: [
    ['red','红色','🔴'],['blue','蓝色','🔵'],['yellow','黄色','🟡'],['green','绿色','🟢'],['orange','橙色','🟠'],
    ['purple','紫色','🟣'],['pink','粉色','🌸'],['brown','棕色','🟤'],['black','黑色','⚫'],['white','白色','⚪'],
    ['gray','灰色','🩶'],['gold','金色','🥇'],['silver','银色','🥈'],['rainbow','彩虹','🌈'],['colorful','多彩的','🎨']
  ],
  numbers: [
    ['one','一','1️⃣'],['two','二','2️⃣'],['three','三','3️⃣'],['four','四','4️⃣'],['five','五','5️⃣'],
    ['six','六','6️⃣'],['seven','七','7️⃣'],['eight','八','8️⃣'],['nine','九','9️⃣'],['ten','十','🔟'],
    ['eleven','十一','1️⃣1️⃣'],['twelve','十二','1️⃣2️⃣'],['thirteen','十三','1️⃣3️⃣'],['fourteen','十四','1️⃣4️⃣'],['fifteen','十五','1️⃣5️⃣'],
    ['sixteen','十六','1️⃣6️⃣'],['seventeen','十七','1️⃣7️⃣'],['eighteen','十八','1️⃣8️⃣'],['nineteen','十九','1️⃣9️⃣'],['twenty','二十','2️⃣0️⃣']
  ],
  family: [
    ['mom','妈妈','👩'],['dad','爸爸','👨'],['grandma','奶奶','👵'],['grandpa','爷爷','👴'],['baby','宝宝','👶'],
    ['sister','姐妹','👧'],['brother','兄弟','👦'],['aunt','阿姨','👩‍🦱'],['uncle','叔叔','👨‍🦱'],['cousin','表兄妹','🧒'],
    ['family','家庭','👨‍👩‍👧'],['friend','朋友','🧑‍🤝‍🧑'],['teacher','老师','👩‍🏫'],['doctor','医生','👩‍⚕️'],['neighbor','邻居','🙂']
  ],
  vehicles: [
    ['car','小汽车','🚗'],['bus','公交车','🚌'],['train','火车','🚂'],['plane','飞机','✈️'],['ship','轮船','🚢'],
    ['boat','小船','⛵'],['bike','自行车','🚲'],['truck','卡车','🚚'],['taxi','出租车','🚕'],['ambulance','救护车','🚑'],
    ['fire truck','消防车','🚒'],['police car','警车','🚓'],['motorcycle','摩托车','🏍️'],['tractor','拖拉机','🚜'],['yacht','游艇','🛥️'],
    ['rocket','火箭','🚀'],['helicopter','直升机','🚁'],['scooter','滑板车','🛴'],['skateboard','滑板','🛹'],['metro','地铁','🚇']
  ],
  shapes: [
    ['circle','圆形','⭕'],['square','正方形','🟦'],['triangle','三角形','🔺'],['rectangle','长方形','🟧'],['star','星形','⭐'],
    ['heart','心形','💗'],['diamond','菱形','💎'],['oval','椭圆形','🥚'],['cube','正方体','🧊'],['ball','球形','⚽'],
    ['cone','圆锥','🍦'],['cylinder','圆柱','🥫'],['pentagon','五边形','🔷'],['hexagon','六边形','🔶'],['moon','月牙形','🌙']
  ],
  daily: [
    ['cup','杯子','🥤'],['bottle','瓶子','🍼'],['spoon','勺子','🥄'],['fork','叉子','🍴'],['bowl','碗','🥣'],
    ['plate','盘子','🍽️'],['chair','椅子','🪑'],['bed','床','🛏️'],['sofa','沙发','🛋️'],['lamp','台灯','💡'],
    ['clock','时钟','🕐'],['phone','电话','📱'],['TV','电视','📺'],['book','书','📖'],['bag','书包','🎒'],
    ['hat','帽子','🧢'],['shoe','鞋子','👟'],['sock','袜子','🧦'],['shirt','上衣','👕'],['pants','裤子','👖'],
    ['coat','外套','🧥'],['towel','毛巾','🧻'],['toothbrush','牙刷','🪥'],['soap','肥皂','🧼'],['comb','梳子','🪮'],
    ['mirror','镜子','🪞'],['key','钥匙','🔑'],['umbrella','雨伞','☂️'],['toy','玩具','🧸'],['ball','球','🏀'],
    ['block','积木','🧱'],['pencil','铅笔','✏️'],['crayon','蜡笔','🖍️'],['paper','纸','📄'],['scissors','剪刀','✂️'],
    ['glue','胶水','🧴'],['camera','相机','📷'],['drum','小鼓','🥁']
  ]
};

/* 5 个场景 × 12 句 = 60 句日常短句 */
export const SCENES = [
  { id:'wake',  name:'起床', ico:'🌞' },
  { id:'eat',   name:'吃饭', ico:'🍚' },
  { id:'play',  name:'玩玩具', ico:'🧸' },
  { id:'bath',  name:'洗澡', ico:'🛁' },
  { id:'sleep', name:'睡觉', ico:'🌙' }
];

export const PHRASES = {
  wake:[
    ['Good morning!','早上好！','🌞'],['Good morning, Mom.','妈妈早上好。','👩'],['I am awake.','我醒来啦。','👀'],
    ['Time to get up.','该起床啦。','⏰'],['I need a hug.','我想要抱抱。','🤗'],['Let me wash my face.','我来洗洗脸。','💦'],
    ['Brush my teeth.','刷刷牙。','🪥'],['I want my teddy.','我要我的小熊。','🧸'],['I am dressed.','我穿好衣服啦。','👕'],
    ['I feel happy today.','我今天很开心。','😊'],['Bye-bye, bed.','再见啦，小床。','🛏️'],['Have a nice day!','祝你有美好的一天！','🌈']
  ],
  eat:[
    ['I am hungry.','我饿了。','🍽️'],["Let's eat.",'我们吃饭吧。','🥄'],['I want some rice.','我想要一些米饭。','🍚'],
    ['I like apples.','我喜欢苹果。','🍎'],["I don't like onions.",'我不喜欢洋葱。','🧅'],['More, please.','还要一点，谢谢。','🥣'],
    ["I'm full.",'我吃饱啦。','😋'],['Yummy!','真好吃！','😍'],['Can I have some milk?','我可以喝点牛奶吗？','🥛'],
    ['Thank you, Mom.','谢谢你，妈妈。','👩'],['It is hot.','好烫呀。','🔥'],['I love this soup.','我喜欢这个汤。','🍲']
  ],
  play:[
    ["Let's play!",'我们来玩吧！','🎈'],['I want the blocks.','我想要积木。','🧱'],['My turn, please.','轮到我啦。','🙋'],
    ["Let's play together.",'我们一起玩吧。','🧑‍🤝‍🧑'],['I like this car.','我喜欢这辆车。','🚗'],['Can I have a turn?','可以给我玩一下吗？','🤔'],
    ['Wow, so cool!','哇，太酷啦！','😎'],['Be careful.','小心一点。','⚠️'],["Let's build a tower.",'我们搭个塔吧。','🏗️'],
    ['I made it!','我做到啦！','🎉'],['Clean up, please.','请收拾玩具。','🧺'],['Good job!','做得好！','👏']
  ],
  bath:[
    ['Bath time!','洗澡时间到！','🛁'],['I love bubbles.','我喜欢泡泡。','🫧'],['Wash my hands.','洗洗我的手。','🧼'],
    ['Wash my hair.','洗洗我的头发。','💆'],['It is warm.','水暖暖的。','🌡️'],['No soap in my eyes!','肥皂别进眼睛！','😣'],
    ['Pass me the towel.','把毛巾递给我。','🧻'],['I am clean now.','我现在干净啦。','✨'],['Splash, splash!','哗啦哗啦！','💦'],
    ['I am a little fish.','我是一条小鱼。','🐟'],['Dry me, please.','帮我擦干。','🧺'],['Good night, bath.','晚安啦，浴缸。','🛀']
  ],
  sleep:[
    ['Good night.','晚安。','🌙'],["I'm sleepy.",'我困啦。','😴'],['I want my pillow.','我要我的枕头。','🛌'],
    ['Story time, please.','请讲个故事。','📖'],['Lights off, please.','请把灯关掉。','💡'],['I love you, Mom.','妈妈，我爱你。','❤️'],
    ['Sweet dreams.','做个好梦。','✨'],['See you tomorrow.','明天见。','👋'],['I am brave.','我很勇敢。','🦸'],
    ['No nightmares.','不要做噩梦。','🌜'],['Hush, hush.','嘘，嘘。','🤫'],['Sleep tight!','睡个好觉！','😌']
  ]
};

/* 自我介绍模板 */
export const INTRO_PARTS = [
  { id:'hello', ico:'👋', label:'打招呼', text:(v)=>`Hello! I am ${v.name||'XinXin'}.`, zh:'你好！我是歆歆。' },
  { id:'age',   ico:'🎂', label:'年龄',   text:(v)=>`I am ${v.age||'three'} years old.`, zh:'我三岁啦。' },
  { id:'food',  ico:'🍎', label:'喜欢的食物', text:(v)=>`I like ${v.food||'apples'}.`, zh:'我喜欢苹果。' },
  { id:'toy',   ico:'🧸', label:'喜欢的玩具', text:(v)=>`I like my ${v.toy||'teddy bear'}.`, zh:'我喜欢我的小熊。' },
  { id:'bye',   ico:'🌈', label:'结束',   text:()=>'Nice to meet you! Bye-bye!', zh:'很高兴认识你！再见！' }
];

/* 情景对话角色扮演 */
export const ROLEPLAY = [
  { id:'meet', title:'初次见面', ico:'🤝', lines:[
    ['A',"Hello! What's your name?",'你好！你叫什么名字？','👋'],
    ['B','I am XinXin.','我是歆歆。','🧒'],
    ['A','How old are you?','你几岁啦？','🎂'],
    ['B','I am three years old.','我三岁啦。','3️⃣'],
    ['A','Nice to meet you!','很高兴认识你！','😊'],
    ['B','Nice to meet you, too!','我也很高兴认识你！','🥰']
  ]},
  { id:'toy', title:'一起玩玩具', ico:'🧸', lines:[
    ['A',"Let's play together!",'我们一起玩吧！','🎈'],
    ['B','OK! I have a red car.','好呀！我有一辆红色小车。','🚗'],
    ['A','Can I have a turn?','可以给我玩一下吗？','🙋'],
    ['B','Sure. Here you are.','当然，给你。','🤝'],
    ['A','Thank you!','谢谢你！','💖'],
    ['B','You are welcome!','不客气！','😄']
  ]},
  { id:'eat', title:'分享美食', ico:'🍎', lines:[
    ['A','I am hungry.','我饿了。','🍽️'],
    ['B','Let us eat an apple.','我们吃个苹果吧。','🍎'],
    ['A','Yummy! I like apples.','真好吃！我喜欢苹果。','😋'],
    ['B','Do you like milk?','你喜欢牛奶吗？','🥛'],
    ['A','Yes, I do. Thank you!','喜欢，谢谢你！','🥰']
  ]}
];

/* 20 本低幼绘本：[英文, 中文, emoji] */
export const BOOKS = [
  { id:'myday', title:'My Day', zh:'我的一天', ico:'🌞', color:'#ffeaa7', sentences:[
    ['I wake up.','我起床了。','🌅'],['I brush my teeth.','我刷牙。','🪥'],['I eat breakfast.','我吃早餐。','🥣'],
    ['I go to play.','我去玩啦。','🎈'],['I take a nap.','我睡午觉。','😴'],['I have dinner.','我吃晚饭。','🍚'],['I go to bed.','我上床睡觉。','🛏️']
  ]},
  { id:'mypet', title:'My Pet', zh:'我的宠物', ico:'🐶', color:'#fab1a0', sentences:[
    ['I have a dog.','我有一只狗。','🐶'],['His name is Coco.','它叫可可。','🏷️'],['He is small and white.','它小小的、白白的。','☁️'],
    ['He likes to run.','它喜欢跑步。','🏃'],['I feed him every day.','我每天喂它。','🦴'],['We are good friends.','我们是好朋友。','💖']
  ]},
  { id:'family', title:'My Family', zh:'我的家人', ico:'👨‍👩‍👧', color:'#ff9ec4', sentences:[
    ['This is my mom.','这是我的妈妈。','👩'],['This is my dad.','这是我的爸爸。','👨'],['I love my grandma.','我爱奶奶。','👵'],
    ['My sister is funny.','我的姐姐很有趣。','👧'],['We play together.','我们一起玩。','🧸'],['I love my family.','我爱我的家。','🏠']
  ]},
  { id:'colors', title:'Colors Around Me', zh:'身边的颜色', ico:'🌈', color:'#74b9ff', sentences:[
    ['The sky is blue.','天空是蓝色的。','☁️'],['The sun is yellow.','太阳是黄色的。','☀️'],['The grass is green.','草地是绿色的。','🌱'],
    ['My ball is red.','我的球是红色的。','🔴'],['I like pink flowers.','我喜欢粉色的花。','🌸'],['I see a rainbow.','我看见彩虹。','🌈']
  ]},
  { id:'food', title:'Yummy Food', zh:'好吃的食物', ico:'🍎', color:'#ffd08a', sentences:[
    ['I like apples.','我喜欢苹果。','🍎'],['I like bananas.','我喜欢香蕉。','🍌'],['I love milk.','我爱牛奶。','🥛'],
    ['Rice is yummy.','米饭真好吃。','🍚'],['Cake is sweet.','蛋糕甜甜的。','🍰'],['I am full.','我吃饱啦。','😋'],['Thank you!','谢谢你！','🙏']
  ]},
  { id:'zoo', title:'At the Zoo', zh:'逛动物园', ico:'🦁', color:'#b8a4f0', sentences:[
    ['I see a lion.','我看见狮子。','🦁'],['The lion is big.','狮子很大。','🦁'],['I see a monkey.','我看见猴子。','🐵'],
    ['The monkey is funny.','猴子很好笑。','😄'],['I see an elephant.','我看见大象。','🐘'],['It has a long nose.','它有长长的鼻子。','👃'],['Bye, animals!','再见，动物们！','👋']
  ]},
  { id:'toys', title:'My Toys', zh:'我的玩具', ico:'🧸', color:'#55efc4', sentences:[
    ['I have a teddy bear.','我有一只泰迪熊。','🧸'],['I have a red car.','我有一辆红色小车。','🚗'],['I have blocks.','我有积木。','🧱'],
    ['I build a tower.','我搭了一座塔。','🏰'],['I play with my ball.','我玩我的球。','⚽'],['I love my toys.','我爱我的玩具。','💖']
  ]},
  { id:'rain', title:'Rainy Day', zh:'下雨天', ico:'🌧️', color:'#74b9ff', sentences:[
    ['It is raining.','下雨啦。','🌧️'],['I take my umbrella.','我带上雨伞。','☂️'],['I wear my boots.','我穿上雨靴。','👢'],
    ['Splash in the puddle!','在水坑里踩水！','💦'],['I see a frog.','我看见一只青蛙。','🐸'],['Rain is fun.','下雨真好玩。','😄']
  ]},
  { id:'birthday', title:'Happy Birthday', zh:'生日快乐', ico:'🎂', color:'#fab1a0', sentences:[
    ['Today is my birthday.','今天是我的生日。','🎉'],['I am three years old.','我三岁了。','3️⃣'],['I have a big cake.','我有一个大蛋糕。','🎂'],
    ['I blow the candles.','我吹蜡烛。','🕯️'],['I get a gift.','我收到礼物。','🎁'],['I am so happy.','我好开心。','😊']
  ]},
  { id:'goodnight', title:'Good Night', zh:'晚安', ico:'🌙', color:'#b8a4f0', sentences:[
    ['The sun goes down.','太阳下山了。','🌇'],['I wash my face.','我洗脸。','💦'],['I brush my teeth.','我刷牙。','🪥'],
    ['Mom reads a book.','妈妈读书。','📖'],['I hug my teddy.','我抱抱小熊。','🧸'],['Good night, world.','晚安，世界。','🌙']
  ]},
  { id:'body', title:'My Body', zh:'我的身体', ico:'🧒', color:'#ffeaa7', sentences:[
    ['I have two eyes.','我有两只眼睛。','👀'],['I have one nose.','我有一个鼻子。','👃'],['I have two ears.','我有两只耳朵。','👂'],
    ['I have two hands.','我有两只手。','✋'],['I have two feet.','我有两只脚。','🦶'],['This is me!','这就是我！','🧒']
  ]},
  { id:'garden', title:'In the Garden', zh:'在花园里', ico:'🌻', color:'#55efc4', sentences:[
    ['I see a flower.','我看见一朵花。','🌻'],['The flower is yellow.','花是黄色的。','💛'],['I see a bee.','我看见蜜蜂。','🐝'],
    ['The bee is busy.','蜜蜂很忙。','🐝'],['I water the plants.','我给植物浇水。','🚿'],['The garden is pretty.','花园真漂亮。','🌷']
  ]},
  { id:'room', title:'My Room', zh:'我的房间', ico:'🛏️', color:'#74b9ff', sentences:[
    ['This is my bed.','这是我的床。','🛏️'],['This is my chair.','这是我的椅子。','🪑'],['I have a lamp.','我有一盏灯。','💡'],
    ['My books are here.','我的书在这里。','📚'],['My toys are in the box.','我的玩具在箱子里。','📦'],['I like my room.','我喜欢我的房间。','🏠']
  ]},
  { id:'count', title:'Let us Count', zh:'一起数数', ico:'🔢', color:'#b8a4f0', sentences:[
    ['One little cat.','一只小猫。','1️⃣🐱'],['Two little dogs.','两只小狗。','2️⃣🐶'],['Three red apples.','三个红苹果。','3️⃣🍎'],
    ['Four blue balls.','四个蓝色的球。','4️⃣🔵'],['Five yellow stars.','五颗黄色的星星。','5️⃣⭐'],['I can count!','我会数数啦！','🎉']
  ]},
  { id:'beach', title:'At the Beach', zh:'在沙滩上', ico:'🏖️', color:'#ffeaa7', sentences:[
    ['I see the sea.','我看见大海。','🌊'],['The sand is warm.','沙子暖暖的。','🏖️'],['I build a sandcastle.','我堆沙堡。','🏰'],
    ['I find a shell.','我找到一个贝壳。','🐚'],['I swim with Dad.','我和爸爸游泳。','🏊'],['I love the beach.','我爱沙滩。','💖']
  ]},
  { id:'duck', title:'Little Duck', zh:'小鸭子', ico:'🦆', color:'#55efc4', sentences:[
    ['A little duck says quack.','小鸭子嘎嘎叫。','🦆'],['She swims in the pond.','她在池塘里游泳。','💧'],['She finds a friend.','她找到一个朋友。','🐤'],
    ['They play all day.','它们玩了一整天。','🎈'],['The sun goes down.','太阳下山了。','🌇'],['Good night, duck.','晚安，小鸭。','🌙']
  ]},
  { id:'help', title:'I Can Help', zh:'我能帮忙', ico:'🧹', color:'#fab1a0', sentences:[
    ['I can clean my room.','我会整理房间。','🧹'],['I can wash my hands.','我会洗手。','🧼'],['I can feed the cat.','我会喂猫。','🐱'],
    ['I can say thank you.','我会说谢谢。','🙏'],['I can help Mom.','我能帮妈妈。','👩'],['I am a big kid.','我是大孩子啦。','🌟']
  ]},
  { id:'favtoy', title:'My Favorite Toy', zh:'我最爱的玩具', ico:'🚗', color:'#74b9ff', sentences:[
    ['My favorite toy is a car.','我最喜欢的玩具是小车。','🚗'],['It is red and fast.','它红红的、跑得快。','🏎️'],['I drive it on the floor.','我在地板上开小车。','🛣️'],
    ['Vroom, vroom!','轰隆轰隆！','💨'],['I share it with my friend.','我和朋友一起玩。','🤝'],['We have fun.','我们玩得很开心。','😄']
  ]},
  { id:'snow', title:'Snow Day', zh:'下雪天', ico:'❄️', color:'#b8a4f0', sentences:[
    ['It is cold today.','今天很冷。','🥶'],['I see white snow.','我看见白雪。','❄️'],['I wear my warm coat.','我穿上暖外套。','🧥'],
    ['I make a snowman.','我堆雪人。','⛄'],['His nose is a carrot.','他的鼻子是胡萝卜。','🥕'],['I love snow!','我爱下雪！','😍']
  ]},
  { id:'happy', title:'I Am Happy', zh:'我很快乐', ico:'😊', color:'#ffeaa7', sentences:[
    ['I am happy today.','我今天很开心。','😊'],['I smile at my friend.','我对朋友微笑。','🙂'],['I say hello.','我说你好。','👋'],
    ['I share my toys.','我分享我的玩具。','🧸'],['I say thank you.','我说谢谢。','🙏'],['Being kind is fun.','友善待人真开心。','💖']
  ]}
];

/* 成就徽章 */
export const BADGES = [
  { id:'first',   ico:'🌟', name:'启蒙新星',   desc:'完成第一次打卡',      color:'#ffeaa7' },
  { id:'abc',     ico:'🔤', name:'字母小博士', desc:'学完全部26个字母',    color:'#74b9ff' },
  { id:'reader5', ico:'📖', name:'绘本小读者', desc:'读完5本绘本',         color:'#fab1a0' },
  { id:'words50', ico:'🃏', name:'单词小达人', desc:'学会50个单词',        color:'#55efc4' },
  { id:'star10',  ico:'⭐', name:'收藏家',     desc:'收藏10个单词',        color:'#ffeaa7' },
  { id:'streak3', ico:'🔥', name:'坚持小能手', desc:'连续打卡3天',         color:'#fab1a0' },
  { id:'streak7', ico:'🏆', name:'一周小冠军', desc:'连续打卡7天',         color:'#ffeaa7' },
  { id:'intro',   ico:'🎤', name:'自我介绍星', desc:'录下自己的自我介绍',  color:'#b8a4f0' },
  { id:'quiz10',  ico:'👂', name:'听音小能手', desc:'听音选图答对10次',    color:'#74b9ff' },
  { id:'phrase30',ico:'💬', name:'短句子手',   desc:'跟读30句日常短句',    color:'#55efc4' },
  { id:'match5',  ico:'🧩', name:'配对王者',   desc:'配对游戏获胜5次',     color:'#b8a4f0' },
  { id:'books20', ico:'📚', name:'绘本大大王', desc:'读完20本绘本',        color:'#fab1a0' }
];

export const TOTAL_WORDS = Object.values(WORDS).reduce((n,a)=>n+a.length,0);
