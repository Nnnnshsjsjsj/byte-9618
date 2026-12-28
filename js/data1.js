/* Question bank, chapters 1-4.
   q(subtopic, stem, parts, hint)   part = [prompt, marks, points]
   point = "mark scheme text ~~ regex & regex"  every group must match for the quick check
   "== value" marks an exact final answer: finding it earns the whole part. */
const BANK = {};
const q = (sub, stem, parts, hint) => ({ sub, stem, parts, hint });

BANK[1] = [
q("1.1", "A student saves work on a USB stick. The packaging uses decimal prefixes and the operating system uses binary prefixes.", [
  ["State the difference between a kibibyte and a kilobyte.", 1, ["A kibibyte is 1024 bytes and a kilobyte is 1000 bytes ~~ 1024 & 1000"]],
  ["Calculate the number of bytes in 3 mebibytes. Show your working.", 2, ["Working: 3 × 1024 × 1024 ~~ 1024.*1024|2\\^20", "== 3145728"]]
], "Приставки с «bi» (kibi, mebi, gibi) считаются степенями 1024, а не 1000."),

q("1.1", "Number bases are used throughout computer science.", [
  ["Convert the denary number 187 into 8-bit binary.", 1, ["== 10111011"]],
  ["Convert the denary number 187 into hexadecimal.", 1, ["== BB"]],
  ["Convert the hexadecimal number 3FA into denary. Show your working.", 2, ["Working: 3 × 256 + 15 × 16 + 10 ~~ 256|768", "== 1018"]]
], "Для hex разбей двоичное число на группы по 4 бита. Веса в hex: 256, 16, 1."),

q("1.1", "A computer stores signed integers in 8 bits.", [
  ["Represent the denary number −77 in 8-bit two's complement. Show your working.", 2, ["Working: +77 is 0100 1101, then invert the bits and add 1 (or uses −128 + 51) ~~ 01001101|0100 1101|invert|flip|-128", "== 10110011"]],
  ["Represent the denary number −77 in 8-bit one's complement.", 1, ["== 10110010"]],
  ["State the range of integers that 8-bit two's complement can represent.", 1, ["−128 to +127 ~~ 128 & 127"]]
], "Сначала запиши +77. One's complement: только инвертируй. Two's complement: инвертируй и прибавь 1."),

q("1.1", "Two 8-bit binary integers are added:\n```\n  0110 1101\n+ 0101 1010\n```", [
  ["Perform the binary addition, treating both numbers as unsigned. Show your working.", 2, ["Working: carries shown correctly ~~ carr|109.*90", "== 11000111"]],
  ["Both numbers are now treated as two's complement integers. Explain why the result is incorrect.", 2, ["The true answer (199) is larger than the maximum positive value, +127 ~~ 127|too (large|big)|out ?(of|side).*range|exceed|larger|greater", "So overflow has occurred ~~ overflow", "The most significant bit has become 1, so two positive numbers give a negative result ~~ negative|sign bit|msb|most significant"]]
], "Посмотри на самый левый бит ответа. Что он значит в two's complement?"),

q("1.1", "A processor subtracts by adding the two's complement of the second number.", [
  ["Use two's complement to calculate 0101 0010 − 0001 1101 in 8 bits. Show your working.", 3, ["Inverts 0001 1101 to get 1110 0010 ~~ 11100010|1110 0010|invert|flip", "Adds 1 to get 1110 0011 ~~ 11100011|1110 0011", "== 00110101"]],
  ["Explain what happens to the carry out of the most significant bit in this calculation.", 1, ["It is ignored / discarded because only 8 bits are stored ~~ ignor|discard|lost|drop|not stored"]]
], "Проверь себя в denary: 82 − 29."),

q("1.1", "Binary Coded Decimal (BCD) is an alternative way of storing numbers.", [
  ["Write the denary number 479 in BCD.", 1, ["== 010001111001"]],
  ["Identify one application where BCD is used and explain why it is suitable.", 2, ["Application: digital display, e.g. calculator, clock, meter // financial calculations ~~ display|calculator|clock|watch|meter|financ|currency|money|bank", "Each denary digit is stored separately, so it converts easily to a displayed digit ~~ (each|every|single|individual).*digit|eas(y|ily|ier).*convert|convert.*eas", "No rounding error because decimal fractions are stored exactly ~~ round|exact|accura|precis"]],
  ["Explain why 1010 is not a valid BCD digit.", 1, ["It represents 10, and a single BCD digit can only be 0 to 9 ~~ 10|ten|0.*9|nine"]]
], "Каждая цифра denary получает свои 4 бита."),

q("1.1", "Programmers often read hexadecimal instead of binary.", [
  ["Give two uses of hexadecimal in computing.", 2, ["MAC addresses ~~ mac", "Colour codes, e.g. in HTML ~~ colou?r|html|css|rgb", "Memory addresses / memory dumps ~~ memory", "IPv6 addresses ~~ ipv6", "Assembly language / machine code ~~ assembl|machine code", "Error codes ~~ error"]],
  ["Explain why a programmer might prefer hexadecimal to binary.", 2, ["Fewer digits represent the same value ~~ short|fewer|less.*(digit|space)|compact", "Easier to read, remember or copy without mistakes ~~ (easier|easy|simpl).*(read|understand|remember|copy|write|type)|readab|mistake|error", "Easy to convert, because one hex digit represents exactly four bits ~~ (four|4).*bit|nibble|conver"]]
], "Сколько бит в одной цифре hex?"),

q("1.1", "A messaging app must display text in many languages.", [
  ["Describe what is meant by a character set.", 2, ["All the characters / symbols that a computer can represent ~~ (all|set|list|collection).*(character|symbol)", "Each character has a unique binary value / code ~~ unique|(binary|numeric|number|own).*(code|value|number)|code"]],
  ["Explain why the app uses Unicode rather than ASCII.", 3, ["ASCII uses only 7 bits, so 128 characters (8 bits / 256 for extended ASCII) ~~ 7|128|256|limited|8", "Unicode uses more bits per character (up to 32) ~~ 16|32|more bits|up to 4", "So Unicode can represent many more characters ~~ more characters|many.*character|larger|wider", "Unicode covers many languages, scripts and emoji ~~ language|script|alphabet|emoji"]],
  ["State one drawback of using Unicode instead of ASCII.", 1, ["Text can take more storage space / longer to transmit ~~ storage|space|memory|file size|larger|bigger|transmi"]]
], "Сравни число бит на символ и что из этого следует."),

q("1.2", "A digital photograph is stored as a bitmap image.", [
  ["Define the terms pixel, image resolution and colour depth.", 3, ["Pixel: the smallest addressable element of an image, one single colour ~~ small|single colou?r|one colou?r|picture element", "Image resolution: number of pixels wide by number of pixels high ~~ (width|wide|number|total|amount).*(pixel|height|high)", "Colour depth: number of bits used to represent the colour of each pixel ~~ bits.*(pixel|colou?r)|(pixel|colou?r).*bits"]],
  ["Identify two items of data stored in the file header of a bitmap.", 2, ["File type / confirmation that it is a bitmap ~~ type|format|bmp", "File size ~~ file size|size of", "Image resolution / dimensions ~~ resolution|dimension|width|height", "Colour depth ~~ colou?r depth|bit depth|bits per", "Type of compression used ~~ compress"]]
], "Три определения = три разных вещи: точка, их количество, биты на каждую."),

q("1.2", "A bitmap image is 1024 pixels wide and 768 pixels high. It has a colour depth of 24 bits.", [
  ["Calculate the file size of the image in mebibytes, ignoring the header. Show your working.", 3, ["Number of pixels × colour depth: 1024 × 768 × 24 ~~ 1024.*768|786432|18874368", "Divides by 8 to give bytes, 2 359 296 ~~ /\\s*8|÷\\s*8|2359296|\\* ?3|× ?3", "== 2.25"]],
  ["Explain why the actual file is slightly larger than this.", 1, ["The file also contains a header / metadata ~~ header|metadata"]]
], "Пиксели × биты, потом ÷ 8, потом ÷ 1024 два раза."),

q("1.2", "A graphic designer reduces an image from 256 colours to 16 colours.", [
  ["State the colour depth needed for 16 colours.", 1, ["4 bits ~~ 4|four"]],
  ["Describe two effects on the image of reducing the number of colours.", 2, ["File size decreases because fewer bits are stored per pixel ~~ (file|size|storage|space).*(small|less|reduc|decreas|half|fewer)|small.*(file|size)|(less|reduc|decreas).*(size|storage|space)", "Image quality falls: colours are less accurate, banding or loss of detail ~~ quality|realis|accura|detail|banding|shade"]]
], "2 в какой степени даёт 16?"),

q("1.2", "A company stores its logo as a vector graphic.", [
  ["Describe what is meant by a drawing object, a property and a drawing list.", 3, ["Drawing object: a component / shape defined by geometry, formula or command ~~ shape|component|geometr|line|circle|formula", "Property: data about an object that defines its appearance, e.g. colour, thickness, position ~~ colou?r|thick|size|position|appearance|fill|attribute", "Drawing list: the list / order of all the drawing objects that make up the image ~~ (list|set|sequence|order|all|store).*(object|shape|command)"]],
  ["Justify the use of a vector graphic instead of a bitmap for the logo.", 3, ["It can be enlarged without pixelation / loss of quality ~~ (scal|enlarg|resiz|zoom|bigger).*|pixelat", "Because the shapes are recalculated from their properties ~~ recalculat|redraw|formula|mathemat|equation", "Smaller file size for simple shapes ~~ (small|less).*(file|size|storage|space)", "Individual objects can be edited separately ~~ edit|individual|separate"]]
], "Что будет, если лого растянуть на билборд?"),

q("1.2", "A musician records a song on a laptop.", [
  ["Explain how an analogue sound wave is converted into digital data.", 3, ["The amplitude of the wave is measured ~~ amplitude|height|volume|measur", "At regular / set time intervals ~~ interval|regular|per second|every", "Each measurement is rounded / given a binary value that is stored in sequence ~~ binary|digital value|stor", "This is done by an analogue-to-digital converter ~~ adc|converter"]],
  ["Explain the effect of increasing the sampling rate on the recording.", 2, ["The digital sound is closer to the original wave / more accurate ~~ accura|closer|quality|original|better|precis", "The file size increases because more samples are stored ~~ (file|size|storage|space).*(increas|larg|big|more)|(larg|big|increas|more).*(file|size|storage|space)"]],
  ["Define the term sampling resolution.", 1, ["The number of bits used to store each sample ~~ bits.*(sample|amplitude)|(sample|amplitude).*bits"]]
], "Rate отвечает за «как часто», resolution за «сколько бит»."),

q("1.2", "A one-minute mono sound clip is sampled 44 100 times per second with a sampling resolution of 16 bits.", [
  ["Calculate the file size in megabytes. Show your working.", 3, ["Sampling rate × resolution × seconds: 44 100 × 16 × 60 ~~ 44 ?100.*(16|60)|42336000", "Divides by 8 to give 5 292 000 bytes ~~ /\\s*8|÷\\s*8|5 ?292 ?000", "== 5.292", "== 5.29"]],
  ["State the effect on the file size of recording in stereo instead of mono.", 1, ["It doubles, because there are two channels ~~ doubl|twice|two|2"]]
], "Мегабайт это 1 000 000 байт, не 1 048 576."),

q("1.3", "Files are often compressed before they are sent.", [
  ["Describe the difference between lossy and lossless compression.", 2, ["Lossy permanently removes data, so the original cannot be restored ~~ los(sy|s).*(permanent|remov|delet|discard|cannot|can't|not)", "Lossless keeps all the data, so the original can be reconstructed exactly ~~ lossless.*(no |all|exact|original|reconstruct|restor|without|recover)"]],
  ["Identify the type of compression that should be used for a program's source code. Justify your answer.", 2, ["Lossless ~~ lossless", "Every character matters: if any data is lost the program will not work / its meaning changes ~~ work|run|error|meaning|every|all|corrupt|chang|incorrect"]],
  ["Give one reason why compressing a file before emailing it is useful.", 1, ["Faster to upload / download, less bandwidth // fits under the attachment size limit ~~ fast|quick|less time|bandwidth|limit|size|storage"]]
], "Можно ли вернуть файл к точному оригиналу?"),

q("1.3", "One row of a bitmap contains these pixels:\n```\nW W W W W W B B B W W W W W W W R R\n```", [
  ["Show how this row is compressed using run-length encoding (RLE).", 2, ["Stores each colour with the number of times it repeats in a run ~~ 6 ?w|w ?6|repeat|count", "Correct result: 6W 3B 7W 2R ~~ (6 ?w|w ?6).*(3 ?b|b ?3).*(7 ?w|w ?7).*(2 ?r|r ?2)"]],
  ["Explain why RLE can increase the size of some bitmap images.", 2, ["If there are few runs of identical adjacent pixels ~~ (few|no|not|without|little).*(repeat|run|same|identical|consecutive|adjacent)|(different|chang|vary|unique)", "A count is stored with every colour, so more data is stored than before ~~ (count|number|frequency|extra|both|additional|more data|two)"]]
], "Подумай про фото, где каждый соседний пиксель чуть отличается."),

q("1.3", "A streaming service uses lossy compression for its music and album covers.", [
  ["Describe how lossy compression can reduce the size of a sound file.", 2, ["Removes sounds that humans cannot hear, e.g. very high frequencies ~~ (hear|audible|frequen|percept)", "Removes quiet sounds masked by louder ones ~~ mask|quiet|loud", "Reduces the sampling rate or sampling resolution ~~ sampling|sample|bit rate|resolution"]],
  ["Describe how lossy compression can reduce the size of a bitmap image.", 2, ["Reduces the colour depth ~~ colou?r depth|(fewer|number of|less) colou?rs|bit depth", "Reduces the image resolution / number of pixels ~~ resolution|number of pixels|fewer pixels|dimension", "Combines areas of similar colour into one colour ~~ similar"]]
], "Что можно выбросить так, чтобы человек почти не заметил?")
];

BANK[2] = [
q("2.1", "A college has a Local Area Network (LAN) and is connected to a Wide Area Network (WAN).", [
  ["Describe two differences between a LAN and a WAN.", 2, ["A LAN covers a small geographical area, a WAN covers a large one ~~ (small|building|site|local).*(large|wide|countr|cit)|(large|wide).*(small|building|site)", "A LAN usually uses infrastructure owned by the organisation, a WAN uses third-party infrastructure ~~ own|third|compan|private|infrastructure|leased", "A LAN usually has higher data transfer rates ~~ fast|speed|slow|rate|bandwidth", "A LAN has fewer errors / is easier to secure ~~ secur|error"]],
  ["Give two benefits to the college of networking its computers.", 2, ["Files / data can be shared ~~ (shar|access).*(file|data|resource)|(file|data).*shar", "Hardware such as printers can be shared ~~ printer|hardware|peripheral|device", "Central back-up ~~ back-?up", "Central control of security, accounts or software updates ~~ central|manage|install|updat|account", "Users can communicate ~~ communicat|messag|email"]]
], "Для «difference» назови обе стороны, иначе балл не дадут."),

q("2.1", "A business is choosing between a client-server model and a peer-to-peer model.", [
  ["Describe the roles of the computers in a client-server network.", 3, ["The server provides / stores resources, files or services ~~ server.*(stor|provid|manag|host|control|process)", "The client sends a request to the server ~~ client.*(request|ask|send|access)", "The server processes the request and sends back a response ~~ (respon|repl|return|send).*|process"]],
  ["Explain two reasons why a business with 200 employees would choose client-server rather than peer-to-peer.", 4, ["Central security: accounts and access rights are set on the server ~~ secur|access right|permission|login|password", "so data is better protected from unauthorised access ~~ unauthor|protect|safe", "Central back-up of files on the server ~~ back-?up", "so data can be recovered if a computer fails ~~ recover|los(e|t|s)|fail", "Easier to manage / update many computers from one place ~~ manag|updat|maintain|install|central", "Performance does not depend on users' own computers ~~ perform|slow|speed"]]
], "«Explain two reasons» на 4 балла: причина + следствие, дважды."),

q("2.1", "A hotel uses thin clients at reception. A design studio uses thick clients.", [
  ["Describe two differences between a thin client and a thick client.", 2, ["A thin client relies on the server for processing, a thick client does its own processing ~~ process", "A thin client has little or no local storage, a thick client stores data / software locally ~~ stor|software|install", "A thin client needs a constant connection, a thick client can work offline ~~ offline|connect|network|without"]],
  ["Give one reason why the design studio uses thick clients.", 1, ["Graphics software needs a lot of local processing power // does not depend on the server / network speed ~~ process|power|graphic|local|depend|network|server|latenc"]]
], "Где выполняется обработка?"),

q("2.1", "The topology of a LAN describes how its devices are connected.", [
  ["Describe how a packet is transmitted between two computers in a star topology.", 3, ["Every computer is connected to a central switch / hub / server ~~ central|switch|hub", "The sender transmits the packet, with the receiver's address, to the central device ~~ address|send.*(switch|hub|central)|to the (switch|hub|central)", "The switch checks the destination address ~~ (check|read|look|exam).*(address|destination)|destination", "and forwards the packet only to the intended recipient ~~ only|forward|intended|correct|recipient|direct"]],
  ["Explain one benefit and one drawback of a mesh topology compared with a bus topology.", 4, ["Benefit: there are multiple routes between devices ~~ (multiple|many|several|other|another|alternat|different).*(route|path|connection)", "so if one link fails, data can still be sent // fewer collisions ~~ fail|break|collision|still", "Drawback: more cabling / connections are needed ~~ cabl|wire|more connection|link", "so it is more expensive / harder to set up ~~ expens|cost|difficult|hard|complex"]]
], "У star есть центральное устройство. Что оно делает с адресом?"),

q("2.1", "A start-up stores its files using cloud computing.", [
  ["Describe the difference between a public cloud and a private cloud.", 2, ["Public cloud: services offered by a third party to anyone / many customers over the internet ~~ public.*(third|anyone|any|many|provider|everyone|compan|shared|open)", "Private cloud: services used only by one organisation, on a dedicated or internal system ~~ private.*(one|single|only|organi|dedicated|internal|within|specific)"]],
  ["Give two benefits and one drawback to the start-up of storing files in a public cloud.", 3, ["Benefit: files can be accessed from anywhere, on any device ~~ anywhere|any ?where|any (location|device|place)|remote", "Benefit: no need to buy / maintain storage hardware ~~ hardware|maint|buy|cost|server", "Benefit: storage can be increased easily ~~ scal|increase|more storage|expand", "Benefit: the provider does the back-ups ~~ back-?up", "Drawback: needs an internet connection ~~ internet|connection|offline", "Drawback: less control over security / privacy of the data ~~ secur|priva|control|hack|breach"]]
], "Кто владеет серверами и кто ими пользуется?"),

q("2.1", "An internet provider can connect a town with copper cable, fibre-optic cable or a wireless link.", [
  ["Explain two advantages of fibre-optic cable compared with copper cable.", 4, ["Higher bandwidth / transmission rate ~~ bandwidth|fast|speed|rate", "so more data can be sent per second ~~ more data|per second|large", "Less signal loss over distance ~~ attenuat|distance|signal|degrad|weak", "so fewer repeaters are needed ~~ repeater|boost|further|longer", "Not affected by electromagnetic interference ~~ interferen|electromagnet", "Harder to tap, so more secure ~~ secur|tap|hack|intercept"]],
  ["State one situation where a satellite link is more suitable than a cable.", 1, ["Remote / isolated areas where laying cable is difficult or too expensive, e.g. ships, islands, mountains ~~ remote|rural|ship|island|mountain|isolat|desert|ocean|sea|aeroplane|plane|difficult"]],
  ["Give one drawback of satellite communication.", 1, ["High latency / affected by weather / expensive to set up ~~ latenc|delay|weather|rain|expens|cost|slow"]]
], "Преимущество + почему это важно."),

q("2.1", "Several hardware devices support a LAN.", [
  ["State the purpose of each device:\n(i) switch\n(ii) Wireless Access Point (WAP)\n(iii) repeater\n(iv) bridge", 4, ["Switch: sends data only to the intended device on the network ~~ switch.*(only|intended|correct|specific|destination|connect)", "WAP: allows wireless devices to connect to a wired network ~~ (wap|access point|wireless|wi-?fi).*(connect|join|access)", "Repeater: restores / regenerates a signal so it can travel further ~~ repeater.*(boost|regenerat|restor|amplif|strength|further|distance|longer)", "Bridge: connects two LANs / segments that use the same protocol ~~ bridge.*(connect|join|link)"]],
  ["Describe the role of a Network Interface Card (NIC).", 2, ["Allows a device to connect to the network ~~ connect|interface|attach", "Provides the device's unique MAC address ~~ mac", "Converts data into a form that can be transmitted on the network ~~ convert|signal|transmi|form"]]
], "Начинай каждую строку с названия устройства."),

q("2.1", "A router connects a home network to the internet.", [
  ["Describe the functions of a router.", 4, ["Receives packets from devices or networks ~~ receiv|packet", "Reads the destination IP address of each packet ~~ (destination|ip) ?.*address|ip", "Finds the best / most efficient route using a routing table ~~ (best|effici|short|optimal|fast).*(route|path)|routing table", "Forwards the packet towards its destination ~~ forward|send|direct|pass", "Assigns private IP addresses to devices on the LAN ~~ assign|alloca|dhcp|private", "Connects two networks that use different protocols (acts as a gateway) ~~ gateway|protocol|(two|different|between).*network"]]
], "Адрес, маршрут, пересылка. Что ещё домашний роутер раздаёт устройствам?"),

q("2.1", "Devices on an Ethernet network share a transmission medium.", [
  ["Explain how Carrier Sense Multiple Access / Collision Detection (CSMA/CD) is used when a device sends data.", 5, ["The device listens to / monitors the channel ~~ listen|monitor|check|sens", "If the channel is idle, it transmits ~~ (idle|free|clear|not (busy|in use)|no (data|traffic|activity)).*|empty", "If the channel is busy, it waits ~~ busy|wait|in use", "While transmitting, it checks for a collision ~~ collision|collid", "If there is a collision, it stops and sends a jamming signal ~~ jam|stop|abort|cease", "It waits a random time ~~ random", "then tries to transmit again ~~ again|re-?(transmit|send|try|sen)"]]
], "Шаги: слушай, передавай, обнаружь, остановись, подожди, повтори."),

q("2.1", "A sports website offers live matches and recordings of past matches as bit streams.", [
  ["Describe the difference between real-time and on-demand bit streaming.", 2, ["Real-time: the event is streamed live as it happens ~~ (real|live).*(live|happen|captur|current|as it|event)", "On-demand: the video is already recorded and stored on a server, so the user chooses when to watch ~~ demand.*(stor|record|server|when|any ?time|exist)", "On-demand can be paused / rewound, real-time cannot ~~ paus|rewind|rewound|fast-?forward"]],
  ["Explain how a buffer is used when a user watches a video stream.", 3, ["Data is downloaded into the buffer before it is played ~~ buffer.*(stor|fill|download|hold|load)|(stor|fill|download|hold|load).*buffer", "The video plays from the buffer while more data arrives ~~ (play|watch|read|taken).*(buffer|while)|while", "This prevents pauses if the connection speed drops ~~ paus|smooth|interrupt|lag|freez|drop|slow|without stop"]],
  ["Explain why the broadband speed must be higher than the bit rate of the video.", 2, ["Otherwise data is used faster than it is received ~~ (faster|quicker|slower|not enough|less).*", "so the buffer empties and the video pauses ~~ paus|buffer|empt|stop|lag|freez"]]
], "Live против сохранённого на сервере."),

q("2.1", "The terms internet and World Wide Web (WWW) are often confused.", [
  ["Explain the difference between the internet and the World Wide Web.", 2, ["The internet is the global network of interconnected networks / infrastructure ~~ internet.*(network|infrastructure|hardware|global|connect)", "The WWW is a collection of web pages / resources accessed over the internet ~~ (www|web).*(page|site|content|resource|document|collection)"]],
  ["Describe the hardware that supports the internet by explaining the purpose of:\n(i) a modem\n(ii) the Public Switched Telephone Network (PSTN)\n(iii) a dedicated line", 3, ["Modem: converts digital signals to analogue and back ~~ modem.*(convert|digital|analog)", "PSTN: the telephone network used to carry data between places ~~ (pstn|telephone|phone).*(network|line|carr|transmi|data|call)", "Dedicated line: a permanent private connection leased by one organisation ~~ dedicated.*(permanent|private|leas|one|single|always|only|not shared)"]]
], "Одно это железо и сети, другое это контент."),

q("2.1", "Every device on the internet needs an IP address.", [
  ["Explain why 192.168.260.4 is not a valid IPv4 address.", 1, ["Each group must be between 0 and 255, and 260 is too large ~~ 255|256|260|8 bits"]],
  ["Describe two differences between the format of an IPv4 address and an IPv6 address.", 2, ["IPv4 has 32 bits, IPv6 has 128 bits ~~ 32 & 128", "IPv4 has 4 groups, IPv6 has 8 groups ~~ (4|four).*(8|eight)", "IPv4 uses full stops, IPv6 uses colons ~~ (dot|stop|period|\\.).*colon", "IPv4 is written in denary, IPv6 in hexadecimal ~~ (denary|decimal).*hex"]],
  ["Give the reason why IPv6 was introduced.", 1, ["There were not enough unique IPv4 addresses for all devices ~~ (run|ran|running) out|not enough|more (address|device|unique)|insufficient|limited"]]
], "Одна группа IPv4 хранится в 8 битах."),

q("2.1", "A large company divides its network into subnetworks.", [
  ["Explain the benefits of subnetting to the company.", 3, ["Reduces network traffic / congestion because data stays inside a subnet ~~ traffic|congest|collision", "Improves security: sensitive devices can be isolated from others ~~ secur|isolat|separate|access", "Easier to manage, maintain or extend the network ~~ manag|maint|extend|fault|organi|easier", "Uses the range of IP addresses more efficiently ~~ ip address|range|effici"]],
  ["State the two parts of an IP address in a subnetted network and what each identifies.", 2, ["Network / subnet ID: identifies the subnetwork ~~ (network|subnet)", "Host ID: identifies the device in that subnetwork ~~ host|device"]]
], "Представь один огромный класс против нескольких маленьких."),

q("2.1", "A laptop on a home network has a private IP address. The router has a public IP address.", [
  ["Describe the differences between a public and a private IP address.", 3, ["A public address can be reached across the internet, a private one only inside the LAN ~~ (internet|outside|global).*|only.*(lan|within|inside|local)", "A public address is unique on the whole internet, a private one is unique only in its own network ~~ unique|repeat|reus", "A public address is assigned by the ISP, a private one by the router ~~ isp|provider|router", "A private address is more secure because it is not visible from the internet ~~ secur|visible|hidden"]],
  ["Describe the difference between a static and a dynamic IP address.", 2, ["A static address does not change ~~ static.*(not change|n't change|never|same|fixed|permanent|constant)", "A dynamic address can change each time the device connects ~~ dynamic.*(chang|new|different|each|every|temporar)"]],
  ["Give one reason why a web server needs a static IP address.", 1, ["So users / DNS can always find it at the same address ~~ find|same|access|dns|locat|always|chang"]]
], "Видно ли адрес из интернета? Меняется ли он?"),

q("2.1", "A student types a Uniform Resource Locator (URL) into a web browser.", [
  ["Explain how the Domain Name Service (DNS) is used to find and display the web page.", 5, ["The browser sends the URL / domain name to a DNS server ~~ (send|request|ask|look|pass).*dns|dns.*(request|receiv)", "The DNS server searches its database for the domain name ~~ (search|look|find|database|table|list|match|check)", "and returns the matching IP address to the browser ~~ (return|send|respon|give|get).*ip|ip.*(return|sent|back)", "If it is not found, the request is passed to another DNS server ~~ another|other dns|higher|next|not found|root", "The browser sends a request to the web server at that IP address ~~ (request|connect|contact).*(web ?server|server|ip)", "The web server returns the page and the browser renders the HTML ~~ html|render|display"]],
  ["Identify the domain name in the URL https://library.example.org/books/index.html", 1, ["library.example.org // example.org ~~ example\\.org"]]
], "Имя → IP → запрос к серверу → страница.")
];

BANK[3] = [
q("3.1", "A tablet computer has primary memory and secondary storage.", [
  ["Describe two differences between primary memory and secondary storage.", 2, ["Primary memory is accessed directly by the CPU, secondary storage is not ~~ direct|cpu|processor", "Primary memory has faster access times ~~ fast|slow|speed|quick", "RAM is volatile, secondary storage is non-volatile ~~ volatile|power|permanent", "Secondary storage usually has a larger capacity ~~ capacit|larger|more (data|stor)|cheap"]],
  ["Explain why the tablet needs secondary storage.", 2, ["To keep the operating system, applications and files ~~ operating|software|application|file|program|data", "when the power is turned off // because RAM is volatile / too small ~~ power|off|volatile|permanent|long"]]
], "Кто может читать её напрямую?"),

q("3.1", "A microwave oven contains an embedded system.", [
  ["Describe what is meant by an embedded system.", 2, ["A microprocessor / computer system built into a larger device ~~ (built|part|inside|within|integrat|larger|embedded in)", "that performs a specific / dedicated function ~~ specific|dedicated|one|single|particular|limited"]],
  ["Give two benefits and one drawback of using an embedded system in the oven.", 3, ["Benefit: small / fits inside the device ~~ small|size|compact|fit", "Benefit: low power consumption ~~ power|energy", "Benefit: cheap to mass produce ~~ cheap|cost|mass|inexpens", "Benefit: reliable / fast because it does one task ~~ reliab|fast|effici|quick", "Drawback: difficult to update or change its function ~~ updat|upgrad|chang|program", "Drawback: hard to repair, usually thrown away ~~ repair|fix|throw|replac|waste"]]
], "Не компьютер целиком, а компьютер внутри чего-то."),

q("3.1", "An office uses a laser printer.", [
  ["Describe the principal operation of a laser printer.", 5, ["The drum is given an electrical charge ~~ drum.*charg|charg.*drum", "A laser beam / rotating mirror scans the image onto the drum, changing the charge there ~~ laser|mirror", "Oppositely charged toner sticks to the image on the drum ~~ toner", "Charged paper is rolled against the drum and the toner transfers to it ~~ paper", "The fuser heats the toner and fixes it to the paper ~~ fus|heat|melt", "The charge is removed from the drum ~~ (remov|discharg|clean|clear).*(drum|charge)|discharg"]]
], "Drum → laser → toner → paper → fuser."),

q("3.1", "A hospital uses a 3D printer to make models of bones.", [
  ["Describe the principal operation of a 3D printer.", 4, ["A digital 3D model is created, e.g. with CAD software ~~ cad|model|design|blueprint", "Software splits the model into thin layers / slices ~~ slice|(split|divid|cut).*layer", "Material (plastic, resin, powder) is melted / pushed through a nozzle ~~ nozzle|melt|heat|extru|resin|filament|plastic", "The object is built up layer by layer ~~ layer.*layer|layers|on top", "Each layer is fused / hardens before the next one ~~ harden|fus|cool|set|solid|cur"]]
], "Слои."),

q("3.1", "A podcaster uses a microphone and speakers.", [
  ["Explain how a dynamic microphone converts sound into an electrical signal.", 3, ["Sound waves make the diaphragm vibrate ~~ diaphragm|vibrat", "The diaphragm moves a coil of wire ~~ coil", "past / around a magnet ~~ magnet", "which induces an electric current (analogue signal) ~~ current|induc|electric|signal"]],
  ["Explain how a speaker turns an electrical signal into sound.", 3, ["The electric current passes through a coil ~~ current|coil", "creating a changing magnetic / electromagnetic field ~~ magnet", "which attracts and repels the permanent magnet, so the coil moves ~~ attract|repel|mov", "and makes the cone / diaphragm vibrate, producing sound waves ~~ cone|diaphragm|vibrat|sound wave"]]
], "Speaker это microphone наоборот."),

q("3.1", "A data centre stores archives on magnetic hard disks.", [
  ["Describe the principal operation of a magnetic hard disk.", 4, ["It has one or more platters coated in magnetic material ~~ platter|disk|disc", "The platters spin at high speed on a spindle ~~ spin|rotat|spindle", "Read/write heads on an arm move across the surface ~~ head|arm", "The surface is divided into tracks and sectors ~~ track|sector", "Data is written / read by changing or detecting the magnetic field (polarity) ~~ magneti|polar"]],
  ["Give one reason why a hard disk is more suitable than solid-state storage for the archive.", 1, ["Lower cost per unit of storage // more write cycles before failure ~~ cheap|cost|price|write|life|capacit"]]
], "Что крутится, что двигается, что хранит бит?"),

q("3.1", "A laptop uses solid-state (flash) memory instead of a hard disk.", [
  ["Describe how solid-state memory stores data.", 3, ["It has no moving parts ~~ moving", "Data is stored in transistors / NAND or NOR gates / cells ~~ transistor|gate|cell|nand|chip", "arranged in a grid / matrix ~~ grid|matri|array|row", "by trapping or controlling the flow of electrons (floating gate and control gate) ~~ electron|floating|charge|control gate|current"]],
  ["Explain two reasons why solid-state memory is suitable for a laptop.", 4, ["No moving parts ~~ moving", "so it is less likely to be damaged when dropped / carried ~~ damag|durab|robust|drop|break|carr|mov", "Uses less power ~~ power|energy", "so the battery lasts longer ~~ battery", "Faster access times ~~ fast|quick|speed", "so programs and the system load sooner ~~ load|boot|start|open", "Lighter / smaller, so easier to carry ~~ light|small|thin|portab"]]
], "Причина + что это даёт ноутбуку."),

q("3.1", "Films are sold on optical discs.", [
  ["Describe how data is read from an optical disc.", 4, ["The disc is rotated by a motor ~~ spin|rotat|spun|turn", "A laser beam is shone onto the surface ~~ laser|light", "Data is stored as pits and lands ~~ pit|land", "in a single spiral track ~~ spiral|track", "Light is reflected differently and detected by a sensor ~~ reflect|sensor|detect", "and converted into binary values ~~ binary|bit|0|digital"]]
], "Pits, lands, laser, reflection."),

q("3.1", "A museum has touchscreen information points.", [
  ["Describe how a resistive touchscreen detects a touch.", 3, ["It has two conductive layers with a gap between them ~~ (two|2) .*layer|layers|gap", "Pressure pushes the top layer onto the bottom layer ~~ press|push|\\btop\\b|contact|touch", "completing a circuit / changing the voltage ~~ circuit|voltage|current|resist", "The coordinates of the touch are calculated ~~ coordinate|position|location|calculat"]],
  ["Describe how a capacitive touchscreen detects a touch.", 3, ["The screen has a layer that stores / conducts an electrical charge ~~ charge|conduct|electr", "A finger (conductive) changes the electric field / draws charge ~~ finger|skin|body|field|chang", "Sensors detect where the change happened ~~ sensor|detect|capacit", "A controller calculates the coordinates ~~ coordinate|position|location|calculat|controller"]]
], "Одна работает от давления, другая от заряда пальца."),

q("3.1", "A training centre uses virtual reality (VR) headsets.", [
  ["Describe how a VR headset creates the feeling of being inside a 3D scene.", 4, ["Two images are shown, one for each eye ~~ (two|2|each|both|separate).*(eye|image|screen|display)", "Lenses focus the images / make them appear three-dimensional ~~ lens", "The two images are slightly different, which gives depth ~~ depth|differen|3d|three", "Sensors (e.g. gyroscope, accelerometer) detect head movement ~~ sensor|gyro|acceler|movement|track", "and the image is updated to match the movement ~~ updat|chang|match|adjust|respond", "Speakers give directional sound ~~ sound|speaker|audio|headphone"]]
], "Два глаза, линзы, датчики."),

q("3.1", "A computer sends a document to a printer that prints more slowly than the computer can send data.", [
  ["Explain how a buffer is used when the document is printed.", 4, ["A buffer is a temporary storage area ~~ temporar", "The computer sends data to the buffer until it is full ~~ (send|sent|transfer|fill|put|stor|write).*", "The printer takes data from the buffer at its own speed ~~ printer.*(read|take|tak|receiv|own|speed|print)|own (speed|pace|rate)", "Meanwhile the CPU can carry on with other tasks ~~ (cpu|computer|processor|user).*(other|continu|carry|another)", "When the buffer is empty, an interrupt requests more data ~~ interrupt|empty|request|more data"]]
], "Две скорости. Что происходит с CPU, пока принтер печатает?"),

q("3.1", "A computer contains RAM and ROM.", [
  ["Describe two differences between RAM and ROM.", 2, ["RAM is volatile, ROM is non-volatile ~~ volatile|power|lost|los(e|es)", "RAM can be read from and written to, ROM can only be read ~~ (read|writ).*(only|both|writ)|chang", "RAM holds programs and data in use, ROM holds start-up instructions / BIOS ~~ bios|boot|start|current|in use|running"]],
  ["Describe three differences between Static RAM (SRAM) and Dynamic RAM (DRAM).", 3, ["DRAM must be refreshed, SRAM does not ~~ refresh", "SRAM is made of flip-flops, DRAM of capacitors and transistors ~~ flip|capacitor|transistor", "SRAM is faster ~~ fast|slow|speed|access time", "SRAM is more expensive ~~ expens|cheap|cost", "DRAM stores more data per chip (higher density) ~~ densit|capacit(y|ies)|more data|small", "SRAM is used for cache, DRAM for main memory ~~ cache|main"]]
], "Refresh, скорость, цена, где используется."),

q("3.1", "Manufacturers can choose between PROM, EPROM and EEPROM.", [
  ["Describe the difference between PROM, EPROM and EEPROM.", 3, ["PROM can be programmed only once ~~ \\bprom.*(once|one time|cannot|can't|not)", "EPROM can be erased using ultraviolet light and reprogrammed ~~ uv|ultra", "EEPROM can be erased electrically and reprogrammed ~~ electr", "EEPROM can be changed without removing it from the device // in sections ~~ without remov|in place|section|part|byte"]],
  ["Give one reason why EEPROM is suitable for storing the settings of a smart TV.", 1, ["Settings / firmware can be updated without removing the chip and are kept when power is off ~~ updat|chang|power|non|without|kept|keep"]]
], "Один раз, ультрафиолет, электричество."),

q("3.1", "A greenhouse uses sensors and a microprocessor to keep the temperature between 20 °C and 25 °C.", [
  ["State whether this is a monitoring system or a control system. Justify your answer.", 2, ["Control system ~~ control", "because it takes action / uses actuators to change the temperature, not only record it ~~ action|actuator|chang|turn|switch|heater|adjust|output"]],
  ["Describe how the system keeps the temperature in the required range.", 5, ["The temperature sensor sends readings continuously / at intervals ~~ sensor.*(send|read|measur|tak|detect)|continu|interval", "The analogue signal is converted to digital (ADC) ~~ adc|analogue|convert|digital", "The microprocessor compares the reading with the stored values 20 and 25 ~~ compar|stored|range|check", "If it is below 20, a signal is sent to an actuator to turn on the heater ~~ (below|less|under|low|<).*|heater", "If it is above 25, a signal is sent to an actuator to open a window / turn on a fan ~~ (above|more|over|high|greater|>).*|fan|window|vent|cool", "The process repeats continuously ~~ repeat|loop|continu|again|constant"]],
  ["Explain the importance of feedback in this system.", 2, ["The output (heater or fan) changes the temperature, which is the next input ~~ (output|heater|fan|chang).*(input|temperature|reading|sensor)", "so the system can adjust itself and stay within the range ~~ adjust|stay|within|maintain|range|correct|respond|stable"]]
], "Sensor → ADC → compare → actuator → repeat."),

q("3.2", "Logic gates are the building blocks of digital circuits.", [
  ["Describe when the output of each two-input gate is 1:\n(i) NAND\n(ii) NOR\n(iii) XOR", 3, ["NAND: unless both inputs are 1 / when at least one input is 0 ~~ nand.*(both|not|unless|least|any|except|0)", "NOR: only when both inputs are 0 ~~ nor.*(both|0|neither|no )", "XOR: when the inputs are different / exactly one input is 1 ~~ (xor|eor).*(differ|one|not the same|only|exactly)"]],
  ["Identify the gate that has only one input and state its function.", 1, ["NOT: the output is the inverse of the input ~~ \\bnot\\b.*(invers|invert|opposite|flip|revers|output|input|1|gate)|invert"]]
], "Опиши словами, при каких входах выход 1."),

q("3.2", "A logic circuit is described by this expression:\n```\nX = (A AND NOT B) OR (B XOR C)\n```", [
  ["Give the 8 values of X for ABC = 000, 001, 010, 011, 100, 101, 110, 111, in that order.", 4, ["== 01101110"]],
  ["State the number of logic gates needed to build the circuit exactly as written.", 1, ["4 (NOT, AND, XOR, OR) ~~ 4|four"]]
], "Сделай рабочие столбцы: NOT B, A AND NOT B, B XOR C."),

q("3.2", "A logic circuit is described by this expression:\n```\nX = (A NOR B) XOR C\n```", [
  ["Give the 8 values of X for ABC = 000, 001, 010, 011, 100, 101, 110, 111, in that order.", 4, ["== 10010101"]],
  ["Write the logic expression for the output if the XOR gate is replaced by a NAND gate.", 1, ["X = (A NOR B) NAND C ~~ nor.*nand *c|nand.*nor"]]
], "Сначала столбец A NOR B, потом сравни его с C."),

q("3.2", "An alarm in a chemical plant uses three inputs.\n| Input | 1 means | 0 means |\n| T | temperature is high | temperature is normal |\n| F | fan is on | fan is off |\n| P | pressure is high | pressure is normal |\nThe alarm X is 1 when the temperature is high and the fan is off, or when the pressure is high and the temperature is normal.", [
  ["Write a logic expression for X.", 3, ["First condition: T AND NOT F ~~ t (and|\\.|&) (not ?\\(?f|f')|not ?f.*and.*t", "Second condition: P AND NOT T ~~ p (and|\\.|&) (not ?\\(?t|t')|not ?t.*and.*p", "The two conditions are joined with OR ~~ \\bor\\b|\\+"]],
  ["State the value of X when T = 1, F = 1 and P = 1. Explain your answer.", 2, ["X = 0 ~~ 0|zero|off", "because the fan is on, so the first condition is false, and the temperature is high, so the second is false ~~ fan|both|false|neither"]]
], "«Fan is off» значит NOT F.")
];

BANK[4] = [
q("4.1", "Most computers are based on the Von Neumann model.", [
  ["Describe the stored program concept.", 2, ["Instructions and data are stored in the same main memory ~~ (instruction|program).*data.*(same|memory|together)|same memory", "Instructions are fetched and executed one after another (sequentially) ~~ fetch|execut|one (at|after)|sequen|order"]],
  ["Identify three components of the CPU in the Von Neumann model.", 3, ["Arithmetic and Logic Unit (ALU) ~~ alu|arithmetic", "Control Unit (CU) ~~ \\bcu\\b|control unit", "Registers ~~ register|\\bpc\\b|\\bmar\\b|\\bacc\\b", "System clock ~~ clock", "Immediate Access Store ~~ ias|immediate access"]]
], "Где лежат инструкции, а где данные?"),

q("4.1", "Special-purpose registers are used in the fetch-execute cycle.", [
  ["State the role of each register:\n(i) Program Counter (PC)\n(ii) Memory Address Register (MAR)\n(iii) Memory Data Register (MDR)\n(iv) Current Instruction Register (CIR)", 4, ["PC: stores the address of the next instruction to be fetched ~~ (pc|program counter|\\(i\\)).*next", "MAR: stores the address of the memory location to be read from / written to ~~ (mar|address register|\\(ii\\)).*address", "MDR: stores the data / instruction just read from, or about to be written to, memory ~~ (mdr|data register|\\(iii\\)).*(data|content|instruction|value)", "CIR: stores the instruction being decoded / executed ~~ (cir|current instruction|\\(iv\\)).*(decod|execut|current)"]],
  ["Explain the difference between a general-purpose register and a special-purpose register.", 2, ["A general-purpose register can hold any data needed by a program / programmer ~~ general.*(any|temporar|programmer|data)", "A special-purpose register has one specific function in the CPU ~~ special.*(one|specific|particular|certain|dedicated|single)"]]
], "Адрес или содержимое? В этом вся разница между MAR и MDR."),

q("4.1", "The processor also contains an accumulator, an index register and a status register.", [
  ["Describe the purpose of each register:\n(i) Accumulator (ACC)\n(ii) Index Register (IX)\n(iii) Status Register", 3, ["ACC: stores the value being processed / the result of ALU calculations ~~ (acc|\\(i\\)).*(result|calculat|alu|arithmetic|process|value)", "IX: stores a value added to an address in indexed addressing ~~ (ix|index|\\(ii\\)).*(add|offset|address)", "Status Register: contains flags / bits set by the result of an operation ~~ (status|\\(iii\\)).*(flag|bit|condition|result)"]],
  ["Give two examples of flags in the status register.", 2, ["Carry flag ~~ carry", "Overflow flag ~~ overflow", "Negative flag ~~ negative", "Zero flag ~~ zero", "Interrupt flag ~~ interrupt"]]
], "Flags рассказывают, что случилось в последней операции."),

q("4.1", "The CPU contains several components that work together.", [
  ["Describe the role of the Control Unit (CU).", 2, ["Sends control signals to coordinate the other components ~~ signal|coordinat|control|synchron|manag", "Controls the flow of data / the fetch-execute cycle ~~ flow|fetch|cycle|execut", "Decodes instructions ~~ decod"]],
  ["Describe the role of the Arithmetic and Logic Unit (ALU).", 1, ["Performs arithmetic calculations and logical operations / comparisons ~~ arithmetic|calculat|logic|math"]],
  ["Describe the role of the system clock.", 2, ["Produces timing signals / pulses ~~ tim(e|ing)|pulse|signal|tick", "that synchronise the operations of the CPU ~~ synchron|coordinat|same time"]],
  ["State what is stored in the Immediate Access Store (IAS).", 1, ["The data and instructions currently in use ~~ (data|instruction|program).*|current"]]
], "CU дирижёр, clock метроном."),

q("4.1", "Data moves around a computer on three buses.", [
  ["Describe the purpose of the address bus, the data bus and the control bus.", 3, ["Address bus: carries the address of the memory location / device being used ~~ address.*(carr|transf|transmit|send|location|memory)", "Data bus: carries data and instructions between the processor, memory and devices ~~ data bus.*(carr|transf|transmit|send|data)", "Control bus: carries control signals from the control unit ~~ control.*(signal|read|command)"]],
  ["Identify the bus that is unidirectional and explain why.", 2, ["Address bus ~~ address", "Addresses are only sent from the CPU to memory / I/O, never back ~~ (from|only).*(cpu|processor)|only|one|(cpu|processor).*to"]],
  ["Explain how a wider data bus can improve performance.", 2, ["More bits can be transferred at the same time ~~ more (bits|data)|at once|same time|simultan", "so fewer transfers / fetches are needed for the same data ~~ fewer|less|faster|quick|per"]]
], "Адрес идёт только в одну сторону."),

q("4.1", "A gamer compares two processors.\n| | Processor A | Processor B |\n| Clock speed | 3.2 GHz | 4.0 GHz |\n| Cores | 8 | 4 |\n| Cache | 16 MB | 8 MB |", [
  ["Explain how each factor affects performance:\n(i) clock speed\n(ii) cache size", 4, ["Higher clock speed gives more cycles per second ~~ (cycle|pulse|tick).*second|per second|more cycle", "so more instructions can be executed per second ~~ more instruction|instruction.*(second|execut)", "Larger cache stores more frequently used data / instructions ~~ frequent|often|cache.*(stor|hold)", "so there are fewer slow fetches from RAM ~~ ram|main memory|fewer|slow"]],
  ["Explain why Processor A may not run a program twice as fast as Processor B, although it has twice as many cores.", 2, ["The software may not be written to use all the cores / tasks cannot always be split ~~ (software|program|task|instruction).*(not|can't|cannot|split|design|parallel|sequen|depend)", "Cores must communicate / wait for each other, which takes time ~~ communicat|wait|overhead|coordinat|share", "Processor B has a higher clock speed ~~ clock"]]
], "Фактор → что меняется → результат."),

q("4.1", "The fetch stage of the fetch-execute cycle can be written in register transfer notation.", [
  ["Write the four steps of the fetch stage in register transfer notation.", 4, ["MAR ← [PC] ~~ mar *(←|<-|=|<=|⟵|:=|<–) *\\[? *pc", "PC ← [PC] + 1 ~~ pc *(←|<-|=|<=|⟵|:=|<–) *\\[? *pc *\\]? *\\+ *1", "MDR ← [[MAR]] ~~ mdr *(←|<-|=|<=|⟵|:=|<–) *\\[* *mar", "CIR ← [MDR] ~~ cir *(←|<-|=|<=|⟵|:=|<–) *\\[? *mdr"]],
  ["Explain the meaning of the double brackets in one of these steps.", 2, ["The MAR holds an address ~~ address", "The value stored at that address in memory is copied, not the address itself ~~ (content|value|data|instruction).*(address|location|memory)"]]
], "Можно писать <- вместо стрелки. Начинается всё с PC."),

q("4.1", "A printer runs out of paper while a user is playing a game.", [
  ["Define the term interrupt.", 1, ["A signal sent to the processor by a device or program that needs attention ~~ signal|request|attention"]],
  ["Give two other causes of an interrupt.", 2, ["A key press / mouse click (user input) ~~ key|mouse|click|input", "A software error, e.g. division by zero ~~ (software|program|run).*error|divi|zero|crash", "Hardware failure ~~ hardware|fail", "End of a time slice / timer ~~ timer|time", "An I/O operation has finished / buffer empty ~~ i/o|finish|complet|buffer|transfer"]],
  ["Explain how the processor handles the interrupt.", 5, ["The interrupt is checked for at the start / end of each fetch-execute cycle ~~ (end|start|each|every).*(cycle)|cycle", "Its priority is compared with the current task ~~ priorit", "The contents of the registers are saved (on the stack) ~~ (register|content|state|current).*(sav|stor|stack|push)|stack", "The correct Interrupt Service Routine (ISR) is called and executed ~~ isr|service routine|handler", "The registers are restored afterwards ~~ restor|reload|pop|load.*back|retriev", "and the original program continues ~~ continu|resum|return|carry"]]
], "Проверить → сравнить → сохранить → ISR → восстановить."),

q("4.1", "A laptop has USB, HDMI and VGA ports.", [
  ["Describe two differences between HDMI and VGA.", 2, ["HDMI is digital, VGA is analogue ~~ digital|analog", "HDMI carries sound and video, VGA only video ~~ sound|audio", "HDMI supports higher resolutions ~~ resolution|quality|refresh"]],
  ["Give two reasons why USB is widely used to connect peripheral devices.", 2, ["Devices are detected automatically and drivers loaded ~~ automatic|detect|driver|plug", "It can supply power to the device ~~ power|charg", "It is an industry standard, supported by most devices ~~ standard|universal|most|many", "The connector fits only one way, so errors are avoided ~~ one way|only fit|wrong", "It is backward compatible ~~ compatib"]]
], "Один цифровой, другой аналоговый."),

q("4.2", "A program written in assembly language is translated by a two-pass assembler.", [
  ["Explain the relationship between assembly language and machine code.", 2, ["Each assembly instruction is translated into (usually) one machine code instruction ~~ one|1|each", "Assembly uses mnemonics / labels, machine code uses binary ~~ mnemonic|binary"]],
  ["Describe what happens in the first pass and in the second pass of the assembler.", 4, ["First pass: reads the code line by line and ignores / removes comments and white space ~~ comment|white|line by line|remov", "First pass: creates a symbol table with labels and their addresses ~~ symbol table|label", "First pass: checks that the opcodes are in the instruction set / reports errors ~~ (check|error).*(opcode|instruction|syntax)|opcode", "Second pass: replaces labels with absolute addresses from the symbol table ~~ (replac|absolute|resolv|look).*|address", "Second pass: generates the object code / machine code ~~ object code|machine code|generat|executable"]]
], "Forward reference: почему за один проход не всегда можно узнать адрес label?"),

q("4.2", "Assembly language instructions can use different modes of addressing.", [
  ["Describe how the operand is used in each mode of addressing:\n(i) immediate\n(ii) direct\n(iii) indirect\n(iv) indexed", 4, ["Immediate: the operand is the actual value to be used ~~ immediate.*(value|actual|itself|data)", "Direct: the operand is the address that contains the value ~~ direct.*address", "Indirect: the operand is an address that contains the address of the value ~~ indirect.*address.*address", "Indexed: the operand is added to the contents of the index register to give the address ~~ index.*(add|plus|\\+|sum|ix|register)"]],
  ["State the mode of addressing in which the address is an offset from the current instruction.", 1, ["Relative addressing ~~ relative"]]
], "Сколько раз надо сходить в память, чтобы найти число?"),

q("4.2", "The table shows part of main memory. The Index Register (IX) contains 3.\n| Address | Contents |\n| 60 | 63 |\n| 61 | 12 |\n| 62 | 60 |\n| 63 | 45 |\n| 64 | 7 |", [
  ["Give the contents of the ACC after LDM #61 is executed.", 1, ["== 61"]],
  ["Give the contents of the ACC after LDD 61 is executed.", 1, ["== 12"]],
  ["Give the contents of the ACC after LDI 60 is executed.", 1, ["== 45"]],
  ["Give the contents of the ACC after LDX 61 is executed.", 1, ["== 7"]]
], "LDM: само число. LDD: сходи по адресу. LDI: сходи два раза. LDX: адрес + IX."),

q("4.2", "This program uses memory addresses 80, 81 and 82. Address 82 contains 5.\n```\n      LDM #0\n      STO 81\n      LDM #3\n      STO 80\nLOOP: LDD 81\n      ADD 82\n      STO 81\n      LDD 80\n      DEC ACC\n      STO 80\n      CMP #0\n      JPN LOOP\n      END\n```", [
  ["Trace the program and state the value in address 81 when it ends.", 2, ["== 15"]],
  ["State how many times the instruction ADD 82 is executed.", 1, ["== 3"]],
  ["Describe what the program calculates.", 1, ["It multiplies the contents of 82 by 3 (by repeated addition) ~~ multipl|times|product|repeated add|\\*|×"]],
  ["Explain what the instruction JPN LOOP does in this program.", 2, ["It jumps back to the label LOOP ~~ jump|go(es)? (back|to)|return|loop", "only if the comparison was false, i.e. the ACC is not 0 ~~ not (0|zero|equal|true|the same)|n't|false|differ|<>|!="]]
], "Адрес 80 это счётчик, адрес 81 это сумма."),

q("4.2", "Assembly language instructions belong to different groups.", [
  ["Identify the instruction group for each instruction:\n(i) STO 200\n(ii) JMP 45\n(iii) JPE 45\n(iv) SUB 200", 4, ["STO: data movement ~~ (sto|\\(i\\)).*(movement|transfer|data)", "JMP: unconditional jump / instruction ~~ uncondition", "JPE: conditional jump / instruction ~~ (jpe|\\(iii\\)).*condition", "SUB: arithmetic operation ~~ arithmetic"]],
  ["Identify the instruction that outputs to the screen the character whose ASCII value is stored in the ACC.", 1, ["OUT ~~ \\bout\\b"]]
], "Прыгает всегда или только при условии?"),

q("4.3", "An 8-bit register contains:\n```\n1011 0011\n```\nEach part starts again from this value.", [
  ["Show the result of a logical shift left of two places.", 1, ["== 11001100"]],
  ["Show the result of a logical shift right of three places.", 1, ["== 00010110"]],
  ["Show the result of an arithmetic shift right of two places.", 1, ["== 11101100"]],
  ["Show the result of a cyclic shift left of one place.", 1, ["== 01100111"]]
], "Logical: заполняй нулями. Arithmetic right: повторяй знаковый бит. Cyclic: выпавший бит заходит с другой стороны."),

q("4.3", "The ACC contains the binary value 0100 1010.", [
  ["Give the contents of the ACC after AND B00001111.", 1, ["== 00001010"]],
  ["The ACC is reset to 0100 1010. Give the contents after OR B10000001.", 1, ["== 11001011"]],
  ["The ACC is reset to 0100 1010. Give the contents after XOR B11111111.", 1, ["== 10110101"]]
], "Делай столбик за столбиком: AND оставляет, OR ставит 1, XOR переворачивает."),

q("4.3", "A security system stores the state of eight doors in one byte at address 300. Bit 0 is the right-hand (least significant) bit. A bit is 1 when the door is open.", [
  ["Write the assembly instruction that sets bit 2 of the ACC to 1 and leaves the other bits unchanged.", 2, ["Uses OR ~~ \\bor\\b", "with the mask B00000100 (#4 / &04) ~~ 0?0000100|0000 0100|#4|&0?4"]],
  ["Explain how bit manipulation is used to test whether door 5 is open.", 3, ["Load the byte from address 300 into the ACC ~~ ldd|load", "AND it with the mask 0010 0000 ~~ \\band\\b & (00100000|0010 0000|#32|&20|mask)", "Compare the result with 0: if it is not 0, the door is open ~~ compar|cmp|not 0|0|zero"]],
  ["State the benefit of storing the eight states in one byte rather than in eight separate bytes.", 1, ["Uses less memory / all doors can be read in one operation ~~ memory|space|storage|one|once|fast|less"]]
], "OR чтобы поставить, AND чтобы проверить.")
];
