/* Question bank, chapters 5-8. Same format as data1.js */
BANK[5] = [
q("5.1", "A new laptop is supplied with an operating system.", [
  ["Explain why a computer needs an operating system.", 2, ["Provides an interface between the user and the hardware ~~ interface|interact|communicat", "Provides a platform on which application software can run ~~ (application|software|program).*(run|execut)|platform", "Hides the complexity of the hardware from the user / manages the hardware ~~ hid|complex|manag"]],
  ["Describe how the operating system manages main memory.", 3, ["Allocates memory to processes / programs ~~ alloca|assign|give", "Keeps processes separate so that they do not overwrite each other ~~ protect|separate|overwrit|same (memory|area|location)|conflict", "Frees memory when a process ends ~~ free|releas|dealloc|clos|end|reus", "Uses secondary storage when RAM is full ~~ virtual|secondary|full|swap|pag"]]
], "Что было бы, если две программы записали данные в одно место RAM?"),

q("5.1", "A user listens to music while downloading a file and typing an essay.", [
  ["Describe the process management tasks carried out by the operating system.", 3, ["Decides which process uses the processor next / scheduling ~~ schedul|decid|which|order|priorit", "Allows several processes to run apparently at the same time (multitasking) ~~ multi-?task|same time|simultan|switch", "Allocates resources to processes and resolves conflicts ~~ resourc|conflict|alloca", "Lets processes share / exchange data ~~ share|communicat|exchang"]],
  ["Describe two file management tasks carried out by the operating system.", 2, ["Create, delete, rename, copy or move files ~~ creat|delet|renam|copy|mov|open|sav", "Keeps a directory / folder structure ~~ folder|director|structure|organi", "Controls access rights to files ~~ access|permission|right", "Allocates storage space to files and tracks where they are ~~ space|alloca|locat|track"]]
], "Процессор один, задач три."),

q("5.1", "The operating system also manages security, hardware and input/output.", [
  ["Describe two ways the operating system manages security.", 2, ["User accounts and passwords / authentication ~~ account|password|authenticat|log ?in", "Access rights / permissions for each user ~~ access|permission|right|privileg", "Automatic updates that fix security problems ~~ updat|patch", "Back-up / restore points ~~ back-?up|restor|recover", "Runs firewall / anti-virus software ~~ firewall|virus|malware"]],
  ["Describe two ways the operating system manages hardware and peripherals.", 2, ["Installs / uses device drivers to communicate with devices ~~ driver", "Handles interrupts / signals from devices ~~ interrupt|signal", "Controls data transfer using buffers ~~ buffer|transfer|queue", "Sends messages / error reports about devices to the user ~~ message|error|status|notif"]]
], "Вспомни, что происходит, когда втыкаешь новый принтер."),

q("5.1", "A computer has become slow at opening files stored on its magnetic hard disk.", [
  ["Explain how a disk defragmenter improves the performance of the hard disk.", 3, ["Files have been split into blocks stored in different places on the disk ~~ split|scatter|fragment|different (place|part|sector|location)|spread|non-?contig", "The software moves the blocks of each file so that they are next to each other (contiguous) ~~ contig|together|next to|rearrang|reorgani|adjacent|one place", "so the read/write head moves less and access is faster ~~ head|fast|less (time|mov)|quick|access time", "Free space is collected together ~~ free space"]],
  ["State the purpose of each utility program:\n(i) disk formatter\n(ii) disk repair\n(iii) back-up software", 3, ["Disk formatter: prepares a disk for use by creating a file system / sectors, removing existing data ~~ (format|\\(i\\)).*(prepar|sector|file system|delet|eras|remov|set)", "Disk repair: finds and marks / fixes bad sectors or errors ~~ (repair|\\(ii\\)).*(bad|error|fix|sector|damag|scan|check)", "Back-up: makes a copy of files that can be restored if they are lost ~~ (back-?up|\\(iii\\)).*(cop|restor|recover)"]],
  ["Explain why defragmentation is not needed for solid-state storage.", 1, ["There is no moving head, so the position of blocks does not affect access time ~~ moving|head|same (time|speed)|no mechanic|access time|wear"]]
], "Представь книгу, страницы которой лежат в разных комнатах."),

q("5.1", "A programmer uses library files, including Dynamic Link Library (DLL) files.", [
  ["Explain two benefits of using library routines when developing a program.", 4, ["The code is already written ~~ already|pre-?written|exist|not.*write", "so development takes less time ~~ time|fast|quick", "The routines have already been tested ~~ test", "so there are likely to be fewer errors ~~ error|bug|reliab|work", "They may be written by experts ~~ expert|special|complex|skill", "so the programmer can use functions they could not write themselves ~~ could not|cannot|can't|without know|own|difficult"]],
  ["Describe one benefit and one drawback of using DLL files instead of including the library code in the executable.", 2, ["Benefit: the executable is smaller // loaded into memory only when needed // several programs share one copy ~~ small|memory|only when|shar|once|size", "Benefit: the DLL can be updated without recompiling the program ~~ updat|recompil", "Drawback: the program will not run if the DLL is missing, changed or corrupted ~~ missing|delet|corrupt|not (run|work)|chang|malicious|virus"]]
], "Код лежит отдельно от exe. Чем это хорошо и чем опасно?"),

q("5.2", "A software company uses an interpreter while developing a program and a compiler for the final version.", [
  ["Describe two differences between a compiler and an interpreter.", 2, ["A compiler translates the whole program at once, an interpreter translates and executes line by line ~~ (whole|all|entire|once).*(line|one)|(line|one).*(whole|all|entire|once)", "A compiler produces an executable file, an interpreter does not ~~ executable|object code|\\.exe", "A compiler reports all errors at the end, an interpreter stops at the first error ~~ error"]],
  ["Explain why an interpreter is suitable during development.", 2, ["It stops when an error is found and shows where it is ~~ stop|where|location|error", "Errors can be corrected immediately / parts can be tested without translating everything ~~ correct|fix|debug|test|part|immediate|real time"]],
  ["Explain why a compiler is suitable for the final version.", 2, ["The executable runs without the translator / runs faster ~~ fast|without|no (translator|compiler|interpreter)|quick", "Users do not see the source code, so it cannot easily be copied or changed ~~ source code|cop|see|chang|steal|secur"]]
], "Кто получает файл и что ему нужно, чтобы запустить программу?"),

q("5.2", "Java programs are partially compiled and partially interpreted.", [
  ["Explain how a Java program is translated and run.", 3, ["The source code is compiled into bytecode / intermediate code ~~ byte ?code|intermediate", "The bytecode can be moved to different types of computer ~~ (any|different|other|multiple).*(computer|platform|device|machine|system)|portab", "It is interpreted by a virtual machine (JVM) on that computer ~~ virtual machine|jvm|interpret"]],
  ["Give one benefit and one drawback of this approach.", 2, ["Benefit: the same code runs on many platforms // source code is not distributed ~~ platform|any|portab|different|source|independent", "Drawback: slower to run than fully compiled code // needs the virtual machine to be installed ~~ slow|install|need|extra|cpu"]]
], "Промежуточный код, который понимает виртуальная машина."),

q("5.2", "A programmer uses an Integrated Development Environment (IDE).", [
  ["Describe one IDE feature that helps with coding, one with initial error detection and one with presentation.", 3, ["Coding: context-sensitive prompts / auto-complete suggest keywords or identifiers ~~ prompt|auto-?complet|suggest|context", "Initial error detection: dynamic syntax checks underline errors as code is typed ~~ syntax|underlin|highlight.*error|error", "Presentation: prettyprint colours keywords / indents automatically // code blocks can be expanded and collapsed ~~ pretty|colou?r|indent|collaps|expand"]],
  ["Describe how each debugging feature is used:\n(i) single stepping\n(ii) breakpoints\n(iii) report window", 3, ["Single stepping: runs the program one line at a time so its effect can be seen ~~ (one|single|each|line).*(line|time|statement|instruction)", "Breakpoints: stop the program at a chosen line so variables can be checked ~~ (stop|paus|halt).*(line|point|place|certain|specific|chosen)|breakpoint.*(stop|paus|halt)", "Report window: shows the values of variables / expressions while the program runs ~~ (report|window|\\(iii\\)).*(value|variable|content|expression)"]]
], "Подумай, что делает твой редактор, пока ты пишешь, и что ты делаешь, когда ищешь баг.")
];

BANK[6] = [
q("6.1", "A clinic stores patient records on its network.", [
  ["Explain the difference between data security, data privacy and data integrity.", 3, ["Security: protecting data against loss, corruption or unauthorised access ~~ security.*(protect|loss|unauthor|access|safe|hack)", "Privacy: keeping personal data confidential / only shared with permitted people ~~ privacy.*(confiden|personal|permi|author|shar|who|disclos)", "Integrity: data is accurate, complete and consistent ~~ integrity.*(accura|correct|complete|consist|valid|up.to.date)"]],
  ["Describe two security measures that protect the computer system from unauthorised access.", 4, ["User accounts with a username and strong password ~~ password|user ?name|account", "Only a user who knows the details can log in ~~ log ?in|only|know", "Firewall between the network and the internet ~~ firewall", "It checks incoming and outgoing traffic against rules and blocks what does not match ~~ (check|monitor|examin|filter|block).*(traffic|data|packet|rule|connection)|block", "Biometrics: uses a physical feature such as a fingerprint ~~ biometr|fingerprint|face|iris", "which is unique and difficult to copy ~~ unique|copy|forge|difficult"]]
], "Security это защита, privacy это «кому можно видеть», integrity это «верны ли данные»."),

q("6.1", "An employee receives an email that asks her to click a link and confirm her bank details.", [
  ["Identify this threat and describe how it works.", 3, ["Phishing ~~ phish", "A message that appears to come from a genuine / trusted organisation ~~ (genuin|legit|trust|real|look|appear|pretend|fake)", "The user clicks the link and enters personal data on a fake website ~~ (link|website|site|enter|giv).*|personal"]],
  ["Describe how pharming is different.", 2, ["Malicious code is installed on the user's computer or on a DNS server ~~ code|malware|install|dns|server|software", "It redirects the user to a fake website even if the correct URL is typed ~~ redirect|correct|without (know|click)|types"]],
  ["Give two ways the company can reduce the risk of phishing.", 2, ["Train staff to recognise suspicious emails ~~ train|educat|teach|aware|recogni", "Check the sender's address / do not click unknown links ~~ sender|address|check|not click|don't click|unknown", "Use spam filters ~~ spam|filter", "Type the URL directly / check for https ~~ url|https|type"]]
], "В одном случае кликаешь сам, в другом тебя перенаправляют."),

q("6.1", "Malware is a threat to computers and to the data they store.", [
  ["Describe the difference between a virus and spyware.", 2, ["A virus is a program that replicates itself and damages / deletes data ~~ (replicat|copies itself|spread|self).*|virus.*(delet|damag|corrupt)", "Spyware records the user's actions, e.g. key presses, and sends them to a third party ~~ (record|monitor|track|key|spy|watch|collect).*"]],
  ["Describe how anti-virus software protects a computer.", 3, ["Scans files / the computer for malware ~~ scan|check|search", "Compares them with a database of known viruses ~~ database|known|signature|definition", "Quarantines or deletes infected files ~~ quarantin|delet|remov|isolat", "The database must be kept up to date ~~ updat|up.to.date"]],
  ["Give one other method of restricting the risk posed by hackers.", 1, ["Firewall, strong passwords, two-factor authentication, encryption, access rights ~~ firewall|password|factor|encrypt|access|biometr|authenticat"]]
], "Один ломает, другой подсматривает."),

q("6.1", "A lawyer emails contracts to clients.", [
  ["Explain how encryption protects a contract sent by email.", 2, ["The data is turned into cipher text using a key / algorithm ~~ cipher|scrambl|key|algorithm|unreadable|encod", "If it is intercepted it cannot be understood without the decryption key ~~ (not|cannot|can't|n't) (be )?(read|underst|make|made|use|decrypt)|meaningless|unreadable|without"]],
  ["State what encryption does not prevent.", 1, ["The data being intercepted, deleted or stolen ~~ intercept|delet|stol|access|steal|hack"]],
  ["Explain the purpose of a digital signature on the contract.", 2, ["It proves who sent the document (authentication) ~~ (who|identity|sender|authentic|genuine|from)", "It shows the document has not been altered during transmission ~~ (alter|chang|tamper|modif|edit)"]],
  ["Explain how access rights protect the contracts on the lawyer's own network.", 2, ["Different users / groups are given different permissions, e.g. read only or no access ~~ (different|each|certain|some|specific).*(user|permission|right|access|people)|read.only", "so unauthorised users cannot view or change the files ~~ (cannot|can't|prevent|not|only|stop).*(view|chang|edit|delet|see|access|open)"]]
], "Encryption делает данные непонятными, но не невидимыми."),

q("6.2", "A gym's sign-up form has these fields.\n| Field | Rule |\n| Email | must contain one @ |\n| Age | 16 to 99 |\n| Phone number | exactly 11 digits |\n| Surname | cannot be left empty |\n| Membership type | must be one of the types in a stored list |", [
  ["Identify the most suitable validation check for each field.", 5, ["Email: format check ~~ format", "Age: range check ~~ range", "Phone number: length check ~~ length", "Surname: presence check ~~ presence", "Membership type: existence check ~~ existence|exists"]],
  ["Explain why an age of 34 can pass validation and still be wrong.", 2, ["Validation only checks that the data is reasonable / follows the rules ~~ reasonab|rule|sensib|range|possible|allow", "It cannot check that it is the person's real age ~~ (not|cannot|can't|n't).*(correct|true|real|accura|actual)|real age|accura"]]
], "Range, format, length, presence, existence, limit, check digit."),

q("6.2", "Data is typed into a computer from paper forms.", [
  ["Describe two methods of verification that can be used during data entry.", 4, ["Visual check ~~ visual|proof|look", "The user compares the data on screen with the paper form ~~ (compar|check|match).*(paper|form|screen|original|source)", "Double entry ~~ double|twice|two people|two times", "The data is entered twice and the computer compares the two versions ~~ (twice|two|second|both).*(compar|match|differ|same)|compar"]],
  ["Explain the difference between validation and verification.", 2, ["Validation checks that data is reasonable / meets rules ~~ validation.*(reasonab|rule|sensib|criteria|allow|accept)", "Verification checks that data matches the original source ~~ verification.*(match|same|original|source|copied|transfer|accura)"]],
  ["Describe how a check digit is used on a barcode number.", 2, ["A digit is calculated from the other digits and added to the number ~~ calculat.*(digit|number)|(add|append).*(end|number|digit)", "When scanned, it is recalculated and compared to detect an error ~~ (recalculat|again|compar|match|same)"]]
], "Verification: совпадает ли с оригиналом. Validation: разумно ли значение."),

q("6.2", "A parity check is used when data is transmitted. The system uses even parity and the parity bit is the left-most bit.", [
  ["Give the parity bit for the data 1011001.", 1, ["== 0"]],
  ["Explain how the receiver uses parity to check a byte.", 2, ["It counts the number of 1s in the byte ~~ count|number of (1|one)", "If the total is odd, an error has occurred ~~ odd|not even|error"]],
  ["Give one reason why a parity check may not detect an error.", 1, ["Two bits (an even number of bits) may have changed // bits may have swapped places ~~ two|2|even|swap|transpos|both"]]
], "Сосчитай единицы. Вместе с parity bit их должно быть чётное число."),

q("6.2", "A parity block is received. Even parity is used for every row and column. The first column holds the parity bits and the last row is the parity byte.\n| | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |\n| Byte 1 | 1 | 0 | 1 | 1 | 0 | 1 | 0 | 0 |\n| Byte 2 | 0 | 1 | 1 | 0 | 1 | 1 | 0 | 0 |\n| Byte 3 | 1 | 1 | 0 | 1 | 0 | 0 | 1 | 1 |\n| Byte 4 | 0 | 0 | 1 | 0 | 0 | 1 | 1 | 1 |\n| Parity byte | 0 | 0 | 1 | 0 | 0 | 1 | 0 | 0 |", [
  ["One bit was received incorrectly. Identify the byte and the column that contain it.", 2, ["Byte 3 ~~ (byte|row) ?(number )?3|third (byte|row)", "Column 5 ~~ col(umn)? ?(number )?5|fifth col|bit 5"]],
  ["Explain how you identified the bit.", 2, ["Byte 3 has an odd number of 1s ~~ (row|byte).*(odd|5|five)|odd.*(row|byte)", "Column 5 has an odd number of 1s, and the error is where they cross ~~ col.*(odd|1|one)|intersect|cross|meet"]],
  ["Give the corrected value of byte 3.", 1, ["== 11011011"]]
], "Ищи строку и столбец, где единиц нечётное число."),

q("6.2", "A file is sent over a network and checked with a checksum.", [
  ["Describe how a checksum is used to detect errors.", 4, ["The sender calculates a value from a block of data using an algorithm ~~ calculat|algorithm", "The checksum is transmitted with the data ~~ (send|sent|transmi).*(with|data|along)|with the data", "The receiver recalculates the checksum using the same algorithm ~~ (receiv|recalculat).*(same|calculat|again)|recalculat", "The two values are compared: if they are different, an error has occurred ~~ compar|differ|match|not the same", "and the data is sent again ~~ again|re-?(sen|transmi|quest)"]]
], "Считают обе стороны, потом сравнивают.")
];

BANK[7] = [
q("7.1", "A software engineer is invited to join a professional ethical body such as the BCS or the IEEE.", [
  ["Explain why the engineer might join.", 3, ["Shows clients / employers that they follow professional standards ~~ (client|employer|customer|recogni|standard|reput|credib|trust)", "Gives a code of conduct / ethical guidelines to follow ~~ code of (conduct|ethic)|guideline|guidance|rules", "Access to training, courses and up-to-date knowledge ~~ train|course|knowledge|learn|up.to.date|qualif", "Legal or professional support / networking ~~ legal|support|network|advice|meet"]],
  ["State what is meant by ethics.", 1, ["A set of moral principles that guide behaviour / decisions about right and wrong ~~ moral|right|wrong|principle"]]
], "Что получает клиент и что получает сам инженер?"),

q("7.1", "A programmer in a team finds a serious error in a hospital program one day before the release. The manager tells her to say nothing.", [
  ["Explain what an ethical programmer should do.", 3, ["Report the error to the manager / a senior person again, in writing ~~ report|tell|inform|raise|escalat|senior|higher", "Put the public interest and patient safety first ~~ public|patient|safe|harm|risk", "Act honestly with the client ~~ honest|client|customer|transparen", "Offer to correct the error / delay the release ~~ fix|correct|delay|postpon|solv"]],
  ["Describe two possible impacts of acting unethically in this situation.", 2, ["Patients could be harmed ~~ harm|injur|die|death|patient|wrong treat", "The company could face legal action / lose money ~~ legal|sue|law|court|money|fine|compens", "The company / programmer loses reputation or trust ~~ reput|trust|job|fired|dismiss"]]
], "Public, client, product, colleagues: с кем и как надо поступить?"),

q("7.1", "A student writes an app and wants to protect it.", [
  ["Explain the need for copyright legislation.", 2, ["It gives the creator legal ownership / control of their work ~~ own|creator|right|control|legal|credit", "It stops others from copying, selling or using it without permission ~~ (cop|sell|distribut|use|steal).*|permission", "so the creator can earn income from it ~~ income|money|profit|earn|paid"]],
  ["Describe the difference between free software (Free Software Foundation) and shareware.", 2, ["Free software: users can run, study, change and share the source code ~~ (source|chang|modif|study|shar|edit).*", "Shareware: free only for a trial period / with limited features, then payment is needed ~~ trial|limited|period|pay|after|expire"]]
], "Free здесь про свободу, а не только про цену."),

q("7.1", "A software house must choose a licence for each of its products.", [
  ["Identify the most suitable licence for each product and justify your choice:\n(i) a paid video editor sold to companies\n(ii) a tool that volunteers around the world will improve together", 4, ["(i) Commercial licence ~~ commercial", "because the company wants to make a profit and keep the source code private ~~ profit|money|income|paid|private|not.*(source|cop)|sell", "(ii) Open source licence ~~ open.?source|free software", "because users can access, modify and redistribute the source code ~~ (access|modif|chang|improv|edit|contribut|distribut)"]],
  ["Give one drawback to a company of releasing software as open source.", 1, ["Competitors can copy the code / it is hard to earn money / others may find weaknesses ~~ compet|cop|money|income|profit|weak|secur|vulnerab|malicious"]]
], "Кто должен видеть source code и кто платит?"),

q("7.1", "Artificial Intelligence (AI) is used in many applications.", [
  ["Give two applications of AI.", 2, ["Self-driving / autonomous vehicles ~~ driv|autonom|vehicle|car", "Voice assistants / chatbots ~~ voice|chatbot|assistant|speech|language|translat", "Image or face recognition ~~ image|face|facial|recogni", "Medical diagnosis ~~ medic|diagnos|health", "Computer games ~~ game|chess", "Recommendations / weather prediction / fraud detection ~~ recommend|weather|predict|fraud"]],
  ["Describe one social, one economic and one environmental impact of AI.", 3, ["Social: e.g. people may lose jobs or skills, or be helped by assistive technology ~~ social.*|job|skill|assist|disab|privacy|depend", "Economic: e.g. lower labour costs and higher productivity, but high development cost ~~ econom.*|cost|product|money|profit|wage", "Environmental: e.g. high electricity use for training and data centres, or optimised energy use ~~ environment.*|energy|electric|emission|carbon|pollut|waste"]]
], "Три разных слова: люди, деньги, природа.")
];

BANK[8] = [
q("8.1", "A library stores its data in separate flat files. It wants to move to a relational database.", [
  ["Describe three limitations of the file-based approach.", 3, ["Data redundancy: the same data is stored more than once ~~ redundan|duplicat|repeat|more than once|several", "Data inconsistency: a value is changed in one file but not in another ~~ inconsist|not.*(updat|chang)|different (value|version)|one (file|place)", "Program-data dependence: programs must be changed if the file structure changes ~~ depend|program.*chang|structure", "Difficult to set different access rights / poor security ~~ access|secur|privacy", "Queries need a new program each time ~~ quer|search"]],
  ["Explain how a relational database reduces data redundancy.", 2, ["Data is stored once in separate, linked tables ~~ once|one place|separate|linked|table", "Tables are joined with primary and foreign keys instead of repeating the data ~~ key|relationship|join|link"]]
], "Что будет, если адрес читателя записан в трёх файлах, а поменяли в одном?"),

q("8.1", "Database terms have precise meanings.", [
  ["Define the terms entity, tuple and attribute.", 3, ["Entity: an object / person / thing about which data is stored ~~ entity.*(object|person|thing|place|event|something|about|item)", "Tuple: one row / record in a table ~~ tuple.*(row|record|instance)", "Attribute: one column / field / characteristic of an entity ~~ attribute.*(column|field|characteristic|property|data item)"]],
  ["Describe the difference between a primary key, a candidate key and a foreign key.", 3, ["Primary key: the attribute(s) chosen to uniquely identify each tuple ~~ primary.*(unique|identif)", "Candidate key: any attribute(s) that could be the primary key ~~ candidate.*(could|can|possib|potential|any|suitable|be(come)?)", "Foreign key: an attribute in one table that is the primary key of another table ~~ foreign.*(another|other|refer|link|primary)"]],
  ["State the purpose of indexing a field.", 1, ["To make searching for data faster ~~ search|fast|quick|speed|retriev"]]
], "Строка, столбец, вещь. Уникальный, возможный, чужой."),

q("8.1", "In a school, each student can join many clubs and each club can have many students.", [
  ["State the type of relationship between STUDENT and CLUB.", 1, ["Many-to-many ~~ many.?(to|-|:).?many|m ?: ?(m|n)"]],
  ["Explain how this relationship is implemented in a relational database.", 3, ["A third / link table is created, e.g. MEMBERSHIP ~~ (link|third|junction|new|another|extra|intermediate|join).*(table|entity)", "It contains the primary keys of both tables as foreign keys ~~ foreign|(both|two|student.*club).*(key|id)", "This gives two one-to-many relationships ~~ one.?(to|-|:).?many|1 ?: ?m"]],
  ["Explain what is meant by referential integrity in this database.", 2, ["Every foreign key value must match an existing primary key value ~~ foreign.*(match|exist|primary|correspond)|exist", "so a membership cannot refer to a student who does not exist ~~ (cannot|can't|prevent|not|no).*(exist|delet|orphan|add)"]]
], "Напрямую many-to-many сделать нельзя. Что поставить посередине?"),

q("8.1", "Databases are normalised to reduce data redundancy.", [
  ["State the condition a table must meet to be in each form:\n(i) First Normal Form (1NF)\n(ii) Second Normal Form (2NF)\n(iii) Third Normal Form (3NF)", 3, ["1NF: no repeating groups of attributes / all values are atomic ~~ repeat|atomic|single value", "2NF: in 1NF and no partial key dependencies ~~ partial|(whole|full|entire).*key", "3NF: in 2NF and no non-key (transitive) dependencies ~~ transitive|non.?key"]],
  ["Give two benefits of a normalised database.", 2, ["Less duplicated data / storage ~~ duplicat|redundan|storage|repeat", "Data is consistent, because each value is updated in one place ~~ consist|updat|one place|once|anomal|integrity", "Easier to maintain / query ~~ maint|query|queries|search"]]
], "Повторяющиеся группы, частичные зависимости, транзитивные зависимости."),

q("8.1", "A repair shop stores its jobs in one table:\n```\nJOB(JobID, Date, CustomerID, CustomerName, Phone,\n    PartID, PartName, Price, Quantity)\n```\nOne job is for one customer and can use many parts. One part can be used in many jobs.", [
  ["Explain why the table is not in Third Normal Form (3NF).", 2, ["There is a repeating group: several parts for each job ~~ repeat|many parts|several|partial", "CustomerName / Phone depend on CustomerID, not on the primary key (non-key dependency) ~~ customer.*depend|depend.*customer|transitive|non.?key"]],
  ["Write the normalised design in 3NF. Underline is not needed: write PK after each primary key attribute.", 5, ["CUSTOMER(CustomerID PK, CustomerName, Phone) ~~ customer ?\\([^)]*customer ?id[^)]*name[^)]*phone", "PART(PartID PK, PartName, Price) ~~ part ?\\([^)]*part ?id[^)]*name[^)]*price", "JOB(JobID PK, Date, CustomerID) ~~ job ?\\([^)]*job ?id[^)]*date[^)]*customer ?id[^)]*\\)", "A link table with JobID and PartID, e.g. JOB_PART ~~ job.{0,8}part ?\\(|part.{0,8}job ?\\(|\\([^)]*job ?id[^)]*part ?id", "Quantity is in the link table with the composite key JobID + PartID ~~ \\([^)]*job ?id[^)]*part ?id[^)]*quantity|\\([^)]*part ?id[^)]*job ?id[^)]*quantity"]]
], "Получится четыре таблицы. Quantity зависит и от job, и от part."),

q("8.2", "A Database Management System (DBMS) solves many problems of a file-based approach.", [
  ["Describe the purpose of each feature:\n(i) data dictionary\n(ii) logical schema\n(iii) access rights", 3, ["Data dictionary: stores metadata, e.g. table names, field names, data types, relationships ~~ metadata|data about|(field|table).*(name|type)|structure", "Logical schema: the overall design / view of the database, independent of the DBMS or storage ~~ (schema|\\(ii\\)).*(design|overview|view|model|structure|relationship)", "Access rights: control which users can view or change which data ~~ (access|\\(iii\\)).*(user|who|view|read|chang|certain)"]],
  ["Describe the purpose of the developer interface and the query processor.", 2, ["Developer interface: lets a developer create tables, forms, reports and queries ~~ developer.*(creat|writ|build|design|table|form|report|command)", "Query processor: interprets and runs the queries (SQL) and returns results ~~ (query processor|processor).*(interpret|execut|run|process|result|search|sql)"]],
  ["Describe how a DBMS helps to keep the data safe.", 2, ["Automatic back-ups can be scheduled ~~ back-?up", "User accounts and passwords / different views for users ~~ account|password|view|access|permission", "Encryption of the data ~~ encrypt"]]
], "Dictionary описывает данные, а не хранит их."),

q("8.3", "A cinema database includes this table:\n```\nFILM(FilmID, Title, Duration, ReleaseDate, StudioID)\n```\nFilmID and StudioID are strings of up to 6 characters. StudioID is the primary key of the table STUDIO. Duration is a whole number of minutes.", [
  ["Write a Structured Query Language (SQL) script to create the table FILM.", 6, ["CREATE TABLE FILM ( … ); ~~ create table film", "FilmID and Title with VARCHAR / CHARACTER ~~ filmid (varchar|char)", "Duration INTEGER ~~ duration int", "ReleaseDate DATE ~~ releasedate date", "PRIMARY KEY (FilmID) ~~ primary key", "FOREIGN KEY (StudioID) REFERENCES STUDIO(StudioID) ~~ foreign key.*references studio"]],
  ["Write an SQL command to add a field called AgeRating, which stores a whole number, to the table.", 2, ["ALTER TABLE FILM ~~ alter table film", "ADD AgeRating INTEGER; ~~ add agerating int"]]
], "CREATE TABLE имя (поле тип, …, PRIMARY KEY (…), FOREIGN KEY (…) REFERENCES …)."),

q("8.3", "A cinema database has these tables:\n```\nFILM(FilmID, Title, Duration, ReleaseDate, StudioID)\nSTUDIO(StudioID, StudioName, Country)\n```", [
  ["Write an SQL query to show the titles of all films longer than 120 minutes, in alphabetical order.", 3, ["SELECT Title FROM FILM ~~ select (film\\.)?title from film", "WHERE Duration > 120 ~~ where (film\\.)?duration ?> ?120", "ORDER BY Title (ASC) ~~ order by (film\\.)?title"]],
  ["Write an SQL query to show the title and studio name of every film made in 'Serbia'.", 4, ["SELECT Title, StudioName ~~ select .*title.*studioname|select .*studioname.*title", "FROM FILM INNER JOIN STUDIO (or FROM FILM, STUDIO) ~~ from (film|studio) ?(inner join|,|join)", "ON FILM.StudioID = STUDIO.StudioID ~~ (film\\.studioid ?= ?studio\\.studioid|studio\\.studioid ?= ?film\\.studioid)", "WHERE Country = 'Serbia' ~~ country ?= ?.?serbia"]],
  ["Write an SQL query to show the number of films made by each studio, using StudioID.", 3, ["SELECT StudioID, COUNT(FilmID) ~~ count ?\\(", "FROM FILM ~~ from film", "GROUP BY StudioID ~~ group by (film\\.)?studioid"]]
], "«Each studio» почти всегда значит GROUP BY."),

q("8.3", "The cinema database also has this table:\n```\nBOOKING(BookingID, FilmID, CustomerName, Seats, Paid)\n```\nPaid is a Boolean value.", [
  ["Write an SQL command to add a booking with ID 'B207' for film 'F12': customer Ana Petrovic, 3 seats, paid.", 2, ["INSERT INTO BOOKING ~~ insert into booking", "VALUES ('B207', 'F12', 'Ana Petrovic', 3, TRUE); ~~ values ?\\(.*b207.*f12.*(3).*"]],
  ["Write an SQL command to change the number of seats in booking 'B207' to 4.", 3, ["UPDATE BOOKING ~~ update booking", "SET Seats = 4 ~~ set seats ?= ?.?4", "WHERE BookingID = 'B207' ~~ where bookingid ?= ?.?b207"]],
  ["Write an SQL command to delete all bookings that have not been paid.", 2, ["DELETE FROM BOOKING ~~ delete from booking", "WHERE Paid = FALSE ~~ where (paid ?= ?.?(false|0|no)|not paid)"]],
  ["Explain the difference between a Data Definition Language (DDL) and a Data Manipulation Language (DML).", 2, ["DDL creates / changes the structure of the database ~~ ddl.*(creat|structure|table|defin|alter)", "DML queries / changes the data stored in it ~~ dml.*(quer|data|insert|updat|delet|search|select)"]]
], "INSERT INTO … VALUES, UPDATE … SET … WHERE, DELETE FROM … WHERE.")
];

/* Chapters. bg = band colour, on = text colour on it */
const YT = id => "https://www.youtube.com/watch?v=" + id;
const YS = s => "https://www.youtube.com/results?search_query=" + encodeURIComponent(s);
const CH = [
 { n:1, s:"Info", t:"Information representation", ru:"Как числа, текст, картинки и звук превращаются в биты", bg:"#e23d28", on:"#fff", subs:{ "1.1":"Data representation", "1.2":"Multimedia", "1.3":"Compression" },
   v:[["Representing numbers and letters with binary", YT("1GSjbWt0c9M")]] },
 { n:2, s:"Networks", t:"Communication", ru:"Сети, устройства, адреса и путь страницы до твоего браузера", bg:"#1b62f0", on:"#fff", subs:{ "2.1":"Networks and the internet" },
   v:[["Computer networks", YT("3QhU9jd03a0")]] },
 { n:3, s:"Hardware", t:"Hardware", ru:"Принтеры, диски, память, датчики и логические элементы", bg:"#ff9a26", on:"#1a1730", subs:{ "3.1":"Computers and their components", "3.2":"Logic gates and logic circuits" },
   v:[["Registers and RAM", YT("fpnE6UAfbtU")], ["Memory and storage", YT("TQCr9RV7twk")]] },
 { n:4, s:"CPU", t:"Processor fundamentals", ru:"Регистры, шины, fetch-execute, assembly и маски", bg:"#6a3df0", on:"#fff", subs:{ "4.1":"CPU architecture", "4.2":"Assembly language", "4.3":"Bit manipulation" },
   v:[["The central processing unit", YT("FZGugFqdr60")]] },
 { n:5, s:"Software", t:"System software", ru:"Операционная система, утилиты, компиляторы и IDE", bg:"#35c3ee", on:"#1a1730", subs:{ "5.1":"Operating systems", "5.2":"Language translators" },
   v:[["Operating systems (поиск)", YS("Crash Course Computer Science 18 Operating Systems")]] },
 { n:6, s:"Security", t:"Security, privacy and data integrity", ru:"Угрозы, защита, validation, verification и parity", bg:"#0a7f4f", on:"#fff", subs:{ "6.1":"Data security", "6.2":"Data integrity" },
   v:[["Cybersecurity (поиск)", YS("Crash Course Computer Science 31 Cybersecurity")]] },
 { n:7, s:"Ethics", t:"Ethics and ownership", ru:"Профессиональная этика, лицензии и влияние ИИ", bg:"#ff86b8", on:"#1a1730", subs:{ "7.1":"Ethics and ownership" }, v:[] },
 { n:8, s:"Databases", t:"Databases", ru:"Ключи, нормализация, DBMS и SQL", bg:"#12b3a2", on:"#1a1730", subs:{ "8.1":"Database concepts", "8.2":"DBMS", "8.3":"DDL and DML" }, v:[] }
];
const WORDS = { state:"Один короткий факт, без объяснения.", give:"Короткий факт или пример из памяти.", identify:"Назови или выбери. Объяснять не нужно.", define:"Точное значение термина.", describe:"Черты и шаги: что происходит и как.", explain:"Причина и следствие: добавь «because» или «so».", calculate:"Покажи working, за него дают отдельные баллы.", convert:"Запиши число в другой системе, working не помешает.", justify:"Выбор плюс доводы за него.", write:"Нужен точный синтаксис.", show:"Приведи результат по шагам.", trace:"Пройди программу строчка за строчкой.", represent:"Запиши значение в нужном формате.", perform:"Выполни и покажи working.", use:"Примени именно этот метод." };
for (const c in BANK) BANK[c].forEach((x, i) => { x.ch = +c; x.id = c + "-" + (i + 1); x.max = x.parts.reduce((a, p) => a + p[1], 0); });
