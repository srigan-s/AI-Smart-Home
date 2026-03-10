/*
  Smart Security Node
  -------------------
  Embedded security prototype using:
  - PIR motion sensor
  - Capacitive touch sensor
  - Servo actuator

  Features:
  - ARM / DISARM system
  - Motion-triggered alarm
  - Servo door lock
  - Serial monitoring

  Author: Srigan Sivagnanenthirarajah
*/

#include <Servo.h>

// Pin Definitions
const int PIR_PIN = 2;
const int TOUCH_PIN = 3;
const int SERVO_PIN = 9;

// Servo Object
Servo doorServo;

// System States
enum SystemState {
  DISARMED,
  ARMED,
  ALARM
};

SystemState systemState = DISARMED;

// Sensor variables
bool lastTouchState = LOW;

void setup() {

  Serial.begin(9600);

  pinMode(PIR_PIN, INPUT);
  pinMode(TOUCH_PIN, INPUT);

  doorServo.attach(SERVO_PIN);
  doorServo.write(0); // Door unlocked

  Serial.println("=== Security System Initialized ===");
}

void loop() {

  handleTouch();
  checkMotion();
  systemStatus();

  delay(200);
}

// Touch sensor toggles system state
void handleTouch() {

  bool touchState = digitalRead(TOUCH_PIN);

  if (touchState == HIGH && lastTouchState == LOW) {

    if (systemState == DISARMED) {

      systemState = ARMED;
      doorServo.write(90); // Lock door
      Serial.println("[SYSTEM] Armed");

    } 
    else {

      systemState = DISARMED;
      doorServo.write(0); // Unlock door
      Serial.println("[SYSTEM] Disarmed");

    }

    delay(400); // debounce
  }

  lastTouchState = touchState;
}

// Motion detection
void checkMotion() {

  int motionState = digitalRead(PIR_PIN);

  if (systemState == ARMED && motionState == HIGH) {

    systemState = ALARM;
    Serial.println("[ALERT] Motion Detected! Alarm Triggered!");

  }

}

// Print system status
void systemStatus() {

  switch(systemState) {

    case DISARMED:
      Serial.println("[STATUS] System Disarmed");
      break;

    case ARMED:
      Serial.println("[STATUS] System Armed");
      break;

    case ALARM:
      Serial.println("[STATUS] !!! ALARM ACTIVE !!!");
      break;
  }

}
