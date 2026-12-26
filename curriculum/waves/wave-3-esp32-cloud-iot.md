# Wave 3 Lesson Plan: ESP32 Hardware Safety, Multi-Language Firmware & Cloud IoT (Modules 8–9)

> **Engine Scope:** Targets **ESP32 (`board-esp32-devkit-c-v4` / `wokwi-esp32-devkit-v1`)** with multi-language code toggle (**Arduino C++**, **ESP-IDF Embedded C**, **MicroPython**) plus cross-board comparison notes (**Raspberry Pi Pico MicroPython**, **STM32 HAL**).
> **Simulator Note:** `arduino-cli` (`esp32:esp32:esp32`) compiles all Arduino/ESP32 sketches; live browser execution of ESP32 + Wi-Fi requires either QEMU/WASM or behavioral network mocks added after Wave 1 MVP.

---

## Module 8: Transitioning to ESP32 & 3.3V Engineering Rules

### Lab `m8-l1`: ESP32 Pinout Traps, 3.3V Level Shifting & Safe GPIOs
- **Left Pane Question:** Select safe ESP32 pins for a button, an LED, and a 5V HC-SR04 Ultrasonic sensor (`ECHO` stepped down via `1 kΩ + 2 kΩ` voltage divider) without touching flash pins (`6–11`), strapping hazards (`12`), or input-only pins (`34–39`) for outputs.
- **Terminal & Pin Safety Rules:**
  - **Safe I/O:** `GPIO 4, 13, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33`.
  - **Input-Only (`34, 35, 36/VP, 39/VN`):** Cannot light an LED (`pinMode(..., OUTPUT)` fails!) and **have NO internal pull-ups** (`INPUT_PULLUP` is ignored — add external `10 kΩ`!).
  - **Strapping Pins (`0, 2, 5, 12, 15`):** Avoid pulling `GPIO 12` HIGH at boot (changes flash voltage and breaks boot!).
  - **Flash Pins (`6–11`):** Never wire to external parts.
  - **ADC1 vs. ADC2 Wi-Fi Trap:** Always place analog sensors (Potentiometer, LDR, MQ-2) on **ADC1 (`32–39`)** when Wi-Fi is enabled; **ADC2** stops working when `WiFi.begin()` runs!
- **Multi-Language Right-Pane Toggle:**
  - **Arduino C++:** `pinMode(4, OUTPUT); digitalWrite(4, HIGH);`
  - **ESP-IDF C:** `gpio_set_direction(GPIO_NUM_4, GPIO_MODE_OUTPUT); gpio_set_level(GPIO_NUM_4, 1);`
  - **MicroPython:** `from machine import Pin; led = Pin(4, Pin.OUT); led.value(1)`
- **Fix Fault:** Broken circuit attaches an LED to `GPIO 34` (input-only!) and a potentiometer to `GPIO 25` (`ADC2`) alongside `WiFi.begin()`.

### Lab `m8-l2`: ESP32 LEDC PWM, Remappable I2C & FreeRTOS Dual-Core Tasks
- **Left Pane Question:** Dim an LED using ESP32's LEDC hardware PWM peripheral (`ledcAttach` / `machine.PWM`) and run sensor polling on Core 1 while networking stays on Core 0 (`xTaskCreatePinnedToCore`).
- **Default I2C:** `GPIO 21` (`SDA`) + `GPIO 22` (`SCL`) wired to `board-ssd1306` (`3V3`, `GND`, `SDA`, `SCL`).

---

## Module 9: Wi-Fi, HTTP REST, MQTT & IoT Capstones

### Lab `m9-l1`: Wi-Fi Station/AP Scanner & Browser Smart Switch
- **Left Pane Question:** Connect ESP32 to virtual AP **`Wokwi-GUEST`** (open, no password), print its assigned DHCP IP, and host a tiny HTTP web server on port `80` that toggles a relay/LED on `GPIO 4` via `/on` and `/off`.
- **Multi-Language Code Tabs:**
  - **Arduino C++:** `WiFi.h` + `WebServer.h`
  - **ESP-IDF C:** `esp_wifi.h` + `esp_http_server.h`
  - **MicroPython:** `network.WLAN(network.STA_IF)` + non-blocking `socket` server.
- **Fix Fault:** Code tries `analogRead(26)` (`ADC2`) after `WiFi.begin("Wokwi-GUEST", "")` — moving sensor to `GPIO 34` (`ADC1`) fixes invalid readings.

### Lab `m9-l2`: HTTP Client, JSON Telemetry & NTP Time Clock
- **Left Pane Question:** Sync UTC/local time via NTP (`configTime`) onto a `board-ssd1306` OLED and send a JSON sensor payload via `HTTPClient` POST (or Telegram/Webhook alert pattern).

### Lab `m9-l3`: Industrial MQTT Pub/Sub Telemetry & Remote Actuation
- **Left Pane Question:** Publish DHT22 temperature/humidity JSON to `simuide/room1/telemetry` and subscribe to `simuide/room1/relay` to control `wokwi-relay-module` from a remote MQTT dashboard (`broker.hivemq.com:1883`).
- **Multi-Language Code Tabs:**
  - **Arduino C++:** `WiFi.h` + `PubSubClient.h` (`client.setCallback(...)`)
  - **ESP-IDF C:** `mqtt_client.h` (`esp_mqtt_client_publish`)
  - **MicroPython:** `umqtt.simple.MQTTClient`
- **Pro Architecture Add-On:** Deep Sleep (`esp_deep_sleep_start()`) for battery sensor nodes + Over-The-Air (`ArduinoOTA`) update security concepts.
- **Fix Fault:** Callback ignores `payload` length or relay uses active-HIGH logic instead of active-LOW (`digitalWrite(RELAY_PIN, cmd == "ON" ? LOW : HIGH)`).

### Lab `m9-l4`: End-to-End Capstone Challenges (Build Without Step-by-Step Guide)
Students pick 1 capstone, design the complete wiring & code from blank canvas, and verify against deterministic rules + write a short engineering lab brief:
1. **Smart Weather & Air-Quality Node:** `ESP32` + `DHT22` (`GPIO 15`) + `MQ-2` (`GPIO 34` ADC1 + `5V→3.3V` divider!) + `SSD1306 OLED` (`21/22`) + `MQTT` telemetry + local buzzer threshold alarm.
2. **Automated Smart Greenhouse:** `Soil Moisture` (`GPIO 35` ADC1, pulsed power via `GPIO 13`) + `Relay Module` (`GPIO 4`) + `DHT22` + `MQTT` manual override topic.
3. **Smart Secure Access Hub:** `4×4 Keypad` + `SG90 Servo` (`GPIO 18` LEDC) + `PIR` (`GPIO 19`) + `RGB LED` status + HTTP/Telegram breach alert.
