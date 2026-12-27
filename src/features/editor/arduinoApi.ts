/** The Arduino names the editor suggests and colours. */

export interface ApiEntry {
  name: string;
  /** Shown beside the name, e.g. `void pinMode(pin, mode)`. */
  signature: string;
  doc: string;
  /** Snippet for the arguments. Absent for names that are not called. */
  args?: string;
  /** Returns nothing, so a call is a statement of its own. */
  isVoid?: boolean;
}

/** `returns` is the type; `args` replaces the plain placeholders made from `params`. */
function fn(returns: string, name: string, params: string, doc: string, args?: string): ApiEntry {
  const names = params ? params.split(', ') : [];
  return {
    name,
    signature: `${returns} ${name}(${params})`,
    doc,
    args: args ?? names.map((param, i) => `\${${i + 1}:${param}}`).join(', '),
    isVoid: returns === 'void',
  };
}

const PIN_MODES = '${2|OUTPUT,INPUT,INPUT_PULLUP|}';

export const FUNCTIONS: ApiEntry[] = [
  fn('void', 'pinMode', 'pin, mode', 'Sets a pin as an input or an output.', `\${1:pin}, ${PIN_MODES}`),
  fn('void', 'digitalWrite', 'pin, value', 'Turns an output pin on (HIGH) or off (LOW).', '${1:pin}, ${2|HIGH,LOW|}'),
  fn('int', 'digitalRead', 'pin', 'Reads HIGH or LOW from a pin.'),
  fn('int', 'analogRead', 'pin', 'Reads the voltage on an analog pin as 0 to 1023.', '${1:A0}'),
  fn('void', 'analogWrite', 'pin, value', 'Sets a PWM duty cycle from 0 to 255. On the Uno: pins 3, 5, 6, 9, 10 and 11.'),
  fn('void', 'analogReference', 'type', 'Sets the voltage that analogRead reports as 1023.', '${1|DEFAULT,INTERNAL,EXTERNAL|}'),
  fn('void', 'delay', 'ms', 'Waits for a number of milliseconds.', '${1:1000}'),
  fn('void', 'delayMicroseconds', 'us', 'Waits for a number of microseconds.', '${1:10}'),
  fn('unsigned long', 'millis', '', 'Milliseconds since the board started.'),
  fn('unsigned long', 'micros', '', 'Microseconds since the board started.'),
  fn('long', 'map', 'value, fromLow, fromHigh, toLow, toHigh', 'Scales a number from one range to another.', '${1:value}, ${2:0}, ${3:1023}, ${4:0}, ${5:255}'),
  fn('T', 'constrain', 'x, low, high', 'Keeps a number between two limits.'),
  fn('T', 'min', 'a, b', 'The smaller of two numbers.'),
  fn('T', 'max', 'a, b', 'The larger of two numbers.'),
  fn('T', 'abs', 'x', 'The number without its sign.'),
  fn('T', 'sq', 'x', 'The number times itself.'),
  fn('double', 'sqrt', 'x', 'The square root.'),
  fn('double', 'pow', 'base, exponent', 'Raises a number to a power.'),
  fn('long', 'random', 'min, max', 'A random number from min up to, but not including, max.'),
  fn('void', 'randomSeed', 'seed', 'Starts the random numbers at a different place.', '${1:analogRead(A0)}'),
  fn('void', 'tone', 'pin, frequency', 'Plays a note, in hertz, until noTone.'),
  fn('void', 'noTone', 'pin', 'Stops the note on a pin.'),
  fn('unsigned long', 'pulseIn', 'pin, value', 'Measures the length of a pulse in microseconds.', '${1:pin}, ${2|HIGH,LOW|}'),
  fn('void', 'shiftOut', 'dataPin, clockPin, bitOrder, value', 'Sends a byte one bit at a time.', '${1:dataPin}, ${2:clockPin}, ${3|MSBFIRST,LSBFIRST|}, ${4:value}'),
  fn('byte', 'shiftIn', 'dataPin, clockPin, bitOrder', 'Reads a byte one bit at a time.', '${1:dataPin}, ${2:clockPin}, ${3|MSBFIRST,LSBFIRST|}'),
  fn('void', 'attachInterrupt', 'interrupt, function, mode', 'Calls a function when a pin changes. On the Uno: pins 2 and 3.', 'digitalPinToInterrupt(${1:2}), ${2:function}, ${3|CHANGE,RISING,FALLING,LOW|}'),
  fn('void', 'detachInterrupt', 'interrupt', 'Stops calling the function of an interrupt.', 'digitalPinToInterrupt(${1:2})'),
  fn('void', 'interrupts', '', 'Allows interrupts again.'),
  fn('void', 'noInterrupts', '', 'Holds back interrupts.'),
];

const constant = (name: string, doc: string): ApiEntry => ({ name, signature: name, doc });

export const CONSTANTS: ApiEntry[] = [
  constant('HIGH', 'On: 5 V on the Uno.'),
  constant('LOW', 'Off: 0 V.'),
  constant('INPUT', 'Pin mode: read the pin.'),
  constant('OUTPUT', 'Pin mode: drive the pin.'),
  constant('INPUT_PULLUP', 'Pin mode: read the pin, HIGH unless it is connected to GND.'),
  constant('LED_BUILTIN', 'The pin of the LED on the board: 13 on the Uno.'),
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => constant(`A${n}`, `Analog pin ${n}.${n > 5 ? ' Not on the Uno.' : ''}`)),
  constant('MSBFIRST', 'Bit order: highest bit first.'),
  constant('LSBFIRST', 'Bit order: lowest bit first.'),
  constant('CHANGE', 'Interrupt when the pin changes.'),
  constant('RISING', 'Interrupt when the pin goes from LOW to HIGH.'),
  constant('FALLING', 'Interrupt when the pin goes from HIGH to LOW.'),
];

const PRINT = [
  fn('size_t', 'print', 'value', 'Prints text or a number.'),
  fn('size_t', 'println', 'value', 'Prints text or a number, then starts a new line.'),
];

/** Members of the objects that exist in every sketch, and of the classes a sketch makes objects from. */
export const MEMBERS: Record<string, ApiEntry[]> = {
  Serial: [
    fn('void', 'begin', 'baud', 'Starts the serial port. Call it in setup.', '${1:9600}'),
    ...PRINT,
    fn('int', 'available', '', 'How many bytes are waiting to be read.'),
    fn('int', 'read', '', 'Reads one byte, or -1 when there is none.'),
    fn('int', 'peek', '', 'Looks at the next byte without taking it.'),
    fn('size_t', 'write', 'value', 'Sends a raw byte.'),
    fn('long', 'parseInt', '', 'Reads the next whole number.'),
    fn('float', 'parseFloat', '', 'Reads the next decimal number.'),
    fn('String', 'readString', '', 'Reads text until none arrives for a second.'),
    fn('String', 'readStringUntil', 'terminator', 'Reads text up to a character.', "'${1:\\\\n}'"),
    fn('void', 'setTimeout', 'ms', 'How long the read functions wait for data.'),
    fn('void', 'flush', '', 'Waits until everything has been sent.'),
  ],
  Wire: [
    fn('void', 'begin', '', 'Joins the I2C bus.'),
    fn('void', 'beginTransmission', 'address', 'Starts a message to a device.', '${1:0x27}'),
    fn('byte', 'endTransmission', '', 'Sends the message. 0 means it worked.'),
    fn('byte', 'requestFrom', 'address, count', 'Asks a device for bytes.'),
    fn('size_t', 'write', 'value', 'Adds a byte to the message.'),
    fn('int', 'available', '', 'How many bytes are waiting to be read.'),
    fn('int', 'read', '', 'Reads one byte.'),
  ],
  Servo: [
    fn('byte', 'attach', 'pin', 'Connects the servo to a pin.', '${1:9}'),
    fn('void', 'write', 'angle', 'Turns the servo to an angle from 0 to 180.', '${1:90}'),
    fn('void', 'writeMicroseconds', 'us', 'Sets the pulse length: 1500 is the middle.', '${1:1500}'),
    fn('int', 'read', '', 'The last angle written.'),
    fn('bool', 'attached', '', 'Whether the servo is connected to a pin.'),
    fn('void', 'detach', '', 'Frees the pin.'),
  ],
  LiquidCrystal: [
    fn('void', 'begin', 'columns, rows', 'Sets the size of the display.', '${1:16}, ${2:2}'),
    ...PRINT,
    fn('void', 'setCursor', 'column, row', 'Moves to a position. Both count from 0.', '${1:0}, ${2:0}'),
    fn('void', 'clear', '', 'Clears the display.'),
    fn('void', 'home', '', 'Moves to the top left.'),
  ],
  LiquidCrystal_I2C: [
    fn('void', 'init', '', 'Starts the display.'),
    fn('void', 'backlight', '', 'Turns the backlight on.'),
    fn('void', 'noBacklight', '', 'Turns the backlight off.'),
    ...PRINT,
    fn('void', 'setCursor', 'column, row', 'Moves to a position. Both count from 0.', '${1:0}, ${2:0}'),
    fn('void', 'clear', '', 'Clears the display.'),
    fn('void', 'home', '', 'Moves to the top left.'),
  ],
  DHT: [
    fn('void', 'begin', '', 'Starts the sensor.'),
    fn('float', 'readTemperature', '', 'The temperature in °C, or NAN if the reading failed.'),
    fn('float', 'readHumidity', '', 'The relative humidity in %, or NAN if the reading failed.'),
  ],
  String: [
    fn('unsigned int', 'length', '', 'How many characters the text has.'),
    fn('long', 'toInt', '', 'The text as a whole number.'),
    fn('float', 'toFloat', '', 'The text as a decimal number.'),
    fn('void', 'trim', '', 'Removes spaces from both ends.'),
    fn('int', 'indexOf', 'text', 'Where some text starts, or -1.'),
    fn('String', 'substring', 'from, to', 'Part of the text.'),
    fn('bool', 'equals', 'text', 'Whether two texts are the same.'),
    fn('bool', 'startsWith', 'text', 'Whether the text starts with this.'),
  ],
};

/** The members that are objects, so they need no declaration. */
export const OBJECTS = ['Serial', 'Wire'];

export interface CodeSnippet { name: string; doc: string; body: string }

export const SNIPPETS: CodeSnippet[] = [
  { name: 'setup', doc: 'Runs once when the board starts.', body: 'void setup() {\n\t$0\n}' },
  { name: 'loop', doc: 'Runs again and again after setup.', body: 'void loop() {\n\t$0\n}' },
  { name: 'if', doc: 'Runs code when something is true.', body: 'if (${1:condition}) {\n\t$0\n}' },
  { name: 'ifelse', doc: 'Chooses between two pieces of code.', body: 'if (${1:condition}) {\n\t$2\n} else {\n\t$0\n}' },
  { name: 'for', doc: 'Repeats code a number of times.', body: 'for (int ${1:i} = 0; ${1:i} < ${2:10}; ${1:i}++) {\n\t$0\n}' },
  { name: 'while', doc: 'Repeats code while something is true.', body: 'while (${1:condition}) {\n\t$0\n}' },
  { name: 'switch', doc: 'Chooses code by the value of a number.', body: 'switch (${1:value}) {\n\tcase ${2:0}:\n\t\t$0\n\t\tbreak;\n\tdefault:\n\t\tbreak;\n}' },
  { name: 'every', doc: 'Runs code at an interval without delay.', body: 'static unsigned long ${1:last} = 0;\nif (millis() - ${1:last} >= ${2:1000}) {\n\t${1:last} = millis();\n\t$0\n}' },
];

export const DIRECTIVES: CodeSnippet[] = [
  { name: 'include', doc: 'Uses a library.', body: 'include <${1|Servo.h,Wire.h,LiquidCrystal.h,LiquidCrystal_I2C.h,DHT.h,Keypad.h,RTClib.h,Adafruit_NeoPixel.h,Adafruit_SSD1306.h,Adafruit_MPU6050.h|}>' },
  { name: 'define', doc: 'Gives a value a name.', body: 'define ${1:NAME} ${2:value}' },
];

export const KEYWORDS = [
  'bool', 'boolean', 'break', 'byte', 'case', 'char', 'const', 'continue', 'default', 'do', 'double', 'else', 'false', 'float',
  'int', 'long', 'return', 'short', 'static', 'String', 'struct', 'true', 'unsigned', 'void', 'volatile', 'word',
];

/** Names coloured as Arduino functions. */
export const FUNCTION_NAMES = [...new Set([
  'setup', 'loop', 'SPI', 'Servo', ...OBJECTS,
  ...[...FUNCTIONS, ...MEMBERS.Serial, ...MEMBERS.Servo].map((e) => e.name),
])];
