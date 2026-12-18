
// #include <Arduino.h>
// #include <SPI.h>
// #include <MFRC522.h>
// #include <WiFi.h>
// #include "secrets.h"
// #include <HTTPClient.h>

// // RFID pin configuration
// #define SS_PIN   5
// #define RST_PIN  22
// #define SCK_PIN  18
// #define MISO_PIN 19
// #define MOSI_PIN 23

// MFRC522 rfid(SS_PIN, RST_PIN);

// const unsigned long HEARTBEAT_INTERVAL = 30000;
// unsigned long lastHeartbeat = 0;

// void connectWiFi() {
//     WiFi.mode(WIFI_STA);
//     WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

//     Serial.print("Connecting to Wi-Fi");

//     unsigned long startTime = millis();

//     while (WiFi.status() != WL_CONNECTED &&
//            millis() - startTime < 20000) {
//         delay(500);
//         Serial.print(".");
//     }

//     Serial.println();

//     if (WiFi.status() == WL_CONNECTED) {
//         Serial.println("Wi-Fi connected successfully");
//         Serial.print("IP Address: ");
//         Serial.println(WiFi.localIP());

//         Serial.print("Signal Strength: ");
//         Serial.print(WiFi.RSSI());
//         Serial.println(" dBm");
//     } else {
//         Serial.println("Wi-Fi connection failed");
//     }
// }

// void sendHeartbeat() {
//     if (WiFi.status() != WL_CONNECTED) {
//         Serial.println("Heartbeat skipped: Wi-Fi disconnected");
//         return;
//     }

//     HTTPClient http;

//     String url = String(SERVER_URL) + "/heartbeat";

//     http.begin(url);
//     http.setTimeout(5000);

//     http.addHeader("Content-Type", "application/json");
//     http.addHeader("x-device-id", DEVICE_ID);
//     http.addHeader("x-api-key", DEVICE_API_KEY);

//     int httpCode = http.POST("{}");

//     Serial.print("Heartbeat HTTP Status: ");
//     Serial.println(httpCode);

//     if (httpCode == 200) {
//         Serial.println("Heartbeat sent successfully");
//     } else {
//         Serial.println("Heartbeat failed");
//     }

//     http.end();
// }

// void setup() {
//     Serial.begin(115200);

//     // Initialize SPI communication
//     SPI.begin(SCK_PIN, MISO_PIN, MOSI_PIN, SS_PIN);

//     // Initialize RFID reader
//     rfid.PCD_Init();

//     delay(100);

//     Serial.println("==========================");
//     Serial.println("SmartTrack RFID System");
//     Serial.println("Firmware Version: 1.0.0");
//     Serial.println("==========================");

//     rfid.PCD_DumpVersionToSerial();
//     connectWiFi();
//     sendHeartbeat();
//     lastHeartbeat = millis();
//     Serial.println("Waiting for RFID tag...");
// }

// void loop() {

//     if (millis() - lastHeartbeat >= HEARTBEAT_INTERVAL) {
//     lastHeartbeat = millis();
//     sendHeartbeat();
// }

//     // Check for a new RFID tag
//     if (!rfid.PICC_IsNewCardPresent()) {
//         return;
//     }

//     // Read RFID tag
//     if (!rfid.PICC_ReadCardSerial()) {
//         return;
//     }

//     String uid = "";

//     // Convert UID to hexadecimal string
//     for (byte i = 0; i < rfid.uid.size; i++) {
//         if (rfid.uid.uidByte[i] < 0x10) {
//             uid += "0";
//         }

//         uid += String(rfid.uid.uidByte[i], HEX);
//     }

//     uid.toUpperCase();

//     Serial.println("--------------------------");
//     Serial.println("RFID Tag Detected");
//     Serial.print("UID: ");
//     Serial.println(uid);
//     Serial.println("--------------------------");

//     // End RFID communication
//     rfid.PICC_HaltA();
//     rfid.PCD_StopCrypto1();

//     delay(500);
// }



#include <Arduino.h>
#include <SPI.h>
#include <MFRC522.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include "secrets.h"

// ========================================
// RFID Pin Configuration
// ========================================

#define SS_PIN   5
#define RST_PIN  22
#define SCK_PIN  18
#define MISO_PIN 19
#define MOSI_PIN 23

MFRC522 rfid(SS_PIN, RST_PIN);

// ========================================
// System Configuration
// ========================================

const unsigned long HEARTBEAT_INTERVAL = 30000;
const unsigned long SCAN_TIMEOUT = 15000;
const unsigned long WIFI_RETRY_INTERVAL = 10000;

unsigned long lastHeartbeat = 0;
unsigned long lastWiFiRetry = 0;
unsigned long employeeScanTime = 0;

String employeeTag = "";

bool wifiWasConnected = false;

// ========================================
// Wi-Fi Connection
// ========================================

void connectWiFi() {
    WiFi.mode(WIFI_STA);
    WiFi.setAutoReconnect(true);
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

    Serial.print("Connecting to Wi-Fi");

    unsigned long startTime = millis();

    while (WiFi.status() != WL_CONNECTED &&
           millis() - startTime < 20000) {
        delay(500);
        Serial.print(".");
    }

    Serial.println();

    if (WiFi.status() == WL_CONNECTED) {
        Serial.println("Wi-Fi connected successfully");

        Serial.print("IP Address: ");
        Serial.println(WiFi.localIP());

        Serial.print("Signal Strength: ");
        Serial.print(WiFi.RSSI());
        Serial.println(" dBm");

        wifiWasConnected = true;
    } else {
        Serial.println("Wi-Fi connection failed");
    }
}



// ========================================
// Send Live RFID Scan Status
// ========================================

bool sendScanStatus(String stage, String uid = "") {

    if (WiFi.status() != WL_CONNECTED) {
        Serial.println("Scan status failed: Wi-Fi disconnected");
        return false;
    }

    HTTPClient http;

    String url = String(SERVER_URL) + "/scan-status";

    if (!http.begin(url)) {
        Serial.println("Scan status connection failed");
        return false;
    }

    http.setTimeout(5000);

    http.addHeader("Content-Type", "application/json");
    http.addHeader("x-device-id", DEVICE_ID);
    http.addHeader("x-api-key", DEVICE_API_KEY);

    String payload = "{\"stage\":\"" + stage + "\"";

    if (!uid.isEmpty()) {
        payload += ",\"uid\":\"" + uid + "\"";
    }

    payload += "}";

    int httpCode = http.POST(payload);

    Serial.print("Scan Stage: ");
    Serial.println(stage);

    Serial.print("Scan Status HTTP Code: ");
    Serial.println(httpCode);

    if (httpCode > 0) {
        Serial.println(http.getString());
    } else {
        Serial.println(http.errorToString(httpCode));
    }

    http.end();

    return httpCode == 200;
}




// ========================================
// Device Heartbeat
// ========================================

void sendHeartbeat() {
    if (WiFi.status() != WL_CONNECTED) {
        return;
    }

    HTTPClient http;

    String url = String(SERVER_URL) + "/heartbeat";

    if (!http.begin(url)) {
        Serial.println("Heartbeat connection setup failed");
        return;
    }

    http.setTimeout(5000);

    http.addHeader("Content-Type", "application/json");
    http.addHeader("x-device-id", DEVICE_ID);
    http.addHeader("x-api-key", DEVICE_API_KEY);

    int httpCode = http.POST("{}");

    Serial.print("Heartbeat HTTP Status: ");
    Serial.println(httpCode);

    if (httpCode == 200) {
        Serial.println("Heartbeat sent successfully");
    } else {
        Serial.println("Heartbeat failed");
    }

    http.end();
}

// ========================================
// Wi-Fi Reconnection
// ========================================

void maintainWiFi() {
    if (WiFi.status() == WL_CONNECTED) {
        if (!wifiWasConnected) {
            wifiWasConnected = true;

            Serial.println("Wi-Fi reconnected");

            Serial.print("IP Address: ");
            Serial.println(WiFi.localIP());

            sendHeartbeat();
            lastHeartbeat = millis();

            employeeTag = "";
            employeeScanTime = 0;

            sendScanStatus("idle");

            Serial.println("Waiting for employee tag...");
        }

        return;
    }

    if (wifiWasConnected) {
        wifiWasConnected = false;
        employeeTag = "";

        Serial.println("Wi-Fi disconnected");
    }

    if (millis() - lastWiFiRetry >= WIFI_RETRY_INTERVAL) {
        lastWiFiRetry = millis();

        Serial.println("Attempting Wi-Fi reconnection...");
        WiFi.reconnect();
    }
}

// ========================================
// Reset RFID Scanning Session
// ========================================

void resetScan() {
    employeeTag = "";
    employeeScanTime = 0;

    Serial.println("--------------------------");
    Serial.println("Waiting for employee tag...");
}

// ========================================
// Send RFID Transaction
// ========================================

void sendTransaction(String employeeUID, String assetUID) {
    if (WiFi.status() != WL_CONNECTED) {
        Serial.println("Transaction failed: Wi-Fi disconnected");
        return;
    }

    HTTPClient http;

    String url = String(SERVER_URL) + "/scan";

    if (!http.begin(url)) {
        Serial.println("Transaction connection setup failed");
        return;
    }

    http.setTimeout(5000);

    http.addHeader("Content-Type", "application/json");
    http.addHeader("x-device-id", DEVICE_ID);
    http.addHeader("x-api-key", DEVICE_API_KEY);

    String payload =
        "{\"employeeTag\":\"" + employeeUID +
        "\",\"assetTag\":\"" + assetUID + "\"}";

    Serial.println("==========================");
    Serial.println("Sending RFID transaction");

    Serial.print("Employee UID: ");
    Serial.println(employeeUID);

    Serial.print("Asset UID: ");
    Serial.println(assetUID);

    int httpCode = http.POST(payload);

    Serial.print("Transaction HTTP Status: ");
    Serial.println(httpCode);

    if (httpCode > 0) {
        String response = http.getString();

        if (httpCode == 200) {
            Serial.println("Transaction successful");
        } else {
            Serial.println("Transaction rejected or failed");
        }

        Serial.println("Server Response:");
        Serial.println(response);

    } else {
        Serial.println("Transaction response unavailable");
        Serial.println("Check dashboard before rescanning");
        Serial.println(http.errorToString(httpCode));
    }

    http.end();

    Serial.println("==========================");
}


// ========================================
// Process RFID Tag
// ========================================

void processTag(String uid) {

    if (WiFi.status() != WL_CONNECTED) {
        Serial.println("Scan ignored: Wi-Fi disconnected");
        resetScan();
        return;
    }

    // First scan: Employee tag
    if (employeeTag.isEmpty()) {

        unsigned long scanStarted = millis();

        Serial.println("Validating employee tag...");

        if (!sendScanStatus("employee_scanned", uid)) {
            Serial.println("Employee validation failed");
            resetScan();
            return;
        }

        employeeTag = uid;
        employeeScanTime = scanStarted;

        Serial.println("Employee identified successfully");

        Serial.print("Employee UID: ");
        Serial.println(employeeTag);

        Serial.println("Scan asset tag within 15 seconds...");

        return;
    }

    // Check scan session timeout
    if (millis() - employeeScanTime >= SCAN_TIMEOUT) {
        sendScanStatus("timeout");
        resetScan();
        return;
    }

    // Prevent scanning the same tag twice
    if (uid == employeeTag) {
        Serial.println("Same tag detected");
        Serial.println("Please scan a different asset tag");
        return;
    }

    // Second scan: Asset tag
    Serial.println("Validating asset tag...");

    Serial.print("Asset UID: ");
    Serial.println(uid);

    if (!sendScanStatus("asset_scanned", uid)) {
        Serial.println("Asset validation failed");
        resetScan();
        return;
    }

    Serial.println("Asset identified successfully");
    Serial.println("Processing transaction...");

    // Execute existing borrowing or returning logic
    sendTransaction(employeeTag, uid);

    // Reset local scanning session
    resetScan();
}


// ========================================
// System Setup
// ========================================

void setup() {
    Serial.begin(115200);

    SPI.begin(SCK_PIN, MISO_PIN, MOSI_PIN, SS_PIN);

    rfid.PCD_Init();
    delay(50);

    rfid.PCD_AntennaOn();
    rfid.PCD_SetAntennaGain(MFRC522::RxGain_max);

    delay(100);

    Serial.println("==========================");
    Serial.println("SmartTrack RFID System");
    Serial.println("Firmware Version: 1.1.0");
    Serial.println("==========================");

    rfid.PCD_DumpVersionToSerial();

    connectWiFi();

    sendHeartbeat();

    lastHeartbeat = millis();

    resetScan();

    if (WiFi.status() == WL_CONNECTED) {
        sendScanStatus("idle");
    }
}

// ========================================
// Main Loop
// ========================================

void loop() {
    // Maintain Wi-Fi connection
    maintainWiFi();

    // Periodic heartbeat
    if (millis() - lastHeartbeat >= HEARTBEAT_INTERVAL) {
        lastHeartbeat = millis();
        sendHeartbeat();
    }

    // Check employee scan timeout
    if (!employeeTag.isEmpty() &&
         millis() - employeeScanTime >= SCAN_TIMEOUT) {

        Serial.println("Scan session expired");
        Serial.println("Please scan employee tag again");

        sendScanStatus("timeout");

        resetScan();
}

    // Detect new RFID tag
    if (!rfid.PICC_IsNewCardPresent()) {
        delay(10);
        return;
    }

    // Read RFID tag
    if (!rfid.PICC_ReadCardSerial()) {
    Serial.println("Card reading failed. Retrying...");

    rfid.PCD_StopCrypto1();

    delay(200);
    return;
}

    String uid = "";

    // Convert UID to hexadecimal
    for (byte i = 0; i < rfid.uid.size; i++) {
        if (rfid.uid.uidByte[i] < 0x10) {
            uid += "0";
        }

        uid += String(rfid.uid.uidByte[i], HEX);
    }

    uid.toUpperCase();

    Serial.println("--------------------------");
    Serial.println("RFID Tag Detected");

    Serial.print("UID: ");
    Serial.println(uid);

    // End RFID communication
    rfid.PICC_HaltA();
    rfid.PCD_StopCrypto1();

    // Process detected RFID tag
    processTag(uid);

    delay(500);
}
