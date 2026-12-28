/* Text of the 3D lab: parts, steps, exam wording. ru explains, en is the sentence to write in the exam.
   Step fields: t title, x text, e exam wording, h highlighted parts, v target values for the animation, at/d camera */
export const LAB = {
cpu: { t: "Процессор", en: "CPU", ch: 4, bg: "#6a3df0", on: "#fff", q: ["4-1", "4-2", "4-3", "4-4", "4-5", "4-7", "4-8"], sum: "Регистры, шины и fetch-execute cycle: числа едут по плате у тебя на глазах.",
  parts: {
    pc: ["Program Counter (PC)", "Хранит адрес следующей инструкции. Сразу после чтения увеличивается на 1, поэтому всегда смотрит вперёд.", "Stores the address of the next instruction to be fetched.", "Хранит адрес следующей инструкции"],
    mar: ["Memory Address Register (MAR)", "Хранит адрес ячейки, к которой CPU сейчас обращается. Соединён с address bus. Запомни по букве A: Address.", "Stores the address of the memory location that is about to be read from or written to.", "Хранит адрес ячейки, к которой сейчас обращаемся"],
    mdr: ["Memory Data Register (MDR)", "Хранит то, что лежало по этому адресу, или то, что сейчас запишем в память. Соединён с data bus. Буква D: Data.", "Stores the data or instruction that has just been read from memory, or is about to be written to memory.", "Хранит данные, которые только что пришли из памяти"],
    cir: ["Current Instruction Register (CIR)", "Держит инструкцию, пока её декодируют и выполняют. Делит её на opcode (что сделать) и operand (с чем).", "Stores the current instruction while it is being decoded and executed.", "Держит инструкцию, пока её декодируют и выполняют"],
    acc: ["Accumulator (ACC)", "Рабочий стол процессора: здесь лежит число, с которым считают, и сюда возвращается результат ALU.", "Stores the value being processed and the results of ALU calculations.", "Сюда попадает результат вычислений"],
    ix: ["Index Register (IX)", "Хранит число, которое прибавляется к адресу в indexed addressing. Удобно, чтобы идти по массиву.", "Stores a value that is added to an address in indexed addressing.", "Хранит число, которое прибавляют к адресу"],
    sr: ["Status Register", "Набор флагов, каждый по одному биту: carry, overflow, negative, zero, interrupt.", "Contains bits (flags) that are set or cleared by the result of an operation.", "Хранит флаги: carry, overflow, zero"],
    cu: ["Control Unit (CU)", "Дирижёр. Декодирует инструкции и рассылает управляющие сигналы, сам ничего не считает.", "Decodes instructions and sends control signals to coordinate the other components.", "Декодирует инструкции и рассылает сигналы"],
    alu: ["Arithmetic and Logic Unit (ALU)", "Калькулятор: складывает, вычитает, сравнивает, делает AND, OR, XOR и сдвиги.", "Performs arithmetic calculations and logical operations.", "Считает и сравнивает"],
    clock: ["System clock", "Метроном. Каждый импульс запускает следующее действие. 3 GHz это 3 миллиарда импульсов в секунду.", "Produces timing signals that synchronise the operations of the CPU.", "Задаёт ритм всем остальным"],
    cache: ["Cache", "Маленькая и очень быстрая память рядом с ядром. Держит то, что нужно часто, чтобы реже ходить в RAM.", "Stores frequently used data and instructions, so there are fewer slow fetches from RAM.", "Быстрая память для часто нужных данных"],
    ram: ["Immediate Access Store (IAS), RAM", "Программа и её данные лежат вместе, в одной памяти. Это и есть stored program concept Von Neumann.", "Stores the data and instructions that are currently in use.", "Здесь лежат и программа, и её данные"],
    bus_address: ["Address bus", "Везёт адрес из MAR в память. Только в одну сторону: память адресов не присылает.", "Carries the address of a memory location from the CPU to memory. It is unidirectional.", "Везёт адрес, и только в одну сторону"],
    bus_data: ["Data bus", "Везёт данные и инструкции между MDR и памятью, в обе стороны.", "Carries data and instructions between the processor and memory. It is bidirectional.", "Везёт данные в обе стороны"],
    bus_control: ["Control bus", "Везёт сигналы от CU: read, write, а обратно приходят, например, прерывания.", "Carries control signals between the control unit and the other components. It is bidirectional.", "Везёт сигналы read и write"]
  } },
ram: { t: "RAM: DRAM и SRAM", en: "RAM", ch: 3, bg: "#ff9a26", on: "#1a1730", q: ["3-12", "3-1", "3-13"], sum: "Почему одна память «протекает» и её надо обновлять, а другая нет.",
  parts: {
    capacitor: ["Capacitor", "Крошечная «бочка» для заряда. Полная значит 1, пустая значит 0. Беда в том, что она протекает.", "In DRAM each bit is stored as a charge in a capacitor.", "Хранит бит как заряд"],
    transistor: ["Transistor", "Кран рядом с бочкой: открывается, чтобы прочитать или записать бит.", "A transistor acts as a switch that lets the capacitor be read or changed.", "Кран, который открывает доступ к заряду"],
    refresh: ["Refresh circuit", "Много раз в секунду читает бит и записывает его заново, пока заряд не вытек.", "DRAM must be refreshed regularly, because the charge leaks away.", "Перезаписывает бит, пока заряд не вытек"],
    flipflop: ["Flip-flop", "Четыре транзистора держат друг друга в одном из двух состояний. Ничего не течёт, обновлять не надо.", "SRAM stores each bit in a flip-flop, so it does not need to be refreshed.", "Держит бит без обновления"],
    access: ["Access transistors", "Две двери к flip-flop: через них бит читают и меняют. С ними на один бит уходит шесть транзисторов.", "SRAM uses more transistors per bit, so it has a lower data density and costs more.", "Двери для чтения и записи в SRAM"],
    module: ["RAM module", "Планка памяти в компьютере. Обычно это DRAM: дёшево и много на одном чипе. SRAM ставят в cache.", "DRAM is used for main memory, SRAM is used for cache memory.", "Планка основной памяти"]
  },
  steps: [
    { t: "Бит в DRAM это заряд", x: "Capacitor заполнен, значит в нём 1. На бит уходит всего один транзистор и один конденсатор, поэтому DRAM дешёвая и вместительная.", e: "DRAM stores each bit as a charge in a capacitor, controlled by a transistor.", h: ["capacitor", "transistor"], v: { q: 1 }, at: "dram", d: .62 },
    { t: "Заряд утекает", x: "Проходят миллисекунды, и бочка пустеет. Ещё немного, и 1 станет неотличима от 0.", e: "The charge in the capacitor leaks away over time.", h: ["capacitor"], v: { q: .28 }, at: "dram", d: .55 },
    { t: "Refresh", x: "Схема читает бит и заливает заряд обратно. Пока идёт refresh, данные недоступны, и это одна из причин, почему DRAM медленнее.", e: "DRAM has to be refreshed regularly to keep its data, which makes it slower than SRAM.", h: ["refresh", "transistor"], v: { q: 1, pulse: 1 }, at: "dram", d: .62 },
    { t: "SRAM держит бит сам", x: "Две половины flip-flop подпирают друг друга: одна включена, другая выключена. Течь нечему, поэтому refresh не нужен.", e: "SRAM uses flip-flops, so it does not need to be refreshed.", h: ["flipflop"], v: { q: 1 }, at: "sram", d: .62 },
    { t: "Поменять бит", x: "Через access-транзисторы приходит новый сигнал, и flip-flop перещёлкивается в другое состояние. Это очень быстро.", e: "SRAM has a faster access time than DRAM, so it is used for cache.", h: ["flipflop", "access"], v: { q: 1, flip: 1 }, at: "sram", d: .62 },
    { t: "Выключили питание", x: "Гаснет и то, и другое. Любая RAM volatile, поэтому нужен диск или SSD.", e: "RAM is volatile: its contents are lost when the power is turned off.", h: ["module"], v: { q: 0, off: 1 } }
  ] },
hdd: { t: "Жёсткий диск", en: "Magnetic hard disk", ch: 3, bg: "#e23d28", on: "#fff", q: ["3-6", "3-1"], sum: "Диски крутятся, рука ищет дорожку, головка читает магнитное поле.",
  parts: {
    platters: ["Platters", "Диски с магнитным слоем сверху и снизу. Крошечные участки намагничены в одну или другую сторону: это биты.", "The hard disk has one or more platters coated in a magnetic material.", "Диски с магнитным слоем"],
    spindle: ["Spindle", "Ось с мотором. Крутит все диски вместе с постоянной большой скоростью, часто 5400 или 7200 оборотов в минуту.", "The platters are mounted on a spindle and spin at high speed.", "Ось, которая крутит диски"],
    head: ["Read/write heads", "Летят над поверхностью, не касаясь её. Своя головка на каждую сторону диска.", "Each surface has a read/write head that detects or changes the magnetic field.", "Читают и меняют магнитное поле"],
    arm: ["Actuator arm", "Двигает все головки сразу к нужной дорожке.", "The heads are mounted on an arm that moves across the surface of the platters.", "Несёт головки к дорожке"],
    actuator: ["Actuator", "Катушка между магнитами. Ток в катушке поворачивает руку точно на нужную дорожку.", "The arm is moved to the correct track by an actuator.", "Поворачивает руку"],
    pcb: ["Controller board", "Плата, которая переводит запросы компьютера в движения и сигналы головок обратно в биты.", "The electronic circuits control the movement of the heads and the spin of the platters.", "Электроника, которая всем управляет"]
  },
  steps: [
    { t: "Диски раскручиваются", x: "Spindle раскручивает platters. Они крутятся всё время, пока диск работает.", e: "The platters are spun at high speed by a spindle.", h: ["platters", "spindle"], v: { spin: 9, arm: -8 } },
    { t: "Дорожки и секторы", x: "Поверхность поделена на кольца (tracks), а кольца на куски (sectors). Адрес данных это дорожка плюс сектор.", e: "The surface of each platter is divided into concentric tracks and sectors.", h: ["platters"], v: { spin: .35, arm: -8, map: 1 }, at: "platters", d: .72 },
    { t: "Рука идёт к дорожке", x: "Actuator поворачивает руку, и головка встаёт над нужной дорожкой. Это ожидание и есть главная медленная часть HDD.", e: "The actuator moves the arm so that the read/write head is over the correct track.", h: ["arm", "head", "actuator"], v: { spin: .35, arm: 9.6, map: 1 } },
    { t: "Ждём свой сектор", x: "Дорожка найдена, но сектор ещё едет. Диск сам подвозит его под головку.", e: "The disk rotates until the correct sector is under the head.", h: ["head"], v: { spin: .9, arm: 9.6, map: 1, sec: 1 }, at: "platters", d: .72 },
    { t: "Чтение", x: "Под головкой проходят намагниченные участки. Поле меняет ток в головке, и из него получаются 1 и 0.", e: "The magnetic field of the surface changes the current in the head, which is read as binary data.", h: ["head"], v: { spin: .55, arm: 9.6, sec: 1, dom: 1, read: 1 }, at: "head2", d: .5 },
    { t: "Запись", x: "Ток в головке создаёт своё магнитное поле и перемагничивает участки: север вверх или юг вверх.", e: "To write data, a varying magnetic field from the head changes the polarity of spots on the surface.", h: ["head"], v: { spin: .55, arm: 9.6, sec: 1, dom: 1, write: 1 }, at: "head2", d: .5 }
  ] },
ssd: { t: "SSD, flash-память", en: "Solid-state (flash) memory", ch: 3, bg: "#35c3ee", on: "#1a1730", q: ["3-7", "3-6"], sum: "Загляни в одну ячейку: электроны попадают в ловушку и остаются там без питания.",
  parts: {
    nand: ["NAND flash chips", "Здесь лежат данные: миллиарды одинаковых ячеек.", "Data is stored in transistors that form NAND (or NOR) gates.", "Чипы, где лежат данные"],
    controller: ["Controller", "Решает, куда писать, чтобы ячейки изнашивались равномерно, и исправляет ошибки.", "The controller manages where data is stored, read and erased.", "Решает, куда записать данные"],
    array: ["Grid of cells", "Ячейки стоят сеткой. Адрес это строка и столбец, поэтому ничего не крутится и не ждёт.", "The transistors are arranged in a grid (matrix).", "Сетка из ячеек"],
    control: ["Control gate", "Верхний затвор. Напряжение на нём тянет электроны вверх или проверяет, есть ли они.", "The control gate is used to open and close the flow of current and to move charge.", "На него подают напряжение"],
    floating: ["Floating gate", "Островок, со всех сторон закрытый изолятором. Электроны попали сюда и застряли. Это и есть память.", "The floating gate traps and stores the electrical charge.", "Ловушка для электронов"],
    oxide: ["Oxide (insulator)", "Изолятор. Держит электроны внутри без питания. От частой записи изнашивается, поэтому у SSD ограниченный ресурс.", "The insulating layer keeps the charge trapped when the power is off.", "Не выпускает заряд"],
    substrate: ["Channel", "Дорожка между source и drain, по которой идёт ток при чтении.", "The current that flows between source and drain shows which bit is stored.", "Здесь течёт ток при чтении"]
  },
  steps: [
    { t: "Никаких движущихся частей", x: "Только чипы на плате. Поэтому SSD бесшумный, быстрый и не боится ударов.", e: "Solid-state memory has no moving parts.", h: ["nand", "controller"], v: { e: 0 }, at: "stick", d: .75 },
    { t: "Сетка ячеек", x: "Внутри чипа транзисторы стоят рядами и столбцами. Возьмём одну жёлтую ячейку и увеличим.", e: "Data is stored in a grid of transistors that act as NAND or NOR gates.", h: ["array"], v: { e: 0 }, at: "array", d: .5 },
    { t: "Два затвора", x: "У ячейки два затвора: control gate сверху и floating gate внутри изолятора. Электроны внизу, в канале. Пустая ячейка читается как 1.", e: "Each transistor has a control gate and a floating gate.", h: ["control", "floating"], v: { e: 0 }, at: "bigcell", d: .62 },
    { t: "Запись 0", x: "На control gate подают высокое напряжение. Электроны прорываются через тонкий изолятор и застревают в floating gate.", e: "A high voltage on the control gate moves electrons through the insulator into the floating gate, where they are trapped.", h: ["control", "floating"], v: { e: 1, volt: 20 }, at: "bigcell", d: .62 },
    { t: "Питание выключено", x: "Напряжения нет, а электроны на месте: их держит изолятор. Поэтому flash non-volatile.", e: "The charge stays trapped without power, so the memory is non-volatile.", h: ["oxide"], v: { e: 1, off: 1 }, at: "bigcell", d: .62 },
    { t: "Чтение", x: "Подают небольшое напряжение и смотрят, идёт ли ток. Заряд в floating gate мешает току: это 0. Если бы ток пошёл, была бы 1.", e: "The cell is read by testing whether current flows: trapped charge blocks it.", h: ["substrate"], v: { e: 1, volt: 5, test: 1 }, at: "bigcell", d: .62 },
    { t: "Стирание", x: "Обратное напряжение выгоняет электроны. Ток снова идёт, и ячейка читается как 1. Стирают сразу целый блок.", e: "Data is erased by removing the charge from the floating gates, one block at a time.", h: ["floating", "substrate"], v: { e: 0, volt: -20, flow: 1 }, at: "bigcell", d: .62 }
  ] },
optical: { t: "Оптический диск", en: "Optical disc reader/writer", ch: 3, bg: "#12b3a2", on: "#1a1730", q: ["3-8"], sum: "Лазер бежит по спирали и читает ямки по отражённому свету.",
  parts: {
    disc: ["Optical disc", "Прозрачный пластик, отражающий слой и одна спиральная дорожка от центра к краю.", "Data is stored in a single spiral track on the disc.", "Диск со спиральной дорожкой"],
    motor: ["Motor", "Вращает диск, пока лазер читает.", "The disc is rotated by a motor.", "Вращает диск"],
    laser: ["Laser", "Даёт тонкий ровный луч. У Blu-ray он синий: волна короче, ямки меньше, данных больше.", "A laser beam is shone onto the surface of the disc.", "Источник луча"],
    lens: ["Lens", "Собирает луч в точку на дорожке.", "A lens focuses the laser on the track.", "Собирает луч в точку"],
    prism: ["Prism", "Пропускает луч к диску, а отражённый свет поворачивает к сенсору.", "The reflected light is directed to the sensor.", "Поворачивает отражённый свет"],
    sensor: ["Light sensor", "Видит, сколько света вернулось, и превращает это в электрический сигнал.", "A sensor detects the reflected light, which is converted into binary.", "Ловит отражённый свет"],
    sled: ["Moving sled", "Едет по рельсам от центра к краю вдоль спирали.", "The laser moves along the track from the centre outwards.", "Везёт лазер вдоль радиуса"],
    zoom: ["Pits and lands", "Дорожка под увеличением. Фиолетовые участки это pits, гладкое между ними это lands.", "Data is represented by pits and lands on the surface.", "Участки, из которых складываются данные"]
  },
  steps: [
    { t: "Диск крутится", x: "Мотор вращает диск, а каретка с лазером стоит у центра.", e: "The disc is rotated by a motor.", h: ["disc", "motor"], v: { spin: 1.6, sled: 0 } },
    { t: "Луч на дорожку", x: "Лазер светит через призму, линза собирает луч в точку на спиральной дорожке.", e: "A laser beam is shone onto the track of the disc through a lens.", h: ["laser", "lens"], v: { spin: .8, beam: 1, sled: .2 }, at: "sled", d: .6 },
    { t: "Land отражает", x: "Луч попал на гладкий участок. Почти весь свет вернулся, сенсор видит яркую вспышку.", e: "Lands reflect the light back to the sensor.", h: ["zoom", "sensor"], v: { spin: .3, beam: 1, back: 1, scan: 0, sled: .3 }, at: "zoom", d: .62 },
    { t: "Pit рассеивает", x: "На pit свет рассеивается, и до сенсора доходит гораздо меньше.", e: "Pits scatter the light, so less of it is reflected.", h: ["zoom", "sensor"], v: { spin: .3, beam: 1, back: .15, scan: 1, sled: .3 }, at: "zoom", d: .62 },
    { t: "Свет становится битами", x: "Точка едет по дорожке, яркость меняется, и электроника переводит изменения в 1 и 0. Каретка медленно уходит к краю.", e: "The changes in the reflected light are detected by a sensor and converted into binary values.", h: ["sensor", "sled"], v: { spin: .8, beam: 1, back: .6, scan: 2, sled: 1 }, at: "zoom", d: .8 },
    { t: "Запись", x: "При записи луч мощнее. Он меняет поверхность и оставляет участки, которые отражают хуже, то есть делает pits.", e: "To write data, a more powerful laser changes the surface to create pits.", h: ["laser", "zoom"], v: { spin: .8, beam: 2.4, scan: 3, sled: .6 }, at: "zoom", d: .8 }
  ] },
printer: { t: "Лазерный принтер", en: "Laser printer", ch: 3, bg: "#ff86b8", on: "#1a1730", q: ["3-3"], sum: "Шесть шагов от заряженного барабана до тёплого листа.",
  parts: {
    drum: ["Photosensitive drum", "Сердце принтера. Держит заряд, а там, куда попал лазер, заряд меняется.", "The drum is given an electrical charge and holds the image of the page.", "Держит картинку страницы в виде заряда"],
    charger: ["Charge roller", "Даёт всей поверхности барабана одинаковый заряд.", "The drum is given a uniform electrical charge.", "Заряжает барабан"],
    laser: ["Laser", "Включается и выключается миллионы раз в секунду, рисуя страницу точками.", "A laser beam draws the image on the drum.", "Рисует картинку светом"],
    mirror: ["Rotating mirror", "Вращается и водит луч вдоль барабана, строка за строкой.", "A rotating mirror directs the laser across the drum.", "Водит луч вдоль барабана"],
    toner: ["Toner cartridge", "Порошок с зарядом. Липнет только к нарисованным местам.", "Oppositely charged toner is attracted to the image on the drum.", "Хранит заряженный порошок"],
    transfer: ["Transfer roller", "Даёт бумаге заряд сильнее, чем у барабана, и порошок перепрыгивает на лист.", "The paper is charged, so the toner is attracted from the drum to the paper.", "Перетягивает порошок на бумагу"],
    fuser: ["Fuser", "Два горячих валика. Плавят порошок и вдавливают его в бумагу.", "The fuser melts the toner so that it sticks to the paper.", "Плавит порошок"],
    cleaner: ["Cleaner", "Снимает остатки порошка и заряд. Барабан готов к новой странице.", "The remaining toner and charge are removed from the drum.", "Чистит барабан"],
    paper: ["Paper", "Едет под барабаном навстречу картинке.", "The paper is rolled against the drum.", "Едет под барабаном"]
  },
  steps: [
    { t: "Зарядить барабан", x: "Валик даёт барабану ровный заряд по всей поверхности.", e: "The drum is given an electrical charge.", h: ["charger", "drum"], v: { rot: 1, chg: 1, pap: 0 } },
    { t: "Нарисовать лазером", x: "Луч идёт на вращающееся зеркало, оттуда на барабан. Там, куда он попал, заряд меняется. Получилась невидимая картинка из заряда.", e: "A laser and a rotating mirror scan the image onto the drum, changing the charge where the beam hits.", h: ["laser", "mirror", "drum"], v: { rot: .5, chg: 1, beam: 1, lat: 1, pap: 0 } },
    { t: "Притянуть toner", x: "Порошок заряжен противоположно картинке и липнет только к ней. На барабане появляется видимая буква.", e: "Oppositely charged toner is attracted to the image on the drum.", h: ["toner", "drum"], v: { rot: .5, chg: .5, lat: 1, ton: 1, pap: 0 } },
    { t: "Перенести на бумагу", x: "Заряженная бумага прижимается к барабану, и toner переходит на неё.", e: "Charged paper is rolled against the drum and the toner is transferred to the paper.", h: ["transfer", "paper"], v: { rot: .8, lat: 1, ton: .35, pap: .55, ink: 1 } },
    { t: "Запечь", x: "Fuser греет и прижимает. Порошок плавится и держится навсегда, поэтому лист выходит тёплым.", e: "The paper passes through a fuser, which heats the toner so that it melts onto the paper.", h: ["fuser", "paper"], v: { rot: .8, pap: 1, ink: 1, hot: 1 } },
    { t: "Очистить барабан", x: "Остатки порошка и заряд снимаются, и всё начинается сначала.", e: "The charge and any remaining toner are removed from the drum.", h: ["cleaner", "drum"], v: { rot: 1, pap: 1.35, ink: 1 } }
  ] },
sound: { t: "Микрофон и динамик", en: "Microphone and speakers", ch: 3, bg: "#ffd02e", on: "#1a1730", q: ["3-5"], sum: "Одно и то же устройство наоборот: звук двигает катушку, катушка двигает звук.",
  parts: {
    diaphragm: ["Diaphragm (microphone)", "Тонкая мембрана. Звуковая волна толкает воздух, и мембрана дрожит вместе с ним.", "Sound waves make the diaphragm vibrate.", "Дрожит от звуковых волн"],
    m_coil: ["Coil (microphone)", "Прикреплена к мембране и двигается вместе с ней около магнита.", "The coil moves in the magnetic field and a current is induced.", "Здесь появляется ток в микрофоне"],
    m_magnet: ["Magnet (microphone)", "Стоит на месте и создаёт поле. Движение катушки в поле рождает ток.", "The magnet creates the magnetic field.", "Создаёт поле в микрофоне"],
    grille: ["Grille", "Сетка защищает мембрану, а звук проходит насквозь.", "The grille protects the diaphragm.", "Защищает мембрану"],
    cone: ["Cone (speaker)", "Большая мембрана динамика. Толкает воздух и создаёт звук.", "The cone vibrates, which creates sound waves.", "Толкает воздух"],
    s_coil: ["Voice coil (speaker)", "Ток делает из неё электромагнит, полярность меняется вместе с сигналом.", "The current in the coil creates a changing electromagnetic field.", "Становится электромагнитом"],
    s_magnet: ["Permanent magnet (speaker)", "То притягивает, то отталкивает катушку.", "The coil is attracted to and repelled by the permanent magnet.", "Притягивает и отталкивает катушку динамика"]
  },
  steps: [
    { t: "Волна толкает мембрану", x: "Звук это сжатия воздуха. Они доходят до diaphragm, и она дрожит в том же ритме.", e: "Sound waves hit the diaphragm and make it vibrate.", h: ["diaphragm"], v: { win: 1, mic: 1 }, at: "mic", d: .85 },
    { t: "Катушка двигается у магнита", x: "Катушка прикреплена к мембране, поэтому ездит вверх и вниз вокруг магнита.", e: "The coil attached to the diaphragm moves past the magnet.", h: ["m_coil", "m_magnet"], v: { win: 1, mic: 1 }, at: "mic", d: .78 },
    { t: "Появляется ток", x: "Движение в магнитном поле создаёт в катушке ток. Он повторяет форму звуковой волны: это аналоговый сигнал.", e: "This induces an electric current in the coil, which is an analogue signal.", h: ["m_coil"], v: { win: 1, mic: 1, cur: 1 } },
    { t: "Ток приходит в динамик", x: "Теперь всё наоборот. Ток течёт по voice coil и превращает её в электромагнит.", e: "An electric current passes through the coil of the speaker and creates an electromagnetic field.", h: ["s_coil"], v: { cur: 1, spk: .4 }, at: "speaker", d: .65 },
    { t: "Магнит тянет и толкает", x: "Направление тока меняется, полярность тоже. Постоянный магнит то притягивает, то отталкивает катушку.", e: "The changing field makes the coil attract and repel the permanent magnet, so it moves.", h: ["s_coil", "s_magnet"], v: { cur: 1, spk: 1 }, at: "speaker", d: .55 },
    { t: "Конус делает звук", x: "Катушка двигает cone, конус толкает воздух, и волна летит к тебе.", e: "The movement makes the cone vibrate, which produces sound waves.", h: ["cone"], v: { cur: 1, spk: 1, wout: 1 }, at: "speaker", d: .8 }
  ] },
touch: { t: "Тачскрин", en: "Touchscreen", ch: 3, bg: "#1b62f0", on: "#fff", q: ["3-9"], sum: "Слева экран, который чувствует нажим. Справа экран, который чувствует заряд пальца.",
  parts: {
    r_top: ["Flexible top layer (resistive)", "Гнётся под нажимом. Подойдёт палец, перчатка или стилус.", "The top layer bends when it is pressed.", "Гнётся под нажимом"],
    r_ito1: ["Conductive layer 1 (resistive)", "Проводящая плёнка под верхним слоем.", "There are two conductive layers with a gap between them.", "Верхняя проводящая плёнка"],
    r_dots: ["Spacer dots", "Прозрачные точки держат слои на расстоянии, пока никто не нажал.", "Spacers keep the two layers apart.", "Держат слои на расстоянии"],
    r_ito2: ["Conductive layer 2 (resistive)", "Нижняя плёнка. Когда слои касаются, замыкается цепь.", "When the layers touch, a circuit is completed.", "Нижняя проводящая плёнка"],
    c_glass: ["Glass (capacitive)", "Твёрдое стекло. Давить не надо, достаточно коснуться.", "The screen reacts to touch, not to pressure.", "Стекло, на которое не надо давить"],
    c_x: ["Electrodes, columns", "Вертикальные прозрачные электроды. Дают координату x.", "A grid of electrodes creates an electric field.", "Дают координату x"],
    c_y: ["Electrodes, rows", "Горизонтальные электроды. Дают координату y.", "The change is detected where the row and column cross.", "Дают координату y"],
    c_chip: ["Controller", "Сравнивает все пересечения и вычисляет, где палец.", "The controller calculates the coordinates of the touch.", "Вычисляет координаты"]
  },
  steps: [
    { t: "Resistive: слои не касаются", x: "Между двумя проводящими плёнками зазор. Тока нет, экран ждёт.", e: "A resistive screen has two conductive layers separated by a small gap.", h: ["r_ito1", "r_ito2", "r_dots"], v: { fr: 1.2 }, at: "resistive", d: .68 },
    { t: "Resistive: нажали", x: "Палец прогибает верхний слой, и плёнки касаются в одной точке.", e: "Pressure pushes the top layer onto the bottom layer, which completes a circuit.", h: ["r_top"], v: { fr: 0, bend: 1 }, at: "resistive", d: .68 },
    { t: "Resistive: координаты", x: "В точке касания меняется напряжение. По нему вычисляют x и y.", e: "The change in voltage is used to calculate the coordinates of the touch.", h: ["r_ito2"], v: { fr: 0, bend: 1, rxy: 1 }, at: "resistive", d: .68 },
    { t: "Capacitive: электрическое поле", x: "Сетка электродов под стеклом держит слабое электрическое поле.", e: "A capacitive screen has a grid of electrodes that stores an electrical charge.", h: ["c_x", "c_y"], v: { fc: 1.2, field: 1 }, at: "capacitive", d: .68 },
    { t: "Capacitive: коснулись", x: "Палец проводит ток и забирает часть заряда. Давить не надо, но в обычной перчатке не сработает.", e: "A finger conducts electricity, so touching the screen changes the electric field.", h: ["c_glass"], v: { fc: 0, field: 1, take: 1 }, at: "capacitive", d: .68 },
    { t: "Capacitive: координаты", x: "Контроллер видит, на каком пересечении изменился заряд. Точек может быть несколько, отсюда multi-touch.", e: "Sensors detect where the charge has changed and the controller calculates the coordinates.", h: ["c_x", "c_y", "c_chip"], v: { fc: 0, field: 1, take: 1, cxy: 1 }, at: "capacitive", d: .68 }
  ] },
printer3d: { t: "3D-принтер", en: "3D printer", ch: 3, bg: "#ff9a26", on: "#1a1730", q: ["3-4"], sum: "Модель режут на слои, а сопло кладёт их один на другой.",
  parts: {
    spool: ["Filament spool", "Катушка с пластиковой нитью, это «чернила» принтера.", "The material, such as plastic filament, is fed into the printer.", "Катушка с материалом"],
    extruder: ["Extruder", "Тянет нить и нагревает её, пока она не расплавится.", "The material is heated until it melts.", "Тянет и плавит нить"],
    nozzle: ["Nozzle", "Тонкое сопло. Через него выходит расплавленный пластик.", "The melted material is pushed through a nozzle.", "Из него выходит пластик"],
    gantry: ["Gantry", "Балка, которая поднимается после каждого слоя.", "Motors move the nozzle along the x, y and z axes.", "Поднимает сопло после слоя"],
    bed: ["Print bed", "Стол, на котором растёт деталь.", "The object is built from the bottom up on the print bed.", "Стол для детали"],
    object: ["Printed object", "Растёт снизу вверх, слой за слоем.", "The object is built up layer by layer.", "Растёт слой за слоем"]
  },
  steps: [
    { t: "Цифровая модель", x: "Сначала предмет рисуют на компьютере в CAD-программе.", e: "A 3D model of the object is created using CAD software.", h: ["object"], v: { ghost: 1, grow: 0 }, at: "object", d: .75 },
    { t: "Нарезка на слои", x: "Программа режет модель на тонкие горизонтальные слои. Принтер будет идти по ним, как по инструкции.", e: "The software splits the model into thin layers.", h: ["object"], v: { ghost: 1, slice: 1, grow: 0 }, at: "object", d: .75 },
    { t: "Нагрев", x: "Нить с катушки попадает в extruder и плавится, из сопла выходит тонкая струйка.", e: "The filament is heated and pushed through the nozzle.", h: ["spool", "extruder", "nozzle"], v: { grow: .06, hot: 1 } },
    { t: "Слой за слоем", x: "Сопло обводит слой, потом балка чуть поднимается, и ложится следующий.", e: "The printer builds the object layer by layer, from the bottom up.", h: ["nozzle", "gantry"], v: { grow: .72, hot: 1 } },
    { t: "Застывает", x: "Каждый слой остывает и склеивается с предыдущим. Деталь готова.", e: "Each layer hardens and fuses to the layer below.", h: ["object"], v: { grow: 1 }, at: "object", d: .8 }
  ] },
vr: { t: "VR-шлем", en: "Virtual reality headset", ch: 3, bg: "#0a7f4f", on: "#fff", q: ["3-10"], sum: "Две чуть разные картинки, две линзы и датчики, которые следят за головой.",
  parts: {
    screen: ["Screen", "Показывает две картинки рядом, по одной для каждого глаза.", "Two images are displayed, one for each eye.", "Показывает две картинки"],
    lenses: ["Lenses", "Фокусируют близкий экран, и мозгу кажется, что сцена далеко и вокруг тебя.", "Lenses focus the images and make them appear three-dimensional.", "Фокусируют картинку для глаз"],
    gyro: ["Gyroscope and accelerometer", "Чувствуют поворот и ускорение головы много раз в секунду.", "Sensors detect the movement of the user's head.", "Чувствует поворот головы"],
    audio: ["Speakers", "Дают направленный звук: шум слева слышно слева.", "Speakers give directional sound.", "Дают звук с нужной стороны"],
    eyes: ["Eyes", "Каждый глаз видит свою картинку. Разницу между ними мозг читает как глубину.", "The brain combines the two images and sees depth.", "Каждый видит свою картинку"],
    strap: ["Strap", "Держит шлем, чтобы картинка двигалась точно вместе с головой.", "The headset is fixed to the head.", "Держит шлем на голове"]
  },
  steps: [
    { t: "Две картинки", x: "Экран показывает одну сцену с двух точек, как видят её левый и правый глаз. Сравни положение куба.", e: "The headset displays two slightly different images, one for each eye.", h: ["screen"], v: { par: 1 }, at: "screen", d: .62 },
    { t: "Линзы", x: "Линзы преломляют свет, и экран в нескольких сантиметрах от глаз выглядит далёким.", e: "Lenses between the screen and the eyes focus the images.", h: ["lenses"], v: { par: 1, rays: 1 } },
    { t: "Мозг видит глубину", x: "Мозг складывает две картинки в одну. Разницу между ними он понимает как расстояние.", e: "The brain combines the images, so the scene appears three-dimensional.", h: ["eyes"], v: { par: 1, rays: 1 } },
    { t: "Датчики следят за головой", x: "Повернул голову, и датчики сразу передали движение. Картинка сдвигается в другую сторону.", e: "Sensors detect head movement and the image is updated to match it.", h: ["gyro", "screen"], v: { par: 1, turn: 1 } },
    { t: "Звук вокруг", x: "Динамики играют чуть по-разному, и мозг понимает, откуда пришёл звук.", e: "Speakers produce directional sound, so the user feels surrounded by the scene.", h: ["audio"], v: { par: 1, snd: 1 } }
  ] }
};
export const ORDER = ["cpu", "ram", "hdd", "ssd", "optical", "printer", "sound", "touch", "printer3d", "vr"];
