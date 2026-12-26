// Pico's local dialogue. The UI executes actions and owns state. Only the checker
// may verify a circuit. These functions never mutate a lesson, wire or message.
(function () {
  "use strict";

  const partNames = {
    "wokwi-pushbutton": "Button", "wokwi-potentiometer": "Pot",
    "wokwi-servo": "Servo", "wokwi-photoresistor-sensor": "LDR",
    "wokwi-hc-sr04": "HC-SR04", "wokwi-dht22": "DHT22",
    "wokwi-ssd1306":"OLED", "wokwi-rgb-led":"RGB LED", "wokwi-lcd1602":"LCD",
    "board-ssd1306": "OLED", "wokwi-relay-module": "Relay"
  };

  function pinLabel(ref, lesson) {
    const [id, pin] = ref.split(":");
    const parts = lesson.rightPane.canvas.starterDiagram.parts;
    const part = parts.find(p => p.id === id);
    if (!part || !pin) return ref;
    switch (part.type) {
      case "wokwi-arduino-uno": return "Uno " + (/^\d+$/.test(pin) ? "D" : "") + pin;
      case "board-esp32-devkit-c-v4":
      case "wokwi-esp32-devkit-v1":
        if(pin==='GND.3') return "ESP32 GND.3 (pad GND.1)";
        if(pin==='5V') return "ESP32 5V (VIN)";
        return "ESP32 " + (/^\d+$/.test(pin) ? "GPIO " : "") + pin;
      case "board-ssd1306": return "OLED " + pin + ({SDA:" (DATA)",SCL:" (CLK)",VCC:" (VIN)"}[pin] || "");
      case "wokwi-breadboard-half":
      case "wokwi-breadboard":
        if (/^[tb][pn]\./.test(pin)) return `${pin[1] === "p" ? "+" : "−"} rail ${pin}`;
        return "Hole " + pin;
      case "wokwi-led": {
        const others = parts.filter(p => p.type === part.type && p.id !== id);
        const which = others.length ? part.attrs?.color || id : "";
        const prefix = others.some(p => p.attrs?.color === which) ? id : which;
        const leg = pin === "A" ? "anode (+)" : "cathode (−)";
        return `${prefix} LED ${leg}`.trim();
      }
      case "wokwi-resistor": {
        const label = /^r\d+$/.test(id) ? id.toUpperCase() : id;
        return `resistor ${label} lead ${pin}`;
      }
      case "wokwi-buzzer": return pin === "2" ? "Buzzer 2 (+)" : "Buzzer 1 (−)";
      default: return `${partNames[part.type] || id} ${pin}`;
    }
  }

  function instruction(ctx) {
    const {lesson, wiringSteps, wireIndex, pending} = ctx;
    const wire = wiringSteps[wireIndex];
    if (!wire) return "Run a wiring check before moving on.";
    const from = pinLabel(wire.from, lesson);
    const to = pinLabel(wire.to, lesson);
    if (pending === wire.from) return `Now click ${to} to finish the wire.`;
    if (pending === wire.to) return `Now click ${from} to finish the wire.`;
    if (pending) return `Cancel that wire first. Start at ${from}.`;
    return `Click ${from}, then ${to}.`;
  }

  // A short observation to make before the learner touches the circuit.
  const warmups = {
    "m0-l1-breadboard": "See the red rail? Its holes share a metal strip underneath.",
    "m0-l2-complete-circuit": "Find the longer LED leg (+). Current needs a closed loop to GND.",
    "m0-l3-ohm-series-parallel": "Give each parallel LED branch its own series resistor.",
    "m1-l1-blink-external-led": "Find D8 at the top of the Uno. That pin will control your LED.",
    "m1-l2-traffic-light": "Find D10, D9, and D8 on the Uno. Match each color wire to its constant.",
    "m1-l3-led-chaser": "Five LEDs sit on D2 through D6. Watch the loop index stop before 5.",
    "m2-l1-button-pullup": "Spot the four button pins. Connect the diagonal pair 1.l and 2.r.",
    "m2-l2-debounced-toggle": "One button press can chatter for ~5 ms. How can millis() filter bounce?",
    "m2-l3-pedestrian-crossing": "Match 9600 baud in Serial.begin() and walk LED on D7.",
    "m3-l1-potentiometer": "The middle pin is SIG. Turn the knob to send 0–5 V into A0.",
    "m3-l2-fade-and-rgb": "Look for the ~ mark beside PWM pins D9, D10, D11.",
    "m3-l3-night-light": "Find AO on the LDR module. Darker light raises its output voltage.",
    "m4-l1-melody-buzzer": "A passive buzzer needs a changing signal on D8. What sets the pitch?",
    "m4-l2-servo-dial": "Find the servo’s PWM pin on D9. Pulse width sets the angle.",
    "m4-l3-parking-sensor": "Sound travels out and back. How far does it go in one trip?",
    "m5-l1-dht22": "Connect DHT22 SDA to D2. Check the sensor type constant in code.",
    "m5-l2-lcd-i2c": "Wire I2C LCD SDA/SCL to A4/A5 at address 0x27.",
    "m5-l3-oled-weather": "Find DATA and CLK on the OLED. Remember display.display() flushes RAM.",
    "m6-l1-intruder-alarm": "PIR OUT drives HIGH for 3 s. Set D2 as an INPUT, never OUTPUT.",
    "m6-l2-keypad-door-lock": "Wire rows R1–R4 to D9..D6 and cols C1–C3 to D5..D3.",
    "m6-l3-gas-alarm-relay": "Wire warning beacon through relay COM and Normally Open (NO).",
    "m7-l1-port-registers": "Find D13 on the Uno. On ATmega328P Port B, D13 is bit 5 (PB5).",
    "m7-l2-timers-interrupts": "Timer1 CTC toggles D13 every 1 s while volatile INT0 reads D2.",
    "m7-l3-inline-assembly": "Use DDRB I/O 0x04 to configure direction and PORTB I/O 0x05 to switch D13.",
    "m8-l1-esp32-pins-blink": "Find D2 and 3V3. Avoid input-only GPIO 34–39 for driving LEDs.",
    "m8-l2-esp32-voltage-divider": "Step 5 V HC-SR04 ECHO down with 1 kΩ + 2 kΩ resistors to protect D18.",
    "m8-l3-esp32-adc-pwm": "Power the potentiometer strictly from 3V3, never 5 V VIN, into D34.",
    "m9-l1-wifi-web-led": "Notice ESP32 soft-AP defaults to 192.168.4.1 and needs server.handleClient().",
    "m9-l2-camera-doorbell": "Configure doorbell button D13 with INPUT_PULLUP. Keep frames local in RAM.",
    "m9-l3-mqtt-capstone": "Match exact publish topic lab/temp and subscribe topic lab/led."
  };

  function intro(ctx) {
    const {lesson, stepIndex, faultPlanted} = ctx;
    const steps = lesson.leftPane.steps;
    const probe = steps.measure.probePoints[0];
    switch (stepIndex) {
      case 1: return `Make a prediction in ${steps.calculate.unit}. I can help you work it out.`;
      case 2: return instruction(ctx);
      case 3: return probe ? `Start at ${pinLabel(probe, lesson)}. What reading do you expect?`
        : "What would you measure to test your prediction?";
      case 4: return "Compare your prediction with the expected range. What could explain a difference?";
      case 5: return faultPlanted ? "Trace the fault one connection at a time. Could it be in the code?"
        : "Compare the fault description with your build. What changed?";
      case 6: return "Try this variation on your own. What needs to change in your design?";
      default: return "Hi, I’m Pico! " + (warmups[lesson.id] || "Start with the theory, then ask me to guide your wiring.");
    }
  }

  function why(wire, lesson) {
    return `${pinLabel(wire.from, lesson)} → ${pinLabel(wire.to, lesson)}. ${wire.why}`;
  }

  function wiringStatus(ctx) {
    return window.checkLessonWiring?.(ctx.lesson, ctx.wires ?? []);
  }

  function languageInfo(lesson) {
    const names = {
      "arduino-cpp": "Arduino C++", "bare-metal-c": "bare-metal C",
      "avr-assembly": "AVR assembly", "micropython": "MicroPython", "esp-idf-c": "ESP-IDF C"
    };
    const available = lesson.supportedLanguages.map(id => names[id] || id).join(", ");
    const detail = lesson.board.includes("esp32")
      ? "Arduino and ESP-IDF use different GPIO functions. MicroPython uses Pin objects."
      : "Arduino wraps pin operations in functions. Bare-metal C edits registers and AVR assembly addresses the CPU directly.";
    return `${detail} This lab offers ${available}.`;
  }

  // Common questions about physical parts, independent of the active wire.
  const concepts = [
    [/\b(breadboard|rail|columns?|holes?|clip|trench|gap)\b/, "Each set of five holes in a column shares a metal clip. The center gap separates the two halves. Rails run along the edges."],
    [/\b(gnd|ground|return path)\b/, "GND is the 0 V reference. Current also needs a path back to the supply. Trace that path from the component to the board."],
    [/\b(vcc|power pin)\b/, "VCC is the supply pin. Use the voltage marked for this part in the lesson and connect its ground to the board’s GND."],
    [/\b(short|shorted|shorting)\b/, "A short is an unintended low-resistance path. Never join a supply pin directly to GND. Check for leads sharing a breadboard clip."],
    [/\b(parallel|series)\b/, "Series parts share current. Parallel branches share voltage. Give each parallel LED branch its own series resistor."],
    [/\b(resistors?|resistance|ohms?)\b/, "A resistor limits current and works either way around. For an LED, subtract its forward voltage from the supply, then divide by the resistance in ohms to get amps."],
    [/\b(leds?|anode|cathode|longer leg|shorter leg)\b/, "An LED is a light-emitting diode. Current enters the long leg, the anode (+), and leaves the short leg, the cathode (−). Keep a resistor in series."],
    [/\b(current|amps?|milliamps?|ma)\b/, "Current is the flow of electric charge around a closed path. We measure it in amps. One amp is 1,000 milliamps (mA)."],
    [/\b(voltage|volts?)\b/, "Voltage is the electrical potential difference between two points. In these labs, GND is the 0 V reference."],
    [/\b(circuit|closed loop)\b/, "A circuit needs a path from the source, through the parts, and back to the source. Trace a route back to GND."],
    [/\b(debounce|debouncing|bounce)\b/, "Button contacts can briefly open and close several times. Wait for a stable reading before counting a new press."],
    [/\b(pull.?up|input_pullup)\b/, "A pull-up resistor holds an idle input HIGH. A button connecting the input to GND makes it read LOW when pressed."],
    [/\b(floating|pull.?down)\b/, "A floating input has no defined voltage. A pull-down holds it at 0 V until the switch connects it to the supply."],
    [/\b(button|pushbutton|switch)\b/, "Pins 1.l and 1.r are always joined. Pressing bridges group 1 to group 2. Find the diagonal pair 1.l and 2.r."],
    [/\b(buzzer|tone|piezo)\b/, "The buzzer’s pin 2 is positive and pin 1 goes to GND. A passive piezo needs a repeating signal. Its frequency sets the pitch."],
    [/\b(servo|pwm)\b/, "The servo reads the width of a pulse on PWM relative to its GND. A 1.5 ms pulse centers the simulated servo."],
    [/\b(ldr|ao|photoresistor|light sensor)\b/, "The LDR module’s AO pin gives a varying voltage. DO only indicates which side of a threshold the light level falls on."],
    [/\b(pot|potentiometer|wiper|sig)\b/, "The outer legs span VCC and GND. The middle contact, called the wiper, sends a voltage between those limits through SIG."],
    [/\b(ddrb|portb|pinb|pb5)\b/, "On the Uno, DDRB selects direction, PORTB sets output levels, and PINB reads the pins. PB5 corresponds to D13."],
    [/\b(trig|echo|sonar|ultrasonic|hc-?sr04)\b/, "TRIG starts the ultrasonic pulse. ECHO times the round trip. Multiply the elapsed time by the speed of sound and divide by two."],
    [/\b(dht22?|humidity)\b/, "The DHT22 uses a single data wire marked SDA. It has its own protocol and doesn’t share the OLED’s I²C bus."],
    [/\b(oled|i2c|i²c|sda|scl)\b/, "The OLED uses SDA for data and SCL for clock. Each display on a shared I²C bus needs a distinct address."],
    [/\b(relay|active.low)\b/, "The simulated relay is active LOW. Pulling IN low closes the normally open contact between COM and NO."],
    [/\b(mqtt|broker|topic)\b/, "An MQTT broker routes published messages to clients subscribed to a topic. This local preview doesn’t send messages to a broker."],
    [/\b(gpio|digital pin)\b/, "A GPIO is a general-purpose input or output pin. Set it as an input to read a signal, or use an output-capable pin to drive one."]
  ];

  // Answer pin questions using the current diagram, including multiple LEDs or
  // identical components. Never substitute a similarly numbered board pin.
  function findPin(q, ctx, locate=false) {
    const {lesson, wiringSteps} = ctx;
    const parts = lesson.rightPane.canvas.starterDiagram.parts;
    const refs = [...new Set(wiringSteps.flatMap(w => [w.from, w.to]))];
    const tokens = q.split(/[\s,?!]+/);
    const explicit = refs.find(ref => tokens.includes(ref.toLowerCase()));
    const pin = q.match(/\b(?:pin\s*(?:number\s*|#\s*)?|gpio\s*|d)(\d+)\b/);
    const signal = q.match(/\b(a[0-5]|trig|echo|vcc|sda|scl|sig|pwm|ao|gnd(?:\.\d)?|3v3|5v|[tb][pn]\.\d+|\d+[tb]\.[a-j])\b/);
    const leg = /\b(anode|positive|longer leg)\b/.test(q) ? "A"
      : /\b(cathode|negative|shorter leg)\b/.test(q) ? "C" : "";
    const name = q.match(/\b(red|green|yellow|blue|oled|dht22|servo|relay|buzzer|button|ldr|pot|r\d+)\b/)?.[1];
    const type = /\bled\b/.test(q) ? "wokwi-led" : /\bresistor\b/.test(q) ? "wokwi-resistor" : "";
    if (!explicit && !pin && !signal && !leg && !name && !type) return;
    const targets = refs.filter(ref => {
      if (explicit) return ref === explicit;
      const [id, terminal] = ref.split(":");
      const label = pinLabel(ref, lesson).toLowerCase();
      if (pin && name !== "buzzer") return terminal.replace(/^D/,'') === pin[1] && /^(uno|esp32) /.test(label);
      const matchingColor = name && parts.some(p => p.id === id && p.attrs?.color === name);
      if (name && !matchingColor && !label.startsWith(name + " ") && id.toLowerCase() !== name) return false;
      if (type && !name && !parts.some(p => p.id === id && p.type === type)) return false;
      if (pin) return terminal === pin[1];
      if (signal) return terminal.toLowerCase() === signal[1] || (signal[1] === "gnd" && terminal.startsWith("GND."));
      return !leg || terminal === leg;
    });
    if(locate) {
      if(targets.length===1) return targets[0];
      const current = wiringSteps[ctx.wireIndex];
      return targets.find(t=>current && (t===current.from || t===current.to));
    }
    if (pin && !targets.length) return `Pin ${pin[1]} isn’t in this wiring plan. ${instruction(ctx)}`;
    const links = wiringSteps.filter(w => targets.includes(w.from) || targets.includes(w.to));
    if (!links.length) return;
    if (links.length === 1) return why(links[0], lesson);
    if (type && !name && links.length > 3) return "Which component? Include its color or label, such as “R1”, in your question.";
    // Trace an LED's series resistor back to the board as well as both LED legs.
    if (type === "wokwi-led") {
      const resistor = parts.find(p => p.type === "wokwi-resistor" &&
        links.some(w => w.from === p.id + ":2" || w.to === p.id + ":2"));
      const source = resistor && wiringSteps.find(w => w.from === resistor.id + ":1" || w.to === resistor.id + ":1");
      if (source && !links.includes(source)) links.unshift(source);
    }
    return links.map(w => `${pinLabel(w.from, lesson)} → ${pinLabel(w.to, lesson)}`).join(". ") + ".";
  }

  function reply(question, ctx) {
    const q = String(question).toLowerCase().trim().replaceAll("’", "'");
    const {lesson, wiringSteps, wireIndex, stepIndex, guiding, hintLevel = 0, faultPlanted} = ctx;
    const {steps, hints, terminalCards} = lesson.leftPane;
    const wire = wiringSteps[wireIndex];
    const esp = lesson.board.includes("esp32");
    const parts = lesson.rightPane.canvas.starterDiagram.parts;
    const has = type => parts.some(p => p.type === type);

    if (/^(?:hi|hello|hey|who are you|what can you do|help)\b[^a-z]*(?:pico)?[!?. ]*$/.test(q)) {
      return {text: "I’m Pico, your local lab tutor. Ask me to guide your wiring, explain a pin, give a hint or check your circuit."};
    }
    if (/^(stop|pause|cancel|exit)(\b|$)|\bstop (the )?(guide|tutorial|wiring)\b/.test(q)) {
      return guiding ? {text: "I’ll pause here. Ask me to guide you again when you’re ready.", action: "stop"}
        : {text: "The wiring guide is already off."};
    }
    if (/\b(write|insert|fill|type|put|generate|create|give me|code this|complete|fix my)\b.*\b(the\s+)?(code|sketch|firmware|program|loop|setup|solution)\b|\bcode this for me\b/.test(q)) {
      if (stepIndex === 6) {
        return {text: "Write-code assist is locked during Step 7 Challenge so you solve the variation yourself."};
      }
      if (/\b(and\s+run|then\s+run|compile|execute|test\s+it)\b/.test(q)) {
        return {text: "I wrote the firmware into the editor and started compiling and running it in avr8js.", action: "write_and_run"};
      }
      return {text: "I wrote the lesson firmware into the editor (Undo available). Click Run to compile and test it in avr8js.", action: "write_code"};
    }
    if (/\b(check|run|compile|upload|execute|verify|test)\b.*\b(code|sketch|firmware|program)\b/.test(q)) {
      if (typeof window !== "undefined" && window.SIMUIDE_COMPILER_ONLINE) {
        return {text: "Compiling and running your firmware in avr8js now.", action: "run_code"};
      }
      return {text: "This local preview can’t compile or run firmware. Open the code to compare its pins with the wiring plan."};
    }
    if (/\b(connect|wire|join|short|bridge)\b/.test(q) && /\b(5\s?v|3v3|3\.3\s?v)\b/.test(q) && /\b(gnd|ground)\b/.test(q)) {
      return {text: "Keep supply and ground on separate rails. A direct connection between them creates a short circuit."};
    }
    if (/\b(check|verify|test|progress|how am i doing|is (this|it) (right|correct))\b/.test(q)) {
      return {text: "Let’s compare the wires on your canvas with the lesson plan.", action: "check"};
    }
    if (/\b(hints?|clue|stuck)\b/.test(q)) {
      if (stepIndex === 6) return {text: intro(ctx)};
      if (hintLevel >= hints.length) return {text: "You’ve opened all the hints. Ask me about a pin or run a wiring check."};
      return {text: hints[hintLevel], action: "hint"};
    }
    if (/\b(fault|planted|diagnos\w*)\b/.test(q)) {
      const problem = steps.fixFault;
      const context = faultPlanted ? "" : "This applies to the fault exercise. ";
      return {text: `${context}${problem.faultDescription} ${problem.expectedDiagnosis}`};
    }
    if (/\b(why|explain|what does|what is)\b.*\b(this|that|current|next|last)\b.*\b(wire|pin|connection|step)\b|^why[?!. ]*$/.test(q)) {
      const index = q.includes("last") ? wireIndex - 1 : wireIndex;
      const target = wiringSteps[Math.min(wiringSteps.length - 1, Math.max(0, index))];
      return {text: target ? why(target, lesson) : steps.theory.summary};
    }
    if (/\b(what('s| is)? next|what (do|should) i do|next step|next wire|which pin first|where (do i|to) start)\b|^next\b/.test(q)) {
      const status = wiringStatus(ctx);
      if (!faultPlanted && status?.extra.length) return {text: status.reason};
      if (guiding || /\b(wire|pin)\b/.test(q)) return {text: instruction(ctx)};
      if (stepIndex <= 1) return {text: steps.calculate.prompt};
      if (stepIndex === 4) return {text: steps.explain.prompt};
      if (stepIndex === 6) return {text: steps.challenge.prompt};
      return {text: intro(ctx)};
    }
    if(!faultPlanted && stepIndex!==6 && /\b(where is|where's|where can i find|locate|point to|find|highlight|show me)\b/.test(q)){
      const query=q.replace(/\bground\b/g,'gnd');
      const ref=findPin(query,ctx,true);
      if(ref) return {action:"locate",ref,text:"Here’s "+pinLabel(ref,lesson)+". "+(findPin(query,ctx)||"")};
      if(/\b(pin|gpio|d\d+|led|gnd|ground|sda|scl|anode|cathode)\b/.test(q)){
        return {text:findPin(query,ctx)||"Tell me the pin name or component color so I can find it in this lesson."};
      }
    }
    if (/\b(guide|guided|walk me|show me how|tutorial|start wiring|help me wire|step.by.step|highlight|spotlight)\b/.test(q)) {
      if (stepIndex === 6) return {text: intro(ctx)};
      if (faultPlanted) return {text: "The fault exercise is active. Compare the fault with your build, then return to Build for guided wiring."};
      if (!wire) return {text: instruction(ctx), action: "check"};
      if (guiding) return {text: instruction(ctx)};
      return {text: instruction(ctx), action: "guide"};
    }
    if (/\b(open|show|switch|view|go to|edit)\b.*\b(code|sketch|firmware|editor|micropython|assembly)\b|^code[?!. ]*$/.test(q)) {
      return {text: "Compare the pin numbers in the starter code with the wiring plan. This preview doesn’t execute firmware.", action: "code"};
    }
    if (/\b(code|assembly|asm|languages?|bare.metal|micropython|esp.idf|firmware|sketch)\b|\bc\+\+/.test(q)) {
      return {text: languageInfo(lesson)};
    }
    if (/\b(broken|wrong|fails?|fix|debug|dark|doesn'?t|won'?t|not working|not lighting|not glowing|not turning)\b/.test(q)) {
      if (faultPlanted) return {text: steps.fixFault.faultDescription};
      const status = wiringStatus(ctx);
      if (status) return {text: status.ok ? `${status.reason} The wiring check can’t verify firmware behavior.` : status.reason};
      return {text: "First check for a missing wire or an extra connection. The wiring check can’t verify firmware behavior.", action: "check"};
    }
    if (/\b(measure|measured|probe|reading|readings|run|simulate)\b/.test(q)) {
      const probes = steps.measure.probePoints.map(ref => pinLabel(ref, lesson));
      return {text: `This preview lists expected values only. Compare your prediction at ${probes.join(", ")}.`};
    }
    if (/\b(why|can|safe|damage|risk)\b/.test(q) && (/\besp32\b/.test(q) || (esp && /\bgpio\b/.test(q))) && /\b(5\s?v|echo|voltage)\b/.test(q)) {
      return {text: "ESP32 GPIO uses 3.3 V logic. Never feed 5 V directly into a GPIO. For a 5 V ECHO signal, the lesson calls for a voltage divider."};
    }
    if (esp && /\b(34|35|36|39|input.only|adc2)\b/.test(q)) return {text: terminalCards[0].physicalRule};
    if (/\b(led|resistor)\b/.test(q) && /\b(direct\w*|without|skip|bypass|omit)\b/.test(q)) {
      return {text: "Keep a resistor in series with the LED. A direct connection can damage the LED or the output pin."};
    }
    if (/\b(bands?|colou?r code)\b/.test(q)) {
      const example = parts.some(p => p.attrs?.value === "330") ? "Orange, orange, brown means 33 × 10 = 330 Ω."
        : "Red, red, brown means 22 × 10 = 220 Ω.";
      return {text: `Read two digits, then a multiplier. ${example} The fourth band gives tolerance.`};
    }
    if (/\b(resistor|resistance)\b/.test(q) && /\b(value|which|size|how many)\b/.test(q) && !/\b(pin|leg|terminal|lead)\b/.test(q)) {
      const values = parts.filter(p => p.type === "wokwi-resistor" && p.attrs?.value).map(p => `${p.id} = ${p.attrs.value} Ω`);
      if (values.length) return {text: `This circuit uses ${values.join(", ")}. The resistor works in either direction.`};
    }
    if (/\b(polarity|positive|negative|long leg|short leg)\b/.test(q) && !/\b(where|connect|wire)\b/.test(q)) {
      if (/\bresistor\b/.test(q)) return {text: "The resistor has no polarity. Leads 1 and 2 work in either direction."};
      if (has("wokwi-buzzer")) return {text: "Buzzer pin 2 is positive (+). Pin 1 is negative (−) and goes to GND."};
      if (has("wokwi-led")) return {text: "The long leg is the LED anode (+). The short leg beside the flat rim is the cathode (−). Keep a resistor in series."};
      return {text: terminalCards[0].physicalRule};
    }
    if (/\b(where|which|pin|gpio|wire|connect|goes|attach|d\d+)\b|:/.test(q)) {
      const answer = findPin(q, ctx);
      if (answer) return {text: answer};
    }
    if (/\b(calculate|calculation|formula|predict|prediction|work it out|math)\b/.test(q)) {
      return {text: `${steps.theory.formula}. ${steps.calculate.prompt}`};
    }
    if (/\b(adc|analogread)\b/.test(q)) return {text: esp ? terminalCards[0].physicalRule
      : "The Uno’s analog-to-digital converter maps the input voltage to a number from 0 to 1023. With a 5 V reference, 2.5 V is around the midpoint."};
    const concept = concepts.find(([pattern]) => pattern.test(q));
    if (concept) return {text: concept[1]};
    if (/\b(wire|wiring|connect|connection|click|pin|terminal)\b/.test(q)) return {text: instruction(ctx)};
    if (/\b(explain|theory|concept|lesson|learn|how does)\b/.test(q)) return {text: steps.theory.summary};
    return {text: "I can only answer from this local lab. Try “Why this wire?”, “Guide me” or “Check my wiring”."};
  }

  window.SimuTutor = Object.freeze({pinLabel, instruction, intro, reply});
})();
