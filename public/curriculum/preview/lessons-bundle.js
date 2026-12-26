// Auto-generated from curriculum/lessons/*.json by build-preview-data.mjs
window.SIMUIDE_CURRICULUM = {
  "index": {
    "courseId": "simuide-iot-zero-to-hero",
    "version": "1.0.0",
    "title": "IoT Hardware & Firmware: Zero to Hero",
    "uiContract": {
      "leftPane": "Fixed lesson prompt, terminal anatomy cards, 7-step lab flow, 4-level hints, and embedded AI Tutor",
      "rightPane": "Single toggle between Simulation Canvas and Multi-Language Code Window"
    },
    "waves": [
      {
        "wave": 1,
        "title": "Hackathon MVP Core (Arduino Uno / avr8js)",
        "boards": [
          "wokwi-arduino-uno"
        ],
        "coreParts": [
          "wokwi-arduino-uno",
          "wokwi-breadboard-half",
          "wokwi-resistor",
          "wokwi-led",
          "wokwi-pushbutton",
          "wokwi-potentiometer",
          "wokwi-buzzer",
          "wokwi-servo"
        ],
        "optionalWave15Parts": [
          "wokwi-photoresistor-sensor",
          "wokwi-rgb-led",
          "wokwi-slide-switch"
        ]
      },
      {
        "wave": 2,
        "title": "Full Uno Engineering IoT Sensors, Displays & Buses",
        "boards": [
          "wokwi-arduino-uno"
        ],
        "coreParts": [
          "wokwi-hc-sr04",
          "wokwi-dht22",
          "wokwi-relay-module",
          "wokwi-ssd1306",
          "wokwi-lcd1602",
          "wokwi-gas-sensor",
          "wokwi-pir-motion-sensor",
          "wokwi-membrane-keypad"
        ]
      },
      {
        "wave": 3,
        "title": "ESP32 Wireless IoT, Multi-Language Firmware & Cloud Capstones",
        "boards": [
          "wokwi-esp32-devkit-v1"
        ],
        "coreParts": [
          "wokwi-esp32-devkit-v1",
          "wokwi-dht22",
          "wokwi-relay-module",
          "wokwi-ssd1306"
        ]
      }
    ],
    "lessons": [
      {
        "id": "m0-l1-breadboard",
        "file": "m0-l1-breadboard.json",
        "wave": 1,
        "module": 0,
        "order": 1,
        "title": "Breadboard Rows, Gap & Power Rails"
      },
      {
        "id": "m0-l2-complete-circuit",
        "file": "m0-l2-complete-circuit.json",
        "wave": 1,
        "module": 0,
        "order": 2,
        "title": "Complete Circuit, Polarity & Switch"
      },
      {
        "id": "m0-l3-ohm-series-parallel",
        "file": "m0-l3-ohm-series-parallel.json",
        "wave": 1,
        "module": 0,
        "order": 3,
        "title": "Ohm's Law, Series & Parallel"
      },
      {
        "id": "m1-l1-blink-external-led",
        "file": "m1-l1-blink-external-led.json",
        "wave": 1,
        "module": 1,
        "order": 1,
        "title": "Blink an External LED on D8"
      },
      {
        "id": "m1-l2-traffic-light",
        "file": "m1-l2-traffic-light.json",
        "wave": 1,
        "module": 1,
        "order": 2,
        "title": "Traffic Light Controller"
      },
      {
        "id": "m1-l3-led-chaser",
        "file": "m1-l3-led-chaser.json",
        "wave": 1,
        "module": 1,
        "order": 3,
        "title": "5-LED Chaser & Arrays"
      },
      {
        "id": "m2-l1-button-pullup",
        "file": "m2-l1-button-pullup.json",
        "wave": 1,
        "module": 2,
        "order": 1,
        "title": "Pushbutton & INPUT_PULLUP"
      },
      {
        "id": "m2-l2-debounced-toggle",
        "file": "m2-l2-debounced-toggle.json",
        "wave": 1,
        "module": 2,
        "order": 2,
        "title": "Edge Detection & Switch Debounce"
      },
      {
        "id": "m2-l3-pedestrian-crossing",
        "file": "m2-l3-pedestrian-crossing.json",
        "wave": 1,
        "module": 2,
        "order": 3,
        "title": "Pedestrian Crossing & Serial Monitor"
      },
      {
        "id": "m3-l1-potentiometer",
        "file": "m3-l1-potentiometer.json",
        "wave": 1,
        "module": 3,
        "order": 1,
        "title": "Potentiometer & 10-Bit ADC"
      },
      {
        "id": "m3-l2-fade-and-rgb",
        "file": "m3-l2-fade-and-rgb.json",
        "wave": 1,
        "module": 3,
        "order": 2,
        "title": "PWM Fade & Common-Cathode RGB LED"
      },
      {
        "id": "m3-l3-night-light",
        "file": "m3-l3-night-light.json",
        "wave": 1,
        "module": 3,
        "order": 3,
        "title": "LDR Night Light & Hysteresis"
      },
      {
        "id": "m4-l1-melody-buzzer",
        "file": "m4-l1-melody-buzzer.json",
        "wave": 1,
        "module": 4,
        "order": 1,
        "title": "Passive Buzzer & Melody tone()"
      },
      {
        "id": "m4-l2-servo-dial",
        "file": "m4-l2-servo-dial.json",
        "wave": 1,
        "module": 4,
        "order": 2,
        "title": "Servo Angle & Pulse Width Control"
      },
      {
        "id": "m4-l3-parking-sensor",
        "file": "m4-l3-parking-sensor.json",
        "wave": 2,
        "module": 4,
        "order": 3,
        "title": "HC-SR04 Ultrasonic Parking Sensor"
      },
      {
        "id": "m5-l1-dht22",
        "file": "m5-l1-dht22.json",
        "wave": 2,
        "module": 5,
        "order": 1,
        "title": "DHT22 Digital Temp & Humidity Sensor"
      },
      {
        "id": "m5-l2-lcd-i2c",
        "file": "m5-l2-lcd-i2c.json",
        "wave": 2,
        "module": 5,
        "order": 2,
        "title": "LCD1602 over I2C Bus (0x27)"
      },
      {
        "id": "m5-l3-oled-weather",
        "file": "m5-l3-oled-weather.json",
        "wave": 2,
        "module": 5,
        "order": 3,
        "title": "SSD1306 OLED Weather Station"
      },
      {
        "id": "m6-l1-intruder-alarm",
        "file": "m6-l1-intruder-alarm.json",
        "wave": 2,
        "module": 6,
        "order": 1,
        "title": "PIR Motion Sensor Intruder Alarm"
      },
      {
        "id": "m6-l2-keypad-door-lock",
        "file": "m6-l2-keypad-door-lock.json",
        "wave": 2,
        "module": 6,
        "order": 2,
        "title": "Matrix Keypad Door Lock"
      },
      {
        "id": "m6-l3-gas-alarm-relay",
        "file": "m6-l3-gas-alarm-relay.json",
        "wave": 2,
        "module": 6,
        "order": 3,
        "title": "Gas Alarm & Relay Isolation"
      },
      {
        "id": "m7-l1-port-registers",
        "file": "m7-l1-port-registers.json",
        "wave": 2,
        "module": 7,
        "order": 1,
        "title": "Port Registers: DDRB, PORTB & PINB"
      },
      {
        "id": "m7-l2-timers-interrupts",
        "file": "m7-l2-timers-interrupts.json",
        "wave": 2,
        "module": 7,
        "order": 2,
        "title": "Hardware Timers (CTC) & External Interrupts"
      },
      {
        "id": "m7-l3-inline-assembly",
        "file": "m7-l3-inline-assembly.json",
        "wave": 2,
        "module": 7,
        "order": 3,
        "title": "AVR Inline Assembly: sbi & cbi Instructions"
      },
      {
        "id": "m8-l1-esp32-pins-blink",
        "file": "m8-l1-esp32-pins-blink.json",
        "wave": 3,
        "module": 8,
        "order": 1,
        "title": "ESP32 Pins & 3.3V Logic Blink"
      },
      {
        "id": "m8-l2-esp32-voltage-divider",
        "file": "m8-l2-esp32-voltage-divider.json",
        "wave": 3,
        "module": 8,
        "order": 2,
        "title": "Level Shifting: 5V Sensor to 3.3V ESP32"
      },
      {
        "id": "m8-l3-esp32-adc-pwm",
        "file": "m8-l3-esp32-adc-pwm.json",
        "wave": 3,
        "module": 8,
        "order": 3,
        "title": "ESP32 12-Bit ADC & LEDC PWM Dimming"
      },
      {
        "id": "m9-l1-wifi-web-led",
        "file": "m9-l1-wifi-web-led.json",
        "wave": 3,
        "module": 9,
        "order": 1,
        "title": "Wi-Fi Access Point & Web Server LED"
      },
      {
        "id": "m9-l2-camera-doorbell",
        "file": "m9-l2-camera-doorbell.json",
        "wave": 3,
        "module": 9,
        "order": 2,
        "title": "Camera Smart Doorbell & Frame Memory"
      },
      {
        "id": "m9-l3-mqtt-capstone",
        "file": "m9-l3-mqtt-capstone.json",
        "wave": 3,
        "module": 9,
        "order": 3,
        "title": "MQTT Telemetry Dashboard Capstone"
      }
    ]
  },
  "lessons": [
    {
      "id": "m0-l1-breadboard",
      "wave": 1,
      "module": 0,
      "order": 1,
      "title": "Breadboard Rows, Gap & Power Rails",
      "level": "beginner",
      "estimatedMinutes": 10,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "none",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Identify how 5-hole terminal strips connect vertically and stop at the center gap.",
        "Distribute 5 V and GND cleanly along the horizontal breadboard power rails.",
        "Bridge a 220 Ω resistor and LED across separate columns without shorting."
      ],
      "prerequisites": [],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno (5V Supply)"
        },
        {
          "id": "bb",
          "type": "wokwi-breadboard-half",
          "label": "Half Breadboard"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "220Ω Resistor",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "Red LED",
          "attrs": {
            "color": "red"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 230,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 180,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 120,
            "left": 360,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "Under a solderless breadboard sit hidden metal spring clips. Along the top and bottom edges, power rails (+ red, − blue) connect horizontally across the whole strip. In the center grid, each terminal strip half-column joins only 5 holes vertically (a–e on the top half, f–j on the bottom half), isolated by the center gap.",
        "formula": "One terminal strip = 5 joined holes (a–e or f–j); center gap = open circuit",
        "terms": [
          {
            "term": "Power rail (+ / −)",
            "definition": "Long horizontal bus strip carrying 5 V or GND along the board edge."
          },
          {
            "term": "Terminal strip",
            "definition": "Five holes in one half-column joined underneath by one spring clip."
          },
          {
            "term": "Center gap",
            "definition": "Insulating ravine that electrically separates top holes (a–e) from bottom holes (f–j)."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "How many holes are electrically joined inside one terminal strip half-column (like 5t.a–5t.e)?",
        "choices": [
          "2 holes",
          "5 holes",
          "10 holes"
        ],
        "correctIndex": 1,
        "explanation": "Holes a through e share one metal clip (5 holes), while the center gap isolates them from f through j."
      },
      "calculate": {
        "question": "How many holes are electrically joined in one terminal strip half-column on a standard breadboard?",
        "answer": 5,
        "unit": "holes",
        "tolerance": 0,
        "working": "Each half-column labeled a, b, c, d, e (or f, g, h, i, j) sits over a single 5-socket metal clip, so 5 holes are connected together."
      },
      "wiringSteps": [
        {
          "from": "uno:5V",
          "to": "bb:tp.1",
          "color": "red",
          "fromPrompt": "Click Uno 5V pin",
          "toPrompt": "Click Breadboard top (+) rail hole tp.1",
          "why": "Sends 5 V across the top positive power rail."
        },
        {
          "from": "uno:GND.1",
          "to": "bb:tn.1",
          "color": "black",
          "fromPrompt": "Click Uno GND.1 pin",
          "toPrompt": "Click Breadboard top (−) rail hole tn.1",
          "why": "Connects 0 V reference across the top negative rail."
        },
        {
          "from": "bb:tp.5",
          "to": "r1:1",
          "color": "red",
          "fromPrompt": "Click top (+) rail hole tp.5",
          "toPrompt": "Click 220 Ω Resistor lead 1",
          "why": "Feeds 5 V into the current-limiting resistor."
        },
        {
          "from": "r1:2",
          "to": "bb:5t.a",
          "color": "green",
          "fromPrompt": "Click Resistor lead 2",
          "toPrompt": "Click top terminal strip hole 5t.a",
          "why": "Delivers safe limited current into column 5 top strip."
        },
        {
          "from": "bb:5t.e",
          "to": "led1:A",
          "color": "green",
          "fromPrompt": "Click top strip hole 5t.e",
          "toPrompt": "Click LED Anode (+) long leg",
          "why": "Links column 5 top clip into the LED anode."
        },
        {
          "from": "led1:C",
          "to": "bb:5b.f",
          "color": "orange",
          "fromPrompt": "Click LED Cathode (−) short leg",
          "toPrompt": "Click bottom strip hole 5b.f (across center gap)",
          "why": "Spans the center gap so anode and cathode sit on isolated strips."
        },
        {
          "from": "bb:5b.j",
          "to": "bb:tn.5",
          "color": "black",
          "fromPrompt": "Click bottom strip hole 5b.j",
          "toPrompt": "Click negative rail hole tn.5",
          "why": "Completes the closed return loop to GND."
        }
      ],
      "starterCode": "// Hardware-only breadboard lab: Uno supplies constant 5 V on the 5V header.\nvoid setup() {}\nvoid loop() {}\n",
      "solutionCode": "// Hardware-only breadboard lab: no sketch upload required.\nvoid setup() {}\nvoid loop() {}\n",
      "measure": {
        "probePoints": [
          "bb:tp.20",
          "led1:A",
          "led1:C"
        ],
        "expectedReadings": [
          {
            "metric": "rail_V",
            "min": 4.9,
            "max": 5.1
          },
          {
            "metric": "led_anode_V",
            "min": 1.8,
            "max": 2.2
          }
        ],
        "prompt": "Probe between bb:tp.20 and uno:GND.1 (reads 5.00 V), then probe led1:A to led1:C (reads ~2.00 V forward drop)."
      },
      "explain": {
        "prompt": "Explain why plugging both LED legs into holes 5t.c and 5t.d keeps the LED dark, while spanning 5t.e to 5b.f across the gap lights it.",
        "keyConcepts": [
          "5-hole vertical clip",
          "zero voltage drop inside same strip",
          "center gap isolates top and bottom"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 230,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 180,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 120,
            "left": 360,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": [
          [
            "uno:5V",
            "bb:tp.1",
            "red",
            []
          ],
          [
            "uno:GND.1",
            "bb:tn.1",
            "black",
            []
          ],
          [
            "bb:tp.5",
            "r1:1",
            "red",
            []
          ],
          [
            "r1:2",
            "bb:5t.a",
            "green",
            []
          ],
          [
            "bb:5t.c",
            "led1:A",
            "green",
            []
          ],
          [
            "led1:C",
            "bb:5t.d",
            "orange",
            []
          ],
          [
            "bb:5t.e",
            "bb:tn.5",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Re-wire the resistor and LED onto columns 12t and 12b on the right side of the breadboard while still powering them from the rails and lighting the LED.",
        "acceptanceRules": [
          "Circuit passes wiring check with 220 Ω resistor",
          "Both top and bottom breadboard terminal halves are used",
          "LED lights normally"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Compare the breadboard row/column numbers attached to both LED legs.",
        "One terminal strip half-column (5t.a–5t.e) is a single electrical node underneath, so current skips the LED.",
        "Connect LED Anode to 5t.e and LED Cathode across the center gap to 5b.f, then return 5b.j to tn.5. Practice: rebuild using column 12 (12t/12b)."
      ],
      "commonMistakes": [
        "Plugging both legs of an LED or resistor into the same 5-hole strip",
        "Assuming top column 5t connects to bottom column 5b without a bridge"
      ],
      "leftPane": {
        "questionPrompt": "Power the breadboard rails from Uno 5V and GND, then light a red LED across the center gap through a 220 Ω resistor.",
        "terminalCards": [
          {
            "partType": "wokwi-breadboard-half",
            "title": "Half Breadboard",
            "physicalRule": "Rails run horizontally; 5-hole terminal columns run vertically and stop at the center gap.",
            "pins": [
              "tp.1..25",
              "tn.1..25",
              "1t.a..30t.e",
              "1b.f..30b.j"
            ]
          },
          {
            "partType": "wokwi-led",
            "title": "5mm Red LED",
            "physicalRule": "Anode (+) is the longer leg; Cathode (−) is the shorter leg beside the flat rim.",
            "pins": [
              "A",
              "C"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "Power rails (+ / −) run lengthwise. Terminal strips join 5 vertical holes (a–e or f–j) separated by an open center gap.",
            "formula": "One terminal strip = 5 joined holes"
          },
          "calculate": {
            "prompt": "How many holes are joined inside one terminal strip half-column?",
            "expectedValue": 5,
            "unit": "holes",
            "tolerance": 0
          },
          "build": {
            "instructions": [
              "Wire uno:5V -> bb:tp.1 and uno:GND.1 -> bb:tn.1.",
              "Wire bb:tp.5 -> r1:1, r1:2 -> bb:5t.a, bb:5t.e -> led1:A.",
              "Cross the center gap: led1:C -> bb:5b.f, then bb:5b.j -> bb:tn.5."
            ]
          },
          "measure": {
            "probePoints": [
              "bb:tp.20",
              "led1:A",
              "led1:C"
            ],
            "expectedReadings": [
              {
                "metric": "rail_V",
                "min": 4.9,
                "max": 5.1
              },
              {
                "metric": "led_anode_V",
                "min": 1.8,
                "max": 2.2
              }
            ]
          },
          "explain": {
            "prompt": "Why does putting both LED legs in strip 5t keep the LED dark?",
            "keyConcepts": [
              "same 5-hole strip shorts A and C",
              "center gap isolates 5t from 5b"
            ]
          },
          "fixFault": {
            "faultDescription": "Both LED legs are plugged into the same top strip (5t.c and 5t.d), shorting the LED.",
            "expectedDiagnosis": "Move led1:C across the center gap to 5b.f and wire 5b.j to negative rail tn.5."
          },
          "challenge": {
            "prompt": "Move the circuit across columns 12t and 12b while lighting the LED across the gap.",
            "acceptanceRules": [
              "LED lights cleanly across 12t and 12b"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Compare the breadboard row/column numbers attached to both LED legs.",
          "One terminal strip half-column (5t.a–5t.e) is a single electrical node underneath, so current skips the LED.",
          "Connect LED Anode to 5t.e and LED Cathode across the center gap to 5b.f, then return 5b.j to tn.5. Practice: rebuild using column 12 (12t/12b)."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Shorting both component legs in one 5-hole strip",
            "Forgetting to cross the center gap or return to negative rail"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-breadboard-half",
            "wokwi-resistor",
            "wokwi-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 230,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 180,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 120,
                "left": 360,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "uno:5V",
              "bb:tp.1",
              "red",
              []
            ],
            [
              "uno:GND.1",
              "bb:tn.1",
              "black",
              []
            ],
            [
              "bb:tp.5",
              "r1:1",
              "red",
              []
            ],
            [
              "r1:2",
              "bb:5t.a",
              "green",
              []
            ],
            [
              "bb:5t.e",
              "led1:A",
              "green",
              []
            ],
            [
              "led1:C",
              "bb:5b.f",
              "orange",
              []
            ],
            [
              "bb:5b.j",
              "bb:tn.5",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "uno:5V",
              "to": "bb:tp.1",
              "color": "red",
              "fromPrompt": "Click Uno 5V pin",
              "toPrompt": "Click Breadboard top (+) rail hole tp.1",
              "why": "Sends 5 V across the top positive power rail."
            },
            {
              "from": "uno:GND.1",
              "to": "bb:tn.1",
              "color": "black",
              "fromPrompt": "Click Uno GND.1 pin",
              "toPrompt": "Click Breadboard top (−) rail hole tn.1",
              "why": "Connects 0 V reference across the top negative rail."
            },
            {
              "from": "bb:tp.5",
              "to": "r1:1",
              "color": "red",
              "fromPrompt": "Click top (+) rail hole tp.5",
              "toPrompt": "Click 220 Ω Resistor lead 1",
              "why": "Feeds 5 V into the current-limiting resistor."
            },
            {
              "from": "r1:2",
              "to": "bb:5t.a",
              "color": "green",
              "fromPrompt": "Click Resistor lead 2",
              "toPrompt": "Click top terminal strip hole 5t.a",
              "why": "Delivers safe limited current into column 5 top strip."
            },
            {
              "from": "bb:5t.e",
              "to": "led1:A",
              "color": "green",
              "fromPrompt": "Click top strip hole 5t.e",
              "toPrompt": "Click LED Anode (+) long leg",
              "why": "Links column 5 top clip into the LED anode."
            },
            {
              "from": "led1:C",
              "to": "bb:5b.f",
              "color": "orange",
              "fromPrompt": "Click LED Cathode (−) short leg",
              "toPrompt": "Click bottom strip hole 5b.f (across center gap)",
              "why": "Spans the center gap so anode and cathode sit on isolated strips."
            },
            {
              "from": "bb:5b.j",
              "to": "bb:tn.5",
              "color": "black",
              "fromPrompt": "Click bottom strip hole 5b.j",
              "toPrompt": "Click negative rail hole tn.5",
              "why": "Completes the closed return loop to GND."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 230,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 180,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 120,
                "left": 360,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": [
              [
                "uno:5V",
                "bb:tp.1",
                "red",
                []
              ],
              [
                "uno:GND.1",
                "bb:tn.1",
                "black",
                []
              ],
              [
                "bb:tp.5",
                "r1:1",
                "red",
                []
              ],
              [
                "r1:2",
                "bb:5t.a",
                "green",
                []
              ],
              [
                "bb:5t.c",
                "led1:A",
                "green",
                []
              ],
              [
                "led1:C",
                "bb:5t.d",
                "orange",
                []
              ],
              [
                "bb:5t.e",
                "bb:tn.5",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "// Hardware-only breadboard lab: Uno supplies constant 5 V.\nvoid setup() {}\nvoid loop() {}\n",
              "solutionCode": "// Hardware-only breadboard lab: no sketch upload required.\nvoid setup() {}\nvoid loop() {}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": []
      }
    },
    {
      "id": "m0-l2-complete-circuit",
      "wave": 1,
      "module": 0,
      "order": 2,
      "title": "Complete Circuit, Polarity & Switch",
      "level": "beginner",
      "estimatedMinutes": 15,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "none",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Trace a closed current path from 5 V through a resistor, LED, and switch back to GND.",
        "Distinguish Anode (+) from Cathode (−) and place a pushbutton correctly across terminal groups 1 and 2.",
        "Verify current is 0 mA when open and 13.6 mA when pressed."
      ],
      "prerequisites": [
        "m0-l1-breadboard"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno (5V Supply)"
        },
        {
          "id": "bb",
          "type": "wokwi-breadboard-half",
          "label": "Half Breadboard"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "220Ω Resistor",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "Red LED",
          "attrs": {
            "color": "red"
          }
        },
        {
          "id": "btn1",
          "type": "wokwi-pushbutton",
          "label": "Pushbutton Switch"
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 240,
            "left": 18,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 60,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 60,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "btn1",
            "type": "wokwi-pushbutton",
            "top": 150,
            "left": 350,
            "attrs": {}
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "Electric current flows only in a closed loop from a higher voltage (5 V) back to ground (0 V). An LED lets current pass one way only: long leg Anode (+) faces 5 V and short leg Cathode (−) faces GND. A 4-pin pushbutton permanently joins side 1 (1.l–1.r) and bridges to side 2 (2.l–2.r) only while pressed.",
        "formula": "I = (5.0 - 2.0) / 220 = 13.6 mA (when pressed); I = 0 mA (when open)",
        "terms": [
          {
            "term": "Closed loop",
            "definition": "Continuous conducting path from source through load and switch back to GND."
          },
          {
            "term": "Diagonal button pair",
            "definition": "Wiring 1.l and 2.r ensures the switch breaks the path until pressed."
          },
          {
            "term": "Forward voltage (Vf)",
            "definition": "Minimum voltage dropped across an illuminated LED (2.0 V red, 2.2 V green)."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "Why does wiring a pushbutton across 1.l and 1.r keep the LED lit forever instead of switching it?",
        "choices": [
          "1.l and 1.r are permanently joined inside the switch",
          "Pin 1.r is always connected to GND",
          "Pushbuttons reverse LED polarity"
        ],
        "correctIndex": 0,
        "explanation": "Pins 1.l and 1.r share an internal metal bar even when released; you must wire across 1 to 2."
      },
      "calculate": {
        "question": "Calculate the current through a red LED (Vf = 2.0 V) and 220 Ω resistor across 5 V while the button is held down.",
        "answer": 13.6,
        "unit": "mA",
        "tolerance": 0.68,
        "working": "I = (5.0 V - 2.0 V) / 220 Ω = 3.0 / 220 = 0.0136 A = 13.6 mA when closed."
      },
      "wiringSteps": [
        {
          "from": "uno:5V",
          "to": "r1:1",
          "color": "red",
          "fromPrompt": "Click Uno 5V pin",
          "toPrompt": "Click 220 Ω Resistor lead 1",
          "why": "Starts the closed loop from the 5 V supply through a limiting resistor."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "orange",
          "fromPrompt": "Click Resistor lead 2",
          "toPrompt": "Click Red LED Anode (+) long leg",
          "why": "Feeds current into the positive side of the polarized LED."
        },
        {
          "from": "led1:C",
          "to": "btn1:1.l",
          "color": "green",
          "fromPrompt": "Click Red LED Cathode (−) short leg",
          "toPrompt": "Click Pushbutton pin 1.l",
          "why": "Connects LED cathode into one side of the pushbutton switch."
        },
        {
          "from": "btn1:2.r",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click Pushbutton pin 2.r (diagonal side)",
          "toPrompt": "Click Uno GND.1 pin",
          "why": "Completes the return loop to 0 V only while the button is pressed."
        }
      ],
      "starterCode": "// Hardware-only switched LED circuit: hold the pushbutton to close the loop.\nvoid setup() {}\nvoid loop() {}\n",
      "solutionCode": "// Hardware-only switched LED circuit.\nvoid setup() {}\nvoid loop() {}\n",
      "measure": {
        "probePoints": [
          "led1:A",
          "uno:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "LED_pressed_mA",
            "min": 12.5,
            "max": 14.5
          },
          {
            "metric": "LED_open_mA",
            "min": 0,
            "max": 0
          }
        ],
        "prompt": "Hold Press button on the canvas and observe current (~13.6 mA) vs released (0 mA). Probe led1:A vs GND.1."
      },
      "explain": {
        "prompt": "Why does breaking ANY single wire on the ground side turn the LED off immediately?",
        "keyConcepts": [
          "open circuit stops electron flow",
          "closed path from 5V to GND required",
          "resistor still protects when closed"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 240,
            "left": 18,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 60,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 60,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "btn1",
            "type": "wokwi-pushbutton",
            "top": 150,
            "left": 350,
            "attrs": {}
          }
        ],
        "connections": [
          [
            "uno:5V",
            "r1:1",
            "red",
            []
          ],
          [
            "r1:2",
            "led1:A",
            "orange",
            []
          ],
          [
            "led1:C",
            "btn1:1.l",
            "green",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Switch the LED to Green (Vf = 2.2 V) and Resistor to 330 Ω using the component bar, then verify the pressed current drops to ~8.5 mA.",
        "acceptanceRules": [
          "LED lights only while pressed",
          "Pressed LED current measures ~8.5 mA (8.0–9.2 mA)"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Trace every connection sequentially from uno:5V all the way back to uno:GND.1.",
        "Electric current flows only in a closed loop; a missing ground wire leaves the circuit open.",
        "Wire btn1:2.r to uno:GND.1 to finish the loop. Practice: switch to a Green LED + 330 Ω resistor to observe 8.5 mA."
      ],
      "commonMistakes": [
        "Forgetting the return wire to GND.1",
        "Wiring both switch wires onto side 1 (1.l and 1.r) so the button never turns off"
      ],
      "leftPane": {
        "questionPrompt": "Build a switched LED circuit from 5V through a 220 Ω resistor, red LED, and pushbutton back to GND so it lights only while pressed.",
        "terminalCards": [
          {
            "partType": "wokwi-pushbutton",
            "title": "4-Pin Tactile Pushbutton",
            "physicalRule": "1.l and 1.r stay connected internally; 2.l and 2.r stay connected internally. Pressing joins group 1 to group 2.",
            "pins": [
              "1.l",
              "1.r",
              "2.l",
              "2.r"
            ]
          },
          {
            "partType": "wokwi-led",
            "title": "Polarized LED",
            "physicalRule": "Anode (+) = longer leg toward positive 5 V; Cathode (−) = short leg toward negative GND.",
            "pins": [
              "A",
              "C"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "Current requires a complete closed loop from 5 V back to GND. Put non-polarized R220, polarized LED, and diagonal pushbutton pins in series.",
            "formula": "I = (5.0 - Vf) / R"
          },
          "calculate": {
            "prompt": "Predict the current in mA with 5 V, red LED (Vf = 2.0 V), and 220 Ω resistor.",
            "expectedValue": 13.6,
            "unit": "mA",
            "tolerance": 0.68
          },
          "build": {
            "instructions": [
              "Wire uno:5V -> r1:1 -> r1:2 -> led1:A.",
              "Wire led1:C -> btn1:1.l and btn1:2.r -> uno:GND.1.",
              "Hold Press button to verify the LED lights only while closed."
            ]
          },
          "measure": {
            "probePoints": [
              "led1:A",
              "uno:GND.1"
            ],
            "expectedReadings": [
              {
                "metric": "LED_pressed_mA",
                "min": 12.5,
                "max": 14.5
              }
            ]
          },
          "explain": {
            "prompt": "Why does current drop to 0 mA when the button is released?",
            "keyConcepts": [
              "open switch breaks closed loop",
              "zero current without return path"
            ]
          },
          "fixFault": {
            "faultDescription": "The ground return wire from the pushbutton to GND.1 is missing, so the LED stays dark even when pressed.",
            "expectedDiagnosis": "Add the wire from btn1:2.r to uno:GND.1 to close the loop."
          },
          "challenge": {
            "prompt": "Select Green LED (Vf = 2.2 V) and 330 Ω resistor to achieve ~8.5 mA.",
            "acceptanceRules": [
              "Pressed current ~8.5 mA"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Trace every connection sequentially from uno:5V all the way back to uno:GND.1.",
          "Electric current flows only in a closed loop; a missing ground wire leaves the circuit open.",
          "Wire btn1:2.r to uno:GND.1 to finish the loop. Practice: switch to a Green LED + 330 Ω resistor to observe 8.5 mA."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Missing ground return",
            "Shorting across button same side"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-breadboard-half",
            "wokwi-resistor",
            "wokwi-led",
            "wokwi-pushbutton"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 240,
                "left": 18,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 60,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 60,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "btn1",
                "type": "wokwi-pushbutton",
                "top": 150,
                "left": 350,
                "attrs": {}
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "uno:5V",
              "r1:1",
              "red",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "orange",
              []
            ],
            [
              "led1:C",
              "btn1:1.l",
              "green",
              []
            ],
            [
              "btn1:2.r",
              "uno:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "uno:5V",
              "to": "r1:1",
              "color": "red",
              "fromPrompt": "Click Uno 5V pin",
              "toPrompt": "Click 220 Ω Resistor lead 1",
              "why": "Starts the closed loop from the 5 V supply through a limiting resistor."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "orange",
              "fromPrompt": "Click Resistor lead 2",
              "toPrompt": "Click Red LED Anode (+) long leg",
              "why": "Feeds current into the positive side of the polarized LED."
            },
            {
              "from": "led1:C",
              "to": "btn1:1.l",
              "color": "green",
              "fromPrompt": "Click Red LED Cathode (−) short leg",
              "toPrompt": "Click Pushbutton pin 1.l",
              "why": "Connects LED cathode into one side of the pushbutton switch."
            },
            {
              "from": "btn1:2.r",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click Pushbutton pin 2.r (diagonal side)",
              "toPrompt": "Click Uno GND.1 pin",
              "why": "Completes the return loop to 0 V only while the button is pressed."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 240,
                "left": 18,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 60,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 60,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "btn1",
                "type": "wokwi-pushbutton",
                "top": 150,
                "left": 350,
                "attrs": {}
              }
            ],
            "connections": [
              [
                "uno:5V",
                "r1:1",
                "red",
                []
              ],
              [
                "r1:2",
                "led1:A",
                "orange",
                []
              ],
              [
                "led1:C",
                "btn1:1.l",
                "green",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "// Hardware-only switched LED circuit: hold the pushbutton to close the loop.\nvoid setup() {}\nvoid loop() {}\n",
              "solutionCode": "// Hardware-only switched LED circuit.\nvoid setup() {}\nvoid loop() {}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": []
      }
    },
    {
      "id": "m0-l3-ohm-series-parallel",
      "wave": 1,
      "module": 0,
      "order": 3,
      "title": "Ohm's Law, Series & Parallel",
      "level": "beginner",
      "estimatedMinutes": 15,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "none",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Apply Ohm's law (I = V / R) to predict current for series vs. parallel resistor networks.",
        "Explain why resistors add in series (220 + 220 = 440 Ω) while parallel branches share supply voltage.",
        "Wire two parallel LEDs each with its own dedicated 220 Ω current-limiting resistor."
      ],
      "prerequisites": [
        "m0-l2-complete-circuit"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno (5V Supply)"
        },
        {
          "id": "bb",
          "type": "wokwi-breadboard-half",
          "label": "Half Breadboard"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "Resistor R1 (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "r2",
          "type": "wokwi-resistor",
          "label": "Resistor R2 (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "Red LED 1",
          "attrs": {
            "color": "red"
          }
        },
        {
          "id": "led2",
          "type": "wokwi-led",
          "label": "Red LED 2",
          "attrs": {
            "color": "red"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 240,
            "left": 18,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 40,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r2",
            "type": "wokwi-resistor",
            "top": 120,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 30,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "led2",
            "type": "wokwi-led",
            "top": 110,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "Ohm's law relates voltage, current, and resistance: V = I × R. Putting two 220 Ω resistors end-to-end in series adds their resistance to 440 Ω, cutting LED current in half. Parallel branches share the full 5 V source independently, so each parallel LED must keep its own resistor to avoid current hogging.",
        "formula": "Series: R_total = R1 + R2 | Parallel branches: equal voltage V, own R per LED",
        "terms": [
          {
            "term": "Ohm's law",
            "definition": "V = I × R, so I = (V_source − V_f) / R across a series LED branch."
          },
          {
            "term": "Series resistors",
            "definition": "Resistors placed end-to-end carry the same current and sum their ohms."
          },
          {
            "term": "Parallel branches",
            "definition": "Separate current paths wired across the same 5 V and GND rails."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "Why should two parallel LEDs each have their own series resistor instead of sharing one resistor?",
        "choices": [
          "Separate resistors prevent unequal current splitting if LED thresholds differ slightly",
          "A shared resistor reverses the GND polarity",
          "Two resistors cut the 5 V supply down to 1 V"
        ],
        "correctIndex": 0,
        "explanation": "Parallel LEDs share voltage; with one shared resistor, tiny Vf differences let one LED hog most of the current."
      },
      "calculate": {
        "question": "If two 220 Ω resistors are placed in series (440 Ω total) with one red LED (Vf = 2.0 V) on 5.0 V, what current flows in mA?",
        "answer": 6.8,
        "unit": "mA",
        "tolerance": 0.34,
        "working": "Series resistance adds: R = 220 + 220 = 440 Ω. Across the resistors drops 5.0 − 2.0 = 3.0 V, so I = 3.0 / 440 = 0.00682 A = 6.8 mA."
      },
      "wiringSteps": [
        {
          "from": "uno:5V",
          "to": "r1:1",
          "color": "red",
          "fromPrompt": "Click Uno 5V pin",
          "toPrompt": "Click Resistor r1 lead 1",
          "why": "Supplies 5 V to the first parallel LED branch."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "green",
          "fromPrompt": "Click Resistor r1 lead 2",
          "toPrompt": "Click LED 1 Anode (+)",
          "why": "Sets safe ~13.6 mA limit for LED 1 independently."
        },
        {
          "from": "led1:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click LED 1 Cathode (−)",
          "toPrompt": "Click Uno GND.1 pin",
          "why": "Completes branch 1 back to GND."
        },
        {
          "from": "uno:5V",
          "to": "r2:1",
          "color": "red",
          "fromPrompt": "Click Uno 5V pin",
          "toPrompt": "Click Resistor r2 lead 1",
          "why": "Starts a second parallel branch at 5 V with its own resistor."
        },
        {
          "from": "r2:2",
          "to": "led2:A",
          "color": "blue",
          "fromPrompt": "Click Resistor r2 lead 2",
          "toPrompt": "Click LED 2 Anode (+)",
          "why": "Prevents current hogging by giving LED 2 its own 220 Ω limit."
        },
        {
          "from": "led2:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click LED 2 Cathode (−)",
          "toPrompt": "Click Uno GND.1 pin",
          "why": "Completes branch 2 cleanly to common GND."
        }
      ],
      "starterCode": "// Hardware-only Ohm's law lab: test parallel branches or tweak resistor values.\nvoid setup() {}\nvoid loop() {}\n",
      "solutionCode": "// Hardware-only Ohm's law lab.\nvoid setup() {}\nvoid loop() {}\n",
      "measure": {
        "probePoints": [
          "led1:A",
          "led2:A",
          "uno:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "branch1_mA",
            "min": 12.5,
            "max": 14.5
          },
          {
            "metric": "branch2_mA",
            "min": 12.5,
            "max": 14.5
          },
          {
            "metric": "total_mA",
            "min": 25,
            "max": 29
          }
        ],
        "prompt": "Verify each parallel branch draws ~13.6 mA (total ~27.3 mA), twice a single branch and 4x the 6.8 mA series case."
      },
      "explain": {
        "prompt": "Compare a single 6.8 mA series circuit (two 220 Ω resistors + 1 LED) with two parallel 13.6 mA branches.",
        "keyConcepts": [
          "series adds resistance",
          "parallel branches draw independent currents",
          "total current equals sum of branch currents"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 240,
            "left": 18,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 40,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r2",
            "type": "wokwi-resistor",
            "top": 120,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 30,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "led2",
            "type": "wokwi-led",
            "top": 110,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": [
          [
            "uno:5V",
            "r1:1",
            "red",
            []
          ],
          [
            "r1:2",
            "led1:A",
            "green",
            []
          ],
          [
            "r1:2",
            "led2:A",
            "blue",
            []
          ],
          [
            "led1:C",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "led2:C",
            "uno:GND.1",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Set R1 and R2 to the closest standard value (~300 Ω exact, 330 Ω accepted) that brings each red LED close to 10 mA.",
        "acceptanceRules": [
          "Both LED branches have dedicated resistors",
          "Branch current between 8.5 mA and 11.0 mA (300 Ω or 330 Ω)"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Count how many resistors lie along the path into led1:A vs led2:A.",
        "Each parallel LED branch needs its own current-limiting resistor so neither LED hogs current.",
        "Connect led2:A through r2 (not r1:2), and wire uno:5V -> r2:1. Practice: calculate R for 10 mA -> R = (5−2)/0.01 = 300 Ω (or 330 Ω)."
      ],
      "commonMistakes": [
        "Sharing one resistor across two parallel LEDs",
        "Forgetting total parallel current equals sum of both branches"
      ],
      "leftPane": {
        "questionPrompt": "Use Ohm's law to compare series resistors (6.8 mA) vs. two parallel red LEDs, giving each branch its own 220 Ω resistor.",
        "terminalCards": [
          {
            "partType": "wokwi-resistor",
            "title": "Current-Limiting Resistors (220Ω / 330Ω)",
            "physicalRule": "Non-polarized (lead 1 and lead 2 are identical). R_series = R1 + R2.",
            "pins": [
              "1",
              "2"
            ]
          },
          {
            "partType": "wokwi-led",
            "title": "Parallel LEDs (Red, Vf = 2.0 V)",
            "physicalRule": "Never parallel bare LEDs on one shared resistor; give each branch its own R.",
            "pins": [
              "A",
              "C"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "V = I × R. Series resistors sum; parallel branches share voltage and require separate resistors per LED.",
            "formula": "I = (5.0 - 2.0) / 440 = 6.8 mA (series)"
          },
          "calculate": {
            "prompt": "Compute LED current when two 220 Ω resistors are wired in series with one red LED on 5 V.",
            "expectedValue": 6.8,
            "unit": "mA",
            "tolerance": 0.34
          },
          "build": {
            "instructions": [
              "Branch 1: uno:5V -> r1:1 -> r1:2 -> led1:A -> led1:C -> uno:GND.1.",
              "Branch 2: uno:5V -> r2:1 -> r2:2 -> led2:A -> led2:C -> uno:GND.1.",
              "Compare separate 220 Ω branches against sharing a single resistor."
            ]
          },
          "measure": {
            "probePoints": [
              "led1:A",
              "led2:A",
              "uno:GND.1"
            ],
            "expectedReadings": [
              {
                "metric": "branch1_mA",
                "min": 12.5,
                "max": 14.5
              }
            ]
          },
          "explain": {
            "prompt": "Why does removing r2 and tying led2:A to r1:2 trigger a shared-resistor warning?",
            "keyConcepts": [
              "current hogs through lower Vf LED",
              "total branch current doubles across shared resistor"
            ]
          },
          "fixFault": {
            "faultDescription": "Both parallel LEDs share resistor r1 instead of each using its own series resistor.",
            "expectedDiagnosis": "Move led2:A onto r2:2 and wire uno:5V to r2:1."
          },
          "challenge": {
            "prompt": "Pick R1 = R2 = 300 Ω or 330 Ω to limit each red LED near 10 mA.",
            "acceptanceRules": [
              "Each LED ~9–10 mA"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Count how many resistors lie along the path into led1:A vs led2:A.",
          "Each parallel LED branch needs its own current-limiting resistor so neither LED hogs current.",
          "Connect led2:A through r2 (not r1:2), and wire uno:5V -> r2:1. Practice: calculate R for 10 mA -> R = (5−2)/0.01 = 300 Ω (or 330 Ω)."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Parallel LEDs on one shared resistor"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-breadboard-half",
            "wokwi-resistor",
            "wokwi-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 240,
                "left": 18,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 40,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r2",
                "type": "wokwi-resistor",
                "top": 120,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 30,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "led2",
                "type": "wokwi-led",
                "top": 110,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "uno:5V",
              "r1:1",
              "red",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "green",
              []
            ],
            [
              "led1:C",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "uno:5V",
              "r2:1",
              "red",
              []
            ],
            [
              "r2:2",
              "led2:A",
              "blue",
              []
            ],
            [
              "led2:C",
              "uno:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "uno:5V",
              "to": "r1:1",
              "color": "red",
              "fromPrompt": "Click Uno 5V pin",
              "toPrompt": "Click Resistor r1 lead 1",
              "why": "Supplies 5 V to the first parallel LED branch."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "green",
              "fromPrompt": "Click Resistor r1 lead 2",
              "toPrompt": "Click LED 1 Anode (+)",
              "why": "Sets safe ~13.6 mA limit for LED 1 independently."
            },
            {
              "from": "led1:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click LED 1 Cathode (−)",
              "toPrompt": "Click Uno GND.1 pin",
              "why": "Completes branch 1 back to GND."
            },
            {
              "from": "uno:5V",
              "to": "r2:1",
              "color": "red",
              "fromPrompt": "Click Uno 5V pin",
              "toPrompt": "Click Resistor r2 lead 1",
              "why": "Starts a second parallel branch at 5 V with its own resistor."
            },
            {
              "from": "r2:2",
              "to": "led2:A",
              "color": "blue",
              "fromPrompt": "Click Resistor r2 lead 2",
              "toPrompt": "Click LED 2 Anode (+)",
              "why": "Prevents current hogging by giving LED 2 its own 220 Ω limit."
            },
            {
              "from": "led2:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click LED 2 Cathode (−)",
              "toPrompt": "Click Uno GND.1 pin",
              "why": "Completes branch 2 cleanly to common GND."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 240,
                "left": 18,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 40,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r2",
                "type": "wokwi-resistor",
                "top": 120,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 30,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "led2",
                "type": "wokwi-led",
                "top": 110,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": [
              [
                "uno:5V",
                "r1:1",
                "red",
                []
              ],
              [
                "r1:2",
                "led1:A",
                "green",
                []
              ],
              [
                "r1:2",
                "led2:A",
                "blue",
                []
              ],
              [
                "led1:C",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "led2:C",
                "uno:GND.1",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "// Hardware-only Ohm's law lab: test parallel branches or tweak resistor values.\nvoid setup() {}\nvoid loop() {}\n",
              "solutionCode": "// Hardware-only Ohm's law lab.\nvoid setup() {}\nvoid loop() {}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": []
      }
    },
    {
      "id": "m1-l1-blink-external-led",
      "wave": 1,
      "module": 1,
      "order": 1,
      "title": "Blink an External LED on D8",
      "level": "beginner",
      "estimatedMinutes": 20,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "objectives": [
        "Wire a 220Ω current-limiting resistor in series with a red LED from digital pin D8 to GND.",
        "Distinguish the LED anode (+) long leg from the cathode (−) flat rim.",
        "Write setup() and loop() code to blink an external LED for 1000 ms ON and 1000 ms OFF."
      ],
      "prerequisites": [
        "m0-l1-breadboard"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "bb",
          "type": "wokwi-breadboard-half",
          "label": "Half Breadboard"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "220Ω Resistor",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "Red LED",
          "attrs": {
            "color": "red"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 240,
            "left": 18,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 70,
            "left": 310,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 120,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "A digital output pin acts like a software-controlled switch: HIGH connects it to 5 V and LOW connects it to 0 V. setup() runs once at power-up; loop() repeats forever. An LED conducts in one direction only: its long leg is the anode (+) and its short leg or flat plastic rim is the cathode (−).",
        "formula": "I = (V_source - V_f) / R = (5.0 - 2.0) / 220 = 13.6 mA",
        "terms": [
          {
            "term": "HIGH / LOW",
            "definition": "5 V (logic 1) vs. 0 V (logic 0) output on Arduino Uno digital pins."
          },
          {
            "term": "Anode (+)",
            "definition": "Longer LED lead that must face the positive signal or resistor."
          },
          {
            "term": "Cathode (−)",
            "definition": "Shorter LED lead beside the flat rim edge; returns to GND."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "Which Arduino function repeats forever after startup?",
        "choices": [
          "setup()",
          "loop()",
          "pinMode()"
        ],
        "correctIndex": 1,
        "explanation": "setup() runs once on reset to configure pins, then loop() runs continuously."
      },
      "calculate": {
        "question": "What current flows through a red LED (Vf = 2.0 V) on a 5.0 V D8 pin with a 220 Ω resistor?",
        "answer": 13.6,
        "unit": "mA",
        "tolerance": 0.68,
        "working": "Subtract the 2.0 V LED drop from the 5.0 V output: 3.0 V across the resistor. Then I = 3.0 / 220 = 0.0136 A = 13.6 mA (safely below the 20 mA pin limit)."
      },
      "wiringSteps": [
        {
          "from": "uno:8",
          "to": "r1:1",
          "color": "green",
          "fromPrompt": "Click Arduino Uno digital pin 8 (D8)",
          "toPrompt": "Click 220 Ω Resistor lead 1",
          "why": "D8 is the signal that will switch the LED."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "green",
          "fromPrompt": "Click 220 Ω Resistor lead 2",
          "toPrompt": "Click Red LED Anode (+) longer leg",
          "why": "The resistor limits current."
        },
        {
          "from": "led1:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click Red LED Cathode (−) flat rim",
          "toPrompt": "Click Arduino Uno GND.1",
          "why": "Current needs a path back."
        }
      ],
      "starterCode": "const int LED_PIN = 8;\n\nvoid setup() {\n  // TODO: make LED_PIN an output\n}\n\nvoid loop() {\n  // TODO: turn the LED on, wait 1 second, turn it off, wait 1 second\n}\n",
      "solutionCode": "const int LED_PIN = 8;\n\nvoid setup() {\n  pinMode(LED_PIN, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(LED_PIN, HIGH);\n  delay(1000);\n  digitalWrite(LED_PIN, LOW);\n  delay(1000);\n}\n",
      "measure": {
        "probePoints": [
          "uno:8",
          "uno:GND.1",
          "led1:A"
        ],
        "expectedReadings": [
          {
            "metric": "D8_HIGH_V",
            "min": 4.8,
            "max": 5.05
          },
          {
            "metric": "D8_LOW_V",
            "min": 0,
            "max": 0.1
          },
          {
            "metric": "LED_current_mA",
            "min": 12.5,
            "max": 14.5
          }
        ],
        "prompt": "Probe between uno:8 and uno:GND.1 while blinking: record HIGH voltage (~5.00 V) and LOW voltage (~0.00 V)."
      },
      "explain": {
        "prompt": "Explain why the LED only lights when D8 is HIGH and why current measures 13.6 mA instead of 5.0 / 220 = 22.7 mA.",
        "keyConcepts": [
          "forward voltage drop (2.0 V)",
          "current only flows HIGH->GND",
          "220 ohm limits pin current"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 240,
            "left": 18,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 70,
            "left": 310,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 120,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": [
          [
            "uno:8",
            "r1:1",
            "green",
            []
          ],
          [
            "r1:2",
            "led1:C",
            "green",
            []
          ],
          [
            "led1:A",
            "uno:GND.1",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Change the blink timing without guided hints: make the LED stay ON for 200 ms and OFF for 800 ms.",
        "acceptanceRules": [
          "Wiring remains valid through 220Ω series resistor on D8",
          "D8 stays HIGH for 200 ms ±5% and LOW for 800 ms ±5% for 3 cycles"
        ],
        "targetTiming": {
          "pin": "8",
          "onMs": 200,
          "offMs": 800,
          "tolerancePct": 5,
          "requiredCycles": 3
        }
      },
      "hints": [
        "What did you expect to happen on D8, and what is happening now?",
        "Look at which LED leg touches the resistor.",
        "An LED conducts only from anode (+) to cathode (−).",
        "Swap the LED legs so r1:2 reaches led1:A and led1:C reaches GND.1; then try blinking on D7 as a practice task."
      ],
      "commonMistakes": [
        "Missing pinMode(8, OUTPUT) — pin stays high-impedance INPUT so LED stays dark or barely glows.",
        "Pin in code (for example 13) differs from wired pin (8).",
        "Missing semicolon at end of digitalWrite or delay statement.",
        "Omitting the second delay(1000) after LOW so the OFF flash lasts only microseconds."
      ],
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "leftPane": {
        "questionPrompt": "Wire a red LED on D8 through a 220 Ω resistor to GND, then write Arduino C++ code to blink it 1000 ms ON and 1000 ms OFF.",
        "terminalCards": [
          {
            "partType": "wokwi-arduino-uno",
            "title": "Arduino Uno D8 & GND",
            "physicalRule": "Digital pin 8 outputs 5 V (HIGH) or 0 V (LOW) when set as OUTPUT. GND pins share a common 0 V return.",
            "pins": [
              "8",
              "GND.1"
            ]
          },
          {
            "partType": "wokwi-led",
            "title": "5mm Red LED (Polarized)",
            "physicalRule": "Longer leg is Anode (+, A); shorter leg beside the flat rim edge is Cathode (−, C). Red Vf ≈ 2.0 V.",
            "pins": [
              "A",
              "C"
            ]
          },
          {
            "partType": "wokwi-resistor",
            "title": "220 Ω Resistor (Non-Polarized)",
            "physicalRule": "No polarity (1 or 2 can face either way). Limits current to (5.0 − 2.0) / 220 = 13.6 mA.",
            "pins": [
              "1",
              "2"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "A digital output pin is a software-controlled switch: HIGH = 5 V, LOW = 0 V. setup() runs once; loop() repeats.",
            "formula": "I = (5.0 - 2.0) / 220 = 13.6 mA"
          },
          "calculate": {
            "prompt": "Compute current with a 220 Ω resistor and red LED (Vf = 2.0 V) on 5 V D8:",
            "expectedValue": 13.6,
            "unit": "mA",
            "tolerance": 0.68
          },
          "build": {
            "instructions": [
              "Connect Uno D8 to resistor lead 1 (uno:8 -> r1:1).",
              "Connect resistor lead 2 to LED Anode (+) (r1:2 -> led1:A).",
              "Connect LED Cathode (−) to Uno GND.1 (led1:C -> uno:GND.1).",
              "Toggle to Code Window, fill both TODOs in setup() and loop(), then click Run."
            ]
          },
          "measure": {
            "probePoints": [
              "uno:8",
              "uno:GND.1",
              "led1:A"
            ],
            "expectedReadings": [
              {
                "metric": "D8_HIGH_V",
                "min": 4.8,
                "max": 5.05
              },
              {
                "metric": "LED_current_mA",
                "min": 12.5,
                "max": 14.5
              }
            ]
          },
          "explain": {
            "prompt": "Why does the circuit read 13.6 mA rather than 5.0 / 220 = 22.7 mA?",
            "keyConcepts": [
              "LED forward voltage 2.0 V",
              "3.0 V remains across 220 ohm",
              "current returns through GND"
            ]
          },
          "fixFault": {
            "faultDescription": "LED is reversed on the board (Cathode connected toward D8, Anode toward GND): it stays dark even when your blink code runs.",
            "expectedDiagnosis": "Swap the LED terminals so resistor r1:2 connects to led1:A (long leg) and led1:C connects to GND."
          },
          "challenge": {
            "prompt": "Change your blink code to 200 ms ON and 800 ms OFF (graded automatically over simulated time).",
            "acceptanceRules": [
              "D8 HIGH 200 ms ±5%",
              "D8 LOW 800 ms ±5%",
              "At least 3 full cycles"
            ]
          }
        },
        "hints": [
          "What did you expect to happen on D8, and what happened instead?",
          "Look at which LED leg touches the resistor.",
          "An LED conducts only from anode (+) to cathode (−).",
          "Wire r1:2 to led1:A and led1:C to uno:GND.1, and in loop() wait 1000 ms after both HIGH and LOW; next try blinking D7."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Missing pinMode",
            "Pin mismatch between code and canvas",
            "Missing semicolon",
            "Missing second delay"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-breadboard-half",
            "wokwi-resistor",
            "wokwi-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 240,
                "left": 18,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 70,
                "left": 310,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 120,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "uno:8",
              "r1:1",
              "green",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "green",
              []
            ],
            [
              "led1:C",
              "uno:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "uno:8",
              "to": "r1:1",
              "color": "green",
              "fromPrompt": "Click Arduino Uno pin D8",
              "toPrompt": "Click 220Ω resistor lead 1",
              "why": "D8 is the signal that will switch the LED."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "green",
              "fromPrompt": "Click resistor lead 2",
              "toPrompt": "Click LED Anode (+) longer leg",
              "why": "The resistor limits current."
            },
            {
              "from": "led1:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click LED Cathode (−) short leg",
              "toPrompt": "Click Uno GND.1",
              "why": "Current needs a path back."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 240,
                "left": 18,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 70,
                "left": 310,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 120,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": [
              [
                "uno:8",
                "r1:1",
                "green",
                []
              ],
              [
                "r1:2",
                "led1:C",
                "green",
                []
              ],
              [
                "led1:A",
                "uno:GND.1",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "blink_d8.ino",
              "starterCode": "const int LED_PIN = 8;\n\nvoid setup() {\n  // TODO: make LED_PIN an output\n}\n\nvoid loop() {\n  // TODO: turn the LED on, wait 1 second, turn it off, wait 1 second\n}\n",
              "solutionCode": "const int LED_PIN = 8;\n\nvoid setup() {\n  pinMode(LED_PIN, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(LED_PIN, HIGH);\n  delay(1000);\n  digitalWrite(LED_PIN, LOW);\n  delay(1000);\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "8",
            "state": "TOGGLE"
          }
        ],
        "behaviour": {
          "type": "blink",
          "pin": "8",
          "onMs": 1000,
          "offMs": 1000,
          "tolerancePct": 5,
          "requiredCycles": 3
        }
      }
    },
    {
      "id": "m1-l2-traffic-light",
      "wave": 1,
      "module": 1,
      "order": 2,
      "title": "Traffic Light Controller",
      "level": "beginner",
      "estimatedMinutes": 20,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Control three separate digital output pins (D10, D9, D8) with a shared helper function.",
        "Maintain mutual exclusion so only one traffic signal shines per normal phase.",
        "Execute Red (5 s) → Green (5 s) → Yellow (2 s) cleanly inside avr8js."
      ],
      "prerequisites": [
        "m1-l1-blink-external-led"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "bb",
          "type": "wokwi-breadboard-half",
          "label": "Half Breadboard"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "Red Resistor (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "r2",
          "type": "wokwi-resistor",
          "label": "Yellow Resistor (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "r3",
          "type": "wokwi-resistor",
          "label": "Green Resistor (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "ledRed",
          "type": "wokwi-led",
          "label": "Red LED",
          "attrs": {
            "color": "red"
          }
        },
        {
          "id": "ledYellow",
          "type": "wokwi-led",
          "label": "Yellow LED",
          "attrs": {
            "color": "yellow"
          }
        },
        {
          "id": "ledGreen",
          "type": "wokwi-led",
          "label": "Green LED",
          "attrs": {
            "color": "green"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 245,
            "left": 16,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 20,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r2",
            "type": "wokwi-resistor",
            "top": 80,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r3",
            "type": "wokwi-resistor",
            "top": 140,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "ledRed",
            "type": "wokwi-led",
            "top": 10,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "ledYellow",
            "type": "wokwi-led",
            "top": 70,
            "left": 410,
            "attrs": {
              "color": "yellow"
            }
          },
          {
            "id": "ledGreen",
            "type": "wokwi-led",
            "top": 130,
            "left": 410,
            "attrs": {
              "color": "green"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "A multi-output system runs statements sequentially from top to bottom inside loop(). Writing a small helper function such as show(r, y, g, ms) sets all three pins in one call so you never accidentally leave the old light turned on when transitioning to the next phase.",
        "formula": "T_cycle = T_red + T_green + T_yellow = 5 + 5 + 2 = 12 s",
        "terms": [
          {
            "term": "Function helper",
            "definition": "Reusable block like show(...) that updates multiple pins together cleanly."
          },
          {
            "term": "State sequence",
            "definition": "Ordered transitions over time (Red -> Green -> Yellow)."
          },
          {
            "term": "Pin mapping",
            "definition": "Matching C++ constants (RED=10, YELLOW=9, GREEN=8) to physical wires."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "With `const int RED = 10, YELLOW = 9, GREEN = 8;`, which Arduino header pin drives the Green LED?",
        "choices": [
          "D8",
          "D9",
          "D10"
        ],
        "correctIndex": 0,
        "explanation": "GREEN is set to constant 8, matching digital pin D8 on the Arduino Uno header."
      },
      "calculate": {
        "question": "If Red stays on 5 s, Green stays on 5 s, and Yellow stays on 2 s, how long is one complete traffic cycle in seconds?",
        "answer": 12,
        "unit": "s",
        "tolerance": 0.6,
        "working": "Add every phase duration in sequence: 5 s + 5 s + 2 s = 12 s per complete cycle."
      },
      "wiringSteps": [
        {
          "from": "uno:10",
          "to": "r1:1",
          "color": "orange",
          "fromPrompt": "Click Uno digital pin 10 (D10)",
          "toPrompt": "Click Red resistor r1:1 (220 Ω)",
          "why": "Assigns D10 to control the Red stop signal."
        },
        {
          "from": "r1:2",
          "to": "ledRed:A",
          "color": "orange",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click Red LED Anode (+)",
          "why": "Limits current into the Red LED."
        },
        {
          "from": "ledRed:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click Red LED Cathode (−)",
          "toPrompt": "Click Uno GND.1",
          "why": "Completes the Red LED loop back to GND."
        },
        {
          "from": "uno:9",
          "to": "r2:1",
          "color": "yellow",
          "fromPrompt": "Click Uno digital pin 9 (D9)",
          "toPrompt": "Click Yellow resistor r2:1 (220 Ω)",
          "why": "Assigns D9 to control the Yellow caution signal."
        },
        {
          "from": "r2:2",
          "to": "ledYellow:A",
          "color": "yellow",
          "fromPrompt": "Click r2:2",
          "toPrompt": "Click Yellow LED Anode (+)",
          "why": "Limits current into the Yellow LED."
        },
        {
          "from": "ledYellow:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click Yellow LED Cathode (−)",
          "toPrompt": "Click Uno GND.1",
          "why": "Shares common GND return."
        },
        {
          "from": "uno:8",
          "to": "r3:1",
          "color": "green",
          "fromPrompt": "Click Uno digital pin 8 (D8)",
          "toPrompt": "Click Green resistor r3:1 (220 Ω)",
          "why": "Assigns D8 to control the Green go signal."
        },
        {
          "from": "r3:2",
          "to": "ledGreen:A",
          "color": "green",
          "fromPrompt": "Click r3:2",
          "toPrompt": "Click Green LED Anode (+)",
          "why": "Limits current into the Green LED."
        },
        {
          "from": "ledGreen:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click Green LED Cathode (−)",
          "toPrompt": "Click Uno GND.1",
          "why": "Completes all three LED ground paths."
        }
      ],
      "starterCode": "const int RED = 10, YELLOW = 9, GREEN = 8;\n\nvoid show(int r, int y, int g, int ms) {\n  // TODO: write RED, YELLOW, GREEN outputs and delay for ms\n}\n\nvoid setup() {\n  // TODO: set RED, YELLOW, GREEN pins as OUTPUT\n}\n\nvoid loop() {\n  // TODO: Red 5000ms -> Green 5000ms -> Yellow 2000ms\n}\n",
      "solutionCode": "const int RED = 10, YELLOW = 9, GREEN = 8;\n\nvoid show(int r, int y, int g, int ms) {\n  digitalWrite(RED, r);\n  digitalWrite(YELLOW, y);\n  digitalWrite(GREEN, g);\n  delay(ms);\n}\n\nvoid setup() {\n  pinMode(RED, OUTPUT);\n  pinMode(YELLOW, OUTPUT);\n  pinMode(GREEN, OUTPUT);\n}\n\nvoid loop() {\n  show(HIGH, LOW, LOW, 5000);\n  show(LOW, LOW, HIGH, 5000);\n  show(LOW, HIGH, LOW, 2000);\n}\n",
      "faultCode": "const int RED = 9, YELLOW = 10, GREEN = 8;\n\nvoid show(int r, int y, int g, int ms) {\n  digitalWrite(RED, r);\n  digitalWrite(YELLOW, y);\n  digitalWrite(GREEN, g);\n  delay(ms);\n}\n\nvoid setup() {\n  pinMode(RED, OUTPUT);\n  pinMode(YELLOW, OUTPUT);\n  pinMode(GREEN, OUTPUT);\n}\n\nvoid loop() {\n  show(HIGH, LOW, LOW, 5000);\n  show(LOW, LOW, HIGH, 5000);\n  show(LOW, HIGH, LOW, 2000);\n}\n",
      "measure": {
        "probePoints": [
          "uno:10",
          "uno:9",
          "uno:8"
        ],
        "expectedReadings": [
          {
            "metric": "active_pin_V",
            "min": 4.8,
            "max": 5.05
          }
        ],
        "prompt": "Watch the cycle Red -> Green -> Yellow and probe active output pins (D10 -> D8 -> D9 reads 5.0 V in turn)."
      },
      "explain": {
        "prompt": "Why does setting all three pins inside `show(...)` prevent overlapping colors during a normal transition?",
        "keyConcepts": [
          "overwrites previous pin states explicitly",
          "sequential top-to-bottom execution",
          "deterministic cycle sum"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 245,
            "left": 16,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 20,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r2",
            "type": "wokwi-resistor",
            "top": 80,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r3",
            "type": "wokwi-resistor",
            "top": 140,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "ledRed",
            "type": "wokwi-led",
            "top": 10,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "ledYellow",
            "type": "wokwi-led",
            "top": 70,
            "left": 410,
            "attrs": {
              "color": "yellow"
            }
          },
          {
            "id": "ledGreen",
            "type": "wokwi-led",
            "top": 130,
            "left": 410,
            "attrs": {
              "color": "green"
            }
          }
        ],
        "connections": [
          [
            "uno:10",
            "r1:1",
            "orange",
            []
          ],
          [
            "r1:2",
            "ledRed:A",
            "orange",
            []
          ],
          [
            "ledRed:C",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "uno:9",
            "r2:1",
            "yellow",
            []
          ],
          [
            "r2:2",
            "ledYellow:A",
            "yellow",
            []
          ],
          [
            "ledYellow:C",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "uno:8",
            "r3:1",
            "green",
            []
          ],
          [
            "r3:2",
            "ledGreen:A",
            "green",
            []
          ],
          [
            "ledGreen:C",
            "uno:GND.1",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Update `loop()` so Red and Yellow shine together for 1 s (1000 ms) as a ready warning right before switching to Green.",
        "acceptanceRules": [
          "Sequence runs Red -> Red+Yellow (1 s) -> Green -> Yellow",
          "Valid 220 Ω wiring on D10, D9, D8"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Compare each pin number constant in your code (`RED`, `YELLOW`, `GREEN`) with the physical Uno pins you wired.",
        "C++ executes top to bottom; swapped pin constants illuminate the wrong LED during that phase.",
        "Use RED = 10, YELLOW = 9, GREEN = 8. Practice: add a pedestrian flash warning at the end of Green."
      ],
      "commonMistakes": [
        "Swapping pin constants between colors",
        "Forgetting to turn previous LED LOW before delaying"
      ],
      "leftPane": {
        "questionPrompt": "Wire Red (D10), Yellow (D9), and Green (D8) LEDs with 220 Ω resistors and program a 12-second Red → Green → Yellow traffic cycle.",
        "terminalCards": [
          {
            "partType": "wokwi-arduino-uno",
            "title": "Digital Pins D8, D9, D10",
            "physicalRule": "Configure all three pins as OUTPUT in setup() and assign constants matching physical wires (RED=10, YELLOW=9, GREEN=8).",
            "pins": [
              "8",
              "9",
              "10",
              "GND.1"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "Code runs sequentially in loop(). A show(r, y, g, ms) helper keeps mutually exclusive light phases clean.",
            "formula": "5 + 5 + 2 = 12 s"
          },
          "calculate": {
            "prompt": "Total cycle period in seconds for 5s Red + 5s Green + 2s Yellow?",
            "expectedValue": 12,
            "unit": "s",
            "tolerance": 0.6
          },
          "build": {
            "instructions": [
              "Wire D10->r1->ledRed, D9->r2->ledYellow, D8->r3->ledGreen -> GND.1.",
              "Complete setup() and loop() and Run."
            ]
          },
          "measure": {
            "probePoints": [
              "uno:10",
              "uno:9",
              "uno:8"
            ],
            "expectedReadings": [
              {
                "metric": "active_pin_V",
                "min": 4.8,
                "max": 5.05
              }
            ]
          },
          "explain": {
            "prompt": "Why does updating all 3 pins in show() avoid overlapping colors?",
            "keyConcepts": [
              "explicit HIGH/LOW per phase",
              "sequential order"
            ]
          },
          "fixFault": {
            "faultDescription": "Two pin constants are swapped in code (RED = 9, YELLOW = 10), turning on Yellow when Red should shine.",
            "expectedDiagnosis": "Swap RED back to 10 and YELLOW back to 9 to match the wiring."
          },
          "challenge": {
            "prompt": "Turn Red and Yellow ON together for 1000 ms before switching to Green.",
            "acceptanceRules": [
              "Sequence Red -> Red+Yellow -> Green -> Yellow"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Compare each pin number constant in your code (`RED`, `YELLOW`, `GREEN`) with the physical Uno pins you wired.",
          "C++ executes top to bottom; swapped pin constants illuminate the wrong LED during that phase.",
          "Use RED = 10, YELLOW = 9, GREEN = 8. Practice: add a pedestrian flash warning at the end of Green."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Swapped pin constants",
            "Leaving previous color HIGH"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-breadboard-half",
            "wokwi-resistor",
            "wokwi-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 245,
                "left": 16,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 20,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r2",
                "type": "wokwi-resistor",
                "top": 80,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r3",
                "type": "wokwi-resistor",
                "top": 140,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "ledRed",
                "type": "wokwi-led",
                "top": 10,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "ledYellow",
                "type": "wokwi-led",
                "top": 70,
                "left": 410,
                "attrs": {
                  "color": "yellow"
                }
              },
              {
                "id": "ledGreen",
                "type": "wokwi-led",
                "top": 130,
                "left": 410,
                "attrs": {
                  "color": "green"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "uno:10",
              "r1:1",
              "orange",
              []
            ],
            [
              "r1:2",
              "ledRed:A",
              "orange",
              []
            ],
            [
              "ledRed:C",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "uno:9",
              "r2:1",
              "yellow",
              []
            ],
            [
              "r2:2",
              "ledYellow:A",
              "yellow",
              []
            ],
            [
              "ledYellow:C",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "uno:8",
              "r3:1",
              "green",
              []
            ],
            [
              "r3:2",
              "ledGreen:A",
              "green",
              []
            ],
            [
              "ledGreen:C",
              "uno:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "uno:10",
              "to": "r1:1",
              "color": "orange",
              "fromPrompt": "Click Uno digital pin 10 (D10)",
              "toPrompt": "Click Red resistor r1:1 (220 Ω)",
              "why": "Assigns D10 to control the Red stop signal."
            },
            {
              "from": "r1:2",
              "to": "ledRed:A",
              "color": "orange",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click Red LED Anode (+)",
              "why": "Limits current into the Red LED."
            },
            {
              "from": "ledRed:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click Red LED Cathode (−)",
              "toPrompt": "Click Uno GND.1",
              "why": "Completes the Red LED loop back to GND."
            },
            {
              "from": "uno:9",
              "to": "r2:1",
              "color": "yellow",
              "fromPrompt": "Click Uno digital pin 9 (D9)",
              "toPrompt": "Click Yellow resistor r2:1 (220 Ω)",
              "why": "Assigns D9 to control the Yellow caution signal."
            },
            {
              "from": "r2:2",
              "to": "ledYellow:A",
              "color": "yellow",
              "fromPrompt": "Click r2:2",
              "toPrompt": "Click Yellow LED Anode (+)",
              "why": "Limits current into the Yellow LED."
            },
            {
              "from": "ledYellow:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click Yellow LED Cathode (−)",
              "toPrompt": "Click Uno GND.1",
              "why": "Shares common GND return."
            },
            {
              "from": "uno:8",
              "to": "r3:1",
              "color": "green",
              "fromPrompt": "Click Uno digital pin 8 (D8)",
              "toPrompt": "Click Green resistor r3:1 (220 Ω)",
              "why": "Assigns D8 to control the Green go signal."
            },
            {
              "from": "r3:2",
              "to": "ledGreen:A",
              "color": "green",
              "fromPrompt": "Click r3:2",
              "toPrompt": "Click Green LED Anode (+)",
              "why": "Limits current into the Green LED."
            },
            {
              "from": "ledGreen:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click Green LED Cathode (−)",
              "toPrompt": "Click Uno GND.1",
              "why": "Completes all three LED ground paths."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 245,
                "left": 16,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 20,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r2",
                "type": "wokwi-resistor",
                "top": 80,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r3",
                "type": "wokwi-resistor",
                "top": 140,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "ledRed",
                "type": "wokwi-led",
                "top": 10,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "ledYellow",
                "type": "wokwi-led",
                "top": 70,
                "left": 410,
                "attrs": {
                  "color": "yellow"
                }
              },
              {
                "id": "ledGreen",
                "type": "wokwi-led",
                "top": 130,
                "left": 410,
                "attrs": {
                  "color": "green"
                }
              }
            ],
            "connections": [
              [
                "uno:10",
                "r1:1",
                "orange",
                []
              ],
              [
                "r1:2",
                "ledRed:A",
                "orange",
                []
              ],
              [
                "ledRed:C",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "uno:9",
                "r2:1",
                "yellow",
                []
              ],
              [
                "r2:2",
                "ledYellow:A",
                "yellow",
                []
              ],
              [
                "ledYellow:C",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "uno:8",
                "r3:1",
                "green",
                []
              ],
              [
                "r3:2",
                "ledGreen:A",
                "green",
                []
              ],
              [
                "ledGreen:C",
                "uno:GND.1",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "const int RED = 10, YELLOW = 9, GREEN = 8;\n\nvoid show(int r, int y, int g, int ms) {\n  // TODO: write RED, YELLOW, GREEN outputs and delay for ms\n}\n\nvoid setup() {\n  // TODO: set RED, YELLOW, GREEN pins as OUTPUT\n}\n\nvoid loop() {\n  // TODO: Red 5000ms -> Green 5000ms -> Yellow 2000ms\n}\n",
              "solutionCode": "const int RED = 10, YELLOW = 9, GREEN = 8;\n\nvoid show(int r, int y, int g, int ms) {\n  digitalWrite(RED, r);\n  digitalWrite(YELLOW, y);\n  digitalWrite(GREEN, g);\n  delay(ms);\n}\n\nvoid setup() {\n  pinMode(RED, OUTPUT);\n  pinMode(YELLOW, OUTPUT);\n  pinMode(GREEN, OUTPUT);\n}\n\nvoid loop() {\n  show(HIGH, LOW, LOW, 5000);\n  show(LOW, LOW, HIGH, 5000);\n  show(LOW, HIGH, LOW, 2000);\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "10",
            "state": "OUTPUT"
          },
          {
            "partId": "uno",
            "pin": "9",
            "state": "OUTPUT"
          },
          {
            "partId": "uno",
            "pin": "8",
            "state": "OUTPUT"
          }
        ]
      }
    },
    {
      "id": "m1-l3-led-chaser",
      "wave": 1,
      "module": 1,
      "order": 3,
      "title": "5-LED Chaser & Arrays",
      "level": "beginner",
      "estimatedMinutes": 25,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Store multiple pin numbers cleanly inside a C++ array (`int PINS[]`).",
        "Iterate over pins 0..4 with a `for` loop without overflowing array bounds (`i < 5`).",
        "Verify sequential 100 ms LED sweeps across D2–D6 inside avr8js."
      ],
      "prerequisites": [
        "m1-l2-traffic-light"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "bb",
          "type": "wokwi-breadboard-half",
          "label": "Half Breadboard"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "R1 (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "r2",
          "type": "wokwi-resistor",
          "label": "R2 (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "r3",
          "type": "wokwi-resistor",
          "label": "R3 (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "r4",
          "type": "wokwi-resistor",
          "label": "R4 (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "r5",
          "type": "wokwi-resistor",
          "label": "R5 (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "LED 1 (D2)",
          "attrs": {
            "color": "red"
          }
        },
        {
          "id": "led2",
          "type": "wokwi-led",
          "label": "LED 2 (D3)",
          "attrs": {
            "color": "red"
          }
        },
        {
          "id": "led3",
          "type": "wokwi-led",
          "label": "LED 3 (D4)",
          "attrs": {
            "color": "red"
          }
        },
        {
          "id": "led4",
          "type": "wokwi-led",
          "label": "LED 4 (D5)",
          "attrs": {
            "color": "red"
          }
        },
        {
          "id": "led5",
          "type": "wokwi-led",
          "label": "LED 5 (D6)",
          "attrs": {
            "color": "red"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 245,
            "left": 16,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 12,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r2",
            "type": "wokwi-resistor",
            "top": 52,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r3",
            "type": "wokwi-resistor",
            "top": 92,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r4",
            "type": "wokwi-resistor",
            "top": 132,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r5",
            "type": "wokwi-resistor",
            "top": 172,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 2,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "led2",
            "type": "wokwi-led",
            "top": 42,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "led3",
            "type": "wokwi-led",
            "top": 82,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "led4",
            "type": "wokwi-led",
            "top": 122,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "led5",
            "type": "wokwi-led",
            "top": 162,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "Instead of copy-pasting 5 blocks of `pinMode` and `digitalWrite`, arrays group pin numbers under one name and a `for` loop steps through index 0 to 4. In C++, a 5-element array ends at index 4 — reading index 5 reads random memory past the array.",
        "formula": "T_pass = N_leds × T_dwell = 5 × 100 ms = 500 ms",
        "terms": [
          {
            "term": "Zero-based indexing",
            "definition": "First element is PINS[0] (D2); last element in a 5-item array is PINS[4] (D6)."
          },
          {
            "term": "`i < 5` condition",
            "definition": "Visits indexes 0, 1, 2, 3, 4 and stops safely before index 5."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "In `const int PINS[] = {2, 3, 4, 5, 6};`, what is the valid index range for a 5-LED array?",
        "choices": [
          "1 to 5",
          "0 to 4",
          "0 to 5"
        ],
        "correctIndex": 1,
        "explanation": "C++ arrays start at 0, so five elements occupy slots 0, 1, 2, 3, and 4."
      },
      "calculate": {
        "question": "If each of the 5 LEDs stays on for 100 ms in one forward pass, how many milliseconds does one pass take?",
        "answer": 500,
        "unit": "ms",
        "tolerance": 25,
        "working": "5 LEDs × 100 ms per LED = 500 ms for one complete forward sweep from D2 to D6."
      },
      "wiringSteps": [
        {
          "from": "uno:2",
          "to": "r1:1",
          "color": "orange",
          "fromPrompt": "Click Uno D2",
          "toPrompt": "Click r1:1",
          "why": "Channel 0 (PINS[0] = D2)."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "orange",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click led1:A",
          "why": "Limits current for LED 1."
        },
        {
          "from": "led1:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click led1:C",
          "toPrompt": "Click Uno GND.1",
          "why": "Returns LED 1 to GND."
        },
        {
          "from": "uno:3",
          "to": "r2:1",
          "color": "yellow",
          "fromPrompt": "Click Uno D3",
          "toPrompt": "Click r2:1",
          "why": "Channel 1 (PINS[1] = D3)."
        },
        {
          "from": "r2:2",
          "to": "led2:A",
          "color": "yellow",
          "fromPrompt": "Click r2:2",
          "toPrompt": "Click led2:A",
          "why": "Limits current for LED 2."
        },
        {
          "from": "led2:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click led2:C",
          "toPrompt": "Click Uno GND.1",
          "why": "Returns LED 2 to GND."
        },
        {
          "from": "uno:4",
          "to": "r3:1",
          "color": "green",
          "fromPrompt": "Click Uno D4",
          "toPrompt": "Click r3:1",
          "why": "Channel 2 (PINS[2] = D4)."
        },
        {
          "from": "r3:2",
          "to": "led3:A",
          "color": "green",
          "fromPrompt": "Click r3:2",
          "toPrompt": "Click led3:A",
          "why": "Limits current for LED 3."
        },
        {
          "from": "led3:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click led3:C",
          "toPrompt": "Click Uno GND.1",
          "why": "Returns LED 3 to GND."
        },
        {
          "from": "uno:5",
          "to": "r4:1",
          "color": "blue",
          "fromPrompt": "Click Uno D5",
          "toPrompt": "Click r4:1",
          "why": "Channel 3 (PINS[3] = D5)."
        },
        {
          "from": "r4:2",
          "to": "led4:A",
          "color": "blue",
          "fromPrompt": "Click r4:2",
          "toPrompt": "Click led4:A",
          "why": "Limits current for LED 4."
        },
        {
          "from": "led4:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click led4:C",
          "toPrompt": "Click Uno GND.1",
          "why": "Returns LED 4 to GND."
        },
        {
          "from": "uno:6",
          "to": "r5:1",
          "color": "green",
          "fromPrompt": "Click Uno D6",
          "toPrompt": "Click r5:1",
          "why": "Channel 4 (PINS[4] = D6)."
        },
        {
          "from": "r5:2",
          "to": "led5:A",
          "color": "green",
          "fromPrompt": "Click r5:2",
          "toPrompt": "Click led5:A",
          "why": "Limits current for LED 5."
        },
        {
          "from": "led5:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click led5:C",
          "toPrompt": "Click Uno GND.1",
          "why": "Returns LED 5 to GND."
        }
      ],
      "starterCode": "const int PINS[] = {2, 3, 4, 5, 6};\n\nvoid setup() {\n  // TODO: loop i from 0 to 4 and configure PINS[i] as OUTPUT\n}\n\nvoid loop() {\n  // TODO: sweep each PINS[i] HIGH for 100ms, then LOW\n}\n",
      "solutionCode": "const int PINS[] = {2, 3, 4, 5, 6};\n\nvoid setup() {\n  for (int i = 0; i < 5; i++) pinMode(PINS[i], OUTPUT);\n}\n\nvoid loop() {\n  for (int i = 0; i < 5; i++) {\n    digitalWrite(PINS[i], HIGH);\n    delay(100);\n    digitalWrite(PINS[i], LOW);\n  }\n}\n",
      "faultCode": "const int PINS[] = {2, 3, 4, 5, 6};\n\nvoid setup() {\n  for (int i = 0; i < 5; i++) pinMode(PINS[i], OUTPUT);\n}\n\nvoid loop() {\n  for (int i = 0; i <= 5; i++) {\n    digitalWrite(PINS[i], HIGH);\n    delay(100);\n    digitalWrite(PINS[i], LOW);\n  }\n}\n",
      "measure": {
        "probePoints": [
          "uno:2",
          "uno:6",
          "uno:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "sweep_pass_ms",
            "min": 480,
            "max": 520
          }
        ],
        "prompt": "Watch D2 through D6 sweep one LED every 100 ms (500 ms total pass) with no overlap."
      },
      "explain": {
        "prompt": "What risk appears when changing `i < 5` to `i <= 5` on a 5-element array?",
        "keyConcepts": [
          "index 5 is out of bounds",
          "reads garbage memory beyond PINS",
          "can drive unintended hardware pins"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 245,
            "left": 16,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 12,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r2",
            "type": "wokwi-resistor",
            "top": 52,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r3",
            "type": "wokwi-resistor",
            "top": 92,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r4",
            "type": "wokwi-resistor",
            "top": 132,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r5",
            "type": "wokwi-resistor",
            "top": 172,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 2,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "led2",
            "type": "wokwi-led",
            "top": 42,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "led3",
            "type": "wokwi-led",
            "top": 82,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "led4",
            "type": "wokwi-led",
            "top": 122,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "led5",
            "type": "wokwi-led",
            "top": 162,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": [
          [
            "uno:2",
            "r1:1",
            "orange",
            []
          ],
          [
            "r1:2",
            "led1:A",
            "orange",
            []
          ],
          [
            "led1:C",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "uno:3",
            "r2:1",
            "yellow",
            []
          ],
          [
            "r2:2",
            "led2:A",
            "yellow",
            []
          ],
          [
            "led2:C",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "uno:4",
            "r3:1",
            "green",
            []
          ],
          [
            "r3:2",
            "led3:A",
            "green",
            []
          ],
          [
            "led3:C",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "uno:5",
            "r4:1",
            "blue",
            []
          ],
          [
            "r4:2",
            "led4:A",
            "blue",
            []
          ],
          [
            "led4:C",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "uno:6",
            "r5:1",
            "green",
            []
          ],
          [
            "r5:2",
            "led5:A",
            "green",
            []
          ],
          [
            "led5:C",
            "uno:GND.1",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Make the LED chaser bounce smoothly back and forth (`D2 -> D3 -> D4 -> D5 -> D6 -> D5 -> D4 -> D3 -> D2 ...`) without repeating D6 or D2 twice at the ends.",
        "acceptanceRules": [
          "Sequence follows 2->3->4->5->6->5->4->3->2",
          "Only one LED ON at a time"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Look closely at the loop condition (`i < 5` vs `i <= 5`) inside `loop()`.",
        "C++ array indexes start at 0, so valid slots in a 5-item array are 0..4; index 5 reads out of bounds.",
        "Change `i <= 5` back to `i < 5`. Practice: bounce back from index 3 down to 1 after the forward loop."
      ],
      "commonMistakes": [
        "Using <= instead of < for array length (off-by-one overrun)",
        "Forgetting to turn each LED LOW after delay(100)"
      ],
      "leftPane": {
        "questionPrompt": "Wire 5 LEDs on D2–D6 through 220 Ω resistors and sweep them sequentially using an array and a for loop.",
        "terminalCards": [
          {
            "partType": "wokwi-arduino-uno",
            "title": "GPIO Array D2–D6",
            "physicalRule": "Store {2,3,4,5,6} in an array of 5 ints (indexes 0..4) and loop with i < 5.",
            "pins": [
              "2",
              "3",
              "4",
              "5",
              "6",
              "GND.1"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "Arrays store pin lists cleanly and `for` loops step index 0..4 (`i < 5`).",
            "formula": "5 LEDs × 100 ms = 500 ms pass"
          },
          "calculate": {
            "prompt": "Duration of one forward pass in ms at 100 ms per LED?",
            "expectedValue": 500,
            "unit": "ms",
            "tolerance": 25
          },
          "build": {
            "instructions": [
              "Wire D2–D6 through r1–r5 to led1–led5 and GND.1.",
              "Sweep PINS[0..4] one LED at a time."
            ]
          },
          "measure": {
            "probePoints": [
              "uno:2",
              "uno:6",
              "uno:GND.1"
            ],
            "expectedReadings": [
              {
                "metric": "sweep_pass_ms",
                "min": 480,
                "max": 520
              }
            ]
          },
          "explain": {
            "prompt": "Why does i <= 5 cause bugs or glitches?",
            "keyConcepts": [
              "array overrun past index 4",
              "uninitialized memory read"
            ]
          },
          "fixFault": {
            "faultDescription": "Loop condition uses `i <= 5` on a 5-element array, reading past the array end.",
            "expectedDiagnosis": "Replace `i <= 5` with `i < 5`."
          },
          "challenge": {
            "prompt": "Bounce back and forth without repeating the end LEDs twice.",
            "acceptanceRules": [
              "Sequence 2->3->4->5->6->5->4->3->2"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Look closely at the loop condition (`i < 5` vs `i <= 5`) inside `loop()`.",
          "C++ array indexes start at 0, so valid slots in a 5-item array are 0..4; index 5 reads out of bounds.",
          "Change `i <= 5` back to `i < 5`. Practice: bounce back from index 3 down to 1 after the forward loop."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Off-by-one loop bound <= 5"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-breadboard-half",
            "wokwi-resistor",
            "wokwi-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 245,
                "left": 16,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 12,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r2",
                "type": "wokwi-resistor",
                "top": 52,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r3",
                "type": "wokwi-resistor",
                "top": 92,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r4",
                "type": "wokwi-resistor",
                "top": 132,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r5",
                "type": "wokwi-resistor",
                "top": 172,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 2,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "led2",
                "type": "wokwi-led",
                "top": 42,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "led3",
                "type": "wokwi-led",
                "top": 82,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "led4",
                "type": "wokwi-led",
                "top": 122,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "led5",
                "type": "wokwi-led",
                "top": 162,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "uno:2",
              "r1:1",
              "orange",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "orange",
              []
            ],
            [
              "led1:C",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "uno:3",
              "r2:1",
              "yellow",
              []
            ],
            [
              "r2:2",
              "led2:A",
              "yellow",
              []
            ],
            [
              "led2:C",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "uno:4",
              "r3:1",
              "green",
              []
            ],
            [
              "r3:2",
              "led3:A",
              "green",
              []
            ],
            [
              "led3:C",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "uno:5",
              "r4:1",
              "blue",
              []
            ],
            [
              "r4:2",
              "led4:A",
              "blue",
              []
            ],
            [
              "led4:C",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "uno:6",
              "r5:1",
              "green",
              []
            ],
            [
              "r5:2",
              "led5:A",
              "green",
              []
            ],
            [
              "led5:C",
              "uno:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "uno:2",
              "to": "r1:1",
              "color": "orange",
              "fromPrompt": "Click Uno D2",
              "toPrompt": "Click r1:1",
              "why": "Channel 0 (PINS[0] = D2)."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "orange",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click led1:A",
              "why": "Limits current for LED 1."
            },
            {
              "from": "led1:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click led1:C",
              "toPrompt": "Click Uno GND.1",
              "why": "Returns LED 1 to GND."
            },
            {
              "from": "uno:3",
              "to": "r2:1",
              "color": "yellow",
              "fromPrompt": "Click Uno D3",
              "toPrompt": "Click r2:1",
              "why": "Channel 1 (PINS[1] = D3)."
            },
            {
              "from": "r2:2",
              "to": "led2:A",
              "color": "yellow",
              "fromPrompt": "Click r2:2",
              "toPrompt": "Click led2:A",
              "why": "Limits current for LED 2."
            },
            {
              "from": "led2:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click led2:C",
              "toPrompt": "Click Uno GND.1",
              "why": "Returns LED 2 to GND."
            },
            {
              "from": "uno:4",
              "to": "r3:1",
              "color": "green",
              "fromPrompt": "Click Uno D4",
              "toPrompt": "Click r3:1",
              "why": "Channel 2 (PINS[2] = D4)."
            },
            {
              "from": "r3:2",
              "to": "led3:A",
              "color": "green",
              "fromPrompt": "Click r3:2",
              "toPrompt": "Click led3:A",
              "why": "Limits current for LED 3."
            },
            {
              "from": "led3:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click led3:C",
              "toPrompt": "Click Uno GND.1",
              "why": "Returns LED 3 to GND."
            },
            {
              "from": "uno:5",
              "to": "r4:1",
              "color": "blue",
              "fromPrompt": "Click Uno D5",
              "toPrompt": "Click r4:1",
              "why": "Channel 3 (PINS[3] = D5)."
            },
            {
              "from": "r4:2",
              "to": "led4:A",
              "color": "blue",
              "fromPrompt": "Click r4:2",
              "toPrompt": "Click led4:A",
              "why": "Limits current for LED 4."
            },
            {
              "from": "led4:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click led4:C",
              "toPrompt": "Click Uno GND.1",
              "why": "Returns LED 4 to GND."
            },
            {
              "from": "uno:6",
              "to": "r5:1",
              "color": "green",
              "fromPrompt": "Click Uno D6",
              "toPrompt": "Click r5:1",
              "why": "Channel 4 (PINS[4] = D6)."
            },
            {
              "from": "r5:2",
              "to": "led5:A",
              "color": "green",
              "fromPrompt": "Click r5:2",
              "toPrompt": "Click led5:A",
              "why": "Limits current for LED 5."
            },
            {
              "from": "led5:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click led5:C",
              "toPrompt": "Click Uno GND.1",
              "why": "Returns LED 5 to GND."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 245,
                "left": 16,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 12,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r2",
                "type": "wokwi-resistor",
                "top": 52,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r3",
                "type": "wokwi-resistor",
                "top": 92,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r4",
                "type": "wokwi-resistor",
                "top": 132,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r5",
                "type": "wokwi-resistor",
                "top": 172,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 2,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "led2",
                "type": "wokwi-led",
                "top": 42,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "led3",
                "type": "wokwi-led",
                "top": 82,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "led4",
                "type": "wokwi-led",
                "top": 122,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "led5",
                "type": "wokwi-led",
                "top": 162,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": [
              [
                "uno:2",
                "r1:1",
                "orange",
                []
              ],
              [
                "r1:2",
                "led1:A",
                "orange",
                []
              ],
              [
                "led1:C",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "uno:3",
                "r2:1",
                "yellow",
                []
              ],
              [
                "r2:2",
                "led2:A",
                "yellow",
                []
              ],
              [
                "led2:C",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "uno:4",
                "r3:1",
                "green",
                []
              ],
              [
                "r3:2",
                "led3:A",
                "green",
                []
              ],
              [
                "led3:C",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "uno:5",
                "r4:1",
                "blue",
                []
              ],
              [
                "r4:2",
                "led4:A",
                "blue",
                []
              ],
              [
                "led4:C",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "uno:6",
                "r5:1",
                "green",
                []
              ],
              [
                "r5:2",
                "led5:A",
                "green",
                []
              ],
              [
                "led5:C",
                "uno:GND.1",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "const int PINS[] = {2, 3, 4, 5, 6};\n\nvoid setup() {\n  // TODO: loop i from 0 to 4 and configure PINS[i] as OUTPUT\n}\n\nvoid loop() {\n  // TODO: sweep each PINS[i] HIGH for 100ms, then LOW\n}\n",
              "solutionCode": "const int PINS[] = {2, 3, 4, 5, 6};\n\nvoid setup() {\n  for (int i = 0; i < 5; i++) pinMode(PINS[i], OUTPUT);\n}\n\nvoid loop() {\n  for (int i = 0; i < 5; i++) {\n    digitalWrite(PINS[i], HIGH);\n    delay(100);\n    digitalWrite(PINS[i], LOW);\n  }\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "2",
            "state": "OUTPUT"
          },
          {
            "partId": "uno",
            "pin": "3",
            "state": "OUTPUT"
          },
          {
            "partId": "uno",
            "pin": "4",
            "state": "OUTPUT"
          },
          {
            "partId": "uno",
            "pin": "5",
            "state": "OUTPUT"
          },
          {
            "partId": "uno",
            "pin": "6",
            "state": "OUTPUT"
          }
        ]
      }
    },
    {
      "id": "m2-l1-button-pullup",
      "wave": 1,
      "module": 2,
      "order": 1,
      "title": "Pushbutton & INPUT_PULLUP",
      "level": "beginner",
      "estimatedMinutes": 20,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Avoid floating digital inputs by enabling the ATmega328P internal pull-up resistor with INPUT_PULLUP.",
        "Wire a 4-pin pushbutton diagonally (1.l to D2, 2.r to GND) so pressing pulls D2 cleanly LOW (0 V).",
        "Drive an external red LED on D8 whenever the button reads LOW."
      ],
      "prerequisites": [
        "m1-l3-led-chaser"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "bb",
          "type": "wokwi-breadboard-half",
          "label": "Half Breadboard"
        },
        {
          "id": "btn1",
          "type": "wokwi-pushbutton",
          "label": "Pushbutton Switch"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "220Ω Resistor",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "Red LED",
          "attrs": {
            "color": "red"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 240,
            "left": 16,
            "attrs": {}
          },
          {
            "id": "btn1",
            "type": "wokwi-pushbutton",
            "top": 55,
            "left": 300,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 140,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 125,
            "left": 415,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "An un-connected digital pin configured as plain `INPUT` floats — stray electric fields can make `digitalRead()` jump between HIGH and LOW at random. Configuring `pinMode(2, INPUT_PULLUP)` turns on an internal ~35 kΩ resistor to 5 V, holding D2 steadily HIGH until the pushbutton shorts it to GND (0 V).",
        "formula": "Open button + INPUT_PULLUP => D2 = 5 V (HIGH); Pressed => D2 = 0 V (LOW)",
        "terms": [
          {
            "term": "Floating input",
            "definition": "Unconnected pin with no pull-up or pull-down whose voltage drifts unpredictably."
          },
          {
            "term": "INPUT_PULLUP",
            "definition": "Internal resistor pulling an open input to 5 V so pressing to GND reads LOW (active-low)."
          },
          {
            "term": "Diagonal pins (1.l / 2.r)",
            "definition": "Pins across the internal switch gap so current only bridges while pressed."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "With `pinMode(2, INPUT_PULLUP)` and a button connecting D2 to GND, what does `digitalRead(2)` return while the button is pressed?",
        "choices": [
          "HIGH (5 V)",
          "LOW (0 V)",
          "Alternating random noise"
        ],
        "correctIndex": 1,
        "explanation": "Pressing closes the button directly to GND, pulling D2 down to 0 V (LOW)."
      },
      "calculate": {
        "question": "What voltage (in Volts) appears at Arduino pin D2 relative to GND while the pushbutton to GND is held down?",
        "answer": 0,
        "unit": "V",
        "tolerance": 0.2,
        "working": "Closing the switch ties D2 straight to GND.1 (0 V), overwhelming the high-resistance (~35 kΩ) internal pull-up."
      },
      "wiringSteps": [
        {
          "from": "uno:2",
          "to": "btn1:1.l",
          "color": "blue",
          "fromPrompt": "Click Uno D2",
          "toPrompt": "Click Pushbutton pin 1.l",
          "why": "Senses button state on digital input D2."
        },
        {
          "from": "btn1:2.r",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click Pushbutton pin 2.r (diagonal)",
          "toPrompt": "Click Uno GND.1",
          "why": "Pulls D2 to 0 V when pressed."
        },
        {
          "from": "uno:8",
          "to": "r1:1",
          "color": "green",
          "fromPrompt": "Click Uno D8",
          "toPrompt": "Click 220 Ω Resistor r1:1",
          "why": "Drives indicator LED through D8."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "green",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click LED Anode (+)",
          "why": "Limits LED current to 13.6 mA."
        },
        {
          "from": "led1:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click LED Cathode (−)",
          "toPrompt": "Click Uno GND.1",
          "why": "Completes LED return path to GND."
        }
      ],
      "starterCode": "void setup() {\n  // TODO: configure D2 with internal pull-up and D8 as OUTPUT\n}\n\nvoid loop() {\n  // TODO: turn D8 LED ON only while D2 reads LOW (pressed)\n}\n",
      "solutionCode": "void setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(8, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(8, digitalRead(2) == LOW ? HIGH : LOW);\n}\n",
      "faultCode": "void setup() {\n  pinMode(2, INPUT);\n  pinMode(8, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(8, digitalRead(2) == LOW ? HIGH : LOW);\n}\n",
      "measure": {
        "probePoints": [
          "uno:2",
          "uno:8",
          "uno:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "D2_open_V",
            "min": 4.8,
            "max": 5.05
          },
          {
            "metric": "D2_pressed_V",
            "min": 0,
            "max": 0.1
          }
        ],
        "prompt": "Hold the button on the canvas and watch the LED turn ON while D2 drops from 5 V to 0 V."
      },
      "explain": {
        "prompt": "Why does removing `_PULLUP` (changing `INPUT_PULLUP` to `INPUT`) cause false triggers when the button is not pressed?",
        "keyConcepts": [
          "pin has no pull-up reference when open",
          "active-low expects idle HIGH",
          "floating reads falsely LOW/noisy"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 240,
            "left": 16,
            "attrs": {}
          },
          {
            "id": "btn1",
            "type": "wokwi-pushbutton",
            "top": 55,
            "left": 300,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 140,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 125,
            "left": 415,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": [
          [
            "uno:2",
            "btn1:1.l",
            "blue",
            []
          ],
          [
            "btn1:2.r",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "uno:8",
            "r1:1",
            "green",
            []
          ],
          [
            "r1:2",
            "led1:A",
            "green",
            []
          ],
          [
            "led1:C",
            "uno:GND.1",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Invert the logic so the LED stays ON while released and turns OFF only while the button is held down.",
        "acceptanceRules": [
          "LED ON when button open",
          "LED OFF while button pressed"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Check the `pinMode` call for digital pin D2 inside `setup()`.",
        "An internal pull-up holds an idle switch HIGH so pressing pulls LOW cleanly.",
        "Replace `pinMode(2, INPUT)` with `pinMode(2, INPUT_PULLUP)`. Practice: invert HIGH/LOW in loop()."
      ],
      "commonMistakes": [
        "Using INPUT instead of INPUT_PULLUP",
        "Wiring button across 1.l and 1.r instead of diagonal 1.l and 2.r"
      ],
      "leftPane": {
        "questionPrompt": "Wire a pushbutton from D2 to GND and an LED on D8, using INPUT_PULLUP so the LED turns ON only while pressed.",
        "terminalCards": [
          {
            "partType": "wokwi-pushbutton",
            "title": "Pushbutton (1.l / 2.r)",
            "physicalRule": "Use diagonal pins 1.l and 2.r; pair 1.l–1.r is permanently shorted.",
            "pins": [
              "1.l",
              "1.r",
              "2.l",
              "2.r"
            ]
          },
          {
            "partType": "wokwi-arduino-uno",
            "title": "Uno D2 (INPUT_PULLUP) & D8",
            "physicalRule": "INPUT_PULLUP pulls D2 weakly HIGH (5 V) until button shorts it to GND (0 V).",
            "pins": [
              "2",
              "8",
              "GND.1"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "INPUT_PULLUP holds open inputs HIGH; pressing to GND reads LOW.",
            "formula": "Pressed D2 = 0 V (LOW)"
          },
          "calculate": {
            "prompt": "Voltage at D2 when button to GND is pressed?",
            "expectedValue": 0,
            "unit": "V",
            "tolerance": 0.2
          },
          "build": {
            "instructions": [
              "Wire D2 -> btn1:1.l, btn1:2.r -> GND.1, D8 -> r1 -> led1 -> GND.1.",
              "Use pinMode(2, INPUT_PULLUP) and light D8 when LOW."
            ]
          },
          "measure": {
            "probePoints": [
              "uno:2",
              "uno:8"
            ],
            "expectedReadings": [
              {
                "metric": "D2_pressed_V",
                "min": 0,
                "max": 0.1
              }
            ]
          },
          "explain": {
            "prompt": "Why does INPUT fail when open?",
            "keyConcepts": [
              "floating pin",
              "active-low needs pull-up"
            ]
          },
          "fixFault": {
            "faultDescription": "Code configures pinMode(2, INPUT) instead of INPUT_PULLUP, leaving D2 floating when released.",
            "expectedDiagnosis": "Change pinMode(2, INPUT) to pinMode(2, INPUT_PULLUP)."
          },
          "challenge": {
            "prompt": "Invert the behaviour so LED is ON when released and OFF when pressed.",
            "acceptanceRules": [
              "Inverted active-high output"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Check the `pinMode` call for digital pin D2 inside `setup()`.",
          "An internal pull-up holds an idle switch HIGH so pressing pulls LOW cleanly.",
          "Replace `pinMode(2, INPUT)` with `pinMode(2, INPUT_PULLUP)`. Practice: invert HIGH/LOW in loop()."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Missing INPUT_PULLUP",
            "Button same-side short"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-breadboard-half",
            "wokwi-pushbutton",
            "wokwi-resistor",
            "wokwi-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 240,
                "left": 16,
                "attrs": {}
              },
              {
                "id": "btn1",
                "type": "wokwi-pushbutton",
                "top": 55,
                "left": 300,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 140,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 125,
                "left": 415,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "uno:2",
              "btn1:1.l",
              "blue",
              []
            ],
            [
              "btn1:2.r",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "uno:8",
              "r1:1",
              "green",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "green",
              []
            ],
            [
              "led1:C",
              "uno:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "uno:2",
              "to": "btn1:1.l",
              "color": "blue",
              "fromPrompt": "Click Uno D2",
              "toPrompt": "Click Pushbutton pin 1.l",
              "why": "Senses button state on digital input D2."
            },
            {
              "from": "btn1:2.r",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click Pushbutton pin 2.r (diagonal)",
              "toPrompt": "Click Uno GND.1",
              "why": "Pulls D2 to 0 V when pressed."
            },
            {
              "from": "uno:8",
              "to": "r1:1",
              "color": "green",
              "fromPrompt": "Click Uno D8",
              "toPrompt": "Click 220 Ω Resistor r1:1",
              "why": "Drives indicator LED through D8."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "green",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click LED Anode (+)",
              "why": "Limits LED current to 13.6 mA."
            },
            {
              "from": "led1:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click LED Cathode (−)",
              "toPrompt": "Click Uno GND.1",
              "why": "Completes LED return path to GND."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 240,
                "left": 16,
                "attrs": {}
              },
              {
                "id": "btn1",
                "type": "wokwi-pushbutton",
                "top": 55,
                "left": 300,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 140,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 125,
                "left": 415,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": [
              [
                "uno:2",
                "btn1:1.l",
                "blue",
                []
              ],
              [
                "btn1:2.r",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "uno:8",
                "r1:1",
                "green",
                []
              ],
              [
                "r1:2",
                "led1:A",
                "green",
                []
              ],
              [
                "led1:C",
                "uno:GND.1",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "void setup() {\n  // TODO: configure D2 with internal pull-up and D8 as OUTPUT\n}\n\nvoid loop() {\n  // TODO: turn D8 LED ON only while D2 reads LOW (pressed)\n}\n",
              "solutionCode": "void setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(8, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(8, digitalRead(2) == LOW ? HIGH : LOW);\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "2",
            "state": "INPUT_PULLUP"
          },
          {
            "partId": "uno",
            "pin": "8",
            "state": "OUTPUT"
          }
        ]
      }
    },
    {
      "id": "m2-l2-debounced-toggle",
      "wave": 1,
      "module": 2,
      "order": 2,
      "title": "Edge Detection & Switch Debounce",
      "level": "beginner",
      "estimatedMinutes": 25,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Track edge transitions (`now != last`) and ignore < 20 ms mechanical contact chatter using `millis()`.",
        "Toggle an LED cleanly once per physical press without blocking CPU execution.",
        "Verify 20 consecutive bouncy button presses produce exactly 20 clean state toggles."
      ],
      "prerequisites": [
        "m2-l1-button-pullup"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "bb",
          "type": "wokwi-breadboard-half",
          "label": "Half Breadboard"
        },
        {
          "id": "btn1",
          "type": "wokwi-pushbutton",
          "label": "Pushbutton (5ms Bounce)",
          "attrs": {
            "bounce": "1"
          }
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "220Ω Resistor",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "Red LED",
          "attrs": {
            "color": "red"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 240,
            "left": 16,
            "attrs": {}
          },
          {
            "id": "btn1",
            "type": "wokwi-pushbutton",
            "top": 55,
            "left": 300,
            "attrs": {
              "bounce": "1"
            }
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 140,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 125,
            "left": 415,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "Real metal switch contacts spring and chatter for ~5 ms when closed, making one finger press look like 3–5 rapid pulses to a 16 MHz CPU. Recording `changedAt = millis()` whenever the pin changes and accepting a new `stable` state only after 20 ms of calm filters out every bounce.",
        "formula": "t_event = t_start + Δt; stable when (millis() - changedAt) > 20",
        "terms": [
          {
            "term": "Contact bounce",
            "definition": "Short 1–10 ms bursts of HIGH/LOW chatter when mechanical metal blades collide."
          },
          {
            "term": "Edge detection",
            "definition": "Acting only when stable state shifts from HIGH to LOW (falling edge)."
          },
          {
            "term": "millis()",
            "definition": "Non-blocking millisecond clock since reset used for elapsed-time checks."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "Why does comparing `millis() - changedAt > 20` stop contact bounce from toggling an LED multiple times per click?",
        "choices": [
          "It waits until mechanical chatter settles for 20 ms before updating `stable`",
          "It slows down the Arduino CPU clock to 50 Hz",
          "It turns off the LED permanently after 20 presses"
        ],
        "correctIndex": 0,
        "explanation": "Bouncing transitions reset `changedAt`, so only a signal that stays steady past 20 ms counts as a real press."
      },
      "calculate": {
        "question": "If an event begins at t = 4000 ms and lasts 1500 ms, at what timestamp t (in ms) does it finish?",
        "answer": 5500,
        "unit": "ms",
        "tolerance": 10,
        "working": "Subtract/add elapsed timestamps cleanly: 4000 ms + 1500 ms = 5500 ms (the basis of `millis() - start >= 1500`)."
      },
      "wiringSteps": [
        {
          "from": "uno:2",
          "to": "btn1:1.l",
          "color": "blue",
          "fromPrompt": "Click Uno D2",
          "toPrompt": "Click Pushbutton 1.l",
          "why": "Reads raw noisy switch contacts on D2."
        },
        {
          "from": "btn1:2.r",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click Pushbutton 2.r",
          "toPrompt": "Click Uno GND.1",
          "why": "Connects switch return to GND."
        },
        {
          "from": "uno:8",
          "to": "r1:1",
          "color": "green",
          "fromPrompt": "Click Uno D8",
          "toPrompt": "Click r1:1",
          "why": "Drives toggled LED output."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "green",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click LED Anode (+)",
          "why": "Series resistor limits current."
        },
        {
          "from": "led1:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click LED Cathode (−)",
          "toPrompt": "Click Uno GND.1",
          "why": "Returns LED current to GND."
        }
      ],
      "starterCode": "bool led = false, stable = HIGH, last = HIGH;\nunsigned long changedAt = 0;\n\nvoid setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(8, OUTPUT);\n}\n\nvoid loop() {\n  // TODO: track edge changes, debounce 20 ms via millis(), toggle led on falling edge\n}\n",
      "solutionCode": "bool led = false, stable = HIGH, last = HIGH;\nunsigned long changedAt = 0;\n\nvoid setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(8, OUTPUT);\n}\n\nvoid loop() {\n  bool now = digitalRead(2);\n  if (now != last) { changedAt = millis(); last = now; }\n  if (millis() - changedAt > 20 && now != stable) {\n    stable = now;\n    if (stable == LOW) { led = !led; digitalWrite(8, led); }\n  }\n}\n",
      "faultCode": "bool led = false, last = HIGH;\n\nvoid setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(8, OUTPUT);\n}\n\nvoid loop() {\n  bool now = digitalRead(2);\n  if (now == LOW && last == HIGH) {\n    led = !led;\n    digitalWrite(8, led);\n  }\n  last = now;\n}\n",
      "measure": {
        "probePoints": [
          "uno:8",
          "uno:2"
        ],
        "expectedReadings": [
          {
            "metric": "toggles_per_20_presses",
            "min": 20,
            "max": 20
          }
        ],
        "prompt": "Press and release the bouncy button on canvas: each press toggles D8 exactly once cleanly."
      },
      "explain": {
        "prompt": "Why can `digitalRead(2)` flip `led` 2–4 times on a single physical click when debounce filtering is removed?",
        "keyConcepts": [
          "metal contacts bounce for ~5 ms",
          "loop() runs thousands of times per millisecond",
          "millis() timer enforces steady state"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 240,
            "left": 16,
            "attrs": {}
          },
          {
            "id": "btn1",
            "type": "wokwi-pushbutton",
            "top": 55,
            "left": 300,
            "attrs": {
              "bounce": "1"
            }
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 140,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 125,
            "left": 415,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": [
          [
            "uno:2",
            "btn1:1.l",
            "blue",
            []
          ],
          [
            "btn1:2.r",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "uno:8",
            "r1:1",
            "green",
            []
          ],
          [
            "r1:2",
            "led1:A",
            "green",
            []
          ],
          [
            "led1:C",
            "uno:GND.1",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Add a long-press reset: holding the button down for at least 1000 ms forces the LED OFF even if it was just toggled ON.",
        "acceptanceRules": [
          "Short bouncy clicks toggle LED reliably",
          "Holding >= 1000 ms turns LED OFF"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Look where `stable` / `last` state updates in `loop()` and whether time elapsed since `changedAt` is checked.",
        "Switch contacts bounce mechanically for ~5 ms; require 20 ms without transitions before acting.",
        "Save `changedAt = millis()` on every change and update `stable` only when `millis() - changedAt > 20`. Practice: check `millis() - pressedAt >= 1000` while `stable == LOW` to turn OFF."
      ],
      "commonMistakes": [
        "Missing debounce check on raw edge",
        "Using blocking delay(500) that misses short presses"
      ],
      "leftPane": {
        "questionPrompt": "Read a noisy 5 ms-bouncing pushbutton on D2 and toggle LED D8 exactly once per press using millis() debouncing.",
        "terminalCards": [
          {
            "partType": "wokwi-pushbutton",
            "title": "Bouncing Pushbutton",
            "physicalRule": "Mechanical contacts chatter ~5 ms on closure/release.",
            "pins": [
              "1.l",
              "1.r",
              "2.l",
              "2.r"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "Track transitions and wait > 20 ms via millis() before accepting a falling edge.",
            "formula": "millis() - changedAt > 20"
          },
          "calculate": {
            "prompt": "Time when a 1500 ms interval starting at t = 4000 ms finishes?",
            "expectedValue": 5500,
            "unit": "ms",
            "tolerance": 10
          },
          "build": {
            "instructions": [
              "Wire D2 -> btn1:1.l, btn1:2.r -> GND.1, D8 -> r1 -> led1 -> GND.1.",
              "Implement non-blocking 20 ms debounce toggle."
            ]
          },
          "measure": {
            "probePoints": [
              "uno:8",
              "uno:2"
            ],
            "expectedReadings": [
              {
                "metric": "toggles_per_20_presses",
                "min": 20,
                "max": 20
              }
            ]
          },
          "explain": {
            "prompt": "Why does raw edge detection over-count bouncy presses?",
            "keyConcepts": [
              "chatter pulses",
              "microcontroller polls faster than 5 ms"
            ]
          },
          "fixFault": {
            "faultDescription": "No debounce wait in code, so one 5 ms-bouncy press flips the LED unpredictably.",
            "expectedDiagnosis": "Add 20 ms `millis()` stability timer before toggling."
          },
          "challenge": {
            "prompt": "Make a 1000 ms long press turn the LED OFF.",
            "acceptanceRules": [
              "Long press >= 1000 ms forces LOW"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Look where `stable` / `last` state updates in `loop()` and whether time elapsed since `changedAt` is checked.",
          "Switch contacts bounce mechanically for ~5 ms; require 20 ms without transitions before acting.",
          "Save `changedAt = millis()` on every change and update `stable` only when `millis() - changedAt > 20`. Practice: check `millis() - pressedAt >= 1000` while `stable == LOW` to turn OFF."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "No debounce filter",
            "Checking HIGH instead of LOW"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-breadboard-half",
            "wokwi-pushbutton",
            "wokwi-resistor",
            "wokwi-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 240,
                "left": 16,
                "attrs": {}
              },
              {
                "id": "btn1",
                "type": "wokwi-pushbutton",
                "top": 55,
                "left": 300,
                "attrs": {
                  "bounce": "1"
                }
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 140,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 125,
                "left": 415,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "uno:2",
              "btn1:1.l",
              "blue",
              []
            ],
            [
              "btn1:2.r",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "uno:8",
              "r1:1",
              "green",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "green",
              []
            ],
            [
              "led1:C",
              "uno:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "uno:2",
              "to": "btn1:1.l",
              "color": "blue",
              "fromPrompt": "Click Uno D2",
              "toPrompt": "Click Pushbutton 1.l",
              "why": "Reads raw noisy switch contacts on D2."
            },
            {
              "from": "btn1:2.r",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click Pushbutton 2.r",
              "toPrompt": "Click Uno GND.1",
              "why": "Connects switch return to GND."
            },
            {
              "from": "uno:8",
              "to": "r1:1",
              "color": "green",
              "fromPrompt": "Click Uno D8",
              "toPrompt": "Click r1:1",
              "why": "Drives toggled LED output."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "green",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click LED Anode (+)",
              "why": "Series resistor limits current."
            },
            {
              "from": "led1:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click LED Cathode (−)",
              "toPrompt": "Click Uno GND.1",
              "why": "Returns LED current to GND."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 240,
                "left": 16,
                "attrs": {}
              },
              {
                "id": "btn1",
                "type": "wokwi-pushbutton",
                "top": 55,
                "left": 300,
                "attrs": {
                  "bounce": "1"
                }
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 140,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 125,
                "left": 415,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": [
              [
                "uno:2",
                "btn1:1.l",
                "blue",
                []
              ],
              [
                "btn1:2.r",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "uno:8",
                "r1:1",
                "green",
                []
              ],
              [
                "r1:2",
                "led1:A",
                "green",
                []
              ],
              [
                "led1:C",
                "uno:GND.1",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "bool led = false, stable = HIGH, last = HIGH;\nunsigned long changedAt = 0;\n\nvoid setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(8, OUTPUT);\n}\n\nvoid loop() {\n  // TODO: track edge changes, debounce 20 ms via millis(), toggle led on falling edge\n}\n",
              "solutionCode": "bool led = false, stable = HIGH, last = HIGH;\nunsigned long changedAt = 0;\n\nvoid setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(8, OUTPUT);\n}\n\nvoid loop() {\n  bool now = digitalRead(2);\n  if (now != last) { changedAt = millis(); last = now; }\n  if (millis() - changedAt > 20 && now != stable) {\n    stable = now;\n    if (stable == LOW) { led = !led; digitalWrite(8, led); }\n  }\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "2",
            "state": "INPUT_PULLUP"
          },
          {
            "partId": "uno",
            "pin": "8",
            "state": "OUTPUT"
          }
        ]
      }
    },
    {
      "id": "m2-l3-pedestrian-crossing",
      "wave": 1,
      "module": 2,
      "order": 3,
      "title": "Pedestrian Crossing & Serial Monitor",
      "level": "beginner",
      "estimatedMinutes": 25,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Combine a pushbutton input (D2), four 220 Ω LED outputs (D10, D9, D8, D7), and Serial logging.",
        "Match `Serial.begin(9600)` baud rate cleanly between Uno firmware and the Serial Monitor.",
        "Transition through GO → SLOW (2 s) → WALK (5 s) → GO upon button request."
      ],
      "prerequisites": [
        "m2-l2-debounced-toggle"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "bb",
          "type": "wokwi-breadboard-half",
          "label": "Half Breadboard"
        },
        {
          "id": "btn1",
          "type": "wokwi-pushbutton",
          "label": "Walk Request Button"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "R1 (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "r2",
          "type": "wokwi-resistor",
          "label": "R2 (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "r3",
          "type": "wokwi-resistor",
          "label": "R3 (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "r4",
          "type": "wokwi-resistor",
          "label": "R4 (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "ledRed",
          "type": "wokwi-led",
          "label": "Car Red (D10)",
          "attrs": {
            "color": "red"
          }
        },
        {
          "id": "ledYellow",
          "type": "wokwi-led",
          "label": "Car Yellow (D9)",
          "attrs": {
            "color": "yellow"
          }
        },
        {
          "id": "ledGreen",
          "type": "wokwi-led",
          "label": "Car Green (D8)",
          "attrs": {
            "color": "green"
          }
        },
        {
          "id": "ledWalk",
          "type": "wokwi-led",
          "label": "Walk LED (D7)",
          "attrs": {
            "color": "blue"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 245,
            "left": 16,
            "attrs": {}
          },
          {
            "id": "btn1",
            "type": "wokwi-pushbutton",
            "top": 20,
            "left": 510,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 12,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r2",
            "type": "wokwi-resistor",
            "top": 62,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r3",
            "type": "wokwi-resistor",
            "top": 112,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r4",
            "type": "wokwi-resistor",
            "top": 162,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "ledRed",
            "type": "wokwi-led",
            "top": 2,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "ledYellow",
            "type": "wokwi-led",
            "top": 52,
            "left": 410,
            "attrs": {
              "color": "yellow"
            }
          },
          {
            "id": "ledGreen",
            "type": "wokwi-led",
            "top": 102,
            "left": 410,
            "attrs": {
              "color": "green"
            }
          },
          {
            "id": "ledWalk",
            "type": "wokwi-led",
            "top": 152,
            "left": 410,
            "attrs": {
              "color": "blue"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "A pedestrian crossing sits in the `GO` state (green LED on) until a walker presses the `D2` request button. On press, it sequences through `SLOW` (yellow for 2 s), `WALK` (car red + walk signal on for 5 s), and logs each state name over UART (`Serial.begin(9600)`).",
        "formula": "Crossing sequence = SLOW (2 s) + WALK (5 s) = 7 s",
        "terms": [
          {
            "term": "Baud rate (9600 bps)",
            "definition": "Bits per second speed shared between Uno TX/RX UART and the Serial Monitor."
          },
          {
            "term": "Serial.println()",
            "definition": "Sends ASCII status lines over D1 (TX) for real-time debugging."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "Why does Serial Monitor print scrambled characters when firmware uses `Serial.begin(4800)` while the monitor is set to 9600?",
        "choices": [
          "Both ends must sample bits at the exact same baud rate",
          "4800 baud reverses LED polarity",
          "Arduino ignores `println()` below 9600"
        ],
        "correctIndex": 0,
        "explanation": "UART has no separate clock wire, so mismatched bit timing causes garbled bytes."
      },
      "calculate": {
        "question": "If SLOW runs 2 seconds and WALK runs 5 seconds, what is the total crossing stop time in seconds?",
        "answer": 7,
        "unit": "s",
        "tolerance": 0.35,
        "working": "Add SLOW (2 s) + WALK (5 s) = 7 s total wait before traffic returns to GO."
      },
      "wiringSteps": [
        {
          "from": "uno:10",
          "to": "r1:1",
          "color": "orange",
          "fromPrompt": "Click Uno D10",
          "toPrompt": "Click r1:1",
          "why": "Drives Car Red LED."
        },
        {
          "from": "r1:2",
          "to": "ledRed:A",
          "color": "orange",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click ledRed:A",
          "why": "Limits current for Car Red."
        },
        {
          "from": "ledRed:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click ledRed:C",
          "toPrompt": "Click Uno GND.1",
          "why": "Returns Car Red to GND."
        },
        {
          "from": "uno:9",
          "to": "r2:1",
          "color": "yellow",
          "fromPrompt": "Click Uno D9",
          "toPrompt": "Click r2:1",
          "why": "Drives Car Yellow LED."
        },
        {
          "from": "r2:2",
          "to": "ledYellow:A",
          "color": "yellow",
          "fromPrompt": "Click r2:2",
          "toPrompt": "Click ledYellow:A",
          "why": "Limits current for Car Yellow."
        },
        {
          "from": "ledYellow:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click ledYellow:C",
          "toPrompt": "Click Uno GND.1",
          "why": "Returns Car Yellow to GND."
        },
        {
          "from": "uno:8",
          "to": "r3:1",
          "color": "green",
          "fromPrompt": "Click Uno D8",
          "toPrompt": "Click r3:1",
          "why": "Drives Car Green LED."
        },
        {
          "from": "r3:2",
          "to": "ledGreen:A",
          "color": "green",
          "fromPrompt": "Click r3:2",
          "toPrompt": "Click ledGreen:A",
          "why": "Limits current for Car Green."
        },
        {
          "from": "ledGreen:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click ledGreen:C",
          "toPrompt": "Click Uno GND.1",
          "why": "Returns Car Green to GND."
        },
        {
          "from": "uno:7",
          "to": "r4:1",
          "color": "blue",
          "fromPrompt": "Click Uno D7",
          "toPrompt": "Click r4:1",
          "why": "Drives Pedestrian Walk LED."
        },
        {
          "from": "r4:2",
          "to": "ledWalk:A",
          "color": "blue",
          "fromPrompt": "Click r4:2",
          "toPrompt": "Click ledWalk:A",
          "why": "Limits current for Walk LED."
        },
        {
          "from": "ledWalk:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click ledWalk:C",
          "toPrompt": "Click Uno GND.1",
          "why": "Returns Walk LED to GND."
        },
        {
          "from": "uno:2",
          "to": "btn1:1.l",
          "color": "blue",
          "fromPrompt": "Click Uno D2",
          "toPrompt": "Click Button 1.l",
          "why": "Senses pedestrian crossing request."
        },
        {
          "from": "btn1:2.r",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click Button 2.r",
          "toPrompt": "Click Uno GND.1",
          "why": "Pulls D2 LOW on button press."
        }
      ],
      "starterCode": "void lights(int r, int y, int g, int walk, const char *name, int ms) {\n  digitalWrite(10, r); digitalWrite(9, y); digitalWrite(8, g); digitalWrite(7, walk);\n  Serial.println(name);\n  delay(ms);\n}\n\nvoid setup() {\n  // TODO: start Serial at 9600, configure D2 INPUT_PULLUP, D7-D10 OUTPUT, and start in GO\n}\n\nvoid loop() {\n  // TODO: when D2 reads LOW, run SLOW (2000ms) -> WALK (5000ms) -> GO\n}\n",
      "solutionCode": "void lights(int r, int y, int g, int walk, const char *name, int ms) {\n  digitalWrite(10, r); digitalWrite(9, y); digitalWrite(8, g); digitalWrite(7, walk);\n  Serial.println(name);\n  delay(ms);\n}\n\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(2, INPUT_PULLUP);\n  for (int p = 7; p <= 10; p++) pinMode(p, OUTPUT);\n  lights(LOW, LOW, HIGH, LOW, \"GO\", 0);\n}\n\nvoid loop() {\n  if (digitalRead(2) == LOW) {\n    lights(LOW, HIGH, LOW, LOW, \"SLOW\", 2000);\n    lights(HIGH, LOW, LOW, HIGH, \"WALK\", 5000);\n    lights(LOW, LOW, HIGH, LOW, \"GO\", 0);\n  }\n}\n",
      "faultCode": "void lights(int r, int y, int g, int walk, const char *name, int ms) {\n  digitalWrite(10, r); digitalWrite(9, y); digitalWrite(8, g); digitalWrite(7, walk);\n  Serial.println(name);\n  delay(ms);\n}\n\nvoid setup() {\n  Serial.begin(4800);\n  pinMode(2, INPUT_PULLUP);\n  for (int p = 7; p <= 10; p++) pinMode(p, OUTPUT);\n  lights(LOW, LOW, HIGH, LOW, \"GO\", 0);\n}\n\nvoid loop() {\n  if (digitalRead(2) == LOW) {\n    lights(LOW, HIGH, LOW, LOW, \"SLOW\", 2000);\n    lights(HIGH, LOW, LOW, HIGH, \"WALK\", 5000);\n    lights(LOW, LOW, HIGH, LOW, \"GO\", 0);\n  }\n}\n",
      "measure": {
        "probePoints": [
          "uno:10",
          "uno:7",
          "uno:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "Serial_states",
            "min": 3,
            "max": 3
          }
        ],
        "prompt": "Open Code Window Serial Monitor (9600 baud), hold the crossing button, and verify GO -> SLOW -> WALK -> GO."
      },
      "explain": {
        "prompt": "Why does UART Serial fail cleanly without a clock line whenever the sender baud does not match the monitor?",
        "keyConcepts": [
          "asynchronous framing relies on agreed baud rate",
          "9600 vs 4800 halves bit sampling period"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bb",
            "type": "wokwi-breadboard-half",
            "top": 245,
            "left": 16,
            "attrs": {}
          },
          {
            "id": "btn1",
            "type": "wokwi-pushbutton",
            "top": 20,
            "left": 510,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 12,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r2",
            "type": "wokwi-resistor",
            "top": 62,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r3",
            "type": "wokwi-resistor",
            "top": 112,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r4",
            "type": "wokwi-resistor",
            "top": 162,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "ledRed",
            "type": "wokwi-led",
            "top": 2,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "ledYellow",
            "type": "wokwi-led",
            "top": 52,
            "left": 410,
            "attrs": {
              "color": "yellow"
            }
          },
          {
            "id": "ledGreen",
            "type": "wokwi-led",
            "top": 102,
            "left": 410,
            "attrs": {
              "color": "green"
            }
          },
          {
            "id": "ledWalk",
            "type": "wokwi-led",
            "top": 152,
            "left": 410,
            "attrs": {
              "color": "blue"
            }
          }
        ],
        "connections": [
          [
            "uno:10",
            "r1:1",
            "orange",
            []
          ],
          [
            "r1:2",
            "ledRed:A",
            "orange",
            []
          ],
          [
            "ledRed:C",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "uno:9",
            "r2:1",
            "yellow",
            []
          ],
          [
            "r2:2",
            "ledYellow:A",
            "yellow",
            []
          ],
          [
            "ledYellow:C",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "uno:8",
            "r3:1",
            "green",
            []
          ],
          [
            "r3:2",
            "ledGreen:A",
            "green",
            []
          ],
          [
            "ledGreen:C",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "uno:7",
            "r4:1",
            "blue",
            []
          ],
          [
            "r4:2",
            "ledWalk:A",
            "blue",
            []
          ],
          [
            "ledWalk:C",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "uno:2",
            "btn1:1.l",
            "blue",
            []
          ],
          [
            "btn1:2.r",
            "uno:GND.1",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Ignore new button presses for a 10 s (10000 ms) cooldown window after each crossing returns to GO.",
        "acceptanceRules": [
          "First press triggers SLOW -> WALK -> GO",
          "Press within 10s cooldown does NOT restart crossing"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Check the numeric speed inside `Serial.begin(...)`.",
        "Both microcontroller and Serial Monitor must agree on 9600 bits per second.",
        "Change `Serial.begin(4800)` to `Serial.begin(9600)`. Practice: record `lastDone = millis()` after returning to GO and require `millis() - lastDone >= 10000`."
      ],
      "commonMistakes": [
        "Baud rate mismatch in Serial.begin()",
        "Forgetting pinMode on walk LED D7"
      ],
      "leftPane": {
        "questionPrompt": "Build a pedestrian crossing with Car LEDs (D10–D8), Walk LED (D7), Button (D2), and 9600 baud Serial status.",
        "terminalCards": [
          {
            "partType": "wokwi-arduino-uno",
            "title": "Traffic + Walk Signals",
            "physicalRule": "Red=D10, Yellow=D9, Green=D8, Walk=D7, Button=D2; UART TX/RX defaults to 9600 baud.",
            "pins": [
              "10",
              "9",
              "8",
              "7",
              "2",
              "GND.1"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "State machine prints GO, SLOW, WALK over Serial (9600 baud) and drives car + walk LEDs.",
            "formula": "2 s + 5 s = 7 s crossing"
          },
          "calculate": {
            "prompt": "Combined crossing duration (SLOW 2s + WALK 5s) in seconds?",
            "expectedValue": 7,
            "unit": "s",
            "tolerance": 0.35
          },
          "build": {
            "instructions": [
              "Wire D10..D7 through 220 Ω resistors to LEDs and D2 -> btn1 -> GND.1.",
              "Match 9600 baud in Serial.begin(9600) and implement crossing cycle."
            ]
          },
          "measure": {
            "probePoints": [
              "uno:10",
              "uno:7"
            ],
            "expectedReadings": [
              {
                "metric": "Serial_states",
                "min": 3,
                "max": 3
              }
            ]
          },
          "explain": {
            "prompt": "Why does 4800 baud produce garbled output at 9600 baud monitor?",
            "keyConcepts": [
              "UART baud rate must match",
              "sample timing drift"
            ]
          },
          "fixFault": {
            "faultDescription": "Firmware calls Serial.begin(4800) instead of Serial.begin(9600), garbling state logs.",
            "expectedDiagnosis": "Set Serial.begin(9600)."
          },
          "challenge": {
            "prompt": "Add a 10 s cooldown ignoring button presses right after returning to GO.",
            "acceptanceRules": [
              "Ignores button during 10 s window"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Check the numeric speed inside `Serial.begin(...)`.",
          "Both microcontroller and Serial Monitor must agree on 9600 bits per second.",
          "Change `Serial.begin(4800)` to `Serial.begin(9600)`. Practice: record `lastDone = millis()` after returning to GO and require `millis() - lastDone >= 10000`."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Baud mismatch",
            "Walk LED omitted"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-breadboard-half",
            "wokwi-pushbutton",
            "wokwi-resistor",
            "wokwi-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 245,
                "left": 16,
                "attrs": {}
              },
              {
                "id": "btn1",
                "type": "wokwi-pushbutton",
                "top": 20,
                "left": 510,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 12,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r2",
                "type": "wokwi-resistor",
                "top": 62,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r3",
                "type": "wokwi-resistor",
                "top": 112,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r4",
                "type": "wokwi-resistor",
                "top": 162,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "ledRed",
                "type": "wokwi-led",
                "top": 2,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "ledYellow",
                "type": "wokwi-led",
                "top": 52,
                "left": 410,
                "attrs": {
                  "color": "yellow"
                }
              },
              {
                "id": "ledGreen",
                "type": "wokwi-led",
                "top": 102,
                "left": 410,
                "attrs": {
                  "color": "green"
                }
              },
              {
                "id": "ledWalk",
                "type": "wokwi-led",
                "top": 152,
                "left": 410,
                "attrs": {
                  "color": "blue"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "uno:10",
              "r1:1",
              "orange",
              []
            ],
            [
              "r1:2",
              "ledRed:A",
              "orange",
              []
            ],
            [
              "ledRed:C",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "uno:9",
              "r2:1",
              "yellow",
              []
            ],
            [
              "r2:2",
              "ledYellow:A",
              "yellow",
              []
            ],
            [
              "ledYellow:C",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "uno:8",
              "r3:1",
              "green",
              []
            ],
            [
              "r3:2",
              "ledGreen:A",
              "green",
              []
            ],
            [
              "ledGreen:C",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "uno:7",
              "r4:1",
              "blue",
              []
            ],
            [
              "r4:2",
              "ledWalk:A",
              "blue",
              []
            ],
            [
              "ledWalk:C",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "uno:2",
              "btn1:1.l",
              "blue",
              []
            ],
            [
              "btn1:2.r",
              "uno:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "uno:10",
              "to": "r1:1",
              "color": "orange",
              "fromPrompt": "Click Uno D10",
              "toPrompt": "Click r1:1",
              "why": "Drives Car Red LED."
            },
            {
              "from": "r1:2",
              "to": "ledRed:A",
              "color": "orange",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click ledRed:A",
              "why": "Limits current for Car Red."
            },
            {
              "from": "ledRed:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click ledRed:C",
              "toPrompt": "Click Uno GND.1",
              "why": "Returns Car Red to GND."
            },
            {
              "from": "uno:9",
              "to": "r2:1",
              "color": "yellow",
              "fromPrompt": "Click Uno D9",
              "toPrompt": "Click r2:1",
              "why": "Drives Car Yellow LED."
            },
            {
              "from": "r2:2",
              "to": "ledYellow:A",
              "color": "yellow",
              "fromPrompt": "Click r2:2",
              "toPrompt": "Click ledYellow:A",
              "why": "Limits current for Car Yellow."
            },
            {
              "from": "ledYellow:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click ledYellow:C",
              "toPrompt": "Click Uno GND.1",
              "why": "Returns Car Yellow to GND."
            },
            {
              "from": "uno:8",
              "to": "r3:1",
              "color": "green",
              "fromPrompt": "Click Uno D8",
              "toPrompt": "Click r3:1",
              "why": "Drives Car Green LED."
            },
            {
              "from": "r3:2",
              "to": "ledGreen:A",
              "color": "green",
              "fromPrompt": "Click r3:2",
              "toPrompt": "Click ledGreen:A",
              "why": "Limits current for Car Green."
            },
            {
              "from": "ledGreen:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click ledGreen:C",
              "toPrompt": "Click Uno GND.1",
              "why": "Returns Car Green to GND."
            },
            {
              "from": "uno:7",
              "to": "r4:1",
              "color": "blue",
              "fromPrompt": "Click Uno D7",
              "toPrompt": "Click r4:1",
              "why": "Drives Pedestrian Walk LED."
            },
            {
              "from": "r4:2",
              "to": "ledWalk:A",
              "color": "blue",
              "fromPrompt": "Click r4:2",
              "toPrompt": "Click ledWalk:A",
              "why": "Limits current for Walk LED."
            },
            {
              "from": "ledWalk:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click ledWalk:C",
              "toPrompt": "Click Uno GND.1",
              "why": "Returns Walk LED to GND."
            },
            {
              "from": "uno:2",
              "to": "btn1:1.l",
              "color": "blue",
              "fromPrompt": "Click Uno D2",
              "toPrompt": "Click Button 1.l",
              "why": "Senses pedestrian crossing request."
            },
            {
              "from": "btn1:2.r",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click Button 2.r",
              "toPrompt": "Click Uno GND.1",
              "why": "Pulls D2 LOW on button press."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bb",
                "type": "wokwi-breadboard-half",
                "top": 245,
                "left": 16,
                "attrs": {}
              },
              {
                "id": "btn1",
                "type": "wokwi-pushbutton",
                "top": 20,
                "left": 510,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 12,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r2",
                "type": "wokwi-resistor",
                "top": 62,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r3",
                "type": "wokwi-resistor",
                "top": 112,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r4",
                "type": "wokwi-resistor",
                "top": 162,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "ledRed",
                "type": "wokwi-led",
                "top": 2,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "ledYellow",
                "type": "wokwi-led",
                "top": 52,
                "left": 410,
                "attrs": {
                  "color": "yellow"
                }
              },
              {
                "id": "ledGreen",
                "type": "wokwi-led",
                "top": 102,
                "left": 410,
                "attrs": {
                  "color": "green"
                }
              },
              {
                "id": "ledWalk",
                "type": "wokwi-led",
                "top": 152,
                "left": 410,
                "attrs": {
                  "color": "blue"
                }
              }
            ],
            "connections": [
              [
                "uno:10",
                "r1:1",
                "orange",
                []
              ],
              [
                "r1:2",
                "ledRed:A",
                "orange",
                []
              ],
              [
                "ledRed:C",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "uno:9",
                "r2:1",
                "yellow",
                []
              ],
              [
                "r2:2",
                "ledYellow:A",
                "yellow",
                []
              ],
              [
                "ledYellow:C",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "uno:8",
                "r3:1",
                "green",
                []
              ],
              [
                "r3:2",
                "ledGreen:A",
                "green",
                []
              ],
              [
                "ledGreen:C",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "uno:7",
                "r4:1",
                "blue",
                []
              ],
              [
                "r4:2",
                "ledWalk:A",
                "blue",
                []
              ],
              [
                "ledWalk:C",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "uno:2",
                "btn1:1.l",
                "blue",
                []
              ],
              [
                "btn1:2.r",
                "uno:GND.1",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "void lights(int r, int y, int g, int walk, const char *name, int ms) {\n  digitalWrite(10, r); digitalWrite(9, y); digitalWrite(8, g); digitalWrite(7, walk);\n  Serial.println(name);\n  delay(ms);\n}\n\nvoid setup() {\n  // TODO: start Serial at 9600, configure D2 INPUT_PULLUP, D7-D10 OUTPUT, and start in GO\n}\n\nvoid loop() {\n  // TODO: when D2 reads LOW, run SLOW (2000ms) -> WALK (5000ms) -> GO\n}\n",
              "solutionCode": "void lights(int r, int y, int g, int walk, const char *name, int ms) {\n  digitalWrite(10, r); digitalWrite(9, y); digitalWrite(8, g); digitalWrite(7, walk);\n  Serial.println(name);\n  delay(ms);\n}\n\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(2, INPUT_PULLUP);\n  for (int p = 7; p <= 10; p++) pinMode(p, OUTPUT);\n  lights(LOW, LOW, HIGH, LOW, \"GO\", 0);\n}\n\nvoid loop() {\n  if (digitalRead(2) == LOW) {\n    lights(LOW, HIGH, LOW, LOW, \"SLOW\", 2000);\n    lights(HIGH, LOW, LOW, HIGH, \"WALK\", 5000);\n    lights(LOW, LOW, HIGH, LOW, \"GO\", 0);\n  }\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "10",
            "state": "OUTPUT"
          },
          {
            "partId": "uno",
            "pin": "9",
            "state": "OUTPUT"
          },
          {
            "partId": "uno",
            "pin": "8",
            "state": "OUTPUT"
          },
          {
            "partId": "uno",
            "pin": "7",
            "state": "OUTPUT"
          },
          {
            "partId": "uno",
            "pin": "2",
            "state": "INPUT_PULLUP"
          }
        ]
      }
    },
    {
      "id": "m3-l1-potentiometer",
      "wave": 1,
      "module": 3,
      "order": 1,
      "title": "Potentiometer & 10-Bit ADC",
      "level": "beginner",
      "estimatedMinutes": 20,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Wire a 3-terminal potentiometer across 5 V and GND with the sliding wiper SIG into A0.",
        "Convert continuous voltages (0–5 V) into 10-bit integer steps (0–1023) via `analogRead(A0)`.",
        "Verify Serial Monitor output smoothly follows the potentiometer slider."
      ],
      "prerequisites": [
        "m2-l3-pedestrian-crossing"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "pot1",
          "type": "wokwi-potentiometer",
          "label": "Potentiometer Knob"
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "pot1",
            "type": "wokwi-potentiometer",
            "top": 80,
            "left": 350,
            "attrs": {}
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "A potentiometer places 5 V across its outer legs (`VCC`, `GND`) while its middle terminal (`SIG` wiper) slides from 0 V to 5 V. Arduino Uno pins `A0–A5` connect to a 10-bit Analog-to-Digital Converter (ADC), translating voltage into integers from 0 (0 V) up to 1023 (5 V).",
        "formula": "ADC = round((V_in / 5.0) × 1023); at 2.5 V, ADC ≈ 512",
        "terms": [
          {
            "term": "Wiper (SIG)",
            "definition": "Middle rotating contact acting as an adjustable voltage divider between VCC and GND."
          },
          {
            "term": "10-bit ADC",
            "definition": "Measures analog volts on A0–A5 as 2^10 = 1024 discrete integer values (0–1023)."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "Which group of Arduino Uno pins can measure continuous voltages using `analogRead()`?",
        "choices": [
          "A0 through A5 only",
          "D0 through D13",
          "GND.1 and 5V"
        ],
        "correctIndex": 0,
        "explanation": "Only analog channels A0–A5 feed the ATmega328P ADC multiplexer; D2 is digital-only."
      },
      "calculate": {
        "question": "If a 5.0 V potentiometer sits halfway so SIG outputs 2.5 V, what raw integer does 10-bit `analogRead(A0)` return?",
        "answer": 512,
        "unit": "ADC",
        "tolerance": 2,
        "working": "Midpoint 2.5 V / 5.0 V = 0.50. Multiply by 1023 maximum count: 0.50 × 1023 = 511.5 ≈ 512."
      },
      "wiringSteps": [
        {
          "from": "pot1:VCC",
          "to": "uno:5V",
          "color": "red",
          "fromPrompt": "Click Potentiometer VCC",
          "toPrompt": "Click Uno 5V",
          "why": "Places 5 V at the top end of the resistive track."
        },
        {
          "from": "pot1:GND",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click Potentiometer GND",
          "toPrompt": "Click Uno GND.1",
          "why": "Places 0 V at the bottom end of the track."
        },
        {
          "from": "pot1:SIG",
          "to": "uno:A0",
          "color": "blue",
          "fromPrompt": "Click Potentiometer wiper SIG",
          "toPrompt": "Click Uno Analog A0",
          "why": "Routes variable 0–5 V analog voltage into ADC channel 0."
        }
      ],
      "starterCode": "void setup() {\n  // TODO: initialize Serial at 9600 baud\n}\n\nvoid loop() {\n  // TODO: print analogRead(A0) over Serial every 200 ms\n}\n",
      "solutionCode": "void setup() {\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  Serial.println(analogRead(A0));\n  delay(200);\n}\n",
      "measure": {
        "probePoints": [
          "pot1:SIG",
          "uno:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "mid_pot_ADC",
            "min": 500,
            "max": 524
          },
          {
            "metric": "mid_pot_V",
            "min": 2.45,
            "max": 2.55
          }
        ],
        "prompt": "Drag the Potentiometer slider from 0% to 50% to 100% and watch Serial print ~0, ~512, and ~1023."
      },
      "explain": {
        "prompt": "Why does wiring `pot1:SIG` onto digital pin D2 fail to read intermediate knob positions?",
        "keyConcepts": [
          "D2 lacks ADC hardware",
          "only A0-A5 connect to ADC",
          "digital pin only detects HIGH/LOW thresholds"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "pot1",
            "type": "wokwi-potentiometer",
            "top": 80,
            "left": 350,
            "attrs": {}
          }
        ],
        "connections": [
          [
            "pot1:VCC",
            "uno:5V",
            "red",
            []
          ],
          [
            "pot1:GND",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "pot1:SIG",
            "uno:2",
            "blue",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Convert the raw ADC reading and print Voltage in Volts formatted with 2 decimal places (e.g. `2.50`).",
        "acceptanceRules": [
          "Prints floating-point volts matching slider (e.g. 2.50 at midpoint)"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Check which Arduino header pin receives `pot1:SIG`.",
        "Only pins A0 through A5 on Arduino Uno connect to the Analog-to-Digital Converter.",
        "Move `pot1:SIG` from D2 over to `uno:A0`. Practice: print `analogRead(A0) * (5.0 / 1023.0)` with `Serial.println(v, 2)`."
      ],
      "commonMistakes": [
        "Wiring wiper SIG to D2 instead of A0",
        "Swapping SIG and VCC rails"
      ],
      "leftPane": {
        "questionPrompt": "Wire a potentiometer wiper to A0 and print raw 10-bit ADC readings (0–1023) to Serial every 200 ms.",
        "terminalCards": [
          {
            "partType": "wokwi-potentiometer",
            "title": "Potentiometer (VCC, SIG, GND)",
            "physicalRule": "Outer pins connect across 5V and GND; middle SIG wiper sends variable 0–5 V into A0.",
            "pins": [
              "VCC",
              "SIG",
              "GND"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "10-bit ADC on A0–A5 quantizes 0–5 V into integers 0–1023.",
            "formula": "ADC = (V / 5.0) × 1023"
          },
          "calculate": {
            "prompt": "What integer does `analogRead(A0)` return near 2.5 V?",
            "expectedValue": 512,
            "unit": "ADC",
            "tolerance": 2
          },
          "build": {
            "instructions": [
              "Wire pot1:VCC -> 5V, pot1:GND -> GND.1, pot1:SIG -> A0.",
              "Print analogRead(A0) in loop()."
            ]
          },
          "measure": {
            "probePoints": [
              "pot1:SIG",
              "uno:GND.1"
            ],
            "expectedReadings": [
              {
                "metric": "mid_pot_ADC",
                "min": 500,
                "max": 524
              }
            ]
          },
          "explain": {
            "prompt": "Why does D2 fail for analogRead()?",
            "keyConcepts": [
              "only A0-A5 have ADC channels"
            ]
          },
          "fixFault": {
            "faultDescription": "Wiper pin pot1:SIG is plugged into digital pin D2 instead of analog channel A0.",
            "expectedDiagnosis": "Move pot1:SIG to uno:A0."
          },
          "challenge": {
            "prompt": "Print the reading in Volts with 2 decimal places (`Serial.println(v, 2)`).",
            "acceptanceRules": [
              "Prints 2-decimal volts"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Check which Arduino header pin receives `pot1:SIG`.",
          "Only pins A0 through A5 on Arduino Uno connect to the Analog-to-Digital Converter.",
          "Move `pot1:SIG` from D2 over to `uno:A0`. Practice: print `analogRead(A0) * (5.0 / 1023.0)` with `Serial.println(v, 2)`."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "SIG plugged into D2"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-potentiometer"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "pot1",
                "type": "wokwi-potentiometer",
                "top": 80,
                "left": 350,
                "attrs": {}
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "pot1:VCC",
              "uno:5V",
              "red",
              []
            ],
            [
              "pot1:GND",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "pot1:SIG",
              "uno:A0",
              "blue",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "pot1:VCC",
              "to": "uno:5V",
              "color": "red",
              "fromPrompt": "Click Potentiometer VCC",
              "toPrompt": "Click Uno 5V",
              "why": "Places 5 V at the top end of the resistive track."
            },
            {
              "from": "pot1:GND",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click Potentiometer GND",
              "toPrompt": "Click Uno GND.1",
              "why": "Places 0 V at the bottom end of the track."
            },
            {
              "from": "pot1:SIG",
              "to": "uno:A0",
              "color": "blue",
              "fromPrompt": "Click Potentiometer wiper SIG",
              "toPrompt": "Click Uno Analog A0",
              "why": "Routes variable 0–5 V analog voltage into ADC channel 0."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "pot1",
                "type": "wokwi-potentiometer",
                "top": 80,
                "left": 350,
                "attrs": {}
              }
            ],
            "connections": [
              [
                "pot1:VCC",
                "uno:5V",
                "red",
                []
              ],
              [
                "pot1:GND",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "pot1:SIG",
                "uno:2",
                "blue",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "void setup() {\n  // TODO: initialize Serial at 9600 baud\n}\n\nvoid loop() {\n  // TODO: print analogRead(A0) over Serial every 200 ms\n}\n",
              "solutionCode": "void setup() {\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  Serial.println(analogRead(A0));\n  delay(200);\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "A0",
            "state": "ANALOG"
          }
        ]
      }
    },
    {
      "id": "m3-l2-fade-and-rgb",
      "wave": 1,
      "module": 3,
      "order": 2,
      "title": "PWM Fade & Common-Cathode RGB LED",
      "level": "beginner",
      "estimatedMinutes": 25,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Control average LED power smoothly using hardware PWM (`analogWrite(pin, 0..255)`) on Uno `~` pins (D9, D10, D11).",
        "Wire a common-cathode RGB LED (`COM` to GND, dedicated 220 Ω resistors on `R`, `G`, `B`).",
        "Fade Red up and Blue down inversely as the potentiometer rotates."
      ],
      "prerequisites": [
        "m3-l1-potentiometer"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "pot1",
          "type": "wokwi-potentiometer",
          "label": "Color Mix Knob"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "Red R1 (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "r2",
          "type": "wokwi-resistor",
          "label": "Green R2 (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "r3",
          "type": "wokwi-resistor",
          "label": "Blue R3 (220Ω)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "rgb1",
          "type": "wokwi-rgb-led",
          "label": "Common-Cathode RGB LED",
          "attrs": {
            "common": "cathode"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "pot1",
            "type": "wokwi-potentiometer",
            "top": 180,
            "left": 300,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 20,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r2",
            "top": 64,
            "left": 300,
            "type": "wokwi-resistor",
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r3",
            "type": "wokwi-resistor",
            "top": 108,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "rgb1",
            "type": "wokwi-rgb-led",
            "top": 40,
            "left": 450,
            "attrs": {
              "common": "cathode"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "Uno pins marked with `~` (3, 5, 6, 9, 10, 11) switch rapidly between 5 V and 0 V using Pulse Width Modulation (PWM). `analogWrite(9, level)` accepts 0 (0% on) to 255 (100% on). Non-PWM pins like D8 simply snap LOW below 128 and HIGH above 127 without smooth dimming.",
        "formula": "Duty (%) = (analogWrite_value / 255) × 100%",
        "terms": [
          {
            "term": "PWM (~ pin)",
            "definition": "Fast digital switching whose HIGH time fraction sets average brightness."
          },
          {
            "term": "Common cathode (COM)",
            "definition": "Shared negative leg wired to GND while R, G, and B are driven through separate resistors."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "What happens if you call `analogWrite(8, 64)` on Uno pin D8 (which has no `~` PWM hardware)?",
        "choices": [
          "It stays purely LOW (0%) because non-PWM pins snap digitally at 128 instead of pulsing",
          "It dims smoothly to 25% brightness",
          "It outputs an analog 1.25 V DC voltage"
        ],
        "correctIndex": 0,
        "explanation": "On ATmega328P, non-timer pins lack PWM comparators; Arduino's core treats values < 128 as digital LOW and >= 128 as HIGH."
      },
      "calculate": {
        "question": "Approximately what PWM duty cycle percentage does `analogWrite(9, 64)` produce?",
        "answer": 25,
        "unit": "%",
        "tolerance": 1.25,
        "working": "Duty cycle = (64 / 255) × 100% = 25.1%, rounded to ~25% average on-time."
      },
      "wiringSteps": [
        {
          "from": "uno:9",
          "to": "r1:1",
          "color": "red",
          "fromPrompt": "Click Uno ~9 (PWM)",
          "toPrompt": "Click r1:1",
          "why": "PWM channel for Red anode."
        },
        {
          "from": "r1:2",
          "to": "rgb1:R",
          "color": "red",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click RGB LED R leg",
          "why": "Limits Red LED current."
        },
        {
          "from": "uno:10",
          "to": "r2:1",
          "color": "green",
          "fromPrompt": "Click Uno ~10 (PWM)",
          "toPrompt": "Click r2:1",
          "why": "PWM channel for Green anode."
        },
        {
          "from": "r2:2",
          "to": "rgb1:G",
          "color": "green",
          "fromPrompt": "Click r2:2",
          "toPrompt": "Click RGB LED G leg",
          "why": "Limits Green LED current."
        },
        {
          "from": "uno:11",
          "to": "r3:1",
          "color": "blue",
          "fromPrompt": "Click Uno ~11 (PWM)",
          "toPrompt": "Click r3:1",
          "why": "PWM channel for Blue anode."
        },
        {
          "from": "r3:2",
          "to": "rgb1:B",
          "color": "blue",
          "fromPrompt": "Click r3:2",
          "toPrompt": "Click RGB LED B leg",
          "why": "Limits Blue LED current."
        },
        {
          "from": "rgb1:COM",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click RGB COM cathode",
          "toPrompt": "Click Uno GND.1",
          "why": "Grounds common cathode for all 3 colors."
        },
        {
          "from": "pot1:VCC",
          "to": "uno:5V",
          "color": "red",
          "fromPrompt": "Click Pot VCC",
          "toPrompt": "Click Uno 5V",
          "why": "Powers mixing knob."
        },
        {
          "from": "pot1:GND",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click Pot GND",
          "toPrompt": "Click Uno GND.1",
          "why": "Grounds mixing knob."
        },
        {
          "from": "pot1:SIG",
          "to": "uno:A0",
          "color": "orange",
          "fromPrompt": "Click Pot SIG",
          "toPrompt": "Click Uno A0",
          "why": "Reads knob position to mix Red/Blue."
        }
      ],
      "starterCode": "void setup() {\n  // TODO: configure D9, D10, D11 as OUTPUT\n}\n\nvoid loop() {\n  // TODO: read A0/4 (0..255), write level to Red (9), 0 to Green (10), 255-level to Blue (11)\n}\n",
      "solutionCode": "void setup() {\n  pinMode(9, OUTPUT);\n  pinMode(10, OUTPUT);\n  pinMode(11, OUTPUT);\n}\n\nvoid loop() {\n  int level = analogRead(A0) / 4;\n  analogWrite(9, level);\n  analogWrite(10, 0);\n  analogWrite(11, 255 - level);\n}\n",
      "measure": {
        "probePoints": [
          "uno:9",
          "uno:11",
          "uno:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "mid_duty_pct",
            "min": 45,
            "max": 55
          }
        ],
        "prompt": "Turn the knob from 0% to 100% and watch RGB Red rise smoothly as Blue fades out."
      },
      "explain": {
        "prompt": "Why can't Uno pins D7 or D8 produce 25% brightness with `analogWrite()`?",
        "keyConcepts": [
          "no hardware timer PWM channel on D8",
          "threshold fallback below 128 -> 0V",
          "~ markings identify PWM pins"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "pot1",
            "type": "wokwi-potentiometer",
            "top": 180,
            "left": 300,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 20,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r2",
            "type": "wokwi-resistor",
            "top": 64,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "r3",
            "type": "wokwi-resistor",
            "top": 108,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "rgb1",
            "type": "wokwi-rgb-led",
            "top": 40,
            "left": 450,
            "attrs": {
              "common": "cathode"
            }
          }
        ],
        "connections": [
          [
            "uno:8",
            "r1:1",
            "red",
            []
          ],
          [
            "r1:2",
            "rgb1:R",
            "red",
            []
          ],
          [
            "uno:10",
            "r2:1",
            "green",
            []
          ],
          [
            "r2:2",
            "rgb1:G",
            "green",
            []
          ],
          [
            "uno:11",
            "r3:1",
            "blue",
            []
          ],
          [
            "r3:2",
            "rgb1:B",
            "blue",
            []
          ],
          [
            "rgb1:COM",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "pot1:VCC",
            "uno:5V",
            "red",
            []
          ],
          [
            "pot1:GND",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "pot1:SIG",
            "uno:A0",
            "orange",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Crossfade smoothly across all three primary colors (Red -> Green -> Blue) using D9, D10, D11 as you turn the knob from 0% to 100%.",
        "acceptanceRules": [
          "First half mixes Red->Green, second half mixes Green->Blue",
          "Uses PWM duty variation across D9, D10, D11"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Look for the `~` symbol beside Arduino Uno digital pins (~3, ~5, ~6, ~9, ~10, ~11).",
        "PWM rapidly switches HIGH/LOW to vary average power; non-PWM pin D8 cannot modulate intermediate duties.",
        "Move Red resistor r1:1 from non-PWM D8 back onto PWM pin `uno:9`. Practice: map 0..511 to Red->Green and 512..1023 to Green->Blue."
      ],
      "commonMistakes": [
        "Plugging Red channel into non-PWM D8",
        "Leaving rgb1:COM disconnected or sharing one resistor"
      ],
      "leftPane": {
        "questionPrompt": "Fade a common-cathode RGB LED (D9 Red, D10 Green, D11 Blue) inversely using PWM controlled by pot A0.",
        "terminalCards": [
          {
            "partType": "wokwi-rgb-led",
            "title": "Common-Cathode RGB LED",
            "physicalRule": "COM connects to GND; R, G, B anodes each need a 220 Ω resistor to PWM ~ pins.",
            "pins": [
              "R",
              "G",
              "B",
              "COM"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "PWM switches `~` pins rapidly so duty cycle sets perceived brightness.",
            "formula": "64 / 255 ≈ 25% duty"
          },
          "calculate": {
            "prompt": "What PWM duty cycle (%) does `analogWrite(9, 64)` generate?",
            "expectedValue": 25,
            "unit": "%",
            "tolerance": 1.25
          },
          "build": {
            "instructions": [
              "Wire D9->r1->R, D10->r2->G, D11->r3->B, COM->GND, pot->A0.",
              "Write level = analogRead(A0)/4 to D9 and 255-level to D11."
            ]
          },
          "measure": {
            "probePoints": [
              "uno:9",
              "uno:11"
            ],
            "expectedReadings": [
              {
                "metric": "mid_duty_pct",
                "min": 45,
                "max": 55
              }
            ]
          },
          "explain": {
            "prompt": "Why does non-PWM D8 fail to dim smoothly?",
            "keyConcepts": [
              "no hardware timer PWM comparator on D8"
            ]
          },
          "fixFault": {
            "faultDescription": "Red channel is wired to non-PWM D8 instead of ~9.",
            "expectedDiagnosis": "Move r1:1 wire from uno:8 to uno:9."
          },
          "challenge": {
            "prompt": "Crossfade Red -> Green -> Blue smoothly across D9, D10, D11.",
            "acceptanceRules": [
              "Smooth R->G->B mix via A0"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Look for the `~` symbol beside Arduino Uno digital pins (~3, ~5, ~6, ~9, ~10, ~11).",
          "PWM rapidly switches HIGH/LOW to vary average power; non-PWM pin D8 cannot modulate intermediate duties.",
          "Move Red resistor r1:1 from non-PWM D8 back onto PWM pin `uno:9`. Practice: map 0..511 to Red->Green and 512..1023 to Green->Blue."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Non-PWM pin D8 used",
            "Shared cathode resistor"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-potentiometer",
            "wokwi-resistor",
            "wokwi-rgb-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "pot1",
                "type": "wokwi-potentiometer",
                "top": 180,
                "left": 300,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 20,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r2",
                "top": 64,
                "left": 300,
                "type": "wokwi-resistor",
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r3",
                "type": "wokwi-resistor",
                "top": 108,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "rgb1",
                "type": "wokwi-rgb-led",
                "top": 40,
                "left": 450,
                "attrs": {
                  "common": "cathode"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "uno:9",
              "r1:1",
              "red",
              []
            ],
            [
              "r1:2",
              "rgb1:R",
              "red",
              []
            ],
            [
              "uno:10",
              "r2:1",
              "green",
              []
            ],
            [
              "r2:2",
              "rgb1:G",
              "green",
              []
            ],
            [
              "uno:11",
              "r3:1",
              "blue",
              []
            ],
            [
              "r3:2",
              "rgb1:B",
              "blue",
              []
            ],
            [
              "rgb1:COM",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "pot1:VCC",
              "uno:5V",
              "red",
              []
            ],
            [
              "pot1:GND",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "pot1:SIG",
              "uno:A0",
              "orange",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "uno:9",
              "to": "r1:1",
              "color": "red",
              "fromPrompt": "Click Uno ~9 (PWM)",
              "toPrompt": "Click r1:1",
              "why": "PWM channel for Red anode."
            },
            {
              "from": "r1:2",
              "to": "rgb1:R",
              "color": "red",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click RGB LED R leg",
              "why": "Limits Red LED current."
            },
            {
              "from": "uno:10",
              "to": "r2:1",
              "color": "green",
              "fromPrompt": "Click Uno ~10 (PWM)",
              "toPrompt": "Click r2:1",
              "why": "PWM channel for Green anode."
            },
            {
              "from": "r2:2",
              "to": "rgb1:G",
              "color": "green",
              "fromPrompt": "Click r2:2",
              "toPrompt": "Click RGB LED G leg",
              "why": "Limits Green LED current."
            },
            {
              "from": "uno:11",
              "to": "r3:1",
              "color": "blue",
              "fromPrompt": "Click Uno ~11 (PWM)",
              "toPrompt": "Click r3:1",
              "why": "PWM channel for Blue anode."
            },
            {
              "from": "r3:2",
              "to": "rgb1:B",
              "color": "blue",
              "fromPrompt": "Click r3:2",
              "toPrompt": "Click RGB LED B leg",
              "why": "Limits Blue LED current."
            },
            {
              "from": "rgb1:COM",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click RGB COM cathode",
              "toPrompt": "Click Uno GND.1",
              "why": "Grounds common cathode for all 3 colors."
            },
            {
              "from": "pot1:VCC",
              "to": "uno:5V",
              "color": "red",
              "fromPrompt": "Click Pot VCC",
              "toPrompt": "Click Uno 5V",
              "why": "Powers mixing knob."
            },
            {
              "from": "pot1:GND",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click Pot GND",
              "toPrompt": "Click Uno GND.1",
              "why": "Grounds mixing knob."
            },
            {
              "from": "pot1:SIG",
              "to": "uno:A0",
              "color": "orange",
              "fromPrompt": "Click Pot SIG",
              "toPrompt": "Click Uno A0",
              "why": "Reads knob position to mix Red/Blue."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "pot1",
                "type": "wokwi-potentiometer",
                "top": 180,
                "left": 300,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 20,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r2",
                "type": "wokwi-resistor",
                "top": 64,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "r3",
                "type": "wokwi-resistor",
                "top": 108,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "rgb1",
                "type": "wokwi-rgb-led",
                "top": 40,
                "left": 450,
                "attrs": {
                  "common": "cathode"
                }
              }
            ],
            "connections": [
              [
                "uno:8",
                "r1:1",
                "red",
                []
              ],
              [
                "r1:2",
                "rgb1:R",
                "red",
                []
              ],
              [
                "uno:10",
                "r2:1",
                "green",
                []
              ],
              [
                "r2:2",
                "rgb1:G",
                "green",
                []
              ],
              [
                "uno:11",
                "r3:1",
                "blue",
                []
              ],
              [
                "r3:2",
                "rgb1:B",
                "blue",
                []
              ],
              [
                "rgb1:COM",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "pot1:VCC",
                "uno:5V",
                "red",
                []
              ],
              [
                "pot1:GND",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "pot1:SIG",
                "uno:A0",
                "orange",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "void setup() {\n  // TODO: configure D9, D10, D11 as OUTPUT\n}\n\nvoid loop() {\n  // TODO: read A0/4 (0..255), write level to Red (9), 0 to Green (10), 255-level to Blue (11)\n}\n",
              "solutionCode": "void setup() {\n  pinMode(9, OUTPUT);\n  pinMode(10, OUTPUT);\n  pinMode(11, OUTPUT);\n}\n\nvoid loop() {\n  int level = analogRead(A0) / 4;\n  analogWrite(9, level);\n  analogWrite(10, 0);\n  analogWrite(11, 255 - level);\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "9",
            "state": "PWM"
          },
          {
            "partId": "uno",
            "pin": "10",
            "state": "PWM"
          },
          {
            "partId": "uno",
            "pin": "11",
            "state": "PWM"
          },
          {
            "partId": "uno",
            "pin": "A0",
            "state": "ANALOG"
          }
        ]
      }
    },
    {
      "id": "m3-l3-night-light",
      "wave": 1,
      "module": 3,
      "order": 3,
      "title": "LDR Night Light & Hysteresis",
      "level": "beginner",
      "estimatedMinutes": 20,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Read the analog voltage output (`AO`) of the photoresistor module (brighter light = lower voltage).",
        "Eliminate dusk LED chatter by implementing separate ON (600) and OFF (500) hysteresis thresholds.",
        "Verify the lamp stays ON in darkness, OFF in bright light, and holds steady inside the 500–600 band."
      ],
      "prerequisites": [
        "m3-l2-fade-and-rgb"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "ldr1",
          "type": "wokwi-photoresistor-sensor",
          "label": "LDR Light Module"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "220Ω Resistor",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "Night Light LED",
          "attrs": {
            "color": "yellow"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "ldr1",
            "type": "wokwi-photoresistor-sensor",
            "top": 120,
            "left": 300,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 40,
            "left": 320,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 24,
            "left": 450,
            "attrs": {
              "color": "yellow"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "On our LDR module, bright light lowers sensor resistance toward GND so `AO` voltage drops (lower `analogRead(A0)`), whereas darkness raises `AO` voltage toward 5 V (higher reading). Using two thresholds (`v > 600` ON, `v < 500` OFF) adds hysteresis so dusk light fluctuations do not flicker the lamp.",
        "formula": "Hysteresis band = Turn_ON - Turn_OFF = 600 - 500 = 100 ADC counts",
        "terms": [
          {
            "term": "LDR module AO",
            "definition": "Analog divider output where darker room reads higher ADC and brighter room reads lower ADC."
          },
          {
            "term": "Hysteresis",
            "definition": "Gap between turn-on and turn-off thresholds that prevents rapid flickering near a boundary."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "On our LDR module, what happens to `analogRead(A0)` as the room becomes darker?",
        "choices": [
          "The reading goes up (higher voltage)",
          "The reading drops to 0",
          "It switches only between 0 and 1023"
        ],
        "correctIndex": 0,
        "explanation": "Brighter light lowers voltage on this module; darkness raises AO voltage and ADC counts."
      },
      "calculate": {
        "question": "If the night light turns ON above ADC 600 and turns OFF below ADC 500, how wide is the hysteresis band (in ADC counts)?",
        "answer": 100,
        "unit": "counts",
        "tolerance": 2,
        "working": "Subtract the turn-off threshold from the turn-on threshold: 600 - 500 = 100 counts."
      },
      "wiringSteps": [
        {
          "from": "ldr1:VCC",
          "to": "uno:5V",
          "color": "red",
          "fromPrompt": "Click LDR VCC",
          "toPrompt": "Click Uno 5V",
          "why": "Powers LDR bridge circuit."
        },
        {
          "from": "ldr1:GND",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click LDR GND",
          "toPrompt": "Click Uno GND.1",
          "why": "Grounds LDR module."
        },
        {
          "from": "ldr1:AO",
          "to": "uno:A0",
          "color": "blue",
          "fromPrompt": "Click LDR AO pin",
          "toPrompt": "Click Uno A0",
          "why": "Reads light-dependent analog voltage on A0."
        },
        {
          "from": "uno:8",
          "to": "r1:1",
          "color": "green",
          "fromPrompt": "Click Uno D8",
          "toPrompt": "Click 220 Ω r1:1",
          "why": "Switches night-light LED."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "green",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click LED Anode (+)",
          "why": "Limits current for LED."
        },
        {
          "from": "led1:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click LED Cathode (−)",
          "toPrompt": "Click Uno GND.1",
          "why": "Returns LED current to GND."
        }
      ],
      "starterCode": "bool on = false;\n\nvoid setup() {\n  pinMode(8, OUTPUT);\n}\n\nvoid loop() {\n  // TODO: read A0; set on = true if > 600, false if < 500, and write to D8\n}\n",
      "solutionCode": "bool on = false;\n\nvoid setup() {\n  pinMode(8, OUTPUT);\n}\n\nvoid loop() {\n  int v = analogRead(A0);\n  if (v > 600) on = true;\n  if (v < 500) on = false;\n  digitalWrite(8, on);\n}\n",
      "faultCode": "bool on = false;\n\nvoid setup() {\n  pinMode(8, OUTPUT);\n}\n\nvoid loop() {\n  int v = analogRead(A0);\n  if (v < 600) on = true;\n  if (v > 500) on = false;\n  digitalWrite(8, on);\n}\n",
      "measure": {
        "probePoints": [
          "ldr1:AO",
          "uno:8",
          "uno:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "dark_AO_V",
            "min": 3.2,
            "max": 4.9
          },
          {
            "metric": "bright_AO_V",
            "min": 0.2,
            "max": 2.2
          }
        ],
        "prompt": "Slide ambient brightness down (dark -> AO rises > 3.0 V) and verify LED lights cleanly without flicker across the 500–600 band."
      },
      "explain": {
        "prompt": "Why does reversing `<` / `>` (`v < 600` ON) make the night light shine during daylight and switch OFF at night?",
        "keyConcepts": [
          "brighter light gives lower voltage on this LDR module",
          "higher ADC = darker room",
          "comparison signs inverted"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "ldr1",
            "type": "wokwi-photoresistor-sensor",
            "top": 120,
            "left": 300,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 40,
            "left": 320,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 24,
            "left": 450,
            "attrs": {
              "color": "yellow"
            }
          }
        ],
        "connections": [
          [
            "ldr1:VCC",
            "uno:5V",
            "red",
            []
          ],
          [
            "ldr1:GND",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "ldr1:AO",
            "uno:A0",
            "blue",
            []
          ],
          [
            "uno:8",
            "r1:1",
            "green",
            []
          ],
          [
            "r1:2",
            "led1:A",
            "green",
            []
          ],
          [
            "led1:C",
            "uno:GND.1",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Move the LED wire to PWM pin `~9` and vary LED brightness smoothly proportional to darkness (`analogWrite(9, map(...))`).",
        "acceptanceRules": [
          "Darker room -> higher PWM duty on D9",
          "Brighter room -> lower PWM duty on D9"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Print the `analogRead(A0)` value in dark vs bright settings.",
        "On our LDR module, darker conditions produce a HIGHER voltage and ADC value.",
        "Use `if (v > 600) on = true; if (v < 500) on = false;`. Practice: wire LED to D9 and fade with `analogWrite(9, v / 4)`."
      ],
      "commonMistakes": [
        "Assuming darker gives lower ADC reading (inverted on this module)",
        "Using a single threshold without hysteresis"
      ],
      "leftPane": {
        "questionPrompt": "Build an automatic night light with an LDR on A0 and LED on D8 using a 500–600 hysteresis band.",
        "terminalCards": [
          {
            "partType": "wokwi-photoresistor-sensor",
            "title": "LDR Module (AO = darker high)",
            "physicalRule": "VCC->5V, GND->GND, AO->A0. On this module brighter light lowers voltage; darker light raises voltage.",
            "pins": [
              "VCC",
              "GND",
              "AO",
              "DO"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "Darker raises AO voltage; hysteresis (600 ON / 500 OFF) stops dusk chatter.",
            "formula": "600 - 500 = 100 counts"
          },
          "calculate": {
            "prompt": "Hysteresis band width for ON=600 and OFF=500?",
            "expectedValue": 100,
            "unit": "counts",
            "tolerance": 2
          },
          "build": {
            "instructions": [
              "Wire LDR VCC/GND/AO to 5V/GND.1/A0, D8 -> r1 -> led1 -> GND.1.",
              "Implement 600/500 hysteresis night light."
            ]
          },
          "measure": {
            "probePoints": [
              "ldr1:AO",
              "uno:8"
            ],
            "expectedReadings": [
              {
                "metric": "dark_AO_V",
                "min": 3.2,
                "max": 4.9
              }
            ]
          },
          "explain": {
            "prompt": "Why did reversed `<` / `>` make the light stay ON in daylight?",
            "keyConcepts": [
              "brighter means lower AO voltage"
            ]
          },
          "fixFault": {
            "faultDescription": "Comparison operators are inverted (`v < 600` turns ON instead of `v > 600`).",
            "expectedDiagnosis": "Swap `<` and `>`: turn ON for `v > 600` and OFF for `v < 500`."
          },
          "challenge": {
            "prompt": "Use PWM pin D9 to fade brightness proportionally with darkness.",
            "acceptanceRules": [
              "Duty rises smoothly as light drops"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Print the `analogRead(A0)` value in dark vs bright settings.",
          "On our LDR module, darker conditions produce a HIGHER voltage and ADC value.",
          "Use `if (v > 600) on = true; if (v < 500) on = false;`. Practice: wire LED to D9 and fade with `analogWrite(9, v / 4)`."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Reversed dark/light inequality"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-photoresistor-sensor",
            "wokwi-resistor",
            "wokwi-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "ldr1",
                "type": "wokwi-photoresistor-sensor",
                "top": 120,
                "left": 300,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 40,
                "left": 320,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 24,
                "left": 450,
                "attrs": {
                  "color": "yellow"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "ldr1:VCC",
              "uno:5V",
              "red",
              []
            ],
            [
              "ldr1:GND",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "ldr1:AO",
              "uno:A0",
              "blue",
              []
            ],
            [
              "uno:8",
              "r1:1",
              "green",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "green",
              []
            ],
            [
              "led1:C",
              "uno:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "ldr1:VCC",
              "to": "uno:5V",
              "color": "red",
              "fromPrompt": "Click LDR VCC",
              "toPrompt": "Click Uno 5V",
              "why": "Powers LDR bridge circuit."
            },
            {
              "from": "ldr1:GND",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click LDR GND",
              "toPrompt": "Click Uno GND.1",
              "why": "Grounds LDR module."
            },
            {
              "from": "ldr1:AO",
              "to": "uno:A0",
              "color": "blue",
              "fromPrompt": "Click LDR AO pin",
              "toPrompt": "Click Uno A0",
              "why": "Reads light-dependent analog voltage on A0."
            },
            {
              "from": "uno:8",
              "to": "r1:1",
              "color": "green",
              "fromPrompt": "Click Uno D8",
              "toPrompt": "Click 220 Ω r1:1",
              "why": "Switches night-light LED."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "green",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click LED Anode (+)",
              "why": "Limits current for LED."
            },
            {
              "from": "led1:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click LED Cathode (−)",
              "toPrompt": "Click Uno GND.1",
              "why": "Returns LED current to GND."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "ldr1",
                "type": "wokwi-photoresistor-sensor",
                "top": 120,
                "left": 300,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 40,
                "left": 320,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 24,
                "left": 450,
                "attrs": {
                  "color": "yellow"
                }
              }
            ],
            "connections": [
              [
                "ldr1:VCC",
                "uno:5V",
                "red",
                []
              ],
              [
                "ldr1:GND",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "ldr1:AO",
                "uno:A0",
                "blue",
                []
              ],
              [
                "uno:8",
                "r1:1",
                "green",
                []
              ],
              [
                "r1:2",
                "led1:A",
                "green",
                []
              ],
              [
                "led1:C",
                "uno:GND.1",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "bool on = false;\n\nvoid setup() {\n  pinMode(8, OUTPUT);\n}\n\nvoid loop() {\n  // TODO: read A0; set on = true if > 600, false if < 500, and write to D8\n}\n",
              "solutionCode": "bool on = false;\n\nvoid setup() {\n  pinMode(8, OUTPUT);\n}\n\nvoid loop() {\n  int v = analogRead(A0);\n  if (v > 600) on = true;\n  if (v < 500) on = false;\n  digitalWrite(8, on);\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "A0",
            "state": "ANALOG"
          },
          {
            "partId": "uno",
            "pin": "8",
            "state": "OUTPUT"
          }
        ]
      }
    },
    {
      "id": "m4-l1-melody-buzzer",
      "wave": 1,
      "module": 4,
      "order": 1,
      "title": "Passive Buzzer & Melody tone()",
      "level": "intermediate",
      "estimatedMinutes": 20,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Drive a passive piezo buzzer with square-wave audio frequencies via `tone(pin, freqHz)` and `noTone(pin)`.",
        "Relate frequency and wave period (`T = 1 / f`, so `500 Hz = 2 ms` per cycle).",
        "Play a 3-note ascending sequence (262, 330, 392 Hz) with distinct note durations."
      ],
      "prerequisites": [
        "m3-l3-night-light"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "bz1",
          "type": "wokwi-buzzer",
          "label": "Passive Piezo Buzzer"
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bz1",
            "type": "wokwi-buzzer",
            "top": 70,
            "left": 350,
            "attrs": {}
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "A passive buzzer vibrates at whatever square-wave frequency Arduino toggles on `D8`. Calling `tone(8, freqHz)` starts a timer square wave in the background and returns right away, so you MUST follow it with `delay(...)` before changing notes or calling `noTone(8)`.",
        "formula": "Period T = 1 / f  =>  500 Hz = 1 / 500 s = 2 ms",
        "terms": [
          {
            "term": "Frequency (Hz)",
            "definition": "Vibration cycles per second; higher frequency sounds higher in pitch (262 Hz = C4, 330 Hz = E4, 392 Hz = G4)."
          },
          {
            "term": "Non-blocking tone()",
            "definition": "Starts timer audio and moves immediately to the next line without waiting."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "Why does calling `tone(8, 262); tone(8, 330); tone(8, 392);` with no `delay()` between them let you hear only 392 Hz?",
        "choices": [
          "`tone()` returns immediately in microseconds, overwriting earlier notes before ears hear them",
          "`tone()` blocks execution until `noTone()` runs",
          "The Uno hardware can only generate frequencies above 350 Hz"
        ],
        "correctIndex": 0,
        "explanation": "Hardware timers take over frequency output immediately, so each `tone()` replaces the previous note unless `delay()` pauses between notes."
      },
      "calculate": {
        "question": "What is the wave period (in milliseconds) of a 500 Hz square-wave tone?",
        "answer": 2,
        "unit": "ms",
        "tolerance": 0.1,
        "working": "Period T = 1 / frequency = 1 / 500 s = 0.002 s = 2 ms."
      },
      "wiringSteps": [
        {
          "from": "uno:8",
          "to": "bz1:1",
          "color": "orange",
          "fromPrompt": "Click Uno D8",
          "toPrompt": "Click Buzzer pin 1",
          "why": "Sends the `tone()` square wave into the piezo buzzer."
        },
        {
          "from": "bz1:2",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click Buzzer pin 2",
          "toPrompt": "Click Uno GND.1",
          "why": "Completes the buzzer return path to GND."
        }
      ],
      "starterCode": "const int NOTES[] = {262, 330, 392};\n\nvoid setup() {}\n\nvoid loop() {\n  // TODO: loop through NOTES[0..2], call tone(8, ...), delay(300), noTone(8), delay(50), then delay(1000)\n}\n",
      "solutionCode": "const int NOTES[] = {262, 330, 392};\n\nvoid setup() {}\n\nvoid loop() {\n  for (int i = 0; i < 3; i++) {\n    tone(8, NOTES[i]);\n    delay(300);\n    noTone(8);\n    delay(50);\n  }\n  delay(1000);\n}\n",
      "faultCode": "const int NOTES[] = {262, 330, 392};\n\nvoid setup() {}\n\nvoid loop() {\n  for (int i = 0; i < 3; i++) {\n    tone(8, NOTES[i]);\n  }\n  delay(300);\n  noTone(8);\n  delay(1000);\n}\n",
      "measure": {
        "probePoints": [
          "uno:8",
          "uno:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "notes_count",
            "min": 3,
            "max": 4
          }
        ],
        "prompt": "Unmute Web Audio or inspect the buzzer meter strip to confirm C4 (262 Hz) -> E4 (330 Hz) -> G4 (392 Hz)."
      },
      "explain": {
        "prompt": "Why does omitting `delay()` between `tone()` calls skip the first two notes completely?",
        "keyConcepts": [
          "tone() starts timer interrupt asynchronously",
          "next loop iteration overwrites OCR2A",
          "human ear needs >50 ms dwell"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "bz1",
            "type": "wokwi-buzzer",
            "top": 70,
            "left": 350,
            "attrs": {}
          }
        ],
        "connections": [
          [
            "uno:8",
            "bz1:1",
            "orange",
            []
          ],
          [
            "bz1:2",
            "uno:GND.1",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Extend the arrays to play a distinct four-note melody (`{262, 330, 392, 523}` Hz) with crisp 50 ms rests.",
        "acceptanceRules": [
          "Plays 4 distinct frequencies in order including 523 Hz"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Look between consecutive `tone()` calls inside the `for` loop.",
        "`tone()` configures a timer and returns immediately, so `delay()` is required after each note.",
        "Put `delay(300); noTone(8); delay(50);` inside the `for` loop body. Practice: play 4 notes `{262, 330, 392, 523}`."
      ],
      "commonMistakes": [
        "Calling tone() without delay() inside loop",
        "Using analogWrite() frequency instead of tone()"
      ],
      "leftPane": {
        "questionPrompt": "Wire a passive piezo buzzer from D8 to GND and play 262, 330, 392 Hz notes using tone() and noTone().",
        "terminalCards": [
          {
            "partType": "wokwi-buzzer",
            "title": "Passive Buzzer",
            "physicalRule": "Driven by square wave between pin 1 (D8) and pin 2 (GND).",
            "pins": [
              "1",
              "2"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "Frequency sets pitch; T = 1/f. tone() returns immediately so delay() holds each note.",
            "formula": "T(500 Hz) = 2 ms"
          },
          "calculate": {
            "prompt": "Wave period in ms of a 500 Hz tone?",
            "expectedValue": 2,
            "unit": "ms",
            "tolerance": 0.1
          },
          "build": {
            "instructions": [
              "Wire uno:8 -> bz1:1 and bz1:2 -> uno:GND.1.",
              "Play {262, 330, 392} with delay(300) and noTone(8)."
            ]
          },
          "measure": {
            "probePoints": [
              "uno:8",
              "uno:GND.1"
            ],
            "expectedReadings": [
              {
                "metric": "notes_count",
                "min": 3,
                "max": 4
              }
            ]
          },
          "explain": {
            "prompt": "Why does missing delay() silence the earlier notes?",
            "keyConcepts": [
              "tone() is non-blocking"
            ]
          },
          "fixFault": {
            "faultDescription": "Notes fire inside the loop without delay(), so only the final frequency (392 Hz) plays.",
            "expectedDiagnosis": "Move delay(300); noTone(8); delay(50); inside the loop."
          },
          "challenge": {
            "prompt": "Play a four-note tune from arrays (e.g. 262, 330, 392, 523 Hz).",
            "acceptanceRules": [
              "4 notes heard in sequence"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Look between consecutive `tone()` calls inside the `for` loop.",
          "`tone()` configures a timer and returns immediately, so `delay()` is required after each note.",
          "Put `delay(300); noTone(8); delay(50);` inside the `for` loop body. Practice: play 4 notes `{262, 330, 392, 523}`."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Missing delay after tone()"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-buzzer"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bz1",
                "type": "wokwi-buzzer",
                "top": 70,
                "left": 350,
                "attrs": {}
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "uno:8",
              "bz1:1",
              "orange",
              []
            ],
            [
              "bz1:2",
              "uno:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "uno:8",
              "to": "bz1:1",
              "color": "orange",
              "fromPrompt": "Click Uno D8",
              "toPrompt": "Click Buzzer pin 1",
              "why": "Sends the `tone()` square wave into the piezo buzzer."
            },
            {
              "from": "bz1:2",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click Buzzer pin 2",
              "toPrompt": "Click Uno GND.1",
              "why": "Completes the buzzer return path to GND."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "bz1",
                "type": "wokwi-buzzer",
                "top": 70,
                "left": 350,
                "attrs": {}
              }
            ],
            "connections": [
              [
                "uno:8",
                "bz1:1",
                "orange",
                []
              ],
              [
                "bz1:2",
                "uno:GND.1",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "const int NOTES[] = {262, 330, 392};\n\nvoid setup() {}\n\nvoid loop() {\n  // TODO: loop through NOTES[0..2], call tone(8, ...), delay(300), noTone(8), delay(50), then delay(1000)\n}\n",
              "solutionCode": "const int NOTES[] = {262, 330, 392};\n\nvoid setup() {}\n\nvoid loop() {\n  for (int i = 0; i < 3; i++) {\n    tone(8, NOTES[i]);\n    delay(300);\n    noTone(8);\n    delay(50);\n  }\n  delay(1000);\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "8",
            "state": "OUTPUT"
          }
        ]
      }
    },
    {
      "id": "m4-l2-servo-dial",
      "wave": 1,
      "module": 4,
      "order": 2,
      "title": "Servo Angle & Pulse Width Control",
      "level": "intermediate",
      "estimatedMinutes": 20,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Attach the `Servo` library cleanly to D9 (`arm.attach(9)`) to generate 50 Hz servo control pulses (544–2400 µs).",
        "Map potentiometer readings on A0 (`0–1023`) proportionally into shaft rotation (`0–180°`).",
        "Note real hardware servos often need an external 5 V supply with common GND."
      ],
      "prerequisites": [
        "m4-l1-melody-buzzer"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "servo1",
          "type": "wokwi-servo",
          "label": "SG90 Micro Servo"
        },
        {
          "id": "pot1",
          "type": "wokwi-potentiometer",
          "label": "Control Dial"
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "servo1",
            "type": "wokwi-servo",
            "top": 12,
            "left": 310,
            "attrs": {}
          },
          {
            "id": "pot1",
            "type": "wokwi-potentiometer",
            "top": 165,
            "left": 330,
            "attrs": {}
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "A hobby servo sets its shaft angle (`0–180°`) from the duration of a HIGH pulse repeating every 20 ms: ~544 µs reaches `0°`, ~1472 µs centers near `90°`, and ~2400 µs reaches `180°`. Calling `arm.attach(9)` binds Timer1 to D9 pulses; in real life, larger servos require their own 5 V supply sharing common GND.",
        "formula": "angle = map(analogRead(A0), 0, 1023, 0, 180)",
        "terms": [
          {
            "term": "Pulse width (544–2400 µs)",
            "definition": "HIGH pulse length encoding target shaft angle within each 20 ms frame."
          },
          {
            "term": "attach(pin)",
            "definition": "Binds a Servo object to an output pin so `write()` emits timed pulses."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "What happens if your sketch calls `arm.write(90)` in `loop()` without first calling `arm.attach(9)` in `setup()`?",
        "choices": [
          "The servo stays motionless because no output pin was bound to the Servo timer",
          "The servo rotates continuously at full speed",
          "Pin D13 blinks 90 times"
        ],
        "correctIndex": 0,
        "explanation": "Without `attach(9)`, the `Servo` object knows neither which GPIO pin to pulse nor to configure it as OUTPUT."
      },
      "calculate": {
        "question": "If a potentiometer sits at its midpoint (50% / 2.5 V), approximately what angle in degrees should `map(analogRead(A0), 0, 1023, 0, 180)` command?",
        "answer": 90,
        "unit": "deg",
        "tolerance": 3,
        "working": "Mid-range 512 out of 1023 maps linearly to halfway across 0–180°, which is ~90°."
      },
      "wiringSteps": [
        {
          "from": "servo1:V+",
          "to": "uno:5V",
          "color": "red",
          "fromPrompt": "Click Servo V+",
          "toPrompt": "Click Uno 5V",
          "why": "Powers the simulated servo motor."
        },
        {
          "from": "servo1:GND",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click Servo GND",
          "toPrompt": "Click Uno GND.1",
          "why": "Establishes shared ground reference for control pulses."
        },
        {
          "from": "servo1:PWM",
          "to": "uno:9",
          "color": "orange",
          "fromPrompt": "Click Servo PWM",
          "toPrompt": "Click Uno D9",
          "why": "Carries 544–2400 µs control pulses from Timer1."
        },
        {
          "from": "pot1:VCC",
          "to": "uno:5V",
          "color": "red",
          "fromPrompt": "Click Pot VCC",
          "toPrompt": "Click Uno 5V",
          "why": "Supplies 5 V across potentiometer."
        },
        {
          "from": "pot1:GND",
          "to": "uno:GND.2",
          "color": "black",
          "fromPrompt": "Click Pot GND",
          "toPrompt": "Click Uno GND.2",
          "why": "Grounds potentiometer low end."
        },
        {
          "from": "pot1:SIG",
          "to": "uno:A0",
          "color": "blue",
          "fromPrompt": "Click Pot SIG",
          "toPrompt": "Click Uno A0",
          "why": "Reads dial voltage into ADC channel A0."
        }
      ],
      "starterCode": "#include <Servo.h>\nServo arm;\n\nvoid setup() {\n  // TODO: attach arm to pin 9\n}\n\nvoid loop() {\n  // TODO: map analogRead(A0) (0..1023) to 0..180 and write to arm, wait 20 ms\n}\n",
      "solutionCode": "#include <Servo.h>\nServo arm;\n\nvoid setup() {\n  arm.attach(9);\n}\n\nvoid loop() {\n  arm.write(map(analogRead(A0), 0, 1023, 0, 180));\n  delay(20);\n}\n",
      "faultCode": "#include <Servo.h>\nServo arm;\n\nvoid setup() {\n}\n\nvoid loop() {\n  arm.write(map(analogRead(A0), 0, 1023, 0, 180));\n  delay(20);\n}\n",
      "measure": {
        "probePoints": [
          "servo1:PWM",
          "pot1:SIG",
          "uno:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "mid_pot_angle_deg",
            "min": 85,
            "max": 95
          }
        ],
        "prompt": "Rotate the Pot slider between 0%, 50%, and 100% and verify the servo horn tracks 0° -> 90° -> 180°."
      },
      "explain": {
        "prompt": "Why does missing `arm.attach(9)` leave the servo dead even when `arm.write(...)` runs every 20 ms?",
        "keyConcepts": [
          "Servo object unattached to pin 9",
          "no 544-2400 us pulse emitted on D9"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "servo1",
            "type": "wokwi-servo",
            "top": 12,
            "left": 310,
            "attrs": {}
          },
          {
            "id": "pot1",
            "type": "wokwi-potentiometer",
            "top": 165,
            "left": 330,
            "attrs": {}
          }
        ],
        "connections": [
          [
            "servo1:V+",
            "uno:5V",
            "red",
            []
          ],
          [
            "servo1:GND",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "servo1:PWM",
            "uno:9",
            "orange",
            []
          ],
          [
            "pot1:VCC",
            "uno:5V",
            "red",
            []
          ],
          [
            "pot1:GND",
            "uno:GND.2",
            "black",
            []
          ],
          [
            "pot1:SIG",
            "uno:A0",
            "blue",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Write a smooth automatic sweep back and forth (`0° -> 180° -> 0°`) in 1° steps every 15 ms (note: real high-torque servos need a separate 5 V supply sharing common GND).",
        "acceptanceRules": [
          "Sweeps cleanly across 0° and 180° endpoints smoothly"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Inspect `setup()` to verify how `arm` knows which Arduino pin controls it.",
        "A servo decodes 544–2400 µs pulse width emitted only after `attach(pin)` binds it.",
        "Add `arm.attach(9);` inside `setup()`. Practice: sweep a `for` loop from 0 to 180 and back down with `delay(15)`."
      ],
      "commonMistakes": [
        "Forgetting arm.attach(9) in setup()",
        "Forgetting common GND when using external servo battery"
      ],
      "leftPane": {
        "questionPrompt": "Connect an SG90 servo to D9 and pot to A0 so dial rotation controls shaft angle (0–180°).",
        "terminalCards": [
          {
            "partType": "wokwi-servo",
            "title": "SG90 Servo (V+, GND, PWM)",
            "physicalRule": "544–2400 µs HIGH pulses every 20 ms map to 0–180°. Separate power supplies must share GND.",
            "pins": [
              "V+",
              "GND",
              "PWM"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "Pulse width (544–2400 µs) encodes shaft angle after arm.attach(9).",
            "formula": "mid pot -> ~90 deg"
          },
          "calculate": {
            "prompt": "Target angle (deg) when potentiometer sits at midpoint?",
            "expectedValue": 90,
            "unit": "deg",
            "tolerance": 3
          },
          "build": {
            "instructions": [
              "Wire servo V+/GND/PWM to 5V/GND.1/D9 and pot to 5V/GND.2/A0.",
              "Attach servo on D9 and map A0 to 0..180."
            ]
          },
          "measure": {
            "probePoints": [
              "servo1:PWM",
              "pot1:SIG"
            ],
            "expectedReadings": [
              {
                "metric": "mid_pot_angle_deg",
                "min": 85,
                "max": 95
              }
            ]
          },
          "explain": {
            "prompt": "Why does omitted attach(9) produce zero motion?",
            "keyConcepts": [
              "pin unbound to Servo timer"
            ]
          },
          "fixFault": {
            "faultDescription": "arm.attach(9) is missing from setup(), so no PWM servo pulses leave D9.",
            "expectedDiagnosis": "Add arm.attach(9); inside setup()."
          },
          "challenge": {
            "prompt": "Program a smooth 0° <-> 180° sweep in loop().",
            "acceptanceRules": [
              "Full smooth sweep"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Inspect `setup()` to verify how `arm` knows which Arduino pin controls it.",
          "A servo decodes 544–2400 µs pulse width emitted only after `attach(pin)` binds it.",
          "Add `arm.attach(9);` inside `setup()`. Practice: sweep a `for` loop from 0 to 180 and back down with `delay(15)`."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Missing arm.attach(9)"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-servo",
            "wokwi-potentiometer"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "servo1",
                "type": "wokwi-servo",
                "top": 12,
                "left": 310,
                "attrs": {}
              },
              {
                "id": "pot1",
                "type": "wokwi-potentiometer",
                "top": 165,
                "left": 330,
                "attrs": {}
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "servo1:V+",
              "uno:5V",
              "red",
              []
            ],
            [
              "servo1:GND",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "servo1:PWM",
              "uno:9",
              "orange",
              []
            ],
            [
              "pot1:VCC",
              "uno:5V",
              "red",
              []
            ],
            [
              "pot1:GND",
              "uno:GND.2",
              "black",
              []
            ],
            [
              "pot1:SIG",
              "uno:A0",
              "blue",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "servo1:V+",
              "to": "uno:5V",
              "color": "red",
              "fromPrompt": "Click Servo V+",
              "toPrompt": "Click Uno 5V",
              "why": "Powers the simulated servo motor."
            },
            {
              "from": "servo1:GND",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click Servo GND",
              "toPrompt": "Click Uno GND.1",
              "why": "Establishes shared ground reference for control pulses."
            },
            {
              "from": "servo1:PWM",
              "to": "uno:9",
              "color": "orange",
              "fromPrompt": "Click Servo PWM",
              "toPrompt": "Click Uno D9",
              "why": "Carries 544–2400 µs control pulses from Timer1."
            },
            {
              "from": "pot1:VCC",
              "to": "uno:5V",
              "color": "red",
              "fromPrompt": "Click Pot VCC",
              "toPrompt": "Click Uno 5V",
              "why": "Supplies 5 V across potentiometer."
            },
            {
              "from": "pot1:GND",
              "to": "uno:GND.2",
              "color": "black",
              "fromPrompt": "Click Pot GND",
              "toPrompt": "Click Uno GND.2",
              "why": "Grounds potentiometer low end."
            },
            {
              "from": "pot1:SIG",
              "to": "uno:A0",
              "color": "blue",
              "fromPrompt": "Click Pot SIG",
              "toPrompt": "Click Uno A0",
              "why": "Reads dial voltage into ADC channel A0."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "servo1",
                "type": "wokwi-servo",
                "top": 12,
                "left": 310,
                "attrs": {}
              },
              {
                "id": "pot1",
                "type": "wokwi-potentiometer",
                "top": 165,
                "left": 330,
                "attrs": {}
              }
            ],
            "connections": [
              [
                "servo1:V+",
                "uno:5V",
                "red",
                []
              ],
              [
                "servo1:GND",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "servo1:PWM",
                "uno:9",
                "orange",
                []
              ],
              [
                "pot1:VCC",
                "uno:5V",
                "red",
                []
              ],
              [
                "pot1:GND",
                "uno:GND.2",
                "black",
                []
              ],
              [
                "pot1:SIG",
                "uno:A0",
                "blue",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "#include <Servo.h>\nServo arm;\n\nvoid setup() {\n  // TODO: attach arm to pin 9\n}\n\nvoid loop() {\n  // TODO: map analogRead(A0) (0..1023) to 0..180 and write to arm, wait 20 ms\n}\n",
              "solutionCode": "#include <Servo.h>\nServo arm;\n\nvoid setup() {\n  arm.attach(9);\n}\n\nvoid loop() {\n  arm.write(map(analogRead(A0), 0, 1023, 0, 180));\n  delay(20);\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "9",
            "state": "OUTPUT"
          },
          {
            "partId": "uno",
            "pin": "A0",
            "state": "ANALOG"
          }
        ]
      }
    },
    {
      "id": "m4-l3-parking-sensor",
      "wave": 2,
      "module": 4,
      "order": 3,
      "title": "HC-SR04 Ultrasonic Parking Sensor",
      "level": "intermediate",
      "estimatedMinutes": 25,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Trigger an HC-SR04 sonar burst with a 10 µs HIGH pulse on TRIG (D9) and measure ECHO (D10) duration using `pulseIn()`.",
        "Convert round-trip echo microseconds into distance in centimeters (`cm = us / 58`).",
        "Beep a buzzer on D8 faster as distance decreases below 50 cm, staying silent beyond 50 cm."
      ],
      "prerequisites": [
        "m4-l2-servo-dial"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "sonar1",
          "type": "wokwi-hc-sr04",
          "label": "HC-SR04 Ultrasonic Sensor"
        },
        {
          "id": "bz1",
          "type": "wokwi-buzzer",
          "label": "Parking Alert Buzzer"
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "sonar1",
            "type": "wokwi-hc-sr04",
            "top": 12,
            "left": 300,
            "attrs": {}
          },
          {
            "id": "bz1",
            "type": "wokwi-buzzer",
            "top": 165,
            "left": 350,
            "attrs": {}
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "After receiving a 10 µs HIGH pulse on TRIG, the HC-SR04 emits an 8-cycle 40 kHz ultrasound chirp and holds ECHO HIGH for the sound's round-trip flight time (~29 µs per cm each way, so 58 µs total per cm of obstacle distance).",
        "formula": "distance_cm = echo_us / 58  |  1160 us / 58 = 20 cm",
        "terms": [
          {
            "term": "TRIG (D9, Output)",
            "definition": "Receives a clean >= 10 µs pulse from Arduino to launch ultrasound."
          },
          {
            "term": "ECHO (D10, Input)",
            "definition": "Outputs a HIGH pulse lasting 58 µs per cm of distance."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "If an obstacle is 20 cm away and ultrasonic echo duration is `d × 58 µs`, why do we divide echo microseconds by 58 instead of 29?",
        "choices": [
          "Sound travels to the target AND back (twice the distance)",
          "The buzzer slows sound down by half",
          "Echo voltage drops to 2.5 V halfway"
        ],
        "correctIndex": 0,
        "explanation": "Speed of sound is ~29.1 µs/cm one way, so a round trip covers 2× distance (~58.2 µs/cm)."
      },
      "calculate": {
        "question": "What distance in centimeters corresponds to an HC-SR04 ECHO pulse lasting 1160 µs?",
        "answer": 20,
        "unit": "cm",
        "tolerance": 1,
        "working": "Distance = echo microseconds / 58 = 1160 / 58 = 20 cm."
      },
      "wiringSteps": [
        {
          "from": "sonar1:VCC",
          "to": "uno:5V",
          "color": "red",
          "fromPrompt": "Click HC-SR04 VCC",
          "toPrompt": "Click Uno 5V",
          "why": "Powers ultrasonic transmitter/receiver."
        },
        {
          "from": "sonar1:TRIG",
          "to": "uno:9",
          "color": "blue",
          "fromPrompt": "Click HC-SR04 TRIG",
          "toPrompt": "Click Uno D9",
          "why": "Receives 10 µs trigger pulse from D9."
        },
        {
          "from": "sonar1:ECHO",
          "to": "uno:10",
          "color": "yellow",
          "fromPrompt": "Click HC-SR04 ECHO",
          "toPrompt": "Click Uno D10",
          "why": "Sends echo timing pulse back into D10."
        },
        {
          "from": "sonar1:GND",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click HC-SR04 GND",
          "toPrompt": "Click Uno GND.1",
          "why": "Returns sensor ground to Uno GND."
        },
        {
          "from": "uno:8",
          "to": "bz1:1",
          "color": "orange",
          "fromPrompt": "Click Uno D8",
          "toPrompt": "Click Buzzer pin 1",
          "why": "Drives warning beep frequency."
        },
        {
          "from": "bz1:2",
          "to": "uno:GND.2",
          "color": "black",
          "fromPrompt": "Click Buzzer pin 2",
          "toPrompt": "Click Uno GND.2",
          "why": "Completes buzzer ground path."
        }
      ],
      "starterCode": "void setup() {\n  pinMode(9, OUTPUT);\n  pinMode(10, INPUT);\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  // TODO: send 10us HIGH pulse on D9, measure us = pulseIn(10, HIGH, 30000), compute cm = us/58, beep faster when < 50\n}\n",
      "solutionCode": "void setup() {\n  pinMode(9, OUTPUT);\n  pinMode(10, INPUT);\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  digitalWrite(9, LOW); delayMicroseconds(2);\n  digitalWrite(9, HIGH); delayMicroseconds(10);\n  digitalWrite(9, LOW);\n  long us = pulseIn(10, HIGH, 30000);\n  long cm = us / 58;\n  Serial.println(cm);\n  if (us > 0 && cm < 50) {\n    tone(8, 1000, 50);\n    delay(60 + cm * 8);\n  } else {\n    delay(200);\n  }\n}\n",
      "measure": {
        "probePoints": [
          "sonar1:TRIG",
          "sonar1:ECHO",
          "uno:8"
        ],
        "expectedReadings": [
          {
            "metric": "20cm_echo_us",
            "min": 1140,
            "max": 1180
          }
        ],
        "prompt": "Drag the distance slider between 10 cm, 40 cm, and 80 cm and verify Serial cm + faster close beeps."
      },
      "explain": {
        "prompt": "Why does swapping TRIG and ECHO wires cause `pulseIn()` to always return 0 (timeout)?",
        "keyConcepts": [
          "TRIG is output from Uno, ECHO is input to Uno",
          "swapping sends trigger into output ECHO driver"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "sonar1",
            "type": "wokwi-hc-sr04",
            "top": 12,
            "left": 300,
            "attrs": {}
          },
          {
            "id": "bz1",
            "type": "wokwi-buzzer",
            "top": 165,
            "left": 350,
            "attrs": {}
          }
        ],
        "connections": [
          [
            "sonar1:VCC",
            "uno:5V",
            "red",
            []
          ],
          [
            "sonar1:ECHO",
            "uno:9",
            "yellow",
            []
          ],
          [
            "sonar1:TRIG",
            "uno:10",
            "blue",
            []
          ],
          [
            "sonar1:GND",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "uno:8",
            "bz1:1",
            "orange",
            []
          ],
          [
            "bz1:2",
            "uno:GND.2",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Add green/yellow/red status LEDs (or zone logic) showing clear (> 50 cm), caution (20–50 cm), and stop (< 20 cm) zones.",
        "acceptanceRules": [
          "Drives distinct zone thresholds <20, 20-50, >50 cm"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Check which HC-SR04 pin sends the ultrasound pulse (TRIG) and which returns echo timing (ECHO).",
        "TRIG connects to OUTPUT pin D9; ECHO connects to INPUT pin D10. Distance = round-trip µs / 58.",
        "Swap wires so `sonar1:TRIG -> uno:9` and `sonar1:ECHO -> uno:10`. Practice: add LED zones at 20 cm and 50 cm."
      ],
      "commonMistakes": [
        "Swapping TRIG and ECHO pins",
        "Forgetting timeout argument in pulseIn(10, HIGH, 30000)"
      ],
      "leftPane": {
        "questionPrompt": "Build an HC-SR04 ultrasonic parking sensor on D9/D10 that beeps buzzer D8 faster below 50 cm.",
        "terminalCards": [
          {
            "partType": "wokwi-hc-sr04",
            "title": "HC-SR04 Sonar",
            "physicalRule": "Send 10 µs pulse on TRIG (D9); measure ECHO HIGH duration (µs = cm × 58) on D10.",
            "pins": [
              "VCC",
              "TRIG",
              "ECHO",
              "GND"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "TRIG launches 40 kHz pulse; ECHO stays HIGH for round-trip travel time (58 µs/cm).",
            "formula": "cm = us / 58"
          },
          "calculate": {
            "prompt": "Distance (cm) for a 1160 µs echo pulse?",
            "expectedValue": 20,
            "unit": "cm",
            "tolerance": 1
          },
          "build": {
            "instructions": [
              "Wire VCC->5V, TRIG->D9, ECHO->D10, GND->GND.1, buzzer->D8/GND.2.",
              "Pulse TRIG 10 us, read ECHO, and beep below 50 cm."
            ]
          },
          "measure": {
            "probePoints": [
              "sonar1:TRIG",
              "sonar1:ECHO"
            ],
            "expectedReadings": [
              {
                "metric": "20cm_echo_us",
                "min": 1140,
                "max": 1180
              }
            ]
          },
          "explain": {
            "prompt": "Why does swapping TRIG and ECHO fail?",
            "keyConcepts": [
              "round-trip trigger direction reversed"
            ]
          },
          "fixFault": {
            "faultDescription": "TRIG and ECHO wires are swapped between D9 and D10.",
            "expectedDiagnosis": "Connect TRIG -> uno:9 and ECHO -> uno:10."
          },
          "challenge": {
            "prompt": "Add green/yellow/red parking zone indicators.",
            "acceptanceRules": [
              "Zone thresholds 20 cm and 50 cm"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Check which HC-SR04 pin sends the ultrasound pulse (TRIG) and which returns echo timing (ECHO).",
          "TRIG connects to OUTPUT pin D9; ECHO connects to INPUT pin D10. Distance = round-trip µs / 58.",
          "Swap wires so `sonar1:TRIG -> uno:9` and `sonar1:ECHO -> uno:10`. Practice: add LED zones at 20 cm and 50 cm."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Swapped TRIG and ECHO"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-hc-sr04",
            "wokwi-buzzer"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "sonar1",
                "type": "wokwi-hc-sr04",
                "top": 12,
                "left": 300,
                "attrs": {}
              },
              {
                "id": "bz1",
                "type": "wokwi-buzzer",
                "top": 165,
                "left": 350,
                "attrs": {}
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "sonar1:VCC",
              "uno:5V",
              "red",
              []
            ],
            [
              "sonar1:TRIG",
              "uno:9",
              "blue",
              []
            ],
            [
              "sonar1:ECHO",
              "uno:10",
              "yellow",
              []
            ],
            [
              "sonar1:GND",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "uno:8",
              "bz1:1",
              "orange",
              []
            ],
            [
              "bz1:2",
              "uno:GND.2",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "sonar1:VCC",
              "to": "uno:5V",
              "color": "red",
              "fromPrompt": "Click HC-SR04 VCC",
              "toPrompt": "Click Uno 5V",
              "why": "Powers ultrasonic transmitter/receiver."
            },
            {
              "from": "sonar1:TRIG",
              "to": "uno:9",
              "color": "blue",
              "fromPrompt": "Click HC-SR04 TRIG",
              "toPrompt": "Click Uno D9",
              "why": "Receives 10 µs trigger pulse from D9."
            },
            {
              "from": "sonar1:ECHO",
              "to": "uno:10",
              "color": "yellow",
              "fromPrompt": "Click HC-SR04 ECHO",
              "toPrompt": "Click Uno D10",
              "why": "Sends echo timing pulse back into D10."
            },
            {
              "from": "sonar1:GND",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click HC-SR04 GND",
              "toPrompt": "Click Uno GND.1",
              "why": "Returns sensor ground to Uno GND."
            },
            {
              "from": "uno:8",
              "to": "bz1:1",
              "color": "orange",
              "fromPrompt": "Click Uno D8",
              "toPrompt": "Click Buzzer pin 1",
              "why": "Drives warning beep frequency."
            },
            {
              "from": "bz1:2",
              "to": "uno:GND.2",
              "color": "black",
              "fromPrompt": "Click Buzzer pin 2",
              "toPrompt": "Click Uno GND.2",
              "why": "Completes buzzer ground path."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "sonar1",
                "type": "wokwi-hc-sr04",
                "top": 12,
                "left": 300,
                "attrs": {}
              },
              {
                "id": "bz1",
                "type": "wokwi-buzzer",
                "top": 165,
                "left": 350,
                "attrs": {}
              }
            ],
            "connections": [
              [
                "sonar1:VCC",
                "uno:5V",
                "red",
                []
              ],
              [
                "sonar1:ECHO",
                "uno:9",
                "yellow",
                []
              ],
              [
                "sonar1:TRIG",
                "uno:10",
                "blue",
                []
              ],
              [
                "sonar1:GND",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "uno:8",
                "bz1:1",
                "orange",
                []
              ],
              [
                "bz1:2",
                "uno:GND.2",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "void setup() {\n  pinMode(9, OUTPUT);\n  pinMode(10, INPUT);\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  // TODO: send 10us HIGH pulse on D9, measure us = pulseIn(10, HIGH, 30000), compute cm = us/58, beep faster when < 50\n}\n",
              "solutionCode": "void setup() {\n  pinMode(9, OUTPUT);\n  pinMode(10, INPUT);\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  digitalWrite(9, LOW); delayMicroseconds(2);\n  digitalWrite(9, HIGH); delayMicroseconds(10);\n  digitalWrite(9, LOW);\n  long us = pulseIn(10, HIGH, 30000);\n  long cm = us / 58;\n  Serial.println(cm);\n  if (us > 0 && cm < 50) {\n    tone(8, 1000, 50);\n    delay(60 + cm * 8);\n  } else {\n    delay(200);\n  }\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "9",
            "state": "OUTPUT"
          },
          {
            "partId": "uno",
            "pin": "10",
            "state": "INPUT"
          },
          {
            "partId": "uno",
            "pin": "8",
            "state": "OUTPUT"
          }
        ]
      }
    },
    {
      "id": "m5-l1-dht22",
      "wave": 2,
      "module": 5,
      "order": 1,
      "title": "DHT22 Digital Temp & Humidity Sensor",
      "level": "intermediate",
      "estimatedMinutes": 20,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Include `#include <DHT.h>` and decode a 40-bit cycle-timed single-wire sensor packet.",
        "Always guard against `isnan(t) || isnan(h)` when polling sensors so bad reads fail safely.",
        "Verify Serial Monitor output tracks simulated temperature and humidity sliders (±0.5)."
      ],
      "prerequisites": [
        "m4-l3-parking-sensor"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "dht1",
          "type": "wokwi-dht22",
          "label": "DHT22 Sensor"
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "dht1",
            "type": "wokwi-dht22",
            "top": 70,
            "left": 350,
            "attrs": {}
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "Unlike analog sensors read with `analogRead()`, the DHT22 sends 40 timed microsecond bits (16-bit humidity, 16-bit temperature, and an 8-bit checksum) over a single data pin `SDA` (`D2`) at most once every 2 seconds. Setting `DHT11` instead of `DHT22` misreads the frame and yields garbage or `NaN`.",
        "formula": "°F = (°C × 9 / 5) + 32  |  at 25 °C: 77 °F",
        "terms": [
          {
            "term": "40-bit checksum frame",
            "definition": "5 bytes verified by summing bytes 0..3 against byte 4."
          },
          {
            "term": "isnan()",
            "definition": "Checks for Not-a-Number returned when a sensor packet times out or fails checksum."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "Why does the DHT22 sketch wait `delay(2000)` inside `loop()` before reading temperature and humidity?",
        "choices": [
          "The DHT22 sensor hardware needs ~2 seconds between conversions",
          "Arduino's `Serial` cannot send text faster than once every 2 seconds",
          "Delay clears leftover voltage from pin D2"
        ],
        "correctIndex": 0,
        "explanation": "AM2302/DHT22 converts slowly (~0.5 Hz sampling rate), so querying faster returns cached or failed readings."
      },
      "calculate": {
        "question": "Convert a DHT22 reading of 25 °C into degrees Fahrenheit (°F).",
        "answer": 77,
        "unit": "°F",
        "tolerance": 0.5,
        "working": "Multiply by 9/5 and add 32: (25 × 1.8) + 32 = 45 + 32 = 77 °F."
      },
      "wiringSteps": [
        {
          "from": "dht1:VCC",
          "to": "uno:5V",
          "color": "red",
          "fromPrompt": "Click DHT22 VCC",
          "toPrompt": "Click Uno 5V",
          "why": "Powers the DHT22 sensing chip."
        },
        {
          "from": "dht1:SDA",
          "to": "uno:2",
          "color": "green",
          "fromPrompt": "Click DHT22 SDA",
          "toPrompt": "Click Uno D2",
          "why": "Carries single-wire 40-bit digital packets on D2."
        },
        {
          "from": "dht1:GND",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click DHT22 GND",
          "toPrompt": "Click Uno GND.1",
          "why": "Returns ground reference to Uno GND."
        }
      ],
      "starterCode": "#include <DHT.h>\n// TODO: declare DHT dht(2, DHT22);\n\nvoid setup() {\n  Serial.begin(9600);\n  // TODO: start dht sensor\n}\n\nvoid loop() {\n  delay(2000);\n  // TODO: readTemperature() & readHumidity(), check isnan(), and print \"<t> C  <h>\"\n}\n",
      "solutionCode": "#include <DHT.h>\nDHT dht(2, DHT22);\n\nvoid setup() {\n  Serial.begin(9600);\n  dht.begin();\n}\n\nvoid loop() {\n  delay(2000);\n  float t = dht.readTemperature(), h = dht.readHumidity();\n  if (isnan(t) || isnan(h)) { Serial.println(F(\"Sensor error\")); return; }\n  Serial.print(t); Serial.print(F(\" C  \")); Serial.println(h);\n}\n",
      "faultCode": "#include <DHT.h>\nDHT dht(2, DHT11);\n\nvoid setup() {\n  Serial.begin(9600);\n  dht.begin();\n}\n\nvoid loop() {\n  delay(2000);\n  float t = dht.readTemperature(), h = dht.readHumidity();\n  if (isnan(t) || isnan(h)) { Serial.println(F(\"Sensor error\")); return; }\n  Serial.print(t); Serial.print(F(\" C  \")); Serial.println(h);\n}\n",
      "measure": {
        "probePoints": [
          "dht1:SDA",
          "uno:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "temp_delta_max",
            "min": 0,
            "max": 0.5
          }
        ],
        "prompt": "Adjust temp and humidity sliders on the canvas and watch Serial Monitor match within ±0.5."
      },
      "explain": {
        "prompt": "Why does declaring `DHT(2, DHT11)` against a DHT22 sensor misdecode the data packet?",
        "keyConcepts": [
          "DHT11 uses whole integers vs DHT22 10x scaling & negative bit",
          "protocol start pulse lengths differ"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "dht1",
            "type": "wokwi-dht22",
            "top": 70,
            "left": 350,
            "attrs": {}
          }
        ],
        "connections": [
          [
            "dht1:VCC",
            "uno:5V",
            "red",
            []
          ],
          [
            "dht1:SDA",
            "uno:2",
            "green",
            []
          ],
          [
            "dht1:GND",
            "uno:GND.1",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Add an overheat alert LED (on D8 through a 220 Ω resistor) that turns ON whenever temperature exceeds 35 °C.",
        "acceptanceRules": [
          "Warning LED ON above 35 C and OFF below 35 C"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Check the second type constant passed to `DHT dht(2, ...)`.",
        "Each DHT family sensor uses a distinct byte encoding format (DHT22 vs DHT11).",
        "Replace `DHT11` with `DHT22`. Practice: add LED on D8 controlled by `digitalWrite(8, t > 35.0)`."
      ],
      "commonMistakes": [
        "Passing DHT11 instead of DHT22",
        "Omitting delay(2000) or isnan() check"
      ],
      "leftPane": {
        "questionPrompt": "Wire DHT22 to D2 and read checksum-verified temperature and humidity over Serial.",
        "terminalCards": [
          {
            "partType": "wokwi-dht22",
            "title": "DHT22 Single-Wire Sensor",
            "physicalRule": "VCC->5V, SDA->D2, GND->GND; leave NC unconnected.",
            "pins": [
              "VCC",
              "SDA",
              "NC",
              "GND"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "DHT22 sends 40 cycle-timed bits (RH + T + checksum) once every 2 seconds.",
            "formula": "25 °C = 77 °F"
          },
          "calculate": {
            "prompt": "Convert 25 °C to Fahrenheit (°F)?",
            "expectedValue": 77,
            "unit": "°F",
            "tolerance": 0.5
          },
          "build": {
            "instructions": [
              "Wire dht1 VCC/SDA/GND to 5V/D2/GND.1.",
              "Initialize DHT dht(2, DHT22) and print valid C and % readings."
            ]
          },
          "measure": {
            "probePoints": [
              "dht1:SDA",
              "uno:GND.1"
            ],
            "expectedReadings": [
              {
                "metric": "temp_delta_max",
                "min": 0,
                "max": 0.5
              }
            ]
          },
          "explain": {
            "prompt": "Why does DHT11 type break a DHT22 reading?",
            "keyConcepts": [
              "data format scaling differs"
            ]
          },
          "fixFault": {
            "faultDescription": "Code declares DHT11 instead of DHT22, corrupting temperature/humidity decoding.",
            "expectedDiagnosis": "Change DHT11 to DHT22 in constructor."
          },
          "challenge": {
            "prompt": "Turn on a warning LED above 35 °C.",
            "acceptanceRules": [
              "LED lights at > 35 °C"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Check the second type constant passed to `DHT dht(2, ...)`.",
          "Each DHT family sensor uses a distinct byte encoding format (DHT22 vs DHT11).",
          "Replace `DHT11` with `DHT22`. Practice: add LED on D8 controlled by `digitalWrite(8, t > 35.0)`."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "DHT11 constant on DHT22"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-dht22"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "dht1",
                "type": "wokwi-dht22",
                "top": 70,
                "left": 350,
                "attrs": {}
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "dht1:VCC",
              "uno:5V",
              "red",
              []
            ],
            [
              "dht1:SDA",
              "uno:2",
              "green",
              []
            ],
            [
              "dht1:GND",
              "uno:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "dht1:VCC",
              "to": "uno:5V",
              "color": "red",
              "fromPrompt": "Click DHT22 VCC",
              "toPrompt": "Click Uno 5V",
              "why": "Powers the DHT22 sensing chip."
            },
            {
              "from": "dht1:SDA",
              "to": "uno:2",
              "color": "green",
              "fromPrompt": "Click DHT22 SDA",
              "toPrompt": "Click Uno D2",
              "why": "Carries single-wire 40-bit digital packets on D2."
            },
            {
              "from": "dht1:GND",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click DHT22 GND",
              "toPrompt": "Click Uno GND.1",
              "why": "Returns ground reference to Uno GND."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "dht1",
                "type": "wokwi-dht22",
                "top": 70,
                "left": 350,
                "attrs": {}
              }
            ],
            "connections": [
              [
                "dht1:VCC",
                "uno:5V",
                "red",
                []
              ],
              [
                "dht1:SDA",
                "uno:2",
                "green",
                []
              ],
              [
                "dht1:GND",
                "uno:GND.1",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "#include <DHT.h>\n// TODO: declare DHT dht(2, DHT22);\n\nvoid setup() {\n  Serial.begin(9600);\n  // TODO: start dht sensor\n}\n\nvoid loop() {\n  delay(2000);\n  // TODO: readTemperature() & readHumidity(), check isnan(), and print \"<t> C  <h>\"\n}\n",
              "solutionCode": "#include <DHT.h>\nDHT dht(2, DHT22);\n\nvoid setup() {\n  Serial.begin(9600);\n  dht.begin();\n}\n\nvoid loop() {\n  delay(2000);\n  float t = dht.readTemperature(), h = dht.readHumidity();\n  if (isnan(t) || isnan(h)) { Serial.println(F(\"Sensor error\")); return; }\n  Serial.print(t); Serial.print(F(\" C  \")); Serial.println(h);\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "2",
            "state": "INPUT"
          }
        ]
      }
    },
    {
      "id": "m5-l2-lcd-i2c",
      "wave": 2,
      "module": 5,
      "order": 2,
      "title": "LCD1602 over I2C Bus (0x27)",
      "level": "intermediate",
      "estimatedMinutes": 20,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Connect a PCF8574 I2C backpack LCD1602 using only SDA (A4) and SCL (A5) plus power.",
        "Configure the matching 7-bit I2C device address (`0x27`) and enable `lcd.backlight()`.",
        "Render \"Hello\" on line 0 and an updating uptime second counter (`millis() / 1000`) on line 1."
      ],
      "prerequisites": [
        "m5-l1-dht22"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "lcd1",
          "type": "wokwi-lcd1602",
          "label": "LCD1602 I2C (0x27)",
          "attrs": {
            "pins": "i2c"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "lcd1",
            "type": "wokwi-lcd1602",
            "top": 40,
            "left": 300,
            "attrs": {
              "pins": "i2c"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "A bare HD44780 LCD needs 6–10 GPIO wires, but adding a PCF8574 I2C expander lets Uno talk over two shared wires (`A4 = SDA` data, `A5 = SCL` clock). Every I2C peripheral only listens to packets addressed to its unique 7-bit address (`0x27`).",
        "formula": "Characters = 16 columns × 2 rows = 32 cells",
        "terms": [
          {
            "term": "I2C Address (0x27)",
            "definition": "7-bit ID header placed at start of every `Wire` transaction; wrong address gets NACK."
          },
          {
            "term": "SDA (A4) & SCL (A5)",
            "definition": "Bidirectional data and clock lines on Arduino Uno."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "If `LiquidCrystal_I2C lcd(0x3F, 16, 2);` runs against an LCD wired at hardware address `0x27`, why does the screen stay blank?",
        "choices": [
          "I2C devices ignore packets sent to an address other than their own",
          "0x3F swaps A4 and A5 pins automatically",
          "LCD1602 supports only 16 characters at 0x3F"
        ],
        "correctIndex": 0,
        "explanation": "When the I2C master transmits address 0x3F, the 0x27 PCF8574 chip does not acknowledge (NACK)."
      },
      "calculate": {
        "question": "How many total character cells fit on a 16×2 character LCD?",
        "answer": 32,
        "unit": "chars",
        "tolerance": 0,
        "working": "Multiply columns by rows: 16 columns × 2 rows = 32 characters visible at once."
      },
      "wiringSteps": [
        {
          "from": "lcd1:GND",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click LCD GND",
          "toPrompt": "Click Uno GND.1",
          "why": "Establishes shared ground reference."
        },
        {
          "from": "lcd1:VCC",
          "to": "uno:5V",
          "color": "red",
          "fromPrompt": "Click LCD VCC",
          "toPrompt": "Click Uno 5V",
          "why": "Powers backlight and HD44780 controller."
        },
        {
          "from": "lcd1:SDA",
          "to": "uno:A4",
          "color": "blue",
          "fromPrompt": "Click LCD SDA",
          "toPrompt": "Click Uno A4 (SDA)",
          "why": "Connects I2C data line."
        },
        {
          "from": "lcd1:SCL",
          "to": "uno:A5",
          "color": "yellow",
          "fromPrompt": "Click LCD SCL",
          "toPrompt": "Click Uno A5 (SCL)",
          "why": "Connects I2C clock line."
        }
      ],
      "starterCode": "#include <Wire.h>\n#include <LiquidCrystal_I2C.h>\n// TODO: construct LiquidCrystal_I2C lcd(0x27, 16, 2);\n\nvoid setup() {\n  // TODO: init(), backlight(), and print \"Hello\" on line 0\n}\n\nvoid loop() {\n  // TODO: setCursor(0, 1) and print millis() / 1000 every 200 ms\n}\n",
      "solutionCode": "#include <Wire.h>\n#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\n\nvoid setup() {\n  lcd.init();\n  lcd.backlight();\n  lcd.print(\"Hello\");\n}\n\nvoid loop() {\n  lcd.setCursor(0, 1);\n  lcd.print(millis() / 1000);\n  delay(200);\n}\n",
      "faultCode": "#include <Wire.h>\n#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x3F, 16, 2);\n\nvoid setup() {\n  lcd.init();\n  lcd.backlight();\n  lcd.print(\"Hello\");\n}\n\nvoid loop() {\n  lcd.setCursor(0, 1);\n  lcd.print(millis() / 1000);\n  delay(200);\n}\n",
      "measure": {
        "probePoints": [
          "lcd1:SDA",
          "lcd1:SCL",
          "uno:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "i2c_address_hex",
            "min": 39,
            "max": 39
          }
        ],
        "prompt": "Confirm line 1 shows \"Hello\" and line 2 increments seconds cleanly."
      },
      "explain": {
        "prompt": "Why does changing constructor address from `0x3F` to `0x27` instantly make characters appear?",
        "keyConcepts": [
          "7-bit address match on I2C bus",
          "PCF8574 acknowledges 0x27 only"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "lcd1",
            "type": "wokwi-lcd1602",
            "top": 40,
            "left": 300,
            "attrs": {
              "pins": "i2c"
            }
          }
        ],
        "connections": [
          [
            "lcd1:GND",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "lcd1:VCC",
            "uno:5V",
            "red",
            []
          ],
          [
            "lcd1:SDA",
            "uno:A4",
            "blue",
            []
          ],
          [
            "lcd1:SCL",
            "uno:A5",
            "yellow",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Print your name on the LCD and call `lcd.scrollDisplayLeft()` every 400 ms so it scrolls across the 16-column window.",
        "acceptanceRules": [
          "Displays text on LCD 0x27 with active scrolling"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Inspect the constructor arguments in `LiquidCrystal_I2C lcd(...)`.",
        "I2C devices ignore messages sent to the wrong 7-bit address.",
        "Change `0x3F` to `0x27`. Practice: print text in setup() and call `lcd.scrollDisplayLeft(); delay(400);` in loop()."
      ],
      "commonMistakes": [
        "Wrong address 0x3F vs 0x27",
        "Swapping A4 SDA and A5 SCL"
      ],
      "leftPane": {
        "questionPrompt": "Drive a 16×2 LCD over I2C (address 0x27 on A4/A5) showing \"Hello\" and a live seconds counter.",
        "terminalCards": [
          {
            "partType": "wokwi-lcd1602",
            "title": "LCD1602 I2C (0x27)",
            "physicalRule": "GND->GND.1, VCC->5V, SDA->A4, SCL->A5. Uses address 0x27.",
            "pins": [
              "GND",
              "VCC",
              "SDA",
              "SCL"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "I2C sends 4-bit HD44780 nibbles over 2 wires (A4 SDA, A5 SCL) addressed to 0x27.",
            "formula": "16 × 2 = 32 chars"
          },
          "calculate": {
            "prompt": "Total characters on a 16×2 LCD?",
            "expectedValue": 32,
            "unit": "chars",
            "tolerance": 0
          },
          "build": {
            "instructions": [
              "Wire GND->GND.1, VCC->5V, SDA->A4, SCL->A5.",
              "Construct lcd(0x27, 16, 2), print Hello and uptime seconds."
            ]
          },
          "measure": {
            "probePoints": [
              "lcd1:SDA",
              "lcd1:SCL"
            ],
            "expectedReadings": [
              {
                "metric": "i2c_address_hex",
                "min": 39,
                "max": 39
              }
            ]
          },
          "explain": {
            "prompt": "Why does 0x3F stay blank?",
            "keyConcepts": [
              "address NACK on bus"
            ]
          },
          "fixFault": {
            "faultDescription": "Constructor sets I2C address 0x3F instead of 0x27, so the LCD never acknowledges.",
            "expectedDiagnosis": "Update address to 0x27."
          },
          "challenge": {
            "prompt": "Scroll your name smoothly across the LCD display.",
            "acceptanceRules": [
              "Active text + scrollDisplayLeft()"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Inspect the constructor arguments in `LiquidCrystal_I2C lcd(...)`.",
          "I2C devices ignore messages sent to the wrong 7-bit address.",
          "Change `0x3F` to `0x27`. Practice: print text in setup() and call `lcd.scrollDisplayLeft(); delay(400);` in loop()."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Wrong address 0x3F"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-lcd1602"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "lcd1",
                "type": "wokwi-lcd1602",
                "top": 40,
                "left": 300,
                "attrs": {
                  "pins": "i2c"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "lcd1:GND",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "lcd1:VCC",
              "uno:5V",
              "red",
              []
            ],
            [
              "lcd1:SDA",
              "uno:A4",
              "blue",
              []
            ],
            [
              "lcd1:SCL",
              "uno:A5",
              "yellow",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "lcd1:GND",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click LCD GND",
              "toPrompt": "Click Uno GND.1",
              "why": "Establishes shared ground reference."
            },
            {
              "from": "lcd1:VCC",
              "to": "uno:5V",
              "color": "red",
              "fromPrompt": "Click LCD VCC",
              "toPrompt": "Click Uno 5V",
              "why": "Powers backlight and HD44780 controller."
            },
            {
              "from": "lcd1:SDA",
              "to": "uno:A4",
              "color": "blue",
              "fromPrompt": "Click LCD SDA",
              "toPrompt": "Click Uno A4 (SDA)",
              "why": "Connects I2C data line."
            },
            {
              "from": "lcd1:SCL",
              "to": "uno:A5",
              "color": "yellow",
              "fromPrompt": "Click LCD SCL",
              "toPrompt": "Click Uno A5 (SCL)",
              "why": "Connects I2C clock line."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "lcd1",
                "type": "wokwi-lcd1602",
                "top": 40,
                "left": 300,
                "attrs": {
                  "pins": "i2c"
                }
              }
            ],
            "connections": [
              [
                "lcd1:GND",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "lcd1:VCC",
                "uno:5V",
                "red",
                []
              ],
              [
                "lcd1:SDA",
                "uno:A4",
                "blue",
                []
              ],
              [
                "lcd1:SCL",
                "uno:A5",
                "yellow",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "#include <Wire.h>\n#include <LiquidCrystal_I2C.h>\n// TODO: construct LiquidCrystal_I2C lcd(0x27, 16, 2);\n\nvoid setup() {\n  // TODO: init(), backlight(), and print \"Hello\" on line 0\n}\n\nvoid loop() {\n  // TODO: setCursor(0, 1) and print millis() / 1000 every 200 ms\n}\n",
              "solutionCode": "#include <Wire.h>\n#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\n\nvoid setup() {\n  lcd.init();\n  lcd.backlight();\n  lcd.print(\"Hello\");\n}\n\nvoid loop() {\n  lcd.setCursor(0, 1);\n  lcd.print(millis() / 1000);\n  delay(200);\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "A4",
            "state": "I2C"
          },
          {
            "partId": "uno",
            "pin": "A5",
            "state": "I2C"
          }
        ]
      }
    },
    {
      "id": "m5-l3-oled-weather",
      "wave": 2,
      "module": 5,
      "order": 3,
      "title": "SSD1306 OLED Weather Station",
      "level": "intermediate",
      "estimatedMinutes": 25,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Render live DHT22 temperature and humidity values on a 128×64 monochrome OLED (`0x3C`) over A4/A5.",
        "Manage Arduino Uno's 2048-byte SRAM budget (128×64 pixels = 1024-byte framebuffer) by using `F(...)` flash strings.",
        "Flush drawn graphics from RAM framebuffer to physical OLED pixels via `display.display()`."
      ],
      "prerequisites": [
        "m5-l2-lcd-i2c"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "dht1",
          "type": "wokwi-dht22",
          "label": "DHT22 Sensor"
        },
        {
          "id": "oled1",
          "type": "wokwi-ssd1306",
          "label": "SSD1306 128×64 OLED (0x3C)"
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "oled1",
            "type": "wokwi-ssd1306",
            "top": 8,
            "left": 320,
            "attrs": {}
          },
          {
            "id": "dht1",
            "type": "wokwi-dht22",
            "top": 170,
            "left": 350,
            "attrs": {}
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "`Adafruit_SSD1306` allocates a 1024-byte monochrome framebuffer in Arduino Uno's 2048 bytes of SRAM. Calls like `clearDisplay()` and `print()` edit RAM only — nothing appears on the OLED glass until `display.display()` streams all 1024 bytes over I2C (`0x3C`) to `DATA` (A4) and `CLK` (A5).",
        "formula": "Framebuffer bytes = (128 × 64 pixels) / 8 bits per byte = 1024 bytes",
        "terms": [
          {
            "term": "Framebuffer + display()",
            "definition": "In-RAM canvas flushed over I2C once per frame."
          },
          {
            "term": "DATA (A4) / CLK (A5)",
            "definition": "OLED I2C labels matching Uno SDA (A4) and SCL (A5)."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "Why does an SSD1306 OLED stay completely black if your code calls `display.print(...)` every 2 seconds without calling `display.display()`?",
        "choices": [
          "Graphics write only to the local RAM buffer until `display.display()` transfers them to screen",
          "The DHT22 blocks I2C communication unless `display()` resets it",
          "SSD1306 needs 12 V instead of 5 V"
        ],
        "correctIndex": 0,
        "explanation": "Adafruit_GFX renders into RAM first to prevent flicker; `display.display()` pushes the buffer over I2C."
      },
      "calculate": {
        "question": "How many bytes of RAM does a 128×64 monochrome (1-bit-per-pixel) OLED framebuffer consume out of the Uno's 2048 bytes?",
        "answer": 1024,
        "unit": "bytes",
        "tolerance": 0,
        "working": "Total pixels = 128 × 64 = 8192 pixels. At 8 pixels per byte: 8192 / 8 = 1024 bytes (half of Uno SRAM)."
      },
      "wiringSteps": [
        {
          "from": "dht1:VCC",
          "to": "uno:5V",
          "color": "red",
          "fromPrompt": "Click DHT22 VCC",
          "toPrompt": "Click Uno 5V",
          "why": "Powers DHT22 sensor."
        },
        {
          "from": "dht1:SDA",
          "to": "uno:2",
          "color": "green",
          "fromPrompt": "Click DHT22 SDA",
          "toPrompt": "Click Uno D2",
          "why": "Connects DHT22 single-wire output to D2."
        },
        {
          "from": "dht1:GND",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click DHT22 GND",
          "toPrompt": "Click Uno GND.1",
          "why": "Grounds DHT22."
        },
        {
          "from": "oled1:VIN",
          "to": "uno:5V",
          "color": "red",
          "fromPrompt": "Click OLED VIN",
          "toPrompt": "Click Uno 5V",
          "why": "Powers SSD1306 OLED module."
        },
        {
          "from": "oled1:GND",
          "to": "uno:GND.2",
          "color": "black",
          "fromPrompt": "Click OLED GND",
          "toPrompt": "Click Uno GND.2",
          "why": "Grounds SSD1306 OLED."
        },
        {
          "from": "oled1:DATA",
          "to": "uno:A4",
          "color": "blue",
          "fromPrompt": "Click OLED DATA (SDA)",
          "toPrompt": "Click Uno A4",
          "why": "Connects I2C data line."
        },
        {
          "from": "oled1:CLK",
          "to": "uno:A5",
          "color": "yellow",
          "fromPrompt": "Click OLED CLK (SCL)",
          "toPrompt": "Click Uno A5",
          "why": "Connects I2C clock line."
        }
      ],
      "starterCode": "#include <Wire.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n#include <DHT.h>\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\nDHT dht(2, DHT22);\n\nvoid setup() {\n  Serial.begin(9600);\n  dht.begin();\n  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) { Serial.println(F(\"OLED missing\")); for (;;) {} }\n}\n\nvoid loop() {\n  delay(2000);\n  float t = dht.readTemperature(), h = dht.readHumidity();\n  // TODO: clearDisplay(), setTextSize(2), print temperature & humidity, then push buffer with display()\n}\n",
      "solutionCode": "#include <Wire.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n#include <DHT.h>\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\nDHT dht(2, DHT22);\n\nvoid setup() {\n  Serial.begin(9600);\n  dht.begin();\n  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) { Serial.println(F(\"OLED missing\")); for (;;) {} }\n}\n\nvoid loop() {\n  delay(2000);\n  float t = dht.readTemperature(), h = dht.readHumidity();\n  display.clearDisplay();\n  display.setTextSize(2); display.setTextColor(SSD1306_WHITE); display.setCursor(0, 0);\n  display.print(t, 1); display.println(F(\" C\"));\n  display.print(h, 1); display.println(F(\" %\"));\n  display.display();\n}\n",
      "faultCode": "#include <Wire.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n#include <DHT.h>\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\nDHT dht(2, DHT22);\n\nvoid setup() {\n  Serial.begin(9600);\n  dht.begin();\n  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) { Serial.println(F(\"OLED missing\")); for (;;) {} }\n}\n\nvoid loop() {\n  delay(2000);\n  float t = dht.readTemperature(), h = dht.readHumidity();\n  display.clearDisplay();\n  display.setTextSize(2); display.setTextColor(SSD1306_WHITE); display.setCursor(0, 0);\n  display.print(t, 1); display.println(F(\" C\"));\n  display.print(h, 1); display.println(F(\" %\"));\n}\n",
      "measure": {
        "probePoints": [
          "oled1:DATA",
          "oled1:CLK",
          "dht1:SDA"
        ],
        "expectedReadings": [
          {
            "metric": "oled_lit_pixels",
            "min": 40,
            "max": 8192
          }
        ],
        "prompt": "Verify the SSD1306 OLED renders live temperature and humidity updates from the DHT22 sliders."
      },
      "explain": {
        "prompt": "Why does omitting `display.display()` leave pixels empty even after `display.println(...)` executes?",
        "keyConcepts": [
          "drawing mutates RAM buffer only",
          "I2C push happens inside display.display()"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "oled1",
            "type": "wokwi-ssd1306",
            "top": 8,
            "left": 320,
            "attrs": {}
          },
          {
            "id": "dht1",
            "type": "wokwi-dht22",
            "top": 170,
            "left": 350,
            "attrs": {}
          }
        ],
        "connections": [
          [
            "dht1:VCC",
            "uno:5V",
            "red",
            []
          ],
          [
            "dht1:SDA",
            "uno:2",
            "green",
            []
          ],
          [
            "dht1:GND",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "oled1:VIN",
            "uno:5V",
            "red",
            []
          ],
          [
            "oled1:GND",
            "uno:GND.2",
            "black",
            []
          ],
          [
            "oled1:DATA",
            "uno:A4",
            "blue",
            []
          ],
          [
            "oled1:CLK",
            "uno:A5",
            "yellow",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Draw a filled rectangular humidity bar along the bottom (`display.fillRect(0, 52, map((int)h, 0, 100, 0, 128), 10, SSD1306_WHITE)`) before calling `display.display()`.",
        "acceptanceRules": [
          "Renders text + proportional humidity bar cleanly"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Look at what happens at the end of `loop()` right after printing temperature and humidity.",
        "Drawing commands write into a local 1024-byte memory buffer first and need an explicit push.",
        "Add `display.display();` at the end of `loop()`. Practice: add `display.fillRect(...)` bar along y = 52."
      ],
      "commonMistakes": [
        "Forgetting display.display()",
        "Omitting F() macro and running low on Uno SRAM"
      ],
      "leftPane": {
        "questionPrompt": "Connect DHT22 (D2) and SSD1306 OLED (0x3C on A4/A5) to build a live graphical weather station.",
        "terminalCards": [
          {
            "partType": "wokwi-ssd1306",
            "title": "SSD1306 OLED (VIN, GND, DATA, CLK)",
            "physicalRule": "VIN->5V, GND->GND, DATA->A4, CLK->A5 (address 0x3C). Must call display.display() to push 1024-byte RAM buffer.",
            "pins": [
              "VIN",
              "GND",
              "DATA",
              "CLK"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "OLED buffers 128×64 monochrome pixels in 1024 bytes of RAM; display.display() pushes to I2C.",
            "formula": "128 × 64 / 8 = 1024 bytes"
          },
          "calculate": {
            "prompt": "Framebuffer memory (bytes) for 128×64 monochrome OLED?",
            "expectedValue": 1024,
            "unit": "bytes",
            "tolerance": 0
          },
          "build": {
            "instructions": [
              "Wire DHT22 to D2 and OLED VIN/GND/DATA/CLK to 5V/GND.2/A4/A5.",
              "Print C & % text and call display.display()."
            ]
          },
          "measure": {
            "probePoints": [
              "oled1:DATA",
              "oled1:CLK"
            ],
            "expectedReadings": [
              {
                "metric": "oled_lit_pixels",
                "min": 40,
                "max": 8192
              }
            ]
          },
          "explain": {
            "prompt": "Why does omitting display.display() keep the screen blank?",
            "keyConcepts": [
              "RAM buffer never flushed over I2C"
            ]
          },
          "fixFault": {
            "faultDescription": "display.display() is missing at the end of loop(), so text stays trapped in RAM.",
            "expectedDiagnosis": "Add display.display(); after drawing."
          },
          "challenge": {
            "prompt": "Draw a horizontal humidity bar at the bottom of the OLED.",
            "acceptanceRules": [
              "fillRect proportional to humidity"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Look at what happens at the end of `loop()` right after printing temperature and humidity.",
          "Drawing commands write into a local 1024-byte memory buffer first and need an explicit push.",
          "Add `display.display();` at the end of `loop()`. Practice: add `display.fillRect(...)` bar along y = 52."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Missing display.display()"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-dht22",
            "wokwi-ssd1306"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "oled1",
                "type": "wokwi-ssd1306",
                "top": 8,
                "left": 320,
                "attrs": {}
              },
              {
                "id": "dht1",
                "type": "wokwi-dht22",
                "top": 170,
                "left": 350,
                "attrs": {}
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "dht1:VCC",
              "uno:5V",
              "red",
              []
            ],
            [
              "dht1:SDA",
              "uno:2",
              "green",
              []
            ],
            [
              "dht1:GND",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "oled1:VIN",
              "uno:5V",
              "red",
              []
            ],
            [
              "oled1:GND",
              "uno:GND.2",
              "black",
              []
            ],
            [
              "oled1:DATA",
              "uno:A4",
              "blue",
              []
            ],
            [
              "oled1:CLK",
              "uno:A5",
              "yellow",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "dht1:VCC",
              "to": "uno:5V",
              "color": "red",
              "fromPrompt": "Click DHT22 VCC",
              "toPrompt": "Click Uno 5V",
              "why": "Powers DHT22 sensor."
            },
            {
              "from": "dht1:SDA",
              "to": "uno:2",
              "color": "green",
              "fromPrompt": "Click DHT22 SDA",
              "toPrompt": "Click Uno D2",
              "why": "Connects DHT22 single-wire output to D2."
            },
            {
              "from": "dht1:GND",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click DHT22 GND",
              "toPrompt": "Click Uno GND.1",
              "why": "Grounds DHT22."
            },
            {
              "from": "oled1:VIN",
              "to": "uno:5V",
              "color": "red",
              "fromPrompt": "Click OLED VIN",
              "toPrompt": "Click Uno 5V",
              "why": "Powers SSD1306 OLED module."
            },
            {
              "from": "oled1:GND",
              "to": "uno:GND.2",
              "color": "black",
              "fromPrompt": "Click OLED GND",
              "toPrompt": "Click Uno GND.2",
              "why": "Grounds SSD1306 OLED."
            },
            {
              "from": "oled1:DATA",
              "to": "uno:A4",
              "color": "blue",
              "fromPrompt": "Click OLED DATA (SDA)",
              "toPrompt": "Click Uno A4",
              "why": "Connects I2C data line."
            },
            {
              "from": "oled1:CLK",
              "to": "uno:A5",
              "color": "yellow",
              "fromPrompt": "Click OLED CLK (SCL)",
              "toPrompt": "Click Uno A5",
              "why": "Connects I2C clock line."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "oled1",
                "type": "wokwi-ssd1306",
                "top": 8,
                "left": 320,
                "attrs": {}
              },
              {
                "id": "dht1",
                "type": "wokwi-dht22",
                "top": 170,
                "left": 350,
                "attrs": {}
              }
            ],
            "connections": [
              [
                "dht1:VCC",
                "uno:5V",
                "red",
                []
              ],
              [
                "dht1:SDA",
                "uno:2",
                "green",
                []
              ],
              [
                "dht1:GND",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "oled1:VIN",
                "uno:5V",
                "red",
                []
              ],
              [
                "oled1:GND",
                "uno:GND.2",
                "black",
                []
              ],
              [
                "oled1:DATA",
                "uno:A4",
                "blue",
                []
              ],
              [
                "oled1:CLK",
                "uno:A5",
                "yellow",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "#include <Wire.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n#include <DHT.h>\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\nDHT dht(2, DHT22);\n\nvoid setup() {\n  Serial.begin(9600);\n  dht.begin();\n  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) { Serial.println(F(\"OLED missing\")); for (;;) {} }\n}\n\nvoid loop() {\n  delay(2000);\n  float t = dht.readTemperature(), h = dht.readHumidity();\n  // TODO: clearDisplay(), setTextSize(2), print temperature & humidity, then push buffer with display()\n}\n",
              "solutionCode": "#include <Wire.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n#include <DHT.h>\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\nDHT dht(2, DHT22);\n\nvoid setup() {\n  Serial.begin(9600);\n  dht.begin();\n  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) { Serial.println(F(\"OLED missing\")); for (;;) {} }\n}\n\nvoid loop() {\n  delay(2000);\n  float t = dht.readTemperature(), h = dht.readHumidity();\n  display.clearDisplay();\n  display.setTextSize(2); display.setTextColor(SSD1306_WHITE); display.setCursor(0, 0);\n  display.print(t, 1); display.println(F(\" C\"));\n  display.print(h, 1); display.println(F(\" %\"));\n  display.display();\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "2",
            "state": "INPUT"
          },
          {
            "partId": "uno",
            "pin": "A4",
            "state": "I2C"
          },
          {
            "partId": "uno",
            "pin": "A5",
            "state": "I2C"
          }
        ]
      }
    },
    {
      "id": "m6-l1-intruder-alarm",
      "wave": 2,
      "module": 6,
      "order": 1,
      "title": "PIR Motion Sensor Intruder Alarm",
      "level": "intermediate",
      "estimatedMinutes": 20,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Interface an active-HIGH Passive Infrared (PIR) sensor `OUT` pin (`D2`) safely as an `INPUT`.",
        "Never tie an active sensor output to a microcontroller `OUTPUT` pin (prevents driver conflict).",
        "Drive a warning LED (D8 + 220 Ω) and 1200 Hz alarm buzzer (D9) during motion events."
      ],
      "prerequisites": [
        "m5-l3-oled-weather"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "pir1",
          "type": "wokwi-pir-motion-sensor",
          "label": "PIR Motion Sensor"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "220Ω Resistor",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "Alarm Red LED",
          "attrs": {
            "color": "red"
          }
        },
        {
          "id": "bz1",
          "type": "wokwi-buzzer",
          "label": "Alarm Siren Buzzer"
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "pir1",
            "type": "wokwi-pir-motion-sensor",
            "top": 20,
            "left": 300,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 150,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 135,
            "left": 415,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "bz1",
            "type": "wokwi-buzzer",
            "top": 185,
            "left": 420,
            "attrs": {}
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "A PIR module monitors sudden changes in infrared heat. Whenever movement triggers it, `OUT` switches HIGH (5 V) for 3 seconds, then returns LOW. Because the sensor module itself drives `OUT`, Arduino pin D2 MUST be set as `INPUT` — setting `pinMode(2, OUTPUT)` shorts the Uno driver against the sensor.",
        "formula": "Beeps = trigger_duration_s × beeps_per_second = 3 × 2 = 6 beeps",
        "terms": [
          {
            "term": "Active-HIGH Sensor Output",
            "definition": "Sensor pushes HIGH voltage when triggered; host pin reads as INPUT."
          },
          {
            "term": "Driver Contention",
            "definition": "Connecting two outputs together causes shorts and missed readings."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "Why must Arduino pin D2 connected to PIR `OUT` be configured with `pinMode(2, INPUT)` rather than `OUTPUT`?",
        "choices": [
          "Sensors drive signals into the microcontroller, so D2 must listen as an input",
          "`OUTPUT` turns off the LED on D8 automatically",
          "PIR `OUT` only sends analog voltage"
        ],
        "correctIndex": 0,
        "explanation": "If D2 is set to `OUTPUT`, it overrides or fights the PIR output driver instead of reading motion."
      },
      "calculate": {
        "question": "If the PIR holds OUT high for 3 seconds and the alarm beeps twice per second (250 ms ON + 250 ms OFF), how many beeps sound?",
        "answer": 6,
        "unit": "beeps",
        "tolerance": 0,
        "working": "3 seconds × 2 beeps/second = 6 beeps (one beep cycle every 500 ms)."
      },
      "wiringSteps": [
        {
          "from": "pir1:VCC",
          "to": "uno:5V",
          "color": "red",
          "fromPrompt": "Click PIR VCC",
          "toPrompt": "Click Uno 5V",
          "why": "Powers the PIR sensor module."
        },
        {
          "from": "pir1:OUT",
          "to": "uno:2",
          "color": "blue",
          "fromPrompt": "Click PIR OUT",
          "toPrompt": "Click Uno D2",
          "why": "Reads active-HIGH 3 s motion trigger on D2."
        },
        {
          "from": "pir1:GND",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click PIR GND",
          "toPrompt": "Click Uno GND.1",
          "why": "Grounds PIR module."
        },
        {
          "from": "uno:8",
          "to": "r1:1",
          "color": "green",
          "fromPrompt": "Click Uno D8",
          "toPrompt": "Click r1:1",
          "why": "Drives alarm LED indicator."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "green",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click LED Anode (+)",
          "why": "Limits current for alarm LED."
        },
        {
          "from": "led1:C",
          "to": "uno:GND.2",
          "color": "black",
          "fromPrompt": "Click LED Cathode (−)",
          "toPrompt": "Click Uno GND.2",
          "why": "Returns LED to GND."
        },
        {
          "from": "uno:9",
          "to": "bz1:1",
          "color": "orange",
          "fromPrompt": "Click Uno D9",
          "toPrompt": "Click Buzzer pin 1",
          "why": "Drives 1200 Hz alarm tone."
        },
        {
          "from": "bz1:2",
          "to": "uno:GND.2",
          "color": "black",
          "fromPrompt": "Click Buzzer pin 2",
          "toPrompt": "Click Uno GND.2",
          "why": "Completes buzzer ground path."
        }
      ],
      "starterCode": "void setup() {\n  // TODO: configure D2 as INPUT and D8 as OUTPUT\n}\n\nvoid loop() {\n  // TODO: while D2 reads HIGH, flash D8 and sound tone(9, 1200) for 250ms on / 250ms off\n}\n",
      "solutionCode": "void setup() {\n  pinMode(2, INPUT);\n  pinMode(8, OUTPUT);\n}\n\nvoid loop() {\n  if (digitalRead(2) == HIGH) {\n    digitalWrite(8, HIGH); tone(9, 1200); delay(250);\n    digitalWrite(8, LOW); noTone(9); delay(250);\n  }\n}\n",
      "faultCode": "void setup() {\n  pinMode(2, OUTPUT);\n  pinMode(8, OUTPUT);\n}\n\nvoid loop() {\n  if (digitalRead(2) == HIGH) {\n    digitalWrite(8, HIGH); tone(9, 1200); delay(250);\n    digitalWrite(8, LOW); noTone(9); delay(250);\n  }\n}\n",
      "measure": {
        "probePoints": [
          "pir1:OUT",
          "uno:8",
          "uno:9"
        ],
        "expectedReadings": [
          {
            "metric": "trigger_hold_s",
            "min": 2.9,
            "max": 3.1
          }
        ],
        "prompt": "Click Trigger motion on the canvas: alarm flashes and beeps 6 times over 3 s, then returns silent."
      },
      "explain": {
        "prompt": "Why does configuring D2 as `OUTPUT` disable the PIR alarm even when motion triggers?",
        "keyConcepts": [
          "D2 defaults LOW as OUTPUT and shorts against PIR",
          "inputs read external drivers"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "pir1",
            "type": "wokwi-pir-motion-sensor",
            "top": 20,
            "left": 300,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 150,
            "left": 300,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 135,
            "left": 415,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "bz1",
            "type": "wokwi-buzzer",
            "top": 185,
            "left": 420,
            "attrs": {}
          }
        ],
        "connections": [
          [
            "pir1:VCC",
            "uno:5V",
            "red",
            []
          ],
          [
            "pir1:OUT",
            "uno:2",
            "blue",
            []
          ],
          [
            "pir1:GND",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "uno:8",
            "r1:1",
            "green",
            []
          ],
          [
            "r1:2",
            "led1:A",
            "green",
            []
          ],
          [
            "led1:C",
            "uno:GND.2",
            "black",
            []
          ],
          [
            "uno:9",
            "bz1:1",
            "orange",
            []
          ],
          [
            "bz1:2",
            "uno:GND.2",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Add an arm/disarm pushbutton so the alarm sounds ONLY when the system is armed.",
        "acceptanceRules": [
          "Disarmed ignores PIR triggers; armed sounds alarm normally"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Check D2's mode inside `setup()`.",
        "Sensors drive voltages into microcontroller pins, so Arduino must configure D2 as an `INPUT`.",
        "Change `pinMode(2, OUTPUT)` back to `pinMode(2, INPUT)`. Practice: add a toggle button for armed state."
      ],
      "commonMistakes": [
        "Configuring sensor pin D2 as OUTPUT",
        "Forgetting buzzer noTone(9)"
      ],
      "leftPane": {
        "questionPrompt": "Build a PIR intruder alarm (OUT->D2, LED->D8, buzzer->D9) that flashes and beeps during 3 s motion triggers.",
        "terminalCards": [
          {
            "partType": "wokwi-pir-motion-sensor",
            "title": "PIR Motion Sensor",
            "physicalRule": "VCC->5V, OUT->D2 (INPUT!), GND->GND. Trigger holds OUT HIGH for 3 s.",
            "pins": [
              "VCC",
              "OUT",
              "GND"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "PIR drives OUT HIGH for 3 s on movement; D2 must be INPUT.",
            "formula": "3 s × 2 Hz = 6 beeps"
          },
          "calculate": {
            "prompt": "Total beeps during a 3 s trigger at 2 beeps/s?",
            "expectedValue": 6,
            "unit": "beeps",
            "tolerance": 0
          },
          "build": {
            "instructions": [
              "Wire PIR to 5V/D2/GND.1, LED to D8, buzzer to D9.",
              "Keep D2 as INPUT and flash/beep on HIGH."
            ]
          },
          "measure": {
            "probePoints": [
              "pir1:OUT",
              "uno:8"
            ],
            "expectedReadings": [
              {
                "metric": "trigger_hold_s",
                "min": 2.9,
                "max": 3.1
              }
            ]
          },
          "explain": {
            "prompt": "Why does setting D2 as OUTPUT break motion detection?",
            "keyConcepts": [
              "driver contention against sensor"
            ]
          },
          "fixFault": {
            "faultDescription": "setup() mistakenly configures pin D2 as OUTPUT instead of INPUT.",
            "expectedDiagnosis": "Change pinMode(2, OUTPUT) to pinMode(2, INPUT)."
          },
          "challenge": {
            "prompt": "Add an arm/disarm button.",
            "acceptanceRules": [
              "Armed state gates alarm"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Check D2's mode inside `setup()`.",
          "Sensors drive voltages into microcontroller pins, so Arduino must configure D2 as an `INPUT`.",
          "Change `pinMode(2, OUTPUT)` back to `pinMode(2, INPUT)`. Practice: add a toggle button for armed state."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "D2 configured as OUTPUT"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-pir-motion-sensor",
            "wokwi-resistor",
            "wokwi-led",
            "wokwi-buzzer"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "pir1",
                "type": "wokwi-pir-motion-sensor",
                "top": 20,
                "left": 300,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 150,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 135,
                "left": 415,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "bz1",
                "type": "wokwi-buzzer",
                "top": 185,
                "left": 420,
                "attrs": {}
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "pir1:VCC",
              "uno:5V",
              "red",
              []
            ],
            [
              "pir1:OUT",
              "uno:2",
              "blue",
              []
            ],
            [
              "pir1:GND",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "uno:8",
              "r1:1",
              "green",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "green",
              []
            ],
            [
              "led1:C",
              "uno:GND.2",
              "black",
              []
            ],
            [
              "uno:9",
              "bz1:1",
              "orange",
              []
            ],
            [
              "bz1:2",
              "uno:GND.2",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "pir1:VCC",
              "to": "uno:5V",
              "color": "red",
              "fromPrompt": "Click PIR VCC",
              "toPrompt": "Click Uno 5V",
              "why": "Powers the PIR sensor module."
            },
            {
              "from": "pir1:OUT",
              "to": "uno:2",
              "color": "blue",
              "fromPrompt": "Click PIR OUT",
              "toPrompt": "Click Uno D2",
              "why": "Reads active-HIGH 3 s motion trigger on D2."
            },
            {
              "from": "pir1:GND",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click PIR GND",
              "toPrompt": "Click Uno GND.1",
              "why": "Grounds PIR module."
            },
            {
              "from": "uno:8",
              "to": "r1:1",
              "color": "green",
              "fromPrompt": "Click Uno D8",
              "toPrompt": "Click r1:1",
              "why": "Drives alarm LED indicator."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "green",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click LED Anode (+)",
              "why": "Limits current for alarm LED."
            },
            {
              "from": "led1:C",
              "to": "uno:GND.2",
              "color": "black",
              "fromPrompt": "Click LED Cathode (−)",
              "toPrompt": "Click Uno GND.2",
              "why": "Returns LED to GND."
            },
            {
              "from": "uno:9",
              "to": "bz1:1",
              "color": "orange",
              "fromPrompt": "Click Uno D9",
              "toPrompt": "Click Buzzer pin 1",
              "why": "Drives 1200 Hz alarm tone."
            },
            {
              "from": "bz1:2",
              "to": "uno:GND.2",
              "color": "black",
              "fromPrompt": "Click Buzzer pin 2",
              "toPrompt": "Click Uno GND.2",
              "why": "Completes buzzer ground path."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "pir1",
                "type": "wokwi-pir-motion-sensor",
                "top": 20,
                "left": 300,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 150,
                "left": 300,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 135,
                "left": 415,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "bz1",
                "type": "wokwi-buzzer",
                "top": 185,
                "left": 420,
                "attrs": {}
              }
            ],
            "connections": [
              [
                "pir1:VCC",
                "uno:5V",
                "red",
                []
              ],
              [
                "pir1:OUT",
                "uno:2",
                "blue",
                []
              ],
              [
                "pir1:GND",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "uno:8",
                "r1:1",
                "green",
                []
              ],
              [
                "r1:2",
                "led1:A",
                "green",
                []
              ],
              [
                "led1:C",
                "uno:GND.2",
                "black",
                []
              ],
              [
                "uno:9",
                "bz1:1",
                "orange",
                []
              ],
              [
                "bz1:2",
                "uno:GND.2",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "void setup() {\n  // TODO: configure D2 as INPUT and D8 as OUTPUT\n}\n\nvoid loop() {\n  // TODO: while D2 reads HIGH, flash D8 and sound tone(9, 1200) for 250ms on / 250ms off\n}\n",
              "solutionCode": "void setup() {\n  pinMode(2, INPUT);\n  pinMode(8, OUTPUT);\n}\n\nvoid loop() {\n  if (digitalRead(2) == HIGH) {\n    digitalWrite(8, HIGH); tone(9, 1200); delay(250);\n    digitalWrite(8, LOW); noTone(9); delay(250);\n  }\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "2",
            "state": "INPUT"
          },
          {
            "partId": "uno",
            "pin": "8",
            "state": "OUTPUT"
          },
          {
            "partId": "uno",
            "pin": "9",
            "state": "OUTPUT"
          }
        ]
      }
    },
    {
      "id": "m6-l2-keypad-door-lock",
      "wave": 2,
      "module": 6,
      "order": 2,
      "title": "Matrix Keypad Door Lock",
      "level": "intermediate",
      "estimatedMinutes": 25,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Scan 12 keys using just 7 GPIO pins (`R1–R4` on `D9..D6` and `C1–C3` on `D5..D3`) via `Keypad.h`.",
        "Unlock a servo bolt (`D10`) to `90°` for `3 s` only when `1234#` is entered; clear buffer on `*`.",
        "Diagnose row/column matrix scanning mismatches quickly."
      ],
      "prerequisites": [
        "m6-l1-intruder-alarm"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "pad1",
          "type": "wokwi-membrane-keypad",
          "label": "4×3 Matrix Keypad",
          "attrs": {
            "columns": "3",
            "connector": "true"
          }
        },
        {
          "id": "servo1",
          "type": "wokwi-servo",
          "label": "Lock Bolt Servo"
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "pad1",
            "type": "wokwi-membrane-keypad",
            "top": 12,
            "left": 300,
            "attrs": {
              "columns": "3",
              "connector": "true"
            }
          },
          {
            "id": "servo1",
            "type": "wokwi-servo",
            "top": 230,
            "left": 360,
            "attrs": {}
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "A 4×3 keypad arranges 12 switches at row-column intersections (`7` wires total instead of `12`). `Keypad.h` pulls each row LOW one at a time while checking `INPUT_PULLUP` columns to see which crossing is closed. Correct entry `1234#` rotates servo `D10` to `90°` for 3 seconds.",
        "formula": "4-digit PIN combinations = 10^4 = 10,000 codes",
        "terms": [
          {
            "term": "Row/Column scanning",
            "definition": "Strobing rows LOW sequentially and sensing pulled-low columns to locate keys."
          },
          {
            "term": "Clear key (*)",
            "definition": "Resets typed entry buffer immediately."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "How many pins does a 4×3 matrix keypad need compared to wiring 12 separate pushbuttons?",
        "choices": [
          "7 pins (4 rows + 3 columns)",
          "12 pins plus 1 GND",
          "2 I2C pins only"
        ],
        "correctIndex": 0,
        "explanation": "Arranging switches in a 4-by-3 grid reduces GPIO count from 12 down to 4 + 3 = 7 pins."
      },
      "calculate": {
        "question": "How many possible numeric 4-digit passcodes (0000 to 9999) exist?",
        "answer": 10000,
        "unit": "codes",
        "tolerance": 0,
        "working": "10 digits × 10 × 10 × 10 = 10^4 = 10,000 distinct 4-digit codes."
      },
      "wiringSteps": [
        {
          "from": "pad1:R1",
          "to": "uno:9",
          "color": "orange",
          "fromPrompt": "Click Keypad R1",
          "toPrompt": "Click Uno D9",
          "why": "Row 1 scan pin (keys 1, 2, 3)."
        },
        {
          "from": "pad1:R2",
          "to": "uno:8",
          "color": "yellow",
          "fromPrompt": "Click Keypad R2",
          "toPrompt": "Click Uno D8",
          "why": "Row 2 scan pin (keys 4, 5, 6)."
        },
        {
          "from": "pad1:R3",
          "to": "uno:7",
          "color": "green",
          "fromPrompt": "Click Keypad R3",
          "toPrompt": "Click Uno D7",
          "why": "Row 3 scan pin (keys 7, 8, 9)."
        },
        {
          "from": "pad1:R4",
          "to": "uno:6",
          "color": "blue",
          "fromPrompt": "Click Keypad R4",
          "toPrompt": "Click Uno D6",
          "why": "Row 4 scan pin (keys *, 0, #)."
        },
        {
          "from": "pad1:C1",
          "to": "uno:5",
          "color": "orange",
          "fromPrompt": "Click Keypad C1",
          "toPrompt": "Click Uno D5",
          "why": "Column 1 input."
        },
        {
          "from": "pad1:C2",
          "to": "uno:4",
          "color": "green",
          "fromPrompt": "Click Keypad C2",
          "toPrompt": "Click Uno D4",
          "why": "Column 2 input."
        },
        {
          "from": "pad1:C3",
          "to": "uno:3",
          "color": "blue",
          "fromPrompt": "Click Keypad C3",
          "toPrompt": "Click Uno D3",
          "why": "Column 3 input."
        },
        {
          "from": "servo1:PWM",
          "to": "uno:10",
          "color": "orange",
          "fromPrompt": "Click Servo PWM",
          "toPrompt": "Click Uno D10",
          "why": "Commands door bolt angle (0° locked / 90° open)."
        },
        {
          "from": "servo1:V+",
          "to": "uno:5V",
          "color": "red",
          "fromPrompt": "Click Servo V+",
          "toPrompt": "Click Uno 5V",
          "why": "Powers door lock servo."
        },
        {
          "from": "servo1:GND",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click Servo GND",
          "toPrompt": "Click Uno GND.1",
          "why": "Completes servo ground path."
        }
      ],
      "starterCode": "#include <Keypad.h>\n#include <Servo.h>\nchar keys[4][3] = {{'1','2','3'},{'4','5','6'},{'7','8','9'},{'*','0','#'}};\nbyte rows[4] = {9, 8, 7, 6}, cols[3] = {5, 4, 3};\nKeypad pad = Keypad(makeKeymap(keys), rows, cols, 4, 3);\nServo door;\nString entry;\n\nvoid setup() { door.attach(10); door.write(0); }\n\nvoid loop() {\n  // TODO: read pad.getKey(), clear on '*', unlock (90 deg for 3000 ms then 0 deg) on '#' if entry == \"1234\", else append\n}\n",
      "solutionCode": "#include <Keypad.h>\n#include <Servo.h>\nchar keys[4][3] = {{'1','2','3'},{'4','5','6'},{'7','8','9'},{'*','0','#'}};\nbyte rows[4] = {9, 8, 7, 6}, cols[3] = {5, 4, 3};\nKeypad pad = Keypad(makeKeymap(keys), rows, cols, 4, 3);\nServo door;\nString entry;\n\nvoid setup() { door.attach(10); door.write(0); }\n\nvoid loop() {\n  char k = pad.getKey();\n  if (!k) return;\n  if (k == '*') entry = \"\";\n  else if (k == '#') {\n    if (entry == \"1234\") { door.write(90); delay(3000); door.write(0); }\n    entry = \"\";\n  } else if (entry.length() < 8) entry += k;\n}\n",
      "measure": {
        "probePoints": [
          "servo1:PWM",
          "pad1:R1",
          "uno:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "unlocked_angle_deg",
            "min": 85,
            "max": 95
          }
        ],
        "prompt": "Click keys 1-2-3-4-# on the keypad to unlock the servo to 90° for 3 seconds; test * to clear."
      },
      "explain": {
        "prompt": "Why does swapping row wires R1 and R2 scramble key readings for rows 1 and 2?",
        "keyConcepts": [
          "each key is a row-column crossing",
          "firmware maps D9->row0 and D8->row1"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "pad1",
            "type": "wokwi-membrane-keypad",
            "top": 12,
            "left": 300,
            "attrs": {
              "columns": "3",
              "connector": "true"
            }
          },
          {
            "id": "servo1",
            "type": "wokwi-servo",
            "top": 230,
            "left": 360,
            "attrs": {}
          }
        ],
        "connections": [
          [
            "pad1:R1",
            "uno:8",
            "orange",
            []
          ],
          [
            "pad1:R2",
            "uno:9",
            "yellow",
            []
          ],
          [
            "pad1:R3",
            "uno:7",
            "green",
            []
          ],
          [
            "pad1:R4",
            "uno:6",
            "blue",
            []
          ],
          [
            "pad1:C1",
            "uno:5",
            "orange",
            []
          ],
          [
            "pad1:C2",
            "uno:4",
            "green",
            []
          ],
          [
            "pad1:C3",
            "uno:3",
            "blue",
            []
          ],
          [
            "servo1:PWM",
            "uno:10",
            "orange",
            []
          ],
          [
            "servo1:V+",
            "uno:5V",
            "red",
            []
          ],
          [
            "servo1:GND",
            "uno:GND.1",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Track wrong `#` submissions and lock out keypad entry for 10 s (`delay(10000)` or non-blocking lock) after 3 consecutive incorrect tries.",
        "acceptanceRules": [
          "Ignores keys for 10 s after 3 bad passcode attempts"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Print every `pad.getKey()` character over Serial to see which row/column crossed.",
        "A pressed key simply shorts one row wire to one column wire; swapping two row wires exchanges their rows.",
        "Swap wires back so `pad1:R1 -> uno:9` and `pad1:R2 -> uno:8`. Practice: count `badTries` and lock for 10 s on `badTries >= 3`."
      ],
      "commonMistakes": [
        "Swapping R1/R2 wires",
        "Forgetting columns=\"3\" vs 4x4 layout"
      ],
      "leftPane": {
        "questionPrompt": "Wire a 4×3 keypad (D9–D3) and servo (D10) so code 1234# opens the door bolt to 90° for 3 s.",
        "terminalCards": [
          {
            "partType": "wokwi-membrane-keypad",
            "title": "4×3 Matrix Keypad",
            "physicalRule": "R1–R4 -> D9..D6, C1–C3 -> D5..D3. Pressing joins one row to one column.",
            "pins": [
              "R1",
              "R2",
              "R3",
              "R4",
              "C1",
              "C2",
              "C3"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "Matrix scanning uses 4+3=7 wires for 12 keys.",
            "formula": "10^4 = 10,000 4-digit codes"
          },
          "calculate": {
            "prompt": "Total 4-digit decimal PIN codes?",
            "expectedValue": 10000,
            "unit": "codes",
            "tolerance": 0
          },
          "build": {
            "instructions": [
              "Wire R1–R4 -> D9..D6, C1–C3 -> D5..D3, servo -> D10/5V/GND.",
              "Unlock to 90 deg on 1234#."
            ]
          },
          "measure": {
            "probePoints": [
              "servo1:PWM",
              "pad1:R1"
            ],
            "expectedReadings": [
              {
                "metric": "unlocked_angle_deg",
                "min": 85,
                "max": 95
              }
            ]
          },
          "explain": {
            "prompt": "Why does swapping two row wires corrupt readings?",
            "keyConcepts": [
              "row-column crossing table shifts"
            ]
          },
          "fixFault": {
            "faultDescription": "Row wires R1 and R2 are swapped (R1->D8, R2->D9), misreading keys 123 as 456.",
            "expectedDiagnosis": "Restore pad1:R1->D9 and pad1:R2->D8."
          },
          "challenge": {
            "prompt": "Add a 10 s lockout after 3 wrong PIN entries.",
            "acceptanceRules": [
              "Lockout counter at 3 failures"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Print every `pad.getKey()` character over Serial to see which row/column crossed.",
          "A pressed key simply shorts one row wire to one column wire; swapping two row wires exchanges their rows.",
          "Swap wires back so `pad1:R1 -> uno:9` and `pad1:R2 -> uno:8`. Practice: count `badTries` and lock for 10 s on `badTries >= 3`."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Row wires swapped"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-membrane-keypad",
            "wokwi-servo"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "pad1",
                "type": "wokwi-membrane-keypad",
                "top": 12,
                "left": 300,
                "attrs": {
                  "columns": "3",
                  "connector": "true"
                }
              },
              {
                "id": "servo1",
                "type": "wokwi-servo",
                "top": 230,
                "left": 360,
                "attrs": {}
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "pad1:R1",
              "uno:9",
              "orange",
              []
            ],
            [
              "pad1:R2",
              "uno:8",
              "yellow",
              []
            ],
            [
              "pad1:R3",
              "uno:7",
              "green",
              []
            ],
            [
              "pad1:R4",
              "uno:6",
              "blue",
              []
            ],
            [
              "pad1:C1",
              "uno:5",
              "orange",
              []
            ],
            [
              "pad1:C2",
              "uno:4",
              "green",
              []
            ],
            [
              "pad1:C3",
              "uno:3",
              "blue",
              []
            ],
            [
              "servo1:PWM",
              "uno:10",
              "orange",
              []
            ],
            [
              "servo1:V+",
              "uno:5V",
              "red",
              []
            ],
            [
              "servo1:GND",
              "uno:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "pad1:R1",
              "to": "uno:9",
              "color": "orange",
              "fromPrompt": "Click Keypad R1",
              "toPrompt": "Click Uno D9",
              "why": "Row 1 scan pin (keys 1, 2, 3)."
            },
            {
              "from": "pad1:R2",
              "to": "uno:8",
              "color": "yellow",
              "fromPrompt": "Click Keypad R2",
              "toPrompt": "Click Uno D8",
              "why": "Row 2 scan pin (keys 4, 5, 6)."
            },
            {
              "from": "pad1:R3",
              "to": "uno:7",
              "color": "green",
              "fromPrompt": "Click Keypad R3",
              "toPrompt": "Click Uno D7",
              "why": "Row 3 scan pin (keys 7, 8, 9)."
            },
            {
              "from": "pad1:R4",
              "to": "uno:6",
              "color": "blue",
              "fromPrompt": "Click Keypad R4",
              "toPrompt": "Click Uno D6",
              "why": "Row 4 scan pin (keys *, 0, #)."
            },
            {
              "from": "pad1:C1",
              "to": "uno:5",
              "color": "orange",
              "fromPrompt": "Click Keypad C1",
              "toPrompt": "Click Uno D5",
              "why": "Column 1 input."
            },
            {
              "from": "pad1:C2",
              "to": "uno:4",
              "color": "green",
              "fromPrompt": "Click Keypad C2",
              "toPrompt": "Click Uno D4",
              "why": "Column 2 input."
            },
            {
              "from": "pad1:C3",
              "to": "uno:3",
              "color": "blue",
              "fromPrompt": "Click Keypad C3",
              "toPrompt": "Click Uno D3",
              "why": "Column 3 input."
            },
            {
              "from": "servo1:PWM",
              "to": "uno:10",
              "color": "orange",
              "fromPrompt": "Click Servo PWM",
              "toPrompt": "Click Uno D10",
              "why": "Commands door bolt angle (0° locked / 90° open)."
            },
            {
              "from": "servo1:V+",
              "to": "uno:5V",
              "color": "red",
              "fromPrompt": "Click Servo V+",
              "toPrompt": "Click Uno 5V",
              "why": "Powers door lock servo."
            },
            {
              "from": "servo1:GND",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click Servo GND",
              "toPrompt": "Click Uno GND.1",
              "why": "Completes servo ground path."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "pad1",
                "type": "wokwi-membrane-keypad",
                "top": 12,
                "left": 300,
                "attrs": {
                  "columns": "3",
                  "connector": "true"
                }
              },
              {
                "id": "servo1",
                "type": "wokwi-servo",
                "top": 230,
                "left": 360,
                "attrs": {}
              }
            ],
            "connections": [
              [
                "pad1:R1",
                "uno:8",
                "orange",
                []
              ],
              [
                "pad1:R2",
                "uno:9",
                "yellow",
                []
              ],
              [
                "pad1:R3",
                "uno:7",
                "green",
                []
              ],
              [
                "pad1:R4",
                "uno:6",
                "blue",
                []
              ],
              [
                "pad1:C1",
                "uno:5",
                "orange",
                []
              ],
              [
                "pad1:C2",
                "uno:4",
                "green",
                []
              ],
              [
                "pad1:C3",
                "uno:3",
                "blue",
                []
              ],
              [
                "servo1:PWM",
                "uno:10",
                "orange",
                []
              ],
              [
                "servo1:V+",
                "uno:5V",
                "red",
                []
              ],
              [
                "servo1:GND",
                "uno:GND.1",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "#include <Keypad.h>\n#include <Servo.h>\nchar keys[4][3] = {{'1','2','3'},{'4','5','6'},{'7','8','9'},{'*','0','#'}};\nbyte rows[4] = {9, 8, 7, 6}, cols[3] = {5, 4, 3};\nKeypad pad = Keypad(makeKeymap(keys), rows, cols, 4, 3);\nServo door;\nString entry;\n\nvoid setup() { door.attach(10); door.write(0); }\n\nvoid loop() {\n  // TODO: read pad.getKey(), clear on '*', unlock (90 deg for 3000 ms then 0 deg) on '#' if entry == \"1234\", else append\n}\n",
              "solutionCode": "#include <Keypad.h>\n#include <Servo.h>\nchar keys[4][3] = {{'1','2','3'},{'4','5','6'},{'7','8','9'},{'*','0','#'}};\nbyte rows[4] = {9, 8, 7, 6}, cols[3] = {5, 4, 3};\nKeypad pad = Keypad(makeKeymap(keys), rows, cols, 4, 3);\nServo door;\nString entry;\n\nvoid setup() { door.attach(10); door.write(0); }\n\nvoid loop() {\n  char k = pad.getKey();\n  if (!k) return;\n  if (k == '*') entry = \"\";\n  else if (k == '#') {\n    if (entry == \"1234\") { door.write(90); delay(3000); door.write(0); }\n    entry = \"\";\n  } else if (entry.length() < 8) entry += k;\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "9",
            "state": "OUTPUT"
          },
          {
            "partId": "uno",
            "pin": "3",
            "state": "INPUT_PULLUP"
          },
          {
            "partId": "uno",
            "pin": "10",
            "state": "OUTPUT"
          }
        ]
      }
    },
    {
      "id": "m6-l3-gas-alarm-relay",
      "wave": 2,
      "module": 6,
      "order": 3,
      "title": "Gas Alarm & Relay Isolation",
      "level": "intermediate",
      "estimatedMinutes": 25,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Use an electromechanical relay (`COM`, `NO`, `NC`) controlled by low-power GPIO (`D7`) to switch an isolated indicator load safely (no mains AC wiring in this educational lab; never deploy hobby kits as life-safety alarms).",
        "Apply hysteresis on gas sensor `AOUT` (`A0`): trigger alarm above `400`, clear below `350`.",
        "Distinguish Normally Open (`NO`, closed when energized) from Normally Closed (`NC`, closed when idle)."
      ],
      "prerequisites": [
        "m6-l2-keypad-door-lock"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "gas1",
          "type": "wokwi-gas-sensor",
          "label": "Gas Sensor (AOUT)"
        },
        {
          "id": "relay1",
          "type": "wokwi-relay-module",
          "label": "5V Relay Module"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "220Ω Resistor",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "Warning Beacon LED",
          "attrs": {
            "color": "red"
          }
        },
        {
          "id": "bz1",
          "type": "wokwi-buzzer",
          "label": "Alarm Buzzer"
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "gas1",
            "type": "wokwi-gas-sensor",
            "top": 12,
            "left": 310,
            "attrs": {}
          },
          {
            "id": "relay1",
            "type": "wokwi-relay-module",
            "top": 135,
            "left": 300,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 160,
            "left": 480,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 140,
            "left": 580,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "bz1",
            "type": "wokwi-buzzer",
            "top": 245,
            "left": 480,
            "attrs": {}
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "A relay uses a tiny coil switched by Arduino D7 (`IN`) to move an electrically isolated mechanical switch between Common (`COM`), Normally Open (`NO`), and Normally Closed (`NC`). Wire alarm loads to `NO` so they stay OFF when safe. Safety notice: this course uses 5 V only — never wire mains AC or rely on DIY builds for real gas safety.",
        "formula": "I_led = (5.0 - 2.0) / 220 = 13.6 mA",
        "terms": [
          {
            "term": "COM / NO / NC",
            "definition": "NO connects to COM only when coil is energized; NC connects when coil is OFF."
          },
          {
            "term": "Isolation & safety",
            "definition": "Relays keep control logic separated from heavier loads; stay strictly at 5 V DC here."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "Why does wiring the warning LED to relay terminal `NC` instead of `NO` make the LED light up while the room air is clean?",
        "choices": [
          "`NC` (Normally Closed) connects to `COM` whenever the relay coil is unpowered",
          "`NC` reverses the gas sensor AOUT voltage",
          "`NC` automatically triggers the buzzer too"
        ],
        "correctIndex": 0,
        "explanation": "Normally Closed rests connected when `IN` is LOW and opens when energized — the exact opposite of an active alarm beacon."
      },
      "calculate": {
        "question": "Calculate the current (in mA) through the red warning LED (Vf = 2.0 V) and 220 Ω resistor when the 5 V NO relay contact closes.",
        "answer": 13.6,
        "unit": "mA",
        "tolerance": 0.68,
        "working": "I = (5.0 V - 2.0 V) / 220 Ω = 3.0 / 220 = 13.6 mA."
      },
      "wiringSteps": [
        {
          "from": "gas1:VCC",
          "to": "uno:5V",
          "color": "red",
          "fromPrompt": "Click Gas VCC",
          "toPrompt": "Click Uno 5V",
          "why": "Powers gas sensor heater and bridge."
        },
        {
          "from": "gas1:GND",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click Gas GND",
          "toPrompt": "Click Uno GND.1",
          "why": "Grounds gas sensor."
        },
        {
          "from": "gas1:AOUT",
          "to": "uno:A0",
          "color": "blue",
          "fromPrompt": "Click Gas AOUT",
          "toPrompt": "Click Uno A0",
          "why": "Reads gas concentration voltage on A0."
        },
        {
          "from": "relay1:VCC",
          "to": "uno:5V",
          "color": "red",
          "fromPrompt": "Click Relay VCC",
          "toPrompt": "Click Uno 5V",
          "why": "Powers 5 V relay coil driver."
        },
        {
          "from": "relay1:GND",
          "to": "uno:GND.2",
          "color": "black",
          "fromPrompt": "Click Relay GND",
          "toPrompt": "Click Uno GND.2",
          "why": "Returns relay coil ground."
        },
        {
          "from": "uno:7",
          "to": "relay1:IN",
          "color": "green",
          "fromPrompt": "Click Uno D7",
          "toPrompt": "Click Relay IN",
          "why": "Controls relay energize state."
        },
        {
          "from": "uno:5V",
          "to": "relay1:COM",
          "color": "red",
          "fromPrompt": "Click Uno 5V",
          "toPrompt": "Click Relay COM",
          "why": "Feeds 5 V into the isolated relay common switch."
        },
        {
          "from": "relay1:NO",
          "to": "r1:1",
          "color": "orange",
          "fromPrompt": "Click Relay NO (Normally Open)",
          "toPrompt": "Click r1:1",
          "why": "Closes switched 5 V power only during alarm."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "orange",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click LED Anode (+)",
          "why": "Limits warning LED current to 13.6 mA."
        },
        {
          "from": "led1:C",
          "to": "uno:GND.2",
          "color": "black",
          "fromPrompt": "Click LED Cathode (−)",
          "toPrompt": "Click Uno GND.2",
          "why": "Completes beacon return path."
        },
        {
          "from": "uno:8",
          "to": "bz1:1",
          "color": "orange",
          "fromPrompt": "Click Uno D8",
          "toPrompt": "Click Buzzer pin 1",
          "why": "Drives 2000 Hz alarm tone."
        },
        {
          "from": "bz1:2",
          "to": "uno:GND.2",
          "color": "black",
          "fromPrompt": "Click Buzzer pin 2",
          "toPrompt": "Click Uno GND.2",
          "why": "Completes buzzer ground path."
        }
      ],
      "starterCode": "bool alarm = false;\n\nvoid setup() {\n  pinMode(7, OUTPUT);\n}\n\nvoid loop() {\n  // TODO: read gas A0; alarm = true if > 400, false if < 350; write D7 and sound tone(8, 2000) while alarm is true\n}\n",
      "solutionCode": "bool alarm = false;\n\nvoid setup() {\n  pinMode(7, OUTPUT);\n}\n\nvoid loop() {\n  int gas = analogRead(A0);\n  if (gas > 400) alarm = true;\n  if (gas < 350) alarm = false;\n  digitalWrite(7, alarm);\n  if (alarm) tone(8, 2000); else noTone(8);\n}\n",
      "measure": {
        "probePoints": [
          "relay1:NO",
          "gas1:AOUT",
          "uno:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "indicator_mA",
            "min": 12.5,
            "max": 14.5
          }
        ],
        "prompt": "Raise Gas PPM above 400: relay clicks closed onto NO, beacon LED illuminates (13.6 mA), and buzzer sounds 2000 Hz."
      },
      "explain": {
        "prompt": "Why does moving the load wire from `NC` to `NO` make the warning light obey alarm conditions properly?",
        "keyConcepts": [
          "NO is open at rest and closes only when D7 energizes coil",
          "NC conducts when unpowered"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "gas1",
            "type": "wokwi-gas-sensor",
            "top": 12,
            "left": 310,
            "attrs": {}
          },
          {
            "id": "relay1",
            "type": "wokwi-relay-module",
            "top": 135,
            "left": 300,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 160,
            "left": 480,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 140,
            "left": 580,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "bz1",
            "type": "wokwi-buzzer",
            "top": 245,
            "left": 480,
            "attrs": {}
          }
        ],
        "connections": [
          [
            "gas1:VCC",
            "uno:5V",
            "red",
            []
          ],
          [
            "gas1:GND",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "gas1:AOUT",
            "uno:A0",
            "blue",
            []
          ],
          [
            "relay1:VCC",
            "uno:5V",
            "red",
            []
          ],
          [
            "relay1:GND",
            "uno:GND.2",
            "black",
            []
          ],
          [
            "uno:7",
            "relay1:IN",
            "green",
            []
          ],
          [
            "uno:5V",
            "relay1:COM",
            "red",
            []
          ],
          [
            "relay1:NC",
            "r1:1",
            "orange",
            []
          ],
          [
            "r1:2",
            "led1:A",
            "orange",
            []
          ],
          [
            "led1:C",
            "uno:GND.2",
            "black",
            []
          ],
          [
            "uno:8",
            "bz1:1",
            "orange",
            []
          ],
          [
            "bz1:2",
            "uno:GND.2",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Latch the alarm ON even if gas clears until a manual reset pushbutton is pressed.",
        "acceptanceRules": [
          "Once triggered, alarm stays active until reset input pulls LOW"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Inspect which relay contact terminal (`NO` vs `NC`) feeds resistor `r1:1`.",
        "`NO` (Normally Open) closes only when the relay coil is energized; `NC` is closed whenever idle.",
        "Move `r1:1` from `relay1:NC` over to `relay1:NO`. Practice: remove auto-clear `if (gas < 350)` and clear `alarm` only on reset button press."
      ],
      "commonMistakes": [
        "Wiring load to NC instead of NO",
        "Omitting hysteresis between trigger and clear thresholds"
      ],
      "leftPane": {
        "questionPrompt": "Monitor Gas AOUT (A0) with 400/350 hysteresis to drive a buzzer (D8) and 5 V relay-switched beacon on COM->NO (no mains AC).",
        "terminalCards": [
          {
            "partType": "wokwi-relay-module",
            "title": "5V Relay (COM / NO / NC)",
            "physicalRule": "IN (D7) energizes coil; NO closes to COM when energized, NC closes when idle. Keep voltages strictly 5 V DC.",
            "pins": [
              "VCC",
              "GND",
              "IN",
              "COM",
              "NO",
              "NC"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "Relays isolate loads; wire COM->NO so beacon turns ON only when triggered. Never use hobby setups for real safety or mains AC.",
            "formula": "(5 - 2) / 220 = 13.6 mA"
          },
          "calculate": {
            "prompt": "Current (mA) through beacon red LED and 220 Ω resistor when NO closes?",
            "expectedValue": 13.6,
            "unit": "mA",
            "tolerance": 0.68
          },
          "build": {
            "instructions": [
              "Wire gas->A0, relay IN->D7, COM->5V, NO->r1->led1->GND, buzzer->D8.",
              "Energize D7 & buzzer > 400, clear < 350."
            ]
          },
          "measure": {
            "probePoints": [
              "relay1:NO",
              "gas1:AOUT"
            ],
            "expectedReadings": [
              {
                "metric": "indicator_mA",
                "min": 12.5,
                "max": 14.5
              }
            ]
          },
          "explain": {
            "prompt": "Why does wiring to NC invert idle behaviour?",
            "keyConcepts": [
              "NC conducts when unenergized"
            ]
          },
          "fixFault": {
            "faultDescription": "Beacon wire sits on Normally Closed (NC) instead of Normally Open (NO), lighting when air is clean.",
            "expectedDiagnosis": "Move r1:1 from relay1:NC to relay1:NO."
          },
          "challenge": {
            "prompt": "Latch alarm until a reset button is pressed.",
            "acceptanceRules": [
              "Latched until reset"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Inspect which relay contact terminal (`NO` vs `NC`) feeds resistor `r1:1`.",
          "`NO` (Normally Open) closes only when the relay coil is energized; `NC` is closed whenever idle.",
          "Move `r1:1` from `relay1:NC` over to `relay1:NO`. Practice: remove auto-clear `if (gas < 350)` and clear `alarm` only on reset button press."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Load wired on NC instead of NO"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-gas-sensor",
            "wokwi-relay-module",
            "wokwi-resistor",
            "wokwi-led",
            "wokwi-buzzer"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "gas1",
                "type": "wokwi-gas-sensor",
                "top": 12,
                "left": 310,
                "attrs": {}
              },
              {
                "id": "relay1",
                "type": "wokwi-relay-module",
                "top": 135,
                "left": 300,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 160,
                "left": 480,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 140,
                "left": 580,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "bz1",
                "type": "wokwi-buzzer",
                "top": 245,
                "left": 480,
                "attrs": {}
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "gas1:VCC",
              "uno:5V",
              "red",
              []
            ],
            [
              "gas1:GND",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "gas1:AOUT",
              "uno:A0",
              "blue",
              []
            ],
            [
              "relay1:VCC",
              "uno:5V",
              "red",
              []
            ],
            [
              "relay1:GND",
              "uno:GND.2",
              "black",
              []
            ],
            [
              "uno:7",
              "relay1:IN",
              "green",
              []
            ],
            [
              "uno:5V",
              "relay1:COM",
              "red",
              []
            ],
            [
              "relay1:NO",
              "r1:1",
              "orange",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "orange",
              []
            ],
            [
              "led1:C",
              "uno:GND.2",
              "black",
              []
            ],
            [
              "uno:8",
              "bz1:1",
              "orange",
              []
            ],
            [
              "bz1:2",
              "uno:GND.2",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "gas1:VCC",
              "to": "uno:5V",
              "color": "red",
              "fromPrompt": "Click Gas VCC",
              "toPrompt": "Click Uno 5V",
              "why": "Powers gas sensor heater and bridge."
            },
            {
              "from": "gas1:GND",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click Gas GND",
              "toPrompt": "Click Uno GND.1",
              "why": "Grounds gas sensor."
            },
            {
              "from": "gas1:AOUT",
              "to": "uno:A0",
              "color": "blue",
              "fromPrompt": "Click Gas AOUT",
              "toPrompt": "Click Uno A0",
              "why": "Reads gas concentration voltage on A0."
            },
            {
              "from": "relay1:VCC",
              "to": "uno:5V",
              "color": "red",
              "fromPrompt": "Click Relay VCC",
              "toPrompt": "Click Uno 5V",
              "why": "Powers 5 V relay coil driver."
            },
            {
              "from": "relay1:GND",
              "to": "uno:GND.2",
              "color": "black",
              "fromPrompt": "Click Relay GND",
              "toPrompt": "Click Uno GND.2",
              "why": "Returns relay coil ground."
            },
            {
              "from": "uno:7",
              "to": "relay1:IN",
              "color": "green",
              "fromPrompt": "Click Uno D7",
              "toPrompt": "Click Relay IN",
              "why": "Controls relay energize state."
            },
            {
              "from": "uno:5V",
              "to": "relay1:COM",
              "color": "red",
              "fromPrompt": "Click Uno 5V",
              "toPrompt": "Click Relay COM",
              "why": "Feeds 5 V into the isolated relay common switch."
            },
            {
              "from": "relay1:NO",
              "to": "r1:1",
              "color": "orange",
              "fromPrompt": "Click Relay NO (Normally Open)",
              "toPrompt": "Click r1:1",
              "why": "Closes switched 5 V power only during alarm."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "orange",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click LED Anode (+)",
              "why": "Limits warning LED current to 13.6 mA."
            },
            {
              "from": "led1:C",
              "to": "uno:GND.2",
              "color": "black",
              "fromPrompt": "Click LED Cathode (−)",
              "toPrompt": "Click Uno GND.2",
              "why": "Completes beacon return path."
            },
            {
              "from": "uno:8",
              "to": "bz1:1",
              "color": "orange",
              "fromPrompt": "Click Uno D8",
              "toPrompt": "Click Buzzer pin 1",
              "why": "Drives 2000 Hz alarm tone."
            },
            {
              "from": "bz1:2",
              "to": "uno:GND.2",
              "color": "black",
              "fromPrompt": "Click Buzzer pin 2",
              "toPrompt": "Click Uno GND.2",
              "why": "Completes buzzer ground path."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "gas1",
                "type": "wokwi-gas-sensor",
                "top": 12,
                "left": 310,
                "attrs": {}
              },
              {
                "id": "relay1",
                "type": "wokwi-relay-module",
                "top": 135,
                "left": 300,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 160,
                "left": 480,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 140,
                "left": 580,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "bz1",
                "type": "wokwi-buzzer",
                "top": 245,
                "left": 480,
                "attrs": {}
              }
            ],
            "connections": [
              [
                "gas1:VCC",
                "uno:5V",
                "red",
                []
              ],
              [
                "gas1:GND",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "gas1:AOUT",
                "uno:A0",
                "blue",
                []
              ],
              [
                "relay1:VCC",
                "uno:5V",
                "red",
                []
              ],
              [
                "relay1:GND",
                "uno:GND.2",
                "black",
                []
              ],
              [
                "uno:7",
                "relay1:IN",
                "green",
                []
              ],
              [
                "uno:5V",
                "relay1:COM",
                "red",
                []
              ],
              [
                "relay1:NC",
                "r1:1",
                "orange",
                []
              ],
              [
                "r1:2",
                "led1:A",
                "orange",
                []
              ],
              [
                "led1:C",
                "uno:GND.2",
                "black",
                []
              ],
              [
                "uno:8",
                "bz1:1",
                "orange",
                []
              ],
              [
                "bz1:2",
                "uno:GND.2",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "bool alarm = false;\n\nvoid setup() {\n  pinMode(7, OUTPUT);\n}\n\nvoid loop() {\n  // TODO: read gas A0; alarm = true if > 400, false if < 350; write D7 and sound tone(8, 2000) while alarm is true\n}\n",
              "solutionCode": "bool alarm = false;\n\nvoid setup() {\n  pinMode(7, OUTPUT);\n}\n\nvoid loop() {\n  int gas = analogRead(A0);\n  if (gas > 400) alarm = true;\n  if (gas < 350) alarm = false;\n  digitalWrite(7, alarm);\n  if (alarm) tone(8, 2000); else noTone(8);\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "A0",
            "state": "ANALOG"
          },
          {
            "partId": "uno",
            "pin": "7",
            "state": "OUTPUT"
          },
          {
            "partId": "uno",
            "pin": "8",
            "state": "OUTPUT"
          }
        ]
      }
    },
    {
      "id": "m7-l1-port-registers",
      "wave": 2,
      "module": 7,
      "order": 1,
      "title": "Port Registers: DDRB, PORTB & PINB",
      "level": "advanced",
      "estimatedMinutes": 20,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "bare-metal-c",
        "arduino-cpp"
      ],
      "objectives": [
        "Control Uno D13 (ATmega328P PB5) directly via `DDRB`, `PORTB`, and `PINB` without `pinMode()` or `digitalWrite()`.",
        "Use non-destructive bitwise read-modify-write (`|=`, `^=`, `&= ~`) so sibling pins on Port B stay undisturbed."
      ],
      "prerequisites": [
        "m6-l3-gas-alarm-relay"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno (ATmega328P)"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "220 Ω Resistor",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "D13 LED (PB5)",
          "attrs": {
            "color": "red"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 40,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 100,
            "left": 350,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "Arduino's `digitalWrite()` executes dozens of lookup instructions (~3.5 µs). Writing directly to ATmega328P Port B memory registers switches D8–D13 (bits PB0–PB5) in 1–2 CPU cycles: `DDRB` sets pin direction (1 = output), `PORTB` sets output level, and writing a `1` bit to `PINB` toggles that output pin in hardware.",
        "formula": "PB5 bit mask = (1 << 5) = 0b00100000 = 32  |  Non-destructive toggle: PORTB ^= (1 << 5);",
        "terms": [
          {
            "term": "DDRB (Data Direction Register B)",
            "definition": "Bit = 1 configures the Port B pin as OUTPUT; Bit = 0 is INPUT."
          },
          {
            "term": "PORTB (Port B Output Register)",
            "definition": "Drives pins HIGH (1) or LOW (0) when configured as outputs."
          },
          {
            "term": "PINB (Port B Input / Toggle)",
            "definition": "Reads physical pin levels, and writing 1 to a bit toggles that PORTB output bit."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "Why does writing `PORTB = (1 << 5);` create a subtle bug if another LED is held HIGH on D12 (PB4)?",
        "choices": [
          "The `=` assignment overwrites bits 0–4 with zeros, turning D12 OFF",
          "Port B only supports one pin at a time in hardware",
          "`(1 << 5)` shifts into Port D instead of Port B"
        ],
        "correctIndex": 0,
        "explanation": "`PORTB = (1 << 5)` sets bit 5 and zeroes bits 0–4 and 6–7. Read-modify-write operators (`|=`, `^=`) preserve the other bits."
      },
      "calculate": {
        "question": "What decimal value does the bit-shift mask `(1 << 5)` equal for targeting PB5 (D13)?",
        "answer": 32,
        "unit": "",
        "tolerance": 0,
        "working": "2^5 = 32 (binary 00100000, hex 0x20)."
      },
      "wiringSteps": [
        {
          "from": "uno:13",
          "to": "r1:1",
          "color": "red",
          "fromPrompt": "Click Uno D13 (Port B bit PB5)",
          "toPrompt": "Click 220 Ω resistor lead 1",
          "why": "D13 maps directly to bit 5 of DDRB/PORTB/PINB."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "orange",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click red LED Anode (+)",
          "why": "Limits LED current below 20 mA."
        },
        {
          "from": "led1:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click LED Cathode (-)",
          "toPrompt": "Click Uno GND.1",
          "why": "Completes circuit to ground."
        }
      ],
      "starterCode": "#include <util/delay.h>\n\nint main() {\n  // TODO: configure PB5 (D13) as output using DDRB and bit shift\n  while (1) {\n    // TODO: toggle PORTB bit 5 and delay 500 ms\n  }\n}\n",
      "solutionCode": "#include <util/delay.h>\n\nint main() {\n  DDRB |= (1 << 5);\n  while (1) {\n    PORTB ^= (1 << 5);\n    _delay_ms(500);\n  }\n}\n",
      "faultCode": "#include <util/delay.h>\n\nint main() {\n  DDRB |= (1 << 4) | (1 << 5);\n  PORTB |= (1 << 4);\n  while (1) {\n    PORTB = (1 << 5);\n    _delay_ms(500);\n  }\n}\n",
      "measure": {
        "probePoints": [
          "uno:13",
          "uno:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "d13_period_ms",
            "min": 950,
            "max": 1050
          }
        ],
        "prompt": "Run firmware and verify D13 blinks at 500 ms ON / 500 ms OFF with zero `pinMode()` or `digitalWrite()` calls."
      },
      "explain": {
        "prompt": "Why does `DDRB |= (1 << 5)` leave PB0–PB4 unchanged while setting PB5 to OUTPUT?",
        "keyConcepts": [
          "bitwise OR with 0 preserves existing bits",
          "assignment without |= zeroes sibling bits"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 40,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 100,
            "left": 350,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": [
          [
            "uno:13",
            "r1:1",
            "red",
            []
          ],
          [
            "r1:2",
            "led1:A",
            "orange",
            []
          ],
          [
            "led1:C",
            "uno:GND.1",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Toggle D13 using single-cycle AVR hardware toggle `PINB = (1 << 5);` instead of `PORTB ^= (1 << 5);` (keeping another pin on PB4 untouched).",
        "acceptanceRules": [
          "Uses PINB = (1 << 5)",
          "No digitalWrite calls",
          "500 ms half-period"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Look at the assignment operator used on `PORTB` inside the loop.",
        "`|=` and `^=` preserve other Port B bits; plain `=` overwrites the whole 8-bit register.",
        "Replace `PORTB = (1 << 5);` with `PORTB ^= (1 << 5);`. Practice: rewrite using `PINB = (1 << 5);`."
      ],
      "commonMistakes": [
        "Using plain = instead of |= / ^= on shared registers",
        "Calling Arduino pinMode() or digitalWrite() instead of DDRB/PORTB"
      ],
      "leftPane": {
        "questionPrompt": "Blink D13 (PB5) every 500 ms using direct AVR Port B registers (`DDRB`, `PORTB`, `PINB`) without Arduino wrappers.",
        "terminalCards": [
          {
            "partType": "wokwi-arduino-uno",
            "title": "Port B Bits (PB0–PB5)",
            "physicalRule": "D8=PB0 .. D12=PB4, D13=PB5. DDRB sets output, PORTB drives value, PINB writes toggle bit.",
            "pins": [
              "13",
              "12",
              "GND.1"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "Direct AVR port registers manipulate bits PB0–PB5 (D8–D13) in 1–2 clock cycles.",
            "formula": "1 << 5 = 32 (0x20)"
          },
          "calculate": {
            "prompt": "Decimal value of (1 << 5)?",
            "expectedValue": 32,
            "unit": "",
            "tolerance": 0
          },
          "build": {
            "instructions": [
              "Wire D13 -> R220 -> LED -> GND.1.",
              "Use DDRB |= (1 << 5) and PORTB ^= (1 << 5) in bare-metal C."
            ]
          },
          "measure": {
            "probePoints": [
              "uno:13",
              "uno:GND.1"
            ],
            "expectedReadings": [
              {
                "metric": "d13_period_ms",
                "min": 950,
                "max": 1050
              }
            ]
          },
          "explain": {
            "prompt": "Why does |= preserve other Port B pins?",
            "keyConcepts": [
              "OR with zero bit preserves value"
            ]
          },
          "fixFault": {
            "faultDescription": "PORTB = (1 << 5) overwrites bit 4 (D12), turning off a sibling LED held HIGH on D12.",
            "expectedDiagnosis": "Use PORTB ^= (1 << 5) or |= / &=~ so D12 stays untouched."
          },
          "challenge": {
            "prompt": "Toggle PB5 using PINB hardware toggle register (`PINB = (1 << 5);`).",
            "acceptanceRules": [
              "Uses PINB",
              "500 ms blink"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Look at the assignment operator used on `PORTB` inside the loop.",
          "`|=` and `^=` preserve other Port B bits; plain `=` overwrites the whole 8-bit register.",
          "Replace `PORTB = (1 << 5);` with `PORTB ^= (1 << 5);`. Practice: rewrite using `PINB = (1 << 5);`."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Plain = wipes PB4"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "code",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-resistor",
            "wokwi-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 40,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 100,
                "left": 350,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "uno:13",
              "r1:1",
              "red",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "orange",
              []
            ],
            [
              "led1:C",
              "uno:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "uno:13",
              "to": "r1:1",
              "color": "red",
              "fromPrompt": "Click Uno D13 (Port B bit PB5)",
              "toPrompt": "Click 220 Ω resistor lead 1",
              "why": "D13 maps directly to bit 5 of DDRB/PORTB/PINB."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "orange",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click red LED Anode (+)",
              "why": "Limits LED current below 20 mA."
            },
            {
              "from": "led1:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click LED Cathode (-)",
              "toPrompt": "Click Uno GND.1",
              "why": "Completes circuit to ground."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 40,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 100,
                "left": 350,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": [
              [
                "uno:13",
                "r1:1",
                "red",
                []
              ],
              [
                "r1:2",
                "led1:A",
                "orange",
                []
              ],
              [
                "led1:C",
                "uno:GND.1",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "bare-metal-c",
          "variants": {
            "bare-metal-c": {
              "filename": "main.c",
              "starterCode": "#include <util/delay.h>\n\nint main() {\n  // TODO: configure PB5 (D13) as output using DDRB and bit shift\n  while (1) {\n    // TODO: toggle PORTB bit 5 and delay 500 ms\n  }\n}\n",
              "solutionCode": "#include <util/delay.h>\n\nint main() {\n  DDRB |= (1 << 5);\n  while (1) {\n    PORTB ^= (1 << 5);\n    _delay_ms(500);\n  }\n}\n"
            },
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "#include <util/delay.h>\nint main() {\n  // TODO\n}\n",
              "solutionCode": "#include <util/delay.h>\n\nint main() {\n  DDRB |= (1 << 5);\n  while (1) {\n    PORTB ^= (1 << 5);\n    _delay_ms(500);\n  }\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "13",
            "state": "PWM_OR_TOGGLE"
          }
        ]
      }
    },
    {
      "id": "m7-l2-timers-interrupts",
      "wave": 2,
      "module": 7,
      "order": 2,
      "title": "Hardware Timers (CTC) & External Interrupts",
      "level": "advanced",
      "estimatedMinutes": 25,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "arduino-cpp",
        "bare-metal-c"
      ],
      "objectives": [
        "Configure ATmega328P Timer1 in CTC mode (`WGM12`) with `/1024` prescaler (`OCR1A = 15624`) to toggle D13 every 1.000 s via `ISR(TIMER1_COMPA_vect)`.",
        "Attach a falling-edge external interrupt on D2 (`INT0`) sharing a `volatile bool` flag with `loop()` to toggle D8 immediately."
      ],
      "prerequisites": [
        "m7-l1-port-registers"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "220 Ω Resistor (D13)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "Timer1 LED (D13)",
          "attrs": {
            "color": "red"
          }
        },
        {
          "id": "r2",
          "type": "wokwi-resistor",
          "label": "220 Ω Resistor (D8)",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led2",
          "type": "wokwi-led",
          "label": "Interrupt LED (D8)",
          "attrs": {
            "color": "green"
          }
        },
        {
          "id": "btn1",
          "type": "wokwi-pushbutton",
          "label": "INT0 Button (D2)"
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 20,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 12,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "r2",
            "type": "wokwi-resistor",
            "top": 95,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led2",
            "type": "wokwi-led",
            "top": 88,
            "left": 410,
            "attrs": {
              "color": "green"
            }
          },
          {
            "id": "btn1",
            "type": "wokwi-pushbutton",
            "top": 190,
            "left": 330,
            "attrs": {}
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "A hardware timer counts clock cycles in silicon while the CPU runs other work. In Timer1 Clear-Timer-on-Compare (CTC) mode, counting 16,000,000 Hz divided by prescaler 1024 yields 15,625 ticks/second; setting `OCR1A = 15624` (0-indexed) triggers `TIMER1_COMPA_vect` every exact second. Variables shared between an ISR and `loop()` must be declared `volatile` so the compiler always reloads them from RAM.",
        "formula": "Compare OCR1A = (16,000,000 / 1024 / f_hz) - 1 = 15625 - 1 = 15624",
        "terms": [
          {
            "term": "CTC Mode (WGM12)",
            "definition": "Resets timer counter `TCNT1` to 0 automatically when it reaches `OCR1A`."
          },
          {
            "term": "volatile keyword",
            "definition": "Prevents compiler optimization from caching a shared ISR flag in a CPU register."
          },
          {
            "term": "INT0 (D2)",
            "definition": "External interrupt pin firing `onPress()` on FALLING button edge."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "Why must a flag written inside `onPress()` ISR and read in `loop()` be declared `volatile`?",
        "choices": [
          "Without `volatile`, the compiler may keep a cached copy of the flag in a CPU register and never see the ISR's update",
          "`volatile` increases clock frequency from 16 MHz to 32 MHz",
          "`volatile` enables internal pull-up resistors automatically"
        ],
        "correctIndex": 0,
        "explanation": "`volatile` tells the C compiler the variable can change asynchronously outside normal `loop()` control flow (inside an interrupt)."
      },
      "calculate": {
        "question": "At 16,000,000 Hz with a 1024 prescaler (`15625` ticks/s), what integer value must go into 0-indexed `OCR1A` for an interrupt every 1.000 s?",
        "answer": 15624,
        "unit": "ticks",
        "tolerance": 0,
        "working": "(16,000,000 / 1024) - 1 = 15625 - 1 = 15624."
      },
      "wiringSteps": [
        {
          "from": "uno:13",
          "to": "r1:1",
          "color": "red",
          "fromPrompt": "Click Uno D13",
          "toPrompt": "Click r1:1",
          "why": "Timer1 ISR toggles PB5 (D13) every 1 s."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "red",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click Timer LED Anode (led1:A)",
          "why": "Current enters Timer LED."
        },
        {
          "from": "led1:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click led1:C",
          "toPrompt": "Click Uno GND.1",
          "why": "Timer LED ground return."
        },
        {
          "from": "uno:8",
          "to": "r2:1",
          "color": "green",
          "fromPrompt": "Click Uno D8",
          "toPrompt": "Click r2:1",
          "why": "Button interrupt triggers D8 toggle LED."
        },
        {
          "from": "r2:2",
          "to": "led2:A",
          "color": "green",
          "fromPrompt": "Click r2:2",
          "toPrompt": "Click Interrupt LED Anode (led2:A)",
          "why": "Current enters Interrupt LED."
        },
        {
          "from": "led2:C",
          "to": "uno:GND.2",
          "color": "black",
          "fromPrompt": "Click led2:C",
          "toPrompt": "Click Uno GND.2",
          "why": "Interrupt LED ground return."
        },
        {
          "from": "uno:2",
          "to": "btn1:1.l",
          "color": "blue",
          "fromPrompt": "Click Uno D2 (INT0)",
          "toPrompt": "Click button 1.l",
          "why": "Connects pushbutton to external interrupt INT0."
        },
        {
          "from": "btn1:2.r",
          "to": "uno:GND.3",
          "color": "black",
          "fromPrompt": "Click button 2.r",
          "toPrompt": "Click Uno GND.3",
          "why": "Grounds D2 cleanly when button is pressed."
        }
      ],
      "starterCode": "volatile bool pressed = false;\nISR(TIMER1_COMPA_vect) { PINB = (1 << 5); }\nvoid onPress() { pressed = true; }\n\nvoid setup() {\n  pinMode(13, OUTPUT); pinMode(8, OUTPUT); pinMode(2, INPUT_PULLUP);\n  attachInterrupt(digitalPinToInterrupt(2), onPress, FALLING);\n  noInterrupts();\n  // TODO: configure Timer1 CTC mode (WGM12, prescaler 1024 CS12|CS10, OCR1A=15624, OCIE1A)\n  interrupts();\n}\n\nvoid loop() {\n  if (pressed) {\n    pressed = false;\n    digitalWrite(8, !digitalRead(8));\n    delay(50);\n  }\n}\n",
      "solutionCode": "volatile bool pressed = false;\nISR(TIMER1_COMPA_vect) { PINB = (1 << 5); }\nvoid onPress() { pressed = true; }\n\nvoid setup() {\n  pinMode(13, OUTPUT); pinMode(8, OUTPUT); pinMode(2, INPUT_PULLUP);\n  attachInterrupt(digitalPinToInterrupt(2), onPress, FALLING);\n  noInterrupts();\n  TCCR1A = 0;\n  TCCR1B = (1 << WGM12) | (1 << CS12) | (1 << CS10);\n  TCNT1 = 0;\n  OCR1A = 15624;\n  TIMSK1 = (1 << OCIE1A);\n  interrupts();\n}\n\nvoid loop() {\n  if (pressed) {\n    pressed = false;\n    digitalWrite(8, !digitalRead(8));\n    delay(50);\n  }\n}\n",
      "faultCode": "bool pressed = false;\nISR(TIMER1_COMPA_vect) { PINB = (1 << 5); }\nvoid onPress() { pressed = true; }\n\nvoid setup() {\n  pinMode(13, OUTPUT); pinMode(8, OUTPUT); pinMode(2, INPUT_PULLUP);\n  attachInterrupt(digitalPinToInterrupt(2), onPress, FALLING);\n  noInterrupts();\n  TCCR1A = 0;\n  TCCR1B = (1 << WGM12) | (1 << CS12) | (1 << CS10);\n  TCNT1 = 0;\n  OCR1A = 15624;\n  TIMSK1 = (1 << OCIE1A);\n  interrupts();\n}\n\nvoid loop() {\n  if (pressed) {\n    pressed = false;\n    digitalWrite(8, !digitalRead(8));\n    delay(50);\n  }\n}\n",
      "measure": {
        "probePoints": [
          "uno:13",
          "uno:8"
        ],
        "expectedReadings": [
          {
            "metric": "timer1_toggle_ms",
            "min": 950,
            "max": 1050
          }
        ],
        "prompt": "Verify D13 toggles every 1.0 s from Timer1 while holding/clicking Button toggles D8 LED."
      },
      "explain": {
        "prompt": "Why does Timer1 keep toggling D13 at an exact 1.0 s cadence even while `loop()` calls `delay(50)`?",
        "keyConcepts": [
          "Timer1 counts independently in hardware",
          "ISR preempts main loop temporarily"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 20,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 12,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          },
          {
            "id": "r2",
            "type": "wokwi-resistor",
            "top": 95,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led2",
            "type": "wokwi-led",
            "top": 88,
            "left": 410,
            "attrs": {
              "color": "green"
            }
          },
          {
            "id": "btn1",
            "type": "wokwi-pushbutton",
            "top": 190,
            "left": 330,
            "attrs": {}
          }
        ],
        "connections": [
          [
            "uno:13",
            "r1:1",
            "red",
            []
          ],
          [
            "r1:2",
            "led1:A",
            "red",
            []
          ],
          [
            "led1:C",
            "uno:GND.1",
            "black",
            []
          ],
          [
            "uno:8",
            "r2:1",
            "green",
            []
          ],
          [
            "r2:2",
            "led2:A",
            "green",
            []
          ],
          [
            "led2:C",
            "uno:GND.2",
            "black",
            []
          ],
          [
            "uno:2",
            "btn1:1.l",
            "blue",
            []
          ],
          [
            "btn1:2.r",
            "uno:GND.3",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Change Timer1 blink rate between 1 s and 250 ms (`OCR1A = 3905`) whenever the D2 interrupt button is pressed.",
        "acceptanceRules": [
          "Timer rate switches dynamically on INT0",
          "Shared variables are volatile"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Look at the variable declaration used inside `onPress()` ISR and `loop()`.",
        "`volatile` forces the compiler to read the latest value from RAM rather than optimizing into a cached CPU register.",
        "Declare `volatile bool pressed = false;`. Practice: add a second interrupt rate toggling `OCR1A` between 15624 and 3905."
      ],
      "commonMistakes": [
        "Omitting volatile on shared ISR flags",
        "Setting OCR1A = 15625 instead of 15624 (off-by-one)"
      ],
      "leftPane": {
        "questionPrompt": "Drive a 1.0 s Timer1 CTC interrupt on D13 (`OCR1A=15624`) alongside a `volatile` external interrupt on D2 toggling D8.",
        "terminalCards": [
          {
            "partType": "wokwi-arduino-uno",
            "title": "Timer1 & INT0",
            "physicalRule": "Timer1 CTC toggles PB5 via ISR; D2 handles FALLING external interrupt INT0.",
            "pins": [
              "13",
              "8",
              "2",
              "GND.1"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "CTC resets TCNT1 on OCR1A match; ISRs preempt loop(), requiring volatile shared variables.",
            "formula": "OCR1A = 16000000 / 1024 - 1 = 15624"
          },
          "calculate": {
            "prompt": "0-indexed OCR1A compare value for 1 Hz at /1024 prescaler?",
            "expectedValue": 15624,
            "unit": "ticks",
            "tolerance": 0
          },
          "build": {
            "instructions": [
              "Wire D13->led1, D8->led2, D2->btn1->GND.",
              "Configure Timer1 CTC and volatile INT0 flag."
            ]
          },
          "measure": {
            "probePoints": [
              "uno:13",
              "uno:8"
            ],
            "expectedReadings": [
              {
                "metric": "timer1_toggle_ms",
                "min": 950,
                "max": 1050
              }
            ]
          },
          "explain": {
            "prompt": "Why does Timer1 ignore loop() delay?",
            "keyConcepts": [
              "hardware peripheral runs concurrently"
            ]
          },
          "fixFault": {
            "faultDescription": "Shared ISR flag `pressed` is missing `volatile` qualifier.",
            "expectedDiagnosis": "Add `volatile bool pressed = false;`."
          },
          "challenge": {
            "prompt": "Switch Timer1 rate (`OCR1A`) on button interrupt.",
            "acceptanceRules": [
              "Dynamic OCR1A rate switch"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Look at the variable declaration used inside `onPress()` ISR and `loop()`.",
          "`volatile` forces the compiler to read the latest value from RAM rather than optimizing into a cached CPU register.",
          "Declare `volatile bool pressed = false;`. Practice: add a second interrupt rate toggling `OCR1A` between 15624 and 3905."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Missing volatile on ISR shared flag"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "code",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-resistor",
            "wokwi-led",
            "wokwi-pushbutton"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 20,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 12,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "r2",
                "type": "wokwi-resistor",
                "top": 95,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led2",
                "type": "wokwi-led",
                "top": 88,
                "left": 410,
                "attrs": {
                  "color": "green"
                }
              },
              {
                "id": "btn1",
                "type": "wokwi-pushbutton",
                "top": 190,
                "left": 330,
                "attrs": {}
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "uno:13",
              "r1:1",
              "red",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "red",
              []
            ],
            [
              "led1:C",
              "uno:GND.1",
              "black",
              []
            ],
            [
              "uno:8",
              "r2:1",
              "green",
              []
            ],
            [
              "r2:2",
              "led2:A",
              "green",
              []
            ],
            [
              "led2:C",
              "uno:GND.2",
              "black",
              []
            ],
            [
              "uno:2",
              "btn1:1.l",
              "blue",
              []
            ],
            [
              "btn1:2.r",
              "uno:GND.3",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "uno:13",
              "to": "r1:1",
              "color": "red",
              "fromPrompt": "Click Uno D13",
              "toPrompt": "Click r1:1",
              "why": "Timer1 ISR toggles PB5 (D13) every 1 s."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "red",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click Timer LED Anode (led1:A)",
              "why": "Current enters Timer LED."
            },
            {
              "from": "led1:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click led1:C",
              "toPrompt": "Click Uno GND.1",
              "why": "Timer LED ground return."
            },
            {
              "from": "uno:8",
              "to": "r2:1",
              "color": "green",
              "fromPrompt": "Click Uno D8",
              "toPrompt": "Click r2:1",
              "why": "Button interrupt triggers D8 toggle LED."
            },
            {
              "from": "r2:2",
              "to": "led2:A",
              "color": "green",
              "fromPrompt": "Click r2:2",
              "toPrompt": "Click Interrupt LED Anode (led2:A)",
              "why": "Current enters Interrupt LED."
            },
            {
              "from": "led2:C",
              "to": "uno:GND.2",
              "color": "black",
              "fromPrompt": "Click led2:C",
              "toPrompt": "Click Uno GND.2",
              "why": "Interrupt LED ground return."
            },
            {
              "from": "uno:2",
              "to": "btn1:1.l",
              "color": "blue",
              "fromPrompt": "Click Uno D2 (INT0)",
              "toPrompt": "Click button 1.l",
              "why": "Connects pushbutton to external interrupt INT0."
            },
            {
              "from": "btn1:2.r",
              "to": "uno:GND.3",
              "color": "black",
              "fromPrompt": "Click button 2.r",
              "toPrompt": "Click Uno GND.3",
              "why": "Grounds D2 cleanly when button is pressed."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 20,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 12,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              },
              {
                "id": "r2",
                "type": "wokwi-resistor",
                "top": 95,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led2",
                "type": "wokwi-led",
                "top": 88,
                "left": 410,
                "attrs": {
                  "color": "green"
                }
              },
              {
                "id": "btn1",
                "type": "wokwi-pushbutton",
                "top": 190,
                "left": 330,
                "attrs": {}
              }
            ],
            "connections": [
              [
                "uno:13",
                "r1:1",
                "red",
                []
              ],
              [
                "r1:2",
                "led1:A",
                "red",
                []
              ],
              [
                "led1:C",
                "uno:GND.1",
                "black",
                []
              ],
              [
                "uno:8",
                "r2:1",
                "green",
                []
              ],
              [
                "r2:2",
                "led2:A",
                "green",
                []
              ],
              [
                "led2:C",
                "uno:GND.2",
                "black",
                []
              ],
              [
                "uno:2",
                "btn1:1.l",
                "blue",
                []
              ],
              [
                "btn1:2.r",
                "uno:GND.3",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "sketch.ino",
              "starterCode": "volatile bool pressed = false;\nISR(TIMER1_COMPA_vect) { PINB = (1 << 5); }\nvoid onPress() { pressed = true; }\n\nvoid setup() {\n  pinMode(13, OUTPUT); pinMode(8, OUTPUT); pinMode(2, INPUT_PULLUP);\n  attachInterrupt(digitalPinToInterrupt(2), onPress, FALLING);\n  noInterrupts();\n  // TODO: configure Timer1 CTC mode (WGM12, prescaler 1024 CS12|CS10, OCR1A=15624, OCIE1A)\n  interrupts();\n}\n\nvoid loop() {\n  if (pressed) {\n    pressed = false;\n    digitalWrite(8, !digitalRead(8));\n    delay(50);\n  }\n}\n",
              "solutionCode": "volatile bool pressed = false;\nISR(TIMER1_COMPA_vect) { PINB = (1 << 5); }\nvoid onPress() { pressed = true; }\n\nvoid setup() {\n  pinMode(13, OUTPUT); pinMode(8, OUTPUT); pinMode(2, INPUT_PULLUP);\n  attachInterrupt(digitalPinToInterrupt(2), onPress, FALLING);\n  noInterrupts();\n  TCCR1A = 0;\n  TCCR1B = (1 << WGM12) | (1 << CS12) | (1 << CS10);\n  TCNT1 = 0;\n  OCR1A = 15624;\n  TIMSK1 = (1 << OCIE1A);\n  interrupts();\n}\n\nvoid loop() {\n  if (pressed) {\n    pressed = false;\n    digitalWrite(8, !digitalRead(8));\n    delay(50);\n  }\n}\n"
            },
            "bare-metal-c": {
              "filename": "timer1_isr.c",
              "starterCode": "volatile bool pressed = false;\nISR(TIMER1_COMPA_vect) { PINB = (1 << 5); }\nvoid onPress() { pressed = true; }\n\nvoid setup() {\n  DDRB |= (1 << 5) | (1 << 0);\n  DDRD &= ~(1 << 2); PORTD |= (1 << 2);\n  attachInterrupt(digitalPinToInterrupt(2), onPress, FALLING);\n  noInterrupts();\n  // TODO: configure Timer1 CTC mode (WGM12, prescaler 1024, OCR1A=15624, OCIE1A)\n  interrupts();\n}\n\nvoid loop() {\n  if (pressed) { pressed = false; PINB = (1 << 0); delay(50); }\n}\n",
              "solutionCode": "volatile bool pressed = false;\nISR(TIMER1_COMPA_vect) { PINB = (1 << 5); }\nvoid onPress() { pressed = true; }\n\nvoid setup() {\n  DDRB |= (1 << 5) | (1 << 0);\n  DDRD &= ~(1 << 2); PORTD |= (1 << 2);\n  attachInterrupt(digitalPinToInterrupt(2), onPress, FALLING);\n  noInterrupts();\n  TCCR1A = 0;\n  TCCR1B = (1 << WGM12) | (1 << CS12) | (1 << CS10);\n  TCNT1 = 0;\n  OCR1A = 15624;\n  TIMSK1 = (1 << OCIE1A);\n  interrupts();\n}\n\nvoid loop() {\n  if (pressed) { pressed = false; PINB = (1 << 0); delay(50); }\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "13",
            "state": "PWM_OR_TOGGLE"
          },
          {
            "partId": "uno",
            "pin": "8",
            "state": "OUTPUT"
          }
        ]
      }
    },
    {
      "id": "m7-l3-inline-assembly",
      "wave": 2,
      "module": 7,
      "order": 3,
      "title": "AVR Inline Assembly: sbi & cbi Instructions",
      "level": "advanced",
      "estimatedMinutes": 20,
      "board": "wokwi-arduino-uno",
      "fqbn": "arduino:avr:uno",
      "runtime": "avr8js",
      "supportedLanguages": [
        "avr-assembly",
        "bare-metal-c"
      ],
      "objectives": [
        "Blink D13 (PB5) at 500 ms half-periods using inline AVR assembly `sbi` (Set Bit in I/O) and `cbi` (Clear Bit in I/O).",
        "Distinguish I/O register addresses `DDRB` (`0x04`) and `PORTB` (`0x05`)."
      ],
      "prerequisites": [
        "m7-l2-timers-interrupts"
      ],
      "parts": [
        {
          "id": "uno",
          "type": "wokwi-arduino-uno",
          "label": "Arduino Uno (ATmega328P)"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "220 Ω Resistor",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "D13 LED (PB5)",
          "attrs": {
            "color": "red"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 40,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 100,
            "left": 350,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "At the lowest level, C register bitwise statements compile down to single AVR opcodes `sbi` (Set Bit in I/O Register) and `cbi` (Clear Bit in I/O Register). On ATmega328P, `DDRB` lives at I/O address `0x04` and `PORTB` lives at I/O address `0x05`. At 16 MHz, each single CPU cycle lasts 62.5 ns (`sbi` completes in 2 cycles = 125 ns).",
        "formula": "T_cycle = 1 / 16,000,000 Hz = 62.5 ns  |  DDRB = 0x04, PORTB = 0x05",
        "terms": [
          {
            "term": "sbi addr, bit",
            "definition": "AVR machine instruction that sets `bit` (0–7) to 1 at I/O register `addr`."
          },
          {
            "term": "cbi addr, bit",
            "definition": "AVR machine instruction that clears `bit` (0–7) to 0 at I/O register `addr`."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "If you configure `DDRB` (`0x04`) bit 5 HIGH once, what happens if your loop repeatedly executes `sbi 0x04, 5` and `cbi 0x04, 5` instead of `0x05`?",
        "choices": [
          "It switches D13 between INPUT and OUTPUT while PORTB remains 0, so the LED never turns on",
          "The LED blinks at 2x normal brightness",
          "It changes UART baud rate to 115200"
        ],
        "correctIndex": 0,
        "explanation": "I/O address `0x04` is `DDRB` (direction), not `PORTB` (`0x05`, output voltage). Toggling DDRB without writing `0x05` never drives D13 to 5 V."
      },
      "calculate": {
        "question": "At a 16 MHz CPU clock, how long is one single clock cycle in nanoseconds?",
        "answer": 62.5,
        "unit": "ns",
        "tolerance": 0.5,
        "working": "1 / 16,000,000 seconds = 0.0000000625 s = 62.5 ns."
      },
      "wiringSteps": [
        {
          "from": "uno:13",
          "to": "r1:1",
          "color": "red",
          "fromPrompt": "Click Uno D13 (PB5)",
          "toPrompt": "Click r1:1",
          "why": "Drives LED from PORTB I/O address 0x05, bit 5."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "orange",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click led1:A",
          "why": "Limits current via 220 Ω resistor."
        },
        {
          "from": "led1:C",
          "to": "uno:GND.1",
          "color": "black",
          "fromPrompt": "Click led1:C",
          "toPrompt": "Click Uno GND.1",
          "why": "Ground return."
        }
      ],
      "starterCode": "#include <util/delay.h>\n\nint main() {\n  asm volatile(\"sbi 0x04, 5\");\n  while (1) {\n    // TODO: set bit 5 of PORTB (0x05) with sbi, wait 500ms, clear with cbi, wait 500ms\n  }\n}\n",
      "solutionCode": "#include <util/delay.h>\n\nint main() {\n  asm volatile(\"sbi 0x04, 5\");\n  while (1) {\n    asm volatile(\"sbi 0x05, 5\"); _delay_ms(500);\n    asm volatile(\"cbi 0x05, 5\"); _delay_ms(500);\n  }\n}\n",
      "faultCode": "#include <util/delay.h>\n\nint main() {\n  asm volatile(\"sbi 0x04, 5\");\n  while (1) {\n    asm volatile(\"sbi 0x04, 5\"); _delay_ms(500);\n    asm volatile(\"cbi 0x04, 5\"); _delay_ms(500);\n  }\n}\n",
      "measure": {
        "probePoints": [
          "uno:13",
          "uno:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "d13_period_ms",
            "min": 950,
            "max": 1050
          }
        ],
        "prompt": "Confirm inline assembly `sbi 0x05, 5` / `cbi 0x05, 5` drives D13 between 5 V and 0 V at 500 ms half-periods."
      },
      "explain": {
        "prompt": "Why do C bit masks (`PORTB |= 1<<5`) and inline `sbi 0x05, 5` execute identically on ATmega328P?",
        "keyConcepts": [
          "AVR compiler optimizes single-bit I/O into sbi/cbi",
          "DDRB is 0x04 and PORTB is 0x05"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "uno",
            "type": "wokwi-arduino-uno",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 40,
            "left": 290,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 100,
            "left": 350,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": [
          [
            "uno:13",
            "r1:1",
            "red",
            []
          ],
          [
            "r1:2",
            "led1:A",
            "orange",
            []
          ],
          [
            "led1:C",
            "uno:GND.1",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Use inline assembly `sbi`/`cbi` to blink D12 (PB4, bit 4 on `0x04` and `0x05`) alongside D13 (bit 5).",
        "acceptanceRules": [
          "Uses sbi/cbi bit 4 and bit 5",
          "500 ms blink"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Check the hexadecimal I/O address inside the loop's `sbi` and `cbi` instructions.",
        "`0x04` is `DDRB` (direction); `0x05` is `PORTB` (output level).",
        "Change `0x04` inside the `while(1)` loop to `0x05`. Practice: also blink bit 4 (D12)."
      ],
      "commonMistakes": [
        "Confusing DDRB I/O address 0x04 with PORTB 0x05",
        "Using volatile typo or invalid operand quotes in asm volatile"
      ],
      "leftPane": {
        "questionPrompt": "Blink D13 at 500 ms intervals directly via inline AVR assembly (`sbi 0x05, 5` / `cbi 0x05, 5`).",
        "terminalCards": [
          {
            "partType": "wokwi-arduino-uno",
            "title": "AVR I/O Register Addresses",
            "physicalRule": "DDRB = I/O 0x04, PORTB = I/O 0x05. Bit 5 = D13, Bit 4 = D12.",
            "pins": [
              "13",
              "12",
              "GND.1"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "Inline AVR assembly emits direct `sbi`/`cbi` instructions at 62.5 ns per clock cycle.",
            "formula": "1 / 16 MHz = 62.5 ns"
          },
          "calculate": {
            "prompt": "Duration of 1 clock cycle at 16 MHz in nanoseconds?",
            "expectedValue": 62.5,
            "unit": "ns",
            "tolerance": 0.5
          },
          "build": {
            "instructions": [
              "Wire D13 -> R220 -> LED -> GND.1.",
              "Set `0x04, 5`, then alternate `sbi 0x05, 5` and `cbi 0x05, 5`."
            ]
          },
          "measure": {
            "probePoints": [
              "uno:13",
              "uno:GND.1"
            ],
            "expectedReadings": [
              {
                "metric": "d13_period_ms",
                "min": 950,
                "max": 1050
              }
            ]
          },
          "explain": {
            "prompt": "What is the difference between 0x04 and 0x05?",
            "keyConcepts": [
              "direction DDRB vs output PORTB"
            ]
          },
          "fixFault": {
            "faultDescription": "Loop executes `sbi 0x04, 5` instead of `0x05`, toggling pin direction while leaving output voltage 0 V.",
            "expectedDiagnosis": "Change loop `0x04` to `0x05`."
          },
          "challenge": {
            "prompt": "Toggle bit 4 (D12) with `sbi 0x04, 4` / `sbi 0x05, 4` as well.",
            "acceptanceRules": [
              "Toggles bit 4 and bit 5 with sbi/cbi"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Check the hexadecimal I/O address inside the loop's `sbi` and `cbi` instructions.",
          "`0x04` is `DDRB` (direction); `0x05` is `PORTB` (output level).",
          "Change `0x04` inside the `while(1)` loop to `0x05`. Practice: also blink bit 4 (D12)."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Using DDRB 0x04 where PORTB 0x05 is required"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "code",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-arduino-uno",
            "wokwi-resistor",
            "wokwi-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 40,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 100,
                "left": 350,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "uno:13",
              "r1:1",
              "red",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "orange",
              []
            ],
            [
              "led1:C",
              "uno:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "uno:13",
              "to": "r1:1",
              "color": "red",
              "fromPrompt": "Click Uno D13 (PB5)",
              "toPrompt": "Click r1:1",
              "why": "Drives LED from PORTB I/O address 0x05, bit 5."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "orange",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click led1:A",
              "why": "Limits current via 220 Ω resistor."
            },
            {
              "from": "led1:C",
              "to": "uno:GND.1",
              "color": "black",
              "fromPrompt": "Click led1:C",
              "toPrompt": "Click Uno GND.1",
              "why": "Ground return."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "uno",
                "type": "wokwi-arduino-uno",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 40,
                "left": 290,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 100,
                "left": 350,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": [
              [
                "uno:13",
                "r1:1",
                "red",
                []
              ],
              [
                "r1:2",
                "led1:A",
                "orange",
                []
              ],
              [
                "led1:C",
                "uno:GND.1",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "avr-assembly",
          "variants": {
            "avr-assembly": {
              "filename": "inline_asm.c",
              "starterCode": "#include <util/delay.h>\n\nint main() {\n  asm volatile(\"sbi 0x04, 5\");\n  while (1) {\n    // TODO: set bit 5 of PORTB (0x05) with sbi, wait 500ms, clear with cbi, wait 500ms\n  }\n}\n",
              "solutionCode": "#include <util/delay.h>\n\nint main() {\n  asm volatile(\"sbi 0x04, 5\");\n  while (1) {\n    asm volatile(\"sbi 0x05, 5\"); _delay_ms(500);\n    asm volatile(\"cbi 0x05, 5\"); _delay_ms(500);\n  }\n}\n"
            },
            "bare-metal-c": {
              "filename": "main.c",
              "starterCode": "#include <util/delay.h>\nint main() { asm volatile(\"sbi 0x04, 5\"); }\n",
              "solutionCode": "#include <util/delay.h>\n\nint main() {\n  asm volatile(\"sbi 0x04, 5\");\n  while (1) {\n    asm volatile(\"sbi 0x05, 5\"); _delay_ms(500);\n    asm volatile(\"cbi 0x05, 5\"); _delay_ms(500);\n  }\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "uno",
            "pin": "13",
            "state": "PWM_OR_TOGGLE"
          }
        ]
      }
    },
    {
      "id": "m8-l1-esp32-pins-blink",
      "wave": 3,
      "module": 8,
      "order": 1,
      "title": "ESP32 Pins & 3.3V Logic Blink",
      "level": "beginner",
      "estimatedMinutes": 15,
      "board": "wokwi-esp32-devkit-v1",
      "fqbn": "esp32:esp32:esp32",
      "runtime": "scripted",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Identify valid ESP32 output GPIOs (`D2`, `D4`, `D5`) versus input-only pins (`D34`, `D35`, `VN`, `VP`).",
        "Compute LED current from ESP32's 3.3 V GPIO supply rather than Arduino Uno's 5 V."
      ],
      "prerequisites": [
        "m7-l3-inline-assembly"
      ],
      "parts": [
        {
          "id": "esp",
          "type": "wokwi-esp32-devkit-v1",
          "label": "ESP32 DevKit v1 (3.3V)"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "220 Ω Resistor",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "Status LED (D2)",
          "attrs": {
            "color": "red"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "esp",
            "type": "wokwi-esp32-devkit-v1",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 40,
            "left": 310,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 100,
            "left": 390,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "Unlike the 5 V Arduino Uno, the ESP32 uses 3.3 V logic levels and its pins tolerate at most 3.3 V. Not all pins are equal: GPIO 34–39 (`D34`, `D35`, `VN`, `VP`) have no output driver hardware at all—they are input-only. Always verify an output pin like `D2` before wiring actuators.",
        "formula": "I_ESP32 = (3.3 V - 2.0 V) / 220 Ω = 5.9 mA",
        "terms": [
          {
            "term": "3.3V Logic",
            "definition": "HIGH output equals 3.3 V; feeding 5 V into any GPIO can damage the silicon."
          },
          {
            "term": "Input-Only Pins (GPIO 34–39)",
            "definition": "No internal output transistor or pull-up; cannot light an LED."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "Why does an LED wired to ESP32 pin `D34` never turn on even when `pinMode(34, OUTPUT)` is in code?",
        "choices": [
          "GPIO 34–39 are silicon input-only pins without output driver circuits",
          "D34 outputs 12 V instead of 3.3 V",
          "D34 is reserved permanently for USB serial TX"
        ],
        "correctIndex": 0,
        "explanation": "On ESP32 silicon, GPIOs 34, 35, 36 (VP), and 39 (VN) contain only input/ADC buffers and no output transistors."
      },
      "calculate": {
        "question": "Calculate the current (mA) through a red LED (Vf = 2.0 V) and 220 Ω resistor powered by ESP32 D2 at 3.3 V.",
        "answer": 5.9,
        "unit": "mA",
        "tolerance": 0.3,
        "working": "I = (3.3 - 2.0) / 220 = 1.3 / 220 = 0.0059 A = 5.9 mA."
      },
      "wiringSteps": [
        {
          "from": "esp:D2",
          "to": "r1:1",
          "color": "blue",
          "fromPrompt": "Click ESP32 D2",
          "toPrompt": "Click 220 Ω resistor r1:1",
          "why": "D2 supports bidirectional GPIO output at 3.3 V."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "orange",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click LED Anode (led1:A)",
          "why": "Limits LED current to ~5.9 mA."
        },
        {
          "from": "led1:C",
          "to": "esp:GND.1",
          "color": "black",
          "fromPrompt": "Click LED Cathode (led1:C)",
          "toPrompt": "Click ESP32 GND.1",
          "why": "Returns current to ground."
        }
      ],
      "starterCode": "void setup() {\n  // TODO: configure GPIO 2 as an output\n}\n\nvoid loop() {\n  // TODO: blink GPIO 2 every 500 ms\n}\n",
      "solutionCode": "void setup() {\n  pinMode(2, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(2, HIGH);\n  delay(500);\n  digitalWrite(2, LOW);\n  delay(500);\n}\n",
      "measure": {
        "probePoints": [
          "esp:D2",
          "esp:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "gpio_high_v",
            "min": 3.1,
            "max": 3.4
          }
        ],
        "prompt": "Verify wiring validity and 3.3 V LED branch current (~5.9 mA) in the circuit solver."
      },
      "explain": {
        "prompt": "Why does the exact same 220 Ω + red LED draw ~13.6 mA on Uno D8 vs only ~5.9 mA on ESP32 D2?",
        "keyConcepts": [
          "ESP32 outputs 3.3 V vs Uno 5.0 V",
          "lower headroom above 2.0 V forward drop reduces current"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "esp",
            "type": "wokwi-esp32-devkit-v1",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 40,
            "left": 310,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 100,
            "left": 390,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": [
          [
            "esp:D34",
            "r1:1",
            "blue",
            []
          ],
          [
            "r1:2",
            "led1:A",
            "orange",
            []
          ],
          [
            "led1:C",
            "esp:GND.1",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Write code for two alternating ESP32 LEDs on D2 and D4.",
        "acceptanceRules": [
          "Uses valid output pins D2 and D4",
          "Alternating HIGH/LOW logic"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Check the pin label on the ESP32 connected to `r1:1`.",
        "GPIO 34–39 (`D34`, `D35`) are input-only on ESP32 and cannot drive outputs.",
        "Move the wire from `esp:D34` to `esp:D2`. Practice: write an alternating blink across D2 and D4."
      ],
      "commonMistakes": [
        "Driving an LED on input-only GPIO34-39",
        "Assuming ESP32 HIGH is 5 V"
      ],
      "leftPane": {
        "questionPrompt": "Wire and blink a 3.3 V LED on ESP32 GPIO D2, avoiding input-only pins D34–D39.",
        "terminalCards": [
          {
            "partType": "wokwi-esp32-devkit-v1",
            "title": "ESP32 DevKit v1 (3.3V)",
            "physicalRule": "3.3V logic; D2/D4/D5 output cleanly, while D34/D35/VN/VP are input-only.",
            "pins": [
              "D2",
              "D4",
              "D34",
              "3V3",
              "VIN",
              "GND.1"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "ESP32 operates at 3.3V logic; GPIO34-39 cannot drive output current.",
            "formula": "I = (3.3 - 2.0) / 220 = 5.9 mA"
          },
          "calculate": {
            "prompt": "Red LED current on 3.3V with 220 Ω (mA)?",
            "expectedValue": 5.9,
            "unit": "mA",
            "tolerance": 0.3
          },
          "build": {
            "instructions": [
              "Wire esp:D2 -> r1:1 -> led1:A -> esp:GND.1.",
              "Preview static ESP32 blink code on pin 2."
            ]
          },
          "measure": {
            "probePoints": [
              "esp:D2",
              "esp:GND.1"
            ],
            "expectedReadings": [
              {
                "metric": "led_current_ma",
                "min": 5.5,
                "max": 6.3
              }
            ]
          },
          "explain": {
            "prompt": "Why does 3.3V reduce LED current vs 5V Uno?",
            "keyConcepts": [
              "smaller voltage drop across resistor"
            ]
          },
          "fixFault": {
            "faultDescription": "LED is wired to input-only pin `esp:D34`.",
            "expectedDiagnosis": "Move output wire from `D34` to `D2`."
          },
          "challenge": {
            "prompt": "Write alternating blink firmware for D2 and D4.",
            "acceptanceRules": [
              "Pin 2 and Pin 4 outputs alternating"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Check the pin label on the ESP32 connected to `r1:1`.",
          "GPIO 34–39 (`D34`, `D35`) are input-only on ESP32 and cannot drive outputs.",
          "Move the wire from `esp:D34` to `esp:D2`. Practice: write an alternating blink across D2 and D4."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Wiring LED to D34 input-only pin"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-esp32-devkit-v1",
            "wokwi-resistor",
            "wokwi-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "esp",
                "type": "wokwi-esp32-devkit-v1",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 40,
                "left": 310,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 100,
                "left": 390,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "esp:D2",
              "r1:1",
              "blue",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "orange",
              []
            ],
            [
              "led1:C",
              "esp:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "esp:D2",
              "to": "r1:1",
              "color": "blue",
              "fromPrompt": "Click ESP32 D2",
              "toPrompt": "Click 220 Ω resistor r1:1",
              "why": "D2 supports bidirectional GPIO output at 3.3 V."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "orange",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click LED Anode (led1:A)",
              "why": "Limits LED current to ~5.9 mA."
            },
            {
              "from": "led1:C",
              "to": "esp:GND.1",
              "color": "black",
              "fromPrompt": "Click LED Cathode (led1:C)",
              "toPrompt": "Click ESP32 GND.1",
              "why": "Returns current to ground."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "esp",
                "type": "wokwi-esp32-devkit-v1",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 40,
                "left": 310,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 100,
                "left": 390,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": [
              [
                "esp:D34",
                "r1:1",
                "blue",
                []
              ],
              [
                "r1:2",
                "led1:A",
                "orange",
                []
              ],
              [
                "led1:C",
                "esp:GND.1",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "esp32_blink.ino",
              "starterCode": "void setup() {\n  // TODO: configure GPIO 2 as an output\n}\n\nvoid loop() {\n  // TODO: blink GPIO 2 every 500 ms\n}\n",
              "solutionCode": "void setup() {\n  pinMode(2, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(2, HIGH);\n  delay(500);\n  digitalWrite(2, LOW);\n  delay(500);\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "esp",
            "pin": "D2",
            "state": "OUTPUT"
          }
        ]
      }
    },
    {
      "id": "m8-l2-esp32-voltage-divider",
      "wave": 3,
      "module": 8,
      "order": 2,
      "title": "Level Shifting: 5V Sensor to 3.3V ESP32",
      "level": "intermediate",
      "estimatedMinutes": 20,
      "board": "wokwi-esp32-devkit-v1",
      "fqbn": "esp32:esp32:esp32",
      "runtime": "scripted",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Safely interface a 5 V HC-SR04 sensor (`VIN`) with a 3.3 V ESP32 GPIO (`D18`) using a 1 kΩ + 2 kΩ resistor divider.",
        "Verify the divided node voltage stays at or below 3.4 V in the circuit solver."
      ],
      "prerequisites": [
        "m8-l1-esp32-pins-blink"
      ],
      "parts": [
        {
          "id": "esp",
          "type": "wokwi-esp32-devkit-v1",
          "label": "ESP32 DevKit v1 (3.3V)"
        },
        {
          "id": "sonar1",
          "type": "wokwi-hc-sr04",
          "label": "HC-SR04 Sensor (5V)"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "1 kΩ Top Resistor",
          "attrs": {
            "value": "1000"
          }
        },
        {
          "id": "r2",
          "type": "wokwi-resistor",
          "label": "2 kΩ Bottom Resistor",
          "attrs": {
            "value": "2000"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "esp",
            "type": "wokwi-esp32-devkit-v1",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "sonar1",
            "type": "wokwi-hc-sr04",
            "top": 20,
            "left": 300,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 170,
            "left": 300,
            "attrs": {
              "value": "1000"
            }
          },
          {
            "id": "r2",
            "type": "wokwi-resistor",
            "top": 230,
            "left": 300,
            "attrs": {
              "value": "2000"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "HC-SR04 requires 5 V (`VIN` USB rail) and outputs a 5 V pulse on `ECHO`. Wiring `ECHO` straight into ESP32 `D18` exceeds the chip's 3.3 V limit and risks pin damage. Placing 1 kΩ (`R1`) in series from `ECHO` to `D18` and 2 kΩ (`R2`) from `D18` to `GND` divides 5 V down to two-thirds: 3.33 V.",
        "formula": "V_out = V_in × R2 / (R1 + R2) = 5 × 2000 / (1000 + 2000) = 3.33 V",
        "terms": [
          {
            "term": "Voltage Divider",
            "definition": "Two series resistors splitting input voltage proportionally to the lower resistor's fraction."
          },
          {
            "term": "VIN (USB 5 V)",
            "definition": "Supplies 5 V from USB while ESP32 GPIOs must remain <= 3.4 V."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "Why can ESP32 `D5` drive HC-SR04 `TRIG` directly without a divider while `ECHO` returning to `D18` needs a divider?",
        "choices": [
          "TRIG accepts 3.3 V as valid HIGH input, whereas 5 V ECHO exceeds ESP32's 3.3 V GPIO limit",
          "TRIG is analog while ECHO is negative voltage",
          "D5 is internally 5 V tolerant only on odd numbers"
        ],
        "correctIndex": 0,
        "explanation": "Most 5 V TTL inputs interpret 3.3 V as HIGH safely, so ESP32->sensor works, while 5 V->ESP32 requires stepping down."
      },
      "calculate": {
        "question": "With 5 V on `ECHO`, `R1 = 1 kΩ` (top) and `R2 = 2 kΩ` (bottom to GND), what voltage appears at `esp:D18`?",
        "answer": 3.33,
        "unit": "V",
        "tolerance": 0.1,
        "working": "V_out = 5 × (2000 / (1000 + 2000)) = 5 × 2/3 = 3.33 V."
      },
      "wiringSteps": [
        {
          "from": "sonar1:VCC",
          "to": "esp:VIN",
          "color": "red",
          "fromPrompt": "Click HC-SR04 VCC",
          "toPrompt": "Click ESP32 VIN (5 V USB)",
          "why": "Powers the 5 V ultrasonic module."
        },
        {
          "from": "sonar1:GND",
          "to": "esp:GND.1",
          "color": "black",
          "fromPrompt": "Click HC-SR04 GND",
          "toPrompt": "Click ESP32 GND.1",
          "why": "Establishes common ground reference."
        },
        {
          "from": "esp:D5",
          "to": "sonar1:TRIG",
          "color": "blue",
          "fromPrompt": "Click ESP32 D5",
          "toPrompt": "Click HC-SR04 TRIG",
          "why": "3.3 V trigger pulse drives TRIG cleanly."
        },
        {
          "from": "sonar1:ECHO",
          "to": "r1:1",
          "color": "orange",
          "fromPrompt": "Click HC-SR04 ECHO (5 V)",
          "toPrompt": "Click 1 kΩ r1:1",
          "why": "Feeds 5 V ECHO into top of voltage divider."
        },
        {
          "from": "r1:2",
          "to": "esp:D18",
          "color": "yellow",
          "fromPrompt": "Click 1 kΩ r1:2",
          "toPrompt": "Click ESP32 D18",
          "why": "Delivers safe divided 3.33 V signal into D18."
        },
        {
          "from": "esp:D18",
          "to": "r2:1",
          "color": "yellow",
          "fromPrompt": "Click ESP32 D18",
          "toPrompt": "Click 2 kΩ r2:1",
          "why": "Links divider midpoint to lower resistor."
        },
        {
          "from": "r2:2",
          "to": "esp:GND.2",
          "color": "black",
          "fromPrompt": "Click 2 kΩ r2:2",
          "toPrompt": "Click ESP32 GND.2",
          "why": "Completes divider to ground."
        }
      ],
      "starterCode": "void setup() {\n  Serial.begin(115200);\n  pinMode(5, OUTPUT);\n  // TODO: configure GPIO 18 as ECHO input\n}\n\nvoid loop() {\n  digitalWrite(5, LOW); delayMicroseconds(2);\n  digitalWrite(5, HIGH); delayMicroseconds(10); digitalWrite(5, LOW);\n  // TODO: print pulseIn(18, HIGH, 30000) / 58\n  delay(200);\n}\n",
      "solutionCode": "void setup() {\n  Serial.begin(115200);\n  pinMode(5, OUTPUT);\n  pinMode(18, INPUT);\n}\n\nvoid loop() {\n  digitalWrite(5, LOW); delayMicroseconds(2);\n  digitalWrite(5, HIGH); delayMicroseconds(10); digitalWrite(5, LOW);\n  Serial.println(pulseIn(18, HIGH, 30000) / 58);\n  delay(200);\n}\n",
      "measure": {
        "probePoints": [
          "esp:D18",
          "esp:GND.2"
        ],
        "expectedReadings": [
          {
            "metric": "divided_echo_v",
            "min": 3,
            "max": 3.4
          }
        ],
        "prompt": "Verify `esp:D18` solved node voltage is <= 3.4 V (3.33 V) with 1 kΩ + 2 kΩ divider."
      },
      "explain": {
        "prompt": "Why does the lower resistor `R2`'s share of `(R1 + R2)` control the voltage on ESP32 D18?",
        "keyConcepts": [
          "same current flows through R1 and R2",
          "V_out equals current times R2"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "esp",
            "type": "wokwi-esp32-devkit-v1",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "sonar1",
            "type": "wokwi-hc-sr04",
            "top": 20,
            "left": 300,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 170,
            "left": 300,
            "attrs": {
              "value": "1000"
            }
          },
          {
            "id": "r2",
            "type": "wokwi-resistor",
            "top": 230,
            "left": 300,
            "attrs": {
              "value": "2000"
            }
          }
        ],
        "connections": [
          [
            "sonar1:VCC",
            "esp:VIN",
            "red",
            []
          ],
          [
            "sonar1:GND",
            "esp:GND.1",
            "black",
            []
          ],
          [
            "esp:D5",
            "sonar1:TRIG",
            "blue",
            []
          ],
          [
            "sonar1:ECHO",
            "esp:D18",
            "orange",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Find another standard pair of resistor values (`R1`, `R2`) that steps 5 V down into the safe 3.0–3.4 V band on `D18` (e.g. `10kΩ` + `20kΩ` or `1.8kΩ` + `3.3kΩ`).",
        "acceptanceRules": [
          "Solved divider voltage at esp:D18 between 2.8 V and 3.4 V"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Check the solved voltage on `esp:D18` and trace `sonar1:ECHO`.",
        "A resistor divider splits 5 V so `R2 / (R1 + R2) <= 0.66` keeps `D18` safely below 3.4 V.",
        "Route `ECHO -> r1:1`, `r1:2 -> esp:D18 -> r2:1`, `r2:2 -> esp:GND.2`. Practice: try 10 kΩ and 20 kΩ."
      ],
      "commonMistakes": [
        "Wiring 5V HC-SR04 ECHO directly into ESP32 D18",
        "Putting R1 (1k) and R2 (2k) in swapped positions yielding only 1.67V"
      ],
      "leftPane": {
        "questionPrompt": "Step 5 V HC-SR04 ECHO down to <= 3.4 V on ESP32 D18 using a 1 kΩ + 2 kΩ resistor divider.",
        "terminalCards": [
          {
            "partType": "wokwi-hc-sr04",
            "title": "5V HC-SR04 ECHO Level Shift",
            "physicalRule": "VCC->VIN (5V), TRIG<-D5 (3.3V), ECHO (5V) -> 1k -> D18 -> 2k -> GND.",
            "pins": [
              "VCC",
              "TRIG",
              "ECHO",
              "GND"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "Two series resistors divide 5V ECHO proportionally: V_out = 5 * R2/(R1+R2).",
            "formula": "5 * 2000 / 3000 = 3.33 V"
          },
          "calculate": {
            "prompt": "Divider output voltage at D18 (V)?",
            "expectedValue": 3.33,
            "unit": "V",
            "tolerance": 0.1
          },
          "build": {
            "instructions": [
              "Wire VIN->VCC, GND->GND.1, D5->TRIG, and ECHO -> 1k -> D18 -> 2k -> GND.2."
            ]
          },
          "measure": {
            "probePoints": [
              "esp:D18",
              "esp:GND.2"
            ],
            "expectedReadings": [
              {
                "metric": "divided_echo_v",
                "min": 3,
                "max": 3.4
              }
            ]
          },
          "explain": {
            "prompt": "How does R2 determine D18 voltage?",
            "keyConcepts": [
              "fraction of total resistance to ground"
            ]
          },
          "fixFault": {
            "faultDescription": "ECHO is wired straight into `esp:D18` without the 1k/2k divider.",
            "expectedDiagnosis": "Insert 1 kΩ top and 2 kΩ bottom divider."
          },
          "challenge": {
            "prompt": "Pick an alternate safe divider pair keeping D18 <= 3.4 V.",
            "acceptanceRules": [
              "D18 <= 3.4 V"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Check the solved voltage on `esp:D18` and trace `sonar1:ECHO`.",
          "A resistor divider splits 5 V so `R2 / (R1 + R2) <= 0.66` keeps `D18` safely below 3.4 V.",
          "Route `ECHO -> r1:1`, `r1:2 -> esp:D18 -> r2:1`, `r2:2 -> esp:GND.2`. Practice: try 10 kΩ and 20 kΩ."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Direct 5V ECHO into D18"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-esp32-devkit-v1",
            "wokwi-hc-sr04",
            "wokwi-resistor"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "esp",
                "type": "wokwi-esp32-devkit-v1",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "sonar1",
                "type": "wokwi-hc-sr04",
                "top": 20,
                "left": 300,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 170,
                "left": 300,
                "attrs": {
                  "value": "1000"
                }
              },
              {
                "id": "r2",
                "type": "wokwi-resistor",
                "top": 230,
                "left": 300,
                "attrs": {
                  "value": "2000"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "sonar1:VCC",
              "esp:VIN",
              "red",
              []
            ],
            [
              "sonar1:GND",
              "esp:GND.1",
              "black",
              []
            ],
            [
              "esp:D5",
              "sonar1:TRIG",
              "blue",
              []
            ],
            [
              "sonar1:ECHO",
              "r1:1",
              "orange",
              []
            ],
            [
              "r1:2",
              "esp:D18",
              "yellow",
              []
            ],
            [
              "esp:D18",
              "r2:1",
              "yellow",
              []
            ],
            [
              "r2:2",
              "esp:GND.2",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "sonar1:VCC",
              "to": "esp:VIN",
              "color": "red",
              "fromPrompt": "Click HC-SR04 VCC",
              "toPrompt": "Click ESP32 VIN (5 V USB)",
              "why": "Powers the 5 V ultrasonic module."
            },
            {
              "from": "sonar1:GND",
              "to": "esp:GND.1",
              "color": "black",
              "fromPrompt": "Click HC-SR04 GND",
              "toPrompt": "Click ESP32 GND.1",
              "why": "Establishes common ground reference."
            },
            {
              "from": "esp:D5",
              "to": "sonar1:TRIG",
              "color": "blue",
              "fromPrompt": "Click ESP32 D5",
              "toPrompt": "Click HC-SR04 TRIG",
              "why": "3.3 V trigger pulse drives TRIG cleanly."
            },
            {
              "from": "sonar1:ECHO",
              "to": "r1:1",
              "color": "orange",
              "fromPrompt": "Click HC-SR04 ECHO (5 V)",
              "toPrompt": "Click 1 kΩ r1:1",
              "why": "Feeds 5 V ECHO into top of voltage divider."
            },
            {
              "from": "r1:2",
              "to": "esp:D18",
              "color": "yellow",
              "fromPrompt": "Click 1 kΩ r1:2",
              "toPrompt": "Click ESP32 D18",
              "why": "Delivers safe divided 3.33 V signal into D18."
            },
            {
              "from": "esp:D18",
              "to": "r2:1",
              "color": "yellow",
              "fromPrompt": "Click ESP32 D18",
              "toPrompt": "Click 2 kΩ r2:1",
              "why": "Links divider midpoint to lower resistor."
            },
            {
              "from": "r2:2",
              "to": "esp:GND.2",
              "color": "black",
              "fromPrompt": "Click 2 kΩ r2:2",
              "toPrompt": "Click ESP32 GND.2",
              "why": "Completes divider to ground."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "esp",
                "type": "wokwi-esp32-devkit-v1",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "sonar1",
                "type": "wokwi-hc-sr04",
                "top": 20,
                "left": 300,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 170,
                "left": 300,
                "attrs": {
                  "value": "1000"
                }
              },
              {
                "id": "r2",
                "type": "wokwi-resistor",
                "top": 230,
                "left": 300,
                "attrs": {
                  "value": "2000"
                }
              }
            ],
            "connections": [
              [
                "sonar1:VCC",
                "esp:VIN",
                "red",
                []
              ],
              [
                "sonar1:GND",
                "esp:GND.1",
                "black",
                []
              ],
              [
                "esp:D5",
                "sonar1:TRIG",
                "blue",
                []
              ],
              [
                "sonar1:ECHO",
                "esp:D18",
                "orange",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "esp32_divider.ino",
              "starterCode": "void setup() {\n  Serial.begin(115200);\n  pinMode(5, OUTPUT);\n  // TODO: configure GPIO 18 as ECHO input\n}\n\nvoid loop() {\n  digitalWrite(5, LOW); delayMicroseconds(2);\n  digitalWrite(5, HIGH); delayMicroseconds(10); digitalWrite(5, LOW);\n  // TODO: print pulseIn(18, HIGH, 30000) / 58\n  delay(200);\n}\n",
              "solutionCode": "void setup() {\n  Serial.begin(115200);\n  pinMode(5, OUTPUT);\n  pinMode(18, INPUT);\n}\n\nvoid loop() {\n  digitalWrite(5, LOW); delayMicroseconds(2);\n  digitalWrite(5, HIGH); delayMicroseconds(10); digitalWrite(5, LOW);\n  Serial.println(pulseIn(18, HIGH, 30000) / 58);\n  delay(200);\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "esp",
            "pin": "D5",
            "state": "OUTPUT"
          },
          {
            "partId": "esp",
            "pin": "D18",
            "state": "INPUT"
          }
        ]
      }
    },
    {
      "id": "m8-l3-esp32-adc-pwm",
      "wave": 3,
      "module": 8,
      "order": 3,
      "title": "ESP32 12-Bit ADC & LEDC PWM Dimming",
      "level": "intermediate",
      "estimatedMinutes": 20,
      "board": "wokwi-esp32-devkit-v1",
      "fqbn": "esp32:esp32:esp32",
      "runtime": "scripted",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Power an analog potentiometer from `3V3` (never `VIN`/5 V) into input-only ADC pin `D34`.",
        "Use Arduino-ESP32 3.x APIs `ledcAttach(pin, freq, res)` and `ledcWrite(pin, duty)` to scale 12-bit ADC values (0–4095) onto 8-bit PWM (0–255)."
      ],
      "prerequisites": [
        "m8-l2-esp32-voltage-divider"
      ],
      "parts": [
        {
          "id": "esp",
          "type": "wokwi-esp32-devkit-v1",
          "label": "ESP32 DevKit v1 (3.3V)"
        },
        {
          "id": "pot1",
          "type": "wokwi-potentiometer",
          "label": "Potentiometer (3.3V)"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "220 Ω Resistor",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "PWM LED (D2)",
          "attrs": {
            "color": "red"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "esp",
            "type": "wokwi-esp32-devkit-v1",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "pot1",
            "type": "wokwi-potentiometer",
            "top": 20,
            "left": 320,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 180,
            "left": 310,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 230,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "ESP32 ADCs have 12-bit resolution (`0` to `4095`) referenced to `3.3 V`. Meanwhile, ESP32 Arduino core 3.x replaces Uno's `analogWrite` with the LEDC hardware PWM driver: `ledcAttach(2, 5000, 8)` sets up GPIO 2 at 5 kHz and 8-bit duty (`0–255`), so dividing `analogRead(34)` by 16 (`4095 / 16 ≈ 255`) maps smoothly.",
        "formula": "ADC_max = 2^12 - 1 = 4095  |  Duty_8bit = analogRead(34) / 16",
        "terms": [
          {
            "term": "12-bit ADC",
            "definition": "2^12 = 4096 discrete steps (0..4095) across 0–3.3 V."
          },
          {
            "term": "ledcAttach / ledcWrite (Core 3.x)",
            "definition": "Attaches pin directly to LEDC PWM frequency and bit resolution."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "If `pot1:VCC` is accidentally wired to ESP32 `VIN` (5 V) instead of `3V3`, what happens when you turn the knob past two-thirds?",
        "choices": [
          "Wiper voltage rises above 3.3 V (up to 5 V), clipping ADC readings and risking damage to D34",
          "The LED switches color from red to blue automatically",
          "ADC resolution doubles from 12-bit to 24-bit"
        ],
        "correctIndex": 0,
        "explanation": "ESP32 GPIOs tolerate 3.3 V maximum; powering the potentiometer from 5 V VIN exposes D34 to up to 5 V."
      },
      "calculate": {
        "question": "What is the maximum integer reading of ESP32's 12-bit ADC (`0..N`)?",
        "answer": 4095,
        "unit": "counts",
        "tolerance": 0,
        "working": "2^12 - 1 = 4096 - 1 = 4095."
      },
      "wiringSteps": [
        {
          "from": "pot1:VCC",
          "to": "esp:3V3",
          "color": "red",
          "fromPrompt": "Click pot1 VCC",
          "toPrompt": "Click ESP32 3V3",
          "why": "References potentiometer wiper strictly within 3.3 V."
        },
        {
          "from": "pot1:GND",
          "to": "esp:GND.1",
          "color": "black",
          "fromPrompt": "Click pot1 GND",
          "toPrompt": "Click ESP32 GND.1",
          "why": "Ground end of potentiometer."
        },
        {
          "from": "pot1:SIG",
          "to": "esp:D34",
          "color": "yellow",
          "fromPrompt": "Click pot1 SIG",
          "toPrompt": "Click ESP32 D34 (ADC1)",
          "why": "Reads 12-bit analog voltage on input-only ADC1 pin D34."
        },
        {
          "from": "esp:D2",
          "to": "r1:1",
          "color": "blue",
          "fromPrompt": "Click ESP32 D2",
          "toPrompt": "Click 220 Ω r1:1",
          "why": "LEDC PWM channel output on GPIO 2."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "orange",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click LED Anode (led1:A)",
          "why": "Limits current on 3.3 V LED branch."
        },
        {
          "from": "led1:C",
          "to": "esp:GND.2",
          "color": "black",
          "fromPrompt": "Click LED Cathode (led1:C)",
          "toPrompt": "Click ESP32 GND.2",
          "why": "Completes LED ground path."
        }
      ],
      "starterCode": "void setup() {\n  // TODO: attach pin 2 at 5000 Hz, 8-bit resolution using ledcAttach()\n}\n\nvoid loop() {\n  // TODO: read 12-bit analogRead(34) and scale to 8-bit ledcWrite(2, ...)\n  delay(10);\n}\n",
      "solutionCode": "void setup() {\n  ledcAttach(2, 5000, 8);\n}\n\nvoid loop() {\n  ledcWrite(2, analogRead(34) / 16);\n  delay(10);\n}\n",
      "measure": {
        "probePoints": [
          "pot1:SIG",
          "esp:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "pot_max_v",
            "min": 3.2,
            "max": 3.35
          }
        ],
        "prompt": "Confirm `pot1:VCC` uses `esp:3V3` (never `VIN`) and `ledcAttach/ledcWrite` targets pin 2."
      },
      "explain": {
        "prompt": "Why do we divide 12-bit `analogRead(34)` by 16 before calling `ledcWrite(2, duty)` configured with 8-bit resolution?",
        "keyConcepts": [
          "12 bits (4096) down to 8 bits (256) shifts right 4 bits (/ 16)"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "esp",
            "type": "wokwi-esp32-devkit-v1",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "pot1",
            "type": "wokwi-potentiometer",
            "top": 20,
            "left": 320,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 180,
            "left": 310,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 230,
            "left": 410,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": [
          [
            "pot1:VCC",
            "esp:VIN",
            "red",
            []
          ],
          [
            "pot1:GND",
            "esp:GND.1",
            "black",
            []
          ],
          [
            "pot1:SIG",
            "esp:D34",
            "yellow",
            []
          ],
          [
            "esp:D2",
            "r1:1",
            "blue",
            []
          ],
          [
            "r1:2",
            "led1:A",
            "orange",
            []
          ],
          [
            "led1:C",
            "esp:GND.2",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Invert the fade (`255 - analogRead(34) / 16`) so turning clockwise dims the LED.",
        "acceptanceRules": [
          "Uses Arduino-ESP32 3.x ledcAttach + ledcWrite",
          "Inverts 8-bit duty"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Trace the red power wire feeding `pot1:VCC`.",
        "ESP32 pins tolerate 3.3 V max; `VIN` supplies 5 V USB power.",
        "Move `pot1:VCC` from `esp:VIN` to `esp:3V3`. Practice: invert LED brightness using `255 - analogRead(34) / 16`."
      ],
      "commonMistakes": [
        "Powering analog pot from 5V VIN instead of 3V3",
        "Using deprecated core 2.x ledcSetup/ledcAttachPin instead of core 3.x ledcAttach"
      ],
      "leftPane": {
        "questionPrompt": "Read 12-bit ADC (`D34`, `0–4095`) on a `3V3` pot and dim GPIO `D2` using ESP32 Core 3.x `ledcAttach` / `ledcWrite`.",
        "terminalCards": [
          {
            "partType": "wokwi-potentiometer",
            "title": "3.3V Analog Potentiometer",
            "physicalRule": "VCC->3V3 (not VIN!), GND->GND.1, SIG->D34 (input-only ADC1).",
            "pins": [
              "VCC",
              "SIG",
              "GND"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "12-bit ADC maps 0–3.3V to 0–4095; ledcAttach(2, 5000, 8) drives 8-bit hardware PWM.",
            "formula": "2^12 - 1 = 4095"
          },
          "calculate": {
            "prompt": "Maximum count of 12-bit ESP32 ADC?",
            "expectedValue": 4095,
            "unit": "counts",
            "tolerance": 0
          },
          "build": {
            "instructions": [
              "Wire pot VCC->3V3, GND->GND.1, SIG->D34; D2->R220->LED->GND.2.",
              "Write ledcAttach/ledcWrite loop."
            ]
          },
          "measure": {
            "probePoints": [
              "pot1:SIG",
              "esp:GND.1"
            ],
            "expectedReadings": [
              {
                "metric": "pot_max_v",
                "min": 3.2,
                "max": 3.35
              }
            ]
          },
          "explain": {
            "prompt": "Why divide analogRead(34) by 16?",
            "keyConcepts": [
              "scales 4095 down to 255 for 8-bit PWM"
            ]
          },
          "fixFault": {
            "faultDescription": "Potentiometer `VCC` is powered from 5 V `esp:VIN` instead of `esp:3V3`.",
            "expectedDiagnosis": "Move `pot1:VCC` to `esp:3V3`."
          },
          "challenge": {
            "prompt": "Invert PWM fade direction (`255 - ...`).",
            "acceptanceRules": [
              "Inverted 8-bit duty"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Trace the red power wire feeding `pot1:VCC`.",
          "ESP32 pins tolerate 3.3 V max; `VIN` supplies 5 V USB power.",
          "Move `pot1:VCC` from `esp:VIN` to `esp:3V3`. Practice: invert LED brightness using `255 - analogRead(34) / 16`."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Potentiometer connected to 5V VIN"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-esp32-devkit-v1",
            "wokwi-potentiometer",
            "wokwi-resistor",
            "wokwi-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "esp",
                "type": "wokwi-esp32-devkit-v1",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "pot1",
                "type": "wokwi-potentiometer",
                "top": 20,
                "left": 320,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 180,
                "left": 310,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 230,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "pot1:VCC",
              "esp:3V3",
              "red",
              []
            ],
            [
              "pot1:GND",
              "esp:GND.1",
              "black",
              []
            ],
            [
              "pot1:SIG",
              "esp:D34",
              "yellow",
              []
            ],
            [
              "esp:D2",
              "r1:1",
              "blue",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "orange",
              []
            ],
            [
              "led1:C",
              "esp:GND.2",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "pot1:VCC",
              "to": "esp:3V3",
              "color": "red",
              "fromPrompt": "Click pot1 VCC",
              "toPrompt": "Click ESP32 3V3",
              "why": "References potentiometer wiper strictly within 3.3 V."
            },
            {
              "from": "pot1:GND",
              "to": "esp:GND.1",
              "color": "black",
              "fromPrompt": "Click pot1 GND",
              "toPrompt": "Click ESP32 GND.1",
              "why": "Ground end of potentiometer."
            },
            {
              "from": "pot1:SIG",
              "to": "esp:D34",
              "color": "yellow",
              "fromPrompt": "Click pot1 SIG",
              "toPrompt": "Click ESP32 D34 (ADC1)",
              "why": "Reads 12-bit analog voltage on input-only ADC1 pin D34."
            },
            {
              "from": "esp:D2",
              "to": "r1:1",
              "color": "blue",
              "fromPrompt": "Click ESP32 D2",
              "toPrompt": "Click 220 Ω r1:1",
              "why": "LEDC PWM channel output on GPIO 2."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "orange",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click LED Anode (led1:A)",
              "why": "Limits current on 3.3 V LED branch."
            },
            {
              "from": "led1:C",
              "to": "esp:GND.2",
              "color": "black",
              "fromPrompt": "Click LED Cathode (led1:C)",
              "toPrompt": "Click ESP32 GND.2",
              "why": "Completes LED ground path."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "esp",
                "type": "wokwi-esp32-devkit-v1",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "pot1",
                "type": "wokwi-potentiometer",
                "top": 20,
                "left": 320,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 180,
                "left": 310,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 230,
                "left": 410,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": [
              [
                "pot1:VCC",
                "esp:VIN",
                "red",
                []
              ],
              [
                "pot1:GND",
                "esp:GND.1",
                "black",
                []
              ],
              [
                "pot1:SIG",
                "esp:D34",
                "yellow",
                []
              ],
              [
                "esp:D2",
                "r1:1",
                "blue",
                []
              ],
              [
                "r1:2",
                "led1:A",
                "orange",
                []
              ],
              [
                "led1:C",
                "esp:GND.2",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "esp32_adc_ledc.ino",
              "starterCode": "void setup() {\n  // TODO: attach pin 2 at 5000 Hz, 8-bit resolution using ledcAttach()\n}\n\nvoid loop() {\n  // TODO: read 12-bit analogRead(34) and scale to 8-bit ledcWrite(2, ...)\n  delay(10);\n}\n",
              "solutionCode": "void setup() {\n  ledcAttach(2, 5000, 8);\n}\n\nvoid loop() {\n  ledcWrite(2, analogRead(34) / 16);\n  delay(10);\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "esp",
            "pin": "D34",
            "state": "INPUT"
          },
          {
            "partId": "esp",
            "pin": "D2",
            "state": "PWM_OR_TOGGLE"
          }
        ]
      }
    },
    {
      "id": "m9-l1-wifi-web-led",
      "wave": 3,
      "module": 9,
      "order": 1,
      "title": "Wi-Fi Access Point & Web Server LED",
      "level": "intermediate",
      "estimatedMinutes": 25,
      "board": "wokwi-esp32-devkit-v1",
      "fqbn": "esp32:esp32:esp32",
      "runtime": "scripted",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Host an ESP32 Wi-Fi soft-AP (`SimuIDE-Lab`) and serve HTTP `/`, `/on`, and `/off` routes using `WebServer`.",
        "Remember that `server.handleClient()` must be polled inside `loop()` to answer browser requests."
      ],
      "prerequisites": [
        "m8-l3-esp32-adc-pwm"
      ],
      "parts": [
        {
          "id": "esp",
          "type": "wokwi-esp32-devkit-v1",
          "label": "ESP32 DevKit v1"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "220 Ω Resistor",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "Web LED (D2)",
          "attrs": {
            "color": "red"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "esp",
            "type": "wokwi-esp32-devkit-v1",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 40,
            "left": 310,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 100,
            "left": 390,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "`WiFi.softAP()` makes the ESP32 broadcast its own local Wi-Fi network without needing an external router. An embedded HTTP server listens on port 80, maps URL paths (`/on`, `/off`) to callback handlers, and relies on `server.handleClient()` inside `loop()` to process incoming client connections.",
        "formula": "Default ESP32 soft-AP Gateway IP = 192.168.4.1  |  HTTP Port = 80",
        "terms": [
          {
            "term": "Soft-AP (Access Point)",
            "definition": "ESP32 acts as a Wi-Fi hotspot so a phone or laptop connects directly to it."
          },
          {
            "term": "server.handleClient()",
            "definition": "Non-blocking polling function inside `loop()` that answers queued HTTP requests."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "If your ESP32 soft-AP connects to your phone cleanly, why does browsing to `http://192.168.4.1` hang forever when `server.handleClient();` is omitted from `loop()`?",
        "choices": [
          "The WebServer queue is never polled or dispatched inside `loop()`",
          "HTTP uses UDP port 53 instead of port 80",
          "WiFi.softAP() disables GPIO 2 output permanently"
        ],
        "correctIndex": 0,
        "explanation": "On ESP32 `WebServer`, `server.begin()` opens the TCP socket, but `server.handleClient()` inside `loop()` must service incoming requests."
      },
      "calculate": {
        "question": "What default IPv4 gateway address does `WiFi.softAP()` assign to the ESP32?",
        "answer": "192.168.4.1",
        "unit": "IPv4",
        "tolerance": 0,
        "working": "Espressif Arduino-ESP32 `WiFi.softAP()` defaults to gateway IP `192.168.4.1` (subnet `255.255.255.0`)."
      },
      "wiringSteps": [
        {
          "from": "esp:D2",
          "to": "r1:1",
          "color": "blue",
          "fromPrompt": "Click ESP32 D2",
          "toPrompt": "Click 220 Ω r1:1",
          "why": "D2 switches the web-controlled LED."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "orange",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click led1:A",
          "why": "Limits current to ~5.9 mA."
        },
        {
          "from": "led1:C",
          "to": "esp:GND.1",
          "color": "black",
          "fromPrompt": "Click led1:C",
          "toPrompt": "Click ESP32 GND.1",
          "why": "Completes ground return."
        }
      ],
      "starterCode": "#include <WiFi.h>\n#include <WebServer.h>\nWebServer server(80);\n\nvoid page() { server.send(200, \"text/html\", \"<a href='/on'>On</a> <a href='/off'>Off</a>\"); }\n\nvoid setup() {\n  pinMode(2, OUTPUT);\n  WiFi.softAP(\"SimuIDE-Lab\", \"demo-pass-123\");\n  // TODO: register '/', '/on', '/off' routes and start server\n}\n\nvoid loop() {\n  // TODO: poll incoming HTTP client connections\n}\n",
      "solutionCode": "#include <WiFi.h>\n#include <WebServer.h>\nWebServer server(80);\n\nvoid page() { server.send(200, \"text/html\", \"<a href='/on'>On</a> <a href='/off'>Off</a>\"); }\n\nvoid setup() {\n  pinMode(2, OUTPUT);\n  WiFi.softAP(\"SimuIDE-Lab\", \"demo-pass-123\");\n  server.on(\"/\", page);\n  server.on(\"/on\", [] { digitalWrite(2, HIGH); page(); });\n  server.on(\"/off\", [] { digitalWrite(2, LOW); page(); });\n  server.begin();\n}\n\nvoid loop() {\n  server.handleClient();\n}\n",
      "faultCode": "#include <WiFi.h>\n#include <WebServer.h>\nWebServer server(80);\n\nvoid page() { server.send(200, \"text/html\", \"<a href='/on'>On</a> <a href='/off'>Off</a>\"); }\n\nvoid setup() {\n  pinMode(2, OUTPUT);\n  WiFi.softAP(\"SimuIDE-Lab\", \"demo-pass-123\");\n  server.on(\"/\", page);\n  server.on(\"/on\", [] { digitalWrite(2, HIGH); page(); });\n  server.on(\"/off\", [] { digitalWrite(2, LOW); page(); });\n  server.begin();\n}\n\nvoid loop() {\n}\n",
      "measure": {
        "probePoints": [
          "esp:D2",
          "esp:GND.1"
        ],
        "expectedReadings": [
          {
            "metric": "web_led_v",
            "min": 3.1,
            "max": 3.4
          }
        ],
        "prompt": "Use the labelled Phone Browser Demo panel to tap On/Off and verify static HTTP route coverage."
      },
      "explain": {
        "prompt": "Why does omitting `server.handleClient()` break HTTP routes even though `WiFi.softAP()` succeeds?",
        "keyConcepts": [
          "single-core Arduino loop must poll handleClient",
          "routes registered in setup need loop service"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "esp",
            "type": "wokwi-esp32-devkit-v1",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 40,
            "left": 310,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 100,
            "left": 390,
            "attrs": {
              "color": "red"
            }
          }
        ],
        "connections": [
          [
            "esp:D2",
            "r1:1",
            "blue",
            []
          ],
          [
            "r1:2",
            "led1:A",
            "orange",
            []
          ],
          [
            "led1:C",
            "esp:GND.1",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Show the current LED ON/OFF state dynamically inside `page()` HTML.",
        "acceptanceRules": [
          "Renders current digitalRead(2) state in HTML response"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Read `loop()` carefully.",
        "The HTTP server must be polled continuously inside `loop()` to answer requests.",
        "Call `server.handleClient();` in `loop()`. Practice: include LED ON/OFF text inside `page()`."
      ],
      "commonMistakes": [
        "Omitting server.handleClient() in loop()",
        "Forgetting server.begin() in setup()"
      ],
      "leftPane": {
        "questionPrompt": "Build a demo ESP32 Wi-Fi access point (`192.168.4.1`) with `/on` and `/off` HTTP routes controlling D2.",
        "terminalCards": [
          {
            "partType": "wokwi-esp32-devkit-v1",
            "title": "ESP32 Soft-AP + LED",
            "physicalRule": "Demo preview: ESP32 firmware is statically checked; phone panel illustrates HTTP /on and /off requests.",
            "pins": [
              "D2",
              "GND.1"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "WiFi.softAP hosts a local hotspot at 192.168.4.1; WebServer serves HTTP routes polled by handleClient().",
            "formula": "Default AP IP = 192.168.4.1"
          },
          "calculate": {
            "prompt": "Default ESP32 soft-AP IP address?",
            "expectedValue": "192.168.4.1",
            "unit": "IPv4",
            "tolerance": 0
          },
          "build": {
            "instructions": [
              "Wire D2 -> r1 -> led1 -> GND.1.",
              "Define server.on('/', '/on', '/off') and server.handleClient()."
            ]
          },
          "measure": {
            "probePoints": [
              "esp:D2",
              "esp:GND.1"
            ],
            "expectedReadings": [
              {
                "metric": "web_led_v",
                "min": 3.1,
                "max": 3.4
              }
            ]
          },
          "explain": {
            "prompt": "Why poll handleClient() inside loop()?",
            "keyConcepts": [
              "services queued TCP HTTP clients"
            ]
          },
          "fixFault": {
            "faultDescription": "`server.handleClient()` is missing from `loop()`, so HTTP routes never fire.",
            "expectedDiagnosis": "Add `server.handleClient();` inside `loop()`."
          },
          "challenge": {
            "prompt": "Include live LED state in HTML `page()`.",
            "acceptanceRules": [
              "HTML shows LED ON or OFF"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Read `loop()` carefully.",
          "The HTTP server must be polled continuously inside `loop()` to answer requests.",
          "Call `server.handleClient();` in `loop()`. Practice: include LED ON/OFF text inside `page()`."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Missing server.handleClient()"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-esp32-devkit-v1",
            "wokwi-resistor",
            "wokwi-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "esp",
                "type": "wokwi-esp32-devkit-v1",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 40,
                "left": 310,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 100,
                "left": 390,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "esp:D2",
              "r1:1",
              "blue",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "orange",
              []
            ],
            [
              "led1:C",
              "esp:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "esp:D2",
              "to": "r1:1",
              "color": "blue",
              "fromPrompt": "Click ESP32 D2",
              "toPrompt": "Click 220 Ω r1:1",
              "why": "D2 switches the web-controlled LED."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "orange",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click led1:A",
              "why": "Limits current to ~5.9 mA."
            },
            {
              "from": "led1:C",
              "to": "esp:GND.1",
              "color": "black",
              "fromPrompt": "Click led1:C",
              "toPrompt": "Click ESP32 GND.1",
              "why": "Completes ground return."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "esp",
                "type": "wokwi-esp32-devkit-v1",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 40,
                "left": 310,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 100,
                "left": 390,
                "attrs": {
                  "color": "red"
                }
              }
            ],
            "connections": [
              [
                "esp:D2",
                "r1:1",
                "blue",
                []
              ],
              [
                "r1:2",
                "led1:A",
                "orange",
                []
              ],
              [
                "led1:C",
                "esp:GND.1",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "esp32_web_led.ino",
              "starterCode": "#include <WiFi.h>\n#include <WebServer.h>\nWebServer server(80);\n\nvoid page() { server.send(200, \"text/html\", \"<a href='/on'>On</a> <a href='/off'>Off</a>\"); }\n\nvoid setup() {\n  pinMode(2, OUTPUT);\n  WiFi.softAP(\"SimuIDE-Lab\", \"demo-pass-123\");\n  // TODO: register '/', '/on', '/off' routes and start server\n}\n\nvoid loop() {\n  // TODO: poll incoming HTTP client connections\n}\n",
              "solutionCode": "#include <WiFi.h>\n#include <WebServer.h>\nWebServer server(80);\n\nvoid page() { server.send(200, \"text/html\", \"<a href='/on'>On</a> <a href='/off'>Off</a>\"); }\n\nvoid setup() {\n  pinMode(2, OUTPUT);\n  WiFi.softAP(\"SimuIDE-Lab\", \"demo-pass-123\");\n  server.on(\"/\", page);\n  server.on(\"/on\", [] { digitalWrite(2, HIGH); page(); });\n  server.on(\"/off\", [] { digitalWrite(2, LOW); page(); });\n  server.begin();\n}\n\nvoid loop() {\n  server.handleClient();\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "esp",
            "pin": "D2",
            "state": "OUTPUT"
          }
        ]
      }
    },
    {
      "id": "m9-l2-camera-doorbell",
      "wave": 3,
      "module": 9,
      "order": 2,
      "title": "Camera Smart Doorbell & Frame Memory",
      "level": "advanced",
      "estimatedMinutes": 25,
      "board": "wokwi-esp32-devkit-v1",
      "fqbn": "esp32:esp32:esp32",
      "runtime": "scripted",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Calculate raw RGB565 frame buffer memory (320×240 × 2 bytes = 153,600 bytes) and why camera boards rely on PSRAM or JPEG compression.",
        "Wire a doorbell button with `INPUT_PULLUP` (`D13 -> btn1 -> GND`) and camera trigger module cleanly, keeping local browser camera captures in RAM only."
      ],
      "prerequisites": [
        "m9-l1-wifi-web-led"
      ],
      "parts": [
        {
          "id": "esp",
          "type": "wokwi-esp32-devkit-v1",
          "label": "ESP32 DevKit v1"
        },
        {
          "id": "cam1",
          "type": "custom-camera-module",
          "label": "Camera Module (Demo SVG)"
        },
        {
          "id": "btn1",
          "type": "wokwi-pushbutton",
          "label": "Doorbell Button (D13)"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "220 Ω Resistor",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "Flash / Capture LED (D2)",
          "attrs": {
            "color": "white"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "esp",
            "type": "wokwi-esp32-devkit-v1",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "cam1",
            "type": "custom-camera-module",
            "top": 20,
            "left": 320,
            "attrs": {}
          },
          {
            "id": "btn1",
            "type": "wokwi-pushbutton",
            "top": 170,
            "left": 320,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 160,
            "left": 450,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 220,
            "left": 460,
            "attrs": {
              "color": "white"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "A raw QVGA (`320 × 240`) RGB565 frame uses 2 bytes (16 bits) per pixel = 153,600 bytes per snapshot — over half of ESP32's internal DRAM! Real hardware like ESP32-CAM uses `esp_camera.h` with board-specific pinmaps and external PSRAM/JPEG encoding, while processing stills locally preserves user privacy. Note: `captureFrame()` in this lesson's code is a conceptual lesson stub, not a real Arduino camera library.",
        "formula": "Frame Bytes = Width × Height × 2 B (RGB565) = 320 × 240 × 2 = 153,600 bytes",
        "terms": [
          {
            "term": "RGB565",
            "definition": "16-bit (2 bytes/pixel) color encoding: 5 bits red, 6 green, 5 blue."
          },
          {
            "term": "Privacy-First Capture",
            "definition": "This preview only captures a still if you grant browser webcam permission (or pick Sample image), stays strictly in memory, and never uploads anywhere."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "Why does real ESP32-CAM firmware use `esp_camera.h` with JPEG/PSRAM instead of keeping many raw 320×240 RGB565 frames in internal RAM?",
        "choices": [
          "Even one raw 320×240 RGB565 frame costs 153,600 bytes (~150 KB), quickly exhausting internal SRAM",
          "RGB565 frames require 24 V power supplies",
          "The camera bus runs only on port 80"
        ],
        "correctIndex": 0,
        "explanation": "ESP32 internal SRAM has roughly ~320 KB usable heap before Wi-Fi buffers, so 153,600-byte raw frames need external PSRAM or JPEG compression."
      },
      "calculate": {
        "question": "How many bytes does one uncompressed 320 × 240 RGB565 (2 bytes per pixel) image occupy?",
        "answer": 153600,
        "unit": "bytes",
        "tolerance": 0,
        "working": "320 × 240 × 2 = 76,800 × 2 = 153,600 bytes (~150 KiB)."
      },
      "wiringSteps": [
        {
          "from": "cam1:VCC",
          "to": "esp:3V3",
          "color": "red",
          "fromPrompt": "Click Camera VCC",
          "toPrompt": "Click ESP32 3V3",
          "why": "Powers the 3.3 V camera demo module."
        },
        {
          "from": "cam1:GND",
          "to": "esp:GND.1",
          "color": "black",
          "fromPrompt": "Click Camera GND",
          "toPrompt": "Click ESP32 GND.1",
          "why": "Camera ground return."
        },
        {
          "from": "esp:D15",
          "to": "cam1:TRIG",
          "color": "blue",
          "fromPrompt": "Click ESP32 D15",
          "toPrompt": "Click Camera TRIG",
          "why": "Triggers still capture pulse from ESP32."
        },
        {
          "from": "esp:D13",
          "to": "btn1:1.l",
          "color": "yellow",
          "fromPrompt": "Click ESP32 D13",
          "toPrompt": "Click doorbell button 1.l",
          "why": "Connects doorbell button to D13 (with INPUT_PULLUP)."
        },
        {
          "from": "btn1:2.r",
          "to": "esp:GND.2",
          "color": "black",
          "fromPrompt": "Click button 2.r",
          "toPrompt": "Click ESP32 GND.2",
          "why": "Grounds D13 cleanly when doorbell is pressed."
        },
        {
          "from": "esp:D2",
          "to": "r1:1",
          "color": "green",
          "fromPrompt": "Click ESP32 D2",
          "toPrompt": "Click 220 Ω r1:1",
          "why": "Drives capture flash indicator LED."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "green",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click LED Anode (led1:A)",
          "why": "Current enters indicator LED."
        },
        {
          "from": "led1:C",
          "to": "esp:GND.1",
          "color": "black",
          "fromPrompt": "Click led1:C",
          "toPrompt": "Click ESP32 GND.1",
          "why": "Returns indicator LED to ground."
        }
      ],
      "starterCode": "// Lesson stub note: captureFrame() is an illustrative stub, NOT a real ESP32 library.\n// Real ESP32-CAM hardware uses esp_camera.h with board-specific camera pins.\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(2, OUTPUT);\n  // TODO: configure doorbell pin 13 with internal pull-up resistor\n}\n\nvoid loop() {\n  if (digitalRead(13) == LOW) {\n    digitalWrite(2, HIGH);\n    // captureFrame(); // Illustrative stub\n    Serial.println(\"Doorbell snapshot (153600 B RGB565)\");\n    delay(500);\n    digitalWrite(2, LOW);\n  }\n}\n",
      "solutionCode": "// Lesson stub note: captureFrame() is an illustrative stub, NOT a real ESP32 library.\n// Real ESP32-CAM hardware uses esp_camera.h with board-specific camera pins.\n\nvoid captureFrame() {\n  // Conceptual frame grab stub (in-browser demo triggers local webcam/sample still in RAM)\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(13, INPUT_PULLUP);\n  pinMode(2, OUTPUT);\n}\n\nvoid loop() {\n  if (digitalRead(13) == LOW) {\n    digitalWrite(2, HIGH);\n    captureFrame();\n    Serial.println(\"Doorbell snapshot (153600 B RGB565)\");\n    delay(500);\n    digitalWrite(2, LOW);\n  }\n}\n",
      "faultCode": "// Lesson stub note: captureFrame() is an illustrative stub.\nvoid captureFrame() {}\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(13, INPUT);\n  pinMode(2, OUTPUT);\n}\nvoid loop() {\n  if (digitalRead(13) == LOW) {\n    digitalWrite(2, HIGH);\n    captureFrame();\n    delay(500);\n    digitalWrite(2, LOW);\n  }\n}\n",
      "measure": {
        "probePoints": [
          "esp:D13",
          "esp:D2"
        ],
        "expectedReadings": [
          {
            "metric": "frame_bytes",
            "min": 153600,
            "max": 153600
          }
        ],
        "prompt": "Press doorbell or trigger camera demo (use Sample still or local Webcam permission—never uploaded)."
      },
      "explain": {
        "prompt": "Why does omitting `INPUT_PULLUP` on D13 cause phantom doorbell triggers and false snapshots?",
        "keyConcepts": [
          "floating pin drifts randomly with EMI noise",
          "INPUT_PULLUP locks idle voltage HIGH"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "esp",
            "type": "wokwi-esp32-devkit-v1",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "cam1",
            "type": "custom-camera-module",
            "top": 20,
            "left": 320,
            "attrs": {}
          },
          {
            "id": "btn1",
            "type": "wokwi-pushbutton",
            "top": 170,
            "left": 320,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 160,
            "left": 450,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 220,
            "left": 460,
            "attrs": {
              "color": "white"
            }
          }
        ],
        "connections": [
          [
            "cam1:VCC",
            "esp:3V3",
            "red",
            []
          ],
          [
            "cam1:GND",
            "esp:GND.1",
            "black",
            []
          ],
          [
            "esp:D15",
            "cam1:TRIG",
            "blue",
            []
          ],
          [
            "esp:D13",
            "btn1:1.l",
            "yellow",
            []
          ],
          [
            "btn1:2.r",
            "esp:GND.2",
            "black",
            []
          ],
          [
            "esp:D2",
            "r1:1",
            "green",
            []
          ],
          [
            "r1:2",
            "led1:A",
            "green",
            []
          ],
          [
            "led1:C",
            "esp:GND.1",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Adapt the doorbell trigger logic to fire a still capture on PIR motion (`HIGH`) instead of a manual button press.",
        "acceptanceRules": [
          "Reads PIR HIGH trigger cleanly with INPUT",
          "Respects memory-only privacy note"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Check the button `pinMode` in `setup()`.",
        "A floating `INPUT` triggers randomly from static noise; `INPUT_PULLUP` holds unpressed pins at 3.3 V.",
        "Change `pinMode(13, INPUT)` to `pinMode(13, INPUT_PULLUP)`. Practice: trigger on PIR HIGH."
      ],
      "commonMistakes": [
        "Using INPUT instead of INPUT_PULLUP on GND button",
        "Assuming captureFrame() is a real library instead of esp_camera.h"
      ],
      "leftPane": {
        "questionPrompt": "Build a smart camera doorbell demo (`D13` pull-up button + `320×240` RGB565 memory math) using local in-memory webcam or sample stills.",
        "terminalCards": [
          {
            "partType": "custom-camera-module",
            "title": "Camera Demo Module (Custom SVG)",
            "physicalRule": "VCC->3V3, GND->GND, TRIG<-D15. Real ESP32-CAM uses esp_camera.h + PSRAM; browser demo keeps stills in RAM only.",
            "pins": [
              "VCC",
              "GND",
              "TRIG",
              "OUT"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "320×240 RGB565 takes 153,600 bytes; real ESP32-CAM needs esp_camera.h & PSRAM. Previews stay in local RAM.",
            "formula": "320 × 240 × 2 = 153,600 bytes"
          },
          "calculate": {
            "prompt": "Bytes required for one 320×240 RGB565 frame?",
            "expectedValue": 153600,
            "unit": "bytes",
            "tolerance": 0
          },
          "build": {
            "instructions": [
              "Wire cam1, button on D13->GND, indicator LED on D2.",
              "Configure INPUT_PULLUP on pin 13."
            ]
          },
          "measure": {
            "probePoints": [
              "esp:D13",
              "esp:D2"
            ],
            "expectedReadings": [
              {
                "metric": "frame_bytes",
                "min": 153600,
                "max": 153600
              }
            ]
          },
          "explain": {
            "prompt": "Why does INPUT without pullup cause ghost doorbell rings?",
            "keyConcepts": [
              "floating pin drifts randomly"
            ]
          },
          "fixFault": {
            "faultDescription": "Button pin 13 uses `INPUT` instead of `INPUT_PULLUP`, leaving it floating.",
            "expectedDiagnosis": "Use `pinMode(13, INPUT_PULLUP);`."
          },
          "challenge": {
            "prompt": "Trigger capture from PIR motion (`HIGH`) instead of button.",
            "acceptanceRules": [
              "Active HIGH PIR trigger"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Check the button `pinMode` in `setup()`.",
          "A floating `INPUT` triggers randomly from static noise; `INPUT_PULLUP` holds unpressed pins at 3.3 V.",
          "Change `pinMode(13, INPUT)` to `pinMode(13, INPUT_PULLUP)`. Practice: trigger on PIR HIGH."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "Floating D13 doorbell input"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-esp32-devkit-v1",
            "custom-camera-module",
            "wokwi-pushbutton",
            "wokwi-resistor",
            "wokwi-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "esp",
                "type": "wokwi-esp32-devkit-v1",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "cam1",
                "type": "custom-camera-module",
                "top": 20,
                "left": 320,
                "attrs": {}
              },
              {
                "id": "btn1",
                "type": "wokwi-pushbutton",
                "top": 170,
                "left": 320,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 160,
                "left": 450,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 220,
                "left": 460,
                "attrs": {
                  "color": "white"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "cam1:VCC",
              "esp:3V3",
              "red",
              []
            ],
            [
              "cam1:GND",
              "esp:GND.1",
              "black",
              []
            ],
            [
              "esp:D15",
              "cam1:TRIG",
              "blue",
              []
            ],
            [
              "esp:D13",
              "btn1:1.l",
              "yellow",
              []
            ],
            [
              "btn1:2.r",
              "esp:GND.2",
              "black",
              []
            ],
            [
              "esp:D2",
              "r1:1",
              "green",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "green",
              []
            ],
            [
              "led1:C",
              "esp:GND.1",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "cam1:VCC",
              "to": "esp:3V3",
              "color": "red",
              "fromPrompt": "Click Camera VCC",
              "toPrompt": "Click ESP32 3V3",
              "why": "Powers the 3.3 V camera demo module."
            },
            {
              "from": "cam1:GND",
              "to": "esp:GND.1",
              "color": "black",
              "fromPrompt": "Click Camera GND",
              "toPrompt": "Click ESP32 GND.1",
              "why": "Camera ground return."
            },
            {
              "from": "esp:D15",
              "to": "cam1:TRIG",
              "color": "blue",
              "fromPrompt": "Click ESP32 D15",
              "toPrompt": "Click Camera TRIG",
              "why": "Triggers still capture pulse from ESP32."
            },
            {
              "from": "esp:D13",
              "to": "btn1:1.l",
              "color": "yellow",
              "fromPrompt": "Click ESP32 D13",
              "toPrompt": "Click doorbell button 1.l",
              "why": "Connects doorbell button to D13 (with INPUT_PULLUP)."
            },
            {
              "from": "btn1:2.r",
              "to": "esp:GND.2",
              "color": "black",
              "fromPrompt": "Click button 2.r",
              "toPrompt": "Click ESP32 GND.2",
              "why": "Grounds D13 cleanly when doorbell is pressed."
            },
            {
              "from": "esp:D2",
              "to": "r1:1",
              "color": "green",
              "fromPrompt": "Click ESP32 D2",
              "toPrompt": "Click 220 Ω r1:1",
              "why": "Drives capture flash indicator LED."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "green",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click LED Anode (led1:A)",
              "why": "Current enters indicator LED."
            },
            {
              "from": "led1:C",
              "to": "esp:GND.1",
              "color": "black",
              "fromPrompt": "Click led1:C",
              "toPrompt": "Click ESP32 GND.1",
              "why": "Returns indicator LED to ground."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "esp",
                "type": "wokwi-esp32-devkit-v1",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "cam1",
                "type": "custom-camera-module",
                "top": 20,
                "left": 320,
                "attrs": {}
              },
              {
                "id": "btn1",
                "type": "wokwi-pushbutton",
                "top": 170,
                "left": 320,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 160,
                "left": 450,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 220,
                "left": 460,
                "attrs": {
                  "color": "white"
                }
              }
            ],
            "connections": [
              [
                "cam1:VCC",
                "esp:3V3",
                "red",
                []
              ],
              [
                "cam1:GND",
                "esp:GND.1",
                "black",
                []
              ],
              [
                "esp:D15",
                "cam1:TRIG",
                "blue",
                []
              ],
              [
                "esp:D13",
                "btn1:1.l",
                "yellow",
                []
              ],
              [
                "btn1:2.r",
                "esp:GND.2",
                "black",
                []
              ],
              [
                "esp:D2",
                "r1:1",
                "green",
                []
              ],
              [
                "r1:2",
                "led1:A",
                "green",
                []
              ],
              [
                "led1:C",
                "esp:GND.1",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "esp32_doorbell_stub.ino",
              "starterCode": "// Lesson stub note: captureFrame() is an illustrative stub, NOT a real ESP32 library.\n// Real ESP32-CAM hardware uses esp_camera.h with board-specific camera pins.\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(2, OUTPUT);\n  // TODO: configure doorbell pin 13 with internal pull-up resistor\n}\n\nvoid loop() {\n  if (digitalRead(13) == LOW) {\n    digitalWrite(2, HIGH);\n    // captureFrame(); // Illustrative stub\n    Serial.println(\"Doorbell snapshot (153600 B RGB565)\");\n    delay(500);\n    digitalWrite(2, LOW);\n  }\n}\n",
              "solutionCode": "// Lesson stub note: captureFrame() is an illustrative stub, NOT a real ESP32 library.\n// Real ESP32-CAM hardware uses esp_camera.h with board-specific camera pins.\n\nvoid captureFrame() {\n  // Conceptual frame grab stub\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(13, INPUT_PULLUP);\n  pinMode(2, OUTPUT);\n}\n\nvoid loop() {\n  if (digitalRead(13) == LOW) {\n    digitalWrite(2, HIGH);\n    captureFrame();\n    Serial.println(\"Doorbell snapshot (153600 B RGB565)\");\n    delay(500);\n    digitalWrite(2, LOW);\n  }\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "esp",
            "pin": "D13",
            "state": "INPUT_PULLUP"
          },
          {
            "partId": "esp",
            "pin": "D2",
            "state": "OUTPUT"
          }
        ]
      }
    },
    {
      "id": "m9-l3-mqtt-capstone",
      "wave": 3,
      "module": 9,
      "order": 3,
      "title": "MQTT Telemetry Dashboard Capstone",
      "level": "advanced",
      "estimatedMinutes": 30,
      "board": "wokwi-esp32-devkit-v1",
      "fqbn": "esp32:esp32:esp32",
      "runtime": "scripted",
      "supportedLanguages": [
        "arduino-cpp"
      ],
      "objectives": [
        "Publish DHT22 (`D4`) temperature readings to MQTT topic `lab/temp` and subscribe to command topic `lab/led` to drive LED (`D2`).",
        "Understand why exact publish/subscribe topic strings must match between ESP32 firmware and dashboard client."
      ],
      "prerequisites": [
        "m9-l2-camera-doorbell"
      ],
      "parts": [
        {
          "id": "esp",
          "type": "wokwi-esp32-devkit-v1",
          "label": "ESP32 DevKit v1"
        },
        {
          "id": "dht1",
          "type": "wokwi-dht22",
          "label": "DHT22 Sensor (D4)"
        },
        {
          "id": "r1",
          "type": "wokwi-resistor",
          "label": "220 Ω Resistor",
          "attrs": {
            "value": "220"
          }
        },
        {
          "id": "led1",
          "type": "wokwi-led",
          "label": "MQTT LED (D2)",
          "attrs": {
            "color": "green"
          }
        }
      ],
      "initialLayout": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "esp",
            "type": "wokwi-esp32-devkit-v1",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "dht1",
            "type": "wokwi-dht22",
            "top": 20,
            "left": 330,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 180,
            "left": 310,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 220,
            "left": 410,
            "attrs": {
              "color": "green"
            }
          }
        ],
        "connections": []
      },
      "theory": {
        "summary": "MQTT decouples IoT devices using a central message broker. Instead of opening a web server on every sensor, your ESP32 uses `PubSubClient` to `publish()` temperature payloads every 5 seconds onto topic `lab/temp` and `subscribe()` to `lab/led` so a remote dashboard can command actuators asymmetrically.",
        "formula": "Messages/min = 60 s / 5 s = 12 msgs/min  |  Topics: publish('lab/temp'), subscribe('lab/led')",
        "terms": [
          {
            "term": "Publish / Subscribe",
            "definition": "Senders publish telemetry to named topic strings; listeners subscribe to exact topic strings via broker."
          },
          {
            "term": "PubSubClient",
            "definition": "Lightweight Arduino/ESP32 MQTT library configured with placeholder Wi-Fi and broker settings."
          }
        ]
      },
      "checkQuestion": {
        "prompt": "If your dashboard subscribes to `lab/temp`, why does zero data appear when the ESP32 calls `mqtt.publish(\"room/temperature\", msg)`?",
        "choices": [
          "MQTT brokers match topic strings strictly (`lab/temp` !== `room/temperature`)",
          "PubSubClient blocks all publishing below 30 °C",
          "DHT22 strips slashes from MQTT topic names"
        ],
        "correctIndex": 0,
        "explanation": "MQTT routing compares topic strings character-for-character; mismatched topics silently drop messages."
      },
      "calculate": {
        "question": "If the ESP32 publishes a DHT22 reading every 5 seconds, how many MQTT messages does it publish per minute?",
        "answer": 12,
        "unit": "msgs/min",
        "tolerance": 0,
        "working": "60 seconds / 5 seconds per message = 12 messages per minute."
      },
      "wiringSteps": [
        {
          "from": "dht1:VCC",
          "to": "esp:3V3",
          "color": "red",
          "fromPrompt": "Click DHT22 VCC",
          "toPrompt": "Click ESP32 3V3",
          "why": "Powers DHT22 at safe 3.3 V logic."
        },
        {
          "from": "dht1:SDA",
          "to": "esp:D4",
          "color": "yellow",
          "fromPrompt": "Click DHT22 SDA",
          "toPrompt": "Click ESP32 D4",
          "why": "Reads digital temperature on GPIO 4."
        },
        {
          "from": "dht1:GND",
          "to": "esp:GND.1",
          "color": "black",
          "fromPrompt": "Click DHT22 GND",
          "toPrompt": "Click ESP32 GND.1",
          "why": "DHT22 ground return."
        },
        {
          "from": "esp:D2",
          "to": "r1:1",
          "color": "blue",
          "fromPrompt": "Click ESP32 D2",
          "toPrompt": "Click 220 Ω r1:1",
          "why": "MQTT command toggles LED on D2."
        },
        {
          "from": "r1:2",
          "to": "led1:A",
          "color": "green",
          "fromPrompt": "Click r1:2",
          "toPrompt": "Click LED Anode (led1:A)",
          "why": "Limits current via 220 Ω resistor."
        },
        {
          "from": "led1:C",
          "to": "esp:GND.2",
          "color": "black",
          "fromPrompt": "Click LED Cathode (led1:C)",
          "toPrompt": "Click ESP32 GND.2",
          "why": "Completes LED ground path."
        }
      ],
      "starterCode": "#include <WiFi.h>\n#include <PubSubClient.h>\n#include <DHT.h>\nWiFiClient espNet;\nPubSubClient mqtt(espNet);\nDHT dht(4, DHT22);\n\nvoid onMsg(char* topic, byte* payload, unsigned int len) {\n  // TODO: toggle GPIO 2 based on 'lab/led' payload ('1' / '0')\n}\n\nvoid setup() {\n  pinMode(2, OUTPUT);\n  dht.begin();\n  WiFi.begin(\"SimuIDE-WiFi\", \"demo-pass-123\");\n  mqtt.setServer(\"broker.local\", 1883);\n  mqtt.setCallback(onMsg);\n  mqtt.subscribe(\"lab/led\");\n}\n\nvoid loop() {\n  mqtt.loop();\n  // TODO: every 5s publish dht.readTemperature() to \"lab/temp\"\n}\n",
      "solutionCode": "#include <WiFi.h>\n#include <PubSubClient.h>\n#include <DHT.h>\nWiFiClient espNet;\nPubSubClient mqtt(espNet);\nDHT dht(4, DHT22);\n\nvoid onMsg(char* topic, byte* payload, unsigned int len) {\n  if (String(topic) == \"lab/led\" && len > 0) {\n    digitalWrite(2, payload[0] == '1' ? HIGH : LOW);\n  }\n}\n\nvoid setup() {\n  pinMode(2, OUTPUT);\n  dht.begin();\n  WiFi.begin(\"SimuIDE-WiFi\", \"demo-pass-123\");\n  mqtt.setServer(\"broker.local\", 1883);\n  mqtt.setCallback(onMsg);\n  mqtt.subscribe(\"lab/led\");\n}\n\nvoid loop() {\n  mqtt.loop();\n  char buf[16];\n  dtostrf(dht.readTemperature(), 4, 1, buf);\n  mqtt.publish(\"lab/temp\", buf);\n  delay(5000);\n}\n",
      "faultCode": "#include <WiFi.h>\n#include <PubSubClient.h>\n#include <DHT.h>\nWiFiClient espNet;\nPubSubClient mqtt(espNet);\nDHT dht(4, DHT22);\nvoid onMsg(char* topic, byte* payload, unsigned int len) {\n  if (String(topic) == \"lab/led\" && len > 0) digitalWrite(2, payload[0] == '1' ? HIGH : LOW);\n}\nvoid setup() {\n  pinMode(2, OUTPUT);\n  dht.begin();\n  WiFi.begin(\"SimuIDE-WiFi\", \"demo-pass-123\");\n  mqtt.setServer(\"broker.local\", 1883);\n  mqtt.setCallback(onMsg);\n  mqtt.subscribe(\"lab/led\");\n}\nvoid loop() {\n  mqtt.loop();\n  char buf[16];\n  dtostrf(dht.readTemperature(), 4, 1, buf);\n  mqtt.publish(\"wrong/topic\", buf);\n  delay(5000);\n}\n",
      "measure": {
        "probePoints": [
          "dht1:SDA",
          "esp:D2"
        ],
        "expectedReadings": [
          {
            "metric": "msgs_per_min",
            "min": 12,
            "max": 12
          }
        ],
        "prompt": "Use the labelled Scripted MQTT Dashboard to publish `lab/led` and verify `lab/temp` updates."
      },
      "explain": {
        "prompt": "Why does a typo in `publish()` stop dashboard updates without throwing a compile error?",
        "keyConcepts": [
          "topic string routing matches literally",
          "broker holds no schema validation on strings"
        ]
      },
      "faultDiagram": {
        "version": 1,
        "editor": "wokwi",
        "parts": [
          {
            "id": "esp",
            "type": "wokwi-esp32-devkit-v1",
            "top": 0,
            "left": 0,
            "attrs": {}
          },
          {
            "id": "dht1",
            "type": "wokwi-dht22",
            "top": 20,
            "left": 330,
            "attrs": {}
          },
          {
            "id": "r1",
            "type": "wokwi-resistor",
            "top": 180,
            "left": 310,
            "attrs": {
              "value": "220"
            }
          },
          {
            "id": "led1",
            "type": "wokwi-led",
            "top": 220,
            "left": 410,
            "attrs": {
              "color": "green"
            }
          }
        ],
        "connections": [
          [
            "dht1:VCC",
            "esp:3V3",
            "red",
            []
          ],
          [
            "dht1:SDA",
            "esp:D4",
            "yellow",
            []
          ],
          [
            "dht1:GND",
            "esp:GND.1",
            "black",
            []
          ],
          [
            "esp:D2",
            "r1:1",
            "blue",
            []
          ],
          [
            "r1:2",
            "led1:A",
            "green",
            []
          ],
          [
            "led1:C",
            "esp:GND.2",
            "black",
            []
          ]
        ]
      },
      "challenge": {
        "prompt": "Publish `\"1\"` to an alert topic `\"lab/alert\"` whenever DHT22 temperature exceeds 35 °C.",
        "acceptanceRules": [
          "Publishes alert payload on lab/alert when t > 35"
        ]
      },
      "hints": [
        "What did you expect to happen, and what happened?",
        "Compare the topic string in `mqtt.publish(...)` against the dashboard's expected topic `lab/temp`.",
        "MQTT topics are exact case-sensitive strings.",
        "Change `mqtt.publish(\"wrong/topic\", ...)` to `mqtt.publish(\"lab/temp\", ...)`. Practice: add `lab/alert` when temperature exceeds 35 °C."
      ],
      "commonMistakes": [
        "Topic string mismatch between firmware and dashboard",
        "Missing mqtt.loop() in loop()"
      ],
      "leftPane": {
        "questionPrompt": "Connect DHT22 (`D4`) and LED (`D2`) to ESP32 for a labelled MQTT publish/subscribe dashboard (`lab/temp`, `lab/led`).",
        "terminalCards": [
          {
            "partType": "wokwi-dht22",
            "title": "DHT22 + MQTT Telemetry",
            "physicalRule": "Demo preview: static PubSubClient checks + labelled scripted MQTT panel (broker.local placeholder).",
            "pins": [
              "VCC",
              "SDA",
              "GND"
            ]
          }
        ],
        "steps": {
          "theory": {
            "summary": "PubSubClient publishes sensor data to `lab/temp` and receives commands subscribed on `lab/led`.",
            "formula": "60 s / 5 s = 12 msgs/min"
          },
          "calculate": {
            "prompt": "MQTT messages published per minute at a 5 s interval?",
            "expectedValue": 12,
            "unit": "msgs/min",
            "tolerance": 0
          },
          "build": {
            "instructions": [
              "Wire DHT22->3V3/D4/GND and LED->D2/R220/GND.",
              "Publish to `lab/temp` and subscribe to `lab/led`."
            ]
          },
          "measure": {
            "probePoints": [
              "dht1:SDA",
              "esp:D2"
            ],
            "expectedReadings": [
              {
                "metric": "msgs_per_min",
                "min": 12,
                "max": 12
              }
            ]
          },
          "explain": {
            "prompt": "Why does a mismatched topic string fail silently?",
            "keyConcepts": [
              "exact broker string matching"
            ]
          },
          "fixFault": {
            "faultDescription": "Firmware publishes to `wrong/topic` instead of dashboard's `lab/temp`.",
            "expectedDiagnosis": "Match topic string `lab/temp`."
          },
          "challenge": {
            "prompt": "Add high-temperature alert topic `lab/alert`.",
            "acceptanceRules": [
              "Publishes to lab/alert > 35 C"
            ]
          }
        },
        "hints": [
          "What did you expect to happen, and what happened?",
          "Compare the topic string in `mqtt.publish(...)` against the dashboard's expected topic `lab/temp`.",
          "MQTT topics are exact case-sensitive strings.",
          "Change `mqtt.publish(\"wrong/topic\", ...)` to `mqtt.publish(\"lab/temp\", ...)`. Practice: add `lab/alert` when temperature exceeds 35 °C."
        ],
        "aiTutorContext": {
          "persona": "lab-assistant",
          "maxAutoHintLevel": 2,
          "commonMistakes": [
            "MQTT topic typo"
          ]
        }
      },
      "rightPane": {
        "defaultMode": "canvas",
        "toggleModes": [
          "canvas",
          "code"
        ],
        "canvas": {
          "allowedParts": [
            "wokwi-esp32-devkit-v1",
            "wokwi-dht22",
            "wokwi-resistor",
            "wokwi-led"
          ],
          "starterDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "esp",
                "type": "wokwi-esp32-devkit-v1",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "dht1",
                "type": "wokwi-dht22",
                "top": 20,
                "left": 330,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 180,
                "left": 310,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 220,
                "left": 410,
                "attrs": {
                  "color": "green"
                }
              }
            ],
            "connections": []
          },
          "targetConnections": [
            [
              "dht1:VCC",
              "esp:3V3",
              "red",
              []
            ],
            [
              "dht1:SDA",
              "esp:D4",
              "yellow",
              []
            ],
            [
              "dht1:GND",
              "esp:GND.1",
              "black",
              []
            ],
            [
              "esp:D2",
              "r1:1",
              "blue",
              []
            ],
            [
              "r1:2",
              "led1:A",
              "green",
              []
            ],
            [
              "led1:C",
              "esp:GND.2",
              "black",
              []
            ]
          ],
          "wiringSteps": [
            {
              "from": "dht1:VCC",
              "to": "esp:3V3",
              "color": "red",
              "fromPrompt": "Click DHT22 VCC",
              "toPrompt": "Click ESP32 3V3",
              "why": "Powers DHT22 at safe 3.3 V logic."
            },
            {
              "from": "dht1:SDA",
              "to": "esp:D4",
              "color": "yellow",
              "fromPrompt": "Click DHT22 SDA",
              "toPrompt": "Click ESP32 D4",
              "why": "Reads digital temperature on GPIO 4."
            },
            {
              "from": "dht1:GND",
              "to": "esp:GND.1",
              "color": "black",
              "fromPrompt": "Click DHT22 GND",
              "toPrompt": "Click ESP32 GND.1",
              "why": "DHT22 ground return."
            },
            {
              "from": "esp:D2",
              "to": "r1:1",
              "color": "blue",
              "fromPrompt": "Click ESP32 D2",
              "toPrompt": "Click 220 Ω r1:1",
              "why": "MQTT command toggles LED on D2."
            },
            {
              "from": "r1:2",
              "to": "led1:A",
              "color": "green",
              "fromPrompt": "Click r1:2",
              "toPrompt": "Click LED Anode (led1:A)",
              "why": "Limits current via 220 Ω resistor."
            },
            {
              "from": "led1:C",
              "to": "esp:GND.2",
              "color": "black",
              "fromPrompt": "Click LED Cathode (led1:C)",
              "toPrompt": "Click ESP32 GND.2",
              "why": "Completes LED ground path."
            }
          ],
          "faultDiagram": {
            "version": 1,
            "editor": "wokwi",
            "parts": [
              {
                "id": "esp",
                "type": "wokwi-esp32-devkit-v1",
                "top": 0,
                "left": 0,
                "attrs": {}
              },
              {
                "id": "dht1",
                "type": "wokwi-dht22",
                "top": 20,
                "left": 330,
                "attrs": {}
              },
              {
                "id": "r1",
                "type": "wokwi-resistor",
                "top": 180,
                "left": 310,
                "attrs": {
                  "value": "220"
                }
              },
              {
                "id": "led1",
                "type": "wokwi-led",
                "top": 220,
                "left": 410,
                "attrs": {
                  "color": "green"
                }
              }
            ],
            "connections": [
              [
                "dht1:VCC",
                "esp:3V3",
                "red",
                []
              ],
              [
                "dht1:SDA",
                "esp:D4",
                "yellow",
                []
              ],
              [
                "dht1:GND",
                "esp:GND.1",
                "black",
                []
              ],
              [
                "esp:D2",
                "r1:1",
                "blue",
                []
              ],
              [
                "r1:2",
                "led1:A",
                "green",
                []
              ],
              [
                "led1:C",
                "esp:GND.2",
                "black",
                []
              ]
            ]
          }
        },
        "code": {
          "defaultLanguage": "arduino-cpp",
          "variants": {
            "arduino-cpp": {
              "filename": "esp32_mqtt_capstone.ino",
              "starterCode": "#include <WiFi.h>\n#include <PubSubClient.h>\n#include <DHT.h>\nWiFiClient espNet;\nPubSubClient mqtt(espNet);\nDHT dht(4, DHT22);\n\nvoid onMsg(char* topic, byte* payload, unsigned int len) {\n  // TODO: toggle GPIO 2 based on 'lab/led' payload ('1' / '0')\n}\n\nvoid setup() {\n  pinMode(2, OUTPUT);\n  dht.begin();\n  WiFi.begin(\"SimuIDE-WiFi\", \"demo-pass-123\");\n  mqtt.setServer(\"broker.local\", 1883);\n  mqtt.setCallback(onMsg);\n  mqtt.subscribe(\"lab/led\");\n}\n\nvoid loop() {\n  mqtt.loop();\n  // TODO: every 5s publish dht.readTemperature() to \"lab/temp\"\n}\n",
              "solutionCode": "#include <WiFi.h>\n#include <PubSubClient.h>\n#include <DHT.h>\nWiFiClient espNet;\nPubSubClient mqtt(espNet);\nDHT dht(4, DHT22);\n\nvoid onMsg(char* topic, byte* payload, unsigned int len) {\n  if (String(topic) == \"lab/led\" && len > 0) {\n    digitalWrite(2, payload[0] == '1' ? HIGH : LOW);\n  }\n}\n\nvoid setup() {\n  pinMode(2, OUTPUT);\n  dht.begin();\n  WiFi.begin(\"SimuIDE-WiFi\", \"demo-pass-123\");\n  mqtt.setServer(\"broker.local\", 1883);\n  mqtt.setCallback(onMsg);\n  mqtt.subscribe(\"lab/led\");\n}\n\nvoid loop() {\n  mqtt.loop();\n  char buf[16];\n  dtostrf(dht.readTemperature(), 4, 1, buf);\n  mqtt.publish(\"lab/temp\", buf);\n  delay(5000);\n}\n"
            }
          }
        }
      },
      "checkerRules": {
        "requireCompleteCircuit": true,
        "forbidDirectLedShort": true,
        "expectedPinStates": [
          {
            "partId": "esp",
            "pin": "D4",
            "state": "INPUT"
          },
          {
            "partId": "esp",
            "pin": "D2",
            "state": "OUTPUT"
          }
        ]
      }
    }
  ]
};
