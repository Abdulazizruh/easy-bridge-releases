# Easy Bridge device standard · معيار الأجهزة في Easy Bridge

Version 1 · الإصدار 1

## بالعربية

**لماذا:** يظهر كل جهاز في Easy Bridge بالشكل نفسه ويتصرف بالطريقة نفسها، مهما كانت الإضافة التي جاء منها. مكيف Samsung ومكيف Sensibo ومكيف من Home Assistant تظهر كلها ببطاقة المكيف نفسها، بنفس الأزرار ونفس الأسماء.

**كيف:** لكل نوع جهاز في الجدول أدناه:
- خدمة HomeKit التي يظهر بها في Apple Home (وهي نفسها في Homebridge، لأنه يتكلم HomeKit).
- نوع جهاز Matter المقابل.
- النطاق المقابل في Home Assistant.
- مفاتيح الخصائص القياسية التي تستعملها صفحة التحكم.

**الخيار لصاحب الإضافة** في ملف `easybridge.json`:
- `"behavior": "standard"` (الافتراضي): بطاقة Easy Bridge القياسية لنوع الجهاز، وخصائصك الإضافية بمفاتيح المعيار.
- `"behavior": "own"`: تُعرض خصائصك كما تسميها أنت، بدون مطابقة.

رابط Home Assistant المضمّن في Easy Bridge يتبع هذا المعيار نفسه.

## In English

**Why:** every device in Easy Bridge looks and behaves the same, whichever plugin it comes from. An air conditioner from Samsung, Sensibo or Home Assistant gets the same card, with the same buttons and names.

**How:** each device type below names the HomeKit service it shows in Apple Home (the same in Homebridge, which speaks HomeKit), the matching Matter device type, the matching Home Assistant domain, and the standard feature keys the Control page uses.

**The plugin author chooses** in `easybridge.json`: `"behavior": "standard"` (default) for Easy Bridge's standard card with extra features under the standard keys, or `"behavior": "own"` for features shown under the plugin's own names. Easy Bridge's built-in Home Assistant link follows this standard.

## Device types · أنواع الأجهزة

| Type · النوع | HomeKit / Homebridge | Matter | Home Assistant | Standard features · الخصائص القياسية |
|---|---|---|---|---|
| `outlet` · مقبس | Outlet | On/Off Plug-in Unit | `switch` (outlet) | `power`, `power_draw`, `energy_total`, `child_lock`, `timer_off` |
| `switch` · مفتاح | Switch | On/Off Plug-in Unit | `switch`, `input_boolean` | `power`, `timer_off` |
| `light` · إضاءة | Lightbulb | Dimmable / Color Temperature / Extended Color Light | `light` | `power`, `brightness`, `color_temp`, `color` |
| `ac` · مكيف | HeaterCooler (+ Fanv2) | Room Air Conditioner | `climate` | `power`, `mode`, `target`, `current`, `fan_speed`, `swing_v`, `swing_h`, `quiet`, `turbo`, `sleep`, `display_light`, `humidity` |
| `thermostat` · ثرموستات | Thermostat | Thermostat | `climate` | `mode`, `target`, `current`, `humidity` |
| `fan` · مروحة | Fanv2 | Fan | `fan` | `power`, `fan_speed`, `swing_h` |
| `purifier` · منقي هواء | AirPurifier | Air Purifier | `fan` | `power`, `fan_speed`, `pm25`, `filter_life` |
| `cover` · ستارة | WindowCovering | Window Covering | `cover` | `position` |
| `lock` · قفل | LockMechanism | Door Lock | `lock` | `locked` |
| `sensor` · حساس | TemperatureSensor, HumiditySensor, ContactSensor, MotionSensor, LeakSensor | Temperature, Humidity, Contact, Occupancy sensors | `sensor`, `binary_sensor` | `current`, `humidity`, `contact`, `motion`, `leak`, `battery` |
| `air-quality` · جودة الهواء | AirQualitySensor | Air Quality Sensor | `sensor` | `aqi`, `pm25`, `co2`, `voc` |
| `tv` · تلفزيون | Television | Basic Video Player | `media_player` | `power`, `input`, `volume`, `mute` |
| `washer` · غسالة | Switch + OccupancySensor | Laundry Washer | `sensor` + `switch` | `power`, `state`, `time_left`, `program` |

## Standard feature keys · مفاتيح الخصائص

| Key | Type | Values · القيم |
|---|---|---|
| `power` | bool | on / off · تشغيل / إيقاف |
| `mode` | enum | `off`, `cool`, `heat`, `auto`, `dry`, `fan` |
| `target` | number | °, step 0.5 or 1 · الحرارة المطلوبة |
| `current` | reading | ° · الحرارة الحالية |
| `fan_speed` | enum | `auto`, `quiet`, `low`, `medium`, `high`, `turbo` |
| `swing_v`, `swing_h` | bool or enum | on / off, or positions · تأرجح عمودي وأفقي |
| `quiet`, `turbo`, `sleep`, `display_light`, `child_lock` | bool | — |
| `brightness` | number | 0–100 % |
| `color_temp` | number | Kelvin |
| `position` | number | 0–100 % (0 closed · مغلقة) |
| `locked` | bool | — |
| `humidity` | reading | % |
| `pm25`, `co2`, `voc`, `aqi` | reading | µg/m³, ppm, ppb, index |
| `power_draw` | reading | W |
| `energy_total` | reading | kWh |
| `timer_off` | number | minutes · دقائق |

A feature outside this list keeps its own key and label, and shows under «more» on the device card. · الخاصية التي ليست في القائمة تبقى باسمها، وتظهر تحت «المزيد» في بطاقة الجهاز.
