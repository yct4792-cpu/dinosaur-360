/* One entry per animal. m = shape of the 3D model (fractions of body length). colours: [base, back, belly, markings].
   Facts are standard textbook figures; sizes and weights are estimates and colours are mostly guesses. */
const S = [];
const d = (id, o) => S.push({id, ...o});

/* ===== theropods ===== */
d('tyrannosaurus', {zh: '暴龙（霸王龙）', en: 'Tyrannosaurus rex', sci: 'Tyrannosaurus rex', group: 'theropod', ma: [68, 66], len: 12.3, ht: 3.8, wt: 8.4, diet: 'meat', conts: ['NA'],
  site: [47.6, -106.9, '美国蒙大拿州（地狱溪组）', 'Montana, USA (Hell Creek)'], year: 1905, by: 'Henry F. Osborn', mean: ['暴君蜥蜴之王', 'tyrant lizard king'],
  desc: ['白垩纪末期北美的顶级掠食者。头骨长约1.5米，咬合力是已知陆地动物中最强之一；前肢很短，但肌肉结实。', 'The top predator of western North America at the very end of the Cretaceous. Its skull was about 1.5 m long and its bite was among the strongest of any land animal; the arms were short but muscular.'],
  fact: ['著名的“苏”标本1997年以约836万美元拍卖，现藏芝加哥菲尔德博物馆。', 'The famous specimen “Sue” sold at auction in 1997 for about US$8.36 million and is now in Chicago’s Field Museum.'],
  note: ['成年暴龙身上有没有羽毛仍有争论，皮肤化石显示至少部分是鳞片。', 'Whether adults had feathers is still debated; skin impressions show scales on at least part of the body.'],
  feat: [['teeth', '香蕉大小的牙', 'Banana-sized teeth', '牙齿连根可超过30厘米，边缘带锯齿，能咬碎骨头。', 'With roots, teeth exceed 30 cm; serrated and strong enough to crush bone.'], ['arm', '两指小手', 'Two-fingered arms', '前肢约1米长，每只手只有两根指头。', 'About 1 m long with just two fingers on each hand.'], ['eye', '朝前的眼睛', 'Forward-facing eyes', '双眼视野重叠，有很好的立体视觉，嗅觉也极发达。', 'Overlapping vision gave good depth perception; its sense of smell was also excellent.']],
  m: {plan: 'biped', H: .285, R: .074, tail: .49, body: .22, neck: .12, hl: .13, hh: .6, hw: .56, head: 'rex', rise: .085, nr: .05, arm: .082, armR: .2, fingers: 2, claw: .16, leg: .58}, colors: ['#8a6a45', '#4d3a28', '#d6c39b', '#3b2a1c'], pattern: 'stripes'});
d('tarbosaurus', {zh: '特暴龙', en: 'Tarbosaurus', sci: 'Tarbosaurus bataar', group: 'theropod', ma: [72, 68], len: 10, ht: 3, wt: 4.5, diet: 'meat', conts: ['AS'],
  site: [43.5, 101, '蒙古戈壁（耐梅盖特组）', 'Gobi, Mongolia (Nemegt)'], year: 1955, by: 'E. A. Maleev', mean: ['令人惊恐的蜥蜴', 'alarming lizard'],
  desc: ['亚洲版的暴龙，是戈壁地区最大的食肉恐龙。头骨比暴龙窄，前肢相对身体更小。', 'Asia’s close cousin of T. rex and the largest hunter of the Nemegt region. Its skull was narrower and its arms even smaller for its size.'],
  fact: ['中国、蒙古都发现过暴龙类化石，说明它们的祖先在亚洲和北美之间迁移过。', 'Tyrannosaur fossils in Asia and America show their ancestors moved between the two continents.'],
  feat: [['arm', '极小的前肢', 'Tiny arms', '相对体型而言，是暴龙类中前肢最短的之一。', 'Among the shortest arms of any tyrannosaur for its body size.']],
  m: {plan: 'biped', H: .28, R: .068, tail: .5, body: .22, neck: .12, hl: .125, hh: .54, hw: .46, head: 'rex', rise: .085, nr: .046, arm: .068, armR: .2, fingers: 2, claw: .16, leg: .56}, colors: ['#a98d5e', '#6b5332', '#e3d3a8', '#5a3f26'], pattern: 'bands'});
d('allosaurus', {zh: '异特龙', en: 'Allosaurus', sci: 'Allosaurus fragilis', group: 'theropod', ma: [155, 145], len: 9, ht: 2.6, wt: 1.8, diet: 'meat', conts: ['NA', 'EU'],
  site: [39.3, -110.7, '美国犹他州（莫里逊组）', 'Utah, USA (Morrison)'], year: 1877, by: 'O. C. Marsh', mean: ['奇异的蜥蜴', 'different lizard'],
  desc: ['侏罗纪晚期最常见的大型掠食者。眼睛上方有一对小角冠，三指前肢上的爪子又大又弯。', 'The most common big hunter of the Late Jurassic, with small horns above the eyes and large hooked claws on three-fingered hands.'],
  fact: ['犹他州一处采石场挖出了几十只异特龙，是著名的“恐龙陷阱”。', 'One Utah quarry has yielded dozens of individuals, a famous “predator trap”.'],
  feat: [['horn', '眼上角冠', 'Brow horns', '眼睛上方的三角形角冠，可能用来展示。', 'Triangular crests above the eyes, probably for display.'], ['claw', '钩状大爪', 'Hooked claws', '三根手指都长着弯爪，拇指爪最大。', 'Three clawed fingers, with the thumb claw the largest.']],
  m: {plan: 'biped', H: .265, R: .058, tail: .52, body: .21, neck: .14, hl: .105, hh: .48, hw: .4, head: 'allo', rise: .095, arm: .13, armR: .22, claw: .2, horns: [.12, .9, -.1], hornR: .5, hornCol: '#7c4a32', leg: .55}, colors: ['#9b7b4a', '#5d4527', '#dcc99a', '#6a2f1f'], pattern: 'stripes'});
d('giganotosaurus', {zh: '南方巨兽龙', en: 'Giganotosaurus', sci: 'Giganotosaurus carolinii', group: 'theropod', ma: [99, 95], len: 12.5, ht: 3.7, wt: 7, diet: 'meat', conts: ['SA'],
  site: [-39, -68.8, '阿根廷内乌肯省', 'Neuquén, Argentina'], year: 1995, by: 'Coria & Salgado', mean: ['南方巨型蜥蜴', 'giant southern lizard'],
  desc: ['南美洲白垩纪的巨型食肉龙，体长与暴龙相当或更长，牙齿像锯齿刀片，适合切肉放血。', 'A giant South American predator as long as T. rex or longer, with blade-like serrated teeth built for slicing.'],
  fact: ['它比暴龙早出现约3000万年，两者从未相遇。', 'It lived about 30 million years before T. rex; the two never met.'],
  feat: [['teeth', '刀片状牙齿', 'Blade teeth', '扁薄锋利，像牛排刀，和暴龙碎骨的牙很不同。', 'Thin and sharp like steak knives, unlike the bone-crushing teeth of T. rex.']],
  m: {plan: 'biped', H: .27, R: .064, tail: .5, body: .22, neck: .13, hl: .13, hh: .46, hw: .38, head: 'allo', rise: .09, arm: .095, armR: .2, claw: .2, leg: .56}, colors: ['#7d6a52', '#3f3428', '#cdbb94', '#8a3b24'], pattern: 'bands'});
d('carnotaurus', {zh: '食肉牛龙', en: 'Carnotaurus', sci: 'Carnotaurus sastrei', group: 'theropod', ma: [72, 69], len: 8, ht: 2.6, wt: 1.6, diet: 'meat', conts: ['SA'],
  site: [-43.6, -68.8, '阿根廷丘布特省', 'Chubut, Argentina'], year: 1985, by: 'José Bonaparte', mean: ['食肉的公牛', 'meat-eating bull'],
  desc: ['头上长着一对粗角、短脸深吻的掠食者，后腿修长，可能是大型食肉恐龙里跑得很快的一种。', 'A short-faced hunter with two thick horns and long legs, likely one of the faster large predators.'],
  fact: ['它是少数保存了大片皮肤印痕的大型食肉恐龙：身上是鳞片和成排的圆瘤，没有羽毛。', 'It is one of few big theropods with extensive skin impressions: scales and rows of bumps, no feathers.'],
  feat: [['horn', '一对牛角', 'Bull horns', '眼睛上方两根粗短的角，可能用来互相顶撞或展示。', 'Two stout horns above the eyes, perhaps for butting or display.'], ['arm', '极短前肢', 'Stumpy arms', '前肢短得出奇，手腕几乎直接接着手指。', 'Extraordinarily short, with hands almost on the forearm.']],
  m: {plan: 'biped', H: .285, R: .062, tail: .52, body: .22, neck: .14, hl: .088, hh: .7, hw: .55, head: 'allo', rise: .12, nr: .042, arm: .06, armR: .2, claw: .1, fingers: 4, horns: [.36, .55, .05], hornR: .36, hornCol: '#d8c7a2', leg: .5, armor: false}, colors: ['#a14a30', '#5e2718', '#d9a982', '#3a150d'], pattern: 'spots'});
d('spinosaurus', {zh: '棘龙', en: 'Spinosaurus', sci: 'Spinosaurus aegyptiacus', group: 'theropod', ma: [99, 93.5], len: 14, ht: 2.6, wt: 7.4, diet: 'fish', conts: ['AF'],
  site: [31, -4, '摩洛哥凯姆凯姆层（最早发现于埃及）', 'Kem Kem beds, Morocco (first found in Egypt)'], year: 1915, by: 'Ernst Stromer', mean: ['有棘的蜥蜴', 'spine lizard'],
  desc: ['已知最长的食肉恐龙之一，背上有高达1.6米以上的“帆”，长着鳄鱼般的长嘴，主要在河里捕鱼。', 'One of the longest meat-eating dinosaurs, with a back sail of spines over 1.6 m tall and a long crocodile-like snout for catching fish.'],
  fact: ['最早的标本1944年在德国慕尼黑的空袭中被毁，直到近几十年才有新骨骼。', 'The original specimen was destroyed in a 1944 air raid on Munich; good new bones came only in recent decades.'],
  note: ['它到底是潜水游泳还是站在浅水里“蹲守”，科学家仍在争论；本模型采用带桨状尾的版本。', 'Scientists still argue whether it swam and dived or waded like a heron. This model shows the paddle-tail version.'],
  feat: [['sail', '背帆', 'Back sail', '由脊椎上长长的神经棘撑起，可能用于展示。', 'Held up by very tall spines on the backbone, probably for display.'], ['teeth', '锥形牙', 'Cone teeth', '圆锥形、少锯齿，像鳄鱼，适合咬住滑溜的鱼。', 'Smooth cones like a crocodile’s, good for gripping slippery fish.'], ['tail', '桨状尾', 'Paddle tail', '2020年发现的尾椎显示尾巴又高又扁，像桨。', 'Tail bones reported in 2020 show a tall, flat paddle shape.']],
  m: {plan: 'biped', H: .175, R: .054, tail: .5, body: .23, neck: .14, hl: .125, hh: .36, hw: .3, head: 'croc', rise: .085, nr: .03, arm: .13, armR: .24, claw: .26, sail: .1, paddle: .035, leg: .62}, colors: ['#6f7a66', '#394336', '#c9c3a0', '#2d352c'], pattern: 'bands', accent: '#b85a32'});
d('baryonyx', {zh: '重爪龙', en: 'Baryonyx', sci: 'Baryonyx walkeri', group: 'theropod', ma: [130, 125], len: 9, ht: 2.4, wt: 1.8, diet: 'fish', conts: ['EU'],
  site: [51.1, -0.4, '英格兰萨里郡', 'Surrey, England'], year: 1986, by: 'Charig & Milner', mean: ['沉重的爪子', 'heavy claw'],
  desc: ['棘龙的亲戚，长嘴像鳄鱼，拇指上有一个超过30厘米的大钩爪。胃里发现过鱼鳞。', 'A relative of Spinosaurus with a crocodile-like snout and a thumb claw over 30 cm long. Fish scales were found in its stomach region.'],
  fact: ['1983年业余化石猎人威廉·沃克在黏土矿坑发现了它的大爪。', 'Amateur collector William Walker found the great claw in a clay pit in 1983.'],
  feat: [['claw', '拇指巨爪', 'Giant thumb claw', '可能像鱼叉一样把鱼从水里钩起来。', 'Probably used to hook fish out of the water.']],
  m: {plan: 'biped', H: .235, R: .058, tail: .5, body: .22, neck: .16, hl: .11, hh: .36, hw: .3, head: 'croc', rise: .1, nr: .03, arm: .15, armR: .26, claw: .2, thumb: true, leg: .55}, colors: ['#8b7f5a', '#4f4a33', '#d9cfa6', '#38351f'], pattern: 'spots'});
d('velociraptor', {zh: '伶盗龙（迅猛龙）', en: 'Velociraptor', sci: 'Velociraptor mongoliensis', group: 'theropod', ma: [75, 71], len: 2, ht: .5, wt: .015, diet: 'meat', conts: ['AS'],
  site: [44.2, 103.7, '蒙古德加多克塔组', 'Djadochta, Mongolia'], year: 1924, by: 'Henry F. Osborn', mean: ['敏捷的盗贼', 'swift thief'],
  desc: ['真实的迅猛龙只有火鸡大小，浑身披羽，后脚第二趾有一个镰刀状大爪。和电影里的样子差很多。', 'The real Velociraptor was turkey-sized and feathered, with a sickle claw on each foot, quite unlike the film version.'],
  fact: ['2007年研究者在它的前臂骨上发现了羽茎瘤，证明它长着大羽毛。', 'In 2007, quill knobs on its forearm proved it carried large feathers.'],
  feat: [['claw', '镰刀爪', 'Sickle claw', '走路时翘起不着地，扑击时用来刺住猎物。', 'Held off the ground when walking, used to pin prey.'], ['feather', '翅膀般的前臂', 'Feathered arms', '不能飞，羽毛可能用于展示、护蛋或保持平衡。', 'It could not fly; feathers may have served display, brooding or balance.']],
  m: {plan: 'biped', H: .245, R: .058, tail: .5, body: .2, neck: .17, hl: .125, hh: .34, hw: .34, head: 'raptor', rise: .13, nr: .03, arm: .17, armR: .22, claw: .18, sickle: 1, wings: .09, fan: .11, leg: .55}, colors: ['#8a6540', '#3f2c1d', '#e0cfa8', '#2a1c12'], pattern: 'bands', fuzz: 1, bigEye: true});
d('deinonychus', {zh: '恐爪龙', en: 'Deinonychus', sci: 'Deinonychus antirrhopus', group: 'theropod', ma: [115, 108], len: 3.4, ht: .9, wt: .08, diet: 'meat', conts: ['NA'],
  site: [45.2, -108.5, '美国蒙大拿州', 'Montana, USA'], year: 1969, by: 'John Ostrom', mean: ['恐怖的爪', 'terrible claw'],
  desc: ['身手敏捷的中型猎手。对它的研究让科学界重新认识到恐龙可以很活跃、很像鸟。', 'An agile mid-sized hunter. Its study convinced scientists that dinosaurs could be active and bird-like.'],
  fact: ['它掀起了“恐龙文艺复兴”；电影里的“迅猛龙”体型其实更接近恐爪龙。', 'It sparked the “dinosaur renaissance”; film “raptors” are closer to this animal in size.'],
  feat: [['claw', '13厘米的镰刀爪', 'Sickle claw', '脚上大爪的骨芯约12厘米，加上角质鞘更长。', 'The bony core is about 12 cm, longer with its horny sheath.'], ['tail', '硬挺的尾巴', 'Stiff tail', '尾巴有细长骨棒加固，急转弯时保持平衡。', 'Bony rods stiffened the tail to balance sharp turns.']],
  m: {plan: 'biped', H: .255, R: .058, tail: .52, body: .2, neck: .16, hl: .12, hh: .4, hw: .36, head: 'raptor', rise: .12, nr: .031, arm: .18, armR: .23, claw: .2, sickle: 1.05, wings: .075, fan: .09, leg: .55}, colors: ['#6e7480', '#333845', '#d9d5c6', '#b0472e'], pattern: 'bands', fuzz: .8, bigEye: true});
d('utahraptor', {zh: '犹他盗龙', en: 'Utahraptor', sci: 'Utahraptor ostrommaysi', group: 'theropod', ma: [139, 134], len: 6, ht: 1.6, wt: .3, diet: 'meat', conts: ['NA'],
  site: [38.9, -109.5, '美国犹他州', 'Utah, USA'], year: 1993, by: 'Kirkland 等 et al.', mean: ['犹他州的盗贼', 'Utah’s thief'],
  desc: ['已知最大的驰龙类，身体粗壮，镰刀爪长达20厘米以上。', 'The largest known dromaeosaur, heavily built, with sickle claws more than 20 cm long.'],
  fact: ['一大块含多只犹他盗龙的砂岩，古生物学家清理了很多年。', 'A huge sandstone block holding several individuals has taken years to prepare.'],
  feat: [['claw', '20厘米大爪', 'Huge sickle claw', '是驰龙家族中最大的脚爪。', 'The biggest foot claw in the raptor family.']],
  m: {plan: 'biped', H: .265, R: .072, tail: .48, body: .22, neck: .16, hl: .12, hh: .45, hw: .4, head: 'raptor', rise: .12, nr: .037, arm: .17, armR: .25, claw: .2, sickle: 1.1, wings: .05, leg: .6}, colors: ['#9a5b35', '#4d2a18', '#e2c59a', '#2a150b'], pattern: 'spots', fuzz: .55});
d('yutyrannus', {zh: '羽王龙', en: 'Yutyrannus', sci: 'Yutyrannus huali', group: 'theropod', ma: [126, 124], len: 9, ht: 2.5, wt: 1.4, diet: 'meat', conts: ['AS'],
  site: [41.6, 120.5, '中国辽宁省（义县组）', 'Liaoning, China (Yixian)'], year: 2012, by: '徐星等 Xu Xing et al.', mean: ['华丽的羽毛暴君', 'beautiful feathered tyrant'],
  desc: ['体长约9米的暴龙类，全身覆盖丝状原始羽毛，是已知最大的带羽毛恐龙之一。', 'A 9 m tyrannosaur covered in filament feathers, among the largest animals known to have had them.'],
  fact: ['当时辽西气候偏凉，厚厚的绒毛可能帮它保暖。', 'Its region was cool at the time, so the coat may have kept it warm.'],
  feat: [['feather', '丝状羽毛', 'Filament feathers', '化石上保存了长达15–20厘米的丝状结构。', 'Fossils preserve filaments up to 15 to 20 cm long.'], ['crest', '鼻上冠饰', 'Nose crest', '吻部上方有一道粗糙的骨脊。', 'A rugged crest ran along the snout.']],
  m: {plan: 'biped', H: .27, R: .07, tail: .48, body: .22, neck: .15, hl: .11, hh: .52, hw: .44, head: 'allo', rise: .1, arm: .12, armR: .2, claw: .2, crest: 'bump', leg: .55}, colors: ['#d9d2c0', '#8c8371', '#f1ecdf', '#5e564a'], pattern: 'mottle', fuzz: 1, fuzzLen: .024, accent: '#b5553b'});
d('microraptor', {zh: '小盗龙', en: 'Microraptor', sci: 'Microraptor gui', group: 'theropod', ma: [125, 120], len: .9, ht: .25, wt: .001, diet: 'meat', conts: ['AS'],
  site: [41.3, 119.8, '中国辽宁省（九佛堂组）', 'Liaoning, China (Jiufotang)'], year: 2000, by: '徐星等 Xu Xing et al.', mean: ['小盗贼', 'small plunderer'],
  desc: ['乌鸦大小、四肢都长飞羽的“四翼恐龙”，能在树林间滑翔。肚子里发现过鸟、鱼和蜥蜴。', 'A crow-sized “four-winged” dinosaur with flight feathers on arms and legs, able to glide between trees. Birds, fish and lizards were found inside specimens.'],
  fact: ['对黑色素体的研究显示，它的羽毛是带虹彩光泽的黑色，像乌鸦或椋鸟。', 'Studies of pigment bodies show glossy, iridescent black plumage, like a crow or starling.'],
  feat: [['feather', '四只翅膀', 'Four wings', '手臂和小腿都有长飞羽。', 'Long feathers on both arms and lower legs.']],
  m: {plan: 'biped', H: .2, R: .055, tail: .56, body: .17, neck: .15, hl: .12, hh: .42, hw: .36, head: 'raptor', rise: .1, nr: .032, arm: .2, armR: .2, claw: .14, sickle: .8, wings: .24, legWings: true, fan: .17, leg: .5}, colors: ['#23252f', '#0f1018', '#3a3d4a', '#1d2a55'], pattern: 'mottle', fuzz: 1, gloss: true, bigEye: true, eyeCol: '#8a4b12'});
d('archaeopteryx', {zh: '始祖鸟', en: 'Archaeopteryx', sci: 'Archaeopteryx lithographica', group: 'theropod', ma: [151, 148], len: .5, ht: .22, wt: .001, diet: 'insect', conts: ['EU'],
  site: [48.9, 11, '德国索伦霍芬石灰岩', 'Solnhofen limestone, Germany'], year: 1861, by: 'Hermann von Meyer', mean: ['远古的翅膀', 'ancient wing'],
  desc: ['兼具恐龙和鸟的特征：有牙齿、带爪的手指和长骨尾，也有完整的飞羽。', 'It mixes dinosaur and bird: teeth, clawed fingers and a long bony tail, together with full flight feathers.'],
  fact: ['它在达尔文《物种起源》出版两年后被发现，成为进化论的有力证据。', 'Found two years after Darwin’s Origin of Species, it became famous evidence for evolution.'],
  feat: [['feather', '飞羽', 'Flight feathers', '羽毛不对称，和现代飞鸟相似；可能能短距离扑翼飞行。', 'Lopsided like modern flight feathers; it could probably fly in short bursts.'], ['claw', '翅上的爪', 'Wing claws', '每只翅膀前端还有三个爪子。', 'Three claws still stuck out of each wing.']],
  m: {plan: 'biped', H: .26, R: .075, tail: .48, body: .2, neck: .18, hl: .14, hh: .42, hw: .36, head: 'raptor', rise: .15, nr: .036, arm: .24, armR: .18, claw: .14, wings: .3, fan: .2, leg: .48}, colors: ['#5a4636', '#1f1a18', '#d8c9ac', '#8a6b4a'], pattern: 'spots', fuzz: 1, bigEye: true, eyeCol: '#8a4b12'});
d('sinosauropteryx', {zh: '中华龙鸟', en: 'Sinosauropteryx', sci: 'Sinosauropteryx prima', group: 'theropod', ma: [125, 122], len: 1.1, ht: .28, wt: .001, diet: 'meat', conts: ['AS'],
  site: [41.5, 121, '中国辽宁省北票', 'Beipiao, Liaoning, China'], year: 1996, by: '季强、季姝安 Ji & Ji', mean: ['中华蜥翼', 'Chinese reptile wing'],
  desc: ['1996年发现的小型食肉恐龙，是第一种确认长有原始羽毛的非鸟恐龙。名字里有“鸟”，其实是恐龙。', 'A small hunter found in 1996, the first non-bird dinosaur shown to have feather-like fuzz. Its Chinese name says “bird”, but it is a dinosaur.'],
  fact: ['色素研究显示它背部姜红色、腹部浅色，尾巴一节红一节白，眼周像戴了“面罩”。', 'Pigment studies suggest a ginger back, pale belly, banded tail and a bandit-like eye mask.'],
  feat: [['tail', '环纹长尾', 'Banded tail', '尾巴超过体长的一半，有红白相间的环。', 'More than half its length, ringed in rust and white.'], ['feather', '原始绒毛', 'Proto-feathers', '细丝状，用来保暖而不是飞行。', 'Fine filaments for warmth, not flight.']],
  m: {plan: 'biped', H: .22, R: .048, tail: .62, body: .15, neck: .12, hl: .11, hh: .42, hw: .36, head: 'raptor', rise: .09, nr: .027, arm: .09, armR: .22, claw: .2, leg: .55}, colors: ['#b4622c', '#8a3f16', '#efe3c8', '#f3ead6'], pattern: 'bands', fuzz: 1, bigEye: true});
d('dilophosaurus', {zh: '双脊龙', en: 'Dilophosaurus', sci: 'Dilophosaurus wetherilli', group: 'theropod', ma: [196, 190], len: 7, ht: 1.8, wt: .4, diet: 'meat', conts: ['NA'],
  site: [36, -111.2, '美国亚利桑那州', 'Arizona, USA'], year: 1970, by: 'Samuel Welles', mean: ['双冠蜥蜴', 'two-crested lizard'],
  desc: ['侏罗纪早期最大的陆地掠食者之一，头顶有两片半圆形骨冠。', 'One of the biggest land hunters of the Early Jurassic, with two thin half-round crests on its head.'],
  fact: ['电影里喷毒液、张颈伞都是虚构的，没有任何化石证据。', 'The venom spit and neck frill in the film are fiction; no fossil shows either.'],
  feat: [['crest', '双脊', 'Twin crests', '薄而脆，多半用于展示辨认同类。', 'Thin and fragile, most likely for display.']],
  m: {plan: 'biped', H: .25, R: .05, tail: .52, body: .2, neck: .18, hl: .095, hh: .44, hw: .34, head: 'allo', rise: .12, nr: .03, arm: .13, armR: .22, claw: .18, fingers: 4, crest: 'twin', leg: .55}, colors: ['#5f7a54', '#33452e', '#d3d0a0', '#232d1f'], pattern: 'spots', accent: '#d2542f'});
d('coelophysis', {zh: '腔骨龙', en: 'Coelophysis', sci: 'Coelophysis bauri', group: 'theropod', ma: [215, 200], len: 3, ht: .9, wt: .025, diet: 'meat', conts: ['NA'],
  site: [36.3, -106.5, '美国新墨西哥州幽灵牧场', 'Ghost Ranch, New Mexico'], year: 1889, by: 'Edward D. Cope', mean: ['中空的形态', 'hollow form'],
  desc: ['三叠纪晚期的轻巧猎手，骨头中空，跑得快。幽灵牧场一次埋藏了上百具。', 'A light, quick hunter of the Late Triassic with hollow bones. Hundreds were buried together at Ghost Ranch.'],
  fact: ['1998年一个腔骨龙头骨随航天飞机上过太空。', 'A Coelophysis skull flew to space aboard a space shuttle in 1998.'],
  feat: [['neck', 'S形长颈', 'S-curved neck', '灵活的长脖子方便突然出击。', 'A flexible neck for quick strikes.']],
  m: {plan: 'biped', H: .22, R: .038, tail: .54, body: .17, neck: .2, hl: .09, hh: .34, hw: .3, head: 'raptor', rise: .12, nr: .02, arm: .11, armR: .24, claw: .2, leg: .55}, colors: ['#b3925a', '#6e5330', '#ecdfb8', '#4a331c'], pattern: 'stripes', bigEye: true});
d('compsognathus', {zh: '美颌龙', en: 'Compsognathus', sci: 'Compsognathus longipes', group: 'theropod', ma: [151, 148], len: 1, ht: .26, wt: .003, diet: 'meat', conts: ['EU'],
  site: [48.9, 11.4, '德国巴伐利亚', 'Bavaria, Germany'], year: 1859, by: 'J. A. Wagner', mean: ['精巧的下颌', 'elegant jaw'],
  desc: ['鸡一般大小的小型掠食者，曾长期被当作“最小的恐龙”。肚子里发现过蜥蜴。', 'A chicken-sized hunter once called the smallest dinosaur. A lizard was found inside one skeleton.'],
  fact: ['它和始祖鸟生活在同一片热带海岛上。', 'It shared tropical islands with Archaeopteryx.'],
  feat: [['leg', '飞毛腿', 'Fast legs', '小腿长，适合在灌丛里追小动物。', 'Long shins for chasing small animals.']],
  m: {plan: 'biped', H: .24, R: .052, tail: .57, body: .17, neck: .15, hl: .11, hh: .4, hw: .34, head: 'raptor', rise: .12, nr: .027, arm: .1, armR: .22, claw: .2, leg: .52}, colors: ['#6f8a4a', '#3d5128', '#e0dca8', '#2d3a1c'], pattern: 'stripes', bigEye: true});
d('gallimimus', {zh: '似鸡龙', en: 'Gallimimus', sci: 'Gallimimus bullatus', group: 'theropod', ma: [72, 68], len: 6, ht: 1.9, wt: .44, diet: 'omni', conts: ['AS'],
  site: [43.6, 100.4, '蒙古戈壁', 'Gobi, Mongolia'], year: 1972, by: 'Osmólska 等 et al.', mean: ['鸡的模仿者', 'chicken mimic'],
  desc: ['形似鸵鸟的“似鸟龙”，没有牙齿，长腿善跑。', 'An ostrich-like “bird mimic”, toothless and built for running.'],
  fact: ['估计速度可达每小时40–60公里以上。', 'Estimates put its speed at 40 to 60 km/h or more.'],
  feat: [['leg', '长跑腿', 'Running legs', '长长的胫骨和脚掌，像鸵鸟。', 'Long shins and feet like an ostrich.'], ['head', '无牙的喙', 'Toothless beak', '可能吃植物、昆虫和小动物。', 'It probably ate plants, insects and small animals.']],
  m: {plan: 'biped', H: .33, R: .062, tail: .48, body: .19, neck: .24, hl: .072, hh: .42, hw: .36, head: 'beak', rise: .22, nr: .024, arm: .17, armR: .18, claw: .18, leg: .55}, colors: ['#b7a07a', '#75603f', '#efe5c9', '#5a4528'], pattern: 'bands', fuzz: .35, bigEye: true});
d('oviraptor', {zh: '窃蛋龙', en: 'Oviraptor', sci: 'Oviraptor philoceratops', group: 'theropod', ma: [75, 71], len: 1.8, ht: .6, wt: .03, diet: 'omni', conts: ['AS'],
  site: [44.1, 103.6, '蒙古德加多克塔组', 'Djadochta, Mongolia'], year: 1924, by: 'Henry F. Osborn', mean: ['偷蛋的贼', 'egg thief'],
  desc: ['有喙、有冠、披羽毛的恐龙。因为化石趴在一窝蛋上而被叫作“偷蛋贼”，后来发现它是在孵自己的蛋。', 'A beaked, crested, feathered dinosaur. Found on a nest and named “egg thief”, it was later shown to be brooding its own kind’s eggs.'],
  fact: ['这是科学史上最有名的“冤案”之一，但按命名规则名字不能改。', 'One of science’s best-known wrongful accusations, but naming rules keep the name.'],
  feat: [['crest', '头冠', 'Head crest', '用于展示，各种类形状不同。', 'For display; shapes differ among relatives.'], ['feather', '护蛋的翅膀', 'Brooding arms', '长羽毛的前肢张开盖住蛋窝。', 'Feathered arms spread over the nest.']],
  m: {plan: 'biped', H: .3, R: .08, tail: .4, body: .22, neck: .24, hl: .12, hh: .66, hw: .5, head: 'beak', rise: .22, nr: .036, arm: .24, armR: .18, claw: .14, wings: .11, fan: .13, crest: 'ovi', leg: .48}, colors: ['#48606e', '#23343f', '#e6dcc4', '#111c22'], pattern: 'spots', fuzz: 1, accent: '#cf4f30', bigEye: true});
d('therizinosaurus', {zh: '镰刀龙', en: 'Therizinosaurus', sci: 'Therizinosaurus cheloniformis', group: 'theropod', ma: [72, 68], len: 10, ht: 2.8, wt: 5, diet: 'plant', conts: ['AS'],
  site: [43.5, 101.1, '蒙古耐梅盖特组', 'Nemegt, Mongolia'], year: 1954, by: 'E. A. Maleev', mean: ['镰刀蜥蜴', 'scythe lizard'],
  desc: ['属于兽脚类却吃植物：大肚子、长脖子、小脑袋，前肢有已知动物里最长的爪。', 'A plant-eating theropod with a big belly, long neck, small head and the longest claws of any known animal.'],
  fact: ['爪子刚发现时，曾被误认为是巨型海龟的肋骨。', 'When first found, the claws were thought to belong to a giant turtle.'],
  feat: [['claw', '半米多的巨爪', 'Scythe claws', '爪骨约50厘米，加上角质鞘可能接近1米。', 'The bone alone is about 50 cm; with its sheath perhaps near 1 m.'], ['belly', '大肚子', 'Big gut', '长长的肠道用来消化植物。', 'A large gut for digesting plants.']],
  m: {plan: 'biped', H: .265, R: .092, tail: .36, body: .24, neck: .34, hl: .066, hh: .48, hw: .4, head: 'beak', rise: .24, lift: .07, nr: .03, arm: .2, armR: .2, claw: .55, clawCol: '#b9a98a', leg: .55}, colors: ['#8d7256', '#4f3d2e', '#d9c6a1', '#35281d'], pattern: 'mottle', fuzz: .7});

/* ===== early long-necks ===== */
d('plateosaurus', {zh: '板龙', en: 'Plateosaurus', sci: 'Plateosaurus trossingensis', group: 'sauropodomorph', ma: [214, 204], len: 8, ht: 2, wt: 2, diet: 'plant', conts: ['EU'],
  site: [48.1, 8.6, '德国特罗辛根', 'Trossingen, Germany'], year: 1837, by: 'Hermann von Meyer', mean: ['宽蜥蜴', 'broad lizard'],
  desc: ['三叠纪晚期最早的大型植食恐龙之一，主要两脚行走，是后来蜥脚类巨龙的亲戚。', 'One of the first large plant-eating dinosaurs, walking mostly on two legs; a relative of the later giants.'],
  fact: ['德国出土了上百具骨架，是研究最透彻的早期恐龙之一。', 'Over a hundred skeletons make it one of the best-known early dinosaurs.'],
  feat: [['claw', '拇指爪', 'Thumb claw', '大拇指爪可用于防身或扒拉树枝。', 'A big thumb claw for defence or pulling branches.']],
  m: {plan: 'biped', H: .235, R: .068, tail: .46, body: .22, neck: .25, hl: .058, hh: .52, hw: .44, head: 'leaf', rise: .16, lift: .02, nr: .024, arm: .14, armR: .24, claw: .12, thumb: true, leg: .58}, colors: ['#97754c', '#5c4428', '#dcc89b', '#3f2d19'], pattern: 'bands'});
d('lufengosaurus', {zh: '禄丰龙', en: 'Lufengosaurus', sci: 'Lufengosaurus huenei', group: 'sauropodomorph', ma: [201, 190], len: 6, ht: 1.6, wt: 1.2, diet: 'plant', conts: ['AS'],
  site: [25.15, 102.08, '中国云南省禄丰', 'Lufeng, Yunnan, China'], year: 1941, by: '杨钟健 C. C. Young', mean: ['禄丰蜥蜴', 'Lufeng lizard'],
  desc: ['中国科学家研究并装架的第一种完整恐龙，被称为“中国第一龙”。', 'The first complete dinosaur skeleton studied and mounted by Chinese scientists, often called China’s first dinosaur.'],
  fact: ['1958年中国发行了印有禄丰龙的邮票，是世界上最早的恐龙邮票之一。', 'A 1958 Chinese stamp featuring it is among the world’s first dinosaur stamps.'],
  feat: [['neck', '中长脖子', 'Longish neck', '能够吃到地面到树冠低处的植物。', 'Reached plants from the ground to low branches.']],
  m: {plan: 'biped', H: .23, R: .067, tail: .48, body: .21, neck: .25, hl: .056, hh: .54, hw: .46, head: 'leaf', rise: .17, lift: .02, nr: .023, arm: .14, armR: .24, claw: .13, thumb: true, leg: .58}, colors: ['#738055', '#414b2e', '#d8d2a4', '#2c331f'], pattern: 'spots'});

/* ===== giant long-necks ===== */
d('brachiosaurus', {zh: '腕龙', en: 'Brachiosaurus', sci: 'Brachiosaurus altithorax', group: 'sauropod', ma: [154, 150], len: 22, ht: 12, wt: 40, diet: 'plant', conts: ['NA'],
  site: [39.1, -108.7, '美国科罗拉多州', 'Colorado, USA'], year: 1903, by: 'Elmer Riggs', mean: ['手臂蜥蜴', 'arm lizard'],
  desc: ['前腿比后腿长，肩膀高、脖子向上抬，像长颈鹿一样吃高处的树叶。抬头时约有四层楼高。', 'Its front legs were longer than its hind legs, lifting the neck high like a giraffe’s. Head up, it was about as tall as a four-storey building.'],
  fact: ['每天可能要吃掉几百公斤植物。', 'It may have eaten hundreds of kilograms of plants a day.'],
  feat: [['neck', '9米长颈', '9 m neck', '颈椎里有很多气腔，又长又轻。', 'Air spaces in the neck bones made it long but light.'], ['arm', '长前腿', 'Long front legs', '这是“腕龙”名字的来历。', 'These long arms gave it its name.']],
  m: {plan: 'quad', H: .215, Hs: .285, R: .094, body: .19, tail: .33, neck: .46, hl: .048, hh: .55, hw: .44, head: 'leaf', ang: 58, bend: 8, nj: 6, nr: .017, neckBase: 2.2, leg: .031, sz: .82}, colors: ['#8b7d67', '#554a3b', '#cabb99', '#403628'], pattern: 'mottle'});
d('diplodocus', {zh: '梁龙', en: 'Diplodocus', sci: 'Diplodocus carnegii', group: 'sauropod', ma: [154, 150], len: 26, ht: 4.5, wt: 13, diet: 'plant', conts: ['NA'],
  site: [42, -106, '美国怀俄明州', 'Wyoming, USA'], year: 1878, by: 'O. C. Marsh', mean: ['双梁', 'double beam'],
  desc: ['身体细长、尾巴像鞭子的巨龙，脖子大多水平伸出，像吸尘器一样扫食低处植物。', 'A very long, slender giant with a whip tail. It held its neck fairly level, sweeping across low plants.'],
  fact: ['卡内基赠送的梁龙骨架复制品曾摆进伦敦、柏林、巴黎等多家博物馆。', 'Casts paid for by Andrew Carnegie went to museums in London, Berlin, Paris and more.'],
  feat: [['tail', '鞭状尾', 'Whip tail', '尾椎约80节，末端很细，也许能甩出响声。', 'About 80 tail bones ending thin, perhaps able to crack like a whip.'], ['back', '背上小棘', 'Back spines', '皮肤印痕显示背上可能有一排三角形角质刺。', 'Skin finds suggest a row of small triangular spines.']],
  m: {plan: 'quad', H: .165, Hs: .14, R: .06, body: .19, tail: .52, neck: .265, hl: .025, hh: .55, hw: .48, head: 'leaf', ang: 24, bend: 8, nj: 6, nr: .012, neckBase: 2.2, leg: .0195, tn: 6, droop: .12, tailTip: .03, tailPow: 1.5, spines: .006}, colors: ['#9a8a5c', '#5f5434', '#d6caa0', '#47402a'], pattern: 'bands'});
d('apatosaurus', {zh: '迷惑龙', en: 'Apatosaurus', sci: 'Apatosaurus ajax', group: 'sauropod', ma: [152, 150], len: 22, ht: 4.5, wt: 22, diet: 'plant', conts: ['NA'],
  site: [39.65, -105.2, '美国科罗拉多州莫里逊', 'Morrison, Colorado'], year: 1877, by: 'O. C. Marsh', mean: ['让人迷惑的蜥蜴', 'deceptive lizard'],
  desc: ['比梁龙粗壮得多，脖子特别厚实。过去常说的“雷龙”和它关系很近。', 'Much heavier than Diplodocus with a remarkably thick neck. The famous “Brontosaurus” is very close to it.'],
  fact: ['雷龙名字曾被并入迷惑龙，2015年有研究主张恢复它的独立地位。', 'Brontosaurus was folded into Apatosaurus for a century; a 2015 study argued for bringing it back.'],
  feat: [['neck', '超粗脖子', 'Thick neck', '脖子下方宽厚，也许用于雄性之间对撞。', 'Broad and deep, perhaps used in neck fights.']],
  m: {plan: 'quad', H: .19, Hs: .158, R: .078, body: .2, tail: .5, neck: .27, hl: .028, hh: .55, hw: .48, head: 'leaf', ang: 30, bend: 8, nj: 5, nr: .022, neckBase: 2, leg: .026, tn: 6, droop: .13, tailTip: .03, tailPow: 1.4}, colors: ['#7f7a70', '#4c4842', '#c6bda8', '#393530'], pattern: 'mottle'});
d('mamenchisaurus', {zh: '马门溪龙', en: 'Mamenchisaurus', sci: 'Mamenchisaurus hochuanensis', group: 'sauropod', ma: [160, 150], len: 23, ht: 7, wt: 18, diet: 'plant', conts: ['AS'],
  site: [28.8, 104.8, '中国四川省', 'Sichuan, China'], year: 1954, by: '杨钟健 C. C. Young', mean: ['马门溪的蜥蜴', 'Mamen Brook lizard'],
  desc: ['脖子占了身长将近一半的中国巨龙。有些大个体估计脖子超过12米。', 'A Chinese giant whose neck made up nearly half its length; in the largest ones the neck may have topped 12 m.'],
  fact: ['名字来自四川宜宾的马鸣溪渡口，记录时因口音写成了“马门溪”。', 'The name comes from a ferry crossing in Yibin, Sichuan, written down as “Mamen” because of the local accent.'],
  feat: [['neck', '超长脖子', 'Record neck', '有19节颈椎，长而中空的颈肋让脖子保持硬挺。', '19 neck bones, stiffened by long thin neck ribs.']],
  m: {plan: 'quad', H: .165, Hs: .175, R: .068, body: .18, tail: .33, neck: .47, hl: .027, hh: .56, hw: .46, head: 'leaf', ang: 36, bend: 8, nj: 7, nr: .0135, neckBase: 2.2, leg: .023, tn: 5}, colors: ['#8c6f4e', '#57422d', '#d3bd93', '#3b2c1d'], pattern: 'spots'});
d('argentinosaurus', {zh: '阿根廷龙', en: 'Argentinosaurus', sci: 'Argentinosaurus huinculensis', group: 'sauropod', ma: [95, 93], len: 33, ht: 8, wt: 70, diet: 'plant', conts: ['SA'],
  site: [-38.9, -69.2, '阿根廷内乌肯省', 'Neuquén, Argentina'], year: 1993, by: 'Bonaparte & Coria', mean: ['阿根廷蜥蜴', 'Argentina lizard'],
  desc: ['已知最大最重的陆地动物之一，体重约相当于十头非洲象。', 'One of the largest land animals known, weighing as much as about ten African elephants.'],
  fact: ['只发现了部分骨骼，单单一节背椎就有约1.6米高。', 'Only part of the skeleton is known; a single back bone is about 1.6 m tall.'],
  note: ['尺寸和体重是按部分骨骼推算的，各研究差别较大。', 'Size and weight are estimated from partial remains and vary between studies.'],
  feat: [['leg', '柱子般的腿', 'Pillar legs', '腿像石柱一样垂直，才能撑住数十吨体重。', 'Straight, column-like legs carried tens of tonnes.']],
  m: {plan: 'quad', H: .18, Hs: .19, R: .077, body: .21, tail: .4, neck: .36, hl: .03, hh: .55, hw: .5, head: 'leaf', ang: 36, bend: 8, nj: 6, nr: .0185, neckBase: 2.1, leg: .029, tn: 5, sz: .95}, colors: ['#8a8173', '#534b40', '#c9bfa5', '#3c352c'], pattern: 'bands'});

/* ===== horned dinosaurs ===== */
d('triceratops', {zh: '三角龙', en: 'Triceratops', sci: 'Triceratops horridus', group: 'ceratopsian', ma: [68, 66], len: 8.5, ht: 2.9, wt: 8, diet: 'plant', conts: ['NA'],
  site: [44, -104.5, '美国怀俄明、蒙大拿一带', 'Wyoming and Montana, USA'], year: 1889, by: 'O. C. Marsh', mean: ['三只角的脸', 'three-horned face'],
  desc: ['头上三只角、颈后一面骨盾的植食巨兽，头骨可长达2.5米以上，和暴龙生活在同一时代。', 'A heavy plant-eater with three horns and a solid bony frill; skulls can exceed 2.5 m. It lived alongside T. rex.'],
  fact: ['有化石显示三角龙的角和骨盾上留着暴龙的咬痕和愈合痕迹。', 'Some bones carry T. rex bite marks, a few of them healed.'],
  feat: [['horn', '三只角', 'Three horns', '眉角可超过1米，可用于防卫和同类角力。', 'Brow horns over 1 m long, for defence and contests.'], ['frill', '实心骨盾', 'Solid frill', '与很多亲戚不同，它的骨盾没有大孔。', 'Unlike many relatives, its frill had no large openings.'], ['teeth', '喙和剪刀牙', 'Beak and shearing teeth', '嘴前是喙，后面有几百颗层层替换的牙。', 'A beak in front and hundreds of stacked replacement teeth behind.']],
  m: {tilt: .2, plan: 'quad', H: .29, Hs: .25, R: .098, body: .27, tail: .32, neck: .09, hl: .2, hh: .66, hw: .56, head: 'cerat', ang: -12, nj: 2, nr: .048, neckBase: 1.4, leg: .037, sz: .92, frill: [.74, 1.85, 0], horns: [.62, .72, .72], hornR: .11, noseHorn: .17, tn: 4, droop: .14}, colors: ['#8a7a5a', '#544732', '#cdbd95', '#3f3424'], pattern: 'mottle', accent: '#b4532f'});
d('styracosaurus', {zh: '戟龙', en: 'Styracosaurus', sci: 'Styracosaurus albertensis', group: 'ceratopsian', ma: [76, 74], len: 5.5, ht: 1.8, wt: 2.7, diet: 'plant', conts: ['NA'],
  site: [50.7, -111.5, '加拿大艾伯塔省', 'Alberta, Canada'], year: 1913, by: 'Lawrence Lambe', mean: ['长矛蜥蜴', 'spiked lizard'],
  desc: ['鼻上一根长角，颈盾边缘插着几根长刺，造型十分张扬。', 'A long nose horn and a frill ringed with long spikes made a spectacular head.'],
  fact: ['大群骨骼埋在一起，说明它们可能成群生活。', 'Bone beds suggest they lived in herds.'],
  feat: [['frill', '带刺颈盾', 'Spiked frill', '长刺多半用来展示和辨认同类。', 'Spikes were probably mainly for display.'], ['horn', '鼻角', 'Nose horn', '可长约半米。', 'About half a metre long.']],
  m: {tilt: .18, plan: 'quad', H: .29, Hs: .25, R: .1, body: .28, tail: .31, neck: .09, hl: .2, hh: .68, hw: .5, head: 'cerat', ang: -10, nj: 2, nr: .048, neckBase: 1.4, leg: .037, sz: .92, frill: [.62, 1.6, .7], noseHorn: .45, tn: 4, droop: .14}, colors: ['#a06b47', '#633f28', '#dcc39b', '#44291a'], pattern: 'bands', accent: '#c33f2c'});
d('protoceratops', {zh: '原角龙', en: 'Protoceratops', sci: 'Protoceratops andrewsi', group: 'ceratopsian', ma: [75, 71], len: 2, ht: .7, wt: .1, diet: 'plant', conts: ['AS'],
  site: [44.1, 103.7, '蒙古戈壁', 'Gobi, Mongolia'], year: 1923, by: 'Granger & Gregory', mean: ['最早的角脸', 'first horned face'],
  desc: ['绵羊大小的早期角龙，没有大角，有喙和短颈盾。', 'A sheep-sized early horned dinosaur with a beak and frill but no big horns.'],
  fact: ['著名的“搏斗化石”中，一只原角龙正和伶盗龙扭打在一起被掩埋。', 'The famous “fighting dinosaurs” fossil preserves one locked in combat with a Velociraptor.'],
  feat: [['frill', '小颈盾', 'Small frill', '用来固定咬合肌肉，也可能用于展示。', 'Anchored jaw muscles and may have been for show.']],
  m: {tilt: .14, plan: 'quad', H: .27, Hs: .23, R: .1, body: .28, tail: .34, neck: .08, hl: .24, hh: .68, hw: .55, head: 'cerat', ang: -6, nj: 2, nr: .05, neckBase: 1.4, leg: .033, sz: .9, frill: [.62, 1.55, 0], tn: 4, tailSz: .5}, colors: ['#c4a369', '#8a6c3e', '#ead9ae', '#6b4f2c'], pattern: 'spots', accent: '#b4532f', bigEye: true});
d('psittacosaurus', {zh: '鹦鹉嘴龙', en: 'Psittacosaurus', sci: 'Psittacosaurus mongoliensis', group: 'ceratopsian', ma: [126, 101], len: 1.6, ht: .55, wt: .02, diet: 'plant', conts: ['AS'],
  site: [41.6, 120.8, '蒙古和中国北方', 'Mongolia and northern China'], year: 1923, by: 'Henry F. Osborn', mean: ['鹦鹉蜥蜴', 'parrot lizard'],
  desc: ['嘴像鹦鹉的小型角龙类，两脚行走，尾巴上有一排硬毛。', 'A small horned-dinosaur relative with a parrot-like beak, walking on two legs, with bristles on its tail.'],
  fact: ['一件辽宁标本保留了皮肤颜色：背深腹浅，适合在林中隐蔽。', 'A Liaoning specimen keeps its colour pattern: dark above and pale below, good camouflage in forest.'],
  feat: [['feather', '尾上硬毛', 'Tail bristles', '长长的管状毛，可能用于展示。', 'Long hollow bristles, perhaps for display.'], ['teeth', '鹦鹉喙', 'Parrot beak', '切断坚硬的植物和种子。', 'Snipped tough plants and seeds.']],
  m: {plan: 'biped', H: .26, R: .085, tail: .5, body: .22, neck: .1, hl: .14, hh: .74, hw: .7, head: 'beak', rise: .08, nr: .05, arm: .17, armR: .22, claw: .14, leg: .5, bristles: true}, colors: ['#8b6a45', '#4a3420', '#e3d2ab', '#3b2817'], pattern: 'spots', accent: '#6b4a2a', bigEye: true});

/* ===== plated and armoured ===== */
d('stegosaurus', {zh: '剑龙', en: 'Stegosaurus', sci: 'Stegosaurus stenops', group: 'stegosaur', ma: [155, 150], len: 9, ht: 4, wt: 5, diet: 'plant', conts: ['NA', 'EU'],
  site: [38.5, -105.2, '美国科罗拉多州', 'Colorado, USA'], year: 1877, by: 'O. C. Marsh', mean: ['屋顶蜥蜴', 'roofed lizard'],
  desc: ['背上两排大骨板、尾端四根长刺。身体像大巴那么重，脑子却很小。', 'Two rows of big plates down the back and four long tail spikes, with a famously small brain.'],
  fact: ['尾刺的非正式名字“thagomizer”来自一幅漫画。一块异特龙尾椎上有它刺穿的伤口。', 'The tail spikes’ nickname “thagomizer” comes from a cartoon. An Allosaurus bone shows a puncture that fits one.'],
  feat: [['plate', '骨板', 'Plates', '板里有许多血管通道，可能用来展示或调节体温。', 'Full of blood-vessel grooves, perhaps for display or heat control.'], ['tailtip', '四根尾刺', 'Tail spikes', '长达60–90厘米的防身武器。', 'Weapons 60 to 90 cm long.']],
  m: {tilt: .1, plan: 'quad', H: .3, Hs: .19, R: .092, body: .25, tail: .4, neck: .15, hl: .058, hh: .5, hw: .48, head: 'stego', ang: -14, nj: 3, nr: .022, neckBase: 2, leg: .028, sz: .62, arch: .06, frontR: .78, plates: [.07, .68, .1], spikes: 2, tn: 5, droop: .1}, colors: ['#7c7a4e', '#484a2c', '#d0c796', '#35361f'], pattern: 'bands', accent: '#c25b32'});
d('tuojiangosaurus', {zh: '沱江龙', en: 'Tuojiangosaurus', sci: 'Tuojiangosaurus multispinus', group: 'stegosaur', ma: [163, 154], len: 7, ht: 2.5, wt: 2.8, diet: 'plant', conts: ['AS'],
  site: [29.35, 104.77, '中国四川省自贡', 'Zigong, Sichuan, China'], year: 1977, by: '董枝明等 Dong et al.', mean: ['沱江的蜥蜴', 'Tuo River lizard'],
  desc: ['亚洲保存最完整的剑龙类之一，背上是成对的尖板，自贡恐龙博物馆有它的骨架。', 'One of Asia’s most complete stegosaurs, with paired pointed plates; a skeleton stands in the Zigong Dinosaur Museum.'],
  fact: ['自贡大山铺是世界著名的侏罗纪恐龙化石宝库。', 'Dashanpu in Zigong is a world-famous Jurassic fossil site.'],
  feat: [['plate', '尖形背板', 'Pointed plates', '比北美剑龙的板更尖更小。', 'Narrower and sharper than those of Stegosaurus.']],
  m: {plan: 'quad', H: .28, Hs: .2, R: .09, body: .26, tail: .38, neck: .15, hl: .062, hh: .48, hw: .48, head: 'stego', ang: -12, nj: 3, nr: .022, neckBase: 2, leg: .028, sz: .65, arch: .045, frontR: .78, plates: [.08, .6, .065], spikes: 2, tn: 5}, colors: ['#93724a', '#5a4128', '#d8c296', '#3d2b19'], pattern: 'spots', accent: '#a8482a'});
d('kentrosaurus', {zh: '钉状龙', en: 'Kentrosaurus', sci: 'Kentrosaurus aethiopicus', group: 'stegosaur', ma: [155, 150], len: 4.5, ht: 1.7, wt: 1, diet: 'plant', conts: ['AF'],
  site: [-9.7, 39.2, '坦桑尼亚汤达鸠', 'Tendaguru, Tanzania'], year: 1915, by: 'Edwin Hennig', mean: ['尖刺蜥蜴', 'spiky lizard'],
  desc: ['小型剑龙类，前半身是板，后半身和尾巴是长刺，肩部还有一对刺。', 'A small stegosaur with plates in front, spikes behind and a spike on each shoulder.'],
  fact: ['汤达鸠是20世纪初德国考察队发掘的著名化石点。', 'Tendaguru was the site of a famous German expedition a century ago.'],
  feat: [['tailtip', '成排尾刺', 'Spiked tail', '尾巴灵活，可左右猛扫。', 'A flexible tail that could swing hard.'], ['horn', '肩刺', 'Shoulder spikes', '保护身体两侧。', 'Guarded the flanks.']],
  m: {plan: 'quad', H: .28, Hs: .2, R: .085, body: .25, tail: .42, neck: .14, hl: .065, hh: .48, hw: .48, head: 'stego', ang: -10, nj: 3, nr: .022, neckBase: 2, leg: .027, sz: .68, arch: .04, frontR: .8, plates: [.07, .02, .065], spikes: 4, spikeLen: 1.05, shoulderSpike: .1, spikeAt: .8, tn: 5}, colors: ['#b08a52', '#70532c', '#e4d2a4', '#4a361c'], pattern: 'bands', accent: '#8f3f28'});
d('ankylosaurus', {zh: '甲龙', en: 'Ankylosaurus', sci: 'Ankylosaurus magniventris', group: 'ankylosaur', ma: [68, 66], len: 7, ht: 1.7, wt: 6, diet: 'plant', conts: ['NA'],
  site: [47.5, -107, '美国蒙大拿州', 'Montana, USA'], year: 1908, by: 'Barnum Brown', mean: ['愈合的蜥蜴', 'fused lizard'],
  desc: ['像一辆活坦克：背上满是嵌在皮里的骨甲，尾端有一个大骨锤。', 'A living tank, its back covered with bony plates in the skin and a heavy club at the end of the tail.'],
  fact: ['尾锤挥击的力量估计足以打断大型掠食者的腿骨。', 'Calculations suggest the club could break a large predator’s leg bone.'],
  feat: [['plate', '骨甲', 'Armour', '皮内成骨排成一行行，边缘更尖。', 'Rows of bone grown in the skin, sharper at the edges.'], ['tailtip', '尾锤', 'Tail club', '尾端骨头愈合成“把手”，连着大骨瘤。', 'Fused tail bones form a handle for the bony knob.']],
  m: {tilt: .08, plan: 'quad', H: .19, Hs: .165, R: .072, body: .3, tail: .38, neck: .07, hl: .105, hh: .6, hw: 1, head: 'anky', ang: -8, nj: 2, nr: .038, neckBase: 1.5, leg: .03, sz: 1.65, stance: .66, armor: true, club: true, horns: [.2, .5, -.75], hornR: .45, tn: 5, droop: .05, tailSz: 1.1, rear: .95, front: .9}, colors: ['#7d6a48', '#4d4030', '#c9b68a', '#352b1f'], pattern: 'mottle', armorCol: '#9a8a68'});
d('borealopelta', {zh: '北方盾龙', en: 'Borealopelta', sci: 'Borealopelta markmitchelli', group: 'ankylosaur', ma: [112, 110], len: 5.5, ht: 1.6, wt: 1.3, diet: 'plant', conts: ['NA'],
  site: [56.9, -111.4, '加拿大艾伯塔省油砂矿', 'Oil sands mine, Alberta'], year: 2017, by: 'Brown 等 et al.', mean: ['北方的盾', 'northern shield'],
  desc: ['没有尾锤的结节龙类，肩上一对大刺。2011年矿工挖出的标本像“石化木乃伊”。', 'A club-less nodosaur with large shoulder spines. A miner uncovered it in 2011, preserved like a stone mummy.'],
  fact: ['化学分析显示它是红褐色、背深腹浅——这么重装甲的动物仍然需要保护色。', 'Chemistry suggests reddish-brown countershading: even this armoured animal needed camouflage.'],
  feat: [['horn', '肩部大刺', 'Shoulder spines', '长约半米。', 'About half a metre long.'], ['plate', '带角质鞘的甲', 'Sheathed armour', '标本连角质外层都保存了下来。', 'Even the horny sheaths survived.']],
  m: {plan: 'quad', H: .21, Hs: .18, R: .075, body: .3, tail: .37, neck: .09, hl: .09, hh: .6, hw: .72, head: 'anky', ang: -8, nj: 2, nr: .032, neckBase: 1.7, leg: .03, sz: 1.45, stance: .68, armor: true, shoulderSpike: .095, spikeAt: .84, tn: 5, droop: .07}, colors: ['#8c4b2e', '#5a2a19', '#d8b48c', '#3a190f'], pattern: 'plain', armorCol: '#6f3b25', hornC: '#2f2018'});

/* ===== duck-bills and relatives ===== */
d('iguanodon', {zh: '禽龙', en: 'Iguanodon', sci: 'Iguanodon bernissartensis', group: 'ornithopod', ma: [126, 122], len: 10, ht: 3, wt: 4.5, diet: 'plant', conts: ['EU'],
  site: [50.47, 3.65, '比利时贝尔尼萨尔（最早发现于英国）', 'Bernissart, Belgium (first named in England)'], year: 1825, by: 'Gideon Mantell', mean: ['鬣蜥的牙', 'iguana tooth'],
  desc: ['第二种被科学命名的恐龙。手上有尖刺状拇指，能两脚或四脚行走。', 'The second dinosaur ever named. It had spike thumbs and could walk on two or four legs.'],
  fact: ['早期复原把拇指刺当成了鼻角，装在鼻子上。', 'Early reconstructions put the thumb spike on its nose.'],
  feat: [['claw', '拇指尖刺', 'Thumb spike', '可能用于自卫或剥开食物。', 'For defence or breaking into food.']],
  m: {plan: 'biped', H: .265, R: .08, tail: .46, body: .24, neck: .18, hl: .09, hh: .5, hw: .4, head: 'duck', rise: .09, nr: .036, arm: .22, armR: .26, claw: .06, fingers: 4, thumb: true, leg: .56, tailSz: .5, tailSy: 1.25}, colors: ['#6d8a63', '#3d5538', '#d6d3a6', '#2b3c28'], pattern: 'mottle'});
d('parasaurolophus', {zh: '副栉龙', en: 'Parasaurolophus', sci: 'Parasaurolophus walkeri', group: 'ornithopod', ma: [76, 73], len: 9.5, ht: 2.8, wt: 2.8, diet: 'plant', conts: ['NA'],
  site: [50.8, -111.6, '加拿大艾伯塔省', 'Alberta, Canada'], year: 1922, by: 'William Parks', mean: ['像栉龙的蜥蜴', 'near crested lizard'],
  desc: ['头后伸出一根长长的管状冠，冠内是弯曲的鼻腔通道。', 'A long tubular crest swept back from its head, holding looping nasal passages.'],
  fact: ['科学家用电脑模拟气流通过冠管，发出低沉的号角声。', 'Computer models of air in the crest produce a deep, horn-like call.'],
  feat: [['crest', '管状冠', 'Tube crest', '像一支长号，用来发声和展示。', 'Like a trombone, for calling and display.']],
  m: {plan: 'biped', H: .275, R: .078, tail: .48, body: .23, neck: .16, hl: .095, hh: .52, hw: .4, head: 'duck', rise: .11, nr: .034, arm: .19, armR: .24, claw: .05, fingers: 4, crest: 'tube', leg: .56, tailSz: .45, tailSy: 1.3}, colors: ['#8d7750', '#54422a', '#dbc99c', '#5a2b1c'], pattern: 'stripes', accent: '#c4472c'});
d('edmontosaurus', {zh: '埃德蒙顿龙', en: 'Edmontosaurus', sci: 'Edmontosaurus annectens', group: 'ornithopod', ma: [72, 66], len: 12, ht: 3.4, wt: 5.5, diet: 'plant', conts: ['NA'],
  site: [51.5, -112.7, '加拿大艾伯塔省与美国西部', 'Alberta and the western USA'], year: 1917, by: 'Lawrence Lambe', mean: ['埃德蒙顿的蜥蜴', 'Edmonton lizard'],
  desc: ['大型鸭嘴龙，扁宽的喙后面是上千颗磨碎植物的牙。', 'A big duck-bill with a broad beak and more than a thousand grinding teeth behind it.'],
  fact: ['有“恐龙木乃伊”保存了皮肤纹理，头顶还有肉冠。', '“Mummy” specimens keep its skin texture and even a soft head crest.'],
  feat: [['teeth', '牙齿电池', 'Tooth batteries', '牙齿紧密叠成磨盘，磨损了就换。', 'Stacked teeth formed grinding surfaces and were replaced continually.'], ['skin', '鳞片皮肤', 'Scaly skin', '化石皮肤显示细小鳞片与成簇大鳞。', 'Fossil skin shows fine scales with clusters of larger ones.']],
  m: {plan: 'biped', H: .265, R: .074, tail: .49, body: .24, neck: .16, hl: .095, hh: .44, hw: .38, head: 'duck', rise: .085, nr: .032, arm: .18, armR: .22, claw: .05, fingers: 4, crest: 'bump', leg: .57, tailSz: .48, tailSy: 1.25}, colors: ['#7b8071', '#484d40', '#cfcab0', '#363a30'], pattern: 'bands', accent: '#a34f38'});
d('corythosaurus', {zh: '盔龙（冠龙）', en: 'Corythosaurus', sci: 'Corythosaurus casuarius', group: 'ornithopod', ma: [77, 75], len: 9, ht: 2.7, wt: 3, diet: 'plant', conts: ['NA'],
  site: [50.7, -111.4, '加拿大艾伯塔省', 'Alberta, Canada'], year: 1914, by: 'Barnum Brown', mean: ['头盔蜥蜴', 'helmet lizard'],
  desc: ['头顶像戴了一顶半圆头盔的鸭嘴龙，冠内中空。', 'A duck-bill with a hollow, half-round crest like a helmet.'],
  fact: ['一些标本1916年运往英国途中，随船在大西洋沉没。', 'Some skeletons sank in the Atlantic in 1916 on the way to England.'],
  feat: [['crest', '盔状冠', 'Helmet crest', '不同年龄和性别冠的大小不同。', 'Its size changed with age and perhaps sex.']],
  m: {plan: 'biped', H: .275, R: .08, tail: .48, body: .23, neck: .16, hl: .092, hh: .56, hw: .4, head: 'duck', rise: .11, nr: .033, arm: .19, armR: .24, claw: .05, fingers: 4, crest: 'helmet', leg: .56, tailSz: .45, tailSy: 1.3}, colors: ['#5f7f86', '#335059', '#d8d2b0', '#223a42'], pattern: 'spots', accent: '#d9822f'});
d('maiasaura', {zh: '慈母龙', en: 'Maiasaura', sci: 'Maiasaura peeblesorum', group: 'ornithopod', ma: [78, 76], len: 9, ht: 2.5, wt: 3, diet: 'plant', conts: ['NA'],
  site: [48, -112.4, '美国蒙大拿州“蛋山”', 'Egg Mountain, Montana'], year: 1979, by: 'Horner & Makela', mean: ['好妈妈蜥蜴', 'good mother lizard'],
  desc: ['蛋窝、胚胎和幼龙一起被发现，说明它们成群筑巢并照顾幼崽。', 'Nests, eggs and young found together show it nested in colonies and cared for its babies.'],
  fact: ['1985年一块慈母龙骨片随航天飞机进入太空。', 'A piece of Maiasaura bone went into space on a shuttle in 1985.'],
  feat: [['head', '眼前小冠', 'Small crest', '眼睛前方有一道短短的骨脊。', 'A short ridge in front of the eyes.']],
  m: {plan: 'biped', H: .26, R: .08, tail: .48, body: .24, neck: .15, hl: .092, hh: .52, hw: .42, head: 'duck', rise: .09, nr: .034, arm: .19, armR: .25, claw: .05, fingers: 4, crest: 'bump', leg: .57, tailSz: .5, tailSy: 1.2}, colors: ['#a47a4a', '#69482a', '#e2cb9a', '#4a3019'], pattern: 'stripes', accent: '#8b3f2a'});
d('pachycephalosaurus', {zh: '肿头龙', en: 'Pachycephalosaurus', sci: 'Pachycephalosaurus wyomingensis', group: 'pachy', ma: [68, 66], len: 4.5, ht: 1.3, wt: .45, diet: 'plant', conts: ['NA'],
  site: [45.8, -105.5, '美国蒙大拿、怀俄明', 'Montana and Wyoming, USA'], year: 1943, by: 'Brown & Schlaikjer', mean: ['厚头蜥蜴', 'thick-headed lizard'],
  desc: ['头顶隆起一个厚达25厘米的实心骨穹顶，周围一圈骨瘤。', 'A solid bone dome up to 25 cm thick on its head, fringed with knobs.'],
  fact: ['是否真的像公羊那样撞头，科学家仍有分歧。', 'Whether they head-butted like rams is still argued.'],
  feat: [['head', '骨质圆顶', 'Bone dome', '可能用于撞击对手的身体或头部。', 'May have been used to butt rivals.']],
  m: {plan: 'biped', H: .25, R: .085, tail: .48, body: .23, neck: .15, hl: .12, hh: .7, hw: .58, head: 'dome', rise: .1, nr: .042, arm: .12, armR: .22, claw: .12, fingers: 4, knobs: 1, leg: .52}, colors: ['#8e6d55', '#553d2e', '#dcc3a0', '#3b2a1f'], pattern: 'spots', bigEye: true});

/* ===== not dinosaurs: flying and swimming reptiles that lived alongside them ===== */
d('pteranodon', {zh: '无齿翼龙', en: 'Pteranodon', sci: 'Pteranodon longiceps', group: 'pterosaur', ma: [86, 84], len: 2.6, wing: 6, ht: 1.8, wt: .03, diet: 'fish', conts: ['NA'],
  site: [39, -100.9, '美国堪萨斯州（当时是内海）', 'Kansas, USA (then an inland sea)'], year: 1876, by: 'O. C. Marsh', mean: ['有翼无牙', 'winged and toothless'],
  desc: ['不是恐龙，是会飞的爬行动物。翼展约6米，翅膀是皮膜，靠一根极长的手指撑开。', 'Not a dinosaur but a flying reptile. Its 6 m wings were skin membranes stretched from one enormously long finger.'],
  fact: ['雄性体型更大、头冠更长。', 'Males were larger, with longer crests.'],
  feat: [['wing', '皮膜翅膀', 'Membrane wings', '第四根手指撑起整片翼膜。', 'The fourth finger held the whole membrane.'], ['crest', '长头冠', 'Long crest', '向后伸出，用于展示。', 'Swept backwards, for display.'], ['teeth', '无牙长喙', 'Toothless beak', '像鹈鹕一样捕鱼。', 'Caught fish much as pelicans do.']],
  m: {plan: 'ptero', R: .085, hl: .46, neck: .2, hh: .24, hw: .13, crest: 'blade'}, colors: ['#8a8478', '#5a544b', '#e3dccb', '#3d382f'], pattern: 'plain', fuzz: .45, fuzzLen: .022, accent: '#d0502f'});
d('quetzalcoatlus', {zh: '风神翼龙', en: 'Quetzalcoatlus', sci: 'Quetzalcoatlus northropi', group: 'pterosaur', ma: [68, 66], len: 6, wing: 10.5, ht: 5, wt: .22, diet: 'meat', conts: ['NA'],
  site: [29.25, -103.25, '美国得克萨斯州大弯', 'Big Bend, Texas'], year: 1975, by: 'Douglas Lawson', mean: ['羽蛇神', 'named after the feathered serpent god'],
  desc: ['不是恐龙。已知最大的飞行动物之一，站立时和长颈鹿差不多高，翼展约10米。', 'Not a dinosaur. One of the largest fliers ever, about as tall as a giraffe on the ground with wings spanning about 10 m.'],
  fact: ['它很可能像鹳一样在地面行走，啄食小动物。', 'It probably stalked the ground like a stork, picking up small animals.'],
  feat: [['wing', '10米翼展', '10 m wingspan', '和一架小型飞机差不多宽。', 'As wide as a small aeroplane.'], ['neck', '长脖子', 'Long neck', '颈椎很长，活动不太灵活。', 'Very long, rather stiff neck bones.']],
  m: {plan: 'ptero', R: .055, hl: .4, neck: .4, hh: .18, hw: .11}, colors: ['#d3cabb', '#7b6c5c', '#f0e9da', '#44372c'], pattern: 'plain', fuzz: .4, fuzzLen: .012, accent: '#b9472d'});
d('elasmosaurus', {zh: '薄片龙', en: 'Elasmosaurus', sci: 'Elasmosaurus platyurus', group: 'marine', ma: [81, 80], len: 10.5, ht: 1.5, wt: 2.2, diet: 'fish', conts: ['NA'],
  site: [38.9, -101.5, '美国堪萨斯州', 'Kansas, USA'], year: 1868, by: 'Edward D. Cope', mean: ['薄板爬行动物', 'thin-plate reptile'],
  desc: ['不是恐龙，是蛇颈龙类。脖子超过身长一半，用四个桨状鳍在海里“飞行”。', 'Not a dinosaur but a plesiosaur. Its neck was over half its length and it “flew” through water on four paddles.'],
  fact: ['科普最早复原时把头装到了尾巴尖上，成为著名笑话。', 'Its first reconstruction famously put the head on the end of the tail.'],
  feat: [['neck', '70多节颈椎', '70-plus neck bones', '比任何长颈鹿都多得多（长颈鹿只有7节）。', 'A giraffe has only seven.'], ['flipper', '四只鳍', 'Four flippers', '像翅膀一样上下划水。', 'Beaten like wings.']],
  m: {plan: 'marine', R: .068, body: .22, neck: .52, tail: .21, hl: .042, hh: .5, hw: .56, head: 'plesio', nr: .011, nj: 9, tn: 3, sz: 1.3, fl: .15, curve: .1}, colors: ['#4f6b78', '#27404c', '#dfe4dd', '#1b2e37'], pattern: 'mottle', wet: true});
d('mosasaurus', {zh: '沧龙', en: 'Mosasaurus', sci: 'Mosasaurus hoffmannii', group: 'marine', ma: [70, 66], len: 12, ht: 2, wt: 10, diet: 'meat', conts: ['EU', 'NA'],
  site: [50.85, 5.68, '荷兰马斯特里赫特', 'Maastricht, Netherlands'], year: 1822, by: 'W. D. Conybeare', mean: ['马斯河蜥蜴', 'Meuse River lizard'],
  desc: ['不是恐龙，是和蜥蜴、蛇关系很近的海洋巨兽，白垩纪末海洋里的顶级掠食者。', 'Not a dinosaur: a sea giant related to lizards and snakes, top predator of the last Cretaceous oceans.'],
  fact: ['18世纪它的头骨发现时，帮助科学家认识到“物种会灭绝”。', 'Its skull, found in the 18th century, helped persuade scientists that species can go extinct.'],
  feat: [['teeth', '两排腭牙', 'Extra teeth', '上颚里还有一排牙，猎物只能往里走。', 'A second row on the palate kept prey moving inwards.'], ['tailtip', '鱼尾鳍', 'Tail fin', '像鲨鱼一样靠尾巴推进。', 'Shark-like tail for power.']],
  m: {plan: 'marine', R: .074, body: .31, neck: .06, tail: .48, hl: .145, hh: .56, hw: .42, head: 'allo', nr: .036, nj: 2, tn: 5, sz: .82, fl: .11, hind: .72, fluke: true, kink: true}, colors: ['#3f556b', '#1f2e3f', '#dbe0da', '#141f2b'], pattern: 'bands', wet: true, tooth: 1.2});

export default S;
